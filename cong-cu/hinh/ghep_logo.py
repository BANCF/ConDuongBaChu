"""Tách nền, ghép logo và biểu tượng app từ tranh Anti vẽ (T93, docs/100).

Chạy: python cong-cu/hinh/ghep_logo.py <thư mục tranh gốc> <thư mục ra>
Tranh gốc: chu.jpg (chữ kiểu bia đá trên nền xám phẳng), nguyet.jpg (vầng nguyệt bị chém đôi trên nền đen).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def tach(im, day=10, dac=70, kin=False):
    """Nền đen thành trong suốt. kin: giữ mảng tối nằm lọt trong hình (bóng người trên trăng)"""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    sang = a.max(-1)
    k = np.clip((sang - day) / (dac - day), 0, 1)
    if kin:
        # loang từ mép: chỗ tối nào không nối ra ngoài thì vẫn là hình
        m = Image.fromarray(((sang > day + 14) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        ImageDraw.floodfill(m, (0, 0), 128)
        k = np.maximum(k, np.asarray(m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.2))) == 0)
    mau = a / np.maximum(k[..., None], 0.25)
    return Image.fromarray(np.dstack([np.clip(mau, 0, 255), k * 255]).round().astype(np.uint8), "RGBA")


def cat(im):
    # bỏ hạt nhiễu mờ ở xa trước khi đo khung
    b = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MedianFilter(5)).getbbox()
    return im.crop((max(0, b[0] - 14), max(0, b[1] - 14), min(im.width, b[2] + 14), min(im.height, b[3] + 14)))


def co(im, rong):
    a = np.asarray(im).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]
    cao = round(im.height * rong / im.width)
    p = np.dstack([np.asarray(Image.fromarray(a[..., i]).resize((rong, cao), Image.LANCZOS)) for i in range(4)])
    p[..., :3] /= np.maximum(p[..., 3:], 1e-3)
    return Image.fromarray((np.clip(p, 0, 1) * 255).round().astype(np.uint8), "RGBA")


def bong(im, mo, dam, doi=(0, 0), mau=(8, 5, 14)):
    """Quầng tối quanh hình để chữ nổi trên mọi nền"""
    lon = Image.new("L", im.size, 0)
    lon.paste(im.getchannel("A"), doi)
    s = lon.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(mo)).point(lambda v: min(255, int(v * dam)))
    o = Image.new("RGBA", im.size, (*mau, 0))
    o.putalpha(s)
    return o


def lop(kho, im, x, y):
    t = Image.new("RGBA", kho.size, (0, 0, 0, 0))
    t.paste(im, (round(x - im.width / 2), round(y - im.height / 2)))
    return t


def tach_vien(im, xa=13):
    """Chữ có viền đen trên nền xám phẳng: loang từ mép ngoài, chỗ nào còn màu nền thì bỏ, viền đen giữ nguyên"""
    im = im.convert("RGB").resize((im.width * 2, im.height * 2), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    nen = np.median(a[:200].reshape(-1, 3), 0)
    m = Image.fromarray(((np.abs(a - nen).max(-1) > xa) * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).copy()
    ImageDraw.floodfill(m, (0, 0), 128)
    k = Image.fromarray((np.asarray(m) != 128).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5))
    o = im.convert("RGBA")
    o.putalpha(k.filter(ImageFilter.GaussianBlur(1.3)))
    return cat(o)


def logo(goc):
    chu = co(tach_vien(Image.open(goc / "chu.jpg")), 1000)
    kho = Image.new("RGBA", (chu.width + 100, chu.height + 100), (0, 0, 0, 0))
    c = lop(kho, chu, kho.width / 2, kho.height / 2)
    return cat(Image.alpha_composite(bong(c, 9, 0.5, (0, 6)), c))


def bieu_tuong(goc, cd=1024):
    """Vuông kín nền cho Android, iPhone: vầng nguyệt trên trời đêm tím mực"""
    y, x = np.mgrid[0:cd, 0:cd] / cd - 0.5
    r = np.sqrt(x * x + y * y)[..., None]
    nen = np.array([58, 38, 96]) * np.clip(1 - r * 1.5, 0, 1) + np.array([11, 8, 20])
    im = Image.fromarray(nen.round().astype(np.uint8), "RGB").convert("RGBA")
    n = co(cat(tach(Image.open(goc / "nguyet.jpg"), kin=True)), round(cd * 0.92))
    return Image.alpha_composite(im, lop(im, n, cd / 2, cd / 2)).convert("RGB")


if __name__ == "__main__":
    goc, ra = Path(sys.argv[1]), Path(sys.argv[2])
    ra.mkdir(parents=True, exist_ok=True)
    logo(goc).save(ra / "logo.png")
    bieu_tuong(goc).save(ra / "bieu-tuong.png")
