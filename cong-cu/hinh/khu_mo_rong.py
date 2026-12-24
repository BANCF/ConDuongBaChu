"""Mười hai khu của lần mở rộng thứ hai cho khu_moi.py (T35 bước 1, docs/42): mỗi đại lục một thành lớn và hai khu Trúc Cơ.

  python cong-cu/hinh/khu_moi.py bt                 # ba khu mới của Băng Thiên
  python cong-cu/hinh/khu_moi.py un_thanh un_co     # vài khu
"""
import math

import numpy as np
from PIL import Image

from khu_hai_chau import BIEN, TIEU, TIM, VANG, buoc_cau, k_xa_bo, ngan_cat, thuyen, ven_ho
from khu_hoang_sa import CAT, THANH, XICH, XR, cat_lun, lo_chay, quang_lua
from khu_moi import UNIT, Khu, hx, tn
from khu_thanh import CX, CY, cho_pho, dan_pho, day_nha, den_pho, do_dac, khung, nha_lon, tuong
from khu_u_nguyen import CHIEU, DEM, RUNG, den_duong, la_truc, quang_den, tran, ve_tran

THU_MUC = "bang-thien"
THU = dict(bt_thanh="bang-thien", bt_linh="bang-thien", bt_ho="bang-thien", un_thanh="u-nguyen", un_co="u-nguyen", un_tu="u-nguyen",
           hs_kim="hoang-sa", hs_cot="hoang-sa", hs_hiep="hoang-sa", hc_thanh="hai-chau", hc_san="hai-chau", hc_loi="hai-chau")
HINH_QUAI = {"da": "m/wolf", "truc": "m/golem", "den": "m/demon", "bang_tru": "m/boar", "tuyet_nhan": "m/ogre", "bang_thi": "m/jiangshi", "ho_vuong": "m/fox",
             "co_hat": "m/scorp", "lam_tru": "m/boar", "thach_tang": "m/golem", "quy_vuong": "m/ogre", "sa_ngo": "m/ngo_cong", "sa_tru": "m/boar",
             "hoa_lang": "m/mantis", "viem_nhan_vuong": "m/ogre", "san_ho_yeu": "m/tree", "trieu_lang": "m/wolf", "loi_kinh": "m/mirror", "loi_chuong": "m/octo",
             "u_hon": "m/u_hon", "chieu_hon": "m/u_hon"}

TUYET = dict(
    g=["#8aa6bb", "#a5bece", "#c1d4df", "#dce8ec"], tuft="#7391a8", hi="#f4f9f9", d=["#64788e", "#768ca0", "#889eb0"],
    s=["#4d5a70", "#66758b", "#8090a4", "#a4b3c1"], w=["#3f7ea3", "#5c9cbb", "#86c0d2", "#d4eef2"], shore="#e9f4f5",
    dot=["#eef6f6", "#8aa6bb"], moss="#d5e3e8", vien="#33506c", go=["#46342c", "#66503f", "#836a54", "#a48a70"],
)
TUNG = dict(TUYET, g=["#7f9bb0", "#97b2c3", "#b2c9d6", "#cfdfe6"], d=["#6c6a72", "#807d84", "#959298"], vien="#24405a")
BANG = dict(TUYET, g=["#86a8c4", "#9dbdd4", "#b9d3e2", "#d6e7ee"], w=["#1d5478", "#2a6c90", "#4a92ae", "#bfe4ee"], vien="#1e3a58")
NAM = dict(RUNG, g=["#2a3d4a", "#33505a", "#3e6468", "#4d7a74"], tuft="#1e3040", hi="#74c4a8", d=["#4e4350", "#61535f", "#766872"],
           s=["#3c4654", "#535f6c", "#6d7a84", "#909c9e"], w=["#164a5c", "#1f6474", "#36868e", "#9ae6d4"], shore="#4c5a5c", dot=["#7ae8cc", "#c69af4"], moss="#4e8a78", vien="#0a1420")
CO_TU = dict(CHIEU, g=["#3a4440", "#46524a", "#536156", "#647464"], d=["#4e4a48", "#605b56", "#746e66"], s=["#4a4c54", "#62656c", "#7e8184", "#a09f9c"], vien="#10161e")
COT = dict(CAT, g=["#b48a58", "#c49a66", "#d2aa76", "#dfbb8a"], d=["#94703f", "#a8824e", "#bd975f"], vien="#46301c")


# ================================================================ Băng Thiên
def bt_thanh():
    k = khung("bt_thanh", "Hàn Nguyệt Thành", "tuyet", 5101, TUYET, "Thành lớn Băng Thiên: Hàn Nguyệt Thành, thành đá dưới tuyết, hồ băng góc đông nam, chợ da thú hai bên trục.",
              vien=["fir", "pine", "fir", "boulder"], deco=["gravel", "bui_tuyet", "gravel"])
    k.cong("tay", 85, CY, "bt_thon", "bac"); k.cong("dong", 1395, CY, "bt_linh", "tay")
    k.nuoc(("e", 1194, 930, 84, 62), lac=24)
    k.kho(("hcn", 0, 540, 1480, 640), ("hcn", 1020, 780, 1090, 990))
    k.dat("thap_bang", CX, CY - 18, 20); k.dat("altar", CX, 196, 14)
    nha_lon(k, [("thall", CX, 246 - 30, "Phủ thành chủ", "dinh"), ("tsmith", 500, 470, "Lò rèn", "ren"), ("tlibrary", 606, 452, "Tàng Kinh Các", "sach"), ("tdabao", 884, 452, "Đa Bảo Các", "bao"),
                ("tinn", 984, 470, "Nhà trọ", "tro"), ("tteahouse", 498, 728, "Quán trà", "tra"), ("ttavern", 606, 742, "Tửu lầu", "tuu"), ("tstage", 878, 742, "Sân khấu", "cho"), ("ttemple", 984, 728, "Hàn Nguyệt Miếu", "chua"),
                ("tstable", 250, 976 - 12, "Chuồng ngựa", "chuong"), ("ttower", 340, 226, "Vọng Tuyết Tháp", "thap"), ("tbarn", 1238, 226, "Kho lương", "kho")])
    k.props = [p for p in k.props if p["f"] != "altar"]
    tuong(k)
    day_nha(k, ["thut_tuyet", "thome", "thut_xam", "thome_xam", "thut_tuyet", "thut_nau"], lambda x, y: ((x - 1196) / 150) ** 2 + ((y - 930) / 104) ** 2 < 1)
    cho_pho(k); den_pho(k); den_duong(k, [(740, 380), (740, 470)], 60, 38, 1)
    do_dac(k, [("statue", 660, 262), ("statue", 820, 262), ("vbanner", 640, 226), ("vbanner", 840, 226), ("vdrum", 676, 226), ("vdrum", 804, 226), ("vwell", 640, 660), ("vboard", 846, 664), ("vcamp", 660, 520), ("vcamp", 826, 518),
               ("vrack", 462, 500), ("vdummy", 454, 440), ("vdummy", 470, 420), ("vtable", 460, 760), ("vbench", 484, 768), ("vtable", 574, 778), ("vwine", 640, 776), ("vbench", 850, 780), ("vbench", 880, 784), ("vbench", 910, 780),
               ("tripod", 946, 756), ("tripod", 1022, 756), ("vhay", 214, 930), ("vhay", 290, 1000), ("vcart", 1210, 260), ("vbarrel", 1180, 246), ("vtable", 1096, 868), ("luoi", 1100, 1000), ("vsign", 226, 640), ("stele", 640, 540), ("stele", 840, 540)])
    nguoi = [("hannguyet", "Hàn Nguyệt Dao", "Thành chủ Hàn Nguyệt Thành", CX, 268), ("thietvosuong", "Thiết Vô Sương", "Thợ rèn", 500, 512), ("tongiaosinh", "Tống giáo sinh", "Giữ Tàng Kinh Các", 606, 494),
             ("kimtamthap", "Kim Tam Thập", "Chưởng quầy Đa Bảo Các", 884, 494), ("lacbattuyet", "Lạc Bất Tuyết", "Kể chuyện ở tửu lầu", 606, 786), ("hanchieudung", "Hàn Chiêu Dung", "Tiếp dẫn tông môn", 886, 668)]
    for n in nguoi:
        k.nguoi(*n)
    dan_pho(k)
    for a, p in (("s/21", [(262, 1006)]), ("s/22", [(222, 1000)]), ("s/3", [(560, 890), (590, 900)]), ("s/11", [(1010, 306 + 30), (1040, 350)]), ("s/0", [(690, 560)]), ("s/12", [(460, 850)]), ("s/10", [(900, 940), (930, 950)]), ("s/2", [(1360, 300), (1380, 330)]), ("s/7", [(110, 860)])):
        k.thu(a, *p, shy=None if a in ("s/21", "s/22") else 90)
    k.tinh_nuoc(); k.tinh_duong(0.7)
    trong_ = lambda x, y: 180 < x < 1300 and 150 < y < 1030
    k.rai([("fir", 5), ("fir_nho", 3), ("pine", 3), ("boulder", 1.4), ("bui_tuyet", 2), ("snag", 1), ("log", 0.8)], 66, 34, 10, lambda x, y: not trong_(x, y))
    k.rai([("fir_nho", 2), ("pine_nho", 2), ("bui_tuyet", 2), ("vbarrel", 1), ("vbasket", 1), ("vhay", 0.8), ("log", 0.8), ("pear", 1), ("vwine", 0.5)], 90, 42, 10, trong_)
    k.lop_nen(1.3, 0.08); k.manh(["#e6eff2", "#d6e4ea"], 0.60, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(6); ve_tran(k); mat_bang(k, k.wm, 0.7)
    k.co(2600, 1600); k.bong_cay(None, 0.24)
    for p in k.props:
        if p["f"] in ("lamp", "vcamp"):
            k.quang(p["x"], p["y"] - 4, 46, "#ffb45e", 0.10)
    k.vien_toi(0.3)
    return k


def mat_bang(k, m, dam=1.0, nut=0.007):
    """Mặt băng: ánh xanh loang, vết nứt trắng chạy ngang dọc. m là mặt nạ điểm ảnh."""
    B = np.array([hx(c) for c in ("#6fa9c6", "#8abfd6", "#a9d5e4", "#c9e9f1")])
    t = np.clip((k.n2 * 0.6 + k.n3 * 0.4 - 0.5) * 3 + 1.6 + k.bay4 * 0.5, 0, 3.99).astype(int)
    k.a[m] = (k.a * (1 - 0.86 * dam) + B[t] * 0.86 * dam)[m]
    for lop, n in (("n3", nut), ("n2", nut * 0.5)):
        v = m & (np.abs(getattr(k, lop) - 0.5) < n)
        k.a[v] = hx("#f4fcfe")
        k.a[np.roll(v, 1, 0) & m & ~v] = hx("#5a94b4")
    bong = m & (((k.xx + k.yy * 1.6 + k.n1 * 120) % 170) < 9) & (k.n2 > 0.46)
    k.a[bong] = np.minimum(255, k.a[bong] * 1.12)


def day_vach(k, *day, cao=52, dinh=("#a9c0d0", "#c4d7e2", "#e2edf2"), mat=("#3b4a62", "#53647c", "#6f8197", "#92a5b6")):
    """Mấy dãy vách đá theo đường gãy: (điểm..., nửa bề rộng)."""
    M = np.zeros((k.H, k.W), bool)
    for pts, hw in day:
        M |= k._hinh(("l", pts, hw)) + (k.n1 - 0.5) * 46 + (k.n2 - 0.5) * 34 < 0
    k.vach(M, list(dinh), list(mat), cao)


def bt_linh():
    k = Khu("bt_linh", "Vạn Tùng Tuyết Lĩnh", "tuyet", 1360, 1060, 5202, TUNG, "Khu Trúc Cơ Băng Thiên: Vạn Tùng Tuyết Lĩnh, sườn núi ba bậc phủ thông, vách đá chắn ngang, dã trư và tuyết nhân.",
            far=True, vien=["fir", "fir_to", "pine", "fir"], deco=["gravel", "bui_tuyet", "gravel"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "bt_thanh", "dong"); k.cong("dong", 1275, 470, "bt_ho", "tay")
    k.nuoc(("l", [(980, 1200), (960, 980), (1010, 860), (1180, 800), (1460, 780)], 34), lac=50)
    k.cau(1092, 740, 1092, 900, 50)
    chinh = [(0, 560), (230, 556), (440, 530), (640, 540), (860, 520), (1060, 480), (1360, 470)]
    k.duong(chinh, 56)
    k.duong([(640, 540), (668, 420), (660, 310), (560, 220), (380, 190), (220, 230)], 44); k.duong([(660, 310), (820, 220), (1010, 190), (1160, 230)], 44)
    k.duong([(440, 530), (520, 660), (540, 800), (420, 900), (240, 920)], 44); k.duong([(540, 800), (700, 900), (860, 910)], 40); k.duong([(1060, 480), (1092, 620), (1092, 940)], 44)
    k.bai("tru_1", "da", "bang_tru", 6, 320, 440, 54, 1, "dao", realm=2); k.bai("tru_2", "da", "bang_tru", 6, 800, 420, 50, 1, "ngu", realm=2); k.bai("tru_3", "da", "bang_tru", 6, 330, 800, 54, 1, "dao", realm=2); k.bai("tru_4", "da", "bang_tru", 6, 820, 660, 58, 2, "dao", realm=2)
    k.bai("nhan_1", "truc", "tuyet_nhan", 3, 460, 130, 46, 1, "canh", 20, realm=2); k.bai("nhan_2", "truc", "tuyet_nhan", 4, 900, 130, 48, 2, "canh", 20, realm=2); k.bai("nhan_3", "truc", "tuyet_nhan", 3, 690, 990 - 20, 46, 2, "canh", 20, realm=2)
    k.bai("soi_1", "da", None, 6, 200, 130, 48, 2, "ngu", realm=2); k.bai("soi_2", "da", None, 6, 1200, 960, 48, 2, "dao", realm=2); k.bai("vien", "truc", "tuyet_vien", 4, 1180, 150, 42, 2, "dao", realm=2)
    do_dac(k, [("thut_tuyet", 1190, 356), ("vcamp", 1150, 390), ("vrack", 1230, 384), ("vhay", 1240, 340), ("log", 1130, 352), ("vsign", 180, 506), ("vsign", 1200, 424), ("lamp", 132, 512), ("lamp", 132, 612), ("lamp", 1228, 520), ("shrine", 230, 180), ("stele", 280, 168),
               ("vtent", 200, 868), ("vcamp", 236, 872), ("vcart", 160, 900), ("vchest", 190, 940), ("bones", 520, 580), ("skull", 740, 330), ("cairn", 470, 640), ("thap_bang_nho", 1010, 130), ("thap_bang_nho", 560, 944), ("tlookout", 1010, 420)])
    k.thu("s/7", (560, 440), (590, 450)); k.thu("s/7", (980, 620)); k.thu("s/8", (840, 300), shy=110); k.thu("s/2", (380, 620), (420, 640)); k.thu("s/23", (1230, 600)); k.dan("n/13", (180, 530), (180, 590)); k.dan("n/7", (1160, 420), (1200, 410)); k.dan("n/3", (230, 900))
    k.tinh_nuoc(); k.tinh_duong(1.1)
    k.lop_nen(1.5, 0.12); k.manh(["#e2ecf0", "#d2e0e8"], 0.58, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(6); mat_bang(k, k.wm, 0.55)
    day_vach(k, ([(-120, 330), (200, 330), (420, 320), (560, 344)], 24), ([(770, 330), (980, 300), (1120, 290)], 22), ([(-120, 690), (120, 700), (360, 684)], 20), ([(660, 770), (800, 780), (930, 772)], 20))
    k.rai([("fir_to", 3), ("fir", 6), ("fir_nho", 4), ("pine", 3), ("pine_nho", 2)], 220, 30, 10)
    k.rai([("boulder", 3), ("bui_tuyet", 3), ("snag", 1.4), ("stump", 1.2), ("log", 1.2), ("icicle", 1), ("cairn", 1)], 60, 38, 8)
    k.ve_cau(); k.co(3600, 2000); k.bong_cay(["#5d7f78", "#7a9a94"], 0.32); quang_lua(k, 0.2); k.vien_toi(0.34)
    return k


def bt_ho():
    k = Khu("bt_ho", "Huyền Băng Hồ", "tuyet", 1360, 1060, 5303, BANG, "Khu Trúc Cơ Băng Thiên: Huyền Băng Hồ, hồ đóng băng đi lại được, tháp băng mọc quanh, đảo giữa hồ có hồ ly chúa.",
            far=True, amb=0xC4D0EC, vien=["fir", "boulder", "snag", "fir"], deco=["gravel", "bui_tuyet", "gravel"])
    k.spawn = (150, 530)
    k.cong("tay", 85, 530, "bt_linh", "dong")
    k.nuoc(("e", 470, 330, 78, 44), ("e", 930, 330, 90, 50), ("e", 430, 760, 90, 48), ("e", 960, 770, 84, 50), ("e", 700, 190, 60, 30), ("e", 720, 900, 66, 32), lac=46)
    k.duong([(0, 530), (150, 530), (330, 534)], 56); k.duong([(330, 534), (600, 540)], 44); k.duong([(800, 530), (1080, 520), (1240, 500)], 44)
    k.duong([(330, 534), (300, 330), (400, 180), (640, 110), (900, 130), (1100, 230), (1200, 380), (1240, 500)], 42); k.duong([(330, 534), (280, 740), (380, 900), (620, 970), (880, 960), (1100, 850), (1210, 680), (1240, 500)], 42)
    k.san(700, 534, 96, 70)
    k.bai("vuong", "da", "ho_vuong", 1, 700, 500, 36, 4, "canh", 90, realm=2)
    k.bai("thi_1", "truc", "bang_thi", 6, 420, 540 + 90, 46, 2, "dao", realm=2); k.bai("thi_2", "truc", "bang_thi", 6, 540, 420, 44, 3, "ngu", realm=2); k.bai("thi_3", "truc", "bang_thi", 6, 850, 640, 48, 3, "dao", realm=2); k.bai("thi_4", "truc", "bang_thi", 5, 1060, 640, 44, 3, "canh", realm=2)
    k.bai("hon_1", "den", "u_hon", 6, 220, 250, 48, 2, "dao", realm=2); k.bai("hon_2", "den", "u_hon", 6, 1180, 220, 48, 3, "ngu", realm=2); k.bai("hon_3", "den", "u_hon", 6, 240, 900, 48, 3, "dao", realm=2)
    k.bai("nhan_1", "truc", "tuyet_nhan", 3, 760, 330 - 40, 42, 3, "canh", 20, realm=2); k.bai("nhan_2", "truc", "tuyet_nhan", 3, 1200, 880, 46, 3, "canh", 20, realm=2)
    do_dac(k, [("altar", 700, 466), ("cot_ngoc", 620, 490), ("cot_ngoc", 780, 490), ("cot_ngoc_gay", 626, 590), ("cot_ngoc_gay", 776, 590), ("thap_bang", 560, 300), ("thap_bang", 860, 420), ("thap_bang", 580, 720), ("thap_bang", 840, 790), ("thap_bang", 330, 420), ("thap_bang", 1100, 400),
               ("thap_bang", 1010, 180), ("thap_bang", 520, 860), ("thap_bang_nho", 400, 470), ("thap_bang_nho", 660, 660), ("thap_bang_nho", 960, 480), ("thap_bang_nho", 500, 210), ("thap_bang_nho", 830, 210), ("thap_bang_nho", 1080, 730), ("vtent", 190, 440), ("vcamp", 226, 456), ("vsign", 170, 484),
               ("vtent", 1270, 540), ("vcamp", 1230, 560), ("vbarrel", 1292, 580), ("lamp", 128, 484), ("lamp", 128, 580), ("xac_thuyen", 380, 260), ("skull", 640, 400), ("bones", 800, 560), ("bones", 460, 590), ("stele", 1290, 470), ("statue", 640, 446), ("statue", 760, 446)])
    k.thu("s/8", (960, 230), shy=110); k.thu("s/8", (560, 960), shy=110); k.thu("s/7", (180, 640)); k.dan("n/13", (170, 504), (170, 560)); k.dan("n/7", (1240, 524), (1270, 510))
    k.tinh_nuoc(); k.tinh_duong(1.0)
    ho = np.hypot((k.xx - k.px(700, 0)[0]) / (520 * UNIT), (k.yy - k.px(0, 540)[1]) / (372 * UNIT)) + (k.n1 - 0.5) * 0.34 + (k.n2 - 0.5) * 0.12
    vung = lambda x, y: ho[k._o8(x, y)] > 1.02
    k.rai([("fir", 5), ("fir_nho", 3), ("snag", 2), ("pine", 2), ("boulder", 2), ("bui_tuyet", 3), ("thap_bang_nho", 0.8), ("cairn", 1)], 130, 32, 9, vung)
    k.rai([("icicle", 4), ("cot_bang", 2), ("quartz", 1), ("bones", 0.6)], 46, 52, 10, lambda x, y: not vung(x, y))
    # đường đông lên Cửu Tiêu Tuyết Đỉnh (T35 bước 2)
    k.them_loi([(1240, 500), (1360, 500)], 50); k.mo_cho(1275, 500, 66); k.cong("dong", 1275, 500, "bt_dinh", "tay"); k.dat("lamp", 1282, 446, light=True); k.dat("lamp", 1282, 556, light=True); k.dat("vsign", 1222, 446)
    k.lop_nen(1.5, 0.12); k.manh(["#e2eef2", "#d0e0ea"], 0.60, "n2", dam=0.6)
    bang = (ho < 1) & ~k.wm
    duong_ = {a: b.copy() for a, b in k.f.items()}
    k.ve_duong()  # lối mòn trên bờ; trên băng thì vẽ băng đè lên, chừa vệt chân nhạt
    mat_bang(k, bang & (np.hypot((k.xx - k.px(700, 0)[0]) / (112 * UNIT), (k.yy - k.px(0, 534)[1]) / (84 * UNIT)) + (k.n3 - 0.5) * 0.3 > 1), 1.0, 0.006)
    vet = bang & (duong_["dat"] < 0.8) & (k.n3 > 0.42)
    k.a[vet] = np.minimum(250, k.a[vet] * 1.07)
    bo = (np.abs(ho - 1) < 0.012) & ~k.wm
    k.a[bo] = hx("#f6fbfd")
    k.ve_nuoc(5); k.co(1800, 1400, ho > 1.03); k.bong_cay(None, 0.28); quang_lua(k, 0.2)
    for p in k.props:
        if p["f"].startswith(("thap_bang", "cot_ngoc")):
            k.quang(p["x"], p["y"], 44, "#8fdcff", 0.14)
    k.vien_toi(0.4)
    return k


# ================================================================ U Nguyên
def un_thanh():
    k = khung("un_thanh", "Dạ Lan Thành", "truc", 5401, DEM, "Thành lớn U Nguyên: Dạ Lan Thành, thành không ngủ quanh gốc cổ thụ, kênh sen phía đông, đèn lồng treo khắp phố.",
              amb=0xA8B4D8, vien=["banyan", "pine", "bamboo", "pine"], deco=["fern", "mushroom", "iris", "orchid"])
    k.cong("tay", 85, CY, "un_trai", "nam"); k.cong("dong", 1395, CY, "un_co", "tay")
    k.nuoc(("l", [(1104, -120), (1112, 300), (1100, 590), (1112, 860), (1104, 1300)], 26), lac=26)
    k.cau(1046, CY, 1164, CY, 84)
    k.dat("co_thu_dem", CX, CY - 6)
    nha_lon(k, [("thall", CX, 216, "Phủ thành chủ", "dinh"), ("tsmith_reu", 500, 470, "Lò rèn", "ren"), ("tlibrary_reu", 606, 452, "Tàng Kinh Các", "sach"), ("tdabao", 884, 452, "Đa Bảo Các", "bao"),
                ("tinn_reu", 984, 470, "Nhà trọ", "tro"), ("tteahouse", 498, 728, "Quán trà", "tra"), ("ttavern_reu", 606, 742, "Dạ Lan Tửu Lầu", "tuu"), ("tstage", 878, 742, "Sân khấu đèn", "cho"), ("ttemple", 984, 728, "Miếu Trường Minh", "chua"),
                ("tstable_reu", 250, 964, "Chuồng ngựa", "chuong"), ("ttower", 340, 226, "Tháp Đèn", "thap"), ("tmill", 1186, 446, "Cối xay nước", "kho")])
    tuong(k, "twall", lambda x, y: abs(x - 1106) < 60)
    day_nha(k, ["thome_reu", "tbamboo", "thut_reu", "thome_reu", "thut_nau", "tbamboo"], lambda x, y: abs(x - 1106) < 66)
    k.props = [p for p in k.props if not (abs(p["x"] - 1106) < 66 and p["f"] != "tmill")]
    cho_pho(k); k.props = [p for p in k.props if not (1040 < p["x"] < 1172 and abs(p["y"] - CY) < 110)]
    k.folk = [d for d in k.folk if not 1040 < d["path"][0][0] < 1172]
    den_pho(k); k.props = [p for p in k.props if not (p["f"] == "lamp" and 1060 < p["x"] < 1150)]
    for q in ([(420, 420), (420, 540)], [(1010, 420), (1010, 540)], [(420, 640), (420, 790)], [(460, 380), (700, 380)], [(780, 380), (1040, 380)], [(460, 800), (700, 800)], [(780, 800), (1030, 800)], [(740, 340), (740, 470)], [(300, 590), (560, 590)], [(920, 590), (1040, 590)], [(300, 340), (420, 340)], [(280, 860), (420, 860)], [(420, 930), (560, 930)], [(880, 930), (1050, 930)], [(1180, 860), (1280, 860)], [(1180, 340), (1280, 340)]):
        den_duong(k, q, 74, 34, 3)
    do_dac(k, [("statue", 660, 262), ("statue", 820, 262), ("vbanner", 640, 226), ("vbanner", 840, 226), ("vdrum", 676, 226), ("vdrum", 804, 226), ("vwell", 640, 664), ("vboard", 846, 664), ("vrack", 462, 500), ("vdummy", 454, 440), ("vtable", 460, 760), ("vbench", 484, 768),
               ("vtable", 574, 778), ("vwine", 640, 776), ("vbench", 850, 780), ("vbench", 880, 784), ("vbench", 910, 780), ("tripod", 946, 756), ("tripod", 1022, 756), ("vhay", 214, 930), ("vhay", 290, 1000), ("vbarrel", 1150, 470), ("vsign", 226, 640), ("shrine", 660, 520), ("shrine", 822, 520),
               ("vcamp", 640, 560), ("vcamp", 842, 560), ("lingzhi", 690, 640), ("mushroom", 790, 640), ("mushroom", 700, 534)])
    for n in [("dalan", "Dạ Lan", "Thành chủ Dạ Lan Thành", CX, 268), ("mocthiettam", "Mộc Thiết Tâm", "Thợ rèn", 500, 512), ("vohuthu", "Vô Hư Thư", "Giữ Tàng Kinh Các", 606, 494), ("thienkhaibinh", "Thiên Khai Bình", "Chưởng quầy Đa Bảo Các", 884, 494), ("dangda", "Đăng Dạ", "Người đếm đèn", 878, 800), ("mocdankhach", "Mộc Dẫn Khách", "Tiếp dẫn tông môn", 886, 668)]:
        k.nguoi(*n)
    dan_pho(k)
    k.folk = [d for d in k.folk if not any(1064 < x < 1150 and abs(y - CY) > 80 for x, y in d["path"])]
    for a, p in (("s/21", [(262, 1006)]), ("s/22", [(222, 1000)]), ("s/3", [(560, 890), (590, 900)]), ("s/11", [(1010, 336), (1030, 350)]), ("s/0", [(690, 560)]), ("s/12", [(460, 850)]), ("s/10", [(900, 940), (930, 950)]), ("s/15", [(1360, 300)]), ("s/15", [(110, 860)])):
        k.thu(a, *p, shy=None if a in ("s/21", "s/22") else 90)
    k.tinh_nuoc(); k.tinh_duong(0.7)
    trong_ = lambda x, y: 180 < x < 1300 and 150 < y < 1030
    k.rai([("banyan", 1.4), ("bamboo", 4), ("bamboo_nho", 3), ("pine", 4), ("boulder_reu", 1), ("moss", 1.4)], 74, 34, 10, lambda x, y: not trong_(x, y))
    k.rai([("bamboo_nho", 2), ("tea", 2), ("berry", 1.4), ("vbarrel", 1), ("vbasket", 1), ("peach", 1.4), ("mushroom", 1.4), ("willow", 0.8), ("lingzhi", 1)], 96, 42, 10, trong_)
    k.rai_noi(["lotus", "lily", "lotus"], 46, 24, 8)
    k.lop_nen(); k.manh(["#3f5a4c", "#4a6a58"], 0.62, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(5); ve_tran(k, "#b49cff"); k.ve_cau(); k.re_cay(CX, CY - 6, 84, 12)
    k.co(4200, 2200); la_truc(k, 500); k.bong_cay(["#6f7a3c", "#8a7a3e", "#4d6a3c"]); quang_den(k, 0.34); k.vien_toi(0.4)
    return k


NAM_TO = {"nam_to": "#4ae0c4", "nam_to_tim": "#a878f0", "nam_to_cam": "#ffb050", "nam_to_nho": "#4ae0c4"}


def quang_nam(k, amp=0.34):
    for p in k.props:
        if p["f"] in NAM_TO:
            k.quang(p["x"], p["y"], 74 if p["f"] != "nam_to_nho" else 48, NAM_TO[p["f"]], amp)


def un_co():
    k = Khu("un_co", "Linh Cô Cốc", "truc", 1360, 1060, 5502, NAM, "Khu Trúc Cơ U Nguyên: Linh Cô Cốc, thung lũng nấm khổng lồ phát sáng, bào tử độc bay từng vũng.",
            far=True, amb=0x9CB0DC, vien=["snag_dam", "nam_to_nho", "pine", "boulder_reu"], deco=["mushroom", "lingzhi", "mushroom", "fern"])
    k.spawn = (150, 500)
    k.cong("tay", 85, 500, "un_thanh", "dong"); k.cong("dong", 1275, 590, "un_tu", "tay")
    k.nuoc(("l", [(620, -140), (640, 90), (560, 260), (600, 420), (760, 520), (800, 700), (740, 860), (780, 1200)], 34), ("e", 780, 610, 92, 62), lac=64)
    k.kho(("hcn", 0, 450, 568, 550), ("hcn", 748, 450, 1360, 550), ("hcn", 520, 856, 676, 926), ("hcn", 838, 856, 1000, 926))
    k.cau(560, 500, 756, 500, 56); k.cau(668, 890, 846, 890, 48)
    chinh = [(0, 500), (220, 504), (420, 480), (570, 500), (750, 500), (920, 540), (1100, 600), (1360, 590)]
    k.duong(chinh, 56); k.duong([(420, 480), (380, 330), (440, 180), (330, 120), (180, 170)], 42); k.duong([(220, 504), (250, 680), (360, 840), (520, 900), (670, 890)], 42)
    k.duong([(840, 890), (1010, 880), (1140, 780), (1100, 600)], 42); k.duong([(920, 540), (900, 380), (980, 220), (1160, 170)], 42); k.duong([(980, 220), (800, 150)], 36)
    for f, x, y in [("nam_to", 300, 380), ("nam_to_tim", 480, 340), ("nam_to_cam", 500, 610), ("nam_to", 330, 620), ("nam_to_tim", 160, 640), ("nam_to", 420, 740), ("nam_to_cam", 220, 330), ("nam_to", 860, 300), ("nam_to_tim", 1010, 420), ("nam_to_cam", 1080, 300),
                    ("nam_to", 1200, 460), ("nam_to_tim", 960, 700), ("nam_to", 1060, 960), ("nam_to_cam", 880, 800), ("nam_to_tim", 560, 780), ("nam_to", 260, 960), ("nam_to_tim", 440, 980), ("nam_to_cam", 1220, 880), ("nam_to_tim", 720, 220), ("nam_to", 500, 90), ("nam_to", 1240, 300)]:
        k.dat(f, x, y, 15, fx=x > 700)
    do_dac(k, [("thut_reu", 300, 250), ("vcamp", 340, 276), ("vbasket", 264, 280), ("vbasket", 280, 292), ("tea", 230, 236), ("tea", 230, 256), ("vsign", 180, 452), ("vsign", 1190, 640), ("lamp", 130, 452), ("lamp", 130, 552), ("lamp", 1226, 540), ("lamp", 1226, 640), ("lamp", 548, 458), ("lamp", 548, 544), ("lamp", 768, 458),
               ("altar", 1180, 130), ("column_reu", 1120, 130), ("column_reu", 1240, 140), ("stele", 180, 120), ("ruins_reu", 1160, 700 - 10), ("skull", 640, 700), ("bones", 1010, 560), ("grave", 130, 860), ("grave", 164, 850)])
    for x, y, r in ((470, 420, 36), (300, 560, 34), (640, 330, 34), (900, 640, 38), (1040, 500 - 20, 36), (470, 860 - 40, 32), (980, 820, 38), (860, 200, 36)):
        k.bay.append(dict(k="doc", x=x, y=y, r=r))
    k.bai("hat_1", "da", "co_hat", 6, 300, 470 - 20, 40, 1, "dao", realm=2); k.bai("hat_2", "da", "co_hat", 6, 460, 250, 44, 1, "ngu", realm=2); k.bai("hat_3", "da", "co_hat", 6, 330, 760, 50, 1, "dao", realm=2); k.bai("hat_4", "da", "co_hat", 6, 1010, 330 - 20, 44, 2, "ngu", realm=2); k.bai("hat_5", "da", "co_hat", 5, 1130, 860, 46, 2, "dao", realm=2)
    k.bai("tru_1", "da", "lam_tru", 5, 150, 760, 48, 1, "dao", realm=2); k.bai("tru_2", "da", "lam_tru", 5, 900, 960, 48, 2, "dao", realm=2); k.bai("tru_3", "da", "lam_tru", 5, 1200, 240, 42, 2, "dao", realm=2)
    k.bai("den_1", "den", None, 5, 620, 990, 44, 2, "dao", realm=2); k.bai("den_2", "den", None, 5, 760, 380 - 10, 44, 2, "ngu", realm=2); k.bai("moc", "truc", "co_moc_yeu", 2, 900, 100, 40, 2, "canh", 25, realm=2)
    k.thu("s/15", (240, 420)); k.thu("s/12", (660, 620)); k.thu("s/16", (1100, 520)); k.thu("s/9", (560, 940)); k.dan("n/7", (320, 300), (360, 310)); k.dan("n/13", (1180, 560), (1180, 620))
    k.tinh_nuoc(); k.tinh_duong(1.3)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([("nam_to_nho", 3), ("mushroom", 6), ("lingzhi", 4), ("moss", 3), ("boulder_reu", 2), ("snag_dam", 1.4), ("stump", 1), ("log", 1), ("pine_nho", 1), ("quartz", 0.8), ("bamboo_nho", 1)], 210, 32, 8, kd)
    k.rai_noi(["lotus", "lily"], 30)
    k.lop_nen(1.6, 0.12); k.manh(["#3e5a78", "#4c6c86"], 0.60, "n2", dam=0.5); k.manh(["#5c4a78", "#6c5a88"], 0.66, "n3", dam=0.4); k.ve_duong(); k.ve_nuoc(6, "dam"); vung_doc(k)
    k.ve_cau(); k.co(4600, 3200); k.bong_cay(["#5a5080", "#3f6a68"], 0.34); quang_den(k, 0.26); quang_nam(k); k.vien_toi(0.5)
    return k


def vung_doc(k):
    """Vũng độc: đất tím sủi bọt, cùng kiểu Mê Vụ Chiểu."""
    for b in k.bay:
        if b["k"] != "doc":
            continue
        cx, cy = k.px(b["x"], b["y"])
        d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / (b["r"] * 1.6) + (k.n3 - 0.5) * 0.4
        for lim, c in ((1.08, "#3a2f3c"), (0.94, "#4c2f63"), (0.66, "#66408a"), (0.36, "#8656ac")):
            m = (d < lim) & ~k.wm
            k.a[m] = k.a[m] * 0.25 + hx(c) * 0.75
        k.a[(np.abs(k.n3 - 0.5) < 0.012) & (d < 0.9)] = hx("#b98ae0")


def un_tu():
    k = Khu("un_tu", "Vong Nguyệt Cổ Tự", "truc", 1360, 1060, 5603, CO_TU, "Khu Trúc Cơ U Nguyên: Vong Nguyệt Cổ Tự, chùa hoang trong rừng, sân đá rêu, hồ phóng sinh cạn, quỷ vương ngồi chính điện.",
            far=True, amb=0x98A4CC, fog=170, vien=["snag_dam", "pine", "banyan", "boulder_reu"], deco=["fern", "moss", "mushroom", "fern"])
    k.spawn = (150, 640)
    k.cong("tay", 85, 640, "un_co", "dong")
    k.nuoc(("e", 460, 820, 116, 60), ("e", 960, 820, 116, 60), ("l", [(1240, -120), (1210, 200), (1250, 520), (1220, 860), (1260, 1200)], 30), lac=40)
    k.kho(("hcn", 560, 540, 860, 1000))
    k.duong([(0, 640), (260, 640), (480, 640)], 56); k.duong([(480, 640), (710, 640), (1000, 640)], 66, "da"); k.duong([(710, 960), (710, 640), (710, 260)], 70, "da")
    k.duong([(480, 640), (470, 440), (480, 260), (710, 250)], 46, "da"); k.duong([(940, 640), (950, 440), (940, 260), (710, 250)], 46, "da"); k.duong([(710, 960), (440, 950), (240, 860), (230, 640)], 42); k.duong([(710, 960), (980, 950), (1120, 860), (1120, 640), (1000, 640)], 42)
    k.duong([(480, 260), (300, 200), (180, 280), (180, 440)], 38); k.duong([(940, 260), (1080, 200), (1130, 320)], 38)
    k.san(710, 440, 150, 100); k.san(710, 250, 130, 64); k.san(710, 760, 96, 60)
    k.dat("ttemple", 710, 176, 34); k.dat("buddha", 640, 222, 18); k.dat("buddha", 780, 222, 18, fx=True)
    nha = [("ttower", 540, 180), ("ttower", 884, 180), ("tpavilion", 380, 520), ("tpavilion", 1040, 520), ("tcell", 380, 350), ("tcell", 1050, 370), ("tlibrary_reu", 380, 160), ("tbarn", 1060, 130)]
    for f, x, y in nha:
        k.dat(f, x, y, fx=x > 710)
    # cổng tam quan, tường chùa đổ từng đoạn
    k.dat("tgate", 710, 916, 0)
    for i in range(20):
        x = 300 + i * 43
        if abs(x - 710) > 74 and i % 5 != 3:
            k.dat("twall", x, 900, 14)
    do_dac(k, [("statue", 640, 940), ("statue", 780, 940), ("lamp", 640, 700), ("lamp", 780, 700), ("lamp", 640, 820), ("lamp", 780, 820), ("lamp", 600, 380), ("lamp", 820, 380), ("lamp", 600, 510), ("lamp", 820, 510), ("tripod", 650, 306), ("tripod", 770, 306),
               ("column_reu", 560, 330), ("column_reu", 860, 330), ("column_reu", 560, 560), ("column_reu", 860, 560), ("ruins_reu", 470, 560 - 20), ("ruins_reu", 1000, 560), ("ruins_reu", 260, 420), ("grave", 160, 520 - 30), ("grave", 196, 500), ("grave", 130, 456), ("grave", 226, 480), ("grave", 170, 450), ("stele", 240, 520),
               ("grave", 1100, 960), ("grave", 1136, 950), ("grave", 1070, 976), ("grave", 1160, 976), ("stele", 1110, 920), ("vsign", 190, 600), ("vlantern", 260, 600), ("vlantern", 420, 604), ("vlantern", 420, 684), ("vdrum", 590, 220), ("vdrum", 830, 216), ("skull", 700, 520), ("bones", 760, 480), ("bones", 560, 660), ("skull", 960, 700)])
    k.bai("vuong", "truc", "quy_vuong", 1, 710, 430, 34, 4, "canh", 90, realm=2)
    k.bai("tang_1", "truc", "thach_tang", 3, 560, 440, 40, 3, "canh", 20, realm=2); k.bai("tang_2", "truc", "thach_tang", 3, 860, 440, 40, 3, "canh", 20, realm=2); k.bai("tang_3", "truc", "thach_tang", 3, 710, 720 + 20, 44, 2, "canh", 20, realm=2); k.bai("tang_4", "truc", "thach_tang", 3, 480, 280 + 20, 36, 3, "canh", 20, realm=2)
    k.bai("hon_1", "den", "chieu_hon", 6, 240, 940, 48, 2, "dao", realm=2); k.bai("hon_2", "den", "chieu_hon", 6, 190, 330, 48, 2, "dao", realm=2); k.bai("hon_3", "den", "chieu_hon", 6, 1130, 760, 48, 3, "ngu", realm=2); k.bai("hon_4", "den", "chieu_hon", 6, 960, 990 - 40, 40, 3, "ngu", realm=2)
    k.bai("den_1", "den", None, 5, 350, 720, 46, 2, "ngu", realm=2); k.bai("den_2", "den", None, 5, 1120, 260, 44, 3, "ngu", realm=2); k.bai("den_3", "den", None, 5, 1000, 380 - 100, 40, 3, "dao", realm=2)
    k.thu("s/15", (330, 600)); k.thu("s/16", (880, 700)); k.thu("s/9", (560, 860)); k.thu("s/12", (1080, 560)); k.dan("n/13", (180, 616), (180, 664))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    k.rai([("snag_dam", 3), ("pine", 4), ("banyan", 1.6), ("banyan_nho", 2), ("ginkgo", 2), ("bamboo_nho", 2), ("pine_nho", 2)], 130, 34, 10)
    k.rai([("moss", 4), ("boulder_reu", 2), ("stump", 1.4), ("log", 1), ("ruins_reu", 0.6), ("mushroom", 2), ("grave", 1), ("shrine", 0.3), ("fern", 1)], 80, 36, 8)
    k.rai_noi(["lotus", "lily", "lily"], 44, 24, 8)
    # đường nam ra Bỉ Ngạn Hoa Nguyên (T35 bước 2)
    k.them_loi([(710, 960), (710, 1060)], 50); k.mo_cho(710, 1000, 58); k.cong("nam", 710, 1000, "un_hoa", "bac"); k.dat("vlantern", 656, 996, light=True); k.dat("vlantern", 766, 996, light=True)
    k.lop_nen(1.5, 0.12); k.manh(["#4c5a40", "#58684a"], 0.58, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(8, "dam")
    reu = (k.f["da"] < 1) & (k.n2 > 0.56) & (k.n3 > 0.4)
    k.a[reu] = k.a[reu] * 0.62 + hx("#5a7a4a") * 0.38
    k.ve_cau(); k.co(4200, 1600); k.bong_cay(["#c9a040", "#a8863a", "#6a6a3c"], 0.38); quang_den(k, 0.3)
    k.quang(710, 260, 120, "#7a5cc8", 0.3); k.vien_toi(0.5)
    return k


# ================================================================ Hoàng Sa
def hs_kim():
    k = khung("hs_kim", "Kim Ô Thành", "viem", 5701, THANH, "Thành lớn Hoàng Sa: Kim Ô Thành, kinh đô cũ thờ chim lửa ba chân, trụ vàng giữa quảng trường, chợ lều đủ màu.",
              vien=["dua", "boulder_cat", XR, "scholar_cat"], deco=["gravel", "daisy", "gravel"])
    k.cong("tay", 85, CY, "hs_tran", "nam"); k.cong("dong", 1395, CY, "hs_cot", "tay")
    k.nuoc(("e", 300, 960, 84, 44), ("e", 1190, 236, 84, 44), lac=24)
    k.kho(("hcn", 0, 540, 1480, 640), ("hcn", 1020, 240, 1090, 390), ("hcn", 390, 790, 450, 990))
    k.dat("tru_kim_o", CX, CY - 12, 24)
    nha_lon(k, [("thall_cat", CX, 216, "Kim Ô Điện", "dinh"), ("tsmith_cat", 500, 470, "Lò rèn", "ren"), ("tlibrary_cat", 606, 452, "Tàng Kinh Các", "sach"), ("tdabao", 884, 452, "Đa Bảo Các", "bao"),
                ("tinn_cat", 984, 470, "Nhà trọ", "tro"), ("tteahouse_cat", 498, 728, "Quán trà", "tra"), ("ttavern_cat", 606, 742, "Tửu lầu", "tuu"), ("tstage", 878, 742, "Sân đấu vật", "cho"), ("ttemple_cat", 984, 728, "Thái Dương Miếu", "chua"),
                ("tstable", 1230, 964, "Chuồng lạc đà", "chuong"), ("ttower_cat", 340, 226, "Vọng Nhật Tháp", "thap"), ("tpavilion_cat", 300, 900, "Đình ốc đảo", "ho")])
    tuong(k, "twall_cat", doc="vwall_cat")
    day_nha(k, ["thome_cat", "thome_dat", "thome_dat", "thut_nau", "thome_cat"], lambda x, y: ((x - 300) / 120) ** 2 + ((y - 945) / 90) ** 2 < 1 or ((x - 1190) / 120) ** 2 + ((y - 236) / 82) ** 2 < 1)
    cho_pho(k, ("tcloth", "tawning", "tfood", "vtent")); den_pho(k)
    do_dac(k, [("statue_cat", 660, 262), ("statue_cat", 820, 262), ("vbanner", 640, 226), ("vbanner", 840, 226), ("vdrum", 676, 226), ("vdrum", 804, 226), ("vwell", 640, 660), ("vboard", 846, 664), ("vcamp", 640, 530), ("vcamp", 842, 530), ("vrack", 462, 500), ("vdummy", 454, 440), ("vtable", 460, 760), ("vbench", 484, 768),
               ("vtable", 574, 778), ("vwine", 640, 776), ("vdummy", 850, 784), ("vdummy", 910, 784), ("tripod", 946, 756), ("tripod", 1022, 756), ("vhay", 1200, 1000), ("vhay", 1270, 1000), ("vtent", 1150, 880), ("vtent", 1230, 860), ("vcart", 1190, 900), ("vchest", 1130, 910), ("vsign", 226, 640),
               ("dua", 214, 930), ("dua", 226, 990), ("dua", 382, 940), ("dua", 366, 994), ("dua", 250, 1006), ("dua", 1100, 210), ("dua", 1110, 270), ("dua", 1276, 250), ("dua", 1250, 290), ("dua", 1190, 180), ("dua", 560, 640), ("dua", 920, 640), ("dua", 570, 540), ("dua", 912, 540)])
    for n in [("xichbachthien", "Xích Bách Thiên", "Thành chủ Kim Ô Thành", CX, 268), ("hoalo", "Hỏa lão đầu", "Thợ rèn", 500, 512), ("cattuong", "Cát Tường", "Giữ Tàng Kinh Các", 606, 494), ("thienkimsa", "Thiên Kim Sa", "Chưởng quầy Đa Bảo Các", 884, 494), ("dalac", "Đà Lạc", "Người dẫn đường sa mạc", 1190, 940), ("satiepvan", "Sa Tiếp Vân", "Tiếp dẫn tông môn", 886, 668)]:
        k.nguoi(*n)
    dan_pho(k)
    for a, p in (("s/21", [(1240, 1010)]), ("s/22", [(1180, 960)]), ("s/21", [(1276, 950)]), ("s/3", [(560, 890), (590, 900)]), ("s/11", [(1010, 336), (1030, 350)]), ("s/17", [(690, 560)]), ("s/12", [(460, 850)]), ("s/10", [(900, 940), (930, 950)]), ("s/18", [(1370, 300)]), ("s/2", [(110, 860), (130, 880)])):
        k.thu(a, *p, shy=None if a in ("s/21", "s/22") else 90)
    k.tinh_nuoc(); k.tinh_duong(0.7)
    trong_ = lambda x, y: 180 < x < 1300 and 150 < y < 1030
    k.rai([(XR, 4), ("xuong_rong_hoa", 1.6), ("scholar_cat", 1.6), ("boulder_cat", 2), ("dua", 2), ("thorn", 1.6), ("cot_da_nho", 1)], 62, 36, 10, lambda x, y: not trong_(x, y))
    k.rai([("dua", 2.6), ("vbasket", 1.2), ("vbarrel", 1.2), ("vwine", 1), (XR, 1.4), ("berry", 1), ("xuong_rong_hoa", 1), ("vhay", 0.4), ("tawning", 0.5)], 92, 42, 10, trong_)
    k.rai_noi(["lotus", "lily"], 16, 22, 8)
    k.lop_nen(1.3, 0.08); k.manh(["#c2a468", "#b8955a"], 0.6, "n2", dam=0.5); co_xanh(k); k.ve_duong(); k.ve_nuoc(6); ve_tran(k, "#ffd27a")
    k.co(2200, 1400); k.bong_cay(["#b8a050", "#8a9a4c"], 0.26); quang_lua(k, 0.18); k.vien_toi(0.26)
    return k


def co_xanh(k, rong=52):
    """Cỏ xanh quanh hồ nước ở sa mạc."""
    di = k_xa_bo(k)
    m = (di < rong + (k.n3 - 0.5) * 40 + (k.n2 - 0.5) * 36) & ~k.wm
    X = np.array([hx(c) for c in ("#6f8a48", "#7f9a50", "#8fa858")])
    k.a[m] = X[np.clip((k.n3 * 3 + k.bay4 * 0.5).astype(int), 0, 2)][m]


def hs_cot():
    k = Khu("hs_cot", "Cốt Long Sa Hải", "viem", 1360, 1060, 5802, COT, "Khu Trúc Cơ Hoàng Sa: Cốt Long Sa Hải, biển cát chôn bộ xương rồng, hố cát lún, ngô công chui dưới cát.",
            far=True, vien=[XR, "boulder_cat", "cot_da_nho", "scholar_cat"], deco=["gravel", "bones", "gravel"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "hs_kim", "dong"); k.cong("dong", 1275, 460, "hs_hiep", "tay")
    k.nuoc(("e", 1130, 880, 88, 48), lac=36)
    chinh = [(0, 560), (230, 566), (430, 600), (660, 560), (880, 500), (1080, 470), (1360, 460)]
    k.duong(chinh, 54); k.duong([(430, 600), (380, 740), (470, 880), (680, 920), (900, 880), (1010, 800)], 42); k.duong([(230, 566), (280, 400), (420, 250), (640, 190), (860, 200), (1060, 260), (1080, 470)], 42); k.duong([(880, 500), (930, 640), (1010, 800)], 40)
    # bộ xương rồng nằm vắt ngang giữa khu: đầu ở đông, sườn từng cặp, đuôi vuốt về tây nam
    k.dat("so_rong", 972, 404, 36)
    for i in range(9):
        x, y = 880 - i * 56, 380 + 7 * i + 12 * math.sin(i * 0.8)
        k.dat("suon_cat", x, y - 34, 13); k.dat("suon_cat", x, y + 40, 13, fx=True)
    for x, y in ((350, 480), (306, 470), (266, 480)):
        k.dat("cot_da_nho", x, y)
    do_dac(k, [("vtent", 1150, 380), ("vtent", 1220, 366), ("vcamp", 1186, 410), ("vcart", 1240, 404), ("vchest", 1126, 402), ("vbarrel", 1260, 388), ("vsign", 180, 510), ("vsign", 1200, 512), ("lamp", 130, 512), ("lamp", 130, 612), ("lamp", 1226, 410), ("lamp", 1226, 512), ("ruins_cat", 200, 320), ("column_cat", 250, 300), ("column_cat", 160, 296),
               ("statue_cat", 640, 140), ("stele", 700, 146), ("altar", 560, 130), ("cot_da_to", 500, 460 + 260), ("cot_da_to", 780, 780), ("cot_da_to", 1200, 640), ("cot_da_to", 180, 860), ("cot_da_to", 1090, 130), ("cot_da_to", 400, 960), ("dua", 1040, 900), ("dua", 1226, 860), ("dua", 1180, 940), ("dua", 1070, 830), ("skull", 700, 480), ("bones", 480, 540), ("bones", 820, 600)])
    for x, y, r in ((560, 680, 42), (760, 640, 40), (330, 660, 38), (1000, 600, 38), (560, 300, 40), (940, 260 - 100, 38), (600, 820, 38), (240, 720, 36)):
        k.bay.append(dict(k="lun", x=x, y=y, r=r))
    k.bai("ngo_1", "da", "sa_ngo", 6, 340, 330 - 60, 46, 1, "dao", realm=2); k.bai("ngo_2", "da", "sa_ngo", 6, 620, 440 + 30, 42, 1, "ngu", realm=2); k.bai("ngo_3", "da", "sa_ngo", 6, 270, 830, 48, 1, "dao", realm=2); k.bai("ngo_4", "da", "sa_ngo", 6, 850, 740, 48, 2, "ngu", realm=2); k.bai("ngo_5", "da", "sa_ngo", 5, 760, 120, 46, 2, "dao", realm=2)
    k.bai("tru_1", "da", "sa_tru", 5, 470, 780, 44, 1, "dao", realm=2); k.bai("tru_2", "da", "sa_tru", 5, 1180, 780 - 20, 44, 2, "dao", realm=2); k.bai("tru_3", "da", "sa_tru", 5, 1210, 200, 46, 2, "dao", realm=2)
    k.bai("lang_1", "da", "xich_lang", 6, 700, 990, 46, 2, "ngu", realm=2); k.bai("lang_2", "da", "xich_lang", 5, 160, 180, 44, 1, "ngu", realm=2); k.bai("ve", "truc", "thach_ve", 2, 1000, 960, 40, 2, "canh", 25, realm=2)
    k.thu("s/18", (520, 380), shy=110); k.thu("s/18", (880, 420), shy=110); k.thu("s/9", (640, 720)); k.thu("s/17", (1090, 900)); k.thu("s/2", (1130, 540), (1160, 560)); k.dan("n/11", (1160, 430), (1200, 440)); k.dan("n/7", (1130, 420)); k.dan("n/13", (180, 536), (180, 590))
    k.tinh_nuoc(); k.tinh_duong(1.2)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([(XR, 4), ("xuong_rong_hoa", 1.4), ("cot_da", 2), ("cot_da_nho", 3), ("boulder_cat", 3), ("scholar_cat", 2), ("thorn", 3), ("bones", 3), ("skull", 1.6), ("spike_cat", 1.6), ("cairn_cat", 1), ("suon_cat", 0.4)], 170, 38, 9, kd)
    k.lop_nen(1.4, 0.10); k.manh(["#e2c48e", "#d6b67e"], 0.62, "n2", dam=0.5); k.con_cat(150, 0.15, soi=False); co_xanh(k, 44); k.ve_duong(); k.ve_nuoc(6); cat_lun(k)
    k.co(1500, 1400); k.bong_cay(None, 0.24); quang_lua(k, 0.2); k.vien_toi(0.3)
    return k


def hs_hiep():
    k = Khu("hs_hiep", "Xích Diễm Hiệp", "viem", 1360, 1060, 5903, XICH, "Khu Trúc Cơ Hoàng Sa: Xích Diễm Hiệp, hẻm núi dung nham hai tầng, cầu đá bắc qua sông lửa, cự nhân giữ lò trời.",
            far=True, amb=0xE8C8BC, vien=["boulder_den", "spike_den", "cot_da_nho", "snag"], deco=["gravel", "bones", "gravel"])
    k.spawn = (150, 520)
    k.cong("tay", 85, 520, "hs_cot", "dong")
    k.nuoc(("l", [(440, -140), (470, 120), (420, 300), (500, 520), (470, 740), (540, 920), (500, 1200)], 40), ("l", [(480, 672), (640, 660), (820, 650), (930, 740), (956, 880), (920, 1200)], 34), ("e", 1010, 210, 112, 58), lac=66)
    k.kho(("hcn", 0, 470, 408, 570), ("hcn", 588, 460, 1360, 590), ("hcn", 280, 796, 404, 866), ("hcn", 604, 780, 820, 866), ("hcn", 700, 716, 830, 866), ("hcn", 760, 846, 874, 914), ("hcn", 1022, 846, 1200, 914))
    k.cau(400, 520, 596, 520, 58); k.cau(396, 830, 612, 830, 48); k.cau(780, 586, 780, 722, 52); k.cau(866, 880, 1030, 880, 48)
    k.duong([(0, 520), (220, 516), (410, 520)], 56); k.duong([(590, 520), (780, 500), (980, 470), (1130, 460)], 56); k.duong([(780, 500), (780, 590)], 46); k.duong([(780, 700), (740, 820), (610, 830)], 44); k.duong([(740, 820), (870, 880)], 42); k.duong([(1020, 880), (1160, 820), (1190, 640), (1130, 460)], 44)
    k.duong([(220, 516), (250, 680), (300, 820), (400, 830)], 42); k.duong([(220, 516), (230, 330), (300, 170)], 42); k.duong([(780, 500), (700, 330), (740, 160)], 42); k.duong([(740, 160), (860, 110)], 36); k.duong([(1130, 460), (1210, 300), (1180, 150)], 42)
    k.san(1130, 450, 106, 76)
    k.bai("vuong", "truc", "viem_nhan_vuong", 1, 1130, 430, 34, 4, "canh", 90, realm=2)
    k.bai("lang_1", "da", "hoa_lang", 6, 270, 400, 40, 2, "dao", realm=2); k.bai("lang_2", "da", "hoa_lang", 6, 640, 400, 46, 2, "ngu", realm=2); k.bai("lang_3", "da", "hoa_lang", 6, 230, 780, 46, 2, "dao", realm=2); k.bai("lang_4", "da", "hoa_lang", 6, 700, 920, 48, 3, "ngu", realm=2); k.bai("lang_5", "da", "hoa_lang", 6, 1180, 740, 46, 3, "dao", realm=2)
    k.bai("la_1", "truc", None, 5, 260, 200, 48, 2, "canh", realm=2); k.bai("la_2", "truc", None, 5, 760, 200, 44, 3, "canh", realm=2); k.bai("la_3", "truc", None, 5, 1170, 930, 46, 3, "canh", realm=2)
    k.bai("den_1", "den", None, 5, 930, 400, 44, 3, "ngu", realm=2); k.bai("den_2", "den", None, 5, 1210, 200, 42, 3, "dao", realm=2); k.bai("den_3", "den", None, 5, 280, 940, 44, 2, "dao", realm=2)
    do_dac(k, [("altar", 1130, 392), ("tripod", 1060, 410), ("tripod", 1200, 410), ("column_cat", 1040, 480), ("column_cat", 1220, 486), ("column_cat", 1070, 530), ("column_cat", 1190, 530), ("statue_cat", 384, 476), ("statue_cat", 612, 476), ("lamp", 384, 566), ("lamp", 612, 566), ("lamp", 736, 556), ("lamp", 826, 556), ("vsign", 180, 474), ("lamp", 130, 472), ("lamp", 130, 570),
               ("cot_da_to", 340, 380), ("cot_da_to", 600, 300), ("cot_da_to", 340, 660), ("cot_da_to", 660, 760), ("cot_da_to", 1040, 640), ("cot_da_to", 1040, 960), ("cot_da_to", 150, 300), ("cot_da_to", 880, 260), ("cot_da_to", 1280, 560), ("vtent", 150, 640), ("vcamp", 186, 656), ("vchest", 130, 676), ("skull", 700, 460), ("bones", 860, 520), ("bones", 1080, 720), ("stele", 860, 150), ("ruins_cat", 320, 130)])
    for x, y, r in ((330, 600 - 20, 34), (690, 560 - 160 + 180, 32), (900, 560, 34), (1250, 780, 32), (820, 800, 34), (150, 860, 36), (640, 200, 32), (1060, 330, 32), (300, 300, 32)):
        k.bay.append(dict(k="lua", x=x, y=y, r=r))
    k.thu("s/9", (180, 600)); k.thu("s/18", (900, 460), shy=110); k.thu("s/16", (560, 640)); k.dan("n/13", (180, 494), (180, 548)); k.dan("n/7", (190, 690))
    k.tinh_nuoc(); k.tinh_duong(1.1)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    # đường đông ra Cổ Sa Phế Đô (T35 bước 2); vệt lửa và bãi Đường Lang dời khỏi miệng cổng
    k.them_loi([(1190, 640), (1360, 640)], 50); k.mo_cho(1275, 640, 66); k.doi_bai("lang_5", 1100, 760); k.cong("dong", 1275, 640, "hs_lau", "tay"); k.dat("lamp", 1282, 586, light=True); k.dat("lamp", 1282, 696, light=True); k.dat("vsign", 1222, 586)
    k.lop_nen(1.7, 0.13); k.manh(["#5e2c26", "#4e2420"], 0.58, "n2", dam=0.6); k.manh(["#3a2a2c", "#473436"], 0.62, "n3", dam=0.5); k.nut("#ff7a2a", 0.004, "n3", k.n1 > 0.62); k.ve_duong(); k.ve_nuoc(8, "dung_nham"); lo_chay(k)
    day_vach(k, ([(560, 90), (590, 130)], 16), ([(900, 330), (1000, 320)], 12), cao=46, dinh=("#7a3a2c", "#8c4836", "#a05a42"), mat=("#2a1416", "#42201e", "#5e2e26", "#7c4030"))
    k.rai([("spike_den", 3), ("boulder_den", 3), ("lava", 3), ("cot_da", 2), ("cot_da_nho", 3), ("spike_cat", 2), ("copper", 1.4), ("snag", 2), ("skull", 1), ("bones", 1.4), ("thorn", 1)], 170, 38, 9, kd)
    k.ve_cau(); k.co(900, 2000); k.bong_cay(None, 0.24); quang_lua(k, 0.3); k.vien_toi(0.44)
    return k


# ================================================================ Hải Châu
def hc_thanh():
    k = khung("hc_thanh", "Trấn Hải Thành", "dao", 6101, BIEN, "Thành lớn Hải Châu: Trấn Hải Thành, thành cảng có hải đăng trắng đỏ, hai con kênh xuyên phố, thuyền buôn đậu kín bến.",
              vien=["peach", "dua", "willow", "pine"], deco=["orchid", "daisy", "iris", "berry"])
    k.cong("tay", 85, CY, "hc_thon", "dongbac"); k.cong("dong", 1395, CY, "hc_san", "tay")
    k.nuoc(("bien", "n", 76), ("l", [(1106, 1300), (1106, 860), (1102, 590), (1110, 300), (1104, 60)], 28), lac=26)
    k.cau(1044, CY, 1164, CY, 84); k.cau(1062, 380, 1160, 380, 48); k.cau(1062, 800, 1160, 800, 48)
    k.duong([(1150, 380), (1240, 380)], 42); k.duong([(1150, 800), (1240, 800)], 42)
    for x in (340, 560, 920):
        k.cau(x, 1050, x, 1200, 50, "ben")
    k.duong([(300, 1040), (740, 1034), (1040, 1040)], 40)
    k.dat("hai_dang", CX, CY - 14, 26)
    nha_lon(k, [("thall", CX, 216, "Phủ thành chủ", "dinh"), ("tsmith", 500, 470, "Lò rèn", "ren"), ("tlibrary", 606, 452, "Tàng Kinh Các", "sach"), ("tdabao", 884, 452, "Đa Bảo Các", "bao"),
                ("tinn", 984, 470, "Nhà trọ", "tro"), ("tteahouse", 498, 728, "Quán trà", "tra"), ("ttavern", 606, 742, "Vọng Hải Lâu", "tuu"), ("tstage", 878, 742, "Sân khấu", "cho"), ("ttemple", 984, 728, "Hải Thần Miếu", "chua"),
                ("tstable", 250, 950, "Chuồng ngựa", "chuong"), ("ttower", 340, 226, "Vọng Triều Tháp", "thap"), ("tmill", 1190, 460, "Cối xay nước", "kho")])
    tuong(k, "twall", lambda x, y: abs(x - 1106) < 60 or y > 1000)
    day_nha(k, ["thome", "thome_do", "thut", "thome_nau", "thome", "tbamboo"], lambda x, y: abs(x - 1106) < 66 or y > 966 or x > 1100 and abs(y - 380) < 46 or x > 1100 and abs(y - 800) < 46)
    k.props = [p for p in k.props if not (abs(p["x"] - 1106) < 66 and p["f"] != "tmill") and p["y"] < 1004]
    cho_pho(k, ("tfish", "tcloth", "tawning", "tfood")); k.props = [p for p in k.props if not (1040 < p["x"] < 1172 and abs(p["y"] - CY) < 110)]
    k.folk = [d for d in k.folk if not 1040 < d["path"][0][0] < 1172]
    den_pho(k); k.props = [p for p in k.props if not (p["f"] == "lamp" and 1056 < p["x"] < 1160)]
    do_dac(k, [("statue", 660, 262), ("statue", 820, 262), ("vbanner", 640, 226), ("vbanner", 840, 226), ("vdrum", 676, 226), ("vdrum", 804, 226), ("vwell", 640, 664), ("vboard", 846, 664), ("vrack", 462, 500), ("vdummy", 454, 440), ("vtable", 460, 760), ("vbench", 484, 768), ("vtable", 574, 778), ("vwine", 640, 776), ("vbench", 850, 780), ("vbench", 880, 784), ("vbench", 910, 780),
               ("tripod", 946, 756), ("tripod", 1022, 756), ("vhay", 214, 926), ("vsign", 226, 640), ("luoi", 440, 1000), ("luoi", 650, 1000), ("luoi", 830, 1000), ("vbarrel", 390, 1000), ("vbasket", 510, 1004), ("vbasket", 610, 1000), ("vchest", 970, 1000), ("vcart", 880, 1000), ("dua", 480, 1000), ("dua", 690, 1000), ("dua", 1020, 1000), ("dua", 790, 1000)])
    for n in [("trieuthienlan", "Triều Thiên Lan", "Thành chủ Trấn Hải Thành", CX, 268), ("lohai", "Lỗ Hải", "Thợ rèn", 500, 512), ("ngusinh", "Ngư tiên sinh", "Giữ Tàng Kinh Các", 606, 494), ("thienhaibao", "Thiên Hải Bảo", "Chưởng quầy Đa Bảo Các", 884, 494), ("thuyenlaodai", "Thuyền lão đại", "Chủ đội thuyền buôn", 740, 1000), ("hainghenhphong", "Hải Nghênh Phong", "Tiếp dẫn tông môn", 886, 668)]:
        k.nguoi(*n)
    dan_pho(k)
    k.folk = [d for d in k.folk if not any(1064 < x < 1150 and abs(y - CY) > 80 for x, y in d["path"])]
    k.dan("n/15", (340, 1060), (340, 1100)); k.dan("n/15", (560, 1050), (560, 1096)); k.dan("n/7", (920, 1060), (920, 1100)); k.dan("n/11", (460, 1030), (600, 1036), (700, 1030)); k.dan("n/3", (980, 1036), (860, 1032))
    for a, p in (("s/21", [(262, 992)]), ("s/3", [(560, 880), (590, 890)]), ("s/11", [(1010, 336), (1030, 350)]), ("s/0", [(690, 560)]), ("s/12", [(460, 850)]), ("s/0", [(540, 1040), (580, 1040)]), ("s/1", [(900, 1036)]), ("s/1", [(400, 1036)]), ("s/2", [(110, 300), (130, 320)])):
        k.thu(a, *p, shy=None if a == "s/21" else 90)
    thuyen(k, ("thuyen_buom", 410, 1130), ("thuyen", 290, 1120, 1), ("thuyen_mui", 500, 1140, 1), ("thuyen_buom", 640, 1150, 1), ("thuyen", 620, 1100), ("thuyen_buom", 800, 1140), ("thuyen_mui", 860, 1106, 1), ("thuyen", 990, 1120), ("thuyen_buom", 1040, 1160, 1), ("thuyen", 1106, 940), ("thuyen_mui", 1106, 700, 1), ("thuyen", 1106, 470), ("thuyen", 1106, 250, 1), ("thuyen_buom", 1220, 1140), ("thuyen_buom", 180, 1150, 1))
    k.tinh_nuoc(); k.tinh_duong(0.7)
    trong_ = lambda x, y: 180 < x < 1300 and 150 < y < 1000
    k.rai([("peach", 3), ("willow", 2), ("pine", 2), ("dua", 1), ("boulder", 1.4), ("scholar_bien", 1), ("berry", 1)], 60, 36, 10, lambda x, y: not trong_(x, y) and y < 990)
    k.rai([("peach", 3), ("berry", 1.2), ("tea", 1.2), ("vbasket", 1), ("vbarrel", 1), ("banana", 1), ("willow", 1), ("orchid", 1), ("sunflower", 1), ("vwine", 0.6)], 96, 42, 10, trong_)
    k.lop_nen(1.4, 0.10); k.manh(["#86ae66", "#7ca35e"], 0.62, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(16, "bien"); buoc_cau(k); k.ve_cau(); ve_tran(k); k.co(3600, 2600, k_xa_bo(k) > 26); k.bong_cay(["#f4b4c8", "#ffd6e0", "#e890ac"], 0.26); k.vien_toi(0.24)
    return k


def hc_san():
    k = Khu("hc_san", "Vạn San Quần Đảo", "dao", 1360, 1060, 6202, dict(BIEN, g=["#6c9a72", "#7daa7c", "#8fba88", "#a6ca98"], w=["#7ee0d0", "#54c4c4", "#3a9fb8", "#2b7ea2", "#205e88"], bai=["#ecd6b0", "#f4e4c4", "#d8bc94"]),
            "Khu Trúc Cơ Hải Châu: Vạn San Quần Đảo, đảo san hô nhiều màu, nước nông trong vắt, cây san hô thành yêu.",
            far=True, vien=["dua", "san_ho", TIM, "scholar_bien"], deco=["orchid", "gravel", "daisy", "gravel"])
    k.spawn = (150, 520)
    k.cong("tay", 85, 520, "hc_thanh", "dong"); k.cong("dong", 1275, 520, "hc_loi", "tay")
    dao = [(130, 520, 230, 170), (420, 230, 210, 130), (430, 800, 220, 140), (700, 520, 170, 130), (960, 220, 210, 126), (980, 810, 220, 140), (1240, 520, 200, 170)]
    k.nuoc(("tru", *[("e", *q) for q in dao]), lac=56)
    k.kho(("hcn", 0, 490, 200, 556), ("hcn", 1160, 490, 1360, 556))
    k.cau(320, 540, 566, 540, 52); k.cau(836, 520, 1070, 520, 52); k.cau(260, 340 + 20, 260, 470 - 50, 48); k.cau(300, 650, 300, 720, 48); k.cau(590, 240, 790, 240, 48); k.cau(616, 810, 800, 810, 48); k.cau(1120, 306, 1120, 390, 48); k.cau(1130, 660, 1130, 720, 48)
    k.kho(("e", 260, 320, 50, 50), ("e", 260, 440, 50, 40), ("e", 300, 640, 46, 40), ("e", 1120, 410, 46, 40), ("e", 1130, 650, 46, 36))
    k.duong([(0, 520), (160, 524), (340, 540)], 54); k.duong([(550, 540), (700, 530), (850, 520)], 54); k.duong([(1056, 520), (1200, 520), (1360, 520)], 54)
    k.duong([(200, 520), (260, 440), (260, 330), (360, 250), (600, 240)], 40); k.duong([(200, 530), (300, 640), (300, 720), (400, 800), (630, 810)], 40); k.duong([(780, 240), (960, 230), (1120, 300), (1120, 400), (1180, 510)], 40); k.duong([(790, 810), (980, 810), (1130, 720), (1130, 640), (1190, 530)], 40)
    k.san(700, 520, 60, 44)
    k.bai("yeu_1", "truc", "san_ho_yeu", 4, 440, 180, 44, 1, "canh", realm=2); k.bai("yeu_2", "truc", "san_ho_yeu", 4, 420, 876, 40, 1, "canh", realm=2); k.bai("yeu_3", "truc", "san_ho_yeu", 4, 960, 160, 40, 2, "canh", realm=2); k.bai("yeu_4", "truc", "san_ho_yeu", 4, 1010, 880, 40, 2, "canh", realm=2)
    k.bai("lang_1", "da", "trieu_lang", 6, 540, 290, 40, 1, "dao", realm=2); k.bai("lang_2", "da", "trieu_lang", 6, 520, 750, 40, 1, "ngu", realm=2); k.bai("lang_3", "da", "trieu_lang", 6, 720, 460, 40, 2, "dao", realm=2); k.bai("lang_4", "da", "trieu_lang", 6, 880, 290 - 10, 40, 2, "ngu", realm=2); k.bai("lang_5", "da", "trieu_lang", 6, 900, 750, 40, 2, "dao", realm=2)
    k.bai("chuong_1", "den", None, 5, 650, 610 - 10, 36, 1, "dao", realm=2); k.bai("chuong_2", "den", None, 5, 330, 180 + 10, 34, 1, "dao", realm=2); k.bai("chuong_3", "den", None, 5, 1070, 170 + 60, 34, 2, "ngu", realm=2)
    for i, (x, y) in enumerate(((560, 180), (380, 300), (500, 850), (330, 860), (600, 450), (790, 580), (850, 170), (1060, 150), (900, 860), (1090, 860), (1210, 620), (1280, 420), (120, 420), (110, 620), (640, 420), (620, 620), (780, 440), (460, 730), (980, 720), (1000, 300), (330, 270))):
        k.dat(("san_ho", TIM, VANG)[i % 3], x, y, fx=i % 2 == 0)
    do_dac(k, [("vsign", 190, 474), ("vsign", 1190, 474), ("lamp", 330, 500), ("lamp", 330, 580), ("lamp", 560, 500), ("lamp", 560, 580), ("lamp", 846, 480), ("lamp", 846, 560), ("lamp", 1056, 480), ("lamp", 1056, 560), ("thut", 170, 430), ("luoi", 120, 460), ("vbasket", 204, 456), ("vcamp", 140, 590), ("tpavilion", 700, 500), ("trai_ngoc", 636, 498), ("trai_ngoc", 770, 564), ("trai_ngoc", 380, 160), ("trai_ngoc", 1080, 780),
               ("altar", 980, 130), ("stele", 910, 130), ("xac_thuyen", 1240, 640), ("shrine", 400, 740), ("thut", 1240, 420), ("vtent", 1300, 590), ("vbarrel", 1200, 440)])
    k.thu("s/1", (480, 260), shy=110); k.thu("s/1", (1000, 760), shy=110); k.thu("s/1", (700, 590), shy=110); k.thu("s/0", (150, 560), (180, 566)); k.thu("s/2", (1220, 580)); k.dan("n/15", (400, 540), (500, 540)); k.dan("n/13", (180, 500), (180, 548)); k.dan("n/7", (920, 520), (1000, 520)); k.dan("n/3", (1210, 460), (1240, 480))
    thuyen(k, ("thuyen_buom", 440, 460), ("thuyen", 480, 620, 1), ("thuyen_mui", 690, 330), ("thuyen_buom", 940, 440, 1), ("thuyen", 960, 620), ("thuyen_buom", 700, 900), ("thuyen", 720, 130, 1), ("thuyen_buom", 100, 250, 1), ("thuyen", 90, 820), ("thuyen_buom", 1270, 280), ("thuyen", 1280, 860, 1), ("thuyen_mui", 700, 700))
    for i, (x, y) in enumerate(((600, 340), (520, 420), (640, 720), (820, 660), (860, 400), (1000, 440), (1040, 620), (180, 300), (170, 760), (740, 960), (560, 960), (760, 100), (1240, 180), (1230, 930), (340, 420), (400, 640), (1180, 260), (60, 330), (60, 700))):
        k.noi.append(dict(f=("san_ho", TIM, VANG)[(i * 2) % 3], x=x, y=y, fx=i % 2 == 0))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    ven_ho(k, 74, 34, ("san_ho", TIM, VANG, "scholar_bien", "reed"))
    k.rai([("dua", 4), ("banana", 1.4), ("scholar_bien", 2), ("boulder", 1.4), ("san_ho", 1), (TIM, 1), (VANG, 1), ("berry", 1), ("orchid", 1), ("peach", 1)], 110, 36, 9, nuoc=16)
    k.lop_nen(1.4, 0.10); k.manh(["#b6d49c", "#a8ca90"], 0.60, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(62, "bien"); ran_san_ho(k); buoc_cau(k); k.ve_cau(); ngan_cat(k, 320)
    k.co(2200, 2000, k_xa_bo(k) > 76); k.bong_cay(["#f4b4c8", "#ffd6e0"], 0.22); k.vien_toi(0.22)
    return k


def ran_san_ho(k):
    """Rạn san hô dưới làn nước nông: mảng màu mờ gần bờ."""
    C = [hx(c) for c in ("#e8788a", "#9a7ad0", "#f0c060", "#58c8a0")]
    xa = np.array(Image.fromarray((tn.edt(k.wm[::4, ::4], 40) * 4).astype("float32")).resize((k.W, k.H), Image.BILINEAR))
    m = k.wm & (k.n3 > 0.58) & (xa > 10) & (xa < 96)
    t = (k.n2 * 11).astype(int) % 4
    for i in range(4):
        q = m & (t == i)
        k.a[q] = k.a[q] * 0.76 + C[i] * 0.24


def hc_loi():
    k = Khu("hc_loi", "Lôi Minh Hải Nhai", "dao", 1360, 1060, 6303, dict(TIEU, g=["#4a5a66", "#586a74", "#687a82", "#7c8e92"], w=["#3f8a9c", "#2a6a88", "#1e4f72", "#173e5e", "#102d4a"], vien="#070f1c"),
            "Khu Trúc Cơ Hải Châu: Lôi Minh Hải Nhai, vách biển sét đánh quanh năm, trụ dẫn lôi, chương vương cuộn trong vịnh.",
            far=True, amb=0xACB6D4, vien=["boulder_den", "spike_den", "scholar_bien", "snag"], deco=["gravel", "bones", "gravel"])
    k.spawn = (150, 480)
    k.cong("tay", 85, 480, "hc_san", "dong"); k.cong("nam", 1130, 1000, "hc_long", "bac")
    k.nuoc(("bien", "n", 150), ("e", 760, 860, 300, 180), ("e", 1420, 520, 160, 420), ("e", 300, 1000, 140, 90), lac=70)
    k.nuoc(("e", 380, 250, 66, 36), ("e", 980, 230, 74, 40), lac=36)
    k.kho(("e", 760, 640, 150, 70), ("e", 1130, 830, 110, 80), ("hcn", 1070, 820, 1190, 1060))  # doi đất nam xuống Long Cung Di Chỉ (T35 bước 2)
    k.duong([(0, 480), (240, 484), (460, 500), (700, 490), (920, 470), (1110, 450)], 56); k.duong([(240, 484), (260, 330), (300, 180), (500, 140), (700, 180), (860, 140), (1080, 140), (1160, 280), (1110, 450)], 42); k.duong([(700, 490), (690, 330), (700, 180)], 42)
    k.duong([(240, 484), (220, 660), (330, 780), (440, 700), (460, 500)], 42); k.duong([(700, 490), (760, 610)], 44); k.duong([(1110, 450), (1080, 620), (1130, 800), (1130, 1060)], 46)
    k.san(760, 640, 104, 52)
    k.bai("vuong", "den", "loi_chuong", 1, 760, 646, 30, 4, "canh", 90, realm=2)
    k.bai("kinh_1", "den", "loi_kinh", 5, 370, 400, 44, 2, "canh", realm=2); k.bai("kinh_2", "den", "loi_kinh", 5, 580, 260, 46, 2, "dao", realm=2); k.bai("kinh_3", "den", "loi_kinh", 5, 860, 330, 48, 3, "dao", realm=2); k.bai("kinh_4", "den", "loi_kinh", 5, 1130, 780, 44, 3, "canh", realm=2); k.bai("kinh_5", "den", "loi_kinh", 5, 1040, 340, 40, 3, "dao", realm=2)
    k.bai("lang_1", "da", "trieu_lang", 6, 180, 300, 46, 2, "dao", realm=2); k.bai("lang_2", "da", "trieu_lang", 6, 340, 640, 46, 2, "ngu", realm=2); k.bai("lang_3", "da", "trieu_lang", 6, 1000, 560, 46, 3, "ngu", realm=2)
    k.bai("tru_1", "da", None, 5, 400, 90 + 20, 40, 2, "dao", realm=2); k.bai("tru_2", "da", None, 5, 1190, 170, 44, 3, "dao", realm=2); k.bai("thi", "truc", None, 5, 180, 780, 44, 2, "dao", realm=2)
    for x, y in ((330, 480 - 60), (560, 440), (640, 560), (880, 560), (820, 420), (990, 420), (1200, 460), (420, 580), (760, 250), (560, 330 - 140 + 10), (930, 180), (1150, 700)):
        k.dat("tru_loi", x, y, 9)
    do_dac(k, [("altar", 760, 598), ("column", 676, 600), ("column", 846, 600), ("vsign", 180, 434), ("lamp", 130, 432), ("lamp", 130, 530), ("thut_xam", 160, 610), ("vcamp", 200, 632), ("luoi", 120, 650), ("tlookout", 290, 130), ("xac_thuyen", 1220, 620), ("xac_thuyen_hai", 440, 800), ("stele", 700, 130), ("statue", 640, 150), ("statue", 764, 150),
               ("skull", 700, 420), ("bones", 560, 560), ("bones", 900, 640), ("grave", 1240, 330), ("grave", 1270, 340), ("vbarrel", 250, 700), ("vchest", 1190, 850), ("lamp", 1084, 960), ("lamp", 1176, 960), ("vsign", 1176, 920)])
    k.thu("s/1", (500, 440), shy=110); k.thu("s/1", (1080, 720), shy=110); k.thu("s/1", (620, 380), shy=110); k.thu("s/9", (260, 580)); k.dan("n/13", (180, 456), (180, 506)); k.dan("n/15", (210, 596), (230, 560))
    thuyen(k, ("xac_thuyen", 700, 860), ("xac_thuyen_hai", 900, 900, 1), ("thuyen", 560, 940, 1), ("xac_thuyen", 1330, 700, 1))
    k.tinh_nuoc(); k.tinh_duong(1.0)
    k.lop_nen(1.6, 0.13); k.manh(["#46605e", "#3e5654"], 0.58, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(26, "bien")
    day_vach(k, ([(420, 330), (520, 370)], 14), ([(900, 250), (1000, 270)], 10), ([(-100, 380 - 170), (80, 200)], 24), cao=58, dinh=("#586c70", "#6a7e80", "#80948f"), mat=("#1a2430", "#2a3846", "#3e4e5a", "#566872"))
    ven_ho(k, 30, 42, ("scholar_bien", "spike_den", "boulder_den", "san_ho"))
    k.rai([("boulder_den", 4), ("spike_den", 3), ("scholar_bien", 3), ("snag", 2), ("pine", 2), ("cairn", 1), ("bones", 1), ("thorn", 1), ("quartz", 1), ("boulder", 1.4)], 150, 36, 9, nuoc=14)
    k.ve_cau(); k.co(1800, 1600, k_xa_bo(k) > 36); k.bong_cay(None, 0.26)
    for p in k.props:
        if p["f"] in ("tru_loi", "quartz"):
            k.quang(p["x"], p["y"], 50, "#a88cff", 0.26)
    # vệt cháy đen quanh trụ dẫn lôi
    for p in k.props:
        if p["f"] == "tru_loi":
            cx, cy = k.px(p["x"], p["y"])
            d, th = np.hypot(k.xx - cx, (k.yy - cy) / 0.7), np.arctan2(k.yy - cy, k.xx - cx)
            m = (d < 62) & (np.abs(np.sin(th * 3.5 + k.n3 * 5)) < 0.10 * (1.2 - d / 62)) & ~k.wm
            k.a[m] = k.a[m] * 0.42
    k.vien_toi(0.46)
    return k


KHU = dict(bt_thanh=bt_thanh, bt_linh=bt_linh, bt_ho=bt_ho, un_thanh=un_thanh, un_co=un_co, un_tu=un_tu, hs_kim=hs_kim, hs_cot=hs_cot, hs_hiep=hs_hiep, hc_thanh=hc_thanh, hc_san=hc_san, hc_loi=hc_loi)
