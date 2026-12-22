"""Đóng gói hình Jade Pass (MIT) thành public/assets/hinh/atlas.png và atlas.json.

Chạy: python cong-cu/hinh/dong-goi-atlas.py [--ra <thư mục>]
Cần: Python 3.10+, pip install pillow numpy
Mỗi khung trong atlas.json: [x, y, rộng, cao, neo x, neo y].
Ảnh kiểm nằm ở cong-cu/hinh/ra/ để nhìn lại trước khi nộp.
"""

import argparse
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
    hero,
    hue,
    hx,
    over,
    pad,
    rot,
    s2x,
    under,
)
import rong

_ap = argparse.ArgumentParser(description="Đóng gói atlas từ Jade Pass")
_ap.add_argument("--ra", default=None, help="Thư mục xuất atlas.png và atlas.json")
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
CHR = {
    "kiem": hero("kiem", None, None, 1, sw),
    "dao": hero("dao", dao, (6, 26), 1.0, dao),
    "thuong": hero("thuong", spr_, (9, 23), 1.25, spr_),
    "quyen": hero("quyen", None, None),
    "cung": hero("cung", bow, (12, 12), 1.0, bow),
    "truong": hero("truong", stf, (11, 21), 1.1, stf),
}
T, R = (165, 215, 0.2, 0.12), (338, 12, 0.45, 0.2)
RC = {
    k: {
        "tien": [],
        "ma": [(*T, 352, 1.25, 0.8), (*R, 268, 0.8, 1)],
        "yeu": [(*T, 28, 1.15, 1.12), (*R, 150, 0.75, 0.95)],
    }
    for k in CHR
}
for k, s in CHR.items():
    for o, ru in RC[k].items():
        for r in range(3):
            for i, im in enumerate(s[r]):
                if i in (12, 13) and r:
                    continue
                add(f"h/{k}/{o}/{r}/{i}", hue(im, ru) if ru else im, AX, AY)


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
).items():
    strip("m/" + n, p + ".png", 64, 64, 32, 60)
for n in ("fox", "demon", "jiangshi"):
    strip("m/" + n, n + "_motion.png", 48, 48, 24, 44)
for i, n in enumerate(["long", "tuoc", "ho", "quy", "atula"]):
    strip("b/" + n, f"wild/lords{i}.png", 112, 112, 56, 106)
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
) in "arch banner barrel board camp chest drum dummy fence lantern plank rack tent wall well wine".split():
    im = L(f"village/{n}.png")
    add("p/v" + n, im, im.width / 2, im.height - 4)
for n in "bamboo hall temple pavilion library turret".split():
    add("p/t" + n, L(f"town/{n}.png"), 64, 124)
for n in ("gate", "tower"):
    add("p/t" + n, L(n + ".png"), 64, 124)
im = L("lamp.png")
add("p/lamp", im, 24, 44)
# ---- icon
for (
    n
) in "arms/bow arms/staff arms/claw arms/rapier relic/bracer relic/boot relic/bagua relic/pagoda relic/bell relic/seal relic/lotuslamp relic/compass relic/mask stock/potion trophies/0 trophies/1 trophies/2 trophies/3 trophies/10 trophies/16 trophies/17 trophies/4 trophies/12 relic/charm relic/pearl relic/horse sword dao spear gourd wind thunder fire water jade scroll stock/crystal spirits/1 spirits/8 arms/monk arms/quiver".split():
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
# ---- hư ảnh rồng, khí tức quanh nhân vật (tự vẽ, xem rong.py)
for n, im, ax, ay in rong.sprites(EL):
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
A.save(O + "atlas.png", optimize=True)
a = np.array(A)
n = len(np.unique(a.reshape(-1, 4), axis=0))
print("màu", n, os.path.getsize(O + "atlas.png"))
json.dump(fr, open(O + "atlas.json", "w"), separators=(",", ":"))
print(os.path.getsize(O + "atlas.json"))
# ảnh kiểm
o = Image.new("RGB", (CW * 9 * 2, (CH - 20) * 2 * 9), (60, 82, 76))
for i, k in enumerate(["dao", "thuong", "cung"]):
    for r in range(3):
        for j, c in enumerate([0, 2, 5, 6, 7, 8, 9, 10, 11]):
            im = F[f'h/{k}/{"tien ma yeu".split()[r]}/{r}/{c}'][0].resize((CW * 2, CH * 2), 0)
            o.paste(im, (j * CW * 2, (i * 3 + r) * (CH - 20) * 2 - 30), im)
o.save(KIEM + "chk.png")
o = Image.new("RGB", (CW * 9 * 2, (CH - 20) * 2 * 6), (60, 82, 76))
for i, k in enumerate(["quyen", "truong"]):
    for r in range(3):
        for j, c in enumerate([0, 2, 5, 6, 7, 8, 9, 10, 11]):
            im = F[f'h/{k}/{"tien ma yeu".split()[r]}/{r}/{c}'][0].resize((CW * 2, CH * 2), 0)
            o.paste(im, (j * CW * 2, (i * 3 + r) * (CH - 20) * 2 - 30), im)
o.save(KIEM + "chk2.png")
L("arms/bow.png").resize((256, 256), 0).save(KIEM + "bow.png")
