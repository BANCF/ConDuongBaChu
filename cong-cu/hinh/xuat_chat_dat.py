"""Ghi src/data/chat-dat.ts (T68, docs/74): bảng màu gốc của từng tấm nền để lúc nạp khu biết chỗ nào là cỏ, đường, đá, nước.

Chạy: python -X utf8 cong-cu/hinh/xuat_chat_dat.py. Đọc bảng màu trong các file khu_*.py và tao-nen.py, không vẽ lại nền.
"""

import colorsys
import glob
import importlib
import importlib.util
import os
import re
import sys

G = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, G)
import khu_moi  # noqa: E402


class Dung(Exception):
    pass


BANG = {}


def _init(s, id, ten, vung, w, h, seed, mau, *_, **__):
    BANG[id] = (vung, mau)
    raise Dung


khu_moi.Khu.__init__ = _init
for f in sorted(glob.glob(G + "/khu_*.py")):
    m = importlib.import_module(os.path.basename(f)[:-3])
    if hasattr(m, "Khu"):
        m.Khu.__init__ = _init
    for ham in getattr(m, "KHU", {}).values():
        try:
            ham()
        except Dung:
            pass

# bảy khu và bốn sân vẽ thẳng trong tao-nen.py: bảng màu nằm trong lời gọi r = dict(...)
ma = open(G + "/tao-nen.py", encoding="utf-8").read()
moi = {}
exec("R = " + re.search(r"\nR = (\{.*?\n\})\n", ma, re.S)[1], moi)
for k, v in moi["R"].items():
    BANG[k] = (k, v)
for m in re.finditer(r"\ndef make_(b[tc]_\w+)\(seed=\d+\):(.*?)(?=\ndef |\Z)", ma, re.S):
    r = re.search(r"\n    r = (dict\(.*?\n    \))", m[2], re.S)
    moi2 = {}
    exec("r = " + r[1], moi2)
    BANG[m[1]] = ("tuyet", moi2["r"])


def loai_g(vung, mau):
    """Mặt đất thường của khu: co, tuyet, bang (hang băng, đất tối ánh lam), cat, dat"""
    r, g, b = (int(mau["g"][2][i : i + 2], 16) / 255 for i in (1, 3, 5))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    h *= 360
    if vung == "tuyet":
        return "tuyet" if v > 0.6 else "bang"
    if 75 <= h <= 175 and s > 0.1:
        return "co"
    if 20 <= h <= 60 and v > 0.55 and s > 0.25:
        return "cat"
    return "dat"


so = lambda c: "0x" + c[1:].lower()
ds = lambda c: "[" + ", ".join(so(x) for x in c) + "]"
o = [
    "// Bảng màu gốc của từng tấm nền (T68, docs/74): g mặt đất thường và loại của nó, d đường, s đá lát, w nước. Do cong-cu/hinh/xuat_chat_dat.py ghi ra.",
    "export type LoaiDat = 'co' | 'tuyet' | 'bang' | 'cat' | 'dat';",
    "export interface MauNen {",
    "  loai: LoaiDat;",
    "  g: number[];",
    "  d: number[];",
    "  s: number[];",
    "  w: number[];",
    "}",
    "",
    "export const MAU_NEN: Record<string, MauNen> = {",
]
nen = {os.path.basename(f)[:-5] for f in glob.glob(G + "/../../public/assets/nen/*.webp")}
for k in sorted(BANG):
    vung, mau = BANG[k]
    if k in nen:
        o.append(f"  {k}: {{ loai: '{loai_g(vung, mau)}', g: {ds(mau['g'][:4])}, d: {ds(mau.get('d', [])[:3])}, s: {ds(mau.get('s', [])[:4])}, w: {ds(mau.get('w', [])[:5])} }},")
o += ["};", ""]
open(G + "/../../src/data/chat-dat.ts", "w", encoding="utf-8", newline="\n").write("\n".join(o))
print(len(o) - 13, "tấm nền; thiếu:", sorted(nen - set(BANG)), "; thừa:", sorted(set(BANG) - nen))
