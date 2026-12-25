"""Lưu ảnh game dạng WebP không mất chất lượng (O03): nhẹ hơn PNG mà giống hệt từng điểm ảnh.
Nền khu dùng luu_nen(): làm tròn mỗi kênh màu về bội số của 3 trước khi lưu (T51), lệch nhiều nhất 1/255, nhẹ thêm 3 tới 14%.
Chạy thẳng: python cong-cu/hinh/luu_anh.py <tên nền>... để làm nhẹ lại nền đã có trong public/assets/nen/.

Mọi ảnh trong public/assets/hinh/ và nen/ dùng hàm này. Riêng hinh/than/ vẫn là PNG vì bài kiểm đọc từng điểm ảnh.
"""
import os

import numpy as np
from PIL import Image


def luu_webp(im, duong_dan):
    """Ghi im ra file .webp, mở lại so từng điểm ảnh, trả về số byte."""
    ro = im.convert("RGBA")
    goc = ro if ro.getextrema()[3][0] < 255 else ro.convert("RGB")
    # quality và method ở đây là công sức nén, không phải chất lượng ảnh
    goc.save(duong_dan, "WEBP", lossless=True, quality=90, method=5, exact=True)
    with Image.open(duong_dan) as lai:
        assert lai.convert("RGBA").tobytes() == ro.tobytes(), f"{duong_dan} khác ảnh gốc"
    return os.path.getsize(duong_dan)


def tron(im):
    """mỗi kênh màu về bội số gần nhất của 3; độ trong giữ nguyên"""
    a = np.asarray(im).copy()
    a[..., :3] = (a[..., :3].astype(np.int16) + 1) // 3 * 3
    return Image.fromarray(a)


def luu_nen(im, duong_dan):
    """như luu_webp, dành cho nền khu"""
    return luu_webp(tron(im.convert("RGBA")), duong_dan)


if __name__ == "__main__":
    import sys
    from concurrent.futures import ProcessPoolExecutor

    NEN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "nen")

    def _lai(ten):
        f = os.path.join(NEN, ten + ".webp")
        cu = os.path.getsize(f)
        return ten, cu, luu_nen(Image.open(f), f)

    with ProcessPoolExecutor(5) as p:
        for ten, cu, moi in p.map(_lai, sys.argv[1:]):
            print(ten, cu, "->", moi)
