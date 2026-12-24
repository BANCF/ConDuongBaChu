"""Đóng gói hiệu ứng chiêu (PVFX Foundry, CC0) thành public/assets/hinh/vfx.webp và vfx.json.

Chạy: python cong-cu/hinh/dong-goi-vfx.py [--ra <thư mục>]
Cần: Python 3.10+, pip install pillow numpy
Nguồn: cong-cu/hinh/nguon/pvfx/<nhóm>-<tên>/ (sprite-sheet.png và manifest.json, bản strict, lưới).
Mỗi khung được đổi sang ảnh xám theo độ sáng. Lúc chạy, game tô màu linh căn kiểu overlay
(Phaser TintModes.OVERLAY): xám 0,5 ra đúng màu linh căn, tối hơn thì đậm dần, sáng hơn thì ngả trắng,
nên một bản ảnh dùng được cho cả 8 linh căn. Độ sáng được dồn để điểm giữa (trung vị) rơi vào 0,5.
vfx.json: {"f": {"v/<tên>/<i>": [x, y, rộng, cao, neo x, neo y]}, "a": {"<tên>": [số khung, mili giây mỗi khung, lặp, nửa bề rộng lớn nhất]}}
Ảnh kiểm: cong-cu/hinh/ra/vfx-thu.png.
"""

import argparse
import json
import os

import numpy as np
from PIL import Image

from chung import KIEM, G, hx
from luu_anh import luu_webp

_ap = argparse.ArgumentParser(description="Đóng gói hiệu ứng chiêu")
_ap.add_argument("--ra", default=None, help="Thư mục xuất vfx.webp và vfx.json")
_args = _ap.parse_args()

O = (os.path.abspath(_args.ra) + os.sep) if _args.ra else (G + "/../../public/assets/hinh/")
N = G + "/nguon/pvfx/"
os.makedirs(O, exist_ok=True)
os.makedirs(KIEM, exist_ok=True)

# tên trong game -> thư mục nguồn
VFX = {
    # dùng chung
    "phu_van": "arcane-magic-circle",
    "trung": "impacts-hit-spark",
    "bao_kich": "impacts-crit-hit",
    "song_chan": "impacts-shockwave-ring",
    "chop_sang": "telegraphs-super-flash-ring",
    "canh_bao": "telegraphs-aoe-circle-warn",
    "bui": "smoke-dust-puff",
    "khoi": "smoke-soot-burst",
    # nổ theo hệ
    "no_hoa": "fire-fireball-impact",
    "no_bang": "ice-ice-shatter",
    "no_loi": "lightning-static-burst",
    "no_thuy": "water-water-splash",
    "no_phong": "wind-air-burst",
    "no_moc": "nature-sprout-burst",
    "no_tho": "impacts-crater-impact",
    "no_kim": "impacts-clash-sparks",
    # gai, cột
    "gai_bang": "ice-ice-spike",
    "gai_moc": "nature-vine-snare",
    "gai_tho": "nature-earth-spike",
    "cot_loi": "lightning-lightning-strike",
    "cot_hoa": "fire-fire-pillar",
    "cot_thuy": "water-water-geyser",
    # vùng
    "loc": "wind-tornado",
    "xoay_nuoc": "water-whirlpool",
    "lua_dat": "fire-ground-flames",
    "vong_bang": "ice-frost-nova",
    "hoi_moc": "nature-bloom-heal",
    # đòn vũ khí
    "chem_x": "melee-x-slash",
    "chem_xoay": "melee-spin-slash",
    "chem_song": "melee-blade-beam-slash",
    "dam": "melee-spear-thrust",
    "bo_chem": "melee-heavy-cleave",
    "chuong": "melee-palm-strike-burst",
}

F = {}  # tên khung -> (ảnh xám, neo x, neo y)
A = {}  # tên hiệu ứng -> [số khung, ms mỗi khung, lặp]
for name, src in VFX.items():
    m = json.load(open(N + src + "/manifest.json", encoding="utf-8"))
    sheet = np.array(Image.open(N + src + "/sprite-sheet.png").convert("RGBA")).astype(float)
    px, py = m["pivot"]
    crops = []
    for f in m["frames"]:
        s = f["sheet"]
        x0, y0, x1, y1 = f["trim_bounds"]
        if x1 <= x0 or y1 <= y0:
            crops.append((np.zeros((1, 1, 4)), 0.5, 0.5))
            continue
        c = sheet[s["y"] + y0 : s["y"] + y1, s["x"] + x0 : s["x"] + x1]
        crops.append((c, px - x0, py - y0))
    # chuẩn hóa độ sáng trên cả hiệu ứng để các khung cùng một thang
    lum = np.concatenate([(c[..., :3] @ [0.35, 0.5, 0.15])[c[..., 3] > 0] for c, _, _ in crops if c.shape[0] > 1])
    lo, mid, top, hi = (np.percentile(lum, q) for q in (2, 50, 85, 99))
    for i, (c, ax, ay) in enumerate(crops):
        l = c[..., :3] @ [0.35, 0.5, 0.15]
        # dưới trung vị: 0,22 tới 0,5 (đậm tới đúng màu); trung vị tới 85%: 0,5 tới 0,68 (sáng dần
        # mà vẫn rõ màu); 15% sáng nhất mới lên 0,68 tới 0,92 (lõi ngả trắng). Kéo thẳng 0,5 tới 1
        # như bản đầu thì nửa hình thành trắng, nhất là chí mạng và hệ màu nhạt.
        g = np.where(
            l < mid,
            0.22 + 0.28 * np.clip((l - lo) / (mid - lo + 1e-9), 0, 1),
            np.where(
                l < top,
                0.5 + 0.18 * np.clip((l - mid) / (top - mid + 1e-9), 0, 1),
                0.68 + 0.24 * np.clip((l - top) / (hi - top + 1e-9), 0, 1),
            ),
        )
        out = np.zeros(c.shape, "uint8")
        v = (g * 255 + 0.5).astype("uint8")
        out[..., 0] = out[..., 1] = out[..., 2] = v
        out[..., 3] = c[..., 3].astype("uint8")
        F[f"v/{name}/{i}"] = (Image.fromarray(out), ax, ay)
    ms = [f["duration"]["numerator_ms"] / f["duration"]["denominator"] for f in m["frames"]]
    half = max(max(ax, c.shape[1] - ax) for c, ax, _ in crops if c.shape[0] > 1)
    A[name] = [len(m["frames"]), round(sum(ms) / len(ms)), 1 if m["loop_mode"] == "loop" else 0, round(half)]

# ---- xếp: gộp khung trùng, kệ theo chiều cao
seen = {}
U = []
for n, (im, ax, ay) in F.items():
    k = (im.size, im.tobytes())
    if k not in seen:
        seen[k] = None
        U.append(im)
U.sort(key=lambda im: (-im.height, -im.width))


def pack(W):
    shelves, Y, pos = [], 0, {}
    for im in U:
        w, h = im.width + 2, im.height + 2
        for s in shelves:
            if s[2] + w <= W and h <= s[1] and h > s[1] * 0.6:
                break
        else:
            s = [Y, h, 0]
            shelves.append(s)
            Y += h
        pos[(im.size, im.tobytes())] = (s[2] + 1, s[0] + 1)
        s[2] += w
    return Y, pos


W = 1024
Y, pos = pack(W)
if Y > 2048:
    W = 2048
    Y, pos = pack(W)
assert Y <= 2048, f"tấm hiệu ứng cao {Y}, quá 2048"
S = Image.new("RGBA", (W, Y))
fr = {}
for n, (im, ax, ay) in F.items():
    x, y = pos[(im.size, im.tobytes())]
    S.paste(im, (x, y))
    fr[n] = [x, y, im.width, im.height, round(ax, 1), round(ay, 1)]
nang = luu_webp(S, O + "vfx.webp")
json.dump({"f": fr, "a": A}, open(O + "vfx.json", "w"), separators=(",", ":"))
print("vfx", S.size, len(fr), "khung", len(U), "khác nhau", nang, "byte")

# ---- ảnh kiểm: mỗi hiệu ứng 3 khung, tô theo 4 linh căn như game tô (overlay)
# cùng màu VFX_TONE ở src/data/vfx.ts
EL = {"hoa": "#ff6a2a", "bang": "#5ccbe6", "loi": "#9a6cf2", "moc": "#58c040"}


def overlay(g, c):
    c = hx(c) / 255
    return np.where(g < 0.5, 2 * g * c, 1 - 2 * (1 - g) * (1 - c)) * 255


C = 112
names = list(VFX)
P = Image.new("RGB", (C * 3 * len(EL), C * len(names)), (24, 28, 40))
for r, name in enumerate(names):
    n = A[name][0]
    for j, (e, c) in enumerate(EL.items()):
        for k, q in enumerate((0.2, 0.45, 0.7)):
            im, ax, ay = F[f"v/{name}/{min(n - 1, int(n * q))}"]
            a = np.array(im).astype(float)
            g = a[..., :1] / 255
            a[..., :3] = overlay(g, c)
            t = Image.fromarray(a.astype("uint8"))
            k2 = min(1.0, (C - 6) / max(t.width, t.height, 1))
            t = t.resize((max(1, int(t.width * k2)), max(1, int(t.height * k2))), Image.NEAREST)
            P.paste(t, ((j * 3 + k) * C + (C - t.width) // 2, r * C + (C - t.height) // 2), t)
P.save(KIEM + "vfx-thu.png")
