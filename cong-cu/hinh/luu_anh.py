"""Lưu ảnh game dạng WebP không mất chất lượng (O03): nhẹ hơn PNG mà giống hệt từng điểm ảnh.

Mọi ảnh trong public/assets/hinh/ và nen/ dùng hàm này. Riêng hinh/than/ vẫn là PNG vì bài kiểm đọc từng điểm ảnh.
"""
import os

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
