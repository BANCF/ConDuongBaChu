"""Năm khu Tinh Không Cổ Chiến Trường (T97, docs/104) cho khu_moi.py: vùng Hóa Thần tới Độ Kiếp, mảnh chiến trường cổ trôi giữa trời sao.

  python cong-cu/hinh/khu_moi.py ct --xem
"""
import math

import numpy as np

from khu_buoc_hai import do_dac
from khu_hoang_sa import CAT
from khu_moi import Khu, hx
from khu_phu_chau import SAO_DEM, bien_may, bui_sao, troi_noi
from khu_u_nguyen import CHIEU, DEM, den_duong, quang_den, tran, ve_tran

THU_MUC = "tinh-khong"
HINH_QUAI = {
    "toai_giap": "m/khoi_loi",
    "tan_kiem": "m/anh_khach",
    "tinh_thu": "m/scorp",
    "kiem_chu": "m/ngoc_tuong",
    "tinh_ngu": "m/duong",
    "ham_dang": "m/sua",
    "tram_thu": "m/jiangshi",
    "ham_linh": "m/dien_vuong",
    "cot_ung": "m/phi_yeu",
    "tuy_hoa": "m/u_hon",
    "cot_ve": "m/golem",
    "cot_hon": "b/atula",
    "kiep_diep": "m/nga",
    "thien_khao": "m/wolf",
    "mon_khoi": "m/ogre",
    "mon_tuong": "m/nga_mau",
}

# Năm bảng màu riêng cho năm khu: trạm ấm, đồng giáp rỉ, biển sương hạm, núi xương trắng, cổng sét tím
TRAM = dict(
    DEM,
    g=["#46424d", "#55505e", "#665f70", "#7a7284"],
    tuft="#322e3c",
    hi="#d8b67a",
    d=["#5a4a42", "#6e5a4e", "#846d5e"],
    s=["#4a4856", "#646072", "#827d92", "#a6a0b6"],
    dot=["#ffcf78", "#b8d6ff"],
    moss="#6e6478",
    vien="#090814",
    go=["#4a3528", "#694c38", "#88664c", "#ab8464"],
)
GIAP = dict(
    CAT,
    g=["#58413a", "#694e44", "#7b5c4f", "#8e6d5c"],
    tuft="#3c2b28",
    hi="#c88d58",
    d=["#4e3a34", "#624a42", "#785d52"],
    s=["#48464e", "#625e66", "#7e7880", "#9e979e"],
    dot=["#d89a5c", "#a8b4c8"],
    moss="#6c5244",
    vien="#100a0e",
    go=["#3c2b24", "#584036", "#74574a", "#947464"],
)
HAM = dict(
    DEM,
    g=["#283746", "#334658", "#40566b", "#4f6880"],
    tuft="#1b2634",
    hi="#7cc8e8",
    d=["#2a3342", "#384354", "#48566a"],
    s=["#304052", "#465a70", "#607890", "#829cb4"],
    dot=["#82d8ff", "#d8ecff"],
    moss="#3c5e6c",
    vien="#060c18",
    go=["#26303c", "#3b4958", "#526476", "#6f8498"],
)
COT = dict(
    CAT,
    g=["#6b6660", "#7c766e", "#8f887e", "#a49c90"],
    tuft="#4a4644",
    hi="#9ae8c4",
    d=["#56514e", "#68625e", "#7c7570"],
    s=["#6c6862", "#88827a", "#a69f96", "#c6bfb4"],
    dot=["#9af4c8", "#e8e0cc"],
    moss="#6a7a70",
    vien="#12101a",
    go=["#4e463e", "#6b6156", "#887c6e", "#a89b8c"],
)
MON = dict(
    CHIEU,
    g=["#2c2444", "#382e56", "#463a6c", "#584a84"],
    tuft="#1d1832",
    hi="#b898ff",
    d=["#342c4c", "#443a60", "#564a76"],
    s=["#3a3458", "#524a74", "#6e6494", "#9288b8"],
    dot=["#c8a4ff", "#ffe69c"],
    moss="#5a4e86",
    vien="#050410",
    go=["#2b223c", "#44385c", "#5e507c", "#7e6e9e"],
)

SAO_GIAP = ("#09060e", "#140e1c", "#20172b", "#32243e", "#4e3958")
SAO_HAM = ("#040a14", "#091526", "#10243d", "#1c395c", "#2e5782")
SAO_COT = ("#090810", "#141220", "#221f34", "#35314d", "#504a6e")
SAO_MON = ("#060412", "#110a28", "#1f1444", "#34226a", "#583da0")


def loai_ht(k, kieu, loai, ma, realm, *ds, nep=("dao", "ngu"), every=16):
    """Nhiều bãi Hóa Thần tới Độ Kiếp cùng loài: (n, x, y, r, kỳ)."""
    for i, (n, x, y, r, st) in enumerate(ds):
        k.bai(f"{ma}_{i + 1}", kieu, loai, n, x, y, r, st, nep[i % len(nep)], every, realm=realm)


def vong_lac(k, x, y, R=64, mau="#e6be6c"):
    """Vòng khắc thước đo dưới quả lắc cân bằng ở giữa khoang Tàn Tinh Trạm."""
    cx, cy = k.px(x, y)
    d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / 1.6
    th = np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
    m = d < R
    k.a[m] = k.a[m] * 0.8 + hx("#2a2636") * 0.2
    ln = m & ((np.abs(d - R + 1.5) < 1.3) | (np.abs(d - R * 0.55) < 1.0) | (np.abs(d - 10) < 1.4))
    ln |= m & (d > R * 0.55) & (np.abs(((th * 8 / math.pi) % 2) - 1) < 0.14)
    k.a[ln] = k.a[ln] * 0.35 + hx(mau) * 0.65


# ================================================================ Tàn Tinh Trạm (bố cục VÒNG)
def ct_tram():
    k = Khu(
        "ct_tram",
        "Tàn Tinh Trạm",
        "sao",
        1200,
        960,
        9601,
        TRAM,
        "Khu 1 Tinh Không Cổ Chiến Trường: Tàn Tinh Trạm, trạm nghỉ dựng trong bụng một chiến hạm gãy, đèn ấm rải quanh boong vòng giữa trời sao.",
        amb=0xD4C8DC,
        vien=["sao_roi_nho", "boulder_den", "cairn", "sao_roi_nho"],
        deco=["gravel", "bones", "gravel"],
    )
    k.safe, k.spawn = (600, 480, 460), (600, 548)
    k.cong("ra", 92, 480, "pc_nhai", "sao")
    k.cong("dong", 1108, 480, "ct_giap", "tay")
    k.nuoc(
        (
            "tru",
            ("e", 600, 480, 410, 365),
            ("e", 105, 480, 75, 102),
            ("e", 1095, 480, 75, 102),
        ),
        lac=24,
    )
    k.kho(("hcn", 40, 420, 165, 540), ("hcn", 1035, 420, 1160, 540))
    k.cau(155, 480, 215, 480, 56, "go")
    k.cau(985, 480, 1045, 480, 56, "go")
    vong = [
        (600, 315),
        (735, 345),
        (810, 430),
        (810, 530),
        (735, 615),
        (600, 645),
        (465, 615),
        (390, 530),
        (390, 430),
        (465, 345),
        (600, 315),
    ]
    k.duong(vong, 44, "da")
    k.duong([(60, 480), (390, 480), (495, 480)], 46, "da")
    k.duong([(705, 480), (810, 480), (1140, 480)], 46, "da")
    k.duong([(600, 255), (600, 480), (600, 705)], 44, "da")
    k.san(600, 480, 112, 82, "da")
    tran(k, 600, 712)
    k.spots.append(dict(id="linh_tuyen", x=600, y=422, r=44))
    do_dac(
        k,
        [
            ("tcommand", 600, 205),
            ("hai_dang", 768, 240),
            ("tsmith", 868, 355),
            ("tlibrary", 332, 355),
            ("tdabao", 868, 605),
            ("tinn", 332, 605),
            ("tteahouse", 432, 240),
            ("thut_xam", 432, 720),
            ("thut_xam", 768, 720),
            ("tlookout", 260, 405),
            ("tlookout", 940, 405),
            ("tlookout", 260, 555),
            ("tlookout", 940, 555),
            ("vcamp", 505, 520),
            ("vcamp", 695, 520),
            ("vboard", 672, 435),
            ("vwell", 522, 435),
            ("vrack", 922, 365),
            ("vbarrel", 912, 412),
            ("vchest", 918, 595),
            ("vbasket", 815, 650),
            ("vtable", 385, 645),
            ("vbench", 418, 655),
            ("vcart", 282, 442),
            ("vbanner", 548, 240),
            ("vbanner", 652, 240),
            ("vsign", 136, 435),
            ("vsign", 1064, 435),
            ("moc_duong", 136, 525),
            ("moc_duong", 1064, 525),
            ("lamp", 118, 435),
            ("lamp", 118, 525),
            ("lamp", 1082, 435),
            ("lamp", 1082, 525),
            ("lamp", 520, 390),
            ("lamp", 680, 390),
            ("lamp", 520, 565),
            ("lamp", 680, 565),
            ("den_gio", 600, 785, 10),
            ("sao_roi_nho", 248, 518, 8),
            ("sao_roi_nho", 952, 518, 8),
        ],
    )
    den_duong(k, vong, 96, 28, 2, "vlantern")
    k.nguoi("cohoaichu", "Cố Hoài Chu", "Hạm trưởng đời thứ bảy", 600, 260)
    k.nguoi("bangchuson", "Bàng Chú Sơn", "Thợ rèn vỏ hạm", 828, 395)
    k.nguoi("thamdieu", "Thẩm Diệu Ngôn", "Giữ sổ hạm", 372, 395)
    k.nguoi("tavanloi", "Tạ Vạn Lợi", "Chưởng quầy Đa Bảo Các", 828, 565)
    k.nguoi("chutieu", "Chu Tiểu Tinh", "Thợ sửa đèn hiệu", 372, 565)
    D = k.dan
    D("n/13", (245, 480), (335, 480))
    D("n/13", (865, 480), (955, 480))
    D("n/7", (490, 340), (600, 315), (710, 340))
    D("n/10", (490, 618), (600, 645))
    D("n/3", (810, 445), (810, 515))
    D("n/5", (390, 445), (390, 515))
    k.thu("s/6", (560, 355), (640, 355))
    k.thu("s/6", (280, 515))
    for q in [
        ("chi_huy", "Khoang chỉ huy", "dinh", 600, 205),
        ("lo_ren", "Lò rèn vỏ hạm", "ren", 868, 355),
        ("tang_kinh", "Tàng Kinh Các", "sach", 332, 355),
        ("da_bao", "Đa Bảo Các", "bao", 868, 605),
        ("hai_dang", "Đài hải đăng", "chua", 768, 240),
        ("quan_nghi", "Khoang nghỉ", "tro", 332, 605),
    ]:
        k.noi_chon(*q)
    k.tinh_nuoc()
    k.tinh_duong(0.7)
    troi_noi(k, 5, 0, False)
    k.rai([("vbarrel", 2), ("vbasket", 2), ("cairn", 1.4), ("sao_roi_nho", 1.2), ("boulder_den", 1), ("vbench", 1)], 34, 42, 12, nuoc=16)
    k.lop_nen(1.4, 0.11)
    k.manh(["#5c5268", "#6c6078"], 0.60, "n2", dam=0.5)
    k.ve_duong()
    vong_lac(k, 600, 480)
    ve_tran(k, "#96dcff")
    k.co(900, 900)
    k.bong_cay(None, 0.24)
    k.ve_cau()
    bien_may(k, SAO_DEM, ("#161426", "#26223c", "#3a3456", "#564e78"), 84, sao=True)
    bui_sao(k, 760)
    quang_den(k, 0.12)
    k.quang(772, 224, 110, "#9ae0ff", 0.24)
    k.quang(600, 480, 120, "#ffcf7c", 0.08)
    k.vien_toi(0.32)
    return k


# ================================================================ Táng Giáp Nguyên (bố cục DỌC)
def ct_giap():
    k = Khu(
        "ct_giap",
        "Táng Giáp Nguyên",
        "sao",
        1360,
        1060,
        9602,
        GIAP,
        "Tinh Không Cổ Chiến Trường, Hóa Thần: Táng Giáp Nguyên, đồng bằng giáp rỉ kéo dọc, cự kiếm cắm ngập đất như núi dẹt.",
        far=True,
        amb=0xD8C6BE,
        vien=["boulder", "ruins", "stele", "sao_roi_nho"],
        deco=["bones", "gravel", "skull", "gravel"],
    )
    k.spawn = (165, 220)
    k.cong("tay", 95, 220, "ct_tram", "dong")
    k.cong("nam", 920, 975, "ct_ham", "bac")
    truc = [(80, 220), (320, 225), (505, 245), (535, 480), (555, 745), (630, 885), (875, 925), (920, 995)]
    k.nuoc(
        (
            "tru",
            ("l", truc, 108),
            ("e", 330, 240, 175, 115),
            ("e", 550, 550, 162, 188),
            ("e", 820, 880, 198, 125),
            ("e", 640, 340, 74, 66),
            ("e", 1040, 330, 212, 166),
            ("e", 210, 760, 126, 112),
        ),
        lac=34,
    )
    k.kho(("hcn", 40, 165, 165, 275), ("hcn", 865, 915, 980, 1030))
    k.cau(680, 340, 845, 340, 56, "go")
    k.cau(305, 760, 470, 760, 64, "go")
    k.duong([(50, 220), (330, 232), (510, 250), (540, 480), (560, 755), (640, 885), (880, 925), (920, 1030)], 46)
    k.duong([(525, 340), (680, 340), (845, 340), (1040, 330)], 44)
    k.duong([(555, 760), (445, 760), (320, 760), (210, 760)], 42)
    k.san(1040, 330, 145, 104, "da")
    k.bai("vuong", "truc", "kiem_chu", 1, 1050, 330, 32, 4, "canh", 120, realm=5)
    loai_ht(k, "truc", "toai_giap", "giap", 5, (4, 520, 385, 42, 1), (4, 595, 580, 42, 2), (4, 920, 430, 40, 3), (4, 675, 865, 42, 4), nep=("canh", "dao"), every=18)
    loai_ht(k, "da", "tan_kiem", "kiem", 5, (5, 490, 225, 40, 1), (5, 485, 540, 42, 2), (5, 550, 710, 42, 3), (5, 1130, 230, 40, 4))
    loai_ht(k, "den", "tinh_thu", "thu", 5, (5, 620, 480, 40, 1), (5, 425, 640, 38, 2), (5, 585, 845, 40, 3), (5, 955, 225, 38, 4))
    do_dac(
        k,
        [
            # hàng cự kiếm & bia đá cắm nghiêng tạo cảnh đồng giáp rỉ
            ("stele", 370, 295),
            ("cot_trang_gay", 432, 175),
            ("cot_rong_gay", 625, 290),
            ("stele", 460, 455),
            ("cot_rong_gay", 648, 635),
            ("stele", 475, 645),
            ("cot_trang_gay", 755, 815),
            ("stele", 845, 810),
            ("cot_rong_gay", 925, 260),
            ("cot_rong_gay", 1165, 415),
            ("stele", 1040, 212),
            ("statue", 955, 330),
            ("statue", 1145, 330),
            ("ruins", 1040, 452),
            ("ruins", 448, 325),
            ("ruins", 662, 540),
            ("ruins", 842, 955),
            ("vtent", 242, 155),
            ("vcamp", 292, 175),
            ("vrack", 220, 198),
            ("vchest", 142, 755),
            ("vchest", 1175, 305),
            ("vsign", 162, 175),
            ("vsign", 865, 950),
            ("lamp", 132, 172),
            ("lamp", 132, 268),
            ("lamp", 865, 975),
            ("lamp", 972, 975),
            ("moc_duong_gay", 442, 265),
            ("moc_duong_gay", 612, 775),
            ("grave", 185, 705),
            ("grave", 248, 825),
            ("skull", 1000, 390),
            ("bones", 1095, 280),
            ("skull", 505, 610),
            ("bones", 610, 420),
        ],
    )
    k.nguoi("khauthatkiem", "Khâu Thất Kiếm", "Kiếm khách nhặt mảnh kiếm", 268, 195)
    k.dan("n/13", (185, 220), (235, 220))
    k.thu("s/6", (330, 170))
    k.thu("s/6", (760, 880))
    k.tinh_nuoc()
    k.tinh_duong(1.0)
    troi_noi(k, 5, 0, False)
    k.rai(
        [("stele", 2.4), ("boulder", 3), ("ruins", 1.2), ("cot_trang_gay", 1.4), ("grave", 1.6), ("bones", 2.4), ("skull", 1.8), ("cairn", 1.8), ("sao_roi_nho", 1.2), ("spike", 1.2)],
        96,
        40,
        10,
        nuoc=16,
    )
    # cửa bí cảnh (T100): cần Bí cảnh lệnh của vùng, từ Hậu kỳ
    k.mo_cho(200, 745)
    k.cong("bc_kiem_lo", 200, 745, "bc_kiem_lo", "ra", need=dict(lenh="sao", realm=[5, 3]))
    k.dat("cot_rong_gay", 154, 725)
    k.dat("cot_rong_gay", 246, 725, fx=True)
    k.lop_nen(1.5, 0.13)
    k.manh(["#7a4c3a", "#8e5a44"], 0.59, "n2", dam=0.55)
    k.manh(["#524e58", "#625d68"], 0.65, "n3", dam=0.45)
    k.ve_duong()
    k.nut("#c87846", 0.005, "n3", ~k.wm)
    k.co(1400, 1200)
    k.bong_cay(None, 0.26)
    k.ve_cau()
    bien_may(k, SAO_GIAP, ("#281c1a", "#402c26", "#5a3f36", "#7a584a"), 86, sao=True)
    bui_sao(k, 720, ("#ffd898", "#ffecc4", "#c8d4f0"))
    quang_den(k, 0.15)
    k.quang(1050, 330, 140, "#e6b46c", 0.22)
    k.vien_toi(0.42)
    return k


# ================================================================ Trầm Hạm Hải (bố cục CHIA BA NHÁNH)
def ct_ham():
    k = Khu(
        "ct_ham",
        "Trầm Hạm Hải",
        "sao",
        1360,
        1060,
        9603,
        HAM,
        "Tinh Không Cổ Chiến Trường, Luyện Hư: Trầm Hạm Hải, biển sương sao tối chia ba nhánh xác chiến hạm lơ lửng.",
        far=True,
        fog=210,
        amb=0xB2C8E4,
        vien=["boulder_den", "sao_roi_nho", "snag_dam", "boulder_den"],
        deco=["gravel", "bones", "gravel"],
    )
    k.spawn = (620, 165)
    k.cong("bac", 620, 98, "ct_giap", "nam")
    k.cong("nam", 620, 975, "ct_cot", "bac")
    k.nuoc(
        (
            "tru",
            ("e", 620, 195, 210, 115),
            ("e", 240, 260, 138, 108),
            ("e", 215, 640, 138, 148),
            ("e", 620, 555, 168, 168),
            ("e", 620, 900, 192, 112),
            ("e", 1070, 420, 202, 196),
            ("e", 1040, 810, 162, 122),
        ),
        lac=30,
    )
    k.kho(("hcn", 560, 45, 680, 170), ("hcn", 560, 910, 680, 1025))
    # các cầu nối ba nhánh xác tàu (tất cả đều ngang hoặc dọc thẳng)
    k.cau(365, 235, 445, 235, 54, "go")
    k.cau(230, 355, 230, 510, 54, "go")
    k.cau(620, 295, 620, 405, 56, "go")
    k.cau(620, 705, 620, 805, 56, "go")
    k.cau(760, 510, 915, 510, 56, "go")
    k.cau(1060, 600, 1060, 705, 54, "go")
    k.cau(780, 865, 920, 865, 54, "go")
    k.duong([(620, 50), (620, 235), (620, 555), (620, 900), (620, 1030)], 46)
    k.duong([(620, 235), (445, 235), (240, 245), (230, 355), (230, 510), (215, 665)], 42)
    k.duong([(620, 510), (760, 510), (915, 510), (1070, 440), (1060, 600), (1060, 705), (1040, 845), (920, 865), (780, 865), (620, 880)], 44)
    k.san(1080, 440, 138, 106, "da")
    k.bai("vuong", "den", "ham_linh", 1, 1080, 445, 32, 4, "canh", 120, realm=6)
    loai_ht(k, "da", "tinh_ngu", "ngu", 6, (5, 255, 255, 40, 1), (5, 565, 505, 42, 2), (5, 1015, 795, 42, 3), (5, 215, 600, 40, 4))
    loai_ht(k, "den", "ham_dang", "dang", 6, (5, 695, 560, 42, 1), (5, 225, 710, 38, 2), (5, 980, 325, 40, 3), (5, 1115, 830, 40, 4))
    loai_ht(k, "truc", "tram_thu", "thuy", 6, (4, 585, 625, 40, 1), (4, 175, 275, 38, 2), (4, 1165, 535, 40, 3), (4, 960, 845, 40, 4), nep=("canh", "dao"), every=18)
    do_dac(
        k,
        [
            # xác chiến hạm, hải đăng vỡ và đèn hiệu sương sao
            ("xac_thuyen", 1145, 285),
            ("xac_thuyen", 165, 535),
            ("xac_thuyen", 525, 455),
            ("xac_thuyen", 1115, 745),
            ("xac_thuyen", 312, 198),
            ("snag_dam", 715, 645),
            ("hai_dang", 708, 438),
            ("den_gio", 1125, 365, 10),
            ("den_gio", 488, 220, 10),
            ("den_gio", 282, 575, 10),
            ("den_gio", 942, 748, 10),
            ("vtent", 498, 142),
            ("vcamp", 518, 188),
            ("vchest", 150, 720),
            ("vchest", 1185, 415),
            ("vbarrel", 285, 650),
            ("vbasket", 300, 668),
            ("vsign", 568, 138),
            ("vsign", 672, 930),
            ("lamp", 568, 96),
            ("lamp", 672, 96),
            ("lamp", 568, 975),
            ("lamp", 672, 975),
            ("vlantern", 448, 200),
            ("vlantern", 762, 475),
            ("vlantern", 912, 475),
            ("vlantern", 1020, 690),
            ("vlantern", 760, 838),
            ("sao_roi", 965, 495, 16),
            ("sao_roi", 520, 895, 16),
            ("da_sao", 1185, 475),
            ("da_sao", 520, 595),
            ("skull", 1040, 385),
            ("bones", 1135, 495),
        ],
    )
    k.nguoi("nghiemtu", "Nghiêm Tố Phong", "Thợ lặn sương sao", 535, 168)
    k.dan("n/13", (662, 155), (662, 205))
    k.thu("s/6", (505, 860))
    k.thu("s/6", (280, 315))
    k.tinh_nuoc()
    k.tinh_duong(1.0)
    troi_noi(k, 6, 0, False)
    k.rai(
        [("boulder_den", 3), ("sao_roi_nho", 2.4), ("da_sao", 1.4), ("vbarrel", 1.2), ("snag_dam", 1.4), ("bones", 1.4), ("skull", 1), ("cairn", 1.4)],
        84,
        42,
        10,
        nuoc=16,
    )
    # cửa bí cảnh (T100): cần Bí cảnh lệnh của vùng, từ Hậu kỳ
    k.mo_cho(752, 222)
    k.cong("bc_tinh_ngan", 752, 222, "bc_tinh_ngan", "ra", need=dict(lenh="sao", realm=[6, 3]))
    k.dat("da_sao", 706, 202)
    k.dat("da_sao", 798, 202, fx=True)
    k.lop_nen(1.5, 0.12)
    k.manh(["#264458", "#32566e"], 0.58, "n2", dam=0.55)
    k.manh(["#4a6c86", "#5c829e"], 0.65, "n3", dam=0.4)
    k.ve_duong()
    k.nut("#7ad0f8", 0.0045, "n2", ~k.wm)
    k.co(1100, 1100)
    k.bong_cay(None, 0.24)
    k.ve_cau()
    bien_may(k, SAO_HAM, ("#102030", "#1c334a", "#2b4a68", "#426a8e"), 88, sao=True)
    bui_sao(k, 800, ("#9ee6ff", "#dff4ff", "#ffe8a4"))
    for p in k.props:
        if p["f"] in ("den_gio", "hai_dang", "sao_roi", "da_sao"):
            k.quang(p["x"], p["y"], 62 if p["f"] in ("hai_dang", "sao_roi") else 46, "#78d4ff", 0.34)
    quang_den(k, 0.14)
    k.quang(1080, 445, 145, "#82d8ff", 0.24)
    k.vien_toi(0.46)
    return k


# ================================================================ Cự Cốt Lĩnh (bố cục XOẮN)
def ct_cot():
    k = Khu(
        "ct_cot",
        "Cự Cốt Lĩnh",
        "sao",
        1360,
        1060,
        9604,
        COT,
        "Tinh Không Cổ Chiến Trường, Hợp Thể: Cự Cốt Lĩnh, dãy núi là bộ xương người khổng lồ uốn thành đường xoắn vào lồng ngực.",
        far=True,
        amb=0xD8D4D8,
        vien=["boulder", "suon_cat", "bones", "cairn"],
        deco=["bones", "gravel", "skull", "gravel"],
    )
    k.spawn = (620, 165)
    k.cong("bac", 620, 98, "ct_ham", "nam")
    k.cong("dong", 1268, 220, "ct_mon", "ra", need=dict(realm=[8, 1]))
    xoan = [
        (620, 90),
        (430, 150),
        (215, 255),
        (165, 510),
        (225, 795),
        (495, 920),
        (840, 905),
        (1055, 725),
        (1060, 445),
        (955, 285),
        (765, 275),
        (665, 385),
        (665, 530),
    ]
    ra_mon = [(955, 285), (1120, 235), (1295, 220)]
    k.nuoc(
        (
            "tru",
            ("l", xoan, 102),
            ("l", ra_mon, 78),
            ("e", 665, 540, 195, 155),
            ("e", 965, 845, 95, 82),
            ("e", 1185, 865, 112, 96),
        ),
        lac=30,
    )
    k.kho(("hcn", 560, 45, 680, 165), ("hcn", 1200, 165, 1320, 275))
    k.cau(995, 865, 1095, 865, 52, "go")
    k.duong(xoan, 44)
    k.duong(ra_mon, 44)
    k.duong([(955, 865), (995, 865), (1095, 865), (1185, 865)], 40)
    k.san(665, 540, 140, 106, "da")
    k.bai("vuong", "truc", "cot_hon", 1, 665, 545, 34, 4, "canh", 120, realm=7)
    loai_ht(k, "da", "cot_ung", "ung", 7, (5, 205, 285, 40, 1), (5, 215, 770, 42, 2), (5, 1060, 520, 42, 3), (5, 1190, 865, 38, 4))
    loai_ht(k, "den", "tuy_hoa", "tuy", 7, (5, 165, 500, 42, 1), (5, 520, 920, 42, 2), (5, 945, 800, 42, 3), (5, 845, 275, 40, 4))
    loai_ht(k, "truc", "cot_ve", "ve", 7, (4, 320, 865, 42, 1), (4, 740, 915, 42, 2), (4, 1055, 670, 42, 3), (4, 990, 340, 40, 4), nep=("canh", "dao"), every=18)
    do_dac(
        k,
        [
            # hàng xương sườn khổng lồ và sọ cổ dọc sống lưng xoắn
            ("so_rong", 545, 435, 34),
            ("suon", 505, 510),
            ("suon", 818, 468),
            ("suon", 505, 595),
            ("suon", 825, 585),
            ("suon", 565, 650),
            ("suon", 765, 650),
            ("suon_cat", 340, 145),
            ("suon_cat", 122, 365),
            ("suon_cat", 118, 635),
            ("suon_cat", 395, 965),
            ("suon_cat", 650, 972),
            ("suon_cat", 1125, 590),
            ("suon_cat", 1118, 395),
            ("suon", 230, 420),
            ("suon", 610, 875),
            ("suon", 1015, 595),
            ("dau_kinh", 665, 488, 0),
            ("altar", 772, 438),
            ("vtent", 500, 125),
            ("vcamp", 515, 198),
            ("vchest", 1242, 860),
            ("vchest", 555, 520),
            ("vsign", 570, 128),
            ("vsign", 1218, 175),
            ("lamp", 568, 96),
            ("lamp", 672, 96),
            ("lamp", 1228, 172),
            ("lamp", 1228, 268),
            ("quartz", 590, 505),
            ("quartz", 740, 505),
            ("quartz", 590, 600),
            ("quartz", 740, 600),
            ("skull", 625, 610),
            ("bones", 705, 610),
            ("skull", 1135, 820),
            ("bones", 1215, 910),
        ],
    )
    k.nguoi("phothanhcot", "Phó Thanh Cốt", "Y tu nghiên cứu xương cổ", 540, 168)
    k.dan("n/12", (590, 155), (655, 155))
    k.thu("s/6", (425, 200))
    k.thu("s/6", (890, 875))
    k.tinh_nuoc()
    k.tinh_duong(1.0)
    troi_noi(k, 5, 0, False)
    k.rai(
        [("suon_cat", 2.2), ("boulder", 2.6), ("bones", 3.2), ("skull", 2.4), ("cairn", 1.8), ("quartz", 1.2), ("grave", 1), ("snag", 1)],
        90,
        40,
        10,
        nuoc=16,
    )
    # cửa bí cảnh (T100): cần Bí cảnh lệnh của vùng, từ Hậu kỳ
    k.mo_cho(395, 180)
    k.cong("bc_tuy_cung", 395, 180, "bc_tuy_cung", "ra", need=dict(lenh="sao", realm=[7, 3]))
    k.dat("suon", 349, 160)
    k.dat("suon", 441, 160, fx=True)
    k.lop_nen(1.5, 0.12)
    k.manh(["#8e867c", "#9e968a"], 0.58, "n2", dam=0.55)
    k.manh(["#54625e", "#647470"], 0.66, "n3", dam=0.4)
    k.ve_duong()
    k.nut("#96e8c2", 0.0045, "n3", ~k.wm)
    k.co(1100, 1200)
    k.bong_cay(None, 0.25)
    k.ve_cau()
    bien_may(k, SAO_COT, ("#262432", "#3e3a4c", "#585266", "#787086"), 88, sao=True)
    bui_sao(k, 740, ("#b8ffe0", "#f4eedc", "#c8c2ff"))
    for p in k.props:
        if p["f"] == "quartz":
            k.quang(p["x"], p["y"], 52, "#8ef2c4", 0.34)
    quang_den(k, 0.15)
    k.quang(665, 540, 150, "#96f4ca", 0.12)
    k.vien_toi(0.42)
    return k


# ================================================================ Đoạn Thiên Môn (bố cục MỘT TRỤC LÊN CỔNG)
def ct_mon():
    k = Khu(
        "ct_mon",
        "Đoạn Thiên Môn",
        "sao",
        1200,
        960,
        9605,
        MON,
        "Khu hiểm Tinh Không Cổ Chiến Trường, Độ Kiếp: Đoạn Thiên Môn, một trục đá cổ đi thẳng lên cánh cổng trời vỡ đôi giữa lưới sét tím.",
        hiem=True,
        amb=0xB8A8E8,
        vien=["spike_den", "boulder_den", "tru_loi", "sao_roi_nho"],
        deco=["gravel", "bones", "gravel"],
    )
    k.spawn = (600, 835)
    k.cong("ra", 600, 895, "ct_cot", "dong")
    k.nuoc(
        (
            "tru",
            ("e", 600, 830, 212, 105),
            ("e", 600, 560, 226, 106),
            ("e", 175, 560, 116, 106),
            ("e", 1025, 560, 116, 106),
            ("e", 600, 245, 276, 160),
        ),
        lac=24,
    )
    k.kho(("hcn", 535, 825, 665, 935))
    k.cau(600, 645, 600, 745, 58, "go")
    k.cau(600, 385, 600, 470, 58, "go")
    k.cau(275, 560, 390, 560, 54, "go")
    k.cau(810, 560, 925, 560, 54, "go")
    k.duong([(600, 940), (600, 830), (600, 560), (600, 245)], 46, "da")
    k.duong([(175, 560), (600, 560), (1025, 560)], 44, "da")
    k.san(600, 255, 195, 114, "da")
    k.bai("vuong", "den", "mon_tuong", 1, 600, 265, 32, 4, "canh", 120, realm=8)
    loai_ht(k, "den", "kiep_diep", "diep", 8, (5, 465, 550, 40, 2), (5, 735, 550, 40, 3), (5, 425, 255, 38, 4), nep=("dao",), every=18)
    loai_ht(k, "da", "thien_khao", "khao", 8, (4, 190, 560, 38, 2), (4, 1010, 560, 38, 3), (4, 775, 255, 38, 4), nep=("dao", "ngu"), every=18)
    loai_ht(k, "truc", "mon_khoi", "khoi", 8, (3, 600, 560, 42, 2), (3, 465, 325, 38, 3), (3, 735, 325, 38, 4), nep=("canh",), every=22)
    do_dac(
        k,
        [
            # cánh cổng trời vỡ đôi ở đỉnh trục bắc
            ("cong_ngoc", 600, 152, 0),
            ("khe_troi", 600, 178, 0),
            ("cot_trang_gay", 495, 165),
            ("cot_trang_gay", 705, 165),
            ("tru_loi", 435, 185),
            ("tru_loi", 765, 185),
            ("tru_loi", 495, 380),
            ("tru_loi", 705, 380),
            ("tru_loi", 522, 488),
            ("tru_loi", 678, 488),
            ("tru_loi", 522, 628),
            ("tru_loi", 678, 628),
            ("tru_loi", 488, 790),
            ("tru_loi", 712, 790),
            ("tru_loi", 145, 495),
            ("tru_loi", 1055, 495),
            ("shrine", 125, 615),
            ("ruins", 1075, 615),
            ("vchest", 105, 555),
            ("vchest", 1095, 555),
            ("stele", 545, 200),
            ("stele", 655, 200),
            ("sao_roi", 375, 225, 16),
            ("sao_roi", 825, 225, 16),
            ("da_sao", 432, 625),
            ("da_sao", 768, 625),
            ("lamp", 548, 868),
            ("lamp", 652, 868),
            ("vsign", 548, 818),
            ("skull", 550, 345),
            ("bones", 650, 345),
        ],
    )
    k.thu("s/6", (520, 825))
    k.thu("s/6", (680, 825))
    k.tinh_nuoc()
    k.tinh_duong(0.6)
    troi_noi(k, 4, 0, False)
    k.rai(
        [("spike_den", 3), ("boulder_den", 3), ("sao_roi_nho", 2), ("quartz", 1.8), ("cairn", 1.4), ("bones", 1.2), ("skull", 1)],
        54,
        40,
        10,
        nuoc=16,
    )
    # cửa bí cảnh (T100): cần Bí cảnh lệnh của vùng, từ Hậu kỳ
    k.mo_cho(478, 862)
    k.cong("bc_kiep_dai", 478, 862, "bc_kiep_dai", "ra", need=dict(lenh="sao", realm=[8, 3]))
    k.dat("tru_loi", 432, 842)
    k.dat("tru_loi", 524, 842, fx=True)
    k.lop_nen(1.5, 0.13)
    k.manh(["#4a3a76", "#5c4a8e"], 0.58, "n2", dam=0.55)
    k.manh(["#7660b0", "#8c76c8"], 0.66, "n3", dam=0.4)
    k.ve_duong()
    k.nut("#c49eff", 0.0055, "n2", ~k.wm)
    k.co(700, 1000)
    k.bong_cay(None, 0.22)
    k.ve_cau()
    bien_may(k, SAO_MON, ("#140e28", "#241a46", "#3a2a6c", "#584496"), 90, sao=True, chop="#b892ff")
    bui_sao(k, 860, ("#d4b4ff", "#ffe8a4", "#a8dcff"))
    for p in k.props:
        if p["f"] in ("tru_loi", "quartz", "sao_roi", "khe_troi"):
            k.quang(p["x"], p["y"], 165 if p["f"] == "khe_troi" else 54, "#b88cff", 0.36)
    quang_den(k, 0.15)
    k.quang(600, 265, 160, "#c8a4ff", 0.28)
    k.vien_toi(0.5)
    return k


KHU = dict(ct_tram=ct_tram, ct_giap=ct_giap, ct_ham=ct_ham, ct_cot=ct_cot, ct_mon=ct_mon)
