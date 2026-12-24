"""Khung thành lớn dùng chung cho bốn đại lục (T35, docs/42): tường thành, trục lớn, phố chợ, dãy nhà, dân đi lại.

Bốn thành cùng khung phố nhưng khác màu đất, kiểu nhà, thứ dựng giữa quảng trường, nước và cây; phần riêng nằm ở khu_mo_rong.py.
"""
import math

from khu_moi import Khu, la_nha
from khu_u_nguyen import tran, ve_tran

W, H, CX, CY = 1480, 1160, 740, 590
TX, TY = 940, 910  # chân Vấn Tâm Tháp


def khung(id, ten, vung, seed, mau, mo, **o):
    k = Khu(id, ten, vung, W, H, seed, mau, mo, city=True, **o)
    k.safe, k.spawn = (CX, CY, 560), (150, CY)
    # trục lớn dừng ở mép quảng trường, để dựng được vật giữa quảng trường mà không chắn đường
    k.duong([(0, CY), (420, CY), (606, CY)], 76, "da")
    k.duong([(874, CY), (1060, CY), (W, CY)], 76, "da")
    k.duong([(CX, 270), (CX, CY - 104)], 60, "da")
    k.duong([(CX, CY + 104), (CX, 1000)], 60, "da")
    vong = [(420, 380), (1060, 380), (1060, 800), (420, 800), (420, 380)]
    k.duong(vong, 50)
    k.san(CX, CY, 176, 128)
    k.san(CX, 284, 132, 56)
    k.duong([(420, 380), (420, 250)], 40)
    k.duong([(1060, 380), (1060, 250)], 40)
    k.duong([(420, 800), (420, 930)], 40)
    k.duong([(1060, 800), (1060, 930)], 40)
    # Vấn Tâm Tháp (T43) ở góc đông nam: sân nhỏ trước tháp, lối nối với phố bên và Truyền Tống Trận
    k.san(TX, TY + 34, 78, 42)
    k.duong([(1060, 930), (TX, TY + 34), (820, 944), (CX, 960)], 40)
    k.dat("van_tam_thap", TX, TY)
    k.cong("van_tam", TX, TY + 34, "vt_" + vung, "ra", need=dict(realm=[2, 1]))
    k.noi_chon("thap", "Vấn Tâm Tháp", "thap", TX, TY)
    for s in (-1, 1):
        k.dat("bia_tam", TX + s * 56, TY + 14, 8, fx=s > 0)
        k.dat("lamp", TX + s * 84, TY + 40, fx=s < 0, light=True)
    tran(k, CX, 906)
    k.spots.append(dict(id="linh_tuyen_thanh", x=CX, y=CY + 14, r=60))
    return k


def tuong(k, f="twall", ho=lambda x, y: False, doc="vwall"):
    """Tường bắc nam, vọng lâu bốn góc và hai cổng, tường dọc hai bên; ho(x, y) là chỗ để hở (kênh, cổng phụ)."""
    for i in range(19):
        x = 200 + i * 60
        for y in (128, 1050):
            if not ho(x, y):
                k.dat(f, x, y, 14)
    for x in (166, 1314):
        for y in [y for y in range(196, 1010, 25) if abs(y - CY) > 92]:
            if not ho(x, y):
                k.dat(doc, x, y, 10)
        for y in (138, 1048):
            k.dat("tturret", x, y, 22, fx=x > CX)
        for y in (CY - 78, CY + 84):
            k.dat("tturret", x, y, 22, fx=x > CX)
    for x in (212, 1268):
        k.dat("vbanner", x, CY - 58, fx=x > CX)
        k.dat("vbanner", x, CY + 62, fx=x > CX)


def nha_lon(k, ds):
    """Nhà có tên: (hình, x, y, tên trên bản đồ, ký hiệu)."""
    for i, (f, x, y, ten, icon) in enumerate(ds):
        k.dat(f, x, y, fx=x > CX and not f.startswith("tdabao"))
        if ten:
            k.noi_chon(f"n{i}", ten, icon, x, y)


def day_nha(k, kieu, bo=lambda x, y: False):
    """Sáu dãy nhà dân quanh vành phố; kieu là danh sách hình xoay vòng, bo(x, y) là chỗ chừa ra."""
    cho = []
    for x in (250, 336, 500, 584, 906, 990, 1140, 1230):
        cho.append((x, 306))
    for x in (236, 322, 506, 596, 884, 974, 1158, 1244):
        cho.append((x, 212))
    for x in (250, 336, 500, 584, 906, 990, 1140, 1230):
        cho.append((x, 884))
    for x in (236, 322, 506, 596, 884, 974, 1158, 1244):
        cho.append((x, 976))
    for y in (400, 480, 706, 790):
        cho += [(246, y), (340, y + 6), (1146, y + 6), (1238, y)]
    i = 0
    for x, y in cho:
        x, y = x + k.rs.randint(-9, 10), y + k.rs.randint(-8, 9)
        if bo(x, y) or 790 < x < 1036 and y > 850 or any(la_nha(p["f"]) and math.hypot(p["x"] - x, (p["y"] - y) * 1.2) < 70 for p in k.props):
            continue
        k.dat(kieu[i % len(kieu)], x, y, fx=k.rs.rand() < 0.5)
        i += 1
    return i


def cho_pho(k, sap=("tfood", "tcloth", "tawning", "tfish")):
    """Sạp hàng hai bên trục lớn, người bán đứng cạnh, hàng hóa bày trước sạp."""
    hang = ("vbarrel", "vbasket", "vwine", "vbasket")
    ban = ("n/2", "n/11", "n/10", "n/15", "n/3", "n/12")
    i = 0
    for y, dy in ((CY - 62, 22), (CY + 66, -20)):
        for x in (300, 366, 496, 556, 924, 984, 1116, 1180):
            k.dat(sap[i % len(sap)], x, y, fx=i % 2 == 1)
            k.dat(hang[i % 4], x + 25, y + (4 if dy > 0 else 6))
            if i % 2 == 0:
                k.dan(ban[(i // 2) % len(ban)], (x, y + dy))
            i += 1


def den_pho(k, f="lamp"):
    for i, x in enumerate((262, 400, 462, 590, 890, 1020, 1086, 1220)):
        k.dat(f, x, CY - 46, fx=i % 2 == 0, light=i % 2 == 0)
        k.dat(f, x, CY + 50, fx=i % 2 == 1, light=i % 2 == 1)
    for i, (x, y) in enumerate(((660, 346), (820, 346), (700, 700), (780, 700), (700, 830), (780, 830), (392, 350), (1088, 350), (392, 830), (1088, 830), (566, 408), (914, 408), (566, 828), (914, 828))):
        k.dat(f, x, y, light=i % 2 == 0)


def dan_pho(k):
    """Dân đi lại: lính gác cổng, trẻ con chạy quanh sân, người dạo vành phố, khách ở quảng trường."""
    D = k.dan
    for x in (190, 1290):
        D("n/13", (x, CY - 32), (x, CY - 14))
        D("n/13", (x, CY + 34), (x, CY + 16))
    D("n/8", (660, 640), (800, 650), (820, 560), (690, 540), cho=(0.2, 0.6), kind="tre")
    D("n/9", (830, 640), (700, 670), (640, 590), cho=(0.2, 0.6), kind="tre")
    D("n/8", (440, 800), (560, 800), (520, 796), cho=(0.2, 0.8), kind="tre")
    D("n/6", (420, 420), (420, 640), (420, 780))
    D("n/2", (460, 380), (620, 380), (560, 384))
    D("n/10", (1040, 380), (880, 380), (960, 384))
    D("n/3", (1060, 440), (1060, 700), (1060, 560))
    D("n/12", (1000, 800), (860, 800), (760, 806))
    D("n/11", (480, 804), (640, 800), (720, 798))
    D("n/7", (250, 590), (420, 584), (560, 596))
    D("n/15", (1230, 586), (1080, 598), (930, 584))
    D("n/6", (740, 330), (740, 440), (690, 480))
    D("n/4", (760, 720), (740, 800), (736, 850))
    D("n/2", (600, 600), (640, 612), cho=(3, 7))
    D("n/10", (872, 612), (840, 596), cho=(3, 7))
    D("n/12", (690, 306), (790, 306))
    D("n/3", (420, 850), (420, 910))
    D("n/7", (1060, 850), (1060, 916))
    D("n/11", (420, 340), (420, 270))
    D("n/15", (1060, 340), (1060, 270))
    D("n/13", (680, 262), (680, 280))
    D("n/13", (800, 262), (800, 280))
    D("n/4", (340, 586), (500, 600), (300, 600))
    D("n/16", (1130, 590), (970, 600), (1200, 604))


def do_dac(k, ds):
    for f, x, y in ds:
        k.dat(f, x, y, fx=x > CX, light=f in ("vcamp", "vlantern"))


__all__ = ["CX", "CY", "H", "W", "cho_pho", "dan_pho", "day_nha", "den_pho", "do_dac", "khung", "nha_lon", "tuong", "ve_tran"]
