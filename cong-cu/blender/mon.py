# Dựng khối tám mươi binh khí T87: python cong-cu/blender/mon.py <thư mục ra> [mã...]; tên mã là <dạng>_<hoang|huyen|dia|thien|linh>.
# Rồi: blender -b -P chup_vat.py -- <thư mục> 768 [mã,mã]; python xuat_vat.py <thư mục> <ảnh bảng> <cỡ> mã...
import os
import re
import sys
from multiprocessing import Pool

from mon_a import DANG_A
from mon_b import DANG_B
from trang_tri import Vat

CAP = ("hoang", "huyen", "dia", "thien", "linh")
DANG = {f.__name__: f for f in DANG_A + DANG_B}
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def doc_he():
    """Hệ của từng món đọc thẳng từ dữ liệu của game"""
    he = {}
    for f in ("trang-bi-dang.ts", "trang-bi-dang-b.ts"):
        s = open(os.path.join(GOC, "src", "data", f), encoding="utf-8").read()
        for m in re.finditer(r"\n  (\w+): \{(.*?)\n  \},", s, re.S):
            e = re.search(r"\bel: '(\w+)'", m[2])
            if e and re.search(r"\bdang: '", m[2]):
                he[m[1]] = e[1]
    return he


def mot(a):
    ma, el, ra = a
    dang, cap = ma.rsplit("_", 1)
    v = Vat()
    try:
        kw = DANG[dang](v, CAP.index(cap), el) or {}
        return ma, v.luu(f"{ra}/{ma}.npz", **kw)
    except Exception:
        import traceback

        return ma, "LỖI " + traceback.format_exc()[-600:]


if __name__ == "__main__":
    ra = sys.argv[1]
    os.makedirs(ra, exist_ok=True)
    he = doc_he()
    ds = [m for m in he if not sys.argv[2:] or m in sys.argv[2:] or m.rsplit('_', 1)[0] in sys.argv[2:]]
    with Pool(8) as p:
        for ma, n in p.imap_unordered(mot, [(m, he[m], ra) for m in ds]):
            print(ma, n, flush=True)
    print(len(ds), "món")
