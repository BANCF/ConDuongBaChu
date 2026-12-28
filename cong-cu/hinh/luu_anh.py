"""Lưu ảnh game dạng WebP không mất chất lượng (O03): nhẹ hơn PNG mà giống hệt từng điểm ảnh.
Nền khu dùng luu_nen(): làm tròn mỗi kênh màu về bội số của BUOC trước khi lưu. T51 dùng 3 (lệch nhiều nhất 1/255, nhẹ thêm 3 tới 14%);
T91 lên 6 (lệch nhiều nhất 3/255, mắt không thấy, nhẹ thêm 8 tới 14% nữa) để lấy chỗ cho hình vũ khí và vũ kỹ mới.
T111 làm lại 44 nền ngoài Hoang Sa với BUOC 8; Hoang Sa giữ 6 vì cát mịn, làm tròn mạnh hơn là thấy ngả màu.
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


def luu_bang_mau(im, duong_dan):
    """PNG theo bảng màu cho ảnh không quá 256 màu (hình thân, T119): giống hệt từng điểm ảnh, nhẹ hơn PNG thường 60%."""
    ro = im.convert("RGBA")
    a = np.asarray(ro)
    mau, vt = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    assert len(mau) <= 256, f"{duong_dan} có {len(mau)} màu"
    thu = np.argsort(mau[:, 3], kind="stable")
    cho = np.empty_like(thu)
    cho[thu] = np.arange(len(thu))
    p = Image.fromarray(cho[vt.reshape(a.shape[:2])].astype(np.uint8))
    p.putpalette(mau[thu][:, :3].tobytes())
    p.save(duong_dan, "PNG", optimize=True, transparency=bytes(mau[thu][:, 3].tolist()))
    with Image.open(duong_dan) as lai:
        assert lai.convert("RGBA").tobytes() == ro.tobytes(), f"{duong_dan} khác ảnh gốc"
    return os.path.getsize(duong_dan)


BUOC = 6


def tron(im):
    """mỗi kênh màu về bội số gần nhất của BUOC; độ trong giữ nguyên"""
    a = np.asarray(im).copy()
    a[..., :3] = np.minimum((a[..., :3].astype(np.int16) + BUOC // 2) // BUOC * BUOC, 255)
    return Image.fromarray(a)


def luu_nen(im, duong_dan):
    """như luu_webp, dành cho nền khu"""
    return luu_webp(tron(im.convert("RGBA")), duong_dan)


NEN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "nen")


def _lai(ten):
    f = os.path.join(NEN, ten + ".webp")
    cu = os.path.getsize(f)
    with Image.open(f) as im:
        im.load()
    return ten, cu, luu_nen(im, f)


if __name__ == "__main__":
    import sys
    from concurrent.futures import ProcessPoolExecutor

    with ProcessPoolExecutor(4) as p:
        for ten, cu, moi in p.map(_lai, sys.argv[1:]):
            print(ten, cu, "->", moi)
