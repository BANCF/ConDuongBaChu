"""Ghép biểu tượng chiêu cho bộ riêng của mười sáu dạng binh khí (T111, docs/117), cùng cách với ghep_chieu.py.

Chạy: python cong-cu/hinh/ghep_bo.py <thư mục ra>  rồi  python cong-cu/hinh/dong_dang.py --chieu <thư mục ra>
"""

import sys
from pathlib import Path

import numpy as np

from ghep_chieu import anh as A
from ghep_chieu import binh as B
from ghep_chieu import ghep, quang, tia

X = 45


def day(he, n=5, y0=0.24, y1=0.78, manh=1.0):
    """n dây đàn căng ngang"""
    return [tia(-0.12, y0 + (y1 - y0) * i / max(1, n - 1), he, 0.014, manh * 1.3, 90) for i in range(n)]


def cao(he, n=4, x=0.16, y=0.92, buoc=0.13, goc=38, manh=1.1, day=0.016):
    """n vệt vuốt song song chém xiên từ góc phải trên xuống trái dưới"""
    return [tia(x + buoc * i, y - 0.05 * abs(i - (n - 1) / 2), he, day, manh, goc) for i in range(n)]


def vong(ten, n, r, co, goc0=90, x=0.5, y=0.5, vao=0):
    """n món xếp vòng, mũi hướng ra (vao=180 thì hướng vào tâm)"""
    ra = []
    for i in range(n):
        g = goc0 + 360 * i / n
        a = np.radians(g)
        ra.append(B(ten, co, x + r * np.cos(a), y - r * np.sin(a), g + vao))
    return ra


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
    # Trảo: vuốt, dấu cào, mãnh hổ
    "trao_k": ("hoa", [*cao("hoa", 4, 0.3, 0.95), B("trao", 0.92, 0.42, 0.56, X)]),
    "trao_linh": ("phong", [A("KIEM_KHI", 1.0, 0.62, 0.36, 30, "phong"), B("trao", 0.62, 0.26, 0.7, 60), B("trao", 0.62, 0.52, 0.5, 35), B("trao", 0.62, 0.76, 0.3, 10)]),
    "trao_the": ("moc", [A("CHEM", 1.2, 0.5, 0.5, 30, "moc"), A("CHEM", 1.2, 0.5, 0.5, 210, "moc"), B("trao", 0.8, 0.5, 0.5, 120)]),
    "trao_hon": ("am", [A("HO", 1.15, 0.5, 0.44, 0, "am", mo=0.9), *cao("am", 3, 0.3, 0.98, 0.16)]),
    "trao_h": ("hoa", [A("HO", 1.0, 0.5, 0.34, 0, "hoa"), *cao("hoa", 5, 0.1, 1.0, 0.14, 38, 1.0), B("trao", 0.8, 0.5, 0.66, 90)]),
    "trao_xe": ("bang", [*cao("bang", 4, 0.22, 0.95), *[tia(0.78 - 0.13 * i, 0.95, "bang", 0.016, 1.1, -38) for i in range(4)], quang(0.5, 0.5, "bang", 0.16, 1.0)]),
    "trao_vo": ("tho", [A("HO", 1.25, 0.56, 0.5, 0, "tho"), B("trao", 0.72, 0.32, 0.72, 40)]),
    "trao_san": ("moc", [A("QUY_THU", 0.95, 0.5, 0.5, 0, "moc", mo=0.85), *vong("trao", 4, 0.31, 0.46, 45, vao=180)]),
    "trao_cuong": ("kim", [A("HO", 1.3, 0.5, 0.36, 0, "kim"), *cao("kim", 5, 0.08, 1.02, 0.15, 38, 0.9), B("trao", 0.62, 0.24, 0.74, 40), B("trao", 0.62, 0.76, 0.74, 140)]),
    # Hoàn: vòng vàng, quỹ đạo
    "hoan_k": ("kim", [A("KIEM_KHI", 1.1, 0.5, 0.42, 30, "kim"), B("hoan", 0.82, 0.5, 0.54, 20)]),
    "hoan_linh": ("phong", [A("CHEM", 1.2, 0.5, 0.52, 20, "phong"), B("hoan", 0.4, 0.22, 0.7, 0), B("hoan", 0.5, 0.48, 0.44, 30), B("hoan", 0.4, 0.78, 0.26, 60)]),
    "hoan_the": ("thuy", [A("SONG", 1.2, 0.5, 0.62, 0, "thuy", mo=0.8), B("hoan", 1.05, 0.5, 0.5, 0), B("hoan", 0.55, 0.5, 0.5, 90)]),
    "hoan_hon": ("loi", [A("HO_DEN", 1.2, 0.5, 0.5, 0, "loi"), B("hoan", 0.9, 0.5, 0.42, 90), tia(0.5, 0.86, "loi", 0.05, 0.8)]),
    "hoan_h": ("hoa", [A("NHAT", 1.0, 0.5, 0.5, 0, "hoa"), *vong("hoan", 5, 0.3, 0.38)]),
    "hoan_song": ("bang", [A("CHEM", 0.95, 0.3, 0.5, 0, "bang"), A("CHEM", 0.95, 0.7, 0.5, 180, "bang"), B("hoan", 0.52, 0.29, 0.5, 45), B("hoan", 0.52, 0.71, 0.5, -45)]),
    "hoan_long": ("tho", [A("BAT_QUAI", 1.1, 0.5, 0.52, 0, "tho", mo=0.8), B("hoan", 1.15, 0.5, 0.5, 15), B("hoan", 0.74, 0.5, 0.5, 75), B("hoan", 0.4, 0.5, 0.5, 135)]),
    "hoan_vuc": ("kim", [A("NHAT", 1.25, 0.5, 0.5, 0, "kim", mo=0.8), *vong("hoan", 6, 0.34, 0.32), B("hoan", 0.5, 0.5, 0.5, 20)]),
    "hoan_gioi": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "kim"), *vong("hoan", 8, 0.38, 0.24), B("hoan", 0.72, 0.5, 0.5, 20)]),
    # Nỏ: cơ quan, tên thẳng
    "no_k": ("moc", [tia(0.42, 0.42, "moc", 0.018, 1.3, 45), tia(0.16, 0.84, "moc", 0.018, 1.3, 45), tia(0.68, 0.84, "moc", 0.018, 1.3, 45), B("no", 0.62, 0.5, 0.3, X), B("no", 0.52, 0.24, 0.72, X), B("no", 0.52, 0.76, 0.72, X)]),
    "no_linh": ("hoa", [*[tia(0.2 + 0.15 * i, 0.72 + 0.06 * (i % 2), "hoa", 0.018, 1.3, 12) for i in range(5)], B("no", 0.8, 0.46, 0.7, X)]),
    "no_the": ("phong", [A("KIEM_KHI", 1.1, 0.5, 0.62, 180, "phong"), B("no", 0.95, 0.5, 0.48, 160, guong=False)]),
    "no_hon": ("bang", [A("BANG_NO", 0.85, 0.68, 0.34), tia(0.3, 0.72, "bang", 0.022, 1.3, 45), B("no", 0.95, 0.42, 0.6, X)]),
    "no_h": ("kim", [A("NHAT", 1.15, 0.66, 0.34, 0, "kim", mo=0.8), tia(0.4, 0.62, "kim", 0.05, 1.4, 45), B("no", 1.25, 0.46, 0.56, X)]),
    "no_xuyen": ("tho", [*[tia(0.02 + 0.13 * i, 0.62 + 0.15 * i, "tho", 0.018, 1.3, 62) for i in range(3)], B("no", 0.95, 0.42, 0.62, 25)]),
    "no_bay": ("moc", [A("BAT_QUAI", 1.25, 0.5, 0.5, 0, "moc"), *vong("no", 4, 0.29, 0.48, 45, vao=180)]),
    "no_tran": ("loi", [A("BAT_QUAI", 0.9, 0.5, 0.5, 0, "loi", mo=0.8), *vong("no", 6, 0.34, 0.38, 90, vao=180), quang(0.5, 0.5, "loi", 0.12, 1.6)]),
    "no_than": ("hoa", [A("TINH_VAN", 1.35, 0.5, 0.5, 0, "hoa"), tia(0.5, 0.42, "hoa", 0.08, 1.3), B("no", 1.2, 0.5, 0.56, 90)]),
    # Phi đao: dao lẻ, bóng tối
    "phidao_k": ("mac", [A("CHEM", 1.0, 0.56, 0.42, 20, "mac"), B("phidao", 0.98, 0.48, 0.54, 20)]),
    "phidao_linh": ("am", [quang(0.72, 0.3, "am", 0.16, 1.5), *[B("phidao1", 0.52, x, y, g) for x, y, g in ((0.36, 0.22, -12), (0.28, 0.46, 22), (0.42, 0.72, 52), (0.72, 0.76, 88))]]),
    "phidao_the": ("phong", [A("CHEM", 1.15, 0.5, 0.5, 0, "phong"), A("CHEM", 1.15, 0.5, 0.5, 180, "phong"), B("phidao1", 0.62, 0.4, 0.42, 45), B("phidao1", 0.62, 0.6, 0.58, 225)]),
    "phidao_hon": ("loi", [A("HO_DEN", 1.2, 0.5, 0.5, 0, "loi"), B("phidao1", 1.05, 0.48, 0.52, X)]),
    "phidao_h": ("am", [quang(0.5, 0.95, "am", 0.3, 1.2), *[B("phidao1", 0.42, 0.14 + 0.18 * i, 0.24 + 0.2 * (i % 2), -90) for i in range(5)], *[B("phidao1", 0.42, 0.23 + 0.27 * i, 0.72, -90) for i in range(3)]]),
    "phidao_quat": ("hoa", [A("KIEM_KHI", 1.0, 0.62, 0.4, 20, "hoa"), *[B("phidao1", 0.58, 0.2 + 0.36 * np.cos(np.radians(g)), 0.82 - 0.36 * np.sin(np.radians(g)), g) for g in (-4, 20, 45, 70, 94)]]),
    "phidao_thuan": ("mac", [A("KIEM_KHI", 1.0, 0.5, 0.5, 0, "am"), *vong("phidao1", 4, 0.27, 0.46, 45, vao=180)]),
    "phidao_vuc": ("am", [A("HO_DEN", 1.3, 0.5, 0.5, 0, "am"), *vong("phidao1", 6, 0.33, 0.34, 90, vao=180)]),
    "phidao_thien": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "am"), A("TRANG", 0.8, 0.5, 0.3), *vong("phidao1", 8, 0.38, 0.28, 90, vao=180), B("phidao1", 0.62, 0.5, 0.56, -90)]),
    # Song kiếm: đôi sáng tối, thái cực
    "songkiem_k": ("kim", [A("CHEM", 1.1, 0.5, 0.5, 20, "kim"), A("CHEM", 1.0, 0.5, 0.5, 200, "mac"), B("songkiem", 1.05, 0.5, 0.52, X)]),
    "songkiem_linh": ("thuy", [A("BAT_QUAI", 1.15, 0.5, 0.5, 0, "thuy", mo=0.7), A("CHEM", 1.2, 0.5, 0.5, 0, "thuy"), A("CHEM", 1.2, 0.5, 0.5, 180, "am"), B("songkiem", 0.72, 0.5, 0.5, 90)]),
    "songkiem_the": ("moc", [A("SEN", 1.1, 0.5, 0.72, 0, "moc", mo=0.9), B("songkiem", 0.78, 0.28, 0.46, 70), B("songkiem", 0.78, 0.72, 0.46, 110, guong=True)]),
    "songkiem_hon": ("bang", [A("TRANG", 0.75, 0.5, 0.36, 0, "bang"), B("songkiem", 0.85, 0.3, 0.62, 60), B("songkiem", 0.85, 0.7, 0.62, 120, guong=True)]),
    "songkiem_h": ("kim", [A("BAT_QUAI", 1.35, 0.5, 0.5, 0, "kim"), quang(0.5, 0.5, "kim", 0.22, 1.4), *vong("songkiem", 2, 0.12, 0.92, 45)]),
    "songkiem_giao": ("bang", [A("PHUONG", 0.8, 0.32, 0.32, 0, "bang"), A("PHUONG", 0.8, 0.68, 0.4, 0, "am", guong=True), B("songkiem", 0.95, 0.5, 0.66, 15)]),
    "songkiem_cuc": ("thuy", [A("HO_DEN", 1.2, 0.5, 0.5, 0, "thuy", mo=0.85), *vong("songkiem", 4, 0.28, 0.5, 45)]),
    "songkiem_nghi": ("phong", [A("NHAT", 0.95, 0.5, 0.5, 0, "phong", mo=0.8), *vong("songkiem", 6, 0.32, 0.4, 90, vao=180)]),
    "songkiem_thai": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "kim"), A("BAT_QUAI", 0.85, 0.5, 0.5, 0, "kim"), *vong("songkiem", 8, 0.38, 0.27, 90)]),
    # Trọng kiếm: núi đá, một nhát
    "trongkiem_k": ("tho", [A("NUI", 0.9, 0.5, 0.74, 0, "tho"), B("trongkiem", 1.1, 0.5, 0.44, -60)]),
    "trongkiem_linh": ("tho", [A("KIEM_KHI", 1.15, 0.56, 0.4, 10, "tho"), A("NUI", 0.55, 0.78, 0.72, 0, "tho"), B("trongkiem", 1.05, 0.44, 0.56, 12)]),
    "trongkiem_the": ("kim", [A("KIM_THAN", 1.25, 0.5, 0.46), B("trongkiem", 1.0, 0.5, 0.56, 90)]),
    "trongkiem_hon": ("am", [A("HO_DEN", 1.0, 0.5, 0.78, 0, "am"), tia(0.5, 0.8, "am", 0.12, 1.0), B("trongkiem", 1.15, 0.5, 0.42, -90)]),
    "trongkiem_h": ("hoa", [A("NUI", 1.25, 0.5, 0.62, 0, "hoa"), tia(0.5, 0.9, "hoa", 0.05, 1.4), B("trongkiem", 1.2, 0.5, 0.4, -90)]),
    "trongkiem_bo": ("hoa", [A("CHEM", 1.2, 0.56, 0.5, 40, "hoa"), B("trongkiem", 1.15, 0.48, 0.54, X)]),
    "trongkiem_nham": ("tho", [A("NUI", 0.7, 0.24, 0.74, 0, "tho"), A("NUI", 0.7, 0.76, 0.74, 0, "tho"), quang(0.5, 0.86, "hoa", 0.2, 1.3), B("trongkiem", 1.05, 0.5, 0.46, -90)]),
    "trongkiem_son": ("moc", [A("NUI", 1.35, 0.5, 0.56, 0, "moc"), B("trongkiem", 0.8, 0.22, 0.42, -90), B("trongkiem", 0.8, 0.78, 0.42, -90), B("trongkiem", 1.0, 0.5, 0.5, -90)]),
    "trongkiem_nhac": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.4, 0, "tho"), A("NUI", 1.4, 0.5, 0.66, 0, "tho"), tia(0.5, 0.7, "kim", 0.09, 1.1), B("trongkiem", 1.3, 0.5, 0.4, -90)]),
    # Nhuyễn kiếm: rắn bạc uốn
    "nhuyenkiem_k": ("bang", [A("KIEM_KHI", 0.95, 0.62, 0.38, 20, "bang"), B("nhuyenkiem", 1.1, 0.48, 0.54, 35)]),
    "nhuyenkiem_linh": ("thuy", [A("SONG", 1.15, 0.5, 0.7, 0, "thuy"), A("RONG_NUOC", 0.95, 0.6, 0.36, 0, "thuy"), B("nhuyenkiem", 0.95, 0.44, 0.6, 20)]),
    "nhuyenkiem_the": ("moc", [A("CHEM", 1.2, 0.5, 0.5, 60, "moc"), A("CHEM", 1.2, 0.5, 0.5, 240, "moc"), B("nhuyenkiem", 0.95, 0.5, 0.5, 90)]),
    "nhuyenkiem_hon": ("am", [A("HO_DEN", 0.95, 0.5, 0.5, 0, "am"), B("nhuyenkiem", 0.75, 0.28, 0.32, -40), B("nhuyenkiem", 0.75, 0.72, 0.68, 140)]),
    "nhuyenkiem_h": ("bang", [A("RONG_NUOC", 1.3, 0.5, 0.48, 0, "bang"), B("nhuyenkiem", 1.05, 0.5, 0.6, X)]),
    "nhuyenkiem_uon": ("kim", [B("nhuyenkiem", 1.0, 0.5, 0.34, 15), B("nhuyenkiem", 1.0, 0.5, 0.68, 195, guong=True), quang(0.5, 0.5, "kim", 0.16, 1.2)]),
    "nhuyenkiem_xa": ("moc", [A("RONG_NUOC", 1.1, 0.5, 0.42, 0, "moc"), A("SONG", 1.0, 0.5, 0.86, 0, "moc", mo=0.7), B("nhuyenkiem", 0.85, 0.5, 0.68, 0)]),
    "nhuyenkiem_trien": ("thuy", [A("HO_DEN", 1.1, 0.5, 0.5, 0, "thuy", mo=0.8), *vong("nhuyenkiem", 6, 0.3, 0.44)]),
    "nhuyenkiem_long": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "bang"), A("RONG_NUOC", 1.2, 0.5, 0.44, 0, "kim"), *vong("nhuyenkiem", 8, 0.4, 0.26), B("nhuyenkiem", 0.7, 0.5, 0.62, X)]),
    # Loan đao: bão cát xoáy
    "loandao_k": ("tho", [A("LOC", 1.0, 0.62, 0.5, 0, "tho", mo=0.9), B("loandao", 1.0, 0.44, 0.52, X)]),
    "loandao_linh": ("phong", [A("CHEM", 1.2, 0.5, 0.5, 0, "tho"), B("loandao", 0.66, 0.32, 0.34, 60), B("loandao", 0.66, 0.68, 0.66, 240)]),
    "loandao_the": ("tho", [A("LOC", 1.3, 0.5, 0.5, 0, "tho"), B("loandao", 0.78, 0.5, 0.62, 0)]),
    "loandao_hon": ("am", [A("HO_DEN", 1.15, 0.5, 0.6, 0, "tho"), B("loandao", 0.92, 0.5, 0.42, -60)]),
    "loandao_h": ("hoa", [A("LOC", 1.35, 0.5, 0.46, 0, "hoa"), *vong("loandao", 3, 0.24, 0.62)]),
    "loandao_xoay": ("phong", [A("CHEM", 1.1, 0.5, 0.36, 10, "phong"), A("CHEM", 1.1, 0.5, 0.66, 190, "tho"), B("loandao", 1.0, 0.5, 0.52, 20)]),
    "loandao_cat": ("tho", [A("SONG", 1.2, 0.5, 0.74, 0, "tho"), A("LOC", 0.9, 0.5, 0.4, 0, "tho"), *vong("loandao", 2, 0.24, 0.62, 30)]),
    "loandao_bao": ("moc", [A("LOC", 1.0, 0.5, 0.5, 0, "phong", mo=0.9), *vong("loandao", 6, 0.32, 0.4)]),
    "loandao_mac": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "tho"), A("LOC", 1.1, 0.5, 0.48, 0, "loi"), *vong("loandao", 8, 0.39, 0.27)]),
    # Phủ: bổ gỗ, chẻ đất
    "phu_k": ("moc", [A("NUI", 0.75, 0.5, 0.78, 0, "moc"), tia(0.5, 0.82, "moc", 0.05, 1.2), B("phu", 1.05, 0.5, 0.44, -60)]),
    "phu_linh": ("phong", [A("CHEM", 1.15, 0.5, 0.5, 0, "phong"), B("phu", 0.68, 0.32, 0.34, 70), B("phu", 0.68, 0.68, 0.66, 250)]),
    "phu_the": ("tho", [A("CHEM", 1.2, 0.5, 0.56, 90, "tho"), A("CHEM", 1.2, 0.5, 0.56, 270, "tho"), B("phu", 1.0, 0.5, 0.5, 0)]),
    "phu_hon": ("am", [A("HO_DEN", 0.95, 0.5, 0.8, 0, "am"), B("phu", 1.15, 0.5, 0.44, -90)]),
    "phu_h": ("hoa", [A("NUI", 1.2, 0.5, 0.66, 0, "hoa"), tia(0.5, 0.92, "hoa", 0.07, 1.4), B("phu", 1.2, 0.5, 0.42, -75)]),
    "phu_che": ("hoa", [A("CHEM", 0.95, 0.4, 0.46, 30, "hoa"), A("CHEM", 0.95, 0.62, 0.56, 210, "hoa"), B("phu", 0.85, 0.32, 0.54, 60), B("phu", 0.85, 0.68, 0.54, 120, guong=True)]),
    "phu_don": ("tho", [A("NUI", 0.95, 0.68, 0.62, 0, "tho"), A("KIEM_KHI", 1.0, 0.5, 0.5, 20, "tho"), B("phu", 1.1, 0.42, 0.54, 25)]),
    "phu_lam": ("moc", [A("BAT_QUAI", 1.2, 0.5, 0.5, 0, "moc", mo=0.7), *vong("phu", 6, 0.32, 0.42)]),
    "phu_khai": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.42, 0, "hoa"), A("NUI", 1.2, 0.5, 0.78, 0, "tho"), B("phu", 0.6, 0.2, 0.44, -90), B("phu", 0.6, 0.8, 0.44, -90), B("phu", 1.25, 0.5, 0.46, -90)]),
    # Côn: vòng côn hoa, sóng tròn
    "con_k": ("kim", [A("CHEM", 1.2, 0.5, 0.5, 0, "kim"), A("CHEM", 1.2, 0.5, 0.5, 180, "kim"), B("con", 1.05, 0.5, 0.5, X)]),
    "con_linh": ("hoa", [quang(0.78, 0.24, "hoa", 0.16, 1.5), quang(0.86, 0.52, "hoa", 0.1, 1.4), quang(0.5, 0.16, "hoa", 0.1, 1.4), B("con", 1.1, 0.44, 0.58, X)]),
    "con_the": ("thuy", [A("BAT_QUAI", 1.2, 0.5, 0.5, 0, "thuy", mo=0.75), B("con", 1.0, 0.5, 0.5, 60), B("con", 1.0, 0.5, 0.5, 120)]),
    "con_hon": ("loi", [A("HO_DEN", 0.8, 0.72, 0.28, 0, "loi"), tia(0.72, 0.36, "loi", 0.04, 1.2), B("con", 1.1, 0.42, 0.6, X)]),
    "con_h": ("kim", [A("NHAT", 1.1, 0.5, 0.5, 0, "kim", mo=0.8), B("con", 1.1, 0.5, 0.5, 0), B("con", 1.1, 0.5, 0.5, 60), B("con", 1.1, 0.5, 0.5, 120)]),
    "con_hoa": ("phong", [A("CHEM", 0.95, 0.32, 0.4, 0, "phong"), A("CHEM", 0.95, 0.68, 0.64, 180, "phong"), B("con", 0.7, 0.32, 0.4, 30), B("con", 0.7, 0.68, 0.64, 30)]),
    "con_dai": ("tho", [A("KIEM_KHI", 1.2, 0.5, 0.36, 10, "tho"), A("SONG", 1.1, 0.5, 0.8, 0, "tho", mo=0.8), B("con", 1.25, 0.5, 0.52, 12)]),
    "con_vien": ("moc", [A("SEN", 1.0, 0.5, 0.52, 0, "moc", mo=0.9), *vong("con", 6, 0.3, 0.44)]),
    "con_thien": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "kim"), *vong("con", 8, 0.36, 0.3), B("con", 0.9, 0.5, 0.5, X), B("con", 0.9, 0.5, 0.5, 135)]),
    # Kích: chiến tướng, móc ngạnh, xung phong
    "kich_k": ("hoa", [A("KIEM_KHI", 1.1, 0.64, 0.36, 40, "hoa"), B("kich", 1.15, 0.48, 0.54, X)]),
    "kich_linh": ("bang", [tia(0.6, 0.62, "bang", 0.05, 1.3, 78), B("kich", 1.2, 0.5, 0.42, 12), A("CHEM", 0.75, 0.66, 0.7, 200, "bang")]),
    "kich_the": ("hoa", [A("PHUONG", 1.15, 0.52, 0.42, 0, "hoa"), B("kich", 1.05, 0.5, 0.64, 20)]),
    "kich_hon": ("am", [A("HO_DEN", 0.95, 0.3, 0.68, 0, "am"), A("CHEM", 0.9, 0.62, 0.4, 150, "am"), B("kich", 1.05, 0.52, 0.48, 225)]),
    "kich_h": ("kim", [A("KIM_THAN", 1.25, 0.5, 0.44), B("kich", 1.15, 0.5, 0.58, X)]),
    "kich_moc": ("bang", [A("TRANG", 0.95, 0.56, 0.38), A("CHEM", 1.0, 0.5, 0.5, 200, "bang"), B("kich", 1.05, 0.48, 0.56, 70)]),
    "kich_xung": ("phong", [A("KIEM_KHI", 0.95, 0.5, 0.3, 0, "hoa"), A("KIEM_KHI", 0.95, 0.5, 0.74, 0, "phong"), B("kich", 1.25, 0.5, 0.52, 0)]),
    "kich_tran": ("tho", [A("BAT_QUAI", 1.15, 0.5, 0.5, 0, "tho", mo=0.75), *vong("kich", 4, 0.27, 0.56, 45)]),
    "kich_tuong": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "loi"), A("MA_THAN", 1.1, 0.5, 0.4, 0, "hoa", mo=0.9), B("kich", 1.05, 0.28, 0.6, 70), B("kich", 1.05, 0.72, 0.6, 110, guong=True)]),
    # Đinh ba: sóng, xoáy nước, ba mũi
    "dinhba_k": ("thuy", [A("SONG", 1.1, 0.5, 0.74, 0, "thuy"), B("dinhba", 1.12, 0.5, 0.48, X)]),
    "dinhba_linh": ("thuy", [tia(0.78, 0.3, "thuy", 0.02, 1.3, 62), tia(0.86, 0.5, "thuy", 0.02, 1.3, 62), tia(0.94, 0.7, "thuy", 0.02, 1.3, 62), B("dinhba", 1.15, 0.5, 0.52, 28)]),
    "dinhba_the": ("bang", [A("CHEM", 1.2, 0.5, 0.5, 0, "bang"), A("SONG", 1.1, 0.5, 0.78, 0, "bang"), B("dinhba", 1.0, 0.5, 0.46, 90)]),
    "dinhba_hon": ("am", [A("HO_DEN", 1.25, 0.5, 0.56, 0, "thuy"), B("dinhba", 1.0, 0.5, 0.4, -90)]),
    "dinhba_h": ("thuy", [A("RONG_NUOC", 1.3, 0.5, 0.46, 0, "thuy"), B("dinhba", 1.1, 0.5, 0.58, 60)]),
    "dinhba_ba": ("bang", [B("dinhba", 0.85, 0.26, 0.54, 90), B("dinhba", 0.85, 0.74, 0.54, 90), A("KIEM_KHI", 0.9, 0.5, 0.3, 90, "bang"), B("dinhba", 1.0, 0.5, 0.48, 90)]),
    "dinhba_xoay": ("phong", [A("HO_DEN", 0.7, 0.28, 0.32, 0, "thuy"), A("HO_DEN", 0.7, 0.74, 0.36, 0, "thuy"), A("HO_DEN", 0.8, 0.5, 0.74, 0, "thuy"), B("dinhba", 0.95, 0.5, 0.5, X)]),
    "dinhba_trieu": ("thuy", [A("SONG", 1.3, 0.5, 0.5, 0, "thuy"), *vong("dinhba", 5, 0.29, 0.48)]),
    "dinhba_hai": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.4, 0, "thuy"), A("SONG", 1.3, 0.5, 0.74, 0, "thuy"), *[B("dinhba", 0.62, 0.14 + 0.72 * i, 0.5, 90) for i in range(2)], B("dinhba", 1.2, 0.5, 0.48, 90)]),
}

if __name__ == "__main__":
    ra = Path(sys.argv[1])
    ra.mkdir(parents=True, exist_ok=True)
    for i, (ma, (he, lop)) in enumerate(CHIEU.items()):
        ghep(he, lop, 300 + i).save(ra / f"{ma}.png")
    print(len(CHIEU), "chiêu")
