"""Công cụ dựng thân nhân vật (T13 phần A): gỡ đồ cầm sẵn, lắp 6 vũ khí, chia nhóm màu và xuất ba ảnh thử.

Chạy: python cong-cu/hinh/than.py [--soi]
Dùng lại hàm trong chung.py, không sửa src/ hay public/.
"""

import argparse
import json
import os

import numpy as np
from PIL import Image, ImageDraw

from chung import (
    AX,
    AY,
    CH,
    CW,
    DX,
    DY,
    G,
    J,
    KIEM,
    L,
    cells,
    cell48,
    cell64,
    fighter,
    held,
    hero,
    hue,
    over,
    under,
)

NGUON_THAN = G + "/nguon/than/"
NEN_TUYET = G + "/../../public/assets/nen/tuyet.png"
OUTLINE = (32, 29, 49, 255)
DARK_SET = {(16, 15, 32), (32, 29, 49), (70, 22, 49), (24, 40, 55)}
CAM_DO_AO = {"#d8301c", "#ff5a3a"}


def poly_mask(pts, w=64, h=64):
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    return np.array(im) > 0


def rect_mask(x0, y0, x1, y1, w=64, h=64):
    m = np.zeros((h, w), bool)
    m[max(0, y0) : min(h, y1 + 1), max(0, x0) : min(w, x1 + 1)] = True
    return m


def seg_mask(x0, y0, x1, y1, rad, w=64, h=64):
    Y, X = np.mgrid[0:h, 0:w]
    vx, vy = x1 - x0, y1 - y0
    l2 = vx * vx + vy * vy + 1e-9
    t = np.clip(((X - x0) * vx + (Y - y0) * vy) / l2, 0.0, 1.0)
    dx, dy = X - (x0 + t * vx), Y - (y0 + t * vy)
    return (dx * dx + dy * dy) <= rad * rad


def color_in(arr, rgbs):
    m = np.zeros(arr.shape[:2], bool)
    vis = arr[..., 3] > 0
    for r, g, b in rgbs:
        m |= vis & (arr[..., 0] == r) & (arr[..., 1] == g) & (arr[..., 2] == b)
    return m


def dilate4(m, steps=1):
    o = m.copy()
    for _ in range(steps):
        p = np.pad(o, 1, constant_values=False)
        o = o | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return o


def clean_isolated(arr, min_size=5):
    vis = arr[..., 3] > 0
    h, w = vis.shape
    seen = np.zeros_like(vis)
    out = arr.copy()
    for y in range(h):
        for x in range(w):
            if vis[y, x] and not seen[y, x]:
                stack, comp = [(y, x)], []
                seen[y, x] = True
                while stack:
                    cy, cx = stack.pop()
                    comp.append((cy, cx))
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and vis[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            stack.append((ny, nx))
                if len(comp) < min_size:
                    for cy, cx in comp:
                        out[cy, cx] = 0
    return out


def seal_outline(arr, touched_mask, outline=OUTLINE):
    out = arr.copy()
    vis = out[..., 3] > 0
    exposed = vis & dilate4(~vis) & dilate4(touched_mask)
    for y, x in zip(*np.nonzero(exposed)):
        rgb = tuple(int(v) for v in out[y, x, :3])
        if rgb not in DARK_SET and sum(rgb) > 150:
            out[y, x] = outline
    return out


def fill_interior_gap(arr, mask, axis="x"):
    out = arr.copy()
    h, w = mask.shape
    orig_vis = arr[..., 3] > 0
    body = orig_vis & (~mask)
    out[mask] = 0
    for y, x in zip(*np.nonzero(mask & orig_vis)):
        a_px = b_px = None
        for d in range(1, 5):
            ny, nx = (y, x - d) if axis == "x" else (y - d, x)
            if 0 <= ny < h and 0 <= nx < w and body[ny, nx]:
                a_px = arr[ny, nx]
                break
        for d in range(1, 5):
            ny, nx = (y, x + d) if axis == "x" else (y + d, x)
            if 0 <= ny < h and 0 <= nx < w and body[ny, nx]:
                b_px = arr[ny, nx]
                break
        if a_px is not None and b_px is not None:
            a_dark = tuple(int(v) for v in a_px[:3]) in DARK_SET
            b_dark = tuple(int(v) for v in b_px[:3]) in DARK_SET
            out[y, x] = b_px if (a_dark and not b_dark) else a_px
    return out


def find_face_dx(frame, ref):
    f, r = frame[24:35, :, 3] > 0, ref[24:35, :, 3] > 0
    best_dx, best = 0, -1
    for dx in range(-4, 5):
        s = (f[:, dx:] & r[:, : 64 - dx]).sum() if dx >= 0 else (f[:, : 64 + dx] & r[:, -dx:]).sum()
        if s > best:
            best, best_dx = s, dx
    return best_dx


# =============================================================================
# 1. Gỡ đồ cầm sẵn và kiểm tra số điểm ảnh còn sót
# =============================================================================

SHADE_BLADE_RGB = [(255, 255, 242), (210, 206, 208), (164, 161, 172)]
FROST_FAN_RGB = [(255, 255, 242), (255, 241, 215)]
HUNTER_WOOD_RGB = [(97, 54, 41), (148, 83, 50), (197, 131, 69), (70, 22, 49)]
GENERAL_SPEAR_RGB = [(255, 255, 242), (210, 206, 208), (164, 161, 172), (170, 40, 49), (119, 30, 50)]
BARD_LUTE_RGB = [(97, 54, 41), (148, 83, 50), (197, 131, 69), (70, 22, 49)]


def shade_item_mask(r, c):
    polys = {
        (0, 0): [[(17, 56), (23, 45), (26, 48), (22, 57)], [(38, 48), (41, 45), (48, 56), (42, 57)]],
        (0, 1): [[(18, 55), (24, 45), (27, 48), (23, 56)], [(39, 46), (42, 44), (48, 55), (43, 56)]],
        (0, 2): [[(18, 55), (24, 45), (27, 48), (23, 56)], [(39, 46), (42, 44), (48, 55), (43, 56)]],
        (0, 3): [[(11, 43), (21, 30), (25, 34), (17, 46)], [(41, 44), (44, 41), (52, 53), (46, 55)]],
        (0, 4): [[(46, 34), (58, 34), (58, 43), (46, 43)]],
        (0, 5): [[(18, 53), (26, 43), (30, 47), (23, 56)], [(36, 45), (41, 42), (49, 54), (42, 56)]],
        (1, 0): [[(21, 55), (28, 45), (31, 48), (25, 56)], [(38, 46), (41, 44), (46, 54), (40, 55)]],
        (1, 1): [[(20, 54), (27, 44), (30, 47), (24, 55)], [(38, 45), (41, 43), (46, 53), (41, 54)]],
        (1, 2): [[(18, 54), (26, 44), (29, 47), (23, 55)], [(39, 46), (42, 44), (46, 54), (41, 55)]],
        (1, 3): [[(12, 46), (23, 29), (27, 33), (18, 48)], [(39, 45), (42, 43), (48, 53), (43, 55)]],
        (1, 4): [[(46, 34), (58, 34), (58, 43), (46, 43)]],
        (1, 5): [[(26, 55), (31, 46), (33, 48), (30, 56)], [(39, 44), (42, 43), (46, 53), (40, 54)]],
        (2, 0): [[(18, 55), (24, 45), (27, 47), (23, 56)], [(39, 46), (42, 44), (48, 55), (43, 56)]],
        (2, 1): [[(18, 55), (24, 45), (27, 47), (23, 56)], [(39, 46), (42, 44), (48, 55), (43, 56)]],
        (2, 2): [[(18, 55), (24, 45), (27, 47), (23, 56)], [(39, 46), (42, 44), (48, 55), (43, 56)]],
        (2, 3): [[(15, 48), (20, 33), (24, 35), (20, 49)], [(40, 44), (43, 42), (50, 54), (44, 55)]],
        (2, 4): [[(45, 34), (58, 34), (58, 43), (45, 43)]],
        (2, 5): [[(39, 45), (42, 43), (49, 55), (43, 56)]],
    }
    m = np.zeros((64, 64), bool)
    for p in polys[(r, c)]:
        m |= poly_mask(p)
    return m


def clean_shade(sheet):
    a = np.array(sheet).copy()
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
            m = shade_item_mask(r, c)
            if (r, c) in ((0, 5), (1, 5), (1, 0), (1, 1), (1, 2)):
                f2 = fill_interior_gap(f, m, axis="x")
            else:
                f2 = f.copy()
                f2[m] = 0
            f2[m & color_in(f2, SHADE_BLADE_RGB)] = (51, 48, 73, 255)
            f2 = seal_outline(clean_isolated(f2, 5), m)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f2
    return Image.fromarray(a)


def hunter_item_masks(r, c):
    if r in (0, 1):
        if c in (0, 1, 2):
            bow = rect_mask(38 if r == 1 else 39, 30, 47, 50)
            bow[41:44, (38 if r == 1 else 39) : (39 if r == 1 else 40)] = False
            quiv = poly_mask([(18, 35), (26, 35), (26, 44), (20, 44)]) if r == 0 else poly_mask([(22, 36), (28, 36), (28, 44), (23, 44)])
        elif c == 3:
            bow = rect_mask(40, 28, 48, 50) | rect_mask(38, 45, 42, 50)
            quiv = poly_mask([(17, 35), (25, 35), (26, 45), (19, 45)])
        elif c == 4:
            bow = rect_mask(42, 20, 53, 50) | rect_mask(37, 20, 53, 31) | rect_mask(37, 41, 53, 50) | rect_mask(39, 34, 43, 37)
            quiv = poly_mask([(18, 35), (26, 35), (26, 45), (19, 45)])
        else:
            bow = rect_mask(40, 31, 50, 50) | rect_mask(38, 44, 42, 50)
            quiv = poly_mask([(18, 34), (26, 34), (26, 43), (19, 43)])
    else:
        if c in (0, 1, 2):
            bow = rect_mask(17, 30, 25, 50)
            bow[41:44, 24:26] = False
            quiv = poly_mask([(38, 35), (45, 35), (45, 45), (38, 45)])
        elif c == 3:
            bow = rect_mask(16, 28, 24, 50) | rect_mask(22, 45, 26, 50)
            quiv = poly_mask([(38, 34), (46, 34), (46, 45), (38, 45)])
        elif c == 4:
            bow = rect_mask(11, 20, 22, 50) | rect_mask(11, 20, 26, 31) | rect_mask(11, 41, 26, 50) | rect_mask(21, 34, 25, 37)
            quiv = poly_mask([(38, 35), (45, 35), (45, 45), (38, 45)])
        else:
            bow = rect_mask(15, 30, 24, 50) | rect_mask(22, 45, 25, 50)
            quiv = poly_mask([(38, 34), (46, 34), (46, 44), (38, 44)])
    return bow, quiv


def clean_hunter(sheet):
    a = np.array(sheet).copy()
    q_cols = [(97, 54, 41), (148, 83, 50), (197, 131, 69), (70, 22, 49), (210, 206, 208), (164, 161, 172), (119, 118, 138), (255, 241, 215)]
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            bow, quiv = hunter_item_masks(r, c)
            m_bow = bow & (f[..., 3] > 0)
            f[m_bow] = 0
            q_core = quiv & color_in(f, q_cols)
            green = color_in(f, [(34, 68, 53), (68, 112, 64), (129, 170, 69)])
            m_quiv = q_core | (quiv & dilate4(q_core) & color_in(f, [(32, 29, 49), (16, 15, 32), (80, 80, 105)]) & (~dilate4(green)))
            f[m_quiv] = 0
            f = seal_outline(clean_isolated(f, 6), m_bow | m_quiv)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def general_item_masks(r, c):
    intr = np.zeros((64, 64), bool)
    if c in (0, 1, 2):
        prot = rect_mask(16, 18, 25, 40) | rect_mask(16, 41, 24, 58)
    elif c == 3:
        if r == 0:
            prot = seg_mask(27, 19, 23, 35, 3.8) | seg_mask(21, 41, 15, 53, 2.8)
        elif r == 1:
            prot = seg_mask(27, 19, 22, 34, 4.0) | seg_mask(20, 40, 14, 52, 2.8)
        else:
            prot = seg_mask(26, 19, 22, 34, 3.8) | seg_mask(20, 40, 15, 53, 2.8)
    elif c == 4:
        if r == 0:
            prot, intr = rect_mask(40, 32, 61, 46), rect_mask(35, 36, 40, 39)
        elif r == 1:
            prot, intr = rect_mask(41, 32, 61, 46), rect_mask(35, 36, 41, 39)
        else:
            prot = rect_mask(41, 32, 61, 46)
    else:
        if r == 0:
            prot = seg_mask(25, 43, 13, 58, 3.6)
        elif r == 1:
            prot = seg_mask(29, 44, 17, 59, 4.0) | seg_mask(25, 43, 16, 53, 3.2)
        else:
            prot = seg_mask(42, 43, 53, 58, 3.4)
    return prot, intr


def clean_general(sheet):
    a = np.array(sheet).copy()
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            prot, intr = general_item_masks(r, c)
            f[prot] = 0
            if intr.any():
                f = fill_interior_gap(f, intr, axis="y" if c == 4 else "x")
                f[intr & color_in(f, [(255, 255, 242), (210, 206, 208), (164, 161, 172)])] = (119, 30, 50, 255)
            f = seal_outline(clean_isolated(f, 6), prot | intr)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def frost_item_mask(r, c):
    if r == 0:
        if c in (0, 1, 2):
            return rect_mask(29, 38, 38, 45)
        if c == 3:
            return poly_mask([(14, 25), (24, 25), (26, 29), (26, 35), (15, 37)])
        return rect_mask(44, 29, 57, 43) if c == 4 else rect_mask(31, 38, 42, 45)
    if r == 1:
        if c in (0, 1, 2):
            return rect_mask(35, 36, 43, 45)
        if c == 3:
            return poly_mask([(15, 25), (25, 25), (27, 29), (27, 35), (16, 35)])
        return rect_mask(44, 29, 57, 42) if c == 4 else rect_mask(34, 38, 44, 45)
    if c == 3:
        return poly_mask([(36, 25), (48, 25), (48, 37), (36, 37)])
    return rect_mask(41, 29, 54, 42) if c == 4 else np.zeros((64, 64), bool)


def clean_frost(sheet, cast_sheet):
    a = np.array(sheet).copy()
    mc = np.array(cast_sheet)
    ref0, ref1 = mc[:, 0:64], mc[:, 128:192]
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            m = frost_item_mask(r, c)
            if not m.any():
                continue
            if c in (3, 4):
                f[m] = 0
                f = seal_outline(clean_isolated(f, 5), m)
            else:
                ref = ref0 if r == 0 else ref1
                dx = find_face_dx(f, ref)
                for y, x in zip(*np.nonzero(m)):
                    rx = x - dx
                    if 0 <= rx < 64 and ref[y, rx, 3] > 0:
                        px = ref[y, rx].copy()
                        if tuple(int(v) for v in px[:3]) in ((255, 255, 242), (255, 241, 215)):
                            px = np.array([210, 206, 208, 255], dtype=np.uint8)
                        f[y, x] = px
                    elif r == 1:
                        f[y, x] = 0
                    elif tuple(int(v) for v in f[y, x, :3]) in ((255, 255, 242), (255, 241, 215)):
                        f[y, x] = (210, 206, 208, 255)
                f = seal_outline(clean_isolated(f, 5) if r == 1 else f, m)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def bard_item_masks(r, c):
    if r == 0:
        if c == 4:
            return poly_mask([(38, 24), (51, 24), (51, 37), (38, 37)]), poly_mask([(28, 35), (37, 35), (37, 48), (28, 48)])
        if c == 5:
            return poly_mask([(39, 27), (52, 27), (52, 39), (39, 39)]), poly_mask([(30, 37), (38, 37), (38, 49), (30, 49)])
        return poly_mask([(37, 25), (49, 25), (49, 36), (37, 36)]), poly_mask([(27, 35), (36, 35), (36, 48), (27, 48)])
    if r == 1:
        if c == 4:
            return poly_mask([(38, 25), (51, 25), (51, 38), (38, 38)]), poly_mask([(33, 36), (44, 36), (44, 49), (33, 49)])
        if c == 5:
            return poly_mask([(39, 27), (51, 27), (51, 40), (39, 40)]), poly_mask([(34, 38), (45, 38), (45, 49), (34, 49)])
        return poly_mask([(37, 26), (49, 26), (49, 37), (37, 37)]), poly_mask([(33, 36), (43, 36), (43, 49), (33, 49)])
    return poly_mask([(16, 26), (26, 26), (26, 39), (16, 39)]), np.zeros((64, 64), bool)


def clean_bard(sheet, cast_sheet):
    a = np.array(sheet).copy()
    mc = np.array(cast_sheet)
    ref0, ref1 = mc[:, 0:64], mc[:, 128:192]
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            neck, body = bard_item_masks(r, c)
            lute_core = neck & color_in(f, BARD_LUTE_RGB)
            if r == 2:
                m_neck = lute_core | (neck & dilate4(lute_core) & color_in(f, [(32, 29, 49), (16, 15, 32)])) | (neck & rect_mask(16, 26, 23, 38))
                f[m_neck] = 0
                f = seal_outline(clean_isolated(f, 5), m_neck)
            else:
                x_cut = 39 if c == 4 else (40 if c == 5 else 38)
                m_neck = (neck & rect_mask(x_cut, 24, 52, 41)) | lute_core | (neck & dilate4(lute_core) & color_in(f, [(32, 29, 49), (16, 15, 32)]))
                f[m_neck] = 0
                ref = ref0 if r == 0 else ref1
                dx = find_face_dx(f, ref)
                for y, x in zip(*np.nonzero(body)):
                    rx = x - dx
                    if 0 <= rx < 64 and ref[y, rx, 3] > 0:
                        f[y, x] = ref[y, rx]
                    elif r == 1 and x >= 37 + dx:
                        f[y, x] = 0
                if r == 1:
                    f[body & rect_mask(38 + dx, 36, 46, 49)] = 0
                f = seal_outline(clean_isolated(f, 5), m_neck | body)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def count_leftover(body_id, sheet, cast_sheet, fall_sheet):
    """Đếm số điểm ảnh còn mang màu đặc trưng của đồ cũ trên toàn bộ khung của dáng."""
    a = np.array(sheet)
    total = 0
    if body_id == "anh_ve":
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                total += int((shade_item_mask(r, c) & color_in(f, SHADE_BLADE_RGB)).sum())
    elif body_id == "liep_nu":
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                bow, quiv = hunter_item_masks(r, c)
                total += int(((bow | quiv) & color_in(f, HUNTER_WOOD_RGB)).sum())
    elif body_id == "nu_tuong":
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                prot, intr = general_item_masks(r, c)
                total += int((prot & color_in(f, GENERAL_SPEAR_RGB + [(97, 54, 41), (51, 48, 73), (80, 80, 105)])).sum())
                total += int((intr & color_in(f, [(255, 255, 242), (210, 206, 208), (164, 161, 172)])).sum())
    elif body_id == "tuyet_nu":
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                total += int((frost_item_mask(r, c) & color_in(f, FROST_FAN_RGB)).sum())
    elif body_id == "cam_nu":
        ref1 = np.array(cast_sheet)[:, 128:192]
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                neck, body = bard_item_masks(r, c)
                total += int((neck & color_in(f, BARD_LUTE_RGB)).sum())
                if r == 1:
                    dx = find_face_dx(f, ref1)
                    total += int((body & rect_mask(38 + dx, 36, 46, 49) & color_in(f, BARD_LUTE_RGB)).sum())
    return total


CAST_SPECS = [
    ("vo_tang", "monk", "Không"),
    ("anh_ve", "shade", "Dao găm"),
    ("cam_nu", "bard", "Đàn"),
    ("tuyet_nu", "frost", "Quạt/phất trần"),
    ("liep_nu", "hunter", "Cung, ống tên"),
    ("nu_tuong", "general", "Thương"),
]


def go_do_tat_ca(soi=False):
    os.makedirs(NGUON_THAN, exist_ok=True)
    if soi:
        os.makedirs(KIEM + "soi/", exist_ok=True)
    kq = {}
    for ma, ten, do in CAST_SPECS:
        d = NGUON_THAN + ma + "/"
        os.makedirs(d, exist_ok=True)
        raw = L(f"cast/{ten}.png")
        cast_im = L(f"magic/{ten}_cast.png")
        fall_im = L(f"magic/{ten}_fall.png")
        truoc = count_leftover(ma, raw, cast_im, fall_im)
        if ma == "anh_ve":
            sach = clean_shade(raw)
        elif ma == "liep_nu":
            sach = clean_hunter(raw)
        elif ma == "nu_tuong":
            sach = clean_general(raw)
        elif ma == "tuyet_nu":
            sach = clean_frost(raw, cast_im)
        elif ma == "cam_nu":
            sach = clean_bard(raw, cast_im)
        else:
            sach = raw.copy()
        sau = count_leftover(ma, sach, cast_im, fall_im)
        sach.save(d + "than.png")
        cast_im.save(d + "cast.png")
        fall_im.save(d + "fall.png")
        kq[ma] = (do, truoc, sau)
        if soi and ma != "vo_tang":
            S = 4
            w, h = raw.width * S, raw.height * S
            cmp_im = Image.new("RGB", (w, h * 2 + 12), (58, 52, 64))
            r_big, s_big = raw.resize((w, h), 0), sach.resize((w, h), 0)
            cmp_im.paste(r_big, (0, 0), r_big)
            cmp_im.paste(s_big, (0, h + 12), s_big)
            dr = ImageDraw.Draw(cmp_im)
            dr.rectangle([0, h, w, h + 11], fill=(20, 18, 28))
            dr.text((6, 2), f"{ma} GOC ({truoc} px)", fill=(255, 220, 150))
            dr.text((6, h + 14), f"{ma} DA GO ({sau} px)", fill=(150, 255, 180))
            cmp_im.save(KIEM + f"soi/so-{ma}.png")
    return kq


# =============================================================================
# 2. Cầm 6 vũ khí cho 7 dáng (3 hướng x 14 khung theo thứ tự của fighter())
# =============================================================================

# Bảng toạ độ tay cầm vũ khí trên khung 64x64:
# TAY[body][r] = ((x_wind, y_wind), (x_strike, y_strike), left_hand_r2)
# - wind: tay giơ chuẩn bị (khung 5, 6 = col 3)
# - strike: tay vung/đâm/bắn (khung 7, 8 = col 4)
# - front_wind: tay trước ở col 3 (cho cung/thương giữ ổn định ở tay trước)
TAY = {
    "vo_tang": {
        0: dict(wind=(20, 30), front=(42, 39), strike=(47, 34), left=False),
        1: dict(wind=(22, 32), front=(43, 39), strike=(48, 34), left=False),
        2: dict(wind=(45, 34), front=(45, 34), strike=(48, 34), left=False),
    },
    "anh_ve": {
        0: dict(wind=(23, 35), front=(41, 44), strike=(45, 38), left=False),
        1: dict(wind=(24, 34), front=(40, 44), strike=(45, 38), left=False),
        2: dict(wind=(23, 38), front=(40, 44), strike=(45, 38), left=False),
    },
    "cam_nu": {
        0: dict(wind=(38, 41), front=(38, 41), strike=(40, 41), left=False),
        1: dict(wind=(37, 42), front=(39, 41), strike=(41, 40), left=False),
        2: dict(wind=(25, 41), front=(39, 41), strike=(41, 42), left=False),
    },
    "tuyet_nu": {
        0: dict(wind=(24, 37), front=(41, 43), strike=(43, 38), left=False),
        1: dict(wind=(24, 36), front=(40, 43), strike=(43, 38), left=False),
        2: dict(wind=(39, 37), front=(39, 37), strike=(41, 38), left=False),
    },
    "liep_nu": {
        0: dict(wind=(25, 36), front=(40, 39), strike=(41, 36), left=False),
        1: dict(wind=(24, 36), front=(40, 39), strike=(42, 36), left=False),
        2: dict(wind=(39, 36), front=(24, 39), strike=(23, 36), left=True),
    },
    "nu_tuong": {
        0: dict(wind=(24, 38), front=(38, 38), strike=(39, 37), left=False),
        1: dict(wind=(24, 37), front=(37, 38), strike=(40, 37), left=False),
        2: dict(wind=(24, 38), front=(38, 38), strike=(40, 37), left=False),
    },
}

_WP_CACHE = None


def wp_icons():
    global _WP_CACHE
    if _WP_CACHE is None:
        _WP_CACHE = {
            "kiem": (L("sword.png"), (7, 25), 1.0),
            "dao": (L("dao.png"), (6, 26), 1.0),
            "thuong": (L("spear.png"), (9, 23), 1.25),
            "quyen": (None, None, 1.0),
            "cung": (L("arms/bow.png"), (13, 16), 1.0),
            "truong": (L("arms/staff.png"), (11, 21), 1.1),
        }
    return _WP_CACHE


def build_body(body_id, kind):
    """Dựng 3 hướng x 14 khung cho dáng body_id cầm vũ khí kind."""
    icons = wp_icons()
    icon, grip, sc = icons[kind]
    if body_id == "hiep_khach":
        if kind == "kiem":
            rows = hero("kiem", None, None, 1.0, icon)
        elif kind == "quyen":
            rows = hero("quyen", None, None)
        else:
            rows = hero(kind, icon, grip, sc, icon)
        return [row[:14] for row in rows]

    d = NGUON_THAN + body_id + "/"
    s = fighter(
        body_id,
        sheet=Image.open(d + "than.png").convert("RGBA"),
        cast_sheet=Image.open(d + "cast.png").convert("RGBA"),
        fall_sheet=Image.open(d + "fall.png").convert("RGBA"),
    )
    if kind == "quyen" or icon is None:
        return s

    for r in range(3):
        by = [(32, 44), (27, 43), (32, 44)][r]
        ang_back = [-128, -122, -52][r]

        def put_back(im, dy=0):
            i, px, py = held(icon, (16, 16), ang_back, by[0], by[1] + dy, 1.0)
            return over(im, i, px, py) if r == 2 else under(im, i, px, py)

        # Đứng, đi, trúng đòn, niệm chú: đeo vũ khí sau lưng giống hiep_khach
        for k in (0, 1, 2, 3, 4, 9, 10, 11):
            s[r][k] = put_back(s[r][k], -1 if k in (1, 2, 3, 4) else 0)

        h = TAY[body_id][r]
        wx, wy = h["wind"]
        fx, fy = h["front"]
        sx, sy = h["strike"]
        left = h["left"]

        def put_hand(base, ang, x, y, g=grip, un=False):
            i, px, py = held(icon, g, ang, x, y, sc)
            return under(base, i, px, py) if un else over(base, i, px, py)

        if kind in ("kiem", "dao"):
            w_ang = [(-125, -100), (-125, -95), (-115 if not left else -65, -85 if not left else -95)][r]
            s_ang = [(55, 85), (-18, 22), (-65, -35) if not left else (-125, -155)][r]
            # cam_nu tay phải ở trước ngay cả lúc giơ -> góc nghiêng lên phải
            if body_id == "cam_nu" and r in (0, 1):
                w_ang = (-55, -35)
            if body_id in ("vo_tang", "tuyet_nu") and r == 2:
                w_ang = (-55, -35)
            s[r][5] = put_hand(s[r][5], w_ang[0], wx, wy, un=(r == 2 and not left))
            s[r][6] = put_hand(s[r][6], w_ang[1], wx, wy, un=(r == 2 and not left))
            s[r][7] = put_hand(s[r][7], s_ang[0], sx, sy, un=False)
            s[r][8] = put_hand(s[r][8], s_ang[1], sx, sy, un=False)
        elif kind == "thuong":
            ang = [85, 0, -115 if left else -62][r]
            s[r][5] = put_hand(s[r][5], ang, fx, fy, g=(17, 15), un=(r == 2))
            s[r][6] = put_hand(s[r][6], ang, fx, fy, g=(15, 17), un=(r == 2))
            s[r][7] = put_hand(s[r][7], ang, sx, sy, g=(9, 23), un=False)
            s[r][8] = put_hand(s[r][8], ang, sx, sy, g=(11, 21), un=False)
        elif kind == "cung":
            # Cung giữ cố định ở tay trước; vòng cung hướng theo chiều bắn
            ang = [180, 90, 20 if left else -15][r]
            s[r][5] = put_hand(s[r][5], ang, fx, fy, un=False)
            s[r][6] = put_hand(s[r][6], ang, fx - (0 if left else 1), fy, un=False)
            s[r][7] = put_hand(s[r][7], ang, sx, sy, un=False)
            s[r][8] = put_hand(s[r][8], ang, sx, sy, un=False)
        elif kind == "truong":
            w_ang = [-78, -82, -105 if left else -85][r]
            s_ang = [48, -28, -120 if left else -60][r]
            s[r][5] = put_hand(s[r][5], w_ang, wx, wy, g=(13, 19), un=(r == 2))
            s[r][6] = put_hand(s[r][6], w_ang + 12, wx, wy, g=(13, 19), un=(r == 2))
            s[r][7] = put_hand(s[r][7], s_ang, sx, sy, g=(11, 21), un=False)
            s[r][8] = put_hand(s[r][8], s_ang + 10, sx, sy, g=(11, 21), un=False)
    return s


# =============================================================================
# 3. Nhóm màu (tóc, áo, da) và đổi màu giữ chênh lệch sáng tối
# =============================================================================

# Mỗi dáng liệt kê các dải màu đậm -> nhạt cho toc (vo_tang không có), ao, da.
# Với hiep_khach thêm ao_phu (dải đỏ ở đai/băng trán) để Ma tu / Yêu tu trùng hệt bản hiện nay.
NHOM_MAU_DANG = {
    "hiep_khach": {
        "toc": ["#201d31", "#333049"],
        "ao": ["#182837", "#213f50", "#29586a", "#367980", "#58a394"],
        "ao_phu": ["#461631", "#771e32", "#aa2831", "#e04831"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
    "vo_tang": {
        "ao": ["#613629", "#945332", "#c58345", "#f3b854", "#ffdb83"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
    "anh_ve": {
        "toc": ["#201d31", "#333049"],
        "ao": ["#492567", "#505069", "#77768a", "#a4a1ac"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
    "cam_nu": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#613629", "#945332", "#c58345", "#f29474"],
        "da": ["#ffbe91", "#fff1d7"],
    },
    "tuyet_nu": {
        "toc": ["#505069", "#77768a", "#a4a1ac", "#d2ced0"],
        "ao": ["#182837", "#293659", "#37588c", "#29586a", "#367980", "#58a394"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
    "liep_nu": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#224435", "#447040", "#81aa45"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
    "nu_tuong": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#461631", "#771e32", "#aa2831", "#e04831"],
        "da": ["#f29474", "#ffbe91", "#fff1d7"],
    },
}

# 8 màu tóc, 8 màu áo (3 màu đầu: Tiên tu/gốc, Ma tu, Yêu tu), 5 màu da.
# Tuyệt đối không dùng #d8301c và #ff5a3a cho áo.
BANG_TOC = [
    {"ma": "goc", "ten": "Màu gốc", "dai": None},
    {"ma": "den_muc", "ten": "Đen mực", "dai": ["#161622", "#2b2b3d", "#4c4d64"]},
    {"ma": "nau_hat_de", "ten": "Nâu hạt dẻ", "dai": ["#3d2219", "#6e402a", "#a86f49"]},
    {"ma": "bac_suong", "ten": "Bạc sương", "dai": ["#64687a", "#9ea2b4", "#e0e3ec"]},
    {"ma": "vang_kim", "ten": "Vàng kim", "dai": ["#694718", "#a87928", "#e8c566"]},
    {"ma": "do_tham", "ten": "Đỏ thẫm", "dai": ["#421422", "#782334", "#b53c4e"]},
    {"ma": "xanh_cham", "ten": "Xanh chàm", "dai": ["#182545", "#2d4c82", "#5984c4"]},
    {"ma": "tim_khoi", "ten": "Tím khói", "dai": ["#311c4a", "#5c3b82", "#9c75c7"]},
]

BANG_AO = [
    {"ma": "tien", "ten": "Gốc / Tiên tu", "dai": None, "phu": None},
    {"ma": "ma", "ten": "Đỏ rượu (Ma tu)", "dai": ["#38121d", "#5c1727", "#852035", "#ad3249"], "phu": ["#2c1542", "#4e2273", "#7533a6", "#a154d9"]},
    {"ma": "yeu", "ten": "Hổ phách (Yêu tu)", "dai": ["#422a15", "#70481e", "#a86d28", "#d99d45"], "phu": ["#1d402f", "#2c6b4d", "#3d966b", "#5ec291"]},
    {"ma": "luc_truc", "ten": "Lục trúc", "dai": ["#183628", "#2b5c41", "#478a5b", "#77ba73"], "phu": None},
    {"ma": "lam_thien", "ten": "Lam thiên", "dai": ["#17254a", "#26437d", "#3e6bb0", "#6ba0de"], "phu": None},
    {"ma": "tu_ha", "ten": "Tử hà", "dai": ["#2d1745", "#4f2a75", "#7a47a8", "#ab76d4"], "phu": None},
    {"ma": "bach_van", "ten": "Bạch vân", "dai": ["#4d5063", "#797c91", "#adb0c2", "#dfe1eb"], "phu": None},
    {"ma": "huyen_hac", "ten": "Huyền hắc", "dai": ["#181824", "#2c2c3d", "#45465c", "#696b85"], "phu": None},
]

BANG_DA = [
    {"ma": "goc", "ten": "Màu gốc", "dai": None},
    {"ma": "trang_su", "ten": "Trắng sứ", "dai": ["#ebb0a2", "#ffd9c7", "#fff6ed"]},
    {"ma": "vang_am", "ten": "Vàng ấm", "dai": ["#d68d5c", "#edb47c", "#fae0b4"]},
    {"ma": "mat_ong", "ten": "Mật ong", "dai": ["#a66441", "#cc8a5c", "#e8b98a"]},
    {"ma": "dong_nau", "ten": "Đồng nâu", "dai": ["#6e3e29", "#945a3d", "#ba815e"]},
]

# Luật hue gốc của hiep_khach cho Ma tu / Yêu tu để nhân vật cũ giữ giống hệt
_T, _R = (165, 215, 0.2, 0.12), (338, 12, 0.45, 0.2)
_HERO_ORG = {
    1: [(*_T, 352, 1.25, 0.8), (*_R, 268, 0.8, 1)],
    2: [(*_T, 28, 1.15, 1.12), (*_R, 150, 0.75, 0.95)],
}


def hex_to_rgb(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))


def sample_ramp(ramp_hex, n):
    """Lấy đúng n bậc màu đều dọc theo dải ramp_hex (giữ nguyên độ tương phản sáng tối)."""
    pts = [np.array(hex_to_rgb(h), float) for h in ramp_hex]
    if n == 1:
        return [tuple(int(round(v)) for v in pts[len(pts) // 2])]
    out = []
    for i in range(n):
        u = i / (n - 1) * (len(pts) - 1)
        lo = int(u)
        hi = min(len(pts) - 1, lo + 1)
        f = u - lo
        c = pts[lo] * (1 - f) + pts[hi] * f
        out.append(tuple(int(round(v)) for v in c))
    return out


def doi_mau(im, body_id, hair_i=0, cloth_i=0, skin_i=0):
    """Đổi màu tóc, áo, da cho một khung hình theo bảng NHOM_MAU_DANG."""
    g = NHOM_MAU_DANG[body_id]
    # hiep_khach mặc áo Ma tu / Yêu tu: dùng đúng hàm hue của atlas cũ để giữ y hệt nhân vật cũ
    cur = im
    hero_exact_cloth = body_id == "hiep_khach" and cloth_i in _HERO_ORG
    if hero_exact_cloth:
        cur = hue(cur, _HERO_ORG[cloth_i])

    a = np.array(cur).copy()
    lut = {}

    if hair_i > 0 and "toc" in g:
        src = g["toc"]
        dst = sample_ramp(BANG_TOC[hair_i]["dai"], len(src))
        for s_hex, d_rgb in zip(src, dst):
            lut[hex_to_rgb(s_hex)] = d_rgb

    if cloth_i > 0 and not hero_exact_cloth:
        src = g["ao"]
        dst = sample_ramp(BANG_AO[cloth_i]["dai"], len(src))
        for s_hex, d_rgb in zip(src, dst):
            lut[hex_to_rgb(s_hex)] = d_rgb
        if "ao_phu" in g and BANG_AO[cloth_i].get("phu"):
            src_p = g["ao_phu"]
            dst_p = sample_ramp(BANG_AO[cloth_i]["phu"], len(src_p))
            for s_hex, d_rgb in zip(src_p, dst_p):
                lut[hex_to_rgb(s_hex)] = d_rgb

    if skin_i > 0:
        src = g["da"]
        dst = sample_ramp(BANG_DA[skin_i]["dai"], len(src))
        for s_hex, d_rgb in zip(src, dst):
            lut[hex_to_rgb(s_hex)] = d_rgb

    if not lut:
        return cur
    vis = a[..., 3] > 0
    out = a.copy()
    for sr, dr in lut.items():
        m = vis & (a[..., 0] == sr[0]) & (a[..., 1] == sr[1]) & (a[..., 2] == sr[2])
        out[m, 0], out[m, 1], out[m, 2] = dr
    return Image.fromarray(out)


def xuat_nhom_mau():
    # Kiểm không màu áo nào phạm màu cấm #d8301c / #ff5a3a
    for entry in BANG_AO:
        for h in (entry["dai"] or []) + (entry.get("phu") or []):
            assert h.lower() not in CAM_DO_AO, f"Màu áo phạm màu cấm: {h}"
    data = {
        "dang": NHOM_MAU_DANG,
        "toc": BANG_TOC,
        "ao": BANG_AO,
        "da": BANG_DA,
    }
    os.makedirs(KIEM, exist_ok=True)
    with open(KIEM + "nhom-mau.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# =============================================================================
# 4. Ba ảnh nộp (phóng 3x, nền xám #3a3440 và nền tuyết, ghi mã từng ô) + ảnh kiểm tay 6x
# =============================================================================

_SNOW_TILE = None


def snow_tile(w, h):
    global _SNOW_TILE
    if _SNOW_TILE is None:
        im = Image.open(NEN_TUYET).convert("RGB")
        _SNOW_TILE = im.crop((950, 120, 1214, 384))
    return _SNOW_TILE.crop((0, 0, w, h))


def paste_cell(sheet, x0, y0, cell_w, cell_h, im, label, snow=False, scale=3, crop_box=(10, 22, 94, 102)):
    """Vẽ một ô có nền xám #3a3440 hoặc nền tuyết, nhân vật phóng đúng scale lần, nhãn mã ở trên."""
    hdr = 18
    if snow:
        bg = snow_tile(cell_w, cell_h)
        sheet.paste(bg, (x0, y0))
    else:
        ImageDraw.Draw(sheet).rectangle([x0, y0, x0 + cell_w - 1, y0 + cell_h - 1], fill=(58, 52, 64))
    dr = ImageDraw.Draw(sheet)
    dr.rectangle([x0, y0, x0 + cell_w - 1, y0 + hdr - 1], fill=(24, 21, 31))
    dr.rectangle([x0, y0, x0 + cell_w - 1, y0 + cell_h - 1], outline=(90, 84, 102))
    dr.text((x0 + 5, y0 + 3), label, fill=(245, 240, 225))
    sub = im.crop(crop_box) if crop_box else im
    big = sub.resize((sub.width * scale, sub.height * scale), Image.NEAREST)
    px = x0 + (cell_w - big.width) // 2
    py = y0 + hdr + (cell_h - hdr - big.height) // 2
    sheet.paste(big, (px, py), big)


def ve_thu_than():
    """thu-than.png: 7 dáng x 9 ô (đứng 3 hướng, đi, đánh kiem/cung/truong/quyen, ngã), phóng 3x."""
    bodies = ["hiep_khach", "vo_tang", "anh_ve", "cam_nu", "tuyet_nu", "liep_nu", "nu_tuong"]
    cols = [
        ("dung-xuong", "quyen", 0, 0),
        ("dung-ngang", "quyen", 1, 0),
        ("dung-len", "quyen", 2, 0),
        ("di", "quyen", 1, 2),
        ("kiem", "kiem", 1, 7),
        ("cung", "cung", 1, 7),
        ("truong", "truong", 1, 7),
        ("quyen", "quyen", 1, 7),
        ("nga", "quyen", 0, 13),
    ]
    cw, ch = 84 * 3 + 8, 80 * 3 + 24  # 260 x 264
    sheet = Image.new("RGB", (cw * len(cols), ch * len(bodies)), (30, 26, 36))
    for r_i, b in enumerate(bodies):
        cache = {}
        for c_i, (lbl, wp, d_dir, f_idx) in enumerate(cols):
            if wp not in cache:
                cache[wp] = build_body(b, wp)
            im = cache[wp][d_dir][f_idx]
            paste_cell(sheet, c_i * cw, r_i * ch, cw, ch, im, f"{b} | {lbl}", snow=((r_i + c_i) % 2 == 1), scale=3)
    sheet.save(KIEM + "thu-than.png")


def ve_thu_mau():
    """thu-mau.png: cam_nu và hiep_khach, mỗi dáng đủ 8 màu tóc, 8 màu áo, 5 màu da, phóng 3x."""
    cw, ch = 64 * 3 + 12, 64 * 3 + 26  # 204 x 218
    crop_face = (20, 34, 84, 98)  # 64x64 ôm gọn nhân vật
    rows_spec = []
    for b in ("cam_nu", "hiep_khach"):
        base = build_body(b, "quyen")[0][0]
        rows_spec.append((b, "toc", [(x["ma"], doi_mau(base, b, hair_i=i)) for i, x in enumerate(BANG_TOC)]))
        rows_spec.append((b, "ao", [(x["ma"], doi_mau(base, b, cloth_i=i)) for i, x in enumerate(BANG_AO)]))
        rows_spec.append((b, "da", [(x["ma"], doi_mau(base, b, skin_i=i)) for i, x in enumerate(BANG_DA)]))
    sheet = Image.new("RGB", (cw * 8, ch * len(rows_spec)), (30, 26, 36))
    for r_i, (b, grp, items) in enumerate(rows_spec):
        for c_i, (ma, im) in enumerate(items):
            paste_cell(
                sheet,
                c_i * cw,
                r_i * ch,
                cw,
                ch,
                im,
                f"{b} | {grp}:{ma}",
                snow=((r_i + c_i) % 2 == 1),
                scale=3,
                crop_box=crop_face,
            )
    sheet.save(KIEM + "thu-mau.png")


def ve_thu_yeu():
    """thu-yeu.png: yêu hình hồ ly, hổ, rắn, 3 hướng, cạnh người đứng, phóng 3x."""
    human_m = build_body("hiep_khach", "quyen")[0][0]
    human_f = build_body("cam_nu", "quyen")[0][0]
    fox_frames = [cell48(f) for f in cells(L("fox_motion.png"), 48, 48)[0]]
    tiger = fighter("tiger")
    viper = fighter("viper")
    rows = [
        (
            "ho_ly",
            [
                ("nguoi: hiep_khach", human_m),
                ("ho_ly | dung (1 huong)", fox_frames[0]),
                ("ho_ly | chay (khung 1)", fox_frames[1]),
                ("ho_ly | danh (khung 3)", fox_frames[3]),
                ("ho_ly | nga (khung 5)", fox_frames[5]),
            ],
        ),
        (
            "ho",
            [
                ("nguoi: hiep_khach", human_m),
                ("ho | xuong", tiger[0][0]),
                ("ho | ngang", tiger[1][0]),
                ("ho | len", tiger[2][0]),
                ("ho | danh/niem", tiger[1][10]),
            ],
        ),
        (
            "xa",
            [
                ("nguoi: cam_nu", human_f),
                ("xa | xuong", viper[0][0]),
                ("xa | ngang", viper[1][0]),
                ("xa | len", viper[2][0]),
                ("xa | danh", viper[1][7]),
            ],
        ),
    ]
    cw, ch = 84 * 3 + 8, 80 * 3 + 24
    sheet = Image.new("RGB", (cw * 5, ch * 3), (30, 26, 36))
    for r_i, (_, items) in enumerate(rows):
        for c_i, (lbl, im) in enumerate(items):
            paste_cell(sheet, c_i * cw, r_i * ch, cw, ch, im, lbl, snow=((r_i + c_i) % 2 == 1), scale=3)
    sheet.save(KIEM + "thu-yeu.png")


def ve_kiem_tay_6x():
    """Ảnh phóng 6x kiểm tay cầm 5 vũ khí (kiem, dao, thuong, cung, truong) ở đủ 3 hướng."""
    bodies = ["vo_tang", "anh_ve", "cam_nu", "tuyet_nu", "liep_nu", "nu_tuong"]
    wps = ["kiem", "dao", "thuong", "cung", "truong"]
    # Mỗi dáng xuất 1 ảnh riêng 6x: 5 vũ khí (hàng) x 3 hướng khung đánh i=7 (cột) -> dễ soi rõ từng điểm ảnh
    os.makedirs(KIEM + "soi/", exist_ok=True)
    crop = (14, 26, 90, 96)  # 76 x 70 -> 456 x 420 ở 6x
    cw, ch = 76 * 6 + 4, 70 * 6 + 22
    for b in bodies:
        sh = Image.new("RGB", (cw * 3, ch * len(wps)), (30, 26, 36))
        for r_i, wp in enumerate(wps):
            fr = build_body(b, wp)
            for d_i, dn in enumerate(("xuong", "ngang", "len")):
                paste_cell(sh, d_i * cw, r_i * ch, cw, ch, fr[d_i][7], f"{b} | {wp} | {dn} (i=7)", snow=False, scale=6, crop_box=crop)
        sh.save(KIEM + f"soi/tay6x-{b}.png")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Dựng thân nhân vật T13 phần A")
    ap.add_argument("--soi", action="store_true", help="Xuất thêm ảnh phóng 4x so gỡ đồ và 6x kiểm tay cầm vũ khí")
    args = ap.parse_args()
    kq = go_do_tat_ca(soi=args.soi)
    print("Bảng số điểm ảnh đồ cũ (trước -> sau):")
    for ma, (do, truoc, sau) in kq.items():
        print(f"  {ma:10s} | {do:15s} | {truoc:4d} -> {sau:4d}")
    xuat_nhom_mau()
    ve_thu_than()
    ve_thu_mau()
    ve_thu_yeu()
    if args.soi:
        ve_kiem_tay_6x()
    print("Đã xuất: nhom-mau.json, thu-than.png, thu-mau.png, thu-yeu.png")
