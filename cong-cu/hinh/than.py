"""Công cụ dựng thân nhân vật (T13 phần A): gỡ đồ cầm sẵn, lắp 6 vũ khí, chia nhóm màu và xuất ba ảnh thử.

Chạy: python cong-cu/hinh/than.py [--soi]
Dùng lại hàm trong chung.py, không sửa src/ hay public/.
"""

import argparse
import io
import json
import os
import subprocess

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
NEN_TUYET = G + "/../../public/assets/nen/tuyet.webp"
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
            if r == 0:
                bow[41:44, 39:40] = False
            elif c == 0:
                bow[41:44, 38:39] = False
            quiv = poly_mask([(18, 35), (26, 35), (26, 44), (20, 44)]) if r == 0 else poly_mask([(22, 36), (28, 36), (28, 44), (23, 44)])
        elif c == 3:
            bow = rect_mask(40, 28, 48, 50) | rect_mask(38, 45, 42, 50)
            quiv = poly_mask([(17, 35), (25, 35), (26, 45), (19, 45)])
        elif c == 4:
            bow = rect_mask(42, 20, 53, 50) | rect_mask(37, 20, 53, 31) | rect_mask(37, 41, 53, 50) | rect_mask(39, 34, 43, 37)
            quiv = poly_mask([(18, 35), (26, 35), (26, 45), (19, 45)])
        else:
            bow = rect_mask(40, 31, 50, 50) | rect_mask(38, 44, 42, 50)
            quiv = poly_mask([(18, 32), (25, 32), (26, 43), (19, 43)])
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


HUNTER_LEGGINGS_MAP = {
    # Quần bó tối màu (tách hẳn bảng màu tóc #201d31/#333049/#505069 để đổi màu tóc không dính quần)
    (255, 255, 242): (84, 82, 104, 255),
    (255, 241, 215): (84, 82, 104, 255),
    (210, 206, 208): (84, 82, 104, 255),
    (255, 190, 145): (56, 54, 76, 255),
    (164, 161, 172): (56, 54, 76, 255),
    (242, 148, 116): (36, 34, 52, 255),
}


def paint_hunter_leggings(f, mask, include_gray77=False):
    """Tô quần bó tối màu từ vạt váy xuống tới ống giày trên khung 64x64 của liep_nu."""
    out = f.copy()
    cmap = dict(HUNTER_LEGGINGS_MAP)
    if include_gray77:
        cmap[(119, 118, 138)] = (36, 34, 52, 255)
    for y, x in zip(*np.nonzero(mask & (out[..., 3] > 0))):
        rgb = (int(out[y, x, 0]), int(out[y, x, 1]), int(out[y, x, 2]))
        if rgb in cmap:
            out[y, x] = cmap[rgb]
    return out


def hunter_thigh_mask(kind, r=0, c=0):
    if kind == "than":
        return rect_mask(23, 47, 40, 51)
    if kind == "cast":
        return rect_mask(25, 49, 37, 52)
    # fall: c=0 quỳ (đùi/đầu gối y=54..58, giữ tay y<=50 và mặt y<=41); c=1 nằm (đùi x=35..43, y=52..58, giữ đầu và tay)
    return rect_mask(26, 54, 41, 59) if c == 0 else rect_mask(35, 52, 43, 58)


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
            if (r, c) == (0, 5):
                # Xóa dấu chữ thập viền tối còn sót từ lông đuôi tên ở x=20..24, y=33..36
                m_quiv |= rect_mask(19, 32, 24, 37) & color_in(f, [(32, 29, 49), (16, 15, 32), (51, 48, 73), (80, 80, 105)])
            f[m_quiv] = 0
            f = seal_outline(clean_isolated(f, 6), m_bow | m_quiv)
            f = paint_hunter_leggings(f, hunter_thigh_mask("than", r, c))
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def clean_hunter_cast(cast_sheet):
    a = np.array(cast_sheet).copy()
    for c in range(a.shape[1] // 64):
        f = a[:, c * 64 : (c + 1) * 64]
        a[:, c * 64 : (c + 1) * 64] = paint_hunter_leggings(f, hunter_thigh_mask("cast", 0, c), include_gray77=True)
    return Image.fromarray(a)


def clean_hunter_fall(fall_sheet):
    a = np.array(fall_sheet).copy()
    for c in range(a.shape[1] // 64):
        f = a[:, c * 64 : (c + 1) * 64]
        a[:, c * 64 : (c + 1) * 64] = paint_hunter_leggings(f, hunter_thigh_mask("fall", 0, c))
    return Image.fromarray(a)


def general_item_masks(r, c):
    intr = np.zeros((64, 64), bool)
    if c in (0, 1, 2):
        if r == 0:
            prot = rect_mask(16, 18, 24, 58) | rect_mask(25, 18, 25, 40)
        elif r == 1:
            if c == 1:
                prot = rect_mask(16, 18, 24, 58) | rect_mask(25, 18, 25, 41)
            else:
                # Ở r1c0 và r1c2 cán thương rộng 2 px tại x=24..25 kéo thẳng từ tay xuống đất (y=18..58)
                prot = rect_mask(16, 18, 25, 58)
        else:
            # Hướng lưng: cán thương đi sau áo choàng đỏ ở y=45..55, chỉ xóa phần ló trên và dưới
            prot = rect_mask(16, 18, 24, 44) | rect_mask(25, 18, 25, 43) | rect_mask(16, 56, 25, 58)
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


def clean_general(sheet, old_bug=False):
    a = np.array(sheet).copy()
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            if old_bug and c in (0, 1, 2):
                prot = rect_mask(16, 18, 25, 40) | rect_mask(16, 41, 24, 58)
                intr = np.zeros((64, 64), bool)
            else:
                prot, intr = general_item_masks(r, c)
            f[prot] = 0
            if intr.any():
                f = fill_interior_gap(f, intr, axis="y" if c == 4 else "x")
                f[intr & color_in(f, [(255, 255, 242), (210, 206, 208), (164, 161, 172)])] = (119, 30, 50, 255)
            f = clean_isolated(f, 6)
            # Không kẻ lại viền tối dọc dài >8px lên mép ngoài áo choàng đỏ của nu_tuong
            if not old_bug and c in (0, 1, 2) and r in (0, 1):
                f = seal_outline(f, prot & rect_mask(16, 18, 26, 45))
            else:
                f = seal_outline(f, prot | intr)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def find_dark_rods(sheet, min_len=9):
    """Kiểm bằng hình dạng: tìm cột/đoạn điểm ảnh tối, mảnh, dài >= min_len (>8 px) nằm ngoài thân.

    Hai tiêu chí hình dạng độc lập với màu món đồ:
      1) Cột dọc tối (lum < 220) dài >= min_len nằm sát mép ngoài (một bên trống) CÓ phần nhô mảnh
         ra ngoài thân (>= 2 điểm có cả hai bên trống hoặc nằm trong dải ngang rộng <= 2 px),
         loại trừ đuôi tóc ở phần đầu (y < 38).
      2) Đoạn mảnh (dọc hoặc xiên, bề rộng vuông góc <= 2 px) dài >= min_len tách khỏi thân.
    """
    a = np.array(sheet)
    rows, cols = a.shape[0] // 64, a.shape[1] // 64
    hits = []
    for r in range(rows):
        for c in range(cols):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
            vis = f[..., 3] > 0
            lum = f[..., 0].astype(int) + f[..., 1].astype(int) + f[..., 2].astype(int)
            dark = vis & (lum < 220)
            # 1) Cột dọc tối ở biên ngoài có phần nhô mảnh ra ngoài thân (bắt cán thương r1c0/r1c2)
            for x in range(1, 63):
                run = 0
                protrude = 0
                y_start = 0
                for y in range(64):
                    l_empty = not vis[y, x - 1]
                    r_empty = not vis[y, x + 1]
                    l2_empty = (x < 2) or (not vis[y, x - 2])
                    r2_empty = (x > 61) or (not vis[y, x + 2])
                    is_edge = dark[y, x] and (l_empty or r_empty)
                    is_thin = dark[y, x] and ((l_empty and r_empty) or (l_empty and r2_empty) or (r_empty and l2_empty))
                    if is_edge:
                        if run == 0:
                            y_start = y
                        run += 1
                        if is_thin:
                            protrude += 1
                    else:
                        y_end = y - 1
                        if run >= min_len and protrude >= 2 and y_end >= 40:
                            hits.append((r, c, "doc", (x, y_start, y_end), run, protrude))
                        run = 0
                        protrude = 0
                if run >= min_len and protrude >= 2 and 63 >= 40:
                    hits.append((r, c, "doc", (x, y_start, 63), run, protrude))
            # 2) Đoạn xiên mảnh tối nằm ngoài thân (cả hai phía vuông góc đều trống ở hầu hết các điểm)
            for dx, dy in ((1, 1), (-1, 1)):
                for sy in range(64):
                    for sx in range(64):
                        px, py = sx - dx, sy - dy
                        if 0 <= px < 64 and 0 <= py < 64 and dark[py, px]:
                            continue
                        x, y, run, thin_cnt = sx, sy, 0, 0
                        while 0 <= x < 64 and 0 <= y < 64 and dark[y, x]:
                            p1x, p1y = x - dy, y + dx
                            p2x, p2y = x + dy, y - dx
                            e1 = not (0 <= p1x < 64 and 0 <= p1y < 64 and vis[p1y, p1x])
                            e2 = not (0 <= p2x < 64 and 0 <= p2y < 64 and vis[p2y, p2x])
                            if e1 or e2:
                                run += 1
                                if e1 and e2:
                                    thin_cnt += 1
                            else:
                                break
                            x += dx
                            y += dy
                        if run >= min_len and thin_cnt >= 3 and (sy + run * dy) >= 40:
                            hits.append((r, c, f"xien({dx},{dy})", (sx, sy), run, thin_cnt))
    return hits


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
        skin_cols = list(HUNTER_LEGGINGS_MAP.keys())
        for r in range(3):
            for c in range(6):
                f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
                bow, quiv = hunter_item_masks(r, c)
                total += int(((bow | quiv) & color_in(f, HUNTER_WOOD_RGB)).sum())
                total += int((hunter_thigh_mask("than", r, c) & color_in(f, skin_cols)).sum())
        ca = np.array(cast_sheet)
        for c in range(ca.shape[1] // 64):
            f = ca[:, c * 64 : (c + 1) * 64]
            total += int((hunter_thigh_mask("cast", 0, c) & color_in(f, skin_cols + [(119, 118, 138)])).sum())
        fa = np.array(fall_sheet)
        for c in range(fa.shape[1] // 64):
            f = fa[:, c * 64 : (c + 1) * 64]
            total += int((hunter_thigh_mask("fall", 0, c) & color_in(f, skin_cols)).sum())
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
    ("liep_nu", "hunter", "Cung, tên, đùi"),
    ("nu_tuong", "general", "Thương"),
]


# =============================================================================
# 1b. Chỉnh yêu hình: che bụng Xà tộc (viper) và gỡ đao cong Hổ tộc (tiger)
# =============================================================================

VIPER_BELLY_SKIN_RGB = [
    (255, 255, 242),
    (255, 241, 215),
    (255, 190, 145),
    (242, 148, 116),
    (210, 206, 208),
    (164, 161, 172),
    (197, 131, 69),
]

TIGER_BLADE_RGB = [
    (255, 255, 242),
    (255, 241, 215),
    (210, 206, 208),
    (164, 161, 172),
    (119, 118, 138),
]


def viper_belly_mask(r, c):
    """Vùng hở bụng/eo (giữa áo xanh lục và thắt lưng đỏ-nâu) cho từng khung trong 18 khung của viper."""
    boxes = {
        # Hàng 0: nhìn thẳng (down)
        (0, 0): (30, 41, 36, 45),
        (0, 1): (31, 41, 36, 45),
        (0, 2): (31, 41, 36, 45),
        (0, 3): (30, 41, 36, 45),
        (0, 4): (29, 41, 34, 45),
        (0, 5): (32, 41, 37, 45),
        # Hàng 1: nhìn ngang (side) — tránh cánh tay trái ở x<=33
        (1, 0): (34, 41, 38, 45),
        (1, 1): (32, 41, 36, 45),
        (1, 2): (33, 42, 37, 45),
        (1, 3): (31, 41, 37, 45),
        (1, 4): (28, 41, 34, 45),
        (1, 5): (34, 41, 39, 45),
        # Hàng 2: nhìn sau lưng (up)
        (2, 0): (30, 42, 36, 45),
        (2, 1): (30, 41, 35, 45),
        (2, 2): (31, 42, 35, 45),
        (2, 3): (30, 41, 35, 45),
        (2, 4): (26, 41, 32, 45),
        (2, 5): (33, 41, 38, 45),
    }
    x0, y0, x1, y1 = boxes[(r, c)]
    return rect_mask(x0, y0, x1, y1)


def viper_top_mask(r, c):
    """Vùng ngực, vai và bắp tay trên (đến sát cổ tay/găng xanh) của Xà tộc ở cả 18 khung, giữ mặt và bàn tay."""
    if r == 0:
        if c == 0:
            return rect_mask(24, 37, 40, 42)
        if c == 1:
            return rect_mask(24, 37, 40, 41) | rect_mask(25, 41, 28, 42)
        if c == 2:
            return rect_mask(24, 37, 40, 41) | rect_mask(25, 41, 28, 42)
        if c == 3:
            # Tay trái giơ lên tới găng xanh y=32 (giữ bàn tay y<=31), giữ mặt y<=35 và tay phải y>=43
            return rect_mask(21, 33, 28, 37) | rect_mask(25, 37, 40, 40) | rect_mask(37, 40, 41, 42)
        if c == 4:
            # Tay phải duỗi tới găng xanh x=41..42 (giữ bàn tay x>=43), giữ mặt y<=35
            return rect_mask(26, 36, 40, 40)
        # c == 5 (ngả người trúng đòn): mặt y<=33, ngực và vai ở y=35..40, bắp tay trái y=40..43
        return rect_mask(26, 35, 39, 40) | rect_mask(24, 40, 28, 43)
    if r == 1:
        if c == 0:
            return rect_mask(29, 36, 39, 41) | rect_mask(29, 40, 34, 42)
        if c == 1:
            return rect_mask(29, 36, 39, 40) | rect_mask(29, 40, 34, 41)
        if c == 2:
            return rect_mask(30, 36, 38, 41) | rect_mask(30, 40, 33, 42)
        if c == 3:
            # Tay giơ lên x=24..34, y=33..36; tránh mặt ở x>=36, y<=35 và bàn tay y<=31
            return poly_mask([(24, 33), (34, 33), (35, 36), (38, 36), (38, 40), (29, 40), (24, 35)])
        if c == 4:
            # Tay duỗi ngang tới găng xanh x=43 (giữ bàn tay x>=44 và mặt y<=34)
            return rect_mask(29, 35, 42, 40)
        # c == 5 (ngả người): mặt y<=32, ngực và vai y=35..41, bắp tay trái y=39..42
        return rect_mask(28, 35, 41, 41) | rect_mask(28, 39, 34, 42)
    # Hàng 2 (nhìn sau lưng): giữ bàn tay, che vai và bắp tay trên lộ hai bên tóc
    if c == 0:
        return rect_mask(24, 38, 29, 42) | rect_mask(35, 38, 40, 42)
    if c == 1:
        return rect_mask(32, 36, 38, 40)
    if c == 2:
        return rect_mask(24, 39, 28, 42) | rect_mask(34, 37, 39, 41)
    if c == 3:
        return poly_mask([(31, 33), (39, 33), (39, 38), (33, 39)])
    if c == 4:
        return rect_mask(28, 34, 39, 39)
    return rect_mask(33, 33, 40, 39)


def clean_viper(sheet):
    """Nối vải áo xanh lục (đúng bảng màu áo trên thân viper) che kín bụng, ngực và vai ở cả 18 khung."""
    a = np.array(sheet).copy()
    # Bộ màu vải áo của chính viper: sáng -> trung bình -> tối
    hi_g = (129, 170, 69, 255)   # #81aa45
    mid_g = (68, 112, 64, 255)   # #447040
    lo_g = (34, 68, 53, 255)     # #224435
    skin_map = {
        (255, 255, 242): hi_g,
        (255, 241, 215): hi_g,
        (255, 190, 145): mid_g,
        (210, 206, 208): mid_g,
        (242, 148, 116): lo_g,
        (164, 161, 172): lo_g,
        (197, 131, 69): lo_g,
    }
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            bm = viper_belly_mask(r, c)
            tm = viper_top_mask(r, c)
            for y, x in zip(*np.nonzero((bm | tm) & (f[..., 3] > 0))):
                rgb = (int(f[y, x, 0]), int(f[y, x, 1]), int(f[y, x, 2]))
                if rgb in skin_map:
                    f[y, x] = skin_map[rgb]
                elif tm[y, x] and rgb in ((148, 83, 50), (97, 54, 41), (119, 118, 138), (243, 184, 84)):
                    # Bóng cổ, khe ngực và viền vai chuyển sang xanh lục đậm liền mạch với thân áo
                    f[y, x] = lo_g
                elif bm[y, x] and rgb in ((148, 83, 50), (97, 54, 41)) and y <= 43:
                    # Viền bóng ngay dưới ngực (phía trên thắt lưng) nối liền xuống vải áo
                    f[y, x] = lo_g
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def count_viper_belly(sheet):
    a = np.array(sheet)
    total = 0
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
            total += int(((viper_belly_mask(r, c) | viper_top_mask(r, c)) & color_in(f, VIPER_BELLY_SKIN_RGB)).sum())
    return total


def tiger_blade_masks(r, c):
    """Trả (prot, intr): prot = phần lưỡi đao nhô ngoài thân (xóa), intr = phần đè lên quần/chân (vá lại)."""
    intr = np.zeros((64, 64), bool)
    if r == 0:
        if c in (0, 1, 2):
            prot = poly_mask([(8, 59), (10, 46), (15, 42), (22, 43), (21, 51), (15, 59)])
        elif c == 3:
            prot = poly_mask([(16, 26), (17, 15), (32, 14), (32, 22), (23, 29)])
        elif c == 4:
            prot = poly_mask([(43, 27), (63, 27), (63, 45), (43, 45)])
        else:
            prot = poly_mask([(8, 59), (10, 45), (15, 42), (22, 43), (21, 51), (15, 59)])
    elif r == 1:
        if c == 0:
            # Lưỡi đao đè quần/chân trước ở y=46..51 và ống chân x=35..40; khe giữa hai chân (x=28..34, y=52..56) xóa thoáng
            prot = poly_mask([(26, 52), (34, 52), (34, 56), (27, 56)])
            intr = poly_mask([(24, 46), (32, 46), (36, 51), (26, 51)]) | rect_mask(35, 51, 40, 55)
        elif c == 1:
            prot = poly_mask([(25, 51), (34, 51), (35, 56), (26, 56)])
            intr = poly_mask([(23, 45), (30, 45), (34, 51), (24, 51)])
        elif c == 2:
            prot = poly_mask([(27, 52), (37, 52), (37, 56), (27, 56)])
            intr = poly_mask([(24, 46), (31, 46), (36, 52), (25, 52)])
        elif c == 3:
            prot = poly_mask([(17, 27), (19, 13), (34, 13), (33, 22), (24, 29)])
        elif c == 4:
            prot = poly_mask([(43, 26), (63, 26), (63, 44), (43, 44)])
        else:
            # r1c5: vá đùi, cổ chân sau (x=26..30) và ống chân trước (x=35..42); xóa khe thoáng giữa hai chân (x=31..34, y=52..56)
            prot = poly_mask([(31, 52), (34, 52), (34, 56), (31, 56)])
            intr = poly_mask([(23, 43), (30, 43), (36, 51), (26, 51)]) | rect_mask(26, 51, 30, 55) | rect_mask(35, 51, 42, 56)
    else:
        if c in (0, 1, 2):
            prot = poly_mask([(41, 44), (47, 43), (54, 50), (54, 59), (44, 59), (41, 52)])
        elif c == 3:
            prot = poly_mask([(29, 13), (44, 14), (47, 26), (41, 29), (29, 21)])
        elif c == 4:
            prot = poly_mask([(47, 19), (63, 19), (63, 39), (47, 39)])
        else:
            prot = poly_mask([(42, 44), (48, 43), (55, 50), (55, 59), (45, 59), (42, 52)])
    return prot, intr


def _fix_tiger_side_legs(f, c):
    """Vẽ lại ống chân lông cam có vằn và viền tối 1 px nối liền bàn chân cho yeu_ho r1c0, r1c1, r1c2, r1c5."""
    pal = {
        ".": (0, 0, 0, 0),
        "A": (16, 15, 32, 255),
        "B": (32, 29, 49, 255),
        "C": (51, 48, 73, 255),
        "D": (70, 22, 49, 255),
        "F": (97, 54, 41, 255),
        "J": (148, 83, 50, 255),
        "M": (197, 131, 69, 255),
    }

    def paint(x0, y0, rows):
        for dy, line in enumerate(rows):
            for dx, ch in enumerate(line):
                if ch != " ":
                    f[y0 + dy, x0 + dx] = pal[ch]

    if c == 0:
        # Lấp lỗ 1 px còn sót ở chân sau (y=53, x=26..28) theo màu lông kề bên
        paint(26, 53, ["JMB"])
        # Uốn gấu quần giữa hai chân cho tự nhiên (bỏ dải ngang thẳng do lưỡi đao để lại)
        paint(30, 50, ["BBBBB"])
        paint(30, 51, ["....."])
        # Xóa mảng đen vuông ở ống chân trước (x=35..43, y=51..56) và vẽ lại ống chân lông cam + vằn
        paint(
            35,
            51,
            [
                "..BBBBBBB",
                "..BFJMJB.",
                "..BJMBFB.",
                "..BFJMJB.",
                "..BJMJFB.",
                "..BF     ",
            ],
        )
    elif c == 1:
        # Gọt mép ngang dư của lưỡi đao ở gấu quần giữa hai chân (y=50, x=27..32), giữ ống chân trước nguyên vẹn
        paint(27, 49, ["BBBBBB"])
        paint(26, 50, ["B......"])
    elif c == 2:
        # Gọt mép ngang dư của lưỡi đao ở gấu quần giữa hai chân và bù 1 px khuyết ở chân sau
        paint(28, 50, ["BBBBBB"])
        paint(28, 51, ["......."])
        paint(26, 53, ["DFB"])
    elif c == 5:
        # Xóa mảng đen dọc ở cả chân sau (x=26..32) lẫn chân trước (x=35..43) và vẽ lại hai ống chân lông cam + vằn
        paint(
            26,
            50,
            [
                "BCCCCCCCB..BCCCCC",
                ".BBBBBBB...BBBBBB",
                ".BFJMJB.....BFJMJB",
                ".BJMBFB.....BJMBFB",
                ".BFJMJB.....BFJMJB",
                ".BJMJFB.....BJMJFB",
                "            ..BF  ",
            ],
        )
        # Nối mượt mép đáy quần ở y=50 (không khuyết 2 px) và xóa đen dư bên trái bàn chân trước
        paint(34, 50, ["BBBB"])
        paint(35, 56, ["..."])
    return f


def clean_tiger(sheet):
    """Gỡ sạch thanh đao cong khỏi tất cả 18 khung của Hổ tộc, vá lại quần ở các khung nhìn ngang."""
    a = np.array(sheet).copy()
    blade_ext = TIGER_BLADE_RGB + [(80, 80, 105), (51, 48, 73), (32, 29, 49), (16, 15, 32)]
    hilt_green = [(129, 170, 69), (201, 228, 110), (68, 112, 64)]
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64].copy()
            prot, intr = tiger_blade_masks(r, c)
            # Gỡ chắn tay màu xanh lá nhỏ ở chuôi đao (nếu có)
            hg = color_in(f, hilt_green) & (dilate4(prot | intr, 3))
            if hg.any():
                if r == 1 and c in (0, 1, 2, 5):
                    f[hg] = (51, 48, 73, 255)
                else:
                    f[hg] = 0
            if intr.any():
                # Phần đè trên quần/đùi/ống chân: thay điểm ảnh lưỡi đao sáng/xám bằng màu quần kề bên
                b_in = intr & color_in(f, TIGER_BLADE_RGB + [(80, 80, 105)])
                f = fill_interior_gap(f, b_in, axis="y")
                # Điểm ảnh nào vẫn còn sáng hoặc bị trống bên trong đùi/chân thì lấp màu quần tối #333049
                rem = b_in & ((f[..., 3] == 0) | color_in(f, TIGER_BLADE_RGB + [(80, 80, 105)]))
                f[rem] = (51, 48, 73, 255)
                # Phần lưỡi đao thò ra khoảng trống giữa hai chân: xóa lưỡi đao + viền dính sát lưỡi
                b_out = prot & color_in(f, TIGER_BLADE_RGB + [(80, 80, 105)])
                out_edge = prot & dilate4(b_out) & color_in(f, [(32, 29, 49), (16, 15, 32), (51, 48, 73)])
                m_del = b_out | out_edge
                f[m_del] = 0
                f = seal_outline(clean_isolated(f, 5), m_del)
                # Vẽ lại ống chân lông cam + vằn + viền tối 1 px liền bàn chân cho r1c0, r1c1, r1c2, r1c5
                # (lấy đúng bảng màu lông từ chân sau của chính khung đó)
                f = _fix_tiger_side_legs(f, c)
            elif c == 4:
                # Khung đánh chém ngang: toàn bộ vùng prot nằm ngoài nắm đấm là lưỡi đao, xóa sạch
                m_del = prot & (f[..., 3] > 0)
                f[m_del] = 0
                f = seal_outline(clean_isolated(f, 5), m_del)
            else:
                # Ngoài thân: xóa toàn bộ lưỡi đao và viền quanh lưỡi trong vùng prot
                b_core = prot & color_in(f, TIGER_BLADE_RGB)
                m_del = b_core | (prot & dilate4(b_core, 2) & color_in(f, blade_ext + [(97, 54, 41), (70, 22, 49)]))
                f[m_del] = 0
                f = seal_outline(clean_isolated(f, 5), m_del)
            a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64] = f
    return Image.fromarray(a)


def count_tiger_blade(sheet):
    a = np.array(sheet)
    total = 0
    for r in range(3):
        for c in range(6):
            f = a[r * 64 : (r + 1) * 64, c * 64 : (c + 1) * 64]
            prot, intr = tiger_blade_masks(r, c)
            total += int(((prot | intr) & color_in(f, TIGER_BLADE_RGB)).sum())
    return total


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
            cast_im = clean_hunter_cast(cast_im)
            fall_im = clean_hunter_fall(fall_im)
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

    # Yêu hình Hổ tộc (gỡ đao cong) và Xà tộc (vẽ vải che bụng)
    d_ho = NGUON_THAN + "yeu_ho/"
    os.makedirs(d_ho, exist_ok=True)
    raw_ho = L("cast/tiger.png")
    fall_ho = L("magic/tiger_fall.png")
    ho_truoc = count_tiger_blade(raw_ho)
    sach_ho = clean_tiger(raw_ho)
    ho_sau = count_tiger_blade(sach_ho)
    sach_ho.save(d_ho + "than.png")
    fall_ho.save(d_ho + "fall.png")
    kq["yeu_ho"] = ("Đao cong", ho_truoc, ho_sau)

    d_xa = NGUON_THAN + "yeu_xa/"
    os.makedirs(d_xa, exist_ok=True)
    raw_xa = L("cast/viper.png")
    xa_truoc = count_viper_belly(raw_xa)
    sach_xa = clean_viper(raw_xa)
    xa_sau = count_viper_belly(sach_xa)
    sach_xa.save(d_xa + "than.png")
    kq["yeu_xa"] = ("Hở bụng/vai/ngực", xa_truoc, xa_sau)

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
# Mục "vung" giới hạn vùng theo tỷ lệ chiều cao khung nhân vật (y_tu..y_den tính từ đỉnh đầu -> chân)
# và tùy chọn "loi" (các màu lõi da để loang 4-hướng trong vùng mặt, không chạm hoa cài, mắt, tóc hay váy áo).
NHOM_MAU_DANG = {
    "hiep_khach": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#182837", "#213f50", "#29586a", "#367980", "#58a394"],
        "ao_phu": ["#461631", "#771e32", "#aa2831", "#e04831"],
        "da": ["#77768a", "#a4a1ac", "#f29474", "#ffbe91", "#d2ced0", "#fff1d7"],
        "vung": {
            "toc": {"y_tu": 0.0, "y_den": 0.42},
            "da": {"y_tu": 0.18, "y_den": 0.36, "loi": ["#ffbe91", "#fff1d7"]},
        },
    },
    "vo_tang": {
        "ao": ["#613629", "#945332", "#c58345", "#f3b854", "#ffdb83"],
        "da": ["#a4a1ac", "#f29474", "#ffbe91", "#fff1d7"],
        "vung": {
            "da": {"y_tu": 0.0, "y_den": 0.68, "loi": ["#f29474", "#ffbe91", "#fff1d7"]},
        },
    },
    "anh_ve": {
        "toc": ["#201d31", "#333049"],
        "ao": ["#492567", "#505069", "#77768a", "#a4a1ac"],
        "da": ["#a4a1ac", "#f29474", "#ffbe91", "#d2ced0", "#fff1d7", "#fffff2"],
        "vung": {
            "toc": {"y_tu": 0.0, "y_den": 0.45},
            "da": {"y_tu": 0.24, "y_den": 0.37, "loi": ["#ffbe91", "#fff1d7"]},
        },
    },
    "cam_nu": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#613629", "#945332", "#c58345", "#f29474"],
        "da": ["#77768a", "#a4a1ac", "#f29474", "#ffbe91", "#d2ced0", "#fff1d7", "#fffff2"],
        "vung": {
            "toc": {"y_tu": 0.0, "y_den": 0.85},
            "da": {"y_tu": 0.15, "y_den": 0.37, "loi": ["#ffbe91", "#fff1d7"]},
        },
    },
    "tuyet_nu": {
        "toc": ["#505069", "#77768a", "#a4a1ac", "#d2ced0"],
        "ao": ["#182837", "#293659", "#37588c", "#29586a", "#367980", "#58a394"],
        "da": ["#f29474", "#ffbe91", "#d2ced0", "#fff1d7"],
        "vung": {
            "da": {"y_tu": 0.28, "y_den": 0.41, "loi": ["#ffbe91", "#fff1d7"]},
        },
    },
    "liep_nu": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#224435", "#447040", "#81aa45"],
        "da": ["#77768a", "#a4a1ac", "#f29474", "#ffbe91", "#d2ced0", "#fff1d7"],
        "vung": {
            "da": {"y_tu": 0.20, "y_den": 0.37, "loi": ["#ffbe91", "#fff1d7"]},
        },
    },
    "nu_tuong": {
        "toc": ["#201d31", "#333049", "#505069"],
        "ao": ["#461631", "#771e32", "#aa2831", "#e04831"],
        "da": ["#77768a", "#a4a1ac", "#f29474", "#ffbe91", "#ffdb83", "#d2ced0", "#fff1d7"],
        "vung": {
            "da": {"y_tu": 0.20, "y_den": 0.35, "loi": ["#ffbe91", "#fff1d7"]},
        },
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


def sample_skin_ramp(ramp_hex, src_hex):
    """Ánh xạ mỗi màu da gốc sang đúng độ sáng tương ứng trên dải ramp_hex, giữ nguyên chênh lệch sáng tối."""
    pts = [np.array(hex_to_rgb(h), float) for h in ramp_hex]
    out = []
    for h in src_hex:
        r, g, b = hex_to_rgb(h)
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        if lum < 165.0:
            f = max(0.55, 1.0 - (165.0 - lum) / 150.0)
            c = pts[0] * f
        else:
            u = float(np.clip((lum - 165.0) / (242.0 - 165.0), 0.0, 1.0)) * (len(pts) - 1)
            lo = int(u)
            hi = min(len(pts) - 1, lo + 1)
            frac = u - lo
            c = pts[lo] * (1 - frac) + pts[hi] * frac
        out.append(tuple(int(round(np.clip(v, 0, 255))) for v in c))
    return out


def region_mask(vis, vung_rule, a=None, src_hex=None):
    """Tạo mặt nạ vùng theo tỷ lệ chiều cao (y_tu..y_den), có thể lọc theo miền liên thông từ màu lõi 'loi'."""
    if not vung_rule:
        return vis
    ys = np.nonzero(vis)[0]
    if len(ys) == 0:
        return vis
    y_min, y_max = int(ys.min()), int(ys.max())
    span = y_max - y_min
    if span < 20:
        band = vis
    else:
        y0 = y_min + int(round(vung_rule.get("y_tu", 0.0) * span))
        y1 = y_min + int(round(vung_rule.get("y_den", 1.0) * span))
        m = np.zeros_like(vis)
        m[max(0, y0) : min(vis.shape[0], y1 + 1), :] = True
        band = vis & m
    loi = vung_rule.get("loi")
    if not loi or a is None or not src_hex:
        return band
    seeds = band & color_in(a, [hex_to_rgb(h) for h in loi])
    cand = band & color_in(a, [hex_to_rgb(h) for h in src_hex])
    reach = seeds.copy()
    stack = list(zip(*np.nonzero(seeds)))
    h, w = vis.shape
    while stack:
        cy, cx = stack.pop()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and cand[ny, nx] and not reach[ny, nx]:
                reach[ny, nx] = True
                stack.append((ny, nx))
    return reach


def doi_mau(im, body_id, hair_i=0, cloth_i=0, skin_i=0, dung_vung=True, g_override=None):
    """Đổi màu tóc, áo, da cho một khung hình theo bảng NHOM_MAU_DANG (có tách vùng vung)."""
    g = g_override if g_override is not None else NHOM_MAU_DANG[body_id]
    vung = g.get("vung", {}) if dung_vung else {}
    # hiep_khach mặc áo Ma tu / Yêu tu: dùng đúng hàm hue của atlas cũ để giữ y hệt nhân vật cũ
    cur = im
    hero_exact_cloth = body_id == "hiep_khach" and cloth_i in _HERO_ORG
    if hero_exact_cloth:
        cur = hue(cur, _HERO_ORG[cloth_i])

    a = np.array(cur).copy()
    vis = a[..., 3] > 0
    out = a.copy()
    ops = []

    if hair_i > 0 and "toc" in g:
        src = g["toc"] if dung_vung else (["#201d31", "#333049"] if body_id == "hiep_khach" else g["toc"])
        dst = sample_ramp(BANG_TOC[hair_i]["dai"], len(src))
        ops.append((region_mask(vis, vung.get("toc"), a, src), list(zip(src, dst))))

    if cloth_i > 0 and not hero_exact_cloth:
        src = g["ao"]
        dst = sample_ramp(BANG_AO[cloth_i]["dai"], len(src))
        ops.append((region_mask(vis, vung.get("ao"), a, src), list(zip(src, dst))))
        if "ao_phu" in g and BANG_AO[cloth_i].get("phu"):
            src_p = g["ao_phu"]
            dst_p = sample_ramp(BANG_AO[cloth_i]["phu"], len(src_p))
            ops.append((region_mask(vis, vung.get("ao_phu"), a, src_p), list(zip(src_p, dst_p))))

    if skin_i > 0:
        src = g["da"]
        dst = sample_ramp(BANG_DA[skin_i]["dai"], len(src)) if g_override is not None else sample_skin_ramp(BANG_DA[skin_i]["dai"], src)
        ops.append((region_mask(vis, vung.get("da"), a, src), list(zip(src, dst))))

    if not ops:
        return cur
    for rmask, pairs in ops:
        for s_hex, dr in pairs:
            sr = hex_to_rgb(s_hex)
            m = rmask & (a[..., 0] == sr[0]) & (a[..., 1] == sr[1]) & (a[..., 2] == sr[2])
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
    """thu-yeu.png: yêu hình hồ ly, hổ (đã gỡ đao), rắn (đã che bụng), 3 hướng, cạnh người đứng, phóng 3x."""
    human_m = build_body("hiep_khach", "quyen")[0][0]
    human_f = build_body("cam_nu", "quyen")[0][0]
    fox_frames = [cell48(f) for f in cells(L("fox_motion.png"), 48, 48)[0]]
    tiger = fighter(
        "tiger",
        sheet=Image.open(NGUON_THAN + "yeu_ho/than.png").convert("RGBA"),
        fall_sheet=Image.open(NGUON_THAN + "yeu_ho/fall.png").convert("RGBA"),
    )
    viper = fighter(
        "viper",
        sheet=Image.open(NGUON_THAN + "yeu_xa/than.png").convert("RGBA"),
    )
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


def _git_img(rev, rel_path):
    """Đọc ảnh PNG từ một commit git cũ để dựng cột TRƯỚC chuẩn xác."""
    repo = os.path.abspath(G + "/../..")
    raw = subprocess.check_output(["git", "show", f"{rev}:{rel_path}"], cwd=repo)
    return Image.open(io.BytesIO(raw)).convert("RGBA")


def ve_thu_sua():
    """thu-sua.png: chỉ gồm 4 mục vòng sửa 2, trước (commit e2e407a) và sau cạnh nhau, phóng to 6 lần."""
    rev = "e2e407a"
    # 1. Hổ tộc (yeu_ho): đủ 3 hướng (r0c0, r1c0, r2c0) + khung ngang trúng đòn r1c5
    ho_old_s = cells(_git_img(rev, "cong-cu/hinh/nguon/than/yeu_ho/than.png"), 64, 64)
    ho_new_s = cells(Image.open(NGUON_THAN + "yeu_ho/than.png").convert("RGBA"), 64, 64)

    # 2. Màu da cam_nu (đủ 4 màu da đổi: trang_su, vang_am, mat_ong, dong_nau) + hiep_khach (mat_ong, dong_nau)
    cn_old_base = cell64(cells(_git_img(rev, "cong-cu/hinh/nguon/than/cam_nu/than.png"), 64, 64)[0][0])
    cn_new_base = build_body("cam_nu", "quyen")[0][0]
    cn_e2e_cfg = {"da": ["#ffbe91", "#fff1d7"], "vung": {"da": {"y_tu": 0.14, "y_den": 0.36}}}
    hk_base = build_body("hiep_khach", "quyen")[0][0]
    hk_e2e_cfg = {"da": ["#f29474", "#ffbe91", "#fff1d7"]}

    # 3. Xà tộc (yeu_xa): đủ 3 hướng (r0c0, r1c0, r2c0) + khung đánh r0c4
    xa_old_s = cells(_git_img(rev, "cong-cu/hinh/nguon/than/yeu_xa/than.png"), 64, 64)
    xa_new_s = cells(Image.open(NGUON_THAN + "yeu_xa/than.png").convert("RGBA"), 64, 64)

    # 4. Liệp nữ (liep_nu): đủ 3 hướng trong than.png + cast.png + fall.png (cả 2 khung)
    ln_old_s = cells(_git_img(rev, "cong-cu/hinh/nguon/than/liep_nu/than.png"), 64, 64)
    ln_new_s = cells(Image.open(NGUON_THAN + "liep_nu/than.png").convert("RGBA"), 64, 64)
    ln_old_c = cells(_git_img(rev, "cong-cu/hinh/nguon/than/liep_nu/cast.png"), 64, 64)[0]
    ln_new_c = cells(Image.open(NGUON_THAN + "liep_nu/cast.png").convert("RGBA"), 64, 64)[0]
    ln_old_f = cells(_git_img(rev, "cong-cu/hinh/nguon/than/liep_nu/fall.png"), 64, 64)[0]
    ln_new_f = cells(Image.open(NGUON_THAN + "liep_nu/fall.png").convert("RGBA"), 64, 64)[0]

    box_std = (24, 38, 80, 90)   # 56 x 52 -> phóng 6x = 336 x 312
    box_ho = (20, 36, 84, 88)    # 64 x 52 -> phóng 6x = 384 x 312
    pairs = [
        # Mục 1: Hổ tộc đủ 3 hướng + r1c5
        ("1. yeu_ho xuong (r0c0) | TRUOC", cell64(ho_old_s[0][0]), "1. yeu_ho xuong (r0c0) | SAU", cell64(ho_new_s[0][0]), box_ho),
        ("1. yeu_ho ngang (r1c0) | TRUOC", cell64(ho_old_s[1][0]), "1. yeu_ho ngang (r1c0) | SAU", cell64(ho_new_s[1][0]), box_ho),
        ("1. yeu_ho len (r2c0) | TRUOC", cell64(ho_old_s[2][0]), "1. yeu_ho len (r2c0) | SAU", cell64(ho_new_s[2][0]), box_ho),
        ("1. yeu_ho ngang (r1c5) | TRUOC", cell64(ho_old_s[1][5]), "1. yeu_ho ngang (r1c5) | SAU", cell64(ho_new_s[1][5]), box_ho),
        # Mục 2: cam_nu đủ 4 màu da + hiep_khach mat_ong & dong_nau
        ("2. cam_nu da:trang_su | TRUOC", doi_mau(cn_old_base, "cam_nu", skin_i=1, g_override=cn_e2e_cfg), "2. cam_nu da:trang_su | SAU", doi_mau(cn_new_base, "cam_nu", skin_i=1), box_std),
        ("2. cam_nu da:vang_am | TRUOC", doi_mau(cn_old_base, "cam_nu", skin_i=2, g_override=cn_e2e_cfg), "2. cam_nu da:vang_am | SAU", doi_mau(cn_new_base, "cam_nu", skin_i=2), box_std),
        ("2. cam_nu da:mat_ong | TRUOC", doi_mau(cn_old_base, "cam_nu", skin_i=3, g_override=cn_e2e_cfg), "2. cam_nu da:mat_ong | SAU", doi_mau(cn_new_base, "cam_nu", skin_i=3), box_std),
        ("2. cam_nu da:dong_nau | TRUOC", doi_mau(cn_old_base, "cam_nu", skin_i=4, g_override=cn_e2e_cfg), "2. cam_nu da:dong_nau | SAU", doi_mau(cn_new_base, "cam_nu", skin_i=4), box_std),
        ("2. hiep_khach da:mat_ong | TRUOC", doi_mau(hk_base, "hiep_khach", skin_i=3, g_override=hk_e2e_cfg), "2. hiep_khach da:mat_ong | SAU", doi_mau(hk_base, "hiep_khach", skin_i=3), box_std),
        ("2. hiep_khach da:dong_nau | TRUOC", doi_mau(hk_base, "hiep_khach", skin_i=4, g_override=hk_e2e_cfg), "2. hiep_khach da:dong_nau | SAU", doi_mau(hk_base, "hiep_khach", skin_i=4), box_std),
        # Mục 3: Xà tộc đủ 3 hướng + khung đánh r0c4
        ("3. yeu_xa xuong (r0c0) | TRUOC", cell64(xa_old_s[0][0]), "3. yeu_xa xuong (r0c0) | SAU", cell64(xa_new_s[0][0]), box_std),
        ("3. yeu_xa ngang (r1c0) | TRUOC", cell64(xa_old_s[1][0]), "3. yeu_xa ngang (r1c0) | SAU", cell64(xa_new_s[1][0]), box_std),
        ("3. yeu_xa len (r2c0) | TRUOC", cell64(xa_old_s[2][0]), "3. yeu_xa len (r2c0) | SAU", cell64(xa_new_s[2][0]), box_std),
        ("3. yeu_xa danh (r0c4) | TRUOC", cell64(xa_old_s[0][4]), "3. yeu_xa danh (r0c4) | SAU", cell64(xa_new_s[0][4]), box_std),
        # Mục 4: Liệp nữ đủ 3 hướng + cast + fall
        ("4. liep_nu xuong (r0c0) | TRUOC", cell64(ln_old_s[0][0]), "4. liep_nu xuong (r0c0) | SAU", cell64(ln_new_s[0][0]), box_std),
        ("4. liep_nu ngang (r1c0) | TRUOC", cell64(ln_old_s[1][0]), "4. liep_nu ngang (r1c0) | SAU", cell64(ln_new_s[1][0]), box_std),
        ("4. liep_nu len (r2c0) | TRUOC", cell64(ln_old_s[2][0]), "4. liep_nu len (r2c0) | SAU", cell64(ln_new_s[2][0]), box_std),
        ("4. liep_nu cast (c0) | TRUOC", cell64(ln_old_c[0]), "4. liep_nu cast (c0) | SAU", cell64(ln_new_c[0]), box_std),
        ("4. liep_nu fall quy (c0) | TRUOC", cell64(ln_old_f[0]), "4. liep_nu fall quy (c0) | SAU", cell64(ln_new_f[0]), box_std),
        ("4. liep_nu fall nam (c1) | TRUOC", cell64(ln_old_f[1]), "4. liep_nu fall nam (c1) | SAU", cell64(ln_new_f[1]), box_std),
    ]
    scale = 6
    cw, ch = 64 * scale + 12, 52 * scale + 24  # 396 x 336
    rows_n = (len(pairs) + 1) // 2
    sh = Image.new("RGB", (cw * 4, ch * rows_n), (30, 26, 36))
    for idx, (l0, im0, l1, im1, cbox) in enumerate(pairs):
        row = idx // 2
        col = (idx % 2) * 2
        paste_cell(sh, col * cw, row * ch, cw, ch, im0, l0, snow=False, scale=scale, crop_box=cbox)
        paste_cell(sh, (col + 1) * cw, row * ch, cw, ch, im1, l1, snow=False, scale=scale, crop_box=cbox)
    sh.save(KIEM + "thu-sua.png")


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
    print("Bảng số điểm ảnh đồ cũ / vùng cần sửa (trước -> sau):")
    for ma, (do, truoc, sau) in kq.items():
        print(f"  {ma:10s} | {do:15s} | {truoc:4d} -> {sau:4d}")
    # Kiểm hình dạng cán thương cho nu_tuong (so bản cũ còn lỗi -> bản mới)
    nt_old_rods = find_dark_rods(clean_general(L("cast/general.png"), old_bug=True))
    nt_new_rods = find_dark_rods(Image.open(NGUON_THAN + "nu_tuong/than.png").convert("RGBA"))
    nt_cast_rods = find_dark_rods(Image.open(NGUON_THAN + "nu_tuong/cast.png").convert("RGBA"))
    nt_fall_rods = find_dark_rods(Image.open(NGUON_THAN + "nu_tuong/fall.png").convert("RGBA"))
    print(f"Kiểm hình dạng cán thương (cột/đoạn tối mảnh >8px) nu_tuong: cũ={len(nt_old_rods)} -> mới={len(nt_new_rods)} (cast={len(nt_cast_rods)}, fall={len(nt_fall_rods)})")
    if nt_old_rods:
        print(f"  (Mẫu bản cũ bị bắt: {nt_old_rods[:3]})")
    if nt_new_rods:
        print(f"  CẢNH BÁO còn đoạn tối dài trên nu_tuong mới: {nt_new_rods}")
    xuat_nhom_mau()
    ve_thu_than()
    ve_thu_mau()
    ve_thu_yeu()
    ve_thu_sua()
    if args.soi:
        ve_kiem_tay_6x()
    print("Đã xuất: nhom-mau.json, thu-than.png, thu-mau.png, thu-yeu.png, thu-sua.png")
