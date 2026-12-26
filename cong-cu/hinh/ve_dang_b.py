"""Vẽ 40 món binh khí cho 8 dạng Đợt B (T87) ở cỡ 768x768 (gấp 8 lần 96x96) rồi thu bằng LANCZOS.

Dùng lại đồ nghề của ve_dang.py và nâng tay nghề: hình to đầy ô, vân rồng/vảy/mạch sáng/tua lụa/mặt ngọc,
Thiên & Linh cấp nổi bật lộng lẫy. Tổng dung lượng tăng <= 160 KB cho cả 40 món Đợt B.

Chạy: python cong-cu/hinh/ve_dang_b.py
Xuất:
  - public/assets/hinh/vat.webp + src/data/hinh-net.ts (+40 ô 96x96)
  - public/assets/hinh/atlas.webp + public/assets/hinh/atlas.json (+40 ô 32px)
  - public/assets/hinh/than/do.png + public/assets/hinh/than/than.json (+40 hình cầm tay 32x32)
  - cong-cu/hinh/ra/dang-b-40.png (bảng kiểm 8x5 kèm ô 32px để soi từng món)
"""

import json
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from luu_anh import luu_webp
from ve_dang import (
    CAO_ATLAS,
    COT,
    GOC,
    HI,
    O,
    PAL,
    VIEN,
    bezier,
    cap_nhat_atlas,
    cap_nhat_cam_tay,
    draw_blade_runes,
    draw_dragon_head,
    draw_gem,
    draw_glow_line,
    draw_handle,
    draw_linh_aura_fitted,
    draw_tassel,
    fill_grad_poly,
    mix,
    rgba,
    tf_pts,
    thu_atlas,
)


def doc_mon_b():
    """Đọc danh sách 40 món Đợt B (ma, dang, cap, el, ten) từ src/data/trang-bi-dang-b.ts"""
    s = (GOC / "src/data/trang-bi-dang-b.ts").read_text(encoding="utf-8").split("export const GEAR_DANG_B")[1]
    out = []
    for m in re.finditer(r"\n  (\w+): \{(.*?)\n  \},", s, re.S):
        b = m[2]
        out.append((
            m[1],
            re.search(r"\bdang: '(\w+)'", b)[1],
            int(re.search(r"\bcap: (\d+)", b)[1]),
            re.search(r"\bel: '(\w+)'", b)[1],
            re.search(r"\bn: '([^']+)'", b)[1],
        ))
    return out


def draw_scales(im, ang, u0, u1, w_fn, y_fn, pal, count=8, cx=HI * 0.5, cy=HI * 0.5):
    """Vẽ vân vảy rồng/xà xếp lớp dọc thân vũ khí"""
    dark, mid, hi, edge, ngoc, _, _ = pal
    d = ImageDraw.Draw(im)
    for i in range(count):
        t = (i + 0.5) / count
        u = u0 + (u1 - u0) * t
        yc = y_fn(t)
        w = w_fn(t) * 0.72
        p1, p2, p3 = tf_pts([(u - 0.03, yc - w), (u + 0.04, yc), (u - 0.03, yc + w)], ang, cx, cy)
        d.line([p1, p2, p3], fill=rgba(dark, 210), width=6, joint="curve")
        p1s, p2s, p3s = tf_pts([(u - 0.015, yc - w * 0.7), (u + 0.028, yc), (u - 0.015, yc + w * 0.7)], ang, cx, cy)
        d.line([p1s, p2s, p3s], fill=rgba(edge, 215), width=3, joint="curve")


def draw_star_flare(glow, x, y, r, col):
    """Tia sao bốn cánh sắc sáng cho Thiên & Linh cấp"""
    d = ImageDraw.Draw(glow)
    for dx, dy in ((r, 0), (0, r), (r * 0.55, r * 0.55), (r * 0.55, -r * 0.55)):
        d.line([(x - dx, y - dy), (x + dx, y + dy)], fill=rgba(col, 225), width=6)
    d.ellipse((x - r * 0.25, y - r * 0.25, x + r * 0.25, y + r * 0.25), fill=(255, 255, 255, 245))


# ==================== 8 DÁNG BINH KHÍ ĐỢT B (BIẾN HÓA 5 CẤP RÕ RỆT) ====================

def ve_nhuyen_kiem(im, glow, pal, cap):
    """Nhuyễn kiếm: lưỡi mềm uốn chữ S như rắn; 5 cấp: thép uốn -> đằng xà gai -> 7 đốt điện -> vảy lửa đầu xà -> song giải mây tách lõi"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.92, -0.50, 0.052, pal, cap)

    # Chắn tay biến hóa theo cấp
    gw = 0.20 + cap * 0.022
    if cap == 3:
        dx, dy = tf_pts([(-0.46, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.35)
    else:
        guard = tf_pts(
            [(-0.54, -gw), (-0.42, -gw * 0.58), (-0.38, 0), (-0.42, gw * 0.58), (-0.54, gw), (-0.50, 0)],
            ang,
        )
        fill_grad_poly(im, guard, dark, mix(mid, ngoc, 0.35 * (cap >= 1)), edge, (0.3, -0.9), outline_w=6)

    amp = [0.16, 0.20, 0.22, 0.23, 0.24][cap]
    bw = 0.068 + cap * 0.005

    if cap == 2:
        # Địa: 7 đốt thép nối khít bằng mạch sét chạy ngoằn ngoèo
        segs = 7
        centers = []
        for i in range(segs):
            t0 = i / segs
            t1 = (i + 0.88) / segs
            tm = (t0 + t1) * 0.5
            u0, u1 = -0.42 + 1.32 * t0, -0.42 + 1.32 * t1
            y0 = amp * math.sin(t0 * math.pi * 2.2)
            y1 = amp * math.sin(t1 * math.pi * 2.2)
            ym = amp * math.sin(tm * math.pi * 2.2)
            w = bw * (1.15 - 0.65 * tm)
            centers.append(((u0 + u1) * 0.5, ym))
            if i == segs - 1:
                poly = tf_pts([(u0, y0 - w), (u1 + 0.08, y1), (u0, y0 + w)], ang)
            else:
                poly = tf_pts([(u0, y0 - w), (u1, y1 - w * 0.9), (u1 + 0.03, y1), (u1, y1 + w * 0.9), (u0, y0 + w)], ang)
            fill_grad_poly(im, poly, dark, mid if i % 2 == 0 else hi, edge, (0.2, -0.95), vein=0.18, outline_w=5)
        draw_glow_line(glow, tf_pts(centers, ang), quang, w_core=7, w_halo=22, alpha=235)
    elif cap == 4:
        # Linh: lưỡi kiếm mềm chính bản sắc uốn S uy nghiêm + dải mây ngọc mảnh xoắn quanh + lõi quang rực!
        y_main = lambda t: amp * 0.85 * math.sin(t * math.pi * 2.1) * (1.0 - 0.12 * t)
        s_top, s_mid, s_bot = [], [], []
        for i in range(32):
            t = i / 31.0
            u = -0.42 + 1.38 * t
            y = y_main(t)
            w = bw * 1.15 * (1.0 - 0.82 * (t ** 2.2))
            s_top.append((u, y - w))
            s_mid.append((u, y))
            s_bot.append((u, y + w))
        fill_grad_poly(im, tf_pts(s_top + list(reversed(s_mid)), ang), mid, hi, (255, 255, 255), (0.2, -0.95), vein=0.18, outline_w=5)
        fill_grad_poly(im, tf_pts(s_mid + list(reversed(s_bot)), ang), dark, ngoc, hi, (-0.2, 0.95), vein=0.18, outline_w=5)
        # Dải lụa linh khí mảnh xoắn ngược chiều quanh thanh kiếm mềm
        rib = [(-0.36 + 1.26 * (i / 28.0), -amp * 1.15 * math.sin((i / 28.0) * math.pi * 2.5) * math.sin((i / 28.0) * math.pi)) for i in range(29)]
        draw_glow_line(glow, tf_pts(rib, ang), quang, w_core=6, w_halo=18, alpha=235)
        draw_glow_line(glow, tf_pts(s_mid[2:-1], ang), (255, 255, 255), w_core=5, w_halo=18, alpha=235)
        tx, ty = tf_pts([(0.95, y_main(1.0))], ang)[0]
        draw_star_flare(glow, tx, ty, 38, edge)
    else:
        # Hoàng / Huyền / Thiên: lưỡi chữ S mượt mà sắc bén + vảy / gai / phù
        s_top, s_mid, s_bot = [], [], []
        y_fn = lambda t: amp * 0.85 * math.sin(t * math.pi * 2.0) * (1.0 - 0.14 * t)
        w_fn = lambda t: bw * (1.05 - 0.78 * (t ** 2.4))
        for i in range(32):
            t = i / 31.0
            u = -0.42 + 1.36 * t
            y = y_fn(t)
            w = w_fn(t)
            s_top.append((u, y - w))
            s_mid.append((u, y))
            s_bot.append((u, y + w))
        fill_grad_poly(im, tf_pts(s_top + list(reversed(s_mid)), ang), mid, hi, edge, (0.2, -0.95), vein=0.18, outline_w=5)
        fill_grad_poly(im, tf_pts(s_mid + list(reversed(s_bot)), ang), dark, mid, hi, (-0.2, 0.95), vein=0.18, outline_w=5)
        if cap == 1:
            for t in (0.24, 0.48, 0.72):
                u = -0.42 + 1.36 * t
                y = y_fn(t)
                sg = -1 if math.cos(t * math.pi * 2.0) >= 0 else 1
                sp = tf_pts([(u - 0.03, y + sg * bw * 0.6), (u + 0.04, y + sg * bw * 1.85), (u + 0.07, y + sg * bw * 0.55)], ang)
                fill_grad_poly(im, sp, dark, hi, edge, (0.2, -0.9), outline_w=4)
        if cap == 3:
            draw_scales(im, ang, -0.26, 0.74, w_fn, y_fn, pal, count=9)
            draw_glow_line(glow, tf_pts(s_mid[2:-2], ang), quang, w_core=7, w_halo=20, alpha=235)

    if cap >= 1 and cap != 3:
        gx, gy = tf_pts([(-0.46, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.068, 0.054, ang, ngoc, edge)
    if cap >= 1:
        tx, ty = tf_pts([(-0.92, 0)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.78)


def ve_loan_dao(im, glow, pal, cap):
    """Loan đao: lưỡi cong trăng lưỡi liềm sâu bản rộng; 5 cấp: cong cổ điển -> vân cát khuyên -> móc ngược khuyết lỗ -> gai băng đầu thú -> thần đao tách hai mảnh chớp"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.88, -0.44, 0.056, pal, cap)

    # Chắn tay cong ôm lưỡi
    if cap == 3:
        dx, dy = tf_pts([(-0.42, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.3)
    else:
        gw = 0.22 + cap * 0.018
        guard = tf_pts([(-0.48, -gw), (-0.36, -gw * 0.7), (-0.34, 0), (-0.36, gw * 0.7), (-0.48, gw), (-0.44, 0)], ang)
        fill_grad_poly(im, guard, dark, mix(mid, ngoc, 0.32 * (cap >= 1)), edge, (0.3, -0.9), outline_w=6)

    if cap == 4:
        # Linh: hai mảnh lưỡi trăng khuyết tách hở đồng tâm ôm tia chớp vàng-trắng rực rỡ ở giữa!
        out1 = bezier([(-0.38, -0.06), (0.30, -0.50), (0.90, -0.04), (0.78, 0.54)], 26)
        in1 = bezier([(0.78, 0.54), (0.66, 0.08), (0.22, -0.24), (-0.34, 0.04)], 24)
        fill_grad_poly(im, tf_pts(out1 + in1, ang), mid, hi, (255, 255, 255), (0.3, -0.95), vein=0.18, outline_w=6)
        # Mảnh trong nhỏ tách hở
        out2 = bezier([(-0.20, 0.14), (0.22, -0.05), (0.56, 0.14), (0.60, 0.46)], 20)
        in2 = bezier([(0.60, 0.46), (0.44, 0.24), (0.14, 0.15), (-0.20, 0.22)], 18)
        fill_grad_poly(im, tf_pts(out2 + in2, ang), dark, ngoc, edge, (0.2, 0.95), outline_w=5)
        bolt = [(-0.28, 0.06), (0.04, -0.14), (0.20, -0.04), (0.44, -0.10), (0.62, 0.16), (0.76, 0.50)]
        draw_glow_line(glow, tf_pts(bolt, ang), (255, 238, 150), w_core=8, w_halo=24, alpha=245)
        gx, gy = tf_pts([(-0.42, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.092, 0.072, ang, ngoc, edge)
        tx, ty = tf_pts([(0.76, 0.50)], ang)[0]
        draw_star_flare(glow, tx, ty, 30, edge)
    else:
        curve_depth = [0.34, 0.40, 0.46, 0.48][cap]
        tip_v = [0.30, 0.38, 0.46, 0.48][cap]
        outer = bezier([(-0.38, -0.06), (0.28, -curve_depth), (0.84, -0.06), (0.72, tip_v)], 26)
        inner = bezier([(0.72, tip_v), (0.56, 0.08), (0.14, -curve_depth * 0.36), (-0.36, 0.10)], 24)
        fill_grad_poly(im, tf_pts(outer + inner, ang), dark, mid, hi, (0.3, -0.95), vein=0.22, outline_w=7)
        edge_in = bezier([(-0.28, -0.04), (0.26, -curve_depth * 0.76), (0.72, -0.02), (0.68, tip_v * 0.92)], 22)
        fill_grad_poly(im, tf_pts(outer + list(reversed(edge_in)), ang), hi, edge, (255, 255, 255), (0.3, -0.95), outline_w=4)
        if cap == 1:
            # Khuyên đồng gắn sát vào sống đao (tại đúng điểm giữa cung lưng đao!)
            ux, uy = outer[10]
            rx, ry = tf_pts([(ux, uy - 0.06)], ang)[0]
            ImageDraw.Draw(im).ellipse((rx - 20, ry - 20, rx + 20, ry + 20), outline=rgba(edge, 250), width=8)
        elif cap == 2:
            # Lỗ khuyết tròn + ngạnh móc ngược ở mũi + phù sáng
            hx, hy = tf_pts([(0.44, -0.08)], ang)[0]
            ImageDraw.Draw(im).ellipse((hx - 20, hy - 20, hx + 20, hy + 20), fill=(20, 14, 28, 230), outline=rgba(edge, 245), width=6)
            draw_glow_line(glow, tf_pts(edge_in[2:-2], ang), quang, w_core=7, w_halo=18, alpha=225)
        elif cap == 3:
            # Gai băng sắc dọc sống đao + phù sáng
            for idx_g in (6, 11, 16):
                ux, uy = outer[idx_g]
                sp = tf_pts([(ux - 0.05, uy), (ux + 0.02, uy - 0.14), (ux + 0.09, uy + 0.02)], ang)
                fill_grad_poly(im, sp, mid, hi, edge, (0.2, -0.95), outline_w=4)
            draw_glow_line(glow, tf_pts(edge_in[2:-1], ang), quang, w_core=7, w_halo=22, alpha=235)
        if cap >= 1 and cap != 3:
            gx, gy = tf_pts([(-0.42, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.075, 0.060, ang, ngoc, edge)

    if cap >= 1:
        tx, ty = tf_pts([(-0.88, 0)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.80)


def ve_kich(im, glow, pal, cap):
    """Kích: cán dài + mũi thương nhọn + lưỡi nguyệt nha 1 bên (c0-c1) hoặc song nguyệt nha Phương Thiên Họa Kích (c2-c4)"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.92, 0.56, 0.048, pal, cap)

    # Mũi thương chính vươn dài sắc bén ở đỉnh cán
    spear_top = tf_pts([(0.42, 0), (0.46, -0.095), (1.02, 0)], ang)
    spear_bot = tf_pts([(0.42, 0), (1.02, 0), (0.46, 0.095)], ang)
    fill_grad_poly(im, spear_top, mid, hi, edge, (0.2, -0.95), vein=0.18, outline_w=6)
    fill_grad_poly(im, spear_bot, dark, mid, hi, (-0.2, 0.95), vein=0.18, outline_w=6)

    # Lưỡi nguyệt nha ngang đặc trưng của Kích (1 bên cho Hoàng/Huyền, 2 bên cân đối Phương Thiên Kích cho Địa/Thiên/Linh)
    sides = (1,) if cap <= 1 else (1, -1)
    for side in sides:
        if cap == 0:
            out_a = bezier([(0.16, side * 0.28), (0.42, side * 0.44), (0.66, side * 0.30)], 18)
            in_a = bezier([(0.66, side * 0.30), (0.46, side * 0.28), (0.16, side * 0.28)], 18)
            strut = tf_pts([(0.34, side * 0.05), (0.38, side * 0.30), (0.48, side * 0.30), (0.46, side * 0.05)], ang)
            fill_grad_poly(im, strut, dark, mid, hi, (0.3, 0.9 * side), outline_w=5)
            fill_grad_poly(im, tf_pts(out_a + in_a, ang), dark, mid, edge, (0.2, 0.95 * side), outline_w=6)
        elif cap == 1:
            out_a = bezier([(0.04, side * 0.34), (0.40, side * 0.54), (0.76, side * 0.34)], 20)
            in_a = bezier([(0.76, side * 0.34), (0.44, side * 0.32), (0.04, side * 0.34)], 20)
            strut = tf_pts([(0.32, side * 0.05), (0.36, side * 0.34), (0.50, side * 0.34), (0.48, side * 0.05)], ang)
            fill_grad_poly(im, strut, dark, mid, edge, (0.3, 0.9 * side), outline_w=5)
            fill_grad_poly(im, tf_pts(out_a + in_a, ang), dark, hi, edge, (0.2, 0.95 * side), vein=0.2, outline_w=6)
        elif cap == 2:
            out_a = bezier([(0.10, side * 0.32), (0.44, side * 0.54), (0.76, side * 0.32)], 20)
            in_a = bezier([(0.76, side * 0.32), (0.46, side * 0.32), (0.10, side * 0.32)], 20)
            strut = tf_pts([(0.34, side * 0.06), (0.38, side * 0.34), (0.50, side * 0.34), (0.48, side * 0.06)], ang)
            fill_grad_poly(im, strut, dark, mid, edge, (0.3, 0.9 * side), outline_w=5)
            fill_grad_poly(im, tf_pts(out_a + in_a, ang), dark, hi, edge, (0.2, 0.95 * side), vein=0.2, outline_w=6)
            draw_glow_line(glow, tf_pts(out_a[2:-2], ang), quang, w_core=6, w_halo=18, alpha=230)
        elif cap == 3:
            # Thiên: hai cánh nguyệt nha trăng khuyết sắc mảnh vuốt nhọn hai đầu như cánh phượng!
            out_a = bezier([(-0.02, side * 0.38), (0.42, side * 0.62), (0.86, side * 0.34)], 22)
            in_a = bezier([(0.86, side * 0.34), (0.44, side * 0.42), (-0.02, side * 0.38)], 20)
            strut = tf_pts([(0.32, side * 0.06), (0.38, side * 0.42), (0.52, side * 0.42), (0.48, side * 0.06)], ang)
            fill_grad_poly(im, strut, dark, mix(mid, ngoc, 0.4), edge, (0.3, 0.9 * side), outline_w=5)
            fill_grad_poly(im, tf_pts(out_a + in_a, ang), dark, hi, edge, (0.2, 0.95 * side), vein=0.22, outline_w=6)
            draw_glow_line(glow, tf_pts(out_a[2:-2], ang), quang, w_core=7, w_halo=20, alpha=235)
        else:
            # Linh: Hải Long Thần Kích — hai lưỡi trăng khuyết sừng rồng sắc bén tách hở ôm linh châu lớn!
            out_a = bezier([(-0.02, side * 0.36), (0.44, side * 0.66), (0.90, side * 0.32)], 24)
            in_a = bezier([(0.90, side * 0.32), (0.44, side * 0.46), (-0.02, side * 0.36)], 20)
            fill_grad_poly(im, tf_pts(out_a + in_a, ang), mid, hi, (255, 255, 255), (0.2, 0.95 * side), vein=0.2, outline_w=6)
            draw_glow_line(glow, tf_pts(out_a[1:-1], ang), quang, w_core=8, w_halo=22, alpha=245)
            sub = tf_pts([(0.24, side * 0.08), (0.38, side * 0.34), (0.52, side * 0.34), (0.54, side * 0.08)], ang)
            fill_grad_poly(im, sub, dark, ngoc, edge, (0.3, 0.9 * side), outline_w=5)

    # Cổ kích: đầu rồng (Thiên) hoặc khâu ngọc + tua lụa
    if cap == 3:
        dx, dy = tf_pts([(0.42, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.35)
    else:
        collar = tf_pts([(0.30, -0.10), (0.54, -0.10), (0.54, 0.10), (0.30, 0.10)], ang)
        fill_grad_poly(im, collar, dark, mix(mid, ngoc, 0.38), edge, (0.4, -0.9), outline_w=6)
        if cap >= 1:
            gx, gy = tf_pts([(0.42, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.095 if cap == 4 else 0.072, 0.082 if cap == 4 else 0.062, ang, ngoc, edge)
    if cap >= 1:
        # Tua lụa buộc ngay cổ kích (đúng chất Họa Kích!)
        tx, ty = tf_pts([(0.24, 0.05)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.76)
    if cap == 4:
        draw_glow_line(glow, tf_pts([(0.48, 0), (0.94, 0)], ang), quang, w_core=7, w_halo=22, alpha=240)


def ve_dinh_ba(im, glow, pal, cap):
    """Đinh ba: cán dài + BA MŨI NHỌN SONG SONG rõ rệt; 5 cấp: sắt thẳng -> ngạnh băng -> tia sét nối 3 mũi -> đầu giao long hoàng kim -> 3 mũi tách mảnh ôm hỏa châu"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.92, 0.30, 0.052, pal, cap)

    # Thanh ngang đỡ 3 mũi biến hóa theo cấp (thẳng -> cong trăng -> cánh rồng)
    w_bar = 0.28 + cap * 0.025
    if cap == 0:
        bar = tf_pts([(0.22, -w_bar), (0.34, -w_bar), (0.34, w_bar), (0.22, w_bar)], ang)
    else:
        b_top = bezier([(0.26, -w_bar), (0.40, 0.0), (0.26, w_bar)], 16)
        b_bot = bezier([(0.26, w_bar), (0.22, 0.0), (0.26, -w_bar)], 16)
        bar = tf_pts(b_top + b_bot, ang)
    fill_grad_poly(im, bar, dark, mix(mid, ngoc, 0.3 * (cap >= 1)), edge, (0.3, -0.9), outline_w=6)

    # Mũi giữa cao nhất (tới 0.96)
    mid_top = tf_pts([(0.30, 0), (0.36, -0.085), (0.96, 0)], ang)
    mid_bot = tf_pts([(0.30, 0), (0.96, 0), (0.36, 0.085)], ang)
    fill_grad_poly(im, mid_top, mid, hi, edge, (0.2, -0.95), vein=0.18, outline_w=6)
    fill_grad_poly(im, mid_bot, dark, mid, hi, (-0.2, 0.95), vein=0.18, outline_w=6)

    # Hai mũi bên song song vươn lên (tới 0.80..0.86)
    for side in (-1, 1):
        v_base = side * (w_bar * 0.88)
        tip_u = 0.78 + cap * 0.02
        if cap == 1:
            # Huyền: mũi có ngạnh móc ngược như lao băng
            prong = tf_pts(
                [
                    (0.24, v_base - side * 0.04),
                    (tip_u - 0.14, v_base + side * 0.02),
                    (tip_u - 0.20, v_base + side * 0.11),
                    (tip_u, v_base),
                    (tip_u - 0.16, v_base - side * 0.08),
                    (0.32, v_base - side * 0.06),
                ],
                ang,
            )
            fill_grad_poly(im, prong, dark, hi, edge, (0.2, -0.95 * side), outline_w=5)
        elif cap == 4:
            # Linh: hai mũi ngoài uốn tách hở lơ lửng rực lửa quanh tâm hỏa châu!
            p_o = bezier([(0.32, v_base), (0.58, v_base + side * 0.14), (tip_u + 0.04, v_base - side * 0.04)], 18)
            p_i = bezier([(tip_u + 0.04, v_base - side * 0.04), (0.56, v_base + side * 0.02), (0.32, v_base - side * 0.06)], 18)
            fill_grad_poly(im, tf_pts(p_o + p_i, ang), mid, hi, (255, 255, 255), (0.2, -0.95 * side), outline_w=5)
            draw_glow_line(glow, tf_pts(p_o[1:], ang), quang, w_core=7, w_halo=20, alpha=245)
        else:
            p_o = bezier([(0.24, v_base), (0.52, v_base + side * (0.04 + cap * 0.025)), (tip_u, v_base - side * 0.02)], 16)
            p_i = bezier([(tip_u, v_base - side * 0.02), (0.50, v_base - side * 0.04), (0.30, v_base - side * 0.06)], 16)
            fill_grad_poly(im, tf_pts(p_o + p_i, ang), dark, hi, edge, (0.2, -0.95 * side), vein=0.18, outline_w=5)
            if cap >= 2:
                draw_glow_line(glow, tf_pts(p_o[2:], ang), quang, w_core=5, w_halo=16, alpha=225)

    # Chi tiết cầu kỳ từng cấp
    if cap == 2:
        # Địa (Lôi Minh Tam Kích): tia sét ziczac nối thông 3 mũi!
        arc_bolt = tf_pts([(0.66, -w_bar * 0.85), (0.58, -0.14), (0.72, 0.0), (0.58, 0.14), (0.66, w_bar * 0.85)], ang)
        draw_glow_line(glow, arc_bolt, quang, w_core=7, w_halo=22, alpha=245)
    if cap == 3:
        dx, dy = tf_pts([(0.30, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.35)
    elif cap >= 1:
        gx, gy = tf_pts([(0.32, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.105 if cap == 4 else 0.078, 0.095 if cap == 4 else 0.068, ang, ngoc, edge)
    if cap >= 1:
        tx, ty = tf_pts([(0.16, 0.04)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.74)
    if cap == 4:
        draw_glow_line(glow, tf_pts([(0.38, 0), (0.98, 0)], ang), quang, w_core=9, w_halo=26, alpha=245)
        ox, oy = tf_pts([(0.54, 0)], ang)[0]
        draw_gem(im, glow, ox, oy, 0.115, 0.115, ang, (255, 118, 42), (255, 255, 230))
        draw_star_flare(glow, ox, oy, 44, (255, 236, 150))


def ve_hoan(im, glow, pal, cap):
    """Hoàn: CẶP VÒNG KIM CƯƠNG đan chéo rõ rệt; 5 cấp: đồng quấn dây -> 4 gai chớp -> phù cổ tai móc -> cánh thanh loan -> nhật nguyệt tinh cầu lơ lửng"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4
    # Hai vòng đặt lệch chéo tạo dáng CẶP VÒNG cực dễ nhận ra ở mọi cỡ!
    rings = [
        (HI * 0.42, HI * 0.56, 0.39, 0.25),
        (HI * 0.58, HI * 0.42, 0.39, 0.25),
    ]
    for idx, (cx, cy, r_out, r_in) in enumerate(rings):
        steps = 36
        # Vẽ vành vòng ngoài bằng 2 nửa chuyển sắc sắc nét
        pts_o = [(cx + math.cos(i * math.tau / steps) * HI * r_out * 0.54, cy + math.sin(i * math.tau / steps) * HI * r_out * 0.54) for i in range(steps + 1)]
        pts_i = [(cx + math.cos(i * math.tau / steps) * HI * r_in * 0.54, cy + math.sin(i * math.tau / steps) * HI * r_in * 0.54) for i in range(steps + 1)]
        # Chia 4 cung để tô đa giác không bị tự cắt
        for q in range(4):
            i0, i1 = q * 9, (q + 1) * 9
            seg = pts_o[i0 : i1 + 1] + list(reversed(pts_i[i0 : i1 + 1]))
            c_m = hi if q in (0, 3) else mid
            fill_grad_poly(im, seg, dark, c_m, edge, (0.4, -0.9), vein=0.18, outline_w=5)
        # Đoạn tay cầm quấn dây vải ở góc dưới-trái của vòng
        grip_a0, grip_a1 = math.radians(110), math.radians(165)
        g_o = [(cx + math.cos(grip_a0 + (grip_a1 - grip_a0) * k / 8) * HI * r_out * 0.57, cy + math.sin(grip_a0 + (grip_a1 - grip_a0) * k / 8) * HI * r_out * 0.57) for k in range(9)]
        g_i = [(cx + math.cos(grip_a0 + (grip_a1 - grip_a0) * k / 8) * HI * r_in * 0.51, cy + math.sin(grip_a0 + (grip_a1 - grip_a0) * k / 8) * HI * r_in * 0.51) for k in range(9)]
        fill_grad_poly(im, g_o + list(reversed(g_i)), mix(wood, dark, 0.45), wood, hi, (0.3, -0.9), outline_w=5, metal=False)

        if cap == 1:
            # Huyền: 4 gai chớp nhọn mọc trên vành ngoài vòng
            for a_deg in (-65, -15, 35, 200):
                ar = math.radians(a_deg)
                ro = HI * r_out * 0.54
                sp = [
                    (cx + math.cos(ar - 0.14) * ro * 0.96, cy + math.sin(ar - 0.14) * ro * 0.96),
                    (cx + math.cos(ar) * ro * 1.34, cy + math.sin(ar) * ro * 1.34),
                    (cx + math.cos(ar + 0.14) * ro * 0.96, cy + math.sin(ar + 0.14) * ro * 0.96),
                ]
                fill_grad_poly(im, sp, dark, hi, edge, (0.3, -0.9), outline_w=5)
        elif cap == 2:
            # Địa: phù văn phát sáng chạy quanh giữa vòng + 2 tai móc sắt
            r_mid = HI * (r_out + r_in) * 0.27
            rune_pts = [(cx + math.cos(i * math.tau / 28) * r_mid, cy + math.sin(i * math.tau / 28) * r_mid) for i in range(29)]
            draw_glow_line(glow, rune_pts, quang, w_core=6, w_halo=18, alpha=225)
            for a_deg in (-45, 45):
                ar = math.radians(a_deg)
                ro = HI * r_out * 0.54
                hook = [
                    (cx + math.cos(ar - 0.12) * ro, cy + math.sin(ar - 0.12) * ro),
                    (cx + math.cos(ar + 0.12) * ro * 1.32, cy + math.sin(ar + 0.12) * ro * 1.32),
                    (cx + math.cos(ar + 0.18) * ro * 0.98, cy + math.sin(ar + 0.18) * ro * 0.98),
                ]
                fill_grad_poly(im, hook, dark, hi, edge, (0.3, -0.9), outline_w=5)
        elif cap == 3:
            # Thiên: 3 lông cánh thanh loan uốn cong mềm ôm theo viền vòng + ngọc vàng tương phản
            ro = HI * r_out * 0.54
            for side in (-1, 1):
                for k, (off_a, len_m) in enumerate(((32, 1.38), (64, 1.26))):
                    a0 = math.radians(-45 + side * off_a)
                    a1 = math.radians(-45 + side * (off_a + 34))
                    w_o = bezier(
                        [
                            (cx + math.cos(a0) * ro * 0.96, cy + math.sin(a0) * ro * 0.96),
                            (cx + math.cos((a0 + a1) * 0.5) * ro * len_m, cy + math.sin((a0 + a1) * 0.5) * ro * len_m),
                            (cx + math.cos(a1) * ro * (len_m - 0.08), cy + math.sin(a1) * ro * (len_m - 0.08)),
                        ],
                        12,
                    )
                    w_i = bezier(
                        [
                            (cx + math.cos(a1) * ro * (len_m - 0.08), cy + math.sin(a1) * ro * (len_m - 0.08)),
                            (cx + math.cos((a0 + a1) * 0.5) * ro * 0.96, cy + math.sin((a0 + a1) * 0.5) * ro * 0.96),
                            (cx + math.cos(a0) * ro * 0.92, cy + math.sin(a0) * ro * 0.92),
                        ],
                        12,
                    )
                    fill_grad_poly(im, w_o + w_i, dark, mix(mid, (255, 218, 96) if k == 0 else ngoc, 0.35), edge, (0.3, -0.9), outline_w=5)
            r_mid = HI * (r_out + r_in) * 0.27
            draw_glow_line(glow, [(cx + math.cos(i * math.tau / 24) * r_mid, cy + math.sin(i * math.tau / 24) * r_mid) for i in range(25)], quang, w_core=6, w_halo=18, alpha=230)
        elif cap == 4:
            # Linh: tinh cầu băng phát sáng lơ lửng ngay giữa tâm vòng + 4 mũi tinh thể băng sắc quanh viền ngoài!
            ro = HI * r_out * 0.54
            for a_deg in (-90, 0, 90, 180):
                ar = math.radians(a_deg + 45 * idx)
                sp = [
                    (cx + math.cos(ar - 0.11) * ro * 0.96, cy + math.sin(ar - 0.11) * ro * 0.96),
                    (cx + math.cos(ar) * ro * 1.32, cy + math.sin(ar) * ro * 1.32),
                    (cx + math.cos(ar + 0.11) * ro * 0.96, cy + math.sin(ar + 0.11) * ro * 0.96),
                ]
                fill_grad_poly(im, sp, mid, hi, (255, 255, 255), (0.3, -0.9), outline_w=4)
            draw_gem(im, glow, cx, cy, 0.092, 0.092, ang, ngoc, edge)
            draw_star_flare(glow, cx, cy, 38, edge)
            r_mid = HI * (r_out + r_in) * 0.27
            draw_glow_line(glow, [(cx + math.cos(i * math.tau / 28) * r_mid, cy + math.sin(i * math.tau / 28) * r_mid) for i in range(29)], quang, w_core=8, w_halo=24, alpha=245)

        if cap >= 1 and cap != 4:
            gx = cx + math.cos(math.radians(-45)) * HI * (r_out + r_in) * 0.27
            gy = cy + math.sin(math.radians(-45)) * HI * (r_out + r_in) * 0.27
            draw_gem(im, glow, gx, gy, 0.056, 0.056, ang, ngoc, edge)
    if cap >= 1:
        draw_tassel(im, HI * 0.30, HI * 0.66, ngoc, edge, 0.72)


def ve_phi_dao(im, glow, pal, cap):
    """Phi đao: chùm 3-5 phi đao xòe hình quạt hướng -135 độ (khớp CAM cung); 5 cấp biến hóa rõ dáng lưỡi, khoen, cánh và tinh thể"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang0 = -3 * math.pi / 4
    n_knf = [3, 3, 4, 4, 5][cap]
    spread = [0.88, 0.96, 1.12, 1.18, 1.28][cap]
    px, py = tf_pts([(-0.46, 0.0)], ang0)[0]

    for i in range(n_knf):
        t = i / (n_knf - 1) - 0.5
        a = ang0 + t * spread
        lsc = 1.0 - abs(t) * 0.12
        # Khoen tròn chuôi dao rõ nét
        rx, ry = tf_pts([(-0.18 * lsc, 0)], a, px, py)[0]
        ImageDraw.Draw(im).ellipse((rx - 16, ry - 16, rx + 16, ry + 16), outline=rgba(edge if cap >= 1 else hi, 250), width=6)
        grip = tf_pts([(-0.12, -0.028), (0.18, -0.028), (0.18, 0.028), (-0.12, 0.028)], a, px, py, lsc, 1.0)
        fill_grad_poly(im, grip, dark, mid, hi, (0.3, -0.9), outline_w=4)
        # Từng lưỡi phi đao thon bén có khe trống tách bạch rõ ràng giữa các dao!
        if cap == 0:
            top_b = tf_pts([(0.16, 0), (0.32, -0.068), (0.80, -0.042), (1.04, 0)], a, px, py, lsc, 1.0)
            bot_b = tf_pts([(0.16, 0), (1.04, 0), (0.80, 0.042), (0.32, 0.068)], a, px, py, lsc, 1.0)
        elif cap == 1:
            top_b = tf_pts([(0.14, 0), (0.28, -0.095), (0.42, -0.052), (0.72, -0.072), (1.06, 0)], a, px, py, lsc, 1.0)
            bot_b = tf_pts([(0.14, 0), (1.06, 0), (0.72, 0.072), (0.42, 0.052), (0.28, 0.095)], a, px, py, lsc, 1.0)
        elif cap == 2:
            top_b = tf_pts([(0.16, 0), (0.30, -0.082), (0.52, -0.046), (0.62, -0.088), (1.08, 0)], a, px, py, lsc, 1.0)
            bot_b = tf_pts([(0.16, 0), (1.08, 0), (0.62, 0.088), (0.52, 0.046), (0.30, 0.082)], a, px, py, lsc, 1.0)
        elif cap == 3:
            top_b = tf_pts([(0.14, 0), (0.28, -0.092), (0.50, -0.062), (0.78, -0.048), (1.10, 0)], a, px, py, lsc, 1.0)
            bot_b = tf_pts([(0.14, 0), (1.10, 0), (0.78, 0.048), (0.50, 0.062), (0.28, 0.092)], a, px, py, lsc, 1.0)
        else:
            top_b = tf_pts([(0.14, -0.015), (0.30, -0.088), (0.74, -0.060), (1.12, -0.008), (0.66, -0.025), (0.28, -0.025)], a, px, py, lsc, 1.0)
            bot_b = tf_pts([(0.14, 0.015), (0.28, 0.025), (0.66, 0.025), (1.12, 0.008), (0.74, 0.060), (0.30, 0.088)], a, px, py, lsc, 1.0)
        fill_grad_poly(im, top_b, mid, hi, edge, (0.2, -0.95), vein=0.16, outline_w=5)
        fill_grad_poly(im, bot_b, dark, mid, hi, (-0.2, 0.95), vein=0.16, outline_w=5)
        if cap >= 2:
            draw_glow_line(glow, tf_pts([(0.18, 0), (0.98, 0)], a, px, py, lsc, 1.0), quang, w_core=5, w_halo=16, alpha=230)

    # Ngọc tâm & dây lụa buộc chùm phi đao
    if cap >= 1:
        draw_gem(im, glow, px, py, 0.082 if cap == 4 else 0.064, 0.072 if cap == 4 else 0.056, ang0, ngoc, edge)
        draw_tassel(im, px + 8, py + 14, ngoc, edge, 0.78)
    if cap == 4:
        draw_star_flare(glow, px, py, 36, edge)


def ve_cam(im, glow, pal, cap):
    """Cầm: đàn cổ cầm 7 dây dáng thon thanh nhã; 5 cấp: ngô đồng mộc -> tiêu diệp khảm ngọc -> băng cầm trong suốt -> lôi cầm đầu thú -> thần cầm có cánh bay lơ lửng"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4

    # Dáng thân đàn cổ cầm (đầu rộng hơn đuôi, có eo thắt mềm cổ điển!)
    if cap == 0:
        half_u = [(-0.88, 0.14), (-0.56, 0.16), (-0.18, 0.14), (0.24, 0.18), (0.62, 0.21), (0.88, 0.18), (0.92, 0.0)]
    elif cap == 1:
        # Huyền: dáng lá chuối (tiêu diệp) uốn sóng 2 eo mềm
        half_u = [(-0.88, 0.13), (-0.58, 0.19), (-0.24, 0.14), (0.14, 0.22), (0.54, 0.17), (0.86, 0.22), (0.94, 0.0)]
    elif cap == 2:
        # Địa: băng cầm góc cắt tinh thể sắc cạnh
        half_u = [(-0.90, 0.12), (-0.64, 0.22), (-0.20, 0.16), (0.28, 0.24), (0.66, 0.24), (0.92, 0.16), (0.96, 0.0)]
    elif cap == 3:
        # Thiên: lôi cầm vai rộng uốn cánh sấm
        half_u = [(-0.90, 0.14), (-0.60, 0.25), (-0.18, 0.16), (0.26, 0.27), (0.68, 0.25), (0.92, 0.18), (0.96, 0.0)]
    else:
        # Linh: Nhạc Sơn Thần Cầm + đôi cánh vàng ngọc lơ lửng hai bên thân đàn!
        half_u = [(-0.90, 0.14), (-0.56, 0.24), (-0.16, 0.18), (0.28, 0.26), (0.68, 0.24), (0.92, 0.16), (0.96, 0.0)]
        for side in (-1, 1):
            wing = tf_pts([(-0.46, side * 0.30), (-0.12, side * 0.48), (0.46, side * 0.44), (0.64, side * 0.30), (0.26, side * 0.34), (-0.16, side * 0.36)], ang)
            fill_grad_poly(im, wing, dark, ngoc, edge, (0.3, -0.9 * side), outline_w=5)
            draw_glow_line(glow, tf_pts([(-0.36, side * 0.36), (0.52, side * 0.36)], ang), quang, w_core=6, w_halo=18, alpha=235)

    top_e = [(u, -v) for u, v in half_u]
    bot_e = [(u, v) for u, v in reversed(half_u[:-1])]
    body_poly = tf_pts(top_e + bot_e, ang)
    c0 = mix(wood, (24, 14, 10), 0.45) if cap == 0 else mix(wood, dark, 0.55 if cap >= 2 else 0.30)
    c1 = mix(wood, (152, 96, 46), 0.55) if cap == 0 else mix(wood, mid, 0.72 if cap >= 2 else 0.42)
    c2 = mix(wood, (240, 200, 140), 0.55) if cap == 0 else (hi if cap >= 2 else mix(hi, (240, 250, 240), 0.35))
    fill_grad_poly(im, body_poly, c0, c1, c2, (0.3, -0.95), vein=0.22, outline_w=7, metal=(cap >= 2))

    # Mặt khảm trong dọc thân đàn
    inner_poly = tf_pts([(-0.78, -0.10), (0.76, -0.14), (0.80, 0), (0.76, 0.14), (-0.78, 0.10)], ang)
    fill_grad_poly(im, inner_poly, dark, mix(dark, mid, 0.55), hi, (0.4, -0.9), vein=0.14, outline_w=4)

    # Thanh nhạc sơn (gối dây) hai đầu
    for u, ww in ((-0.76, 0.13), (0.74, 0.17)):
        br = tf_pts([(u - 0.03, -ww), (u + 0.03, -ww), (u + 0.03, ww), (u - 0.03, ww)], ang)
        fill_grad_poly(im, br, dark, edge, (255, 255, 255), (0.3, -0.9), outline_w=4)

    # 7 dây đàn căng rõ ràng chạy suốt thân đàn!
    d = ImageDraw.Draw(im)
    for k in range(7):
        v = -0.105 + k * 0.035
        p1, p2 = tf_pts([(-0.76, v), (0.74, v)], ang)
        d.line([p1, p2], fill=rgba(edge if cap >= 2 else (250, 240, 215), 245), width=4)
        if cap >= 2 and k in (1, 3, 5):
            draw_glow_line(glow, [p1, p2], quang, w_core=3, w_halo=12, alpha=210)
    # 7 chấm huy vị ngọc dọc mép trên
    for k in range(7):
        u = -0.60 + k * 0.20
        hx, hy = tf_pts([(u, -0.145)], ang)[0]
        d.ellipse((hx - 5, hy - 5, hx + 5, hy + 5), fill=rgba(edge, 250))

    if cap == 3:
        dx, dy = tf_pts([(0.82, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.22)
    elif cap >= 1:
        gx, gy = tf_pts([(0.82, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.078, 0.064, ang, ngoc, edge)
    if cap >= 1:
        tx, ty = tf_pts([(-0.88, 0)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.78)


def ve_phat_tran(im, glow, pal, cap):
    """Phất trần: cán ngọc/trúc thanh + CHÙM TƠ TRẮNG MỀM XÒE RỘNG UỐN LƯỢN như mây; 5 cấp tăng độ cầu kỳ rõ rệt"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4
    # Cán phất trần (từ -0.92 tới 0.08)
    draw_handle(im, ang, -0.92, 0.08, 0.050, pal, cap)
    if cap >= 2:
        draw_blade_runes(glow, ang, -0.78, -0.02, pal, count=4, amp=0.032)

    # Khâu cổ phất trần (nơi tụ chùm tơ)
    if cap == 3:
        dx, dy = tf_pts([(0.06, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.32)
    else:
        collar = tf_pts([(-0.02, -0.095), (0.18, -0.125), (0.22, 0), (0.18, 0.125), (-0.02, 0.095)], ang)
        fill_grad_poly(im, collar, dark, mix(mid, ngoc, 0.42), edge, (0.4, -0.9), outline_w=6)

    # Chùm tơ trắng dài mềm rủ cong uốn lượn về một chiều như mây trắng/đuôi phượng (đúng chất Phất trần!)
    d = ImageDraw.Draw(im)
    # 4 tầng sóng tơ mềm uốn cong xuống dưới-phải tạo dáng phất trần cực tiên khí
    layers = [
        # (v_start, mid_v, tip_u, tip_v, w_mid, color)
        (-0.08, -0.26, 0.90, -0.02, 0.11, mix(hi, (230, 240, 255), 0.60)),
        (0.08, 0.24, 0.76, 0.50, 0.12, mix(mid, (226, 238, 252), 0.65)),
        (-0.02, -0.08, 0.96, 0.24, 0.14, (242, 248, 255)),
        (0.04, 0.10, 0.88, 0.42, 0.11, (254, 255, 255)),
    ]
    for vs, mv, tu, tv, wm, c_top in layers:
        c_up = bezier([(0.12, vs - 0.05), (0.44, mv - wm), (0.72, mv * 0.4 + tv * 0.45 - wm * 0.65), (tu, tv)], 22)
        c_dn = bezier([(tu, tv), (0.68, mv * 0.4 + tv * 0.45 + wm * 0.65), (0.42, mv + wm), (0.12, vs + 0.05)], 22)
        c_shad = mix(dark, mid, 0.48)
        fill_grad_poly(im, tf_pts(c_up + c_dn, ang), c_shad, c_top, (255, 255, 255), (0.25, -0.95), vein=0.10, outline_w=4, metal=False)
        # Các sợi tơ mảnh lượn sóng óng mượt
        for f_off in (-0.35, 0.0, 0.35):
            st_c = bezier([(0.14, vs + f_off * 0.05), (0.46, mv + f_off * wm), (tu * 0.94, tv + f_off * 0.06)], 18)
            d.line(tf_pts(st_c, ang), fill=rgba((255, 255, 255), 225), width=4)

    # Dải lụa/phù quang quấn mềm quanh chùm tơ cho Địa, Thiên, Linh cấp
    if cap >= 2:
        ribbon = bezier([(0.16, 0.10), (0.40, -0.24), (0.66, 0.32), (0.90, 0.18)], 24)
        draw_glow_line(glow, tf_pts(ribbon, ang), quang, w_core=6, w_halo=18, alpha=235)
    if cap == 4:
        rx, ry = tf_pts([(0.56, 0.12)], ang)[0]
        draw_star_flare(glow, rx, ry, 42, edge)
    if cap >= 1 and cap != 3:
        gx, gy = tf_pts([(0.08, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.078, 0.064, ang, ngoc, edge)
    if cap >= 1:
        tx, ty = tf_pts([(-0.92, 0)], ang)[0]
        draw_tassel(im, tx, ty, ngoc, edge, 0.82)


VE_B = {
    "nhuyen_kiem": ve_nhuyen_kiem,
    "loan_dao": ve_loan_dao,
    "kich": ve_kich,
    "dinh_ba": ve_dinh_ba,
    "hoan": ve_hoan,
    "phi_dao": ve_phi_dao,
    "cam": ve_cam,
    "phat_tran": ve_phat_tran,
}


def ve_mot_mon_b(ma, dang, cap, el, idx):
    """Vẽ 1 món Đợt B ở 768x768, thu LANCZOS về 96x96 to đầy ô, Linh cấp không bị co nhỏ"""
    pal = PAL[el]
    bg_glow = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    body = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    fg_glow = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    fg_extra = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))

    ang = -3 * math.pi / 4 if dang == "phi_dao" else -math.pi / 4
    VE_B[dang](body, fg_glow, pal, cap)
    body_bb = body.getbbox() or (0, 0, HI, HI)

    if cap == 4:
        draw_linh_aura_fitted(bg_glow, fg_glow, fg_extra, body_bb, pal, ang, idx + 40)

    out = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    if bg_glow.getbbox():
        out.alpha_composite(bg_glow.filter(ImageFilter.GaussianBlur(12)))
    out.alpha_composite(body)
    if fg_glow.getbbox():
        out.alpha_composite(fg_glow.filter(ImageFilter.GaussianBlur(8)))
        out.alpha_composite(fg_glow)
    if fg_extra.getbbox():
        out.alpha_composite(fg_extra)

    bx0, by0, bx1, by1 = body_bb
    margin = 20 if cap == 4 else 14
    cx0, cy0 = max(0, bx0 - margin), max(0, by0 - margin)
    cx1, cy1 = min(HI, bx1 + margin), min(HI, by1 + margin)
    crop = out.crop((cx0, cy0, cx1, cy1))
    pad = 1
    k = (O - pad * 2) / max(crop.width, crop.height)
    nw, nh = max(1, round(crop.width * k)), max(1, round(crop.height * k))
    small = crop.resize((nw, nh), Image.LANCZOS)
    tile = Image.new("RGBA", (O, O), (0, 0, 0, 0))
    tile.paste(small, ((O - nw) // 2, (O - nh) // 2))
    return tile


def cap_nhat_vat_b(tiles):
    """Cập nhật hoặc nối 40 ô 96x96 Đợt B vào public/assets/hinh/vat.webp và src/data/hinh-net.ts"""
    hinh_net_p = GOC / "src/data/hinh-net.ts"
    vat_p = GOC / "public/assets/hinh/vat.webp"
    ten = re.findall(r"'([^']+)'", hinh_net_p.read_text(encoding="utf-8").split("[] = [")[1])
    cu = Image.open(vat_p).convert("RGBA")
    arr = [cu.crop((i % COT * O, i // COT * O, i % COT * O + O, i // COT * O + O)) for i in range(len(ten))]
    for ma, im in tiles:
        k = "i/" + ma
        if k in ten:
            arr[ten.index(k)] = im
        else:
            ten.append(k)
            arr.append(im)
    hang = (len(ten) + COT - 1) // COT
    sheet = Image.new("RGBA", (COT * O, hang * O), (0, 0, 0, 0))
    for i, im in enumerate(arr):
        sheet.paste(im, (i % COT * O, i // COT * O))
    sz0 = vat_p.stat().st_size
    sheet.save(vat_p, quality=83, alpha_quality=88, method=6)
    sz1 = vat_p.stat().st_size
    ds = "\n".join("  " + ", ".join(f"'{x}'" for x in ten[i : i + 8]) + "," for i in range(0, len(ten), 8))
    hinh_net_p.write_text(
        "// Biểu tượng nét cao trong hinh/vat.webp (T65, docs/71): ô 96 điểm, 16 cột, đúng thứ tự dưới đây. Do cong-cu/hinh/dong_vat.py, ve_dang.py và ve_dang_b.py ghi ra.\n"
        "// i/... trùng tên khung trong atlas, k/... là hình chiêu, m/... là nút menu.\n"
        f"export const HINH_NET: string[] = [\n{ds}\n];\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"vat.webp: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB), tổng {len(ten)} ô")
    return sz1


def xuat_bang_kiem_b(mon, tiles, pix_tiles):
    """Xuất bảng kiểm 8x5 cho Đợt B kèm ô 32px cạnh bên"""
    ra_dir = GOC / "cong-cu/hinh/ra"
    ra_dir.mkdir(parents=True, exist_ok=True)
    cell_w, cell_h = 164, 134
    sheet = Image.new("RGB", (cell_w * 5 + 16, cell_h * 8 + 16), (22, 18, 30))
    d = ImageDraw.Draw(sheet)
    for i, ((ma, dang, cap, el, _), (_, im96), (_, im32)) in enumerate(zip(mon, tiles, pix_tiles)):
        r, c = i // 5, i % 5
        x0, y0 = 8 + c * cell_w, 8 + r * cell_h
        bg = (38, 32, 48) if (r + c) % 2 == 0 else (52, 44, 62)
        d.rectangle((x0 + 2, y0 + 2, x0 + cell_w - 4, y0 + cell_h - 4), fill=bg, outline=(108, 94, 128))
        sheet.paste(im96, (x0 + 14, y0 + 10), im96)
        sheet.paste(im32, (x0 + cell_w - 42, y0 + 14), im32)
        d.text((x0 + 8, y0 + 112), f"{dang[:5]} c{cap} {el}", fill=(240, 228, 200))
    p = ra_dir / "dang-b-40.png"
    sheet.save(p)
    print("bảng kiểm B:", p)


def sprites():
    """Trả 40 khung điểm ảnh Đợt B cho dong-goi-atlas.py"""
    mon = doc_mon_b()
    hinh_net_p = GOC / "src/data/hinh-net.ts"
    vat_p = GOC / "public/assets/hinh/vat.webp"
    ten = re.findall(r"'([^']+)'", hinh_net_p.read_text(encoding="utf-8").split("[] = [")[1])
    vat = Image.open(vat_p).convert("RGBA") if vat_p.exists() else None
    ra = []
    for idx, (ma, dang, cap, el, _) in enumerate(mon):
        k = "i/" + ma
        if vat is not None and k in ten:
            j = ten.index(k)
            im96 = vat.crop((j % COT * O, j // COT * O, j % COT * O + O, j // COT * O + O))
        else:
            im96 = ve_mot_mon_b(ma, dang, cap, el, idx)
        im = thu_atlas(im96)
        ra.append((k, im, None, im.height / 2))
    return ra


def main():
    mon = doc_mon_b()
    assert len(mon) == 40, f"cần 40 món Đợt B, thấy {len(mon)}"
    tiles = [(ma, ve_mot_mon_b(ma, dang, cap, el, idx)) for idx, (ma, dang, cap, el, _) in enumerate(mon)]
    pix_tiles = [(ma, thu_atlas(im)) for ma, im in tiles]
    s1 = cap_nhat_vat_b(tiles)
    s2 = cap_nhat_atlas(pix_tiles)
    s3 = cap_nhat_cam_tay(pix_tiles)
    xuat_bang_kiem_b(mon, tiles, pix_tiles)
    # Mốc trước Đợt B (sau Đợt A): vat=1016 KB + atlas=1126 KB + do=118 KB = 2260.9 KB
    moc_a_kb = 2260.9
    tong_kb = (s1 + s2 + s3) / 1024
    print(f"TỔNG 3 FILE: {tong_kb:.1f} KB (Đợt B thêm ~{tong_kb - moc_a_kb:.1f} KB / trần 160 KB)")


if __name__ == "__main__":
    main()
