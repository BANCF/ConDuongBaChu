"""Đóng gói hình Jade Pass (MIT) thành public/assets/hinh/atlas.webp và atlas.json.

Chạy: python cong-cu/hinh/dong-goi-atlas.py [--ra <thư mục>]
Cần: Python 3.10+, pip install pillow numpy
Mỗi khung trong atlas.json: [x, y, rộng, cao, neo x, neo y].
Ảnh kiểm nằm ở cong-cu/hinh/ra/ để nhìn lại trước khi nộp.
"""

import argparse
import colorsys
import json
import math
import os

import numpy as np
from PIL import Image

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
    fighter,
    held,
    hx,
    over,
    pad,
    rot,
    s2x,
    under,
)
import rong
from luu_anh import luu_webp
import ve_do
import ve_trum
import ve_vuot
import ve_yeu
import ve_mo_rong
import ve_buoc_hai
import ve_cap
import ve_dang
import ve_dang_b
import ve_hao
import ve_hiem_dia
import ve_huyen
import ve_tran
import ve_le
import ve_phu_chau
import ve_phuc
import ve_quai_troi
import ve_thap
import ve_vat

_ap = argparse.ArgumentParser(description="Đóng gói atlas từ Jade Pass")
_ap.add_argument("--ra", default=None, help="Thư mục xuất atlas.webp và atlas.json")
_args = _ap.parse_args()

O = (os.path.abspath(_args.ra) + os.sep) if _args.ra else (G + "/../../public/assets/hinh/")
os.makedirs(O, exist_ok=True)
os.makedirs(KIEM, exist_ok=True)
F = {}  # tên -> (ảnh, ax, ay)


def add(n, im, ax=None, ay=None):
    F[n] = (im, im.width / 2 if ax is None else ax, im.height if ay is None else ay)


def sage():
    s = fighter("sage")
    st = L("arms/staff.png")
    P = {
        0: [(23, 38, -90)] * 3 + [(21, 34, -96), (43, 33, -62), (43, 42, -20)],
        1: [(37, 39, -90), (37, 39, -88), (36, 39, -92), (41, 34, -98), (44, 33, -58), (43, 42, -20)],
        2: [(42, 42, -90)] * 3 + [(43, 31, -90), (44, 32, -62), (43, 43, -20)],
    }
    m = [0, 0, 1, 0, 2, 3, 3, 4, 4, 5]
    for r in range(3):
        for k in range(10):
            x, y, g = P[r][m[k]]
            a = np.array(s[r][k]).astype(int)
            X, Y = DX + x, DY + y
            y0, y1, x0, x1 = Y - 9, Y + (8 if m[k] == 5 else -1), X - 4, X + 6
            b = a[y0:y1, x0:x1]
            M = (b[..., 0] > 195) & (b[..., 2] < 120) & (b[..., 3] > 0) & (b[..., 1] > 95)
            b[M] = 0
            im = Image.fromarray(a.astype("uint8"))
            i, px, py = held(st, (15, 17), g, x, y + 1, 1)
            s[r][k] = under(im, i, px, py) if r == 2 and k < 5 else over(im, i, px, py)
        for k in (10, 11):
            i, px, py = held(st, (15, 17), -90, [50, 18, 50][r], 40, 1)
            s[r][k] = under(s[r][k], i, px, py)
    return s


sw, dao, spr_, bow, stf = L("sword.png"), L("dao.png"), L("spear.png"), L("arms/bow.png"), L("arms/staff.png")
# Nhân vật người chơi không nằm trong atlas: xem xuat_than.py và src/render/ngoai-hinh.ts (T13)

# ---- quái, boss
def strip(n, p, w, h, ax, ay):
    for i, c in enumerate(cells(L(p), w, h)[0]):
        add(f"{n}/{i}", c, ax, ay)


for n, p in dict(
    tree="wild/bard5",
    wolf="wild/bard3",
    scorp="wild/bard4",
    mantis="wild/wildB5",
    mirror="wild/wildA5",
    golem="wild/wildA4",
    ogre="wild/wildA3",
    octo="wild/wildB0",
    boar="wild/wildB1",
    tuyet_vien="wild/wildB2",
    u_hon="wild/wildA2",
    ngo_cong="wild/wildB4",
).items():
    strip("m/" + n, p + ".png", 64, 64, 32, 60)
for n in ("fox", "demon", "jiangshi"):
    strip("m/" + n, n + "_motion.png", 48, 48, 24, 44)
strip("m/thach_su", "lion_motion.png", 48, 48, 24, 44)
# Hiểm Địa Tứ Lục (T35 bước 3): nhện, ong, nấm độc; cốt binh, phi yêu, xà yêu, hổ vệ và ảnh khách (T49) lấy hàng nhìn nghiêng của cast/
for n, p in dict(nhen="wild/wildA0", nam_doc="wild/wildA1", ong="wild/wildB3").items():
    strip("m/" + n, p + ".png", 64, 64, 32, 60)
for n, p in dict(cot_binh="bone", phi_yeu="bat", xa_yeu="viper", ho_ve="tiger", anh_khach="shade").items():
    hang = cells(L(f"cast/{p}.png"), 64, 64)[1]
    for i, j in enumerate((0, 1, 3, 4, 5)):  # đứng, bước, lấy đà, ra đòn, trúng đòn
        add(f"m/{n}/{i}", hang[j], 32, 60)
    nam = hang[5].rotate(-78, Image.NEAREST, expand=True)
    add(f"m/{n}/5", nam, nam.width // 2, nam.getbbox()[3] - 2)
for i, n in enumerate(["long", "tuoc", "ho", "quy", "atula"]):
    strip("b/" + n, f"wild/lords{i}.png", 112, 112, 56, 106)


def scale_pixel(im, sx, sy=None):
    if sy is None:
        sy = sx
    b = s2x(s2x(im))
    w = max(1, round(im.width * sx))
    h = max(1, round(im.height * sy))
    return b.resize((w, h), Image.NEAREST)


# Sương Nha Lang Vương: đổi màu lông sang băng lam sẫm / bạc ánh tím cho nổi bật so với sói thường, phóng 1,5 lần bằng s2x
def recolor_wolf_king(im):
    a = np.array(im).astype(float) / 255
    rgb = a[..., :3]
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    d = mx - mn + 1e-9
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, d / (mx + 1e-9), 0)
    h = np.where(d < 1e-6, 0, h)
    out = rgb.copy()
    alpha = a[..., 3] > 0
    for y, x in zip(*np.nonzero(alpha)):
        if s[y, x] < 0.20 and mx[y, x] > 0.25:
            # Lông xám/trắng -> ánh bạc băng lam sắc lạnh
            out[y, x] = colorsys.hsv_to_rgb(208 / 360, min(1, s[y, x] * 1.4 + 0.16), min(1, mx[y, x] * 1.06))
        elif 10 <= h[y, x] <= 65 and s[y, x] >= 0.20:
            # Lông nâu/vàng -> tím băng đậm uy nghi
            out[y, x] = colorsys.hsv_to_rgb(236 / 360, min(1, s[y, x] * 1.15), min(1, mx[y, x] * 0.92))
        elif 160 <= h[y, x] <= 260 and s[y, x] >= 0.18:
            # Bờm lam -> sáng rực lam băng
            out[y, x] = colorsys.hsv_to_rgb(194 / 360, min(1, s[y, x] * 1.25), min(1, mx[y, x] * 1.12))
    a[..., :3] = out
    return Image.fromarray((a * 255 + 0.5).astype("uint8"))


for i, c in enumerate(cells(L("wild/bard3.png"), 64, 64)[0]):
    im_wk = scale_pixel(recolor_wolf_king(c), 1.5)
    add(f"m/soi_dau_dan/{i}", im_wk, 48, 90)

# Hàn Uyên Bạch Hổ thế giới: phóng 1,5 lần bằng s2x, giữ nguyên b/ho cho chế độ fight
for i, c in enumerate(cells(L("wild/lords2.png"), 112, 112)[0]):
    im_bh = scale_pixel(c, 1.5)
    add(f"b/bach_ho/{i}", im_bh, 84, 159)

# Ba linh thú còn lại của thế giới (T24, docs/40): cùng cách phóng, giữ nguyên bản nhỏ cho chế độ luyện công
for ten, tep in (("thuong_long", "lords0"), ("chu_tuoc", "lords1"), ("huyen_vu", "lords3")):
    for i, c in enumerate(cells(L(f"wild/{tep}.png"), 112, 112)[0]):
        add(f"b/{ten}/{i}", scale_pixel(c, 1.6), 90, 170)
# ---- phép 8 hệ
EL = {
    "kim": ("#f4d873", "#a8842c"),
    "moc": ("#7fd36a", "#3a7a35"),
    "thuy": ("#58aeea", "#24619a"),
    "hoa": ("#ff8142", "#b53a1c"),
    "tho": ("#cfa468", "#7c5a2e"),
    "bang": ("#b2eef6", "#4d9db2"),
    "phong": ("#c4f2cc", "#5aa57c"),
    "loi": ("#cfa8ff", "#6b48b4"),
}


def ramp(im, c, d, g=1.0):
    a = np.array(im).astype(float)
    l = (a[..., :3] @ [0.35, 0.5, 0.15]) / 255
    M = a[..., 3] > 0
    lo, hi = np.percentile(l[M], 2), np.percentile(l[M], 99)
    t = np.clip((l - lo) / (hi - lo + 1e-9), 0, 1) ** g
    st = np.array(
        [hx(d) * 0.55, hx(d), (hx(d) + hx(c)) / 2, hx(c), hx(c) * 0.45 + 255 * 0.55, [255, 255, 250]]
    )
    i = np.clip((t * 6).astype(int), 0, 5)
    a[..., :3] = st[i]
    return Image.fromarray(a.astype("uint8"))


for e, (c, d) in EL.items():
    for n, p, ay, g, own in (
        ("sl", "slash", 40, 0.85, ""),
        ("bu", "fireball", 40, 0.8, "hoa"),
        ("sp", "ice", 72, 0.85, "bang"),
        ("bo", "bolt", 74, 0.8, "loi"),
    ):
        s = L(p + ".png")
        s = s if own == e else ramp(s, c, d, g)
        for i, q in enumerate(cells(s, 80, 80)[0]):
            add(f"{n}/{e}/{i}", q, 40, ay)

    # mũi tên, tia đâm
    def px(w, h, rows, pal):
        im = Image.new("RGBA", (w, h))
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch in pal:
                    im.putpixel((x, y), tuple(int(v) for v in pal[ch]) + (255,))
        return im

    pal = {"c": hx(c), "d": hx(d), "w": (255, 255, 250), "b": hx("#6e4a2c"), "k": (26, 24, 40)}
    add(
        f"ar/{e}",
        px(
            26,
            7,
            [
                ".....kk.............kk....",
                "..d..kwk............kwkk..",
                ".dccdkwwkkkkkkkkkkkkkcwwk.",
                "dcccccbbbbbbbbbbbbbbbcwwwk",
                ".dccdkwwkkkkkkkkkkkkkcwwk.",
                "..d..kwk............kwkk..",
                ".....kk.............kk....",
            ],
            pal,
        ),
        20,
        3.5,
    )
    im = Image.new("RGBA", (96, 17))
    A = np.zeros((17, 96, 4), "uint8")
    for x in range(96):
        w = 8 * math.sin(min(1, x / 70) * math.pi / 2) * (1 if x < 70 else (95 - x) / 25)
        for y in range(17):
            q = abs(y - 8)
            if q <= w:
                v = pal["w"] if q < w * 0.35 else hx(c) if q < w * 0.7 else hx(d)
                if x < 34 and (x * 7 + y * 13) % 11 > x / 3.2:
                    continue
                A[y, x] = (*[int(k) for k in v], 255)
    add(f"th/{e}", Image.fromarray(A), 0, 8.5)
for i, q in enumerate(cells(L("circle.png"), 80, 80)[0]):
    a = np.array(q)
    Y, X = np.mgrid[0:80, 0:80]
    e = np.hypot((X - 39.5) / 39, (Y - 39.5) / 27)
    M = (e > 1) | ((e > 0.93) & ((X + Y) % 2 == 0))
    sat = a[..., :3].max(-1).astype(int) - a[..., :3].min(-1)
    a[M & ~((np.abs(X - 39.5) < 14) & (Y < 40) & (e < 1.25) & (a[..., 1] > a[..., 0]))] = 0
    add(f"ci/{i}", Image.fromarray(a), 40, 40)
# ---- cảnh vật
for d in ("flora", "mountain"):
    for f in sorted(os.listdir(J + d)):
        if f.endswith(".png"):
            im = L(d + "/" + f)
            add("p/" + f[:-4], im, im.width / 2, im.height - 4)
for (
    n
) in "arch banner barrel basket bench board camp cart chest dock drum dummy fence hay lantern mill plank rack sign table tent wall well wheel wine".split():
    im = L(f"village/{n}.png")
    add("p/v" + n, im, im.width / 2, im.height - 4)
for n in "bamboo hall temple pavilion library turret home hut inn smith barn tavern teahouse stable".split():
    add("p/t" + n, L(f"town/{n}.png"), 64, 124)
# Biến thể 3 màu mái cho nhà dân home và hut (đợt 2 bổ sung) để các xóm không giống hệt nhau
def hue_region(im, rules, y_max=None):
    a = np.array(im).astype(float) / 255
    rgb = a[..., :3]
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    d = mx - mn + 1e-9
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, d / (mx + 1e-9), 0)
    h = np.where(d < 1e-6, 0, h)
    out = rgb.copy()
    ymask = np.ones(a.shape[:2], bool)
    if y_max is not None:
        ymask[y_max:, :] = False
    for lo, hi, smin, vmin, nh, sm, vm in rules:
        M = ((h >= lo) & (h <= hi)) if lo < hi else ((h >= lo) | (h <= hi))
        M &= (s >= smin) & (mx >= vmin) & (a[..., 3] > 0) & ymask
        for y, x in zip(*np.nonzero(M)):
            out[y, x] = colorsys.hsv_to_rgb(nh / 360, min(1, s[y, x] * sm), min(1, mx[y, x] * vm))
    a[..., :3] = out
    return Image.fromarray((a * 255 + 0.5).astype("uint8"))


_home_im = L("town/home.png")
add("p/thome_nau", hue_region(_home_im, [(155, 230, 0.18, 0.14, 24, 0.88, 0.96)], y_max=96), 64, 124)
add("p/thome_xam", hue_region(_home_im, [(155, 230, 0.18, 0.14, 214, 0.30, 0.92)], y_max=96), 64, 124)
add("p/thome_do", hue_region(_home_im, [(155, 230, 0.18, 0.14, 354, 0.78, 0.85)], y_max=96), 64, 124)

_hut_im = L("town/hut.png")
add("p/thut_tuyet", hue_region(_hut_im, [(16, 62, 0.20, 0.20, 206, 0.24, 0.98)], y_max=84), 64, 124)
add("p/thut_nau", hue_region(_hut_im, [(16, 62, 0.20, 0.20, 20, 0.85, 0.66)], y_max=84), 64, 124)
add("p/thut_xam", hue_region(_hut_im, [(16, 62, 0.20, 0.20, 214, 0.26, 0.74)], y_max=84), 64, 124)

# Đa Bảo Các (T32): tửu lầu lợp ngói vàng kim
add("p/tdabao", hue_region(L("town/tavern.png"), [(155, 250, 0.05, 0.10, 36, 1.12, 1.62)]), 64, 124)

# Cây thông to nhỏ xen kẽ, bụi cây tuyết, cột băng (Bạch Hổ Nhai / Động) và xác khôi lỗi (Động)
_fir_sm = scale_pixel(L("flora/fir.png"), 0.70)
add("p/fir_nho", _fir_sm, _fir_sm.width / 2, _fir_sm.height - 3)
_pine_sm = scale_pixel(L("flora/pine.png"), 0.70)
add("p/pine_nho", _pine_sm, _pine_sm.width / 2, _pine_sm.height - 3)
_fir_big = scale_pixel(L("flora/fir.png"), 1.25)
add("p/fir_to", _fir_big, _fir_big.width / 2, _fir_big.height - 5)

_berry_snow = hue_region(L("flora/berry.png"), [(55, 160, 0.18, 0.22, 198, 0.28, 1.04)], y_max=48)
add("p/bui_tuyet", _berry_snow, _berry_snow.width / 2, _berry_snow.height - 4)

_ice_col = scale_pixel(L("mountain/icicle.png"), 1.25, 1.52)
_ice_col = hue_region(_ice_col, [(100, 185, 0.12, 0.20, 198, 1.15, 1.02)])
add("p/cot_bang", _ice_col, _ice_col.width / 2, _ice_col.height - 6)

_golem_dead = rot(cells(L("wild/wildA4.png"), 64, 64)[0][0], 72, 0.92)
_golem_dead = hue_region(_golem_dead, [(0, 359, 0.05, 0.10, 212, 0.38, 0.68)])
add("p/xac_khoi", _golem_dead, _golem_dead.width / 2, _golem_dead.height - 6)

for n in "awning cell cloth command fish food fort lookout mill stage wall".split():
    im = L(f"town/{n}.png")
    add("p/t" + n, im, im.width / 2, im.height - 4)
for n in ("gate", "tower"):
    add("p/t" + n, L(n + ".png"), 64, 124)
im = L("lamp.png")
add("p/lamp", im, 24, 44)
# ---- dân làng (locals) và thú (spirits) cho các khu thế giới
for i in range(16):
    im = L(f"locals/{i}.png")
    add(f"n/{i}", im, im.width / 2, im.height - 4)
# Thiên Vạn Bảo (T32): áo gấm đỏ đổi sang vàng kim
im = hue_region(L("locals/6.png"), [(340, 14, 0.55, 0.20, 36, 0.95, 1.4)])
add("n/16", im, im.width / 2, im.height - 4)
for i in range(25):
    im = L(f"spirits/{i}.png")
    add(f"s/{i}", im, im.width / 2, im.height - 4)
# ---- icon
for (
    n
) in "arms/bow arms/staff arms/claw arms/rapier relic/bracer relic/boot relic/bagua relic/pagoda relic/bell relic/seal relic/lotuslamp relic/compass relic/mask stock/potion trophies/0 trophies/1 trophies/2 trophies/3 trophies/10 trophies/16 trophies/17 trophies/4 trophies/12 relic/charm relic/pearl relic/horse sword dao spear gourd wind thunder fire water jade scroll stock/crystal spirits/1 spirits/8 arms/monk arms/quiver stock/fang stock/hide stock/feather stock/scale stock/antler stock/shell stock/leaves stock/salt trophies/14 trophies/15".split():
    if os.path.exists(J + n + ".png"):
        add(
            (
                "i/" + n.split("/")[-1]
                if "trophies" not in n and "spirits" not in n
                else "i/" + n.replace("/", "")
            ),
            L(n + ".png"),
            16,
            16,
        )
# phi kiếm nằm ngang
add("fly", rot(sw, 45), None, None)
im = F["fly"][0]
add("fly", im, im.width / 2, im.height / 2)
for n, i, k in (("spr", spr_, 1.25), ("daoh", dao, 1.1), ("stfh", stf, 1.1)):
    im = rot(i, 45, k)
    im = im.crop(im.getbbox())
    add(n, im, im.width / 2, im.height / 2)


# bản lớn cho chiêu cuối, làm mịn nét trước khi phóng
def big(n, src, k):
    im = F[src][0]
    ax, ay = F[src][1:]
    im = pad(im, im.width + 4, im.height + 4, 2, 2)
    for _ in range(k):
        im = s2x(im)
    f = 2**k
    add(n, im, (ax + 2) * f, (ay + 2) * f)


for n, k in (("fly", 2), ("spr", 2), ("daoh", 2)):
    big(n + "B", n, k)
for i in (0, 1, 2):
    big(f"atuB/{i}", f"b/atula/{i}", 1)
big("ciB", "ci/2", 1)
# quầng sáng
G = np.zeros((128, 128, 4), "uint8")
for y in range(128):
    for x in range(128):
        q = max(0, 1 - math.hypot(x - 63.5, y - 63.5) / 64)
        v = int(255 * (int(q**2 * 10) / 10 + (((x + y * 2) % 4) / 4 < (q**2 * 10) % 1) * 0.1))
        G[y, x] = (255, 255, 255, v)
add("glow", Image.fromarray(G), 64, 64)
im = Image.new("RGBA", (4, 4), (255, 255, 255, 255))
add("px", im, 2, 2)
S = np.zeros((20, 52, 4), "uint8")
for y in range(20):
    for x in range(52):
        if ((x - 25.5) / 26) ** 2 + ((y - 9.5) / 10) ** 2 < 1:
            S[y, x] = (12, 16, 30, 255)
add("sh", Image.fromarray(S), 26, 10)
# cảnh vật ba đại lục mới (T24): cổ thụ, cột đá, thuyền, san hô, nhà lợp màu khác
for n, im, ax, ay in ve_vat.sprites(L, hue_region, scale_pixel):
    add(n, im, ax, ay)
    if n == "p/co_thu":  # T35 bước 3: cổ thụ chết khô giữa Vạn Ti Khô Lâm
        add("p/co_thu_kho", ve_hiem_dia.co_kho(im), ax, ay)
# mở rộng T35: nấm khổng lồ, tháp băng, hải đăng, trụ Kim Ô
for n, im, ax, ay in ve_mo_rong.sprites(L):
    add(n, im, ax, ay)
# T35 bước 2: cổng trăng, bỉ ngạn, lưu ly, tượng vua, cột rồng
for n, im, ax, ay in ve_buoc_hai.sprites():
    add(n, im, ax, ay)
# T35 bước 3: tơ nhện, kén, cột mốc, khe trời
for n, im, ax, ay in ve_hiem_dia.sprites():
    add(n, im, ax, ay)
# Thượng Không Phù Châu (T49): quái và vật cảnh tự vẽ
for m in (ve_quai_troi, ve_phu_chau):
    for n, im, ax, ay in m.sprites():
        add(n, im, ax, ay)
# T43: Vấn Tâm Tháp ngoài phố, bia tâm trong tháp
for n, im, ax, ay in ve_thap.sprites() + ve_phuc.sprites():
    add(n, im, ax, ay)
# phúc lợi, lễ, kỳ ngộ (T41): hộp quà, vật của lễ, khối đá trời
for n, im, ax, ay in ve_le.sprites() + ve_hao.sprites():
    add(n, im, ax, ay)
# sáu bí cảnh mới (T28): ba trùm tự vẽ và vật cảnh riêng
for n, im, ax, ay in ve_trum.sprites():
    add(n, im, ax, ay)
# yêu thân (T51, docs/57): hư ảnh linh thú và vài khung thân dựng khối (yeu3d/dong_goi.py ra nguon/yeu/), vệt vuốt, vết nứt, phiến giáp, lông vũ
# thân đủ nhịp của năm yêu hình nằm ở public/assets/hinh/yeu/, không nằm trong atlas
_ng = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nguon", "yeu")
_yeu = Image.open(os.path.join(_ng, "anh.webp")).convert("RGBA")
with open(os.path.join(_ng, "anh.json")) as _f:
    for n, (x, y, w, h, ax, ay) in json.load(_f).items():
        add(n, _yeu.crop((x, y, x + w, y + h)), ax, ay)
for m in (ve_yeu, ve_vuot):
    for n, im, ax, ay in m.sprites():
        add(n, im, ax, ay)
# ---- hư ảnh rồng, khí tức quanh nhân vật (tự vẽ, xem rong.py)
for n, im, ax, ay in rong.sprites(EL):
    add(n, im, ax, ay)
# sách, trúc giản, áo, mũ, đai và vũ khí đổi màu tự vẽ (T31)
for n, im, ax, ay in ve_do.sprites(lambda k: F["i/" + k][0].crop(F["i/" + k][0].getbbox())):
    add(n, im, ax, ay)
# trang bị Huyền cấp (T46)
for n, im, ax, ay in ve_huyen.sprites(L):
    add(n, im, ax, ay)
# trang bị Địa, Thiên, Linh cấp (T56): thu từ tranh nét cao
for n, im, ax, ay in ve_cap.sprites(lambda k: F["i/" + k][0].crop(F["i/" + k][0].getbbox())):
    add(n, im, ax, ay)
# 8 dạng binh khí Đợt A và 8 dạng Đợt B (T87): 80 món tự vẽ ở cỡ gấp 8 rồi thu LANCZOS
for n, im, ax, ay in ve_dang.sprites() + ve_dang_b.sprites():
    add(n, im, ax, ay)
# vũ kỹ trấn phái (T47): thiết kỵ, cánh hoa lớn, nanh
for n, (im, ax, ay) in ve_tran.SPR.items():
    add(n, im, ax, ay)
# ---- xếp atlas
items = []
for n, (im, ax, ay) in F.items():
    bb = im.getbbox() or (0, 0, 1, 1)
    items.append((n, im.crop(bb), bb, ax, ay, im.size))
seen = {}
U = []
W = 2048
for it in items:
    k = (it[1].size, it[1].tobytes())
    if k in seen:
        continue
    seen[k] = None
    U.append(it)
U.sort(key=lambda t: (-t[1].height, -t[1].width))
shelves = []
Y = 0
for it in U:
    w, h = it[1].width + 2, it[1].height + 2
    for s in shelves:
        if s[2] + w <= W and h <= s[1] and h > s[1] * 0.7:
            break
    else:
        s = [Y, h, 0]
        shelves.append(s)
        Y += h
    seen[(it[1].size, it[1].tobytes())] = (s[2] + 1, s[0] + 1)
    s[2] += w
A = Image.new("RGBA", (W, Y))
fr = {}
for n, im, bb, ax, ay, sz in items:
    x, y = seen[(im.size, im.tobytes())]
    A.paste(im, (x, y))
    fr[n] = [x, y, im.width, im.height, round(ax - bb[0], 1), round(ay - bb[1], 1)]
print(A.size, len(fr), len(U))
nang = luu_webp(A, O + "atlas.webp")
a = np.array(A)
n = len(np.unique(a.reshape(-1, 4), axis=0))
print("màu", n, nang)
json.dump(fr, open(O + "atlas.json", "w"), separators=(",", ":"))
print(os.path.getsize(O + "atlas.json"))
# ảnh kiểm
L("arms/bow.png").resize((256, 256), 0).save(KIEM + "bow.png")
# Ảnh kiểm các loại quái mới và Bạch Hổ 1,5x
qm = Image.new("RGB", (180 * 6, 100 * 5 + 180), (42, 56, 74))
rows_m = ["m/tuyet_vien", "m/u_hon", "m/thach_su", "m/ngo_cong", "m/soi_dau_dan"]
for ri, prefix in enumerate(rows_m):
    for ci in range(6):
        im_c = F[f"{prefix}/{ci}"][0]
        qm.paste(im_c, (ci * 180 + (180 - im_c.width) // 2, ri * 100 + (100 - im_c.height)), im_c)
for ci in range(5):
    im_c = F[f"b/bach_ho/{ci}"][0]
    qm.paste(im_c, (ci * 180 + (180 - im_c.width) // 2, 5 * 100 + (180 - im_c.height)), im_c)
qm.save(KIEM + "quai-moi.png")
