"""Ghép biểu tượng chiêu cho bộ riêng của mười sáu dạng binh khí (T111, docs/117), cùng cách với ghep_chieu.py.

Chạy: python cong-cu/hinh/ghep_bo.py <thư mục ra>  rồi  python cong-cu/hinh/dong_dang.py --chieu <thư mục ra>
"""

import sys
from pathlib import Path

from ghep_chieu import anh as A
from ghep_chieu import binh as B
from ghep_chieu import ghep, quang, tia

X = 45


def day(he, n=5, y0=0.24, y1=0.78, manh=1.0):
    """n dây đàn căng ngang"""
    return [tia(-0.12, y0 + (y1 - y0) * i / max(1, n - 1), he, 0.014, manh * 1.3, 90) for i in range(n)]


CHIEU = {
    # Phiến: quạt và gió
    "phien_k": ("phong", [A("LOC", 1.0, 0.62, 0.42, 0, "phong", mo=0.8), B("phien", 0.95, 0.46, 0.54, X)]),
    "phien_linh": ("phong", [A("KIEM_KHI", 1.1, 0.7, 0.36, 40, "phong"), B("phien", 0.8, 0.36, 0.62, X)]),
    "phien_the": ("bang", [A("CHEM", 1.2, 0.5, 0.5, 0, "bang"), A("CHEM", 1.2, 0.5, 0.5, 180, "bang"), B("phien", 0.72, 0.5, 0.52, 90)]),
    "phien_hon": ("thuy", [A("HO_DEN", 1.3, 0.5, 0.5, 0, "thuy"), B("phien", 0.55, 0.5, 0.5, 90)]),
    "phien_h": ("phong", [A("LOC", 1.35, 0.5, 0.48, 0, "phong"), B("phien", 0.72, 0.5, 0.72, 90)]),
    "phien_lan": ("moc", [B("phien", 0.72, 0.3, 0.52, 140), B("phien", 0.72, 0.7, 0.52, 40), A("KIEM_KHI", 0.8, 0.5, 0.4, 90, "moc")]),
    "phien_thoi": ("bang", [A("SONG", 1.25, 0.5, 0.6, 0, "bang"), B("phien", 0.8, 0.46, 0.42, X)]),
    "phien_cuc": ("phong", [A("LOC", 0.75, 0.18, 0.5, 0, "phong"), A("LOC", 0.75, 0.82, 0.5, 0, "phong"), A("BAT_QUAI", 0.95, 0.5, 0.62, 0, "phong", mo=0.7), B("phien", 0.85, 0.5, 0.46, 90)]),
    "phien_thien": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "phong"), tia(0.5, 0.7, "phong", 0.12)] + [B("phien", 0.6, x, y, g) for x, y, g in ((0.5, 0.26, 90), (0.74, 0.5, 0), (0.5, 0.74, -90), (0.26, 0.5, 180))]),
    # Liêm: lưỡi hái, trăng khuyết, hồn
    "liem_k": ("mac", [A("CHEM", 1.15, 0.52, 0.5, 0, "mac"), B("liem", 1.02, 0.5, 0.52, X)]),
    "liem_linh": ("am", [A("KIEM_KHI", 1.1, 0.42, 0.5, 200, "am"), quang(0.76, 0.3, "am", 0.12, 1.4), quang(0.84, 0.56, "am", 0.08, 1.4), B("liem", 0.95, 0.42, 0.52, 150, guong=True)]),
    "liem_the": ("loi", [A("CHEM", 1.2, 0.5, 0.5, 45, "loi"), A("CHEM", 1.2, 0.5, 0.5, 225, "loi"), B("liem", 0.9, 0.5, 0.5, 90)]),
    "liem_hon": ("am", [A("HO_DEN", 0.95, 0.66, 0.36, 0, "am"), B("liem", 1.05, 0.46, 0.56, 30)]),
    "liem_h": ("bang", [A("QUY_THU", 1.15, 0.5, 0.62, 0, "bang", mo=0.8), A("TRANG", 0.9, 0.5, 0.34), B("liem", 1.0, 0.5, 0.52, X)]),
    "liem_hoanh": ("bang", [A("KIEM_KHI", 1.0, 0.4, 0.42, 20, "bang"), A("KIEM_KHI", 1.0, 0.62, 0.6, 200, "bang"), B("liem", 1.0, 0.5, 0.52, 10)]),
    "liem_truy": ("loi", [A("HO_DEN", 0.8, 0.3, 0.36, 0, "loi"), A("HO_DEN", 0.8, 0.7, 0.66, 0, "loi"), B("liem", 0.72, 0.32, 0.4, 100), B("liem", 0.72, 0.68, 0.62, -80)]),
    "liem_nguyet": ("bang", [A("TRANG", 1.25, 0.5, 0.42), B("liem", 0.66, 0.22, 0.66, 80), B("liem", 0.66, 0.78, 0.66, 100, guong=True), B("liem", 0.95, 0.5, 0.52, 90)]),
    "liem_minh": ("am", [A("HO_DEN", 1.4, 0.5, 0.5, 0, "am"), A("MA_THAN", 1.05, 0.5, 0.38, 0, "am", mo=0.85), B("liem", 1.15, 0.5, 0.62, 25)]),
    # Cầm: đàn, dây, sóng âm
    "cam_k": ("kim", [*day("kim", 3, 0.3, 0.7), B("cam", 1.05, 0.5, 0.52, X)]),
    "cam_linh": ("thuy", [A("KIEM_KHI", 0.95, 0.72, 0.36, 30, "thuy"), A("KIEM_KHI", 0.95, 0.8, 0.52, 10, "thuy"), B("cam", 0.95, 0.4, 0.58, X)]),
    "cam_the": ("moc", [A("PHUONG", 1.05, 0.52, 0.4, 0, "phong"), B("cam", 0.95, 0.5, 0.68, 12)]),
    "cam_hon": ("loi", [A("TRANG", 0.8, 0.66, 0.32, 0, "loi"), A("SONG", 1.1, 0.5, 0.72, 0, "loi", mo=0.8), B("cam", 0.95, 0.46, 0.56, 20)]),
    "cam_h": ("kim", [A("BAT_QUAI", 1.25, 0.5, 0.5, 0, "kim", mo=0.8), *day("kim", 5, 0.2, 0.8, 0.9), B("cam", 1.05, 0.5, 0.5, X)]),
    "cam_doan": ("hoa", [tia(0.95, 0.12, "hoa", 0.03, 1.3, 50), A("CHEM", 0.8, 0.72, 0.34, 30, "hoa"), B("cam", 0.95, 0.42, 0.6, X)]),
    "cam_trung": ("thuy", [A("SONG", 1.2, 0.5, 0.62, 0, "thuy"), B("cam", 0.95, 0.5, 0.4, 0), *day("thuy", 5, 0.58, 0.9, 0.7)]),
    "cam_nhac": ("moc", [A("SEN", 1.15, 0.5, 0.66, 0, "moc"), *day("moc", 5, 0.12, 0.44, 0.8), B("cam", 1.0, 0.5, 0.48, 15)]),
    "cam_thien": ("loi", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "loi"), A("RONG_NUOC", 0.9, 0.5, 0.36, 0, "kim"), *day("kim", 5, 0.56, 0.9, 0.8), B("cam", 1.1, 0.5, 0.66, 0)]),
    # Phất trần: tơ trắng
    "phattran_k": ("mac", [A("KIEM_KHI", 1.0, 0.6, 0.46, 0, "mac"), B("phattran", 1.0, 0.5, 0.54, X)]),
    "phattran_linh": ("bang", [tia(1.0, 0.1, "bang", 0.014, 1.2, 50), tia(1.05, 0.25, "bang", 0.014, 1.2, 62), tia(0.85, 0.0, "bang", 0.014, 1.2, 36), B("phattran", 0.95, 0.4, 0.62, X)]),
    "phattran_the": ("thuy", [A("CHEM", 1.2, 0.5, 0.5, 0, "thuy"), A("CHEM", 1.2, 0.5, 0.5, 180, "thuy"), B("phattran", 0.85, 0.5, 0.52, 90)]),
    "phattran_hon": ("mac", [A("HO_DEN", 1.25, 0.5, 0.5, 0, "mac"), B("phattran", 0.8, 0.5, 0.52, X)]),
    "phattran_h": ("bang", [A("BAT_QUAI", 1.25, 0.5, 0.5, 0, "bang", mo=0.8), A("BANG_NO", 0.9, 0.5, 0.5, mo=0.7), B("phattran", 1.0, 0.5, 0.52, X)]),
    "phattran_quat": ("phong", [A("KIEM_KHI", 0.95, 0.44, 0.4, 30, "phong"), A("KIEM_KHI", 0.95, 0.58, 0.5, 5, "phong"), A("KIEM_KHI", 0.95, 0.66, 0.62, -20, "phong"), B("phattran", 0.95, 0.42, 0.56, 30)]),
    "phattran_trien": ("thuy", [A("SONG", 1.2, 0.5, 0.66, 0, "thuy"), B("phattran", 0.95, 0.3, 0.44, 60), B("phattran", 0.95, 0.7, 0.44, 120, guong=True)]),
    "phattran_la": ("moc", [A("SEN", 1.2, 0.5, 0.56, 0, "bang"), tia(0.5, 0.6, "bang", 0.1, 0.9), B("phattran", 1.05, 0.5, 0.48, 75)]),
    "phattran_gioi": ("kim", [A("KIM_THAN", 1.2, 0.5, 0.42), A("SEN", 0.8, 0.5, 0.86, 0, "kim", mo=0.8), B("phattran", 1.0, 0.5, 0.66, 40)]),
}

if __name__ == "__main__":
    ra = Path(sys.argv[1])
    ra.mkdir(parents=True, exist_ok=True)
    for i, (ma, (he, lop)) in enumerate(CHIEU.items()):
        ghep(he, lop, 300 + i).save(ra / f"{ma}.png")
    print(len(CHIEU), "chiêu")
