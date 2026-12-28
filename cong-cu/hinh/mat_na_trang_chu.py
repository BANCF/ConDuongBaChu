"""Sinh mặt nạ chuyển động cho nền màn đầu trang chủ từ tranh gốc (T113).

Đầu vào:
  - public/assets/hinh/dang-nhap/nen-ngang.webp (1344x756)
  - public/assets/hinh/dang-nhap/nen-doc.webp (756x1344)

Đầu ra (WebP không mất chất lượng, mỗi file dưới 40 KB, cả bộ dưới 100 KB):
  - public/assets/hinh/dang-nhap/dong-ngang.webp
  - public/assets/hinh/dang-nhap/dong-doc.webp

Bố cục mặt nạ: ảnh RGB hai nửa xếp dọc, cỡ mỗi nửa bằng 1/2 tranh gốc.
  Nửa trên (v trong [0, 0.5]):
    - Kênh R: mây trời và biển sương (0 ở vật cố định, 1 ở mây/sương)
    - Kênh G: tóc, dải áo, vạt áo kiếm khách và tán lá tùng (tăng dần từ gốc ra ngọn)
    - Kênh B: rồng (0.55..0.68 thân và vuốt, 0.85..1.0 râu, bờm và chóp đuôi)
  Nửa dưới (v trong [0.5, 1.0]):
    - Kênh R: sét (0.02..0.44 quầng mây hắt sáng, 0.45..1.0 lõi tia sét vàng)
    - Kênh G: cổng sơn môn (ánh vàng lòng cổng và vệt sáng tỏa xuống bậc đá)
    - Kênh B: độ sâu lệch lớp theo chuột (0.06 trời xa tới 1.0 tiền cảnh gần nhất)

Chạy: python cong-cu/hinh/mat_na_trang_chu.py
"""

from io import BytesIO
from pathlib import Path
from typing import Iterable

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / "public" / "assets" / "hinh" / "dang-nhap"
MAX_FILE_BYTES = 40 * 1024
MAX_TOTAL_BYTES = 100 * 1024

Point = tuple[float, float]


def blur_arr(arr: np.ndarray, radius: float) -> np.ndarray:
    """Làm mềm mảng float32 trong [0, 1] bằng GaussianBlur của PIL."""
    if radius <= 0.1:
        return np.clip(arr, 0.0, 1.0).astype(np.float32)
    u8 = np.clip(arr * 255.0, 0.0, 255.0).round().astype(np.uint8)
    im = Image.fromarray(u8, mode="L").filter(ImageFilter.GaussianBlur(radius))
    return np.asarray(im, dtype=np.float32) / 255.0


def dilate_arr(arr: np.ndarray, size: int) -> np.ndarray:
    """Nới rộng mặt nạ một chút bằng MaxFilter (size lẻ >= 3)."""
    if size < 3:
        return arr
    if size % 2 == 0:
        size += 1
    u8 = np.clip(arr * 255.0, 0.0, 255.0).round().astype(np.uint8)
    im = Image.fromarray(u8, mode="L").filter(ImageFilter.MaxFilter(size))
    return np.asarray(im, dtype=np.float32) / 255.0


def poly_mask(
    mw: int,
    mh: int,
    orig_w: int,
    orig_h: int,
    pts: Iterable[Point],
    blur_orig: float = 0.0,
) -> np.ndarray:
    """Vẽ đa giác từ tọa độ tranh gốc sang cỡ mặt nạ và làm mềm mép."""
    sx = mw / orig_w
    sy = mh / orig_h
    scaled = [(x * sx, y * sy) for x, y in pts]
    im = Image.new("L", (mw, mh), 0)
    ImageDraw.Draw(im).polygon(scaled, fill=255)
    if blur_orig > 0.1:
        im = im.filter(ImageFilter.GaussianBlur(blur_orig * (sx + sy) * 0.5))
    return np.asarray(im, dtype=np.float32) / 255.0


def union_polys(
    mw: int,
    mh: int,
    orig_w: int,
    orig_h: int,
    polys: list[list[Point]],
    blur_orig: float = 0.0,
) -> np.ndarray:
    """Gộp nhiều đa giác trên cùng một lớp mặt nạ."""
    sx = mw / orig_w
    sy = mh / orig_h
    im = Image.new("L", (mw, mh), 0)
    draw = ImageDraw.Draw(im)
    for pts in polys:
        draw.polygon([(x * sx, y * sy) for x, y in pts], fill=255)
    if blur_orig > 0.1:
        im = im.filter(ImageFilter.GaussianBlur(blur_orig * (sx + sy) * 0.5))
    return np.asarray(im, dtype=np.float32) / 255.0


def ellipse_mask(
    mw: int,
    mh: int,
    orig_w: int,
    orig_h: int,
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    blur_orig: float = 0.0,
) -> np.ndarray:
    """Tạo mặt nạ hình bầu dục mềm theo tọa độ tranh gốc."""
    sx = mw / orig_w
    sy = mh / orig_h
    box = ((cx - rx) * sx, (cy - ry) * sy, (cx + rx) * sx, (cy + ry) * sy)
    im = Image.new("L", (mw, mh), 0)
    ImageDraw.Draw(im).ellipse(box, fill=255)
    if blur_orig > 0.1:
        im = im.filter(ImageFilter.GaussianBlur(blur_orig * (sx + sy) * 0.5))
    return np.asarray(im, dtype=np.float32) / 255.0


def dir_ramp(
    xx: np.ndarray,
    yy: np.ndarray,
    root: Point,
    tip: Point,
    power: float = 1.35,
) -> np.ndarray:
    """Độ mạnh tăng từ 0 tại gốc đến 1 tại ngọn theo trục root -> tip."""
    dx = tip[0] - root[0]
    dy = tip[1] - root[1]
    denom = max(1e-5, dx * dx + dy * dy)
    t = ((xx - root[0]) * dx + (yy - root[1]) * dy) / denom
    return np.clip(t, 0.0, 1.0).astype(np.float32) ** power


def radial_ramp(
    xx: np.ndarray,
    yy: np.ndarray,
    root: Point,
    max_dist: float,
    power: float = 1.25,
) -> np.ndarray:
    """Độ mạnh tăng từ 0 tại gốc cây ra 1 ở rìa tán lá."""
    dist = np.hypot(xx - root[0], yy - root[1]) / max(1.0, max_dist)
    return np.clip(dist, 0.0, 1.0).astype(np.float32) ** power


def build_lightning_channel(
    rgb: np.ndarray,
    mw: int,
    mh: int,
    orig_w: int,
    orig_h: int,
    bolt_polys: list[list[Point]],
    scale: float,
) -> np.ndarray:
    """Tách lõi tia sét sáng vàng và quầng hắt sáng mây quanh tia sét."""
    region = union_polys(mw, mh, orig_w, orig_h, bolt_polys, blur_orig=10.0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    warm = np.clip((r + g) * 0.5 - b, 0.0, 1.0)

    # Tia sét là nét sáng vàng hoặc lõi trắng nổi bật trên nền mây tối
    warm_bolt = np.clip((luma - 0.50) / 0.28, 0.0, 1.0) * np.clip((warm + 0.08) / 0.20, 0.0, 1.0)
    bright_bolt = np.clip((luma - 0.70) / 0.20, 0.0, 1.0)
    core_raw = region * np.maximum(warm_bolt, bright_bolt)
    core = np.clip(blur_arr(core_raw, 1.2 * scale) * 1.25, 0.0, 1.0)

    # Quầng mây hắt sáng tỏa rộng quanh lõi tia sét, ưu tiên vùng mây tối
    halo_wide = blur_arr(core, 34.0 * scale)
    halo_mid = blur_arr(core, 14.0 * scale)
    dark_cloud = np.clip((0.78 - luma) / 0.45, 0.35, 1.0)
    halo = np.clip((halo_wide * 2.4 + halo_mid * 0.9) * dark_cloud, 0.0, 1.0)

    # 0.00..0.44 cho quầng sáng mây, 0.45..1.00 cho lõi tia sét
    return np.clip(halo * 0.44 + core * 0.56, 0.0, 1.0).astype(np.float32)


def build_landscape_masks(rgb: np.ndarray, orig_w: int, orig_h: int) -> tuple[np.ndarray, np.ndarray]:
    """Tạo hai nửa mặt nạ cho tranh ngang nen-ngang.webp (1344x756)."""
    mh, mw, _ = rgb.shape
    scale = (mw / orig_w + mh / orig_h) * 0.5
    yy, xx = np.mgrid[0:mh, 0:mw].astype(np.float32)
    xx = (xx + 0.5) * (orig_w / mw)
    yy = (yy + 0.5) * (orig_h / mh)

    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    warm = np.clip((r + g) * 0.5 - b, 0.0, 1.0)

    # --- 1. Rồng (kênh B nửa trên) ---
    dragon_body_polys = [
        # Đầu và mõm
        [(796, 108), (828, 72), (885, 58), (906, 98), (878, 144), (826, 162), (796, 136)],
        # Cổ và vòng lưng trên
        [(872, 74), (924, 38), (976, 52), (992, 118), (952, 168), (902, 178), (922, 128), (930, 96), (890, 98)],
        # Thân dưới vươn sang phải tới sau cổng
        [(904, 152), (968, 140), (1035, 118), (1105, 112), (1126, 134), (1084, 172), (1012, 194), (940, 204)],
        # Vuốt trái và vuốt phải
        [(850, 170), (904, 166), (902, 218), (854, 216)],
        [(936, 180), (998, 182), (994, 228), (942, 226)],
        # Đuôi mờ phía trái bên dưới đầu rồng
        [(692, 218), (748, 178), (824, 174), (864, 198), (822, 226), (746, 224), (702, 236)],
    ]
    dragon_detail_polys = [
        # Bờm trên đỉnh đầu và cổ
        [(832, 32), (894, 18), (968, 22), (994, 62), (954, 72), (892, 62), (842, 72)],
        # Râu trước mặt
        [(778, 92), (828, 94), (830, 156), (784, 148)],
        # Mảng vây lưng bên phải và chóp đuôi mờ
        [(1026, 96), (1128, 102), (1126, 142), (1030, 138)],
        [(684, 196), (776, 176), (780, 226), (692, 238)],
    ]
    d_body = union_polys(mw, mh, orig_w, orig_h, dragon_body_polys, blur_orig=6.0)
    d_detail = union_polys(mw, mh, orig_w, orig_h, dragon_detail_polys, blur_orig=6.0)
    # Giữ ưu tiên nét mực rồng để khoảng mây sáng lọt qua cổ không bị kéo theo
    dragon_ink = np.clip((0.76 - luma) / 0.28, 0.28, 1.0)
    dragon = np.clip(np.maximum(d_body * 0.64, d_detail * 0.96) * dragon_ink, 0.0, 1.0)

    # --- 2. Vải, tóc kiếm khách và tán lá hai cây tùng (kênh G nửa trên) ---
    cloth_parts: list[tuple[list[Point], Point, Point, float, float]] = [
        # Tóc bay sang phải
        ([(738, 342), (776, 342), (786, 368), (776, 388), (746, 376)], (738, 356), (782, 362), 0.92, 1.25),
        # Dải áo trên bay cao sang phải
        (
            [(744, 370), (792, 372), (844, 376), (838, 406), (788, 405), (748, 396)],
            (746, 384),
            (840, 388),
            1.00,
            1.35,
        ),
        # Dải áo dưới bay ngang sang phải
        (
            [(748, 406), (794, 410), (836, 424), (824, 450), (782, 444), (750, 426)],
            (750, 416),
            (832, 436),
            0.95,
            1.35,
        ),
        # Vạt áo ngoài phất phía sau phải
        (
            [(744, 422), (782, 434), (802, 466), (784, 480), (754, 476), (744, 454)],
            (744, 432),
            (796, 468),
            0.76,
            1.30,
        ),
    ]
    sway = np.zeros((mh, mw), dtype=np.float32)
    for pts, root, tip, strength, power in cloth_parts:
        m = poly_mask(mw, mh, orig_w, orig_h, pts, blur_orig=3.0)
        sway = np.maximum(sway, m * dir_ramp(xx, yy, root, tip, power) * strength)

    # Cố định tuyệt đối đầu, thân, chân và thanh kiếm của kiếm khách
    fixed_swordsman = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [
                (720, 320),
                (746, 320),
                (748, 362),
                (752, 430),
                (756, 510),
                (712, 510),
                (706, 452),
                (710, 362),
            ],
            [(680, 396), (694, 390), (762, 476), (750, 486)],
        ],
        blur_orig=3.0,
    )
    sway *= 1.0 - fixed_swordsman

    # Tán lá hai cây tùng (giữ thân và gốc đứng yên)
    leaf_ink = np.clip((0.70 - luma) / 0.28, 0.0, 1.0)
    pine_r_canopy = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            (840, 468),
            (838, 438),
            (862, 420),
            (896, 408),
            (948, 422),
            (974, 456),
            (954, 482),
            (906, 478),
            (866, 486),
        ],
        blur_orig=4.0,
    )
    pine_r_trunk = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(848, 516), (852, 476), (886, 460), (904, 468), (876, 488), (882, 524)],
        blur_orig=3.5,
    )
    pine_r = pine_r_canopy * radial_ramp(xx, yy, (866, 496), 112.0, 1.15) * leaf_ink * (1.0 - pine_r_trunk) * 0.85

    pine_l_canopy = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(496, 576), (528, 532), (582, 506), (634, 516), (646, 558), (620, 610), (558, 618), (510, 602)],
        blur_orig=4.0,
    )
    pine_l_trunk = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(622, 538), (666, 520), (668, 590), (626, 580)],
        blur_orig=3.5,
    )
    pine_l = pine_l_canopy * radial_ramp(xx, yy, (646, 558), 146.0, 1.15) * leaf_ink * (1.0 - pine_l_trunk) * 0.88
    sway = np.clip(np.maximum(sway, np.maximum(pine_r, pine_l)), 0.0, 1.0)

    # --- 3. Mây trời và biển sương (kênh R nửa trên) ---
    # Tất cả vật cố định không được bị mây kéo theo
    solid_polys: list[list[Point]] = [
        # Các đỉnh núi quanh cổng và bên phải cổng
        [(1140, 295), (1176, 152), (1214, 102), (1262, 165), (1296, 275), (1250, 325)],
        [(994, 330), (1026, 212), (1050, 184), (1076, 224), (1094, 325)],
        [(916, 376), (954, 272), (976, 252), (1006, 292), (1024, 366)],
        [(832, 350), (866, 282), (882, 270), (912, 305), (924, 360)],
        [(1196, 360), (1250, 250), (1302, 218), (1344, 244), (1344, 462), (1216, 446)],
        # Cổng sơn môn
        [(1068, 312), (1070, 224), (1106, 194), (1178, 194), (1214, 224), (1214, 312)],
        # Đường bậc đá uốn lượn từ cổng xuống và vách đá dưới bậc
        [
            (1082, 295),
            (1162, 295),
            (1124, 342),
            (1078, 366),
            (1148, 396),
            (1196, 444),
            (1174, 514),
            (1108, 578),
            (1058, 636),
            (948, 598),
            (976, 530),
            (1046, 474),
            (1018, 434),
            (958, 404),
            (964, 364),
            (1026, 338),
        ],
        # Kiếm khách cùng dải áo
        [(682, 320), (844, 322), (844, 488), (764, 512), (708, 512), (680, 412)],
        # Hai cây tùng
        [(818, 406), (976, 410), (972, 488), (884, 526), (824, 492)],
        [(494, 506), (666, 510), (666, 616), (506, 622)],
        # Mỏm đá kiếm khách đứng và bậc đá trước
        [
            (638, 486),
            (784, 480),
            (896, 504),
            (1062, 576),
            (1096, 660),
            (996, 738),
            (770, 756),
            (684, 756),
            (640, 622),
            (626, 516),
        ],
        # Đỉnh núi xám bên dưới trái tùng trái
        [(532, 756), (558, 636), (602, 596), (662, 626), (682, 756)],
        # Vách đá tiền cảnh lớn góc dưới phải và cành cây khô
        [
            (862, 756),
            (952, 682),
            (1052, 658),
            (1134, 588),
            (1144, 540),
            (1204, 534),
            (1228, 478),
            (1284, 412),
            (1344, 386),
            (1344, 756),
        ],
    ]
    hard_solid = union_polys(mw, mh, orig_w, orig_h, solid_polys, blur_orig=5.0)
    hard_solid = np.maximum(hard_solid, dilate_arr(dragon, 5))
    solid_pad = blur_arr(dilate_arr(hard_solid, 7), 8.0 * scale)

    cloud = 1.0 - solid_pad
    # Trả lại các khe sương sáng trắng len giữa bậc đá và chân vách đá dưới đáy
    mist_pockets = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(615, 658), (848, 646), (924, 756), (615, 756)],
            [(900, 405), (1052, 416), (1026, 548), (892, 516)],
        ],
        blur_orig=10.0,
    )
    bright_mist = mist_pockets * np.clip((luma - 0.66) / 0.22, 0.0, 1.0)
    cloud = np.clip(np.maximum(cloud, bright_mist) * (1.0 - hard_solid * 0.92), 0.0, 1.0)

    # --- 4. Sét (kênh R nửa dưới) ---
    bolt_polys_ngang: list[list[Point]] = [
        [(652, 34), (806, 46), (812, 158), (722, 166), (656, 114)],
        [(988, 28), (1120, 34), (1126, 156), (1006, 162), (984, 110)],
    ]
    lightning = build_lightning_channel(rgb, mw, mh, orig_w, orig_h, bolt_polys_ngang, scale)

    # --- 5. Cổng sơn môn (kênh G nửa dưới) ---
    gate_core_area = ellipse_mask(mw, mh, orig_w, orig_h, 1142, 266, 36, 34, blur_orig=14.0)
    gate_halo_area = ellipse_mask(mw, mh, orig_w, orig_h, 1142, 262, 82, 58, blur_orig=26.0)
    gate_steps_area = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(1104, 282), (1180, 282), (1152, 348), (1034, 370), (1016, 344), (1084, 314)],
        blur_orig=14.0,
    )
    steps_fade = np.clip(1.0 - np.hypot((xx - 1136) / 145.0, (yy - 278) / 96.0), 0.0, 1.0) ** 1.25
    gold_tone = np.clip((luma - 0.45) / 0.35, 0.0, 1.0) * np.clip((warm + 0.08) / 0.24, 0.25, 1.0)
    gate = np.clip(
        gate_core_area * (0.55 + 0.45 * gold_tone)
        + gate_halo_area * gold_tone * 0.48
        + gate_steps_area * steps_fade * gold_tone * 0.72,
        0.0,
        1.0,
    )

    # --- 6. Độ sâu Parallax (kênh B nửa dưới) ---
    depth = np.full((mh, mw), 0.06, dtype=np.float32)
    # Biển sương dưới vực sâu dần về phía đáy
    mist_depth = np.clip((yy - 260.0) / 500.0, 0.0, 1.0) * 0.42 + 0.14
    depth = np.maximum(depth, mist_depth)
    # Rồng ở lớp trời trung xa
    depth = np.maximum(depth, blur_arr(d_body, 12.0 * scale) * 0.28)
    # Cổng và cụm núi quanh cổng
    mid_far = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(830, 360), (976, 250), (1052, 182), (1214, 102), (1344, 224), (1344, 460), (880, 420)],
        ],
        blur_orig=16.0,
    )
    depth = np.maximum(depth, mid_far * 0.38)
    # Đường bậc đá uốn lượn trung cảnh
    mid_steps = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(940, 340), (1186, 304), (1200, 496), (1062, 650), (924, 594)],
        blur_orig=16.0,
    )
    depth = np.maximum(depth, mid_steps * 0.56)
    # Mỏm đá kiếm khách, kiếm khách, hai cây tùng
    hero_cliff = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(680, 320), (846, 322), (846, 510), (680, 510)],
            [(492, 504), (978, 408), (1100, 646), (998, 756), (528, 756)],
        ],
        blur_orig=14.0,
    )
    depth = np.maximum(depth, hero_cliff * 0.82)
    # Vách đá tiền cảnh sát mép phải dưới
    fg_cliff = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(858, 756), (960, 676), (1066, 646), (1160, 540), (1240, 456), (1344, 382), (1344, 756)],
        blur_orig=10.0,
    )
    depth = np.maximum(depth, fg_cliff * 1.00)
    depth = blur_arr(depth, 5.0 * scale)

    top = np.stack([cloud, sway, dragon], axis=-1)
    bottom = np.stack([lightning, gate, depth], axis=-1)
    return top, bottom


def build_portrait_masks(rgb: np.ndarray, orig_w: int, orig_h: int) -> tuple[np.ndarray, np.ndarray]:
    """Tạo hai nửa mặt nạ cho tranh dọc nen-doc.webp (756x1344)."""
    mh, mw, _ = rgb.shape
    scale = (mw / orig_w + mh / orig_h) * 0.5
    yy, xx = np.mgrid[0:mh, 0:mw].astype(np.float32)
    xx = (xx + 0.5) * (orig_w / mw)
    yy = (yy + 0.5) * (orig_h / mh)

    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    warm = np.clip((r + g) * 0.5 - b, 0.0, 1.0)

    # --- 1. Rồng (kênh B nửa trên) ---
    dragon_body_polys = [
        # Đầu rồng quay sang phải về phía cổng
        [(316, 400), (386, 386), (446, 446), (442, 502), (392, 526), (344, 496), (312, 456)],
        # Cổ và vòm lưng trên bên trái
        [(182, 434), (222, 378), (304, 372), (356, 408), (330, 464), (254, 444), (222, 472)],
        # Thân giữa uốn xuống và vòng sang trái
        [(194, 464), (274, 466), (324, 526), (294, 594), (208, 608), (138, 560), (76, 566), (42, 558), (52, 506), (132, 488)],
        # Vuốt trước bên phải và vuốt sau bên dưới
        [(314, 514), (386, 514), (384, 574), (316, 568)],
        [(230, 578), (298, 574), (294, 638), (232, 634)],
        # Đuôi uốn mờ xuống sương bên dưới
        [(46, 552), (104, 558), (168, 626), (242, 646), (294, 682), (244, 718), (144, 694), (72, 632)],
    ]
    dragon_detail_polys = [
        # Sừng, bờm đầu và bờm lưng
        [(204, 356), (326, 354), (396, 364), (412, 412), (334, 406), (220, 402)],
        # Râu rồng vươn sang trái dưới cổ và phía trước mõm
        [(286, 452), (376, 454), (374, 516), (288, 508)],
        [(412, 440), (460, 444), (456, 504), (414, 500)],
        # Quạt đuôi mờ trong sương
        [(184, 638), (302, 650), (298, 720), (192, 708)],
    ]
    d_body = union_polys(mw, mh, orig_w, orig_h, dragon_body_polys, blur_orig=6.0)
    d_detail = union_polys(mw, mh, orig_w, orig_h, dragon_detail_polys, blur_orig=6.0)
    dragon_ink = np.clip((0.80 - luma) / 0.30, 0.30, 1.0)
    dragon = np.clip(np.maximum(d_body * 0.64, d_detail * 0.96) * dragon_ink, 0.0, 1.0)

    # --- 2. Vải, tóc kiếm khách (bay sang TRÁI) và tán lá cây tùng (kênh G nửa trên) ---
    cloth_parts: list[tuple[list[Point], Point, Point, float, float]] = [
        # Tóc bay sang trái
        ([(286, 856), (254, 862), (220, 880), (230, 916), (266, 902), (286, 886)], (286, 872), (224, 894), 0.92, 1.25),
        # Dải đai áo dài bay sang trái
        (
            [(268, 944), (226, 956), (162, 974), (170, 1006), (222, 992), (266, 972)],
            (268, 958),
            (168, 990),
            1.00,
            1.35,
        ),
        # Vạt áo xòe phía trái
        (
            [(268, 966), (228, 982), (204, 1018), (232, 1040), (268, 1030), (274, 994)],
            (270, 978),
            (212, 1020),
            0.80,
            1.30,
        ),
    ]
    sway = np.zeros((mh, mw), dtype=np.float32)
    for pts, root, tip, strength, power in cloth_parts:
        m = poly_mask(mw, mh, orig_w, orig_h, pts, blur_orig=3.0)
        sway = np.maximum(sway, m * dir_ramp(xx, yy, root, tip, power) * strength)

    # Giữ đầu, thân, chân, thanh kiếm đứng yên tuyệt đối
    fixed_swordsman = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(274, 836), (310, 836), (326, 886), (334, 958), (334, 1078), (256, 1078), (260, 992), (254, 926), (264, 884)],
            [(350, 920), (362, 932), (282, 1018), (270, 1008)],
        ],
        blur_orig=3.0,
    )
    sway *= 1.0 - fixed_swordsman

    # Tán lá các cây tùng hai bên vách đá
    leaf_ink = np.clip((0.66 - luma) / 0.26, 0.0, 1.0)
    pine_l_main = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(98, 804), (138, 788), (186, 804), (186, 854), (144, 856), (104, 850)],
        blur_orig=4.0,
    )
    pine_l_trunk = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(90, 842), (124, 840), (126, 888), (88, 888)],
        blur_orig=3.0,
    )
    pine_1 = pine_l_main * radial_ramp(xx, yy, (104, 852), 86.0, 1.15) * leaf_ink * (1.0 - pine_l_trunk) * 0.88

    pine_l_top = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(0, 672), (52, 678), (96, 718), (88, 756), (28, 752), (0, 726)],
        blur_orig=4.0,
    )
    pine_2 = pine_l_top * radial_ramp(xx, yy, (18, 738), 82.0, 1.15) * leaf_ink * 0.80

    pine_r = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(666, 938), (718, 932), (750, 958), (734, 990), (674, 978)],
        blur_orig=4.0,
    )
    pine_3 = pine_r * radial_ramp(xx, yy, (690, 980), 62.0, 1.15) * leaf_ink * 0.82
    sway = np.clip(np.maximum(sway, np.maximum(pine_1, np.maximum(pine_2, pine_3))), 0.0, 1.0)

    # --- 3. Mây trời và biển sương (kênh R nửa trên) ---
    solid_polys: list[list[Point]] = [
        # Dãy núi mờ xa trên đỉnh trời
        [(0, 210), (74, 146), (176, 178), (272, 178), (374, 224), (566, 176), (710, 134), (756, 168), (756, 250), (0, 250)],
        # Núi phía trên phải và sát cổng
        [(560, 520), (610, 396), (676, 330), (742, 376), (756, 412), (756, 650), (576, 646)],
        [(392, 624), (428, 550), (464, 560), (470, 636)],
        # Cổng sơn môn
        [(448, 628), (448, 496), (500, 444), (562, 428), (624, 446), (676, 496), (676, 628)],
        # Đường bậc đá uốn lượn từ cổng xuống và vách đá bên dưới
        [
            (464, 616),
            (610, 616),
            (552, 718),
            (638, 780),
            (682, 874),
            (660, 1020),
            (560, 1094),
            (412, 1068),
            (374, 972),
            (476, 868),
            (412, 804),
            (366, 738),
            (412, 668),
        ],
        # Vách đá bên trái có cây tùng
        [(0, 668), (94, 704), (168, 796), (192, 874), (162, 954), (0, 962)],
        # Vách đá bên phải dưới cổng
        [(626, 620), (756, 594), (756, 974), (660, 960), (636, 822)],
        # Kiếm khách
        [(162, 836), (362, 836), (362, 1080), (200, 1080), (162, 1006)],
        # Mỏm đá tiền cảnh và vách đá đáy màn hình
        [
            (0, 996),
            (116, 1012),
            (250, 1018),
            (402, 1030),
            (456, 1146),
            (548, 1172),
            (610, 1126),
            (756, 1212),
            (756, 1344),
            (0, 1344),
        ],
    ]
    hard_solid = union_polys(mw, mh, orig_w, orig_h, solid_polys, blur_orig=5.0)
    hard_solid = np.maximum(hard_solid, dilate_arr(dragon, 5))
    solid_pad = blur_arr(dilate_arr(hard_solid, 7), 8.0 * scale)

    cloud = 1.0 - solid_pad
    # Cho sương trắng len ở chân vách đá đáy màn hình vẫn trôi nhẹ
    bottom_mist = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(0, 1168), (756, 1168), (756, 1344), (0, 1344)],
        blur_orig=10.0,
    )
    bright_bottom_mist = bottom_mist * np.clip((luma - 0.62) / 0.24, 0.0, 1.0)
    cloud = np.clip(np.maximum(cloud, bright_bottom_mist * 0.85) * (1.0 - hard_solid * 0.85), 0.0, 1.0)
    # Giảm bớt độ dịch ở phần trời giấy trắng trên cùng để êm mắt
    top_fade = np.clip((yy - 40.0) / 140.0, 0.35, 1.0)
    cloud *= top_fade

    # --- 4. Sét (kênh R nửa dưới) ---
    bolt_polys_doc: list[list[Point]] = [
        [(74, 322), (226, 332), (218, 462), (82, 456)],
        [(240, 426), (294, 428), (292, 492), (240, 488)],
        [(118, 548), (186, 550), (178, 616), (114, 612)],
        [(374, 334), (468, 336), (464, 392), (376, 390)],
    ]
    lightning = build_lightning_channel(rgb, mw, mh, orig_w, orig_h, bolt_polys_doc, scale)

    # --- 5. Cổng sơn môn (kênh G nửa dưới) ---
    gate_core = ellipse_mask(mw, mh, orig_w, orig_h, 556, 574, 42, 54, blur_orig=16.0)
    gate_side_l = ellipse_mask(mw, mh, orig_w, orig_h, 498, 590, 22, 34, blur_orig=10.0)
    gate_side_r = ellipse_mask(mw, mh, orig_w, orig_h, 618, 590, 22, 34, blur_orig=10.0)
    gate_halo = ellipse_mask(mw, mh, orig_w, orig_h, 556, 558, 108, 92, blur_orig=30.0)
    gate_steps = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(496, 612), (610, 612), (558, 728), (416, 738), (434, 668)],
        blur_orig=14.0,
    )
    steps_fade = np.clip(1.0 - np.hypot((xx - 548) / 145.0, (yy - 600) / 145.0), 0.0, 1.0) ** 1.2
    gold_tone = np.clip((luma - 0.48) / 0.34, 0.0, 1.0) * np.clip((warm + 0.08) / 0.24, 0.25, 1.0)
    gate = np.clip(
        np.maximum(gate_core, np.maximum(gate_side_l, gate_side_r) * 0.65) * (0.52 + 0.48 * gold_tone)
        + gate_halo * gold_tone * 0.42
        + gate_steps * steps_fade * gold_tone * 0.72,
        0.0,
        1.0,
    )

    # --- 6. Độ sâu Parallax (kênh B nửa dưới) ---
    depth = np.full((mh, mw), 0.05, dtype=np.float32)
    mist_depth = np.clip((yy - 420.0) / 920.0, 0.0, 1.0) * 0.46 + 0.10
    depth = np.maximum(depth, mist_depth)
    depth = np.maximum(depth, blur_arr(d_body, 14.0 * scale) * 0.28)
    gate_zone = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(400, 420), (680, 330), (756, 380), (756, 650), (410, 646)],
        blur_orig=16.0,
    )
    depth = np.maximum(depth, gate_zone * 0.40)
    steps_zone = poly_mask(
        mw,
        mh,
        orig_w,
        orig_h,
        [(364, 626), (682, 626), (686, 1068), (370, 1068)],
        blur_orig=18.0,
    )
    depth = np.maximum(depth, steps_zone * 0.58)
    side_cliffs = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(0, 668), (192, 796), (180, 962), (0, 970)],
            [(626, 620), (756, 596), (756, 982), (656, 968)],
        ],
        blur_orig=16.0,
    )
    depth = np.maximum(depth, side_cliffs * 0.72)
    fg_zone = union_polys(
        mw,
        mh,
        orig_w,
        orig_h,
        [
            [(162, 834), (362, 834), (362, 1068), (162, 1068)],
            [(0, 992), (408, 1024), (470, 1152), (610, 1122), (756, 1206), (756, 1344), (0, 1344)],
        ],
        blur_orig=12.0,
    )
    depth = np.maximum(depth, fg_zone * 0.96)
    depth = blur_arr(depth, 5.0 * scale)

    top = np.stack([cloud, sway, dragon], axis=-1)
    bottom = np.stack([lightning, gate, depth], axis=-1)
    return top, bottom


def quantize_u8(arr: np.ndarray, levels: int) -> np.ndarray:
    """Lượng tử hóa nhẹ về số mức đều để WebP lossless nén gọn mà vẫn mượt trên GPU."""
    step = levels - 1
    q = np.round(np.clip(arr, 0.0, 1.0) * step) / step
    return np.clip(np.round(q * 255.0), 0, 255).astype(np.uint8)


def encode_lossless_under_limit(top: np.ndarray, bottom: np.ndarray) -> tuple[bytes, tuple[int, int], int]:
    """Đóng gói hai nửa thành WebP không mất chất lượng dưới MAX_FILE_BYTES."""
    stacked = np.concatenate([top, bottom], axis=0)
    h, w, _ = stacked.shape

    # Thử giữ nguyên cỡ 1/2 tranh và giảm số mức từ 64 -> 32 -> 24; nếu vẫn vượt thì hạ cỡ nhẹ
    attempts = [
        (1.0, 64),
        (1.0, 32),
        (1.0, 24),
        (0.8, 32),
        (0.75, 24),
    ]
    for resize_ratio, levels in attempts:
        if resize_ratio < 0.999:
            nw = max(64, round(w * resize_ratio))
            nh_half = max(64, round((h // 2) * resize_ratio))
            im_top = Image.fromarray(quantize_u8(top, levels), mode="RGB").resize((nw, nh_half), Image.BILINEAR)
            im_bot = Image.fromarray(quantize_u8(bottom, levels), mode="RGB").resize((nw, nh_half), Image.BILINEAR)
            im = Image.new("RGB", (nw, nh_half * 2))
            im.paste(im_top, (0, 0))
            im.paste(im_bot, (0, nh_half))
            im = Image.fromarray(quantize_u8(np.asarray(im, dtype=np.float32) / 255.0, levels), mode="RGB")
        else:
            im = Image.fromarray(quantize_u8(stacked, levels), mode="RGB")

        buf = BytesIO()
        im.save(buf, format="WEBP", lossless=True, quality=100, method=6)
        data = buf.getvalue()
        if len(data) < MAX_FILE_BYTES:
            return data, im.size, levels

    raise RuntimeError(f"Không nén được mặt nạ xuống dưới {MAX_FILE_BYTES // 1024} KB")


def generate_one(src_name: str, dst_name: str, builder) -> int:
    src_path = DIR / src_name
    dst_path = DIR / dst_name
    im = Image.open(src_path).convert("RGB")
    orig_w, orig_h = im.size
    mw, mh = orig_w // 2, orig_h // 2
    small = im.resize((mw, mh), Image.LANCZOS)
    rgb = np.asarray(small, dtype=np.float32) / 255.0

    top, bottom = builder(rgb, orig_w, orig_h)
    data, (out_w, out_h), levels = encode_lossless_under_limit(top, bottom)
    dst_path.write_bytes(data)
    print(
        f"Đã tạo {dst_path.relative_to(ROOT)}: {out_w}x{out_h} (mỗi nửa {out_w}x{out_h // 2}), "
        f"{len(data) / 1024:.1f} KB, lossless, {levels} mức"
    )
    return len(data)


def main() -> None:
    size_ngang = generate_one("nen-ngang.webp", "dong-ngang.webp", build_landscape_masks)
    size_doc = generate_one("nen-doc.webp", "dong-doc.webp", build_portrait_masks)
    total = size_ngang + size_doc
    print(f"Tổng dung lượng hai mặt nạ: {total / 1024:.1f} KB")
    if total >= MAX_TOTAL_BYTES:
        raise RuntimeError(f"Tổng hai mặt nạ vượt giới hạn {MAX_TOTAL_BYTES // 1024} KB")


if __name__ == "__main__":
    main()
