"""Vẽ 40 món binh khí cho 8 dạng Đợt A (T87) ở cỡ 768x768 (gấp 8 lần 96x96) rồi thu bằng LANCZOS.

Mỗi dạng có dáng gốc khác hẳn (song kiếm, trọng kiếm, phủ, liêm, côn, trảo, nỏ, phiến).
Năm món cùng dạng biến hóa rõ rệt cả hình dáng lẫn độ cầu kỳ theo từng cấp:
Hoàng mộc mạc -> Huyền khảm ngọc & đổi dáng lưỡi -> Địa phù văn & cấu trúc kép ->
Thiên chạm linh vật đặc trưng từng dạng -> Linh tách mảnh/lõi tinh thể + hào quang ôm thân.

Chạy: python cong-cu/hinh/ve_dang.py
Xuất:
  - public/assets/hinh/vat.webp + src/data/hinh-net.ts (40 ô 96x96 nét cao)
  - public/assets/hinh/atlas.webp + public/assets/hinh/atlas.json (40 ô điểm ảnh 32px)
  - public/assets/hinh/than/do.png + public/assets/hinh/than/than.json (40 hình cầm tay 32x32)
  - cong-cu/hinh/ra/dang-40.png (bảng kiểm 8x5 kèm ô 32px để soi từng món)
"""

import json
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from luu_anh import luu_webp

GOC = Path(__file__).resolve().parents[2]
HI = 768  # cỡ vẽ gốc gấp 8 lần ô 96x96
O = 96
COT = 16
CAO_ATLAS = 32

# Bảng màu vật liệu theo hệ: (kim_toi, kim_than, kim_sang, go_sang, ngoc, quang, go_can)
PAL = {
    "kim":  ((58, 38, 18),  (178, 132, 52), (246, 212, 118), (255, 250, 218), (255, 206, 62),  (255, 232, 128), (112, 66, 32)),
    "moc":  ((20, 46, 30),  (62, 134, 78),  (138, 216, 128), (226, 255, 218), (88, 236, 114),  (148, 255, 166), (96, 60, 30)),
    "thuy": ((16, 34, 64),  (44, 108, 174), (114, 196, 248), (222, 248, 255), (68, 202, 255),  (132, 228, 255), (58, 48, 72)),
    "hoa":  ((58, 18, 16),  (172, 56, 30),  (250, 134, 62),  (255, 236, 184), (255, 96, 38),   (255, 178, 86),  (86, 34, 22)),
    "tho":  ((54, 38, 22),  (146, 104, 56), (218, 174, 108), (250, 236, 198), (228, 160, 66),  (246, 208, 126), (98, 64, 34)),
    "bang": ((24, 48, 68),  (86, 162, 196), (184, 240, 252), (244, 254, 255), (144, 244, 255), (196, 250, 255), (60, 74, 96)),
    "phong":((20, 52, 46),  (68, 152, 124), (164, 238, 198), (234, 255, 244), (116, 248, 192), (176, 255, 222), (76, 80, 62)),
    "loi":  ((36, 20, 62),  (108, 66, 182), (196, 154, 254), (246, 232, 255), (186, 118, 255), (222, 180, 255), (62, 42, 86)),
}

VIEN = (18, 13, 24, 255)


def doc_mon():
    """Đọc danh sách 40 món (ma, dang, cap, el, ten) từ src/data/trang-bi-dang.ts"""
    s = (GOC / "src/data/trang-bi-dang.ts").read_text(encoding="utf-8").split("export const GEAR_DANG")[1]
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


def mix(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(a + (b - a) * t)) for a, b in zip(c1, c2))


def rgba(c, a=255):
    return (c[0], c[1], c[2], int(max(0, min(255, a))))


def bezier(pts, steps=22):
    """Đường cong Bezier bậc 2 hoặc 3 trả danh sách điểm (x, y)"""
    out = []
    n = len(pts) - 1
    for i in range(steps + 1):
        t = i / steps
        if n == 2:
            u = 1 - t
            x = u * u * pts[0][0] + 2 * u * t * pts[1][0] + t * t * pts[2][0]
            y = u * u * pts[0][1] + 2 * u * t * pts[1][1] + t * t * pts[2][1]
        elif n == 3:
            u = 1 - t
            x = u**3 * pts[0][0] + 3 * u**2 * t * pts[1][0] + 3 * u * t**2 * pts[2][0] + t**3 * pts[3][0]
            y = u**3 * pts[0][1] + 3 * u**2 * t * pts[1][1] + 3 * u * t**2 * pts[2][1] + t**3 * pts[3][1]
        else:
            x, y = pts[0]
        out.append((x, y))
    return out


def tf_pts(pts, ang, cx=HI * 0.5, cy=HI * 0.5, sx=1.0, sy=1.0):
    """Chuyển tọa độ cục bộ (-1..1) sang ảnh 768x768, xoay góc ang (rad)"""
    ca, sa = math.cos(ang), math.sin(ang)
    sc = HI * 0.43
    out = []
    for u, v in pts:
        x = u * sx * sc
        y = v * sy * sc
        out.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    return out


def fill_grad_poly(base, poly, c_dark, c_mid, c_hi, axis_dir=(0.0, -1.0), vein=0.14, outline_w=6, metal=True):
    """Tô đa giác kiểu sơn kim loại/gỗ có khối sáng tối 4 nấc, dải phản quang, vân xước và bóng mép trong"""
    mask = Image.new("L", (HI, HI), 0)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    bb = mask.getbbox()
    if not bb:
        return
    x0, y0, x1, y1 = bb
    w, h = x1 - x0, y1 - y0
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx, dy = axis_dir
    proj = (xx - (x0 + x1) * 0.5) * dx + (yy - (y0 + y1) * 0.5) * dy
    pmin, pmax = float(proj.min()), float(proj.max())
    t = np.clip((proj - pmin) / max(1.0, pmax - pmin), 0.0, 1.0)
    # Ánh sáng chéo phụ theo chiều vuông góc để tạo khối 3D rõ hơn thay vì bệt phẳng
    perp = (xx - (x0 + x1) * 0.5) * (-dy) + (yy - (y0 + y1) * 0.5) * dx
    pr = max(1.0, float(perp.max() - perp.min()))
    s = np.clip((perp - float(perp.min())) / pr, 0.0, 1.0)
    t = np.clip(t * 0.84 + s * 0.16, 0.0, 1.0)

    # Vân xước kim loại / thớ sơn mịn (tất định, không dùng random)
    grain = (
        np.sin(xx * 0.055 + yy * 0.075 + np.sin(xx * 0.02 - yy * 0.025) * 2.8) * 0.5
        + np.sin(xx * 0.19 - yy * 0.14) * 0.25
    )
    if vein > 0:
        t = np.clip(t + grain * vein * 0.55, 0.0, 1.0)

    c0 = np.array(mix(c_dark, (10, 8, 16), 0.22), np.float32)
    c1 = np.array(c_mid, np.float32)
    c2 = np.array(c_hi, np.float32)
    c_spec = np.array(mix(c_hi, (255, 255, 252), 0.52), np.float32)

    if metal:
        # 4 nấc kim loại thật: bóng sâu -> thân -> phản quang gắt -> viền sáng dịu
        t3 = t[..., None]
        rgb = np.where(
            t3 < 0.36,
            c0 + (c1 - c0) * (t3 / 0.36),
            np.where(
                t3 < 0.72,
                c1 + (c2 - c1) * ((t3 - 0.36) / 0.36),
                np.where(
                    t3 < 0.88,
                    c2 + (c_spec - c2) * ((t3 - 0.72) / 0.16),
                    c_spec + (c2 - c_spec) * ((t3 - 0.88) / 0.12) * 0.55,
                ),
            ),
        )
    else:
        t3 = t[..., None]
        rgb = np.where(
            t3 < 0.50,
            c0 + (c1 - c0) * (t3 / 0.50),
            c1 + (c2 - c1) * ((t3 - 0.50) / 0.50),
        )

    # Bóng mép trong (ambient occlusion dọc viền) tạo cảm giác sơn có chiều sâu, không như nhựa
    ma_im = mask.crop(bb)
    inner = np.asarray(ma_im.filter(ImageFilter.GaussianBlur(5)), np.float32) / 255.0
    ao = 0.72 + 0.28 * np.clip(inner * 1.18, 0.0, 1.0)
    rgb = rgb * ao[..., None]

    ma = np.asarray(ma_im, np.uint8)
    patch = np.zeros((h, w, 4), np.uint8)
    patch[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    patch[..., 3] = ma
    base.alpha_composite(Image.fromarray(patch, "RGBA"), (x0, y0))
    if outline_w > 0:
        d = ImageDraw.Draw(base)
        ol = rgba(mix(c_dark, (12, 8, 18), 0.72), 255)
        d.line(list(poly) + [poly[0]], fill=ol, width=outline_w, joint="curve")


def draw_glow_line(glow_layer, pts, color, w_core=7, w_halo=20, alpha=215):
    """Vẽ đường phù văn / phát sáng lên lớp glow riêng"""
    d = ImageDraw.Draw(glow_layer)
    if len(pts) < 2:
        return
    d.line(pts, fill=rgba(color, int(alpha * 0.55)), width=w_halo, joint="curve")
    d.line(pts, fill=rgba(mix(color, (255, 255, 255), 0.65), alpha), width=w_core, joint="curve")


def draw_gem(im, glow, cx, cy, rx, ry, ang, col, hi):
    """Viên ngọc khảm cắt mặt đa giác có chấu kim loại và tia phản quang"""
    pts = tf_pts(
        [(0, -ry), (rx * 0.80, -ry * 0.32), (rx * 0.80, ry * 0.32), (0, ry), (-rx * 0.80, ry * 0.32), (-rx * 0.80, -ry * 0.32)],
        ang,
        cx,
        cy,
    )
    fill_grad_poly(im, pts, mix(col, (10, 8, 22), 0.62), col, mix(col, (255, 255, 255), 0.82), (0.5, -0.85), vein=0.04, outline_w=5)
    d = ImageDraw.Draw(im)
    spts = tf_pts([(-rx * 0.28, -ry * 0.48), (rx * 0.18, -ry * 0.56), (0.04 * rx, -ry * 0.10)], ang, cx, cy)
    d.polygon(spts, fill=rgba(hi, 245))
    dg = ImageDraw.Draw(glow)
    rr = max(rx, ry) * HI * 0.52
    dg.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=rgba(col, 95))


def draw_tassel(im, x0, y0, col, col2, scale=0.85):
    """Tua rua lụa mềm rủ gọn sát chuôi"""
    d = ImageDraw.Draw(im)
    p0 = (x0, y0)
    c1 = (x0 + 18 * scale, y0 + 34 * scale)
    c2 = (x0 - 12 * scale, y0 + 64 * scale)
    p3 = (x0 + 14 * scale, y0 + 96 * scale)
    curve = bezier([p0, c1, c2, p3], 16)
    d.line(curve, fill=VIEN, width=int(13 * scale), joint="curve")
    d.line(curve, fill=rgba(col, 255), width=int(8 * scale), joint="curve")
    tip = curve[-1]
    for dx, dy, c in ((-16, 34, col), (0, 42, col2), (18, 32, col)):
        s = bezier([tip, (tip[0] + dx * 0.5 * scale, tip[1] + dy * 0.5 * scale), (tip[0] + dx * scale, tip[1] + dy * scale)], 10)
        d.line(s, fill=VIEN, width=int(11 * scale))
        d.line(s, fill=rgba(c, 255), width=int(6 * scale))
    r = 10 * scale
    d.ellipse((tip[0] - r, tip[1] - r, tip[0] + r, tip[1] + r), fill=rgba(col2, 255), outline=VIEN, width=4)


def draw_handle(im, ang, u0, u1, w, pal, cap, cx=HI * 0.5, cy=HI * 0.5, wrap=True, pommel=True):
    """Vẽ cán cầm có thớ gỗ/da quấn dây và chụp chuôi"""
    dark, mid, hi, edge, ngoc, _, wood = pal
    c_w0 = mix(wood, (16, 10, 8), 0.52)
    c_w1 = wood
    c_w2 = mix(wood, (242, 212, 168), 0.36)
    poly = tf_pts([(u0, -w), (u1, -w), (u1, w), (u0, w)], ang, cx, cy)
    fill_grad_poly(im, poly, c_w0, c_w1, c_w2, (0.4, -0.9), vein=0.16, outline_w=6, metal=False)
    d = ImageDraw.Draw(im)
    if wrap:
        n_wrap = max(3, int((u1 - u0) / 0.085))
        for i in range(1, n_wrap):
            u = u0 + (u1 - u0) * i / n_wrap
            p1, p2 = tf_pts([(u - 0.022, -w * 0.92), (u + 0.022, w * 0.92)], ang, cx, cy)
            d.line([p1, p2], fill=rgba(mix(dark, mid, 0.55 if cap >= 2 else 0.20), 225), width=6)
    if pommel:
        pw = w * (1.55 if cap >= 2 else 1.28)
        pom = tf_pts([(u0 - 0.08, 0), (u0 - 0.01, -pw), (u0 + 0.04, 0), (u0 - 0.01, pw)], ang, cx, cy)
        fill_grad_poly(im, pom, dark, mid, edge if cap >= 1 else hi, (0.3, -0.9), outline_w=5)


def draw_blade_runes(glow, ang, u0, u1, pal, count=4, cx=HI * 0.5, cy=HI * 0.5, amp=0.04):
    """Vẽ hoa văn phù văn phát sáng dọc thân vũ khí (cap >= 2)"""
    _, _, _, edge, _, quang, _ = pal
    pts = []
    for i in range(count * 2 + 1):
        u = u0 + (u1 - u0) * i / (count * 2)
        v = amp * (1 if i % 2 == 1 else -1) if 0 < i < count * 2 else 0
        pts.append((u, v))
    draw_glow_line(glow, tf_pts(pts, ang, cx, cy), quang, w_core=6, w_halo=16, alpha=215)
    dg = ImageDraw.Draw(glow)
    for i in range(1, count * 2, 2):
        px, py = tf_pts([pts[i]], ang, cx, cy)[0]
        dg.ellipse((px - 7, py - 7, px + 7, py + 7), fill=rgba(edge, 240))


def draw_dragon_head(im, glow, cx, cy, ang, pal, scale=1.0):
    """Chạm đầu rồng/kỳ lân đặc trưng cho vũ khí Thiên cấp: sừng ngược, bờm và mắt ngọc phát sáng"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    s = scale
    # Hàm trên & mõm rồng há ngậm gốc lưỡi
    head = tf_pts(
        [
            (-0.14 * s, -0.05 * s),
            (-0.08 * s, -0.15 * s),
            (0.06 * s, -0.13 * s),
            (0.18 * s, -0.08 * s),
            (0.11 * s, 0.0),
            (0.17 * s, 0.09 * s),
            (0.04 * s, 0.14 * s),
            (-0.09 * s, 0.13 * s),
        ],
        ang,
        cx,
        cy,
    )
    fill_grad_poly(im, head, dark, mix(mid, ngoc, 0.35), edge, (0.3, -0.9), outline_w=6)
    # Đôi sừng cong vươn ngược ra sau
    for side in (-1, 1):
        horn = tf_pts(
            [
                (-0.06 * s, side * 0.10 * s),
                (-0.16 * s, side * 0.22 * s),
                (-0.26 * s, side * 0.18 * s),
                (-0.12 * s, side * 0.07 * s),
            ],
            ang,
            cx,
            cy,
        )
        fill_grad_poly(im, horn, dark, hi, edge, (0.2, -0.95 * side), outline_w=5)
    # Mắt rồng sáng rực
    ex, ey = tf_pts([(0.03 * s, -0.05 * s)], ang, cx, cy)[0]
    dg = ImageDraw.Draw(glow)
    dg.ellipse((ex - 11 * s, ey - 11 * s, ex + 11 * s, ey + 11 * s), fill=rgba(quang, 235))
    ImageDraw.Draw(im).ellipse((ex - 6 * s, ey - 6 * s, ex + 6 * s, ey + 6 * s), fill=rgba(edge, 255))


def draw_linh_aura_fitted(bg_glow, fg_glow, fg_im, body_bb, pal, ang, seed):
    """Hào quang trận pháp bán nguyệt và mảnh tinh thể sắc sáng ôm sát khung thân vũ khí (không làm co thân!)"""
    _, _, _, edge, ngoc, quang, _ = pal
    x0, y0, x1, y1 = body_bb
    cx, cy = (x0 + x1) * 0.5, (y0 + y1) * 0.5
    r = min(max((x1 - x0) * 0.45, (y1 - y0) * 0.45), HI * 0.39)
    # 2 cung tròn trận pháp bán nguyệt thanh thoát phía sau
    d_bg = ImageDraw.Draw(bg_glow)
    box1 = (cx - r * 0.94, cy - r * 0.94, cx + r * 0.94, cy + r * 0.94)
    box2 = (cx - r * 0.72, cy - r * 0.72, cx + r * 0.72, cy + r * 0.72)
    deg0 = math.degrees(ang) + (seed % 4) * 20
    d_bg.arc(box1, deg0 - 65, deg0 + 85, fill=rgba(quang, 215), width=14)
    d_bg.arc(box1, deg0 + 115, deg0 + 265, fill=rgba(quang, 215), width=14)
    d_bg.arc(box2, deg0 + 15, deg0 + 170, fill=rgba(ngoc, 165), width=9)
    d_bg.arc(box2, deg0 + 195, deg0 + 350, fill=rgba(ngoc, 165), width=9)
    # 4 mảnh tinh thể sắc nhọn phát sáng lõi trắng bay sát thân
    d_fg = ImageDraw.Draw(fg_im)
    for i in range(4):
        a = ang + 0.52 + i * (math.pi / 2.0) + (seed % 5) * 0.14
        rr = r * (0.82 + 0.10 * (i % 2))
        px = max(x0 - 10, min(x1 + 10, cx + math.cos(a) * rr))
        py = max(y0 - 10, min(y1 + 10, cy + math.sin(a) * rr))
        sz = 32 if i % 2 == 0 else 24
        sa = ang if i % 2 == 0 else a + 0.4
        shard = [
            (px + math.cos(sa) * sz * 1.2, py + math.sin(sa) * sz * 1.2),
            (px + math.cos(sa + 1.65) * sz * 0.44, py + math.sin(sa + 1.65) * sz * 0.44),
            (px - math.cos(sa) * sz * 0.9, py - math.sin(sa) * sz * 0.9),
            (px + math.cos(sa - 1.65) * sz * 0.44, py + math.sin(sa - 1.65) * sz * 0.44),
        ]
        d_fg.polygon(shard, fill=rgba(mix(ngoc, (255, 255, 255), 0.55), 255), outline=VIEN, width=4)
        draw_glow_line(fg_glow, [shard[0], shard[2]], edge, w_core=6, w_halo=18, alpha=230)


# ==================== 8 DÁNG BINH KHÍ (BIẾN HÓA 5 CẤP RÕ RỆT) ====================

def ve_song_kiem(im, glow, pal, cap):
    """Song kiếm: 5 cấp biến hóa dáng: thẳng cổ điển -> liễu diệp cong -> tử mẫu dài-ngắn -> uyên ương sóng -> nhật nguyệt tách lõi"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    if cap == 0:
        # Hoàng: hai kiếm thẳng cổ điển mộc mạc bắt chéo gọn
        specs = [(-math.pi / 4 - 0.25, -18, 12, 1.0, 0.0), (-math.pi / 4 + 0.25, 18, -12, 1.0, 0.0)]
    elif cap == 1:
        # Huyền: song kiếm liễu diệp uốn cong mềm đối xứng ra ngoài
        specs = [(-math.pi / 4 - 0.28, -22, 14, 1.0, -0.10), (-math.pi / 4 + 0.28, 22, -14, 1.0, 0.10)]
    elif cap == 2:
        # Địa: tử-mẫu song kiếm (1 thanh chính dài mạnh, 1 thanh đoản phụ có ngạnh chắn)
        specs = [(-math.pi / 4 - 0.18, -28, 20, 1.06, 0.0), (-math.pi / 4 + 0.34, 34, -22, 0.78, 0.06)]
    elif cap == 3:
        # Thiên: uyên ương kiếm lưỡi lượn sóng ôm nhau + chắn cánh phượng lớn
        specs = [(-math.pi / 4 - 0.22, -22, 16, 1.03, -0.08), (-math.pi / 4 + 0.22, 22, -16, 1.03, 0.08)]
    else:
        # Linh: nhật-nguyệt song kiếm (1 thanh kiếm thẳng tách đôi lõi sáng, 1 thanh trăng liềm cong sắc)
        specs = [(-math.pi / 4 - 0.22, -24, 14, 1.04, 0.0), (-math.pi / 4 + 0.26, 26, -16, 1.02, 0.16)]

    for idx, (ang, sx, sy, lsc, bend) in enumerate(specs):
        cx, cy = HI * 0.5 + sx, HI * 0.5 + sy
        draw_handle(im, ang, -0.84 * lsc, -0.46 * lsc, 0.048, pal, cap, cx, cy)
        # Chắn tay biến hóa theo cấp
        gw = (0.17 if cap == 0 else 0.22 + cap * 0.015) * lsc
        if cap == 0:
            guard = tf_pts([(-0.49, -gw), (-0.41, -gw), (-0.41, gw), (-0.49, gw)], ang, cx, cy, lsc, 1.0)
        elif cap >= 3:
            guard = tf_pts(
                [(-0.52, -gw * 1.15), (-0.36, -gw * 0.9), (-0.32, 0), (-0.36, gw * 0.9), (-0.52, gw * 1.15), (-0.46, 0)],
                ang,
                cx,
                cy,
                lsc,
                1.0,
            )
        else:
            guard = tf_pts(
                [(-0.50, -gw), (-0.42, -gw * 0.5), (-0.37, 0), (-0.42, gw * 0.5), (-0.50, gw), (-0.47, 0)],
                ang,
                cx,
                cy,
                lsc,
                1.0,
            )
        fill_grad_poly(im, guard, dark, mix(mid, ngoc, 0.3 * (cap >= 1)), edge, (0.3, -0.9), outline_w=5)

        bw = 0.076 + (0.014 if cap >= 2 else 0.0)
        if cap == 3:
            # Lưỡi uốn sóng lửa mềm mượt sắc bén bằng đường cong sin
            s_top, s_mid, s_bot = [], [], []
            for i in range(25):
                t = i / 24.0
                u = -0.40 + 1.30 * t
                w = bw * (1.0 - 0.88 * (t ** 2.2))
                sw = 0.042 * math.sin(t * math.pi * 3.0) * (1.0 - 0.35 * t) + bend * (t ** 1.6)
                s_top.append((u, sw - w))
                s_mid.append((u, sw))
                s_bot.append((u, sw + w))
            fill_grad_poly(im, tf_pts(s_top + list(reversed(s_mid)), ang, cx, cy, lsc, 1.0), mid, hi, edge, (0.2, -0.95), vein=0.18, outline_w=5)
            fill_grad_poly(im, tf_pts(s_mid + list(reversed(s_bot)), ang, cx, cy, lsc, 1.0), dark, mid, hi, (-0.2, 0.95), vein=0.18, outline_w=5)
        elif cap == 4 and idx == 0:
            # Thanh 1 Linh cấp (Nhật kiếm): lưỡi bản rộng tách đôi lộ khe lõi tinh thể sáng rực
            up = tf_pts([(-0.40, -0.025), (-0.36, -bw * 1.38), (0.64, -bw * 0.92), (0.92, -0.02), (0.58, -0.045), (-0.28, -0.045)], ang, cx, cy, lsc, 1.0)
            dn = tf_pts([(-0.40, 0.025), (-0.28, 0.045), (0.58, 0.045), (0.92, 0.02), (0.64, bw * 0.92), (-0.36, bw * 1.38)], ang, cx, cy, lsc, 1.0)
            fill_grad_poly(im, up, mid, hi, edge, (0.2, -0.95), vein=0.18, outline_w=5)
            fill_grad_poly(im, dn, dark, mid, hi, (-0.2, 0.95), vein=0.18, outline_w=5)
            draw_glow_line(glow, tf_pts([(-0.30, 0), (0.88, 0)], ang, cx, cy, lsc, 1.0), quang, w_core=10, w_halo=26, alpha=245)
        elif cap == 4 and idx == 1:
            # Thanh 2 Linh cấp (Nguyệt kiếm): lưỡi trăng liềm bản đậm cong sắc cực rõ tương phản với thanh thẳng
            c_out = bezier([(-0.40, -bw * 1.05), (0.20, -bw * 1.25 + 0.24), (0.88, 0.20)], 20)
            c_mid = bezier([(-0.40, 0), (0.22, 0.16), (0.88, 0.20)], 20)
            c_in = bezier([(-0.38, bw * 0.95), (0.24, bw * 0.55 + 0.12), (0.88, 0.20)], 20)
            fill_grad_poly(im, tf_pts(c_out + list(reversed(c_mid)), ang, cx, cy, lsc, 1.0), mid, hi, edge, (0.2, -0.95), vein=0.16, outline_w=5)
            fill_grad_poly(im, tf_pts(c_mid + list(reversed(c_in)), ang, cx, cy, lsc, 1.0), dark, ngoc, hi, (-0.2, 0.95), vein=0.16, outline_w=5)
            draw_glow_line(glow, tf_pts(c_mid[2:-1], ang, cx, cy, lsc, 1.0), quang, w_core=6, w_halo=18, alpha=230)
        else:
            # Lưỡi thẳng hoặc uốn cong liễu diệp / trăng liềm
            c_top = bezier([(-0.40, -bw), (0.22, -bw * 0.9 + bend * 0.8), (0.88, bend)], 16)
            c_mid = bezier([(-0.42, 0), (0.22, bend * 0.5), (0.88, bend)], 16)
            c_bot = bezier([(-0.40, bw), (0.22, bw * 0.9 + bend * 0.6), (0.88, bend)], 16)
            fill_grad_poly(im, tf_pts(c_top + list(reversed(c_mid)), ang, cx, cy, lsc, 1.0), mid, hi, edge, (0.2, -0.95), vein=0.15, outline_w=5)
            fill_grad_poly(im, tf_pts(c_mid + list(reversed(c_bot)), ang, cx, cy, lsc, 1.0), dark, mid, hi, (-0.2, 0.95), vein=0.15, outline_w=5)
            if cap == 2 and idx == 0:
                # Ngạnh móc đặc trưng trên sống thanh kiếm Địa cấp
                notch = tf_pts([(0.10, -bw * 0.85), (0.22, -bw * 1.55), (0.30, -bw * 0.82)], ang, cx, cy, lsc, 1.0)
                fill_grad_poly(im, notch, dark, hi, edge, (0.3, -0.9), outline_w=5)
        if cap >= 2:
            draw_blade_runes(glow, ang, -0.22 * lsc, 0.56 * lsc, pal, count=3, cx=cx, cy=cy, amp=0.025)
        if cap >= 1:
            gx, gy = tf_pts([(-0.44 * lsc, 0)], ang, cx, cy)[0]
            draw_gem(im, glow, gx, gy, 0.056, 0.044, ang, ngoc, edge)
        if cap >= 1 and idx == 1:
            tx, ty = tf_pts([(-0.85 * lsc, 0)], ang, cx, cy)[0]
            draw_tassel(im, tx, ty, ngoc, edge, 0.72)


def ve_trong_kiem(im, glow, pal, cap):
    """Trọng kiếm: 5 cấp biến hóa: bản đao vuông vát -> cự kiếm cổ điển -> răng cưa bậc thang -> đầu rồng ngậm lưỡi -> thần kiếm tách mảnh lõi tinh thể"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.92, -0.44, 0.068, pal, cap)

    if cap == 0:
        # Hoàng: cự kiếm sắt bản vuông vát chéo đầu (mộc mạc, nặng nề) có 3 đinh tán
        guard = tf_pts([(-0.48, -0.26), (-0.36, -0.26), (-0.36, 0.26), (-0.48, 0.26)], ang)
        fill_grad_poly(im, guard, dark, mid, hi, (0.4, -0.9), outline_w=7)
        top_b = tf_pts([(-0.36, 0), (-0.36, -0.22), (0.64, -0.20), (0.86, 0)], ang)
        bot_b = tf_pts([(-0.36, 0), (0.86, 0), (0.64, 0.20), (-0.36, 0.22)], ang)
        fill_grad_poly(im, top_b, mid, hi, edge, (0.15, -0.98), vein=0.24, outline_w=7)
        fill_grad_poly(im, bot_b, dark, mid, hi, (-0.15, 0.98), vein=0.24, outline_w=7)
        # 3 đinh tán sắt dọc sống
        d = ImageDraw.Draw(im)
        for u in (-0.18, 0.10, 0.38):
            rx, ry = tf_pts([(u, 0)], ang)[0]
            d.ellipse((rx - 14, ry - 14, rx + 14, ry + 14), fill=rgba(dark, 255), outline=rgba(hi, 240), width=4)
        return

    if cap == 1:
        # Huyền: cự kiếm cổ điển mũi nhọn cân đối, chắn uốn cong có ngọc lớn và rãnh máu sâu
        guard = tf_pts([(-0.50, -0.32), (-0.34, -0.24), (-0.30, 0), (-0.34, 0.24), (-0.50, 0.32), (-0.44, 0)], ang)
        fill_grad_poly(im, guard, dark, mix(mid, ngoc, 0.25), edge, (0.4, -0.9), outline_w=7)
        top_b = tf_pts([(-0.34, 0), (-0.34, -0.21), (0.52, -0.17), (0.88, 0)], ang)
        bot_b = tf_pts([(-0.34, 0), (0.88, 0), (0.52, 0.17), (-0.34, 0.21)], ang)
        fill_grad_poly(im, top_b, mid, hi, edge, (0.15, -0.98), vein=0.20, outline_w=7)
        fill_grad_poly(im, bot_b, dark, mid, hi, (-0.15, 0.98), vein=0.20, outline_w=7)
        fuller = tf_pts([(-0.24, -0.055), (0.48, -0.032), (0.58, 0), (0.48, 0.032), (-0.24, 0.055)], ang)
        fill_grad_poly(im, fuller, dark, mix(dark, mid, 0.4), hi, (0.5, -0.8), outline_w=5)
        gx, gy = tf_pts([(-0.40, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.088, 0.068, ang, ngoc, edge)
        return

    if cap == 2:
        # Địa: cự kiếm khuyết bậc & răng cưa + chắn chữ V ôm lên thân + rãnh phù phát sáng
        guard = tf_pts([(-0.48, -0.34), (-0.20, -0.30), (-0.28, -0.16), (-0.34, 0), (-0.28, 0.16), (-0.20, 0.30), (-0.48, 0.34), (-0.46, 0)], ang)
        fill_grad_poly(im, guard, dark, mid, edge, (0.4, -0.9), outline_w=7)
        bw = 0.23
        top_b = tf_pts([(-0.34, 0), (-0.34, -bw * 0.8), (-0.12, -bw * 1.05), (0.08, -bw * 0.98), (0.15, -bw * 0.72), (0.28, -bw * 0.96), (0.62, -bw * 0.84), (0.89, 0)], ang)
        bot_b = tf_pts([(-0.34, 0), (0.89, 0), (0.62, bw * 0.84), (0.28, bw * 0.96), (0.15, bw * 0.72), (0.08, bw * 0.98), (-0.12, bw * 1.05), (-0.34, bw * 0.8)], ang)
        fill_grad_poly(im, top_b, mid, hi, edge, (0.15, -0.98), vein=0.22, outline_w=7)
        fill_grad_poly(im, bot_b, dark, mid, hi, (-0.15, 0.98), vein=0.22, outline_w=7)
        draw_blade_runes(glow, ang, -0.22, 0.62, pal, count=5, amp=0.05)
        gx, gy = tf_pts([(-0.39, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.086, 0.068, ang, ngoc, edge)
        return

    if cap == 3:
        # Thiên: đầu rồng ngậm gốc lưỡi, bản lưỡi cực đại mũi nhọn sắc có khe sáng xuyên qua thân kiếm
        bw = 0.25
        top_b = tf_pts([(-0.30, -0.02), (-0.28, -bw * 0.88), (0.06, -bw * 1.06), (0.34, -bw * 0.90), (0.56, -bw * 0.72), (0.92, 0), (0.58, -0.04), (-0.16, -0.04)], ang)
        bot_b = tf_pts([(-0.30, 0.02), (-0.16, 0.04), (0.58, 0.04), (0.92, 0), (0.56, bw * 0.72), (0.34, bw * 0.90), (0.06, bw * 1.06), (-0.28, bw * 0.88)], ang)
        fill_grad_poly(im, top_b, mid, hi, edge, (0.15, -0.98), vein=0.22, outline_w=7)
        fill_grad_poly(im, bot_b, dark, mid, hi, (-0.15, 0.98), vein=0.22, outline_w=7)
        # Khe sáng trung tâm
        draw_glow_line(glow, tf_pts([(-0.18, 0), (0.76, 0)], ang), quang, w_core=12, w_halo=28, alpha=235)
        draw_blade_runes(glow, ang, -0.10, 0.60, pal, count=4, amp=0.065)
        # Đầu rồng chạm nổi ngậm gốc kiếm
        dx, dy = tf_pts([(-0.36, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.45)
        return

    # Linh (cap == 4): Thần kiếm tách mảnh! Hai cánh lưỡi tách rộng rõ ràng hai bên, giữa có khe tối nổi bật lõi kiếm tinh thể trắng rực
    bw = 0.27
    wing_top = tf_pts([(-0.32, -0.095), (-0.26, -bw), (0.14, -bw * 1.08), (0.56, -bw * 0.82), (0.90, -0.075), (0.50, -0.115), (-0.18, -0.105)], ang)
    wing_bot = tf_pts([(-0.32, 0.095), (-0.18, 0.105), (0.50, 0.115), (0.90, 0.075), (0.56, bw * 0.82), (0.14, bw * 1.08), (-0.26, bw)], ang)
    fill_grad_poly(im, wing_top, mid, hi, edge, (0.15, -0.98), vein=0.22, outline_w=7)
    fill_grad_poly(im, wing_bot, dark, mid, hi, (-0.15, 0.98), vein=0.22, outline_w=7)
    # Lõi kiếm tinh thể rực sáng nổi bật giữa khe tách
    core = tf_pts([(-0.20, 0), (0.12, -0.058), (0.82, 0), (0.12, 0.058)], ang)
    fill_grad_poly(im, core, mix(dark, (16, 12, 30), 0.35), (255, 255, 240), (255, 255, 255), (0.3, -0.9), vein=0.04, outline_w=6)
    draw_glow_line(glow, tf_pts([(-0.22, 0), (0.86, 0)], ang), (255, 250, 215), w_core=8, w_halo=26, alpha=245)
    # Chắn tay quang luân chữ X có ngọc thần
    guard = tf_pts([(-0.52, -0.34), (-0.30, -0.26), (-0.26, 0), (-0.30, 0.26), (-0.52, 0.34), (-0.42, 0)], ang)
    fill_grad_poly(im, guard, dark, mix(mid, ngoc, 0.45), edge, (0.3, -0.9), outline_w=7)
    gx, gy = tf_pts([(-0.38, 0)], ang)[0]
    draw_gem(im, glow, gx, gy, 0.10, 0.08, ang, ngoc, edge)


def ve_phu(im, glow, pal, cap):
    """Phủ: 5 cấp biến hóa: rìu chiến vuông 1 lưỡi -> nguyệt phủ cong sâu + mũi nhọn -> song diện phủ khuyết -> chiến phủ sừng rồng -> khai thiên thần phủ rỗng tâm"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4
    draw_handle(im, ang, -0.90, 0.72, 0.056, pal, cap)

    if cap == 0:
        # Hoàng: rìu chiến 1 lưỡi bản vuông cong mộc mạc, gáy búa phẳng
        outer = bezier([(0.24, 0.18), (0.48, 0.48), (0.70, 0.46), (0.76, 0.14)], 18)
        axe = tf_pts([(0.30, 0.05), (0.24, 0.18)] + outer + [(0.62, 0.05)], ang)
        fill_grad_poly(im, axe, dark, mid, hi, (0.2, 0.95), vein=0.22, outline_w=7)
        # Gờ bén ngoài
        es = bezier([(0.30, 0.20), (0.50, 0.41), (0.66, 0.39), (0.72, 0.16)], 16)
        fill_grad_poly(im, tf_pts(outer + list(reversed(es)), ang), hi, edge, (255, 255, 255), (0.2, 0.95), outline_w=4)
        # Gáy búa vuông phía sau
        hammer = tf_pts([(0.36, -0.05), (0.34, -0.22), (0.58, -0.22), (0.56, -0.05)], ang)
        fill_grad_poly(im, hammer, dark, mid, hi, (0.2, -0.95), outline_w=7)
        collar = tf_pts([(0.30, -0.09), (0.62, -0.09), (0.62, 0.09), (0.30, 0.09)], ang)
        fill_grad_poly(im, collar, dark, mid, hi, (0.4, -0.9), outline_w=6)
        return

    # Đỉnh mũi giáo cho cấp 1..4
    tip_len = 0.88 + cap * 0.02
    tip = tf_pts([(0.66, -0.075), (tip_len, 0), (0.66, 0.075)], ang)
    fill_grad_poly(im, tip, dark, mid, edge, (0.3, -0.9), outline_w=6)

    if cap == 1:
        # Huyền: nguyệt phủ 1 lưỡi cong rộng sâu + gai nhọn dài đối trọng sau gáy + khuyên ngọc
        outer = bezier([(0.06, 0.26), (0.42, 0.62), (0.78, 0.56), (0.86, 0.14)], 22)
        in_b = bezier([(0.34, 0.06), (0.24, 0.22), (0.06, 0.26)], 10)
        in_t = bezier([(0.86, 0.14), (0.72, 0.14), (0.60, 0.06)], 10)
        fill_grad_poly(im, tf_pts(in_b + outer + in_t, ang), dark, mid, hi, (0.2, 0.95), vein=0.2, outline_w=7)
        es = bezier([(0.14, 0.28), (0.44, 0.54), (0.72, 0.49), (0.80, 0.17)], 18)
        fill_grad_poly(im, tf_pts(outer + list(reversed(es)), ang), hi, edge, (255, 255, 255), (0.2, 0.95), outline_w=4)
        spike = tf_pts([(0.34, -0.06), (0.46, -0.40), (0.60, -0.06)], ang)
        fill_grad_poly(im, spike, dark, mid, edge, (0.2, -0.95), outline_w=7)
    elif cap == 2:
        # Địa: song diện phủ cân đối hai lưỡi bán nguyệt khuyết cổ + phù văn sáng
        for side in (1, -1):
            outer = bezier([(0.14, side * 0.24), (0.44, side * 0.56), (0.74, side * 0.52), (0.80, side * 0.18)], 20)
            in_b = bezier([(0.32, side * 0.07), (0.28, side * 0.20), (0.14, side * 0.24)], 10)
            in_t = bezier([(0.80, side * 0.18), (0.66, side * 0.14), (0.60, side * 0.07)], 10)
            fill_grad_poly(im, tf_pts(in_b + outer + in_t, ang), dark, mid, hi, (0.2, 0.95 * side), vein=0.2, outline_w=7)
            es = bezier([(0.20, side * 0.25), (0.46, side * 0.48), (0.68, side * 0.45), (0.75, side * 0.20)], 16)
            fill_grad_poly(im, tf_pts(outer + list(reversed(es)), ang), hi, edge, (255, 255, 255), (0.2, 0.95 * side), outline_w=4)
            draw_glow_line(glow, tf_pts(es, ang), quang, w_core=6, w_halo=16, alpha=215)
    elif cap == 3:
        # Thiên: chiến phủ sừng rồng — hai lưỡi khổng lồ vuốt ngàm nhọn dài về sau và lên đỉnh + đầu rồng ở cổ
        for side in (1, -1):
            outer = bezier([(0.02, side * 0.34), (0.38, side * 0.64), (0.78, side * 0.58), (0.90, side * 0.22)], 22)
            # Khía ngàm đặc trưng ở đáy lưỡi
            in_b = [(0.34, side * 0.08), (0.22, side * 0.22), (0.28, side * 0.30), (0.02, side * 0.34)]
            in_t = [(0.90, side * 0.22), (0.68, side * 0.20), (0.72, side * 0.12), (0.60, side * 0.08)]
            fill_grad_poly(im, tf_pts(in_b + outer + in_t, ang), dark, mid, hi, (0.2, 0.95 * side), vein=0.22, outline_w=7)
            es = bezier([(0.10, side * 0.34), (0.40, side * 0.56), (0.72, side * 0.50), (0.83, side * 0.24)], 18)
            fill_grad_poly(im, tf_pts(outer + list(reversed(es)), ang), hi, edge, (255, 255, 255), (0.2, 0.95 * side), outline_w=4)
            draw_glow_line(glow, tf_pts(es, ang), quang, w_core=6, w_halo=18, alpha=220)
        dx, dy = tf_pts([(0.44, 0.0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.25)
    else:
        # Linh (cap == 4): Khai Thiên Thần Phủ — 2 vòng lưỡi kép tách hở quanh linh châu lớn phát sáng giữa tâm đầu phủ
        for side in (1, -1):
            outer = bezier([(0.06, side * 0.32), (0.44, side * 0.66), (0.82, side * 0.58), (0.90, side * 0.18)], 24)
            inner = bezier([(0.90, side * 0.18), (0.64, side * 0.30), (0.34, side * 0.30), (0.06, side * 0.32)], 20)
            fill_grad_poly(im, tf_pts(outer + inner, ang), dark, hi, edge, (0.2, 0.95 * side), vein=0.2, outline_w=7)
            draw_glow_line(glow, tf_pts(outer[2:-2], ang), quang, w_core=7, w_halo=20, alpha=235)
            # Thanh nối ngàm tinh xảo
            strut = tf_pts([(0.26, side * 0.08), (0.34, side * 0.32), (0.58, side * 0.32), (0.64, side * 0.08)], ang)
            fill_grad_poly(im, strut, dark, mid, edge, (0.3, 0.9 * side), outline_w=6)

    if cap != 3:
        collar = tf_pts([(0.26, -0.10), (0.62, -0.10), (0.62, 0.10), (0.26, 0.10)], ang)
        fill_grad_poly(im, collar, dark, mix(mid, ngoc, 0.38), edge, (0.5, -0.85), outline_w=6)
        gx, gy = tf_pts([(0.44, 0.0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.095 if cap == 4 else 0.075, 0.082 if cap == 4 else 0.062, ang, ngoc, edge)
    tx, ty = tf_pts([(-0.90, 0)], ang)[0]
    draw_tassel(im, tx, ty, ngoc, edge, 0.80)


def ve_liem(im, glow, pal, cap):
    """Liêm: 5 cấp biến hóa: liêm cán thẳng lưỡi mảnh -> lưỡi sâu có móc gáy + tua -> cán chữ S lưỡi răng cưa -> song nha liêm đầu rồng -> thần liêm lưỡi kép tách sáng + đuôi liêm"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4

    # Cán liêm biến hóa theo cấp (thẳng mộc -> cong nhẹ -> chữ S uyển chuyển)
    if cap <= 1:
        c_top = bezier([(-0.90, -0.045), (-0.10, -0.05), (0.64, -0.05)], 16)
        c_bot = bezier([(0.64, 0.045), (-0.10, 0.045), (-0.90, 0.045)], 16)
    else:
        c_top = bezier([(-0.90, -0.04), (-0.30, -0.14), (0.24, 0.05), (0.66, -0.06)], 20)
        c_bot = bezier([(0.66, 0.04), (0.24, 0.14), (-0.30, -0.04), (-0.90, 0.05)], 20)
    fill_grad_poly(
        im,
        tf_pts(c_top + c_bot, ang),
        mix(wood, (14, 10, 12), 0.52),
        wood,
        mix(wood, (238, 214, 178), 0.35),
        (0.4, -0.9),
        vein=0.16,
        outline_w=6,
        metal=False,
    )

    if cap == 0:
        # Hoàng: lưỡi hái hẹp mộc mạc đơn giản
        spine = bezier([(0.60, -0.05), (0.86, 0.10), (0.64, 0.48), (0.12, 0.58)], 24)
        inner = bezier([(0.12, 0.58), (0.50, 0.38), (0.64, 0.14), (0.50, 0.05)], 24)
        fill_grad_poly(im, tf_pts(spine + inner, ang), dark, mid, hi, (0.7, 0.7), vein=0.22, outline_w=7)
        ImageDraw.Draw(im).line(tf_pts(inner[:-2], ang), fill=rgba(edge, 235), width=5)
    elif cap == 1:
        # Huyền: lưỡi rộng cong sâu hơn + móc ngược gáy + khuyên đồng treo tua
        spine = bezier([(0.56, -0.08), (0.94, 0.12), (0.68, 0.58), (-0.02, 0.66)], 26)
        inner = bezier([(-0.02, 0.66), (0.48, 0.44), (0.68, 0.16), (0.48, 0.06)], 26)
        fill_grad_poly(im, tf_pts(spine + inner, ang), dark, mid, hi, (0.7, 0.7), vein=0.20, outline_w=7)
        ImageDraw.Draw(im).line(tf_pts(inner[:-2], ang), fill=rgba(edge, 245), width=6)
        # Móc ngược gáy
        hook = tf_pts([(0.56, -0.06), (0.74, -0.24), (0.78, -0.02)], ang)
        fill_grad_poly(im, hook, dark, hi, edge, (0.3, -0.9), outline_w=6)
        rx, ry = tf_pts([(0.82, 0.16)], ang)[0]
        ImageDraw.Draw(im).ellipse((rx - 20, ry - 20, rx + 20, ry + 20), outline=rgba(edge, 245), width=7)
        draw_tassel(im, rx, ry + 18, ngoc, edge, 0.70)
    elif cap == 2:
        # Địa: lưỡi hái to bản có khía răng cưa sắc ở mép trong + phù văn sáng chạy dọc sống
        spine = bezier([(0.58, -0.08), (0.96, 0.16), (0.68, 0.62), (-0.06, 0.68)], 26)
        inner_raw = bezier([(-0.06, 0.68), (0.46, 0.44), (0.68, 0.16), (0.48, 0.06)], 14)
        inner_serr = []
        for i, (u, v) in enumerate(inner_raw):
            inner_serr.append((u, v))
            if 2 <= i <= 10 and i % 2 == 0:
                inner_serr.append((u - 0.06, v - 0.05))
        fill_grad_poly(im, tf_pts(spine + inner_serr, ang), dark, mid, hi, (0.7, 0.7), vein=0.22, outline_w=7)
        draw_glow_line(glow, tf_pts(spine[3:-3], ang), quang, w_core=6, w_halo=18, alpha=225)
    elif cap == 3:
        # Thiên: song nha liêm — lưỡi chính cực rộng + lưỡi phụ ngược sau gáy + đầu rồng ngậm khớp
        spine = bezier([(0.58, -0.08), (0.98, 0.14), (0.70, 0.64), (-0.08, 0.70)], 28)
        inner = bezier([(-0.08, 0.70), (0.46, 0.44), (0.68, 0.16), (0.48, 0.06)], 24)
        fill_grad_poly(im, tf_pts(spine + inner, ang), dark, mid, edge, (0.7, 0.7), vein=0.22, outline_w=7)
        # Lưỡi phụ uốn ngược sau gáy tạo dáng song nha độc nhất
        back_s = bezier([(0.56, -0.08), (0.86, -0.28), (0.58, -0.44), (0.42, -0.10)], 18)
        fill_grad_poly(im, tf_pts(back_s, ang), dark, hi, edge, (0.3, -0.9), outline_w=6)
        draw_glow_line(glow, tf_pts(inner[2:-3], ang), quang, w_core=6, w_halo=18, alpha=220)
        dx, dy = tf_pts([(0.58, -0.02)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang + 0.35, pal, scale=1.25)
    else:
        # Linh (cap == 4): Huyền Nguyệt Thần Liêm — lưỡi trăng liềm khổng lồ tách đôi lộ lõi linh quang + lưỡi đuôi nhỏ ở đáy cán
        sp_out = bezier([(0.58, -0.10), (1.00, 0.14), (0.70, 0.66), (-0.10, 0.72)], 28)
        sp_mid = bezier([(-0.10, 0.72), (0.56, 0.50), (0.80, 0.18), (0.54, 0.00)], 24)
        fill_grad_poly(im, tf_pts(sp_out + sp_mid, ang), mid, hi, edge, (0.7, 0.7), vein=0.20, outline_w=7)
        # Lưỡi trong tách khe ánh sáng
        in_out = bezier([(0.46, 0.06), (0.68, 0.22), (0.44, 0.48), (-0.02, 0.64)], 22)
        in_in = bezier([(-0.02, 0.64), (0.38, 0.38), (0.54, 0.18), (0.40, 0.08)], 22)
        fill_grad_poly(im, tf_pts(in_out + in_in, ang), dark, ngoc, edge, (0.6, 0.7), outline_w=5)
        draw_glow_line(glow, tf_pts(sp_mid[2:-2], ang), quang, w_core=8, w_halo=24, alpha=240)
        # Lưỡi đuôi nhọn sắc ở chuôi cán (hình mũi thương cong mảnh)
        tail = tf_pts([(-0.84, -0.045), (-1.04, -0.18), (-0.98, 0.04), (-0.82, 0.06)], ang)
        fill_grad_poly(im, tail, dark, hi, edge, (0.3, -0.9), outline_w=6)

    if cap != 3:
        joint = tf_pts([(0.44, -0.11), (0.72, -0.13), (0.76, 0.06), (0.48, 0.10)], ang)
        fill_grad_poly(im, joint, dark, mix(mid, ngoc, 0.32 * (cap >= 1)), edge, (0.3, -0.9), outline_w=6)
        if cap >= 1:
            gx, gy = tf_pts([(0.59, -0.01)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.078, 0.064, ang, ngoc, edge)


def ve_con(im, glow, pal, cap):
    """Côn: 5 cấp biến hóa: gậy trúc có đốt -> thiết côn đầu chùy lục giác -> bàn long côn khuyên lắc -> song long côn đài sen ngậm ngọc -> như ý thần côn mây lửa linh châu lơ lửng"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4
    bw = 0.060 + cap * 0.004

    if cap == 0:
        # Hoàng: gậy trúc/gỗ có đốt trúc rõ rệt và 2 đai đồng bọc gọn hai đầu
        shaft = tf_pts([(-0.88, -bw), (0.88, -bw), (0.88, bw), (-0.88, bw)], ang)
        fill_grad_poly(im, shaft, mix(wood, dark, 0.25), wood, mix(wood, (240, 215, 175), 0.45), (0.2, -0.98), vein=0.22, outline_w=7, metal=False)
        # Các đốt trúc nổi gờ
        for u in (-0.42, -0.14, 0.14, 0.42):
            node = tf_pts([(u - 0.03, -bw * 1.24), (u + 0.03, -bw * 1.24), (u + 0.03, bw * 1.24), (u - 0.03, bw * 1.24)], ang)
            fill_grad_poly(im, node, dark, mix(wood, mid, 0.45), hi, (0.2, -0.95), outline_w=5)
        for sign in (-1, 1):
            cap_p = tf_pts([(sign * 0.68, -bw * 1.18), (sign * 0.90, -bw * 1.18), (sign * 0.94, 0), (sign * 0.90, bw * 1.18), (sign * 0.68, bw * 1.18)], ang)
            fill_grad_poly(im, cap_p, dark, mid, hi, (0.2, -0.95), outline_w=6)
        return

    # Thân côn cấp 1..4
    shaft = tf_pts([(-0.84, -bw), (0.84, -bw), (0.84, bw), (-0.84, bw)], ang)
    c0 = mix(wood, dark, 0.55 if cap >= 2 else 0.25)
    c1 = mix(wood, mid, 0.65 if cap >= 2 else 0.30)
    c2 = mix(hi, edge, 0.45) if cap >= 2 else hi
    fill_grad_poly(im, shaft, c0, c1, c2, (0.2, -0.98), vein=0.20, outline_w=7)
    # Tay cầm giữa
    grip = tf_pts([(-0.22, -bw * 1.12), (0.22, -bw * 1.12), (0.22, bw * 1.12), (-0.22, bw * 1.12)], ang)
    fill_grad_poly(im, grip, dark, mix(dark, mid, 0.45), hi, (0.3, -0.9), outline_w=6)

    for sign in (-1, 1):
        if cap == 1:
            # Huyền: hai đầu chùy lục giác lớn khảm ngọc
            cw = bw * 2.15
            head = tf_pts([(sign * 0.54, -bw * 1.1), (sign * 0.66, -cw), (sign * 0.86, -cw * 0.85), (sign * 0.96, 0), (sign * 0.86, cw * 0.85), (sign * 0.66, cw), (sign * 0.54, bw * 1.1)], ang)
            fill_grad_poly(im, head, dark, mid, edge, (0.2, -0.95), outline_w=6)
            gx, gy = tf_pts([(sign * 0.74, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.062, 0.062, ang, ngoc, edge)
        elif cap == 2:
            # Địa: bàn long côn — vòng kim cô kép phát sáng + 2 khuyên kim loại lắc treo hai đầu
            cw = bw * 1.85
            head = tf_pts([(sign * 0.56, -bw * 1.15), (sign * 0.62, -cw), (sign * 0.86, -cw), (sign * 0.92, 0), (sign * 0.86, cw), (sign * 0.62, cw), (sign * 0.56, bw * 1.15)], ang)
            fill_grad_poly(im, head, dark, mid, edge, (0.2, -0.95), outline_w=6)
            rx, ry = tf_pts([(sign * 0.76, sign * 0.16)], ang)[0]
            ImageDraw.Draw(im).ellipse((rx - 22, ry - 22, rx + 22, ry + 22), outline=rgba(edge, 245), width=8)
            gx, gy = tf_pts([(sign * 0.74, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.058, 0.058, ang, ngoc, edge)
        elif cap == 3:
            # Thiên: hai đầu nở đài sen / vuốt rồng 3 ngàm ôm viên ngọc phát sáng cực nổi bật
            for side in (-1, 1):
                claw = tf_pts([(sign * 0.52, side * bw), (sign * 0.72, side * bw * 2.9), (sign * 0.96, side * bw * 1.8), (sign * 0.76, side * bw * 1.1)], ang)
                fill_grad_poly(im, claw, dark, mix(mid, ngoc, 0.35), edge, (0.2, -0.95 * side), outline_w=6)
            gx, gy = tf_pts([(sign * 0.84, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.095, 0.095, ang, ngoc, edge)
        else:
            # Linh (cap == 4): Như Ý Thần Côn — 2 đầu nở đài mây lửa tách rời đỡ 2 linh châu bay lơ lửng sáng chói
            for side in (-1, 1):
                petal = tf_pts([(sign * 0.50, side * bw * 1.05), (sign * 0.64, side * bw * 3.1), (sign * 0.86, side * bw * 2.5), (sign * 0.72, side * bw * 1.15)], ang)
                fill_grad_poly(im, petal, dark, hi, edge, (0.2, -0.95 * side), outline_w=6)
            # Linh châu lơ lửng ngay đầu gậy
            gx, gy = tf_pts([(sign * 0.88, 0)], ang)[0]
            draw_gem(im, glow, gx, gy, 0.105, 0.105, ang, ngoc, edge)
            draw_glow_line(glow, tf_pts([(sign * 0.54, 0), (sign * 0.84, 0)], ang), quang, w_core=8, w_halo=22, alpha=235)

    if cap >= 2:
        draw_blade_runes(glow, ang, -0.50, 0.50, pal, count=6, amp=0.058)


def ve_trao(im, glow, pal, cap):
    """Trảo: 5 cấp biến hóa: hộ oản 3 móng dày -> giáp vảy 4 móng mảnh -> 4 móng móc câu hổ trảo -> giáp đầu thú 5 móng xòe + gai khuỷu -> thần trảo 4 vuốt năng lượng + quang luân cổ tay"""
    dark, mid, hi, edge, ngoc, quang, _ = pal
    ang = -math.pi / 4

    # Hộ oản biến hóa theo cấp
    if cap == 0:
        gaunt = tf_pts([(-0.80, -0.17), (-0.28, -0.21), (-0.12, -0.18), (-0.12, 0.18), (-0.28, 0.21), (-0.80, 0.17)], ang)
        fill_grad_poly(im, gaunt, dark, mid, hi, (0.3, -0.95), vein=0.22, outline_w=7, metal=False)
        # Hai đai da/đồng thắt ngang cổ tay có khóa sắc nét để hết đơn điệu
        for u in (-0.64, -0.38):
            strap = tf_pts([(u - 0.05, -0.20), (u + 0.05, -0.20), (u + 0.05, 0.20), (u - 0.05, 0.20)], ang)
            fill_grad_poly(im, strap, mix(pal[6], (16, 10, 8), 0.45), pal[6], hi, (0.3, -0.9), outline_w=5)
        buckle = tf_pts([(-0.56, -0.06), (-0.46, -0.06), (-0.46, 0.06), (-0.56, 0.06)], ang)
        fill_grad_poly(im, buckle, dark, hi, edge, (0.3, -0.9), outline_w=4)
        # 3 móng ngắn dày chắc khỏe
        specs = [(-0.14, 0.62, -0.04), (0.0, 0.78, 0.0), (0.14, 0.62, 0.04)]
        for v0, tip_u, bend in specs:
            outer = bezier([(-0.12, v0 - 0.056), (tip_u * 0.45, v0 - 0.05 + bend * 0.4), (tip_u, v0 + bend + 0.03)], 16)
            inner = bezier([(tip_u, v0 + bend + 0.03), (tip_u * 0.45, v0 + 0.045 + bend * 0.3), (-0.12, v0 + 0.056)], 16)
            fill_grad_poly(im, tf_pts(outer + inner, ang), dark, mid, edge, (0.25, -0.95), outline_w=6)
        return

    gaunt = tf_pts([(-0.84, -0.18), (-0.34, -0.26), (-0.10, -0.22), (-0.08, 0.22), (-0.34, 0.26), (-0.84, 0.18), (-0.90, 0)], ang)
    fill_grad_poly(im, gaunt, dark, mid, hi, (0.3, -0.95), vein=0.20, outline_w=7)
    if cap in (1, 2):
        # Đai cổ tay kim loại nổi khối cho Huyền & Địa cấp
        cuff = tf_pts([(-0.76, -0.21), (-0.64, -0.23), (-0.64, 0.23), (-0.76, 0.21)], ang)
        fill_grad_poly(im, cuff, dark, mix(mid, edge, 0.4), edge, (0.3, -0.95), outline_w=5)
    knuckle = tf_pts([(-0.24, -0.27), (-0.04, -0.26), (-0.04, 0.26), (-0.24, 0.27)], ang)
    fill_grad_poly(im, knuckle, dark, mix(mid, ngoc, 0.35), edge, (0.3, -0.95), outline_w=6)

    if cap == 1:
        # Huyền: 4 móng thẳng mảnh dài sắc bén + 2 hàng vảy giáp
        specs = [(-0.20, 0.70, -0.04), (-0.07, 0.88, -0.01), (0.07, 0.88, 0.02), (0.20, 0.68, 0.05)]
        for v0, tip_u, bend in specs:
            blade = tf_pts([(-0.08, v0 - 0.042), (tip_u * 0.55, v0 - 0.032), (tip_u, v0 + bend), (tip_u * 0.55, v0 + 0.032), (-0.08, v0 + 0.042)], ang)
            fill_grad_poly(im, blade, dark, hi, edge, (0.25, -0.95), outline_w=6)
    elif cap == 2:
        # Địa: 4 móng cong sâu dạng móc câu (hổ trảo) có rãnh sáng
        specs = [(-0.21, 0.72, -0.06), (-0.07, 0.90, 0.02), (0.07, 0.90, 0.08), (0.21, 0.70, 0.14)]
        for v0, tip_u, bend in specs:
            outer = bezier([(-0.08, v0 - 0.05), (tip_u * 0.52, v0 - 0.10 + bend * 0.5), (tip_u, v0 + bend + 0.14)], 18)
            inner = bezier([(tip_u, v0 + bend + 0.14), (tip_u * 0.46, v0 + 0.02 + bend * 0.3), (-0.08, v0 + 0.05)], 18)
            fill_grad_poly(im, tf_pts(outer + inner, ang), dark, hi, edge, (0.25, -0.95), outline_w=6)
            draw_glow_line(glow, tf_pts(outer[2:-1], ang), quang, w_core=5, w_halo=14, alpha=215)
    elif cap == 3:
        # Thiên: 5 móng xòe mạnh (có thêm móng cái lệch bên) + gai khuỷu tay ngược + đầu thú chạm mu bàn tay
        specs = [(-0.22, 0.72, -0.14), (-0.07, 0.92, -0.03), (0.07, 0.92, 0.05), (0.22, 0.72, 0.15)]
        for v0, tip_u, bend in specs:
            outer = bezier([(-0.08, v0 - 0.048), (tip_u * 0.48, v0 - 0.08 + bend * 0.5), (tip_u, v0 + bend + 0.09)], 18)
            inner = bezier([(tip_u, v0 + bend + 0.09), (tip_u * 0.45, v0 + 0.025 + bend * 0.35), (-0.08, v0 + 0.048)], 18)
            fill_grad_poly(im, tf_pts(outer + inner, ang), dark, hi, edge, (0.25, -0.95), outline_w=6)
            draw_glow_line(glow, tf_pts(outer[2:-1], ang), quang, w_core=5, w_halo=14, alpha=215)
        # Móng cái chĩa ngang bên dưới + gai khuỷu tay ngược
        thumb = bezier([(-0.22, 0.24), (0.12, 0.44), (0.44, 0.46)], 14) + bezier([(0.44, 0.46), (0.12, 0.32), (-0.14, 0.20)], 14)
        fill_grad_poly(im, tf_pts(thumb, ang), dark, hi, edge, (0.3, 0.9), outline_w=6)
        elbow = tf_pts([(-0.78, -0.16), (-1.02, -0.34), (-0.64, -0.22)], ang)
        fill_grad_poly(im, elbow, dark, hi, edge, (0.2, -0.95), outline_w=6)
        dx, dy = tf_pts([(-0.46, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.22)
    else:
        # Linh (cap == 4): Thần Trảo — 4 lưỡi vuốt năng lượng cực dài vươn rực sáng + vòng quang luân quấn cổ tay
        specs = [(-0.22, 0.78, -0.09), (-0.08, 0.96, -0.02), (0.08, 0.96, 0.04), (0.22, 0.76, 0.11)]
        for v0, tip_u, bend in specs:
            outer = bezier([(-0.08, v0 - 0.052), (tip_u * 0.46, v0 - 0.08 + bend * 0.4), (tip_u, v0 + bend + 0.07)], 18)
            inner = bezier([(tip_u, v0 + bend + 0.07), (tip_u * 0.46, v0 + 0.02 + bend * 0.3), (-0.08, v0 + 0.052)], 18)
            fill_grad_poly(im, tf_pts(outer + inner, ang), mid, ngoc, (255, 255, 255), (0.25, -0.95), outline_w=5)
            draw_glow_line(glow, tf_pts(outer[1:], ang), quang, w_core=6, w_halo=18, alpha=235)
        # Vòng quang luân ôm quanh cổ tay
        ring = tf_pts([(-0.66, -0.34), (-0.54, -0.36), (-0.54, 0.36), (-0.66, 0.34)], ang)
        fill_grad_poly(im, ring, dark, ngoc, edge, (0.3, -0.9), outline_w=5)
        draw_glow_line(glow, tf_pts([(-0.60, -0.36), (-0.60, 0.36)], ang), quang, w_core=7, w_halo=20, alpha=235)

    if cap != 3:
        gx, gy = tf_pts([(-0.46, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.10, 0.078, ang, ngoc, edge)


def ve_no(im, glow, pal, cap):
    """Nỏ: 5 cấp biến hóa: nỏ gỗ 1 cánh cổ điển -> nỏ thép uốn ngược có bánh xe -> liên châu nỏ cánh kép 2 tầng + 3 mũi tên -> long cốt nỏ cánh sừng rồng -> tinh thần nỏ 4 cánh chữ X phát sáng"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -3 * math.pi / 4

    # Dây cung
    str_u = 0.24 if cap != 4 else 0.30
    str_pts = tf_pts([(str_u, -0.74), (-0.18, 0), (str_u, 0.74)], ang)
    ImageDraw.Draw(im).line(str_pts, fill=rgba(edge, 240), width=8)
    if cap >= 2:
        draw_glow_line(glow, str_pts, quang, w_core=5, w_halo=16, alpha=215)

    # Cánh nỏ biến hóa rõ rệt 5 cấp
    if cap == 0:
        # Hoàng: cánh cung gỗ cong đều mộc mạc
        for side in (-1, 1):
            lo = bezier([(0.44, side * 0.05), (0.48, side * 0.38), (0.24, side * 0.70)], 16)
            li = bezier([(0.24, side * 0.70), (0.36, side * 0.36), (0.30, side * 0.05)], 16)
            fill_grad_poly(im, tf_pts(lo + li, ang), mix(wood, dark, 0.35), wood, hi, (0.4, -0.9 * side), outline_w=7, metal=False)
    elif cap == 1:
        # Huyền: cánh thép uốn ngược (recurve) có 2 bánh xe/khuyên đồng ở đầu cánh
        for side in (-1, 1):
            lo = bezier([(0.44, side * 0.05), (0.58, side * 0.34), (0.24, side * 0.56), (0.36, side * 0.76)], 20)
            li = bezier([(0.36, side * 0.76), (0.18, side * 0.52), (0.42, side * 0.32), (0.28, side * 0.05)], 20)
            fill_grad_poly(im, tf_pts(lo + li, ang), dark, mid, edge, (0.4, -0.9 * side), outline_w=6)
            px, py = tf_pts([(0.32, side * 0.72)], ang)[0]
            ImageDraw.Draw(im).ellipse((px - 18, py - 18, px + 18, py + 18), fill=rgba(hi, 255), outline=VIEN, width=5)
    elif cap == 2:
        # Địa: cánh nỏ kép 2 tầng song song mạnh mẽ
        for tier, (off, span) in enumerate(((0.0, 0.74), (-0.16, 0.54))):
            for side in (-1, 1):
                lo = bezier([(0.46 + off, side * 0.05), (0.52 + off, side * span * 0.58), (0.24 + off, side * span)], 16)
                li = bezier([(0.24 + off, side * span), (0.38 + off, side * span * 0.54), (0.30 + off, side * 0.05)], 16)
                fill_grad_poly(im, tf_pts(lo + li, ang), dark, mid if tier == 0 else ngoc, edge, (0.5, -0.85 * side), outline_w=6)
    elif cap == 3:
        # Thiên: Long Cốt Nỏ — cánh sừng rồng nhọn vươn về trước rồi quặp ngược hầm hố
        for side in (-1, 1):
            lo = bezier([(0.46, side * 0.06), (0.72, side * 0.36), (0.48, side * 0.66), (0.16, side * 0.78)], 22)
            li = bezier([(0.16, side * 0.78), (0.38, side * 0.56), (0.48, side * 0.32), (0.28, side * 0.06)], 22)
            fill_grad_poly(im, tf_pts(lo + li, ang), dark, mix(mid, ngoc, 0.3), edge, (0.5, -0.85 * side), outline_w=6)
            draw_glow_line(glow, tf_pts(lo[2:-2], ang), quang, w_core=5, w_halo=16, alpha=215)
    else:
        # Linh (cap == 4): Tinh Thần Liên Nỏ — 4 cánh tinh thể chữ X phát sáng + dây quang
        for side in (-1, 1):
            # Cánh chính mở rộng
            lo = bezier([(0.48, side * 0.06), (0.64, side * 0.44), (0.28, side * 0.78)], 18)
            li = bezier([(0.28, side * 0.78), (0.44, side * 0.40), (0.32, side * 0.06)], 18)
            fill_grad_poly(im, tf_pts(lo + li, ang), dark, hi, edge, (0.5, -0.85 * side), outline_w=6)
            # Cánh năng lượng phụ chĩa về trước tạo chữ X lộng lẫy
            fo = bezier([(0.42, side * 0.08), (0.72, side * 0.28), (0.78, side * 0.56)], 14)
            fi = bezier([(0.78, side * 0.56), (0.58, side * 0.30), (0.36, side * 0.14)], 14)
            fill_grad_poly(im, tf_pts(fo + fi, ang), mid, ngoc, (255, 255, 255), (0.4, -0.9 * side), outline_w=5)
            draw_glow_line(glow, tf_pts(fo, ang), quang, w_core=6, w_halo=18, alpha=235)

    # Thân nỏ + báng
    stock = tf_pts([(-0.84, -0.06), (-0.54, -0.10), (-0.22, -0.08), (0.62, -0.07), (0.70, 0), (0.62, 0.07), (-0.22, 0.09), (-0.52, 0.15), (-0.86, 0.10)], ang)
    fill_grad_poly(im, stock, mix(wood, dark, 0.45), mix(wood, mid, 0.45), hi, (0.2, -0.98), vein=0.16, outline_w=7, metal=(cap >= 2))
    # Hộp tên liên châu (cao rõ hơn từ Địa cấp)
    mh = 0.18 if cap >= 2 else 0.14
    mag = tf_pts([(-0.18, -mh), (0.26, -mh), (0.26, mh), (-0.18, mh)], ang)
    fill_grad_poly(im, mag, dark, mix(mid, ngoc, 0.28), edge, (0.3, -0.9), outline_w=6)
    # Mũi tên (cấp 2 & 4 hiển thị chùm 3 mũi liên châu!)
    offsets = (-0.085, 0.0, 0.085) if cap in (2, 4) else (0.0,)
    for dv in offsets:
        tip_u = 0.96 if dv == 0.0 else 0.84
        bolt = tf_pts([(0.18, dv - 0.022), (tip_u - 0.18, dv - 0.022), (tip_u - 0.18, dv - 0.062), (tip_u, dv), (tip_u - 0.18, dv + 0.062), (tip_u - 0.18, dv + 0.022), (0.18, dv + 0.022)], ang)
        fill_grad_poly(im, bolt, mid, ngoc if cap >= 2 else hi, edge, (0.2, -0.98), outline_w=4)
    if cap >= 2:
        draw_glow_line(glow, tf_pts([(0.16, 0), (0.92, 0)], ang), quang, w_core=6, w_halo=18, alpha=230)
    if cap == 3:
        dx, dy = tf_pts([(0.38, 0)], ang)[0]
        draw_dragon_head(im, glow, dx, dy, ang, pal, scale=1.18)
    elif cap >= 1:
        gx, gy = tf_pts([(0.04, 0)], ang)[0]
        draw_gem(im, glow, gx, gy, 0.075, 0.060, ang, ngoc, edge)


def ve_phien(im, glow, pal, cap):
    """Phiến: 5 cấp biến hóa: quạt giấy tròn nan tre -> quạt xếp viền lưỡi sắt + tua -> thiết phiến đầu nan nhọn phi tiêu -> vũ phiến lông chim phượng xếp lớp -> lưu ly thần phiến tách khe nhật nguyệt"""
    dark, mid, hi, edge, ngoc, quang, wood = pal
    ang = -math.pi / 4
    px, py = tf_pts([(-0.62, 0.0)], ang)[0]
    span_deg = [100, 114, 118, 124, 130][cap]
    span = math.radians(span_deg)
    r_out = HI * 0.58
    r_in = HI * 0.21
    d = ImageDraw.Draw(im)

    if cap == 3:
        # Thiên: Vũ phiến (quạt lông chim phượng) — 9 chiếc lông vũ uốn mềm xếp tầng rõ rệt!
        n_f = 9
        for i in range(n_f):
            a = ang - span * 0.5 + span * i / (n_f - 1)
            ca, sa = math.cos(a), math.sin(a)
            pa, pb = -sa, ca
            fw = 56 if i in (0, n_f - 1) else 66
            fl = r_out * (0.94 + 0.09 * math.sin(i * math.pi / (n_f - 1)))
            feather = [
                (px + ca * r_in * 0.85, py + sa * r_in * 0.85),
                (px + ca * fl * 0.55 + pa * fw, py + sa * fl * 0.55 + pb * fw),
                (px + ca * fl, py + sa * fl),
                (px + ca * fl * 0.55 - pa * fw, py + sa * fl * 0.55 - pb * fw),
            ]
            c_m = mix(mid, ngoc, 0.45 if i % 2 == 0 else 0.18)
            fill_grad_poly(im, feather, dark, c_m, edge, (0.3, -0.9), vein=0.14, outline_w=6)
            # Sống lông phát sáng
            d.line([(px, py), (px + ca * fl * 0.90, py + sa * fl * 0.90)], fill=rgba(edge, 235), width=6)
            if i % 2 == 1:
                draw_glow_line(glow, [(px + ca * fl * 0.35, py + sa * fl * 0.35), (px + ca * fl * 0.92, py + sa * fl * 0.92)], quang, w_core=5, w_halo=16, alpha=210)
    elif cap == 4:
        # Linh: Lưu Ly Thần Phiến — 7 phiến lưu ly tách khe ánh sáng + vòng nhật nguyệt phát sáng rực
        n_s = 7
        half_step = (span / n_s) * 0.44
        for i in range(n_s):
            ac = ang - span * 0.5 + span * (i + 0.5) / n_s
            a0, a1 = ac - half_step, ac + half_step
            rr = r_out * (0.96 + 0.07 * math.sin((i + 0.5) * math.pi / n_s))
            panel = [
                (px + math.cos(a0) * r_in, py + math.sin(a0) * r_in),
                (px + math.cos(a0) * rr, py + math.sin(a0) * rr),
                (px + math.cos(ac) * (rr + 24), py + math.sin(ac) * (rr + 24)),
                (px + math.cos(a1) * rr, py + math.sin(a1) * rr),
                (px + math.cos(a1) * r_in, py + math.sin(a1) * r_in),
            ]
            fill_grad_poly(im, panel, dark, mix(mid, ngoc, 0.5), edge, (0.4, -0.9), vein=0.14, outline_w=6)
            draw_glow_line(glow, [(px + math.cos(ac) * r_in * 1.3, py + math.sin(ac) * r_in * 1.3), (px + math.cos(ac) * rr, py + math.sin(ac) * rr)], quang, w_core=5, w_halo=16, alpha=220)
        # Vòng cung hào quang ôm mép quạt
        arc_g = [(px + math.cos(ang - span * 0.52 + span * 1.04 * i / 28) * (r_out * 1.03), py + math.sin(ang - span * 0.52 + span * 1.04 * i / 28) * (r_out * 1.03)) for i in range(29)]
        draw_glow_line(glow, arc_g, quang, w_core=7, w_halo=22, alpha=235)
    else:
        # Hoàng / Huyền / Địa: mặt quạt xòe liên tục có chất liệu & viền riêng
        steps = 30
        arc_out, arc_in = [], []
        for i in range(steps + 1):
            a = ang - span * 0.5 + span * i / steps
            arc_out.append((px + math.cos(a) * r_out, py + math.sin(a) * r_out))
            arc_in.append((px + math.cos(a) * r_in, py + math.sin(a) * r_in))
        fill_grad_poly(im, arc_out + list(reversed(arc_in)), dark, mix(mid, ngoc, 0.25 + cap * 0.12), mix(hi, edge, 0.5), (0.45, -0.88), vein=0.16, outline_w=7, metal=(cap >= 2))
        # Dải viền mép ngoài
        arc_rim = [(px + (x - px) * 0.87, py + (y - py) * 0.87) for x, y in arc_out]
        fill_grad_poly(im, arc_out + list(reversed(arc_rim)), mid, hi, edge, (0.3, -0.9), outline_w=5)
        # Nan quạt
        ribs = 7 if cap == 0 else (9 if cap == 1 else 11)
        for i in range(ribs):
            a = ang - span * 0.5 + span * i / (ribs - 1)
            ca, sa = math.cos(a), math.sin(a)
            # Địa cấp: đầu các nan là mũi sắt nhọn thò vượt ra ngoài mép quạt như phi tiêu!
            r_end = r_out * (1.10 if cap == 2 else 0.98)
            x1, y1 = px + ca * r_end, py + sa * r_end
            w = 13 if i in (0, ribs - 1) else 6
            d.line([(px, py), (x1, y1)], fill=VIEN, width=w + 5)
            d.line([(px, py), (x1, y1)], fill=rgba(edge if (i in (0, ribs - 1) or cap == 2) else mix(wood, hi, 0.45), 255), width=w)
            if cap == 2:
                pa, pb = -sa * 12, ca * 12
                tip = [(px + ca * r_out * 0.94 + pa, py + sa * r_out * 0.94 + pb), (x1, y1), (px + ca * r_out * 0.94 - pa, py + sa * r_out * 0.94 - pb)]
                fill_grad_poly(im, tip, dark, hi, edge, (0.3, -0.9), outline_w=4)
        # Họa tiết mặt quạt theo cấp
        if cap == 0:
            # Sóng núi mực đơn giản
            wave = [(px + math.cos(ang - span * 0.42 + span * 0.84 * i / 18) * r_out * (0.58 + 0.08 * math.sin(i * 0.9)), py + math.sin(ang - span * 0.42 + span * 0.84 * i / 18) * r_out * (0.58 + 0.08 * math.sin(i * 0.9))) for i in range(19)]
            d.line(wave, fill=rgba(dark, 185), width=8, joint="curve")
        elif cap == 2:
            arc_mid = [(px + math.cos(ang - span * 0.44 + span * 0.88 * i / 24) * r_out * (0.64 + 0.05 * math.sin(i * 1.1)), py + math.sin(ang - span * 0.44 + span * 0.88 * i / 24) * r_out * (0.64 + 0.05 * math.sin(i * 1.1))) for i in range(25)]
            draw_glow_line(glow, arc_mid, quang, w_core=7, w_halo=18, alpha=225)

    # Đinh trục quạt + đầu thú (Thiên) / ngọc + tua
    d.ellipse((px - 28, py - 28, px + 28, py + 28), fill=rgba(mid, 255), outline=VIEN, width=6)
    if cap == 3:
        draw_dragon_head(im, glow, px + math.cos(ang) * 28, py + math.sin(ang) * 28, ang, pal, scale=1.05)
        draw_tassel(im, px - 6, py + 22, ngoc, edge, 0.82)
    elif cap >= 1:
        draw_gem(im, glow, px, py, 0.062, 0.062, ang, ngoc, edge)
        draw_tassel(im, px - 6, py + 22, ngoc, edge, 0.80)


VE = {
    "song_kiem": ve_song_kiem,
    "trong_kiem": ve_trong_kiem,
    "phu": ve_phu,
    "liem": ve_liem,
    "con": ve_con,
    "trao": ve_trao,
    "no": ve_no,
    "phien": ve_phien,
}


def ve_mot_mon(ma, dang, cap, el, idx):
    """Vẽ 1 món ở cỡ 768x768 rồi thu nhỏ bằng LANCZOS về ô 96x96 (Linh cấp không bị co nhỏ vì hào quang!)"""
    pal = PAL[el]
    bg_glow = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    body = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    fg_glow = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    fg_extra = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))

    ang = -3 * math.pi / 4 if dang == "no" else -math.pi / 4
    VE[dang](body, fg_glow, pal, cap)
    body_bb = body.getbbox() or (0, 0, HI, HI)

    if cap == 4:
        draw_linh_aura_fitted(bg_glow, fg_glow, fg_extra, body_bb, pal, ang, idx)

    out = Image.new("RGBA", (HI, HI), (0, 0, 0, 0))
    if bg_glow.getbbox():
        out.alpha_composite(bg_glow.filter(ImageFilter.GaussianBlur(12)))
    out.alpha_composite(body)
    if fg_glow.getbbox():
        out.alpha_composite(fg_glow.filter(ImageFilter.GaussianBlur(8)))
        out.alpha_composite(fg_glow)
    if fg_extra.getbbox():
        out.alpha_composite(fg_extra)

    # Căn khung theo body_bb (mở rộng đều một lề mềm nhỏ cho glow) để 5 cấp đồng đều uy thế, Linh cấp TO ĐẸP NHẤT!
    bx0, by0, bx1, by1 = body_bb
    margin = 26 if cap == 4 else 18
    cx0, cy0 = max(0, bx0 - margin), max(0, by0 - margin)
    cx1, cy1 = min(HI, bx1 + margin), min(HI, by1 + margin)
    crop = out.crop((cx0, cy0, cx1, cy1))
    pad = 2
    k = (O - pad * 2) / max(crop.width, crop.height)
    nw, nh = max(1, round(crop.width * k)), max(1, round(crop.height * k))
    small = crop.resize((nw, nh), Image.LANCZOS)
    tile = Image.new("RGBA", (O, O), (0, 0, 0, 0))
    tile.paste(small, ((O - nw) // 2, (O - nh) // 2))
    return tile


def thu_atlas(im96):
    """Thu ô 96x96 về cỡ điểm ảnh <=32px có viền tối mảnh 1px giống ve_cap.py"""
    im = im96.crop(im96.getbbox())
    k = (CAO_ATLAS - 2) / max(im.size)
    a = np.asarray(im).astype(np.float32) / 255.0
    a[..., :3] *= a[..., 3:]
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    p = np.dstack([np.asarray(Image.fromarray(a[..., c]).resize((w, h), Image.BOX)) for c in range(4)])
    dac = p[..., 3] > 0.36
    mau = np.where(dac[..., None], p[..., :3] / np.maximum(p[..., 3:], 1e-3), 0.0)
    tb = mau.mean(-1, keepdims=True)
    mau = np.clip(tb + (mau - tb) * 1.18, 0, 1)
    mau = np.clip((mau - 0.5) * 1.14 + 0.5, 0, 1)
    o = np.zeros((h + 2, w + 2, 4), np.float32)
    o[1:-1, 1:-1, :3] = np.round(mau * 24) / 24
    o[1:-1, 1:-1, 3] = dac
    d = o[..., 3] > 0
    ke = np.zeros_like(d)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ke |= np.roll(d, (dy, dx), (0, 1))
    ke &= ~d
    o[ke] = (0.07, 0.05, 0.09, 1.0)
    return Image.fromarray((o * 255).round().astype(np.uint8), "RGBA")


def cap_nhat_vat(tiles):
    """Cập nhật hoặc nối 40 ô 96x96 vào public/assets/hinh/vat.webp và src/data/hinh-net.ts"""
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
    sheet.save(vat_p, quality=85, alpha_quality=90, method=6)
    sz1 = vat_p.stat().st_size
    ds = "\n".join("  " + ", ".join(f"'{x}'" for x in ten[i : i + 8]) + "," for i in range(0, len(ten), 8))
    hinh_net_p.write_text(
        "// Biểu tượng nét cao trong hinh/vat.webp (T65, docs/71): ô 96 điểm, 16 cột, đúng thứ tự dưới đây. Do cong-cu/hinh/dong_vat.py và ve_dang.py ghi ra.\n"
        "// i/... trùng tên khung trong atlas, k/... là hình chiêu, m/... là nút menu.\n"
        f"export const HINH_NET: string[] = [\n{ds}\n];\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"vat.webp: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB), tổng {len(ten)} ô")
    return sz1


def cap_nhat_atlas(pix_tiles):
    """Cập nhật hoặc nối 40 ô pixel vào public/assets/hinh/atlas.webp và atlas.json"""
    ap = GOC / "public/assets/hinh/atlas.webp"
    jp = GOC / "public/assets/hinh/atlas.json"
    fr = json.loads(jp.read_text(encoding="utf-8"))
    cu = Image.open(ap).convert("RGBA")
    sz0 = ap.stat().st_size

    existing_y = [fr["i/" + ma][1] for ma, _ in pix_tiles if ("i/" + ma) in fr]
    if len(existing_y) == len(pix_tiles):
        y_start = min(existing_y) - 1
        new_h = max(cu.height, y_start + 36)
    else:
        y_start = cu.height
        new_h = cu.height + 36

    tam = Image.new("RGBA", (cu.width, new_h), (0, 0, 0, 0))
    tam.paste(cu.crop((0, 0, cu.width, min(cu.height, y_start))), (0, 0))
    x = 1
    y = y_start + 1
    for ma, im in pix_tiles:
        if x + im.width + 2 > tam.width:
            x = 1
            y += 36
            if y + 36 > tam.height:
                mo = Image.new("RGBA", (tam.width, y + 36), (0, 0, 0, 0))
                mo.paste(tam, (0, 0))
                tam = mo
        tam.paste(im, (x, y))
        fr["i/" + ma] = [x, y, im.width, im.height, round(im.width / 2, 1), round(im.height / 2, 1)]
        x += im.width + 2

    luu_webp(tam, str(ap))
    sz1 = ap.stat().st_size
    jp.write_text(json.dumps(fr, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"atlas.webp: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB)")
    return sz1


def cap_nhat_cam_tay(pix_tiles):
    """Nối 40 hình cầm tay vào hàng trên của public/assets/hinh/than/do.png và than.json"""
    than = GOC / "public/assets/hinh/than"
    dp = than / "do.png"
    jp = than / "than.json"
    sz0 = dp.stat().st_size
    j = json.loads(jp.read_text(encoding="utf-8"))
    for ma, _ in pix_tiles:
        j["do"].pop(ma, None)
    cu = Image.open(dp).convert("RGBA")
    x = max(v[0] + v[2] for v in j["do"].values() if v[1] == 0)
    rong = max(v[0] + v[2] for v in j["do"].values())
    tam = Image.new("RGBA", (max(rong, x + 32 * len(pix_tiles)), cu.height), (0, 0, 0, 0))
    tam.paste(cu.crop((0, 0, rong, cu.height)), (0, 0))
    for ma, im in pix_tiles:
        o = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        o.paste(im, ((32 - im.width) // 2, (32 - im.height) // 2))
        tam.paste(o, (x, 0))
        j["do"][ma] = [x, 0, 32, 32]
        x += 32
    a = np.array(tam)
    a[a[..., 3] == 0] = 0
    Image.fromarray(a).save(dp, optimize=True)
    jp.write_text(json.dumps(j, separators=(",", ":"), ensure_ascii=False), encoding="utf-8", newline="")
    sz1 = dp.stat().st_size
    print(f"do.png: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB)")
    return sz1


def xuat_bang_kiem(mon, tiles, pix_tiles):
    """Xuất bảng kiểm 8 hàng x 5 cột gồm ảnh 96px và ô 32px cạnh bên để soi kỹ từng món"""
    ra_dir = GOC / "cong-cu/hinh/ra"
    ra_dir.mkdir(parents=True, exist_ok=True)
    cell_w, cell_h = 164, 134
    sheet = Image.new("RGB", (cell_w * 5 + 16, cell_h * 8 + 16), (24, 20, 32))
    d = ImageDraw.Draw(sheet)
    for i, ((ma, dang, cap, el, _), (_, im96), (_, im32)) in enumerate(zip(mon, tiles, pix_tiles)):
        r, c = i // 5, i % 5
        x0, y0 = 8 + c * cell_w, 8 + r * cell_h
        bg = (40, 34, 50) if (r + c) % 2 == 0 else (54, 46, 64)
        d.rectangle((x0 + 2, y0 + 2, x0 + cell_w - 4, y0 + cell_h - 4), fill=bg, outline=(108, 94, 128))
        sheet.paste(im96, (x0 + 14, y0 + 10), im96)
        # Đặt ô 32px ở góc phải trên để kiểm độ nét cầm tay / biểu tượng nhỏ
        sheet.paste(im32, (x0 + cell_w - 42, y0 + 14), im32)
        d.text((x0 + 8, y0 + 112), f"{dang[:4]} c{cap} {el}", fill=(238, 226, 200))
    p = ra_dir / "dang-40.png"
    sheet.save(p)
    print("bảng kiểm:", p)


def sprites():
    """Trả 40 khung điểm ảnh cho dong-goi-atlas.py"""
    mon = doc_mon()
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
            im96 = ve_mot_mon(ma, dang, cap, el, idx)
        im = thu_atlas(im96)
        ra.append((k, im, None, im.height / 2))
    return ra


def main():
    mon = doc_mon()
    assert len(mon) == 40, f"cần 40 món, thấy {len(mon)}"
    tiles = [(ma, ve_mot_mon(ma, dang, cap, el, idx)) for idx, (ma, dang, cap, el, _) in enumerate(mon)]
    pix_tiles = [(ma, thu_atlas(im)) for ma, im in tiles]
    s1 = cap_nhat_vat(tiles)
    s2 = cap_nhat_atlas(pix_tiles)
    s3 = cap_nhat_cam_tay(pix_tiles)
    xuat_bang_kiem(mon, tiles, pix_tiles)
    # Gốc trước khi thêm 40 món: vat=977920 + atlas=1132544 + do=81920 ~= 2192384 B (2141 KB)
    goc_kb = 955 + 1106 + 80
    tong_kb = (s1 + s2 + s3) / 1024
    print(f"TỔNG 3 FILE: {tong_kb:.1f} KB (tăng so gốc ~{tong_kb - goc_kb:.1f} KB / trần 220 KB)")


if __name__ == "__main__":
    main()
