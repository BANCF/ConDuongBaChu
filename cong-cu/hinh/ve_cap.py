"""Hình ô đồ cỡ điểm ảnh của bộ Địa, Thiên, Linh cấp (T56, docs/63): thu từ biểu tượng nét cao trong hinh/vat.webp.

Món nào chưa có tranh thì tạm lấy hình món Huyền cấp cùng ô, đổi màu theo hệ. Chạy dong_vat.py trước, rồi dong-goi-atlas.py.
"""

import colorsys
import re
from pathlib import Path

import numpy as np
from PIL import Image

GOC = Path(__file__).resolve().parents[2]
CAO = 32
#: sắc độ (0..1) của từng hệ
HE = dict(kim=0.13, moc=0.33, thuy=0.58, hoa=0.03, tho=0.09, bang=0.52, phong=0.44, loi=0.76)
#: món Huyền cấp cùng ô để mượn hình
MUON = dict(
    kiem="sword_ha", dao="dao_nhac", thuong="spear_long", quyen="sao_kim", cung="bow_loan", truong="staff_tinh",
    mu="quan_vu", ao="ao_van", giay="giay_van", gang="oan_long", dai="dai_ngoc", ngoc="ngoc_loan", phapBao="kinh",
)  # fmt: skip


def _mon():
    """(mã, ô, hệ) của mọi món trong ba file dữ liệu, đúng thứ tự"""
    for t in ("dia", "thien", "linh"):
        s = (GOC / f"src/data/trang-bi-{t}.ts").read_text(encoding="utf-8").split("export const GEAR_")[1]
        for m in re.finditer(r"\n  (\w+): \{(.*?)\n  \},", s, re.S):
            b = m[2]
            w = re.search(r"\bw: '(\w+)'", b)
            yield m[1], w[1] if w else re.search(r"\bk: '(\w+)'", b)[1], re.search(r"\bel: '(\w+)'", b)[1]


def _nho(im):
    """Thu biểu tượng 96 điểm về cỡ điểm ảnh: gộp ô đã nhân alpha, cắt mép, tăng tương phản, kẻ viền tối"""
    im = im.crop(im.getbbox())
    k = CAO / max(im.size)
    a = np.asarray(im).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    p = np.dstack([np.asarray(Image.fromarray(a[..., c]).resize((w, h), Image.BOX)) for c in range(4)])
    dac = p[..., 3] > 0.42
    mau = np.where(dac[..., None], p[..., :3] / np.maximum(p[..., 3:], 1e-3), 0)
    tb = mau.mean(-1, keepdims=True)
    mau = np.clip(tb + (mau - tb) * 1.15, 0, 1)
    mau = np.clip((mau - 0.5) * 1.1 + 0.5, 0, 1)
    o = np.zeros((h + 2, w + 2, 4), np.float32)
    o[1:-1, 1:-1, :3] = np.round(mau * 24) / 24
    o[1:-1, 1:-1, 3] = dac
    d = o[..., 3] > 0
    ke = np.zeros_like(d)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ke |= np.roll(d, (dy, dx), (0, 1))
    ke &= ~d
    o[ke] = (0.07, 0.05, 0.09, 1)
    return Image.fromarray((o * 255).round().astype(np.uint8), "RGBA")


def _doi(im, he, lech):
    """Đổi sắc cả hình về màu của hệ, giữ sáng tối"""
    a = np.asarray(im.convert("RGBA")).copy()
    for y, x in zip(*np.nonzero(a[..., 3])):
        r, g, b = a[y, x, :3] / 255
        _, s, v = colorsys.rgb_to_hsv(r, g, b)
        a[y, x, :3] = [round(c * 255) for c in colorsys.hsv_to_rgb((HE[he] + lech) % 1, min(1, s * 0.9 + 0.1), v)]
    return Image.fromarray(a)


def sprites(cu):
    """cu(tên) trả hình món cũ đã cắt sát"""
    ten = re.findall(r"'([^']+)'", (GOC / "src/data/hinh-net.ts").read_text(encoding="utf-8").split("[", 2)[2])
    vat = Image.open(GOC / "public/assets/hinh/vat.webp").convert("RGBA")
    ra, thieu = [], []
    for i, (ma, o, he) in enumerate(_mon()):
        k = "i/" + ma
        if k in ten:
            j = ten.index(k)
            im = _nho(vat.crop((j % 16 * 96, j // 16 * 96, j % 16 * 96 + 96, j // 16 * 96 + 96)))
        else:
            thieu.append(ma)
            im = _doi(cu(MUON[o]), he, (i // 32) * 0.03 + (i % 2) * 0.012)
        ra.append((k, im, None, im.height / 2))
    if thieu:
        print("chưa có tranh:", len(thieu), ", ".join(thieu))
    return ra
