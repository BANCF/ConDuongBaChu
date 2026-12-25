"""Mười hai khu của T35 bước 2 cho khu_moi.py (docs/42): mỗi đại lục hai khu Trúc Cơ Hậu kỳ và một khu hiểm.

  python cong-cu/hinh/khu_moi.py bt_dinh bt_phe bt_vuc --xem
"""
import math

import numpy as np

from khu_hai_chau import BIEN, TIEU, TIM, VANG, buoc_cau, k_xa_bo, ngan_cat, thuyen, ven_ho
from khu_hoang_sa import CAT, THANH, XICH, XR, cat_lun, lo_chay, quang_lua
from khu_moi import UNIT, Khu, hx, tn
from khu_mo_rong import BANG, CO_TU, TUYET, day_vach, mat_bang, ran_san_ho, vung_doc
from khu_u_nguyen import CHIEU, DEM, den_duong, quang_den, tran, ve_tran

THU_MUC = "bang-thien"
THU = dict(bt_dinh="bang-thien", bt_phe="bang-thien", bt_vuc="bang-thien", un_hoa="u-nguyen", un_do="u-nguyen", un_mo="u-nguyen",
           hs_lau="hoang-sa", hs_kinh="hoang-sa", hs_nguc="hoang-sa", hc_long="hai-chau", hc_mu="hai-chau", hc_uyen="hai-chau")
HINH_QUAI = {"da": "m/wolf", "truc": "m/golem", "den": "m/demon", "tuyet_nhan": "m/ogre", "tuyet_vien": "m/tuyet_vien", "bang_thi": "m/jiangshi", "chieu_hon": "m/u_hon", "sa_ngo": "m/ngo_cong",
             "sa_tru": "m/boar", "hoa_lang": "m/mantis", "san_ho_yeu": "m/tree", "trieu_lang": "m/wolf", "loi_kinh": "m/mirror",
             "suong_lang": "m/mantis", "tuyet_su": "m/thach_su", "bang_giap": "m/jiangshi", "bang_linh": "m/u_hon", "bang_hau": "m/jiangshi", "hac_ho": "m/fox", "uyen_vien": "m/tuyet_vien",
             "hoa_yeu": "m/tree", "dan_ho": "m/fox", "do_hon": "m/u_hon", "thuy_thi": "m/jiangshi", "dao_cong": "m/demon", "mo_lang": "m/wolf", "thi_tuong": "m/jiangshi",
             "kim_giap": "m/jiangshi", "sa_su": "m/thach_su", "luu_kinh": "m/mirror", "tinh_hat": "m/scorp", "kinh_vuong": "m/mirror", "nguc_quy": "m/demon", "dia_tru": "m/boar",
             "long_ve": "m/golem", "hai_ngo": "m/ngo_cong", "vu_anh": "m/u_hon", "vu_vien": "m/tuyet_vien", "thu_vuong": "m/tree", "tram_hon": "m/u_hon", "uyen_chuong": "m/octo"}

DINH = dict(TUYET, g=["#93aec4", "#aac3d4", "#c8d9e4", "#e4edf1"], d=["#6e7f95", "#8293a7", "#97a7b8"], vien="#3a5a80")
PHE = dict(BANG, g=["#7f9cb4", "#94afc3", "#adc4d3", "#c8d9e2"], s=["#465468", "#5e6e82", "#7a8b9c", "#a0b0bc"], d=["#5c6c80", "#6e7f92", "#8292a4"], vien="#1a3450")
VUC = dict(TUYET, g=["#3a5270", "#466282", "#557694", "#6a8ea8"], tuft="#2c4460", hi="#a4d0e4", d=["#2e4058", "#3a4e68", "#48607a"], s=["#2a3850", "#3c4e68", "#526882", "#6e869c"], dot=["#8fdcff", "#c2e6f0"], moss="#5a8aa4", vien="#04080f")
HOA = dict(DEM, g=["#2a3340", "#343f48", "#414c50", "#525c5a"], tuft="#6a1c2a", hi="#d8404a", d=["#4a3e44", "#5c4e52", "#706064"], w=["#1a2c4a", "#24406a", "#356088", "#9ac4d8"], dot=["#e0484e", "#ff9a7a"], moss="#7a3440", vien="#0c0a18")
DO = dict(DEM, g=["#26343c", "#304048", "#3d4e54", "#4e6062"], tuft="#1c2a34", hi="#6aa0a0", d=["#453f46", "#565057", "#6a6269"], w=["#141f3c", "#1d3058", "#2f4c78", "#8eb6d0"], shore="#4a4a50", dot=["#e0b060", "#7ac0c8"], vien="#080a18")
MO = dict(CHIEU, g=["#30323a", "#3c3e44", "#4a4c50", "#5c5e5c"], tuft="#24262e", hi="#8a8c78", d=["#3e3638", "#4e4446", "#605456"], s=["#3a3c46", "#50525c", "#6a6c74", "#8a8c8e"], dot=["#8c7ad0", "#9a9c80"], moss="#5a6450", vien="#08080e")
LAU = dict(THANH, g=["#a27c50", "#b38b5c", "#c39b6a", "#d2ac7a"], s=["#6e5a46", "#8a745c", "#a68e72", "#c4ac8c"], vien="#33200f")
KINH = dict(CAT, g=["#b08c68", "#c29c74", "#d2ad82", "#e2c096"], d=["#8c6a50", "#a07c5e", "#b48e6e"], w=["#8a5a70", "#c08088", "#eab4a4", "#fff0d8"], dot=["#ffd2a8", "#7cd4c8"], vien="#4a2c34")
NGUC = dict(XICH, g=["#3a2226", "#48282a", "#583030", "#6a3a36"], tuft="#200e10", hi="#e0602a", d=["#2e2024", "#3c2a2c", "#4c3634"], s=["#2c2428", "#403438", "#58484a", "#746260"], dot=["#ff8a34", "#6a2a20"], vien="#0c0406")
LONG = dict(BIEN, g=["#5c8a86", "#6c9a92", "#7eaaa0", "#96bcae"], tuft="#3e6a68", hi="#c8e8c8", d=["#a89c7c", "#bcb090", "#cec4a4"], s=["#3e6470", "#547e88", "#7099a0", "#98bcba"], w=["#7ad8d0", "#4ab4bc", "#3290a8", "#246c90", "#1a4e74"], moss="#5aa088", vien="#0c2c3c")
MU = dict(BIEN, g=["#566c66", "#647a72", "#748a80", "#8a9e92"], tuft="#42584e", hi="#a8bca4", d=["#7e7a6c", "#928e7e", "#a6a292"], w=["#8ab4b4", "#6a98a0", "#527e8c", "#3e6476", "#2e4e62"], bai=["#a8a896", "#b8b8a6", "#8e9084"], vien="#18242c")
UYEN = dict(TIEU, g=["#22405a", "#2a4e68", "#355f78", "#46748a"], tuft="#183048", hi="#6ad0c8", d=["#2a3a50", "#364a60", "#445c72"], s=["#22344a", "#324a60", "#486478", "#648294"], dot=["#6ae8d8", "#b08af0"], moss="#3a8a8a", vien="#02060e")


def tang_khong(k, may=("#5f86ac", "#86a9c8", "#b4cfe2", "#dfecf4", "#ffffff"), da=("#2c3a52", "#40526c", "#5a6e88", "#7c91a8"), cao=54, sau=1.0):
    """Đất lơ lửng: chỗ khai là nước thành khoảng không. Mép nam của đất có vách đá, dưới vách là mây (hay vực tối)."""
    m = k.wm.copy()
    C, D = np.array([hx(c) for c in may]), np.array([hx(c) for c in da])
    v = k.n1 * 0.44 + k.n2 * 0.36 + k.n3 * 0.2
    v = (v - v.min()) / (v.max() - v.min())
    t = np.clip((v - 0.5) * 2.1 * sau + 0.5, 0, 0.999) * (len(C) - 1) + k.bay4 * 0.5 + 0.2
    k.a[m] = C[np.clip(t.astype(int), 0, len(C) - 1)][m]
    # viền sáng trên lưng từng cụm mây
    lung = m & (v - np.roll(v, 5, 0) > 0.021)
    k.a[lung] = np.minimum(255, k.a[lung] * 1.06 + 6)
    dd = np.zeros((k.H, k.W), np.int16)
    for i in range(1, cao + 1):
        q = np.zeros_like(m)
        q[i:] = ~m[:-i]
        dd[q & m & (dd == 0)] = i
    day = cao * (0.62 + 0.5 * k.n2) + (k.n3 - 0.5) * 16
    face = (dd > 0) & (dd < day)
    soc = np.sin(k.xx * 0.19 + k.n2 * 9) * 0.6 + (k.n3 - 0.5) * 1.8
    q = np.clip(len(D) - 0.6 - dd / cao * (len(D) - 0.4) + soc * 0.6 + k.bay4 * 0.5, 0, len(D) - 0.01).astype(int)
    k.a[face] = D[q][face]
    k.a[face & (dd <= 2)] = np.minimum(255, hx(k.mau["g"][3]) * 1.05)
    mep = ~m & tn.bin_dilate(m)
    k.a[mep] = np.minimum(255, hx(k.mau["g"][3]) * 1.02)
    k.chan |= m
    k.wm[:] = False


def do_dac(k, ds):
    """Đặt đồ theo danh sách (tên, x, y) hoặc (tên, x, y, bán kính); lật xen kẽ."""
    for i, (f, x, y, *r) in enumerate(ds):
        k.dat(f, x, y, r[0] if r else None, fx=i % 2 == 1 and f not in ("vsign", "tuong_vua", "cong_trang"), light=f == "vcamp" or (f == "lamp" and i % 2 == 0))


def xa_bay(k, them=8):
    return lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + them for b in k.bay)


def bay_(k, loai, *ds, **o):
    for x, y, r in ds:
        k.bay.append(dict(k=loai, x=x, y=y, r=r, **o))


def bai_(k, loai, ma, *ds, kieu="da", nep=("dao", "ngu"), every=15):
    """Nhiều bãi cùng loài: (n, x, y, r, kỳ)."""
    for i, (n, x, y, r, st) in enumerate(ds):
        k.bai(f"{ma}_{i + 1}", kieu, loai, n, x, y, r, st, nep[i % len(nep)], every, realm=2)


# ================================================================ Băng Thiên
def bt_dinh():
    k = Khu("bt_dinh", "Cửu Tiêu Tuyết Đỉnh", "tuyet", 1360, 1060, 7101, DINH, "Khu Trúc Cơ Hậu kỳ Băng Thiên: Cửu Tiêu Tuyết Đỉnh, đỉnh núi trên biển mây, cổng trăng giữa sân đá.",
            far=True, vien=["fir", "boulder", "snag", "fir_nho"], deco=["gravel", "bui_tuyet", "gravel"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "bt_ho", "dong"); k.cong("dong", 1275, 560, "bt_phe", "tay"); k.cong("bac", 1220, 160, "bt_vuc", "ra", need=dict(realm=[2, 3]))
    k.nuoc(("tru", ("e", 120, 560, 250, 150), ("e", 440, 520, 220, 170), ("e", 470, 850, 250, 130), ("e", 770, 470, 210, 170), ("e", 640, 180, 290, 116), ("e", 1090, 560, 220, 170), ("e", 1120, 210, 220, 130), ("e", 960, 860, 240, 130)), lac=52)
    k.kho(("hcn", 0, 510, 200, 610), ("hcn", 1160, 510, 1360, 610), ("e", 440, 690, 74, 90), ("e", 520, 340, 70, 90), ("e", 770, 310, 64, 80), ("e", 910, 180, 90, 60), ("e", 1070, 720, 74, 80), ("e", 710, 870, 110, 56), ("hcn", 900, 490, 960, 570))
    k.duong([(0, 560), (200, 556), (440, 520), (770, 500), (1060, 540), (1360, 560)], 56); k.duong([(440, 520), (520, 350), (620, 200), (900, 180), (1120, 210), (1220, 170)], 42); k.duong([(440, 520), (430, 700), (470, 850), (710, 870), (960, 860), (1080, 720), (1060, 540)], 42); k.duong([(770, 500), (770, 310), (720, 200)], 42)
    k.san(770, 470, 116, 84); tran(k, 230, 610)
    bai_(k, "suong_lang", "lang", (6, 330, 440, 44, 3), (6, 560, 150, 46, 3), (6, 450, 900, 48, 3), (6, 1010, 890, 46, 3), (5, 1020, 250, 40, 3))
    bai_(k, "tuyet_su", "su", (3, 600, 560, 40, 3), (3, 900, 420, 38, 3), (3, 800, 900, 40, 3), (3, 780, 170, 38, 3), kieu="truc", nep=("canh",), every=20)
    bai_(k, "tuyet_nhan", "nhan", (3, 1060, 640, 42, 3), (3, 560, 780, 40, 3), kieu="truc", nep=("canh",), every=20); k.bai("vien", "truc", "tuyet_vien", 4, 420, 200, 40, 3, "dao", realm=2)
    do_dac(k, [("cong_trang", 770, 408), ("statue", 690, 420), ("statue", 850, 420), ("stele", 670, 450), ("stele", 870, 450), ("lamp", 690, 540), ("lamp", 850, 540), ("vsign", 180, 506), ("vsign", 1190, 508), ("lamp", 132, 512), ("lamp", 132, 612), ("lamp", 1226, 508), ("lamp", 1226, 612),
               ("tpavilion", 330, 600), ("vtent", 1150, 470), ("vcamp", 1112, 486), ("shrine", 660, 124), ("cairn", 380, 610), ("cairn", 520, 620), ("cairn", 940, 640), ("cairn", 860, 230), ("thap_bang", 640, 430), ("thap_bang", 980, 470), ("thap_bang", 1040, 140), ("thap_bang_nho", 340, 860), ("thap_bang_nho", 620, 920), ("thap_bang_nho", 1140, 860),
               ("thap_bang_nho", 520, 250), ("skull", 1160, 230), ("bones", 1180, 260), ("stele", 1270, 210), ("ruins", 900, 800)])
    k.thu("s/7", (300, 500), (330, 520)); k.thu("s/8", (680, 240), shy=110); k.thu("s/8", (980, 780), shy=110); k.thu("s/2", (520, 480)); k.dan("n/13", (180, 530), (180, 590)); k.dan("n/7", (1130, 510), (1180, 500))
    k.tinh_nuoc(); k.tinh_duong(0.9)
    k.rai([("fir", 3), ("fir_nho", 5), ("pine_nho", 3), ("snag", 2), ("boulder", 3), ("bui_tuyet", 4), ("cairn", 1.4), ("icicle", 1.6), ("log", 0.6)], 120, 36, 9, nuoc=16)
    # bậc đá lên Thượng Không Phù Châu (T49): thêm sau khi rải để cảnh cũ không xê dịch
    k.them_loi([(150, 556), (118, 505), (110, 440)], 38, 0.9); k.mo_cho(110, 452, 76); k.cong("troi", 110, 452, "pc_do", "bac", need=dict(realm=[4, 1])); k.dat("steps", 110, 424, 0); k.dat("lamp", 60, 440, light=True); k.dat("lamp", 160, 440, light=True)
    k.lop_nen(1.4, 0.12); k.manh(["#f0f6f8", "#dfe9ef"], 0.58, "n2", dam=0.6); k.ve_duong(); tang_khong(k); ve_tran(k); k.co(1800, 1600); k.bong_cay(None, 0.26); quang_lua(k, 0.2)
    k.quang(770, 380, 110, "#bfe8ff", 0.26); k.vien_toi(0.18)
    return k


def bt_phe():
    k = Khu("bt_phe", "Băng Phong Phế Thành", "tuyet", 1360, 1060, 7202, PHE, "Khu Trúc Cơ Hậu kỳ Băng Thiên: Băng Phong Phế Thành, thành cũ đóng băng trong một đêm, thành chủ còn ngồi trước điện.",
            far=True, amb=0xBCCCEC, vien=["fir", "boulder", "snag", "ruins"], deco=["gravel", "bui_tuyet", "gravel"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "bt_dinh", "dong")
    k.nuoc(("e", 420, 800, 130, 66), ("e", 990, 800, 140, 70), ("e", 1240, 330, 90, 70), lac=36)
    k.duong([(0, 560), (300, 560), (700, 560), (1220, 560)], 62, "da"); k.duong([(700, 980), (700, 560), (700, 250)], 66, "da"); k.duong([(300, 560), (300, 260), (520, 220), (700, 250), (880, 220), (1090, 260), (1090, 560)], 46, "da")
    k.duong([(300, 560), (220, 740), (260, 920), (480, 950), (700, 960), (930, 950), (1160, 900), (1200, 700), (1090, 560)], 44)
    k.san(700, 270, 160, 90); k.san(700, 560, 90, 62)
    k.bai("vuong", "truc", "bang_hau", 1, 700, 280, 34, 4, "canh", 90, realm=2)
    bai_(k, "bang_giap", "giap", (5, 440, 430, 44, 3), (5, 540, 680, 42, 3), (5, 880, 440, 42, 3), (5, 850, 690, 42, 4), (5, 1190, 640, 44, 4), kieu="truc", nep=("canh", "dao"))
    bai_(k, "bang_linh", "linh", (6, 200, 330, 46, 3), (6, 230, 860, 46, 3), (6, 1110, 960 - 20, 44, 4), (6, 1110, 170, 44, 4), kieu="den")
    k.bai("thi", "truc", "bang_thi", 5, 700, 860, 42, 3, "ngu", realm=2)
    do_dac(k, [("thall", 700, 176), ("ttower", 560, 170), ("ttower", 840, 170), ("thome_xam", 200, 440), ("thut_xam", 390, 340), ("thome_xam", 560, 340), ("thut_tuyet", 420, 500 - 20), ("tlibrary", 820, 330), ("thome_xam", 980, 340), ("thut_xam", 990, 480), ("thome_xam", 400, 650), ("thut_tuyet", 260, 660), ("tsmith", 590, 760), ("thome_xam", 810, 780), ("tinn", 980, 660), ("thut_xam", 1090, 690), ("tbarn", 1230, 450),
               ("cot_bang", 640, 330), ("cot_bang", 760, 330), ("cot_ngoc", 600, 260), ("cot_ngoc", 800, 260), ("cot_ngoc_gay", 610, 210), ("cot_ngoc_gay", 790, 210), ("thap_bang", 480, 250), ("thap_bang", 930, 280), ("thap_bang", 340, 750), ("thap_bang", 620, 500), ("thap_bang", 790, 620), ("thap_bang", 1150, 480), ("thap_bang", 1140, 790), ("thap_bang_nho", 240, 500), ("thap_bang_nho", 500, 610), ("thap_bang_nho", 920, 610), ("thap_bang_nho", 1040, 400), ("thap_bang_nho", 580, 880), ("thap_bang_nho", 820, 880),
               ("statue", 640, 510), ("statue", 760, 510), ("vwell", 640, 610), ("lamp", 132, 508), ("lamp", 132, 612), ("vsign", 180, 508), ("vcart", 360, 600), ("vcart", 960, 520), ("vbarrel", 440, 610), ("vtable", 1010, 600), ("skull", 700, 440), ("bones", 460, 540), ("bones", 900, 580), ("stele", 780, 620 - 90), ("vtent", 180, 660), ("vcamp", 150, 690), ("tgate", 700, 978, 0), ("grave", 420, 930), ("grave", 460, 900), ("grave", 960, 910)])
    k.day("twall", 120, 120, 1240, 120, 42, 14, lambda x, y: int(x / 42) % 6 == 4); k.day("twall", 160, 1000, 1240, 1000, 42, 14, lambda x, y: abs(x - 700) < 70 or int(x / 42) % 5 == 2)
    k.thu("s/8", (560, 440), shy=110); k.thu("s/8", (940, 730), shy=110); k.thu("s/15", (400, 580)); k.dan("n/13", (180, 536), (180, 586))
    k.tinh_nuoc(); k.tinh_duong(0.5)
    k.rai([("fir_nho", 2), ("snag", 3), ("ruins", 1.6), ("boulder", 2), ("bui_tuyet", 4), ("icicle", 3), ("cot_bang", 2), ("column", 1.4), ("stump", 1), ("log", 1), ("thap_bang_nho", 1), ("bones", 0.8)], 120, 38, 8)
    k.lop_nen(1.4, 0.12); k.manh(["#dce8ee", "#ccdbe5"], 0.58, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(5); mat_bang(k, k.wm, 0.9)
    m = (k.n1 > 0.55) & (k.n2 > 0.5) & ~k.wm  # băng loang phủ cả mặt phố
    mat_bang(k, m, 0.5, 0.005); k.co(1200, 1200, ~m); k.bong_cay(None, 0.28); quang_lua(k, 0.18)
    for p in k.props:
        if p["f"].startswith(("thap_bang", "cot_ngoc", "cot_bang")):
            k.quang(p["x"], p["y"], 42, "#8fdcff", 0.14)
    k.quang(700, 260, 130, "#9adcff", 0.24); k.vien_toi(0.4)
    # cổng vào Hiểm Địa Tứ Lục (T35 bước 3): thêm sau cùng để không xê dịch vật đã rải
    k.doi_bai("thi", 700, 770); k.mo_cho(700, 985, 40); k.cong("nam", 700, 985, "tl_tram", "bac", need=dict(realm=[3, 1])); k.dat("moc_duong", 640, 956); k.dat("vsign", 762, 954)
    return k


def bt_vuc():
    k = Khu("bt_vuc", "Vô Quang Băng Uyên", "tuyet", 1200, 960, 7303, VUC, "Khu hiểm Băng Thiên: Vô Quang Băng Uyên, khe băng không thấy đáy, sàn trơn, cửu vĩ đen canh kho cũ.",
            hiem=True, kin=True, lang=True, truot=True, fog=165, amb=0x8296C4, vien=["icicle", "boulder", "icicle"], deco=["gravel", "gravel"])
    k.spawn = (1050, 800)
    k.cong("ra", 1110, 800, "bt_dinh", "bac")
    di = [(1200, 800), (1000, 800), (840, 700), (640, 760), (420, 820), (240, 700), (230, 500), (400, 400), (620, 440), (760, 300), (980, 300)]
    k.nuoc(("tru", ("l", di, 74), ("e", 640, 760, 130, 90), ("e", 260, 610, 130, 130), ("e", 420, 390, 130, 96), ("e", 980, 300, 160, 130), ("e", 840, 690, 110, 80), ("e", 480, 180, 150, 80)), lac=44)
    k.kho(("hcn", 1060, 750, 1200, 850), ("l", [(420, 380), (470, 200)], 44))
    k.duong(di, 44); k.duong([(420, 380), (470, 200)], 38); k.san(980, 300, 90, 64)
    k.bai("vuong", "da", "hac_ho", 1, 980, 290, 30, 4, "canh", 60, realm=2)
    bai_(k, "uyen_vien", "vien", (3, 640, 770, 46, 4), (3, 260, 560, 46, 4), (3, 480, 170, 40, 4), kieu="truc", nep=("canh",), every=20)
    bai_(k, "bang_linh", "linh", (5, 840, 660, 40, 4), (5, 400, 810, 40, 4), (5, 640, 430, 38, 4), kieu="den"); k.bai("su", "truc", "tuyet_su", 3, 400, 410, 38, 4, "ngu", 20, realm=2)
    do_dac(k, [("vchest", 1040, 250), ("vchest", 1064, 268), ("altar", 980, 226), ("cot_ngoc", 900, 240), ("cot_ngoc", 1070, 330), ("cot_ngoc_gay", 890, 360), ("thap_bang", 720, 820), ("thap_bang", 180, 660), ("thap_bang", 330, 330), ("thap_bang", 540, 210), ("thap_bang", 900, 750), ("thap_bang_nho", 560, 700), ("thap_bang_nho", 330, 850), ("thap_bang_nho", 520, 380),
               ("quartz", 700, 700), ("quartz", 200, 470), ("quartz", 390, 140), ("quartz", 860, 330), ("lamp", 1060, 750), ("skull", 960, 760), ("bones", 540, 820), ("bones", 300, 480), ("skull", 700, 380), ("quan_tai", 560, 130), ("stele", 1010, 750)])
    k.tinh_nuoc(); k.tinh_duong(0.6)
    k.rai([("icicle", 4), ("cot_bang", 3), ("boulder", 2), ("quartz", 1.4), ("bones", 1), ("skull", 0.6), ("spike", 1)], 60, 40, 8, nuoc=16)
    k.lop_nen(1.6, 0.13); k.manh(["#6f97b4", "#5f86a4"], 0.6, "n2", dam=0.5); mat_bang(k, (k.n1 > 0.46) & ~k.wm, 0.42, 0.006); k.ve_duong(); mat_bang(k, k.dirt, 0.3, 0.004)
    tang_khong(k, ("#02050c", "#050b18", "#0a1428", "#12203c"), ("#101c30", "#1c2e48", "#2c4664", "#446684"), 62, 0.9); k.co(500, 1200); k.bong_cay(None, 0.2)
    for p in k.props:
        if p["f"].startswith(("thap_bang", "cot_ngoc", "cot_bang", "quartz")):
            k.quang(p["x"], p["y"], 54, "#6fc8ff", 0.34)
    quang_lua(k, 0.3); k.vien_toi(0.6)
    return k


# ================================================================ U Nguyên
def un_hoa():
    k = Khu("un_hoa", "Bỉ Ngạn Hoa Nguyên", "truc", 1360, 1060, 7404, HOA, "Khu Trúc Cơ Hậu kỳ U Nguyên: Bỉ Ngạn Hoa Nguyên, cánh đồng hoa đỏ không lá, hoa dẫn đường cho người đã khuất.",
            far=True, amb=0xB0A0C8, vien=["snag_dam", "banyan_nho", "boulder_reu", "snag_dam"], deco=["bi_ngan", "bi_ngan", "fern", "bi_ngan"])
    k.spawn = (700, 170)
    k.cong("bac", 700, 110, "un_tu", "nam"); k.cong("nam", 760, 985, "un_do", "bac"); k.cong("tay", 85, 760, "un_mo", "ra", need=dict(realm=[2, 3]))
    k.nuoc(("l", [(1000, 1200), (1010, 980), (1130, 880), (1300, 820), (1500, 800)], 38), ("e", 990, 500, 96, 58), ("e", 330, 960, 90, 46), lac=48)
    k.duong([(700, 0), (700, 110), (690, 300), (620, 480), (680, 680), (760, 860), (760, 1060)], 54); k.duong([(620, 480), (400, 440), (250, 320), (190, 190)], 42); k.duong([(620, 480), (440, 620), (260, 720), (0, 760)], 42); k.duong([(690, 300), (900, 250), (1100, 310), (1200, 520), (1080, 700), (760, 860)], 42)
    k.san(620, 480, 70, 50); tran(k, 800, 170)
    bai_(k, "hoa_yeu", "yeu", (4, 450, 300, 42, 3), (4, 420, 540, 40, 3), (4, 880, 380, 40, 3), (4, 900, 700, 42, 3), (4, 560, 820, 42, 3), kieu="truc", nep=("canh",), every=18)
    bai_(k, "dan_ho", "ho", (6, 240, 230, 46, 3), (6, 300, 640, 42, 3), (6, 1130, 240, 46, 3), (6, 1200, 660, 44, 3)); k.bai("hon", "den", "chieu_hon", 6, 540, 680, 40, 3, "dao", realm=2)
    do_dac(k, [("co_thu_dem", 500, 400, 26), ("altar", 560, 500), ("stele", 690, 520), ("stele", 540, 440), ("tpavilion", 1010, 400), ("shrine", 200, 130), ("ruins_reu", 1180, 420), ("ruins_reu", 380, 380), ("grave", 190, 700), ("grave", 220, 680), ("grave", 170, 830), ("grave", 210, 820), ("stele", 140, 690), ("vsign", 650, 150), ("vsign", 800, 930), ("lamp", 648, 110), ("lamp", 752, 110), ("lamp", 708, 960), ("lamp", 812, 990), ("lamp", 130, 710), ("lamp", 130, 812),
               ("column_reu", 960, 600), ("column_reu", 1080, 590), ("skull", 620, 760), ("bones", 820, 560), ("vtent", 860, 170), ("vcamp", 850, 210)])
    k.thu("s/15", (520, 380)); k.thu("s/15", (820, 800)); k.thu("s/12", (980, 580)); k.thu("s/9", (360, 860)); k.dan("n/13", (670, 160), (740, 160)); k.dan("n/7", (830, 230), (790, 220))
    k.tinh_nuoc(); k.tinh_duong(1.4)
    den_duong(k, [(690, 300), (620, 480), (680, 680), (760, 860)], 120, 34, 2)
    k.rai([("snag_dam", 4), ("banyan_nho", 2), ("boulder_reu", 3), ("stump", 1), ("log", 1), ("snag", 1.4), ("ruins_reu", 0.4), ("grave", 1)], 80, 46, 10)
    k.rai([("bi_ngan_cum", 5), ("bi_ngan", 4)], 330, 24, 3, bai=0.4)
    k.rai_noi(["lotus", "lily"], 26)
    k.lop_nen(1.5, 0.12); hoa = k.manh(["#6a2230", "#7e2c38", "#58202c"], 0.50, "n2", dam=0.55); k.manh(["#8c3440", "#a03c46"], 0.60, "n2", dam=0.5); k.ve_duong(); k.ve_nuoc(6, "dam"); ve_tran(k)
    ch = hoa & ~k.dirt & ~k.wm & (k.rs.rand(k.H, k.W) > 0.988)  # cánh hoa lấm tấm
    for d, c in ((0, "#e8484e"), (1, "#ff8a76")):
        k.a[np.roll(ch, d, 1)] = hx(c)
    k.co(4200, 2400); k.bong_cay(["#8a2a36", "#5a2030"], 0.34); quang_den(k, 0.28); k.vien_toi(0.5)
    return k


def un_do():
    k = Khu("un_do", "Vong Xuyên Cổ Độ", "truc", 1360, 1060, 7505, DO, "Khu Trúc Cơ Hậu kỳ U Nguyên: Vong Xuyên Cổ Độ, bến đò cũ trên sông quên, đèn trôi đầy mặt nước, đà công còn chờ khách.",
            far=True, amb=0x98A4D0, fog=190, vien=["snag_dam", "pine", "boulder_reu", "willow"], deco=["fern", "bi_ngan", "moss", "fern"])
    k.spawn = (700, 170)
    k.cong("bac", 700, 110, "un_hoa", "nam")
    k.nuoc(("l", [(-160, 540), (240, 560), (700, 540), (1100, 566), (1540, 530)], 92), lac=50)
    k.cau(360, 420, 360, 690, 56); k.cau(1040, 420, 1040, 700, 56); k.cau(700, 420, 700, 500, 50, "ben"); k.cau(640, 640, 640, 700, 44, "ben")
    k.duong([(700, 0), (700, 110), (700, 330)], 56); k.duong([(360, 340), (700, 330), (1040, 340)], 52); k.duong([(360, 340), (360, 720), (500, 860), (700, 870), (900, 860), (1040, 720), (1040, 340)], 48); k.duong([(360, 340), (220, 240), (160, 150)], 40); k.duong([(1040, 340), (1190, 240), (1230, 140)], 40); k.duong([(500, 860), (300, 900), (150, 860)], 40); k.duong([(900, 860), (1100, 910), (1240, 860)], 40); k.duong([(700, 330), (700, 430)], 44)
    k.san(700, 870, 140, 80); k.san(700, 340, 84, 50)
    k.bai("vuong", "den", "dao_cong", 1, 700, 870, 34, 4, "canh", 90, realm=2)
    bai_(k, "do_hon", "hon", (6, 480, 240, 46, 3), (6, 920, 240, 46, 3), (6, 180, 760, 46, 3), (6, 1220, 760, 44, 4), kieu="den")
    bai_(k, "thuy_thi", "thi", (5, 200, 370, 44, 3), (5, 1200, 370, 44, 3), (5, 440, 760, 40, 4), (5, 930, 760, 40, 4), (5, 300, 960, 40, 4), kieu="truc", nep=("canh", "dao"))
    k.bai("den", "den", None, 5, 1090, 960, 42, 4, "ngu", realm=2)
    do_dac(k, [("thut_reu", 540, 260), ("vtable", 590, 290), ("vbench", 566, 300), ("tpavilion", 830, 250), ("vsign", 650, 150), ("lamp", 648, 110), ("lamp", 752, 110), ("lamp", 322, 410), ("lamp", 398, 410), ("lamp", 1002, 410), ("lamp", 1078, 410), ("lamp", 322, 706), ("lamp", 398, 706), ("lamp", 1002, 716), ("lamp", 1078, 716), ("vlantern", 660, 412), ("vlantern", 742, 412), ("altar", 700, 804), ("statue", 610, 820), ("statue", 790, 820), ("column_reu", 580, 900), ("column_reu", 820, 900), ("tripod", 640, 930), ("tripod", 760, 930),
               ("ruins_reu", 120, 240), ("ruins_reu", 1260, 260), ("shrine", 1240, 100), ("grave", 90, 900), ("grave", 124, 910), ("grave", 100, 940), ("stele", 170, 920), ("grave", 1280, 910), ("grave", 1250, 930), ("vbasket", 760, 400), ("luoi", 480, 400), ("skull", 700, 760), ("bones", 540, 900), ("bones", 880, 920), ("willow", 460, 400), ("willow", 900, 410), ("willow", 240, 690), ("willow", 1160, 700)])
    k.thu("s/15", (420, 260)); k.thu("s/12", (1000, 260)); k.thu("s/9", (600, 960)); k.dan("n/13", (670, 160), (740, 160)); k.dan("n/3", (640, 400), (600, 410))
    thuyen(k, ("thuyen_mui", 780, 500), ("thuyen", 570, 590, 1), ("thuyen_mui", 180, 540, 1), ("thuyen", 1230, 560), ("xac_thuyen", 900, 590), ("thuyen", 480, 520))
    k.tinh_nuoc(); k.tinh_duong(0.9)
    k.rai([("snag_dam", 3), ("pine", 3), ("willow", 3), ("banyan_nho", 2), ("boulder_reu", 3), ("stump", 1), ("log", 1), ("grave", 1), ("reed", 3), ("pine_nho", 2)], 140, 38, 10); k.rai([("bi_ngan", 3), ("bi_ngan_cum", 2)], 70, 34, 4)
    k.rai_noi(["den_troi", "den_troi", "lotus", "den_troi", "lily"], 58, 34, 14)
    k.lop_nen(1.5, 0.12); k.manh(["#3c4a50", "#465860"], 0.6, "n2", dam=0.5); k.ve_duong(); k.ve_nuoc(9, "dam"); k.ve_cau(); k.co(3800, 1800); k.bong_cay(["#4a5a50", "#6a5a50"], 0.36); quang_den(k, 0.32)
    for p in k.noi:
        if p["f"] == "den_troi":
            k.quang(p["x"], p["y"], 30, "#ffb45e", 0.42)
    k.quang(700, 850, 130, "#6a88d8", 0.26); k.vien_toi(0.5)
    # cổng vào Hiểm Địa Tứ Lục (T35 bước 3): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(1240, 132); k.cong("dong", 1240, 132, "tl_tram", "tay", need=dict(realm=[3, 1])); k.dat("moc_duong", 1186, 112); k.dat("lamp", 1286, 160, light=True)
    return k


def un_mo():
    k = Khu("un_mo", "Vạn Mộ Lĩnh", "truc", 1200, 960, 7606, MO, "Khu hiểm U Nguyên: Vạn Mộ Lĩnh, nghìn nấm mồ xếp vòng quanh đỉnh đồi, thi tướng đứng canh mộ chủ.",
            hiem=True, fog=165, amb=0x8C90BC, vien=["snag_dam", "grave", "boulder_reu", "snag_dam"], deco=["bi_ngan", "bones", "moss", "gravel"])
    k.spawn = (1050, 760)
    k.cong("ra", 1110, 760, "un_hoa", "tay")
    k.duong([(1200, 760), (1000, 760), (860, 820), (600, 850), (340, 790), (190, 600), (230, 380), (420, 220), (680, 180), (900, 270), (960, 450), (840, 600), (620, 620), (460, 520), (600, 430)], 42); k.san(600, 430, 90, 60)
    k.bai("vuong", "truc", "thi_tuong", 1, 600, 430, 28, 4, "canh", 60, realm=2)
    bai_(k, "mo_lang", "lang", (5, 700, 780, 44, 4), (5, 220, 700, 42, 4), (5, 800, 240, 42, 4), (5, 940, 560, 42, 4)); bai_(k, "chieu_hon", "hon", (5, 400, 700, 40, 4), (5, 400, 280, 42, 4), kieu="den"); bai_(k, "thuy_thi", "thi", (4, 730, 540, 38, 4), (4, 250, 480, 38, 4), kieu="truc", nep=("canh",))
    # mồ xếp thành vòng cung quanh đỉnh
    k.san(600, 430, 60, 40)
    for R, n in ((150, 13), (232, 21), (330, 30), (430, 38)):
        for i in range(n):
            a = 2 * math.pi * (i + 0.3 * (R % 3)) / n
            x, y = 600 + R * 1.18 * math.cos(a), 470 + R * 0.78 * math.sin(a)
            gan = min(tn_seg(x, y, *p, *q) for p, q in zip(k.duong_[0][0], k.duong_[0][0][1:]))
            if 60 < x < 1130 and 80 < y < 900 and gan > 40 and all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] * 0.8 + 8 for b in k.packs) and math.hypot(x - 1110, y - 760) > 110:
                k.dat("stele" if i % 9 == 4 else "grave", x, y, fx=i % 2 == 1)
    do_dac(k, [("quan_tai", 540, 380), ("quan_tai_mo", 660, 380), ("altar", 600, 372), ("vchest", 560, 480), ("vchest", 640, 486), ("statue", 510, 440), ("statue", 690, 440), ("ttower", 960, 340), ("shrine", 160, 860), ("ruins_reu", 1040, 420), ("lamp", 1064, 712), ("lamp", 1064, 812), ("vsign", 1016, 712)])
    k.thu("s/15", (520, 760)); k.thu("s/15", (860, 400)); k.thu("s/9", (330, 620))
    k.tinh_nuoc(); k.tinh_duong(0.7)
    k.rai([("snag_dam", 5), ("snag", 2), ("boulder_reu", 2), ("stump", 2), ("bones", 2), ("skull", 2), ("quan_tai", 0.4), ("log", 1), ("moss", 2)], 74, 38, 8); k.rai([("bi_ngan", 3), ("bi_ngan_cum", 1)], 60, 32, 4)
    k.lop_nen(1.6, 0.14); k.manh(["#4a4650", "#54505a"], 0.6, "n2", dam=0.5); k.ve_duong()
    k.wm = np.zeros((k.H, k.W), bool); k.co(2600, 1400); k.bong_cay(["#4a4438", "#5a4a44"], 0.36); quang_den(k, 0.3); k.quang(600, 420, 120, "#7ac88a", 0.3)
    for p in k.props:
        if p["f"] == "stele":
            k.quang(p["x"], p["y"], 36, "#7ac88a", 0.22)
    k.vien_toi(0.6)
    return k


def tn_seg(px, py, x0, y0, x1, y1):
    dx, dy = x1 - x0, y1 - y0
    t = max(0, min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy + 1e-9)))
    return math.hypot(px - x0 - t * dx, py - y0 - t * dy)


# ================================================================ Hoàng Sa
def hs_lau():
    k = Khu("hs_lau", "Cổ Sa Phế Đô", "viem", 1360, 1060, 7707, LAU, "Khu Trúc Cơ Hậu kỳ Hoàng Sa: Cổ Sa Phế Đô, kinh đô cũ chìm trong cát, tượng vua chỉ còn cái đầu.",
            far=True, vien=[XR, "boulder_cat", "column_cat", "ruins_cat"], deco=["gravel", "bones", "gravel"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "hs_hiep", "dong"); k.cong("dong", 1275, 520, "hs_kinh", "tay"); k.cong("nam", 420, 985, "hs_nguc", "ra", need=dict(realm=[2, 3]))
    k.nuoc(("e", 1130, 850, 80, 42), lac=30)
    k.duong([(0, 560), (300, 556), (700, 540), (1060, 530), (1360, 520)], 60, "da"); k.duong([(700, 880), (700, 540), (700, 330)], 64, "da"); k.duong([(300, 556), (280, 330), (420, 200), (700, 190), (980, 210), (1090, 340), (1060, 530)], 44); k.duong([(300, 556), (330, 760), (420, 860), (420, 1060)], 44); k.duong([(420, 860), (700, 880), (980, 860), (1080, 720), (1060, 530)], 44)
    k.san(700, 340, 150, 76); k.san(700, 540, 80, 56); tran(k, 230, 640)
    bai_(k, "kim_giap", "giap", (5, 440, 420, 44, 3), (5, 540, 700, 42, 3), (5, 880, 420, 44, 3), (5, 860, 690, 42, 3), (5, 1170, 700, 42, 3), kieu="truc", nep=("canh", "dao"))
    bai_(k, "sa_su", "su", (3, 580, 400, 34, 3), (3, 820, 330, 34, 3), (3, 990, 930, 40, 3), kieu="truc", nep=("canh",), every=20); bai_(k, "sa_ngo", "ngo", (6, 200, 220, 46, 3), (6, 1180, 200, 46, 3)); k.bai("tru", "da", "sa_tru", 5, 200, 850, 44, 3, "dao", realm=2)
    do_dac(k, [("tuong_vua", 700, 262, 36), ("statue_cat", 590, 300), ("statue_cat", 810, 300), ("thall_cat", 500, 200), ("ttemple_cat", 900, 200), ("thome_cat", 390, 340), ("thome_dat", 520, 480 - 20), ("thome_cat", 980, 440), ("ttower_cat", 1010, 300), ("thome_dat", 450, 640), ("thome_cat", 620, 760), ("thome_dat", 800, 770), ("ttavern_cat", 960, 640), ("thome_cat", 200, 460), ("thome_dat", 1190, 420), ("tpavilion_cat", 560, 880)]
             + [("column_cat", x, y) for x in (630, 770) for y in (430, 480, 610, 670, 730)] + [("ruins_cat", 340, 480), ("ruins_cat", 1000, 760), ("ruins_cat", 280, 730), ("ruins_cat", 840, 480 - 10), ("vwell", 760, 580), ("vcart", 360, 620), ("vcart", 1080, 600), ("lamp", 132, 508), ("lamp", 132, 612), ("lamp", 1226, 470), ("lamp", 1226, 572), ("lamp", 370, 960), ("lamp", 470, 960), ("vsign", 180, 508), ("vsign", 1190, 470), ("vsign", 470, 920),
               ("vtent", 280, 600 + 20), ("vcamp", 260, 660), ("skull", 700, 640), ("bones", 560, 560), ("bones", 900, 560), ("dua", 1034, 850), ("dua", 1200, 880), ("dua", 1150, 910), ("stele", 640, 580)])
    k.day("twall_cat", 130, 120, 1240, 120, 42, 14, lambda x, y: int(x / 42) % 5 == 3)
    bay_(k, "lun", (580, 620, 34), (1130, 440 - 100, 34), (330, 260, 32), (880, 940, 34)); bay_(k, "loc", (520, 800, 26), (1140, 620, 26), di=[60, 30])
    k.thu("s/18", (640, 500), shy=110); k.thu("s/9", (760, 820)); k.thu("s/17", (1180, 820)); k.dan("n/13", (180, 536), (180, 586)); k.dan("n/11", (1210, 540), (1230, 560))
    k.tinh_nuoc(); k.tinh_duong(0.7)
    k.rai([("ruins_cat", 2), ("column_cat", 3), ("boulder_cat", 3), ("cot_da_nho", 2), (XR, 3), ("thorn", 2), ("bones", 2), ("skull", 1), ("cairn_cat", 1), ("vwall_cat", 2), ("vbarrel", 0.5)], 130, 40, 9, xa_bay(k))
    k.lop_nen(1.4, 0.10); k.manh(["#dcbc88", "#cfae78"], 0.60, "n2", dam=0.5); k.con_cat(170, 0.12, soi=False); k.ve_duong()
    phu = (k.f["da"] < 1) & (k.n1 * 0.6 + k.n2 * 0.4 > 0.56)  # cát tràn lên mặt phố
    k.a[phu] = k.a[phu] * 0.3 + hx("#cda874") * 0.7
    k.ve_nuoc(6); cat_lun(k); ve_tran(k); k.co(1300, 1200); k.bong_cay(None, 0.26); quang_lua(k, 0.2); k.vien_toi(0.32)
    return k


def hs_kinh():
    k = Khu("hs_kinh", "Lưu Ly Kính Hồ", "viem", 1360, 1060, 7808, KINH, "Khu Trúc Cơ Hậu kỳ Hoàng Sa: Lưu Ly Kính Hồ, chỗ Chu Tước từng đáp xuống, cát chảy thành một mặt gương lớn.",
            far=True, vien=["boulder_cat", "luu_ly_nho", XR, "cot_da_nho"], deco=["gravel", "gravel"])
    k.spawn = (150, 540)
    k.cong("tay", 85, 540, "hs_lau", "dong")
    k.duong([(0, 540), (150, 540), (330, 540)], 56); k.duong([(330, 540), (600, 545)], 42); k.duong([(800, 540), (1080, 530), (1240, 520)], 42); k.duong([(330, 540), (290, 330), (420, 180), (700, 130), (980, 170), (1180, 320), (1240, 520)], 42); k.duong([(330, 540), (290, 760), (430, 910), (700, 960), (980, 910), (1190, 740), (1240, 520)], 42)
    k.san(700, 540, 104, 74)
    k.bai("vuong", "den", "kinh_vuong", 1, 700, 520, 34, 4, "canh", 90, realm=2)
    bai_(k, "luu_kinh", "kinh", (5, 470, 440, 44, 3), (5, 540, 690, 44, 3), (5, 900, 380, 44, 4), (5, 890, 680, 44, 4), (5, 700, 330, 38, 3), kieu="den", nep=("canh", "dao"))
    bai_(k, "tinh_hat", "hat", (6, 230, 260, 46, 3), (6, 230, 840, 46, 3), (6, 1150, 210, 46, 4), (6, 1160, 860, 46, 4)); k.bai("lang", "da", "hoa_lang", 5, 700, 820, 42, 4, "dao", realm=2)
    do_dac(k, [("luu_ly", 610, 470), ("luu_ly_lam", 790, 470), ("luu_ly", 600, 620), ("luu_ly_lam", 800, 622), ("luu_ly", 420, 340), ("luu_ly_lam", 560, 360), ("luu_ly", 860, 280), ("luu_ly_lam", 1000, 470), ("luu_ly", 1010, 620), ("luu_ly_lam", 400, 640), ("luu_ly", 470, 800), ("luu_ly_lam", 640, 760), ("luu_ly", 820, 800), ("luu_ly_lam", 960, 800), ("luu_ly", 560, 230), ("luu_ly_lam", 820, 210), ("luu_ly_nho", 370, 470), ("luu_ly_nho", 520, 560), ("luu_ly_nho", 900, 560), ("luu_ly_nho", 1050, 380), ("luu_ly_nho", 1090, 660), ("luu_ly_nho", 720, 700), ("luu_ly_nho", 600, 880),
               ("altar", 700, 452), ("statue_cat", 640, 420), ("statue_cat", 760, 420), ("lamp", 130, 490), ("lamp", 130, 592), ("vsign", 180, 492), ("vtent", 180, 650), ("vcamp", 216, 660), ("tru_kim_o", 700, 220, 20), ("ruins_cat", 1240, 640), ("stele", 1290, 470), ("skull", 640, 580), ("bones", 830, 600), ("bones", 470, 540)])
    bay_(k, "loc", (330, 420, 26), (1070, 760, 26), di=[56, 30])
    k.thu("s/18", (560, 480), shy=110); k.thu("s/18", (960, 740), shy=110); k.thu("s/2", (1210, 600), (1230, 620)); k.dan("n/13", (180, 514), (180, 566))
    k.tinh_nuoc(); k.tinh_duong(0.9)
    ho = np.hypot((k.xx - k.px(700, 0)[0]) / (500 * UNIT), (k.yy - k.px(0, 540)[1]) / (366 * UNIT)) + (k.n1 - 0.5) * 0.34 + (k.n2 - 0.5) * 0.12
    k._chuan_bi()
    vung = lambda x, y: ho[k._o8(x, y)] > 1.03 and xa_bay(k)(x, y)
    k.rai([(XR, 4), ("xuong_rong_hoa", 1), ("boulder_cat", 3), ("cot_da_nho", 3), ("cot_da", 1.6), ("thorn", 2), ("scholar_cat", 1.6), ("luu_ly_nho", 2), ("spike_cat", 1.6), ("cairn_cat", 1), ("bones", 1)], 130, 36, 9, vung)
    k.rai([("luu_ly_nho", 2), ("quartz", 3), ("spike_cat", 1), ("bones", 0.6)], 40, 56, 10, lambda x, y: not vung(x, y) and xa_bay(k)(x, y))
    k.lop_nen(1.4, 0.10); k.manh(["#ecd0a4", "#dfc094"], 0.62, "n2", dam=0.5); k.con_cat(150, 0.12, soi=False)
    vet = {a: b.copy() for a, b in k.f.items()}
    k.ve_duong(); guong = (ho < 1) & (np.hypot((k.xx - k.px(700, 0)[0]) / (120 * UNIT), (k.yy - k.px(0, 540)[1]) / (88 * UNIT)) + (k.n3 - 0.5) * 0.3 > 1)
    mat_kinh(k, guong)
    m = guong & (vet["dat"] < 0.8) & (k.n3 > 0.42)
    k.a[m] = np.minimum(250, k.a[m] * 1.06)
    k.a[(np.abs(ho - 1) < 0.014)] = hx("#fff2d8")
    k.co(900, 1000, ho > 1.03); k.bong_cay(None, 0.24); quang_lua(k, 0.2)
    for p in k.props:
        if p["f"].startswith("luu_ly"):
            k.quang(p["x"], p["y"], 46, "#8ce8d8" if p["f"].endswith("lam") else "#ffc0a0", 0.16)
    k.vien_toi(0.3)
    # cổng vào Hiểm Địa Tứ Lục (T35 bước 3): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(700, 112); k.cong("bac", 700, 112, "tl_tram", "dong", need=dict(realm=[3, 1])); k.dat("moc_duong", 646, 92); k.dat("lamp", 760, 96, light=True)
    return k


def mat_kinh(k, m):
    """Mặt lưu ly: mảng màu hồng cam và lam ngọc loang vào nhau, đường nối sáng, vệt bóng chéo."""
    B = np.array([hx(c) for c in ("#a86a80", "#cc8c8c", "#e8b49c", "#f4d4b0")])
    L = np.array([hx(c) for c in ("#4a8a94", "#6cb0ac", "#96d0c0", "#c4ecd4")])
    t = np.clip((k.n2 * 0.5 + k.n3 * 0.5 - 0.5) * 3.2 + 1.6 + k.bay4 * 0.5, 0, 3.99).astype(int)
    lam = (k.n1 + (k.n3 - 0.5) * 0.14) > 0.52
    k.a[m & ~lam] = B[t][m & ~lam]
    k.a[m & lam] = L[t][m & lam]
    v = m & (np.abs(k.n2 - 0.5) < 0.005)
    k.a[v] = hx("#fff6e4")
    k.a[np.roll(v, 1, 0) & m & ~v] = hx("#8a5a70")
    bong = m & (((k.xx + k.yy * 1.7 + k.n1 * 150) % 190) < 13) & (k.n2 > 0.45)
    k.a[bong] = np.minimum(255, k.a[bong] * 1.13 + 5)


def hs_nguc():
    k = Khu("hs_nguc", "Phần Thiên Hỏa Ngục", "viem", 1200, 960, 7909, NGUC, "Khu hiểm Hoàng Sa: Phần Thiên Hỏa Ngục, bãi đá trôi trên biển lửa dưới kinh đô cũ, cự trư ngủ trên mỏ quặng.",
            hiem=True, kin=True, lang=True, amb=0xD8A08C, vien=["spike_den", "boulder_den", "lava"], deco=["gravel", "bones", "gravel"])
    k.spawn = (420, 180)
    k.cong("ra", 420, 110, "hs_lau", "nam")
    dao = [("e", 420, 170, 180, 120), ("e", 250, 460, 170, 130), ("e", 330, 780, 190, 110), ("e", 680, 720, 150, 110), ("e", 620, 420, 140, 100), ("e", 900, 280, 190, 130), ("e", 970, 660, 170, 170)]
    k.nuoc(("tru", *dao), lac=46)
    k.kho(("hcn", 370, 60, 470, 200), ("l", [(400, 250), (300, 400)], 34), ("l", [(260, 560), (300, 700)], 34), ("l", [(480, 790), (580, 740)], 32), ("l", [(560, 200), (780, 250)], 32), ("l", [(940, 390), (960, 520)], 34), ("l", [(400, 440), (500, 430)], 32))
    k.duong([(420, 0), (420, 170), (300, 400), (250, 480), (290, 700), (340, 780), (580, 740), (700, 720)], 44); k.duong([(420, 170), (780, 250), (900, 290), (950, 450), (970, 660)], 44); k.duong([(250, 460), (500, 430), (620, 420)], 40); k.san(970, 670, 90, 66)
    k.bai("vuong", "da", "dia_tru", 1, 970, 660, 30, 4, "canh", 60, realm=2)
    bai_(k, "nguc_quy", "quy", (5, 230, 450, 42, 4), (5, 690, 730, 40, 4), (5, 880, 250, 44, 4), (4, 620, 410, 34, 4), kieu="den"); bai_(k, "hoa_lang", "lang", (5, 330, 800, 42, 4), (4, 1010, 340 + 200, 36, 4))
    do_dac(k, [("vchest", 1040, 620), ("vchest", 1060, 640), ("copper", 900, 620), ("copper", 1080, 700), ("copper", 920, 740), ("copper", 1040, 760), ("altar", 970, 590), ("cot_da_to", 180, 560), ("cot_da_to", 760, 640), ("cot_da_to", 1040, 220), ("cot_da_to", 240, 860), ("lamp", 372, 160), ("lamp", 470, 160), ("vsign", 480, 200), ("lava", 560, 480), ("lava", 700, 470), ("lava", 330, 540), ("lava", 820, 360), ("skull", 330, 250), ("bones", 440, 760), ("quan_tai_mo", 780, 760), ("statue_cat", 820, 190), ("statue_cat", 980, 180)])
    bay_(k, "lua", (350, 330, 30), (270, 640, 30), (520, 770, 28), (860, 380, 30), (1010, 460, 28), (640, 640, 28), (180, 400, 28), (400, 860, 28))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    k.rai([("spike_den", 4), ("boulder_den", 3), ("lava", 3), ("cot_da_nho", 1.6), ("copper", 1.6), ("skull", 1.6), ("bones", 2)], 74, 38, 8, xa_bay(k), nuoc=14)
    k.lop_nen(1.7, 0.14); k.manh(["#2c1a1e", "#341e20"], 0.58, "n2", dam=0.6); k.nut("#ff7a2a", 0.005, "n3", k.n1 > 0.52); k.ve_duong(); k.ve_nuoc(8, "dung_nham"); lo_chay(k); k.co(500, 1600); k.bong_cay(None, 0.24); quang_lua(k, 0.34); k.vien_toi(0.5)
    return k


# ================================================================ Hải Châu
def hc_long():
    k = Khu("hc_long", "Long Cung Di Chỉ", "dao", 1360, 1060, 8110, LONG, "Khu Trúc Cơ Hậu kỳ Hải Châu: Long Cung Di Chỉ, nền cung điện cũ trồi lên khi biển rút, cột rồng còn đứng hai hàng.",
            far=True, vien=["scholar_bien", "san_ho", TIM, "boulder"], deco=["gravel", "daisy", "gravel"])
    k.spawn = (700, 170)
    k.cong("bac", 700, 110, "hc_loi", "nam"); k.cong("dong", 1275, 600, "hc_mu", "tay"); k.cong("tay", 85, 800, "hc_uyen", "ra", need=dict(realm=[2, 3]))
    k.nuoc(("bien", "n", 60), ("e", 300, 420, 110, 64), ("e", 1070, 330, 116, 60), ("e", 380, 960, 150, 70), ("e", 1130, 920, 170, 90), ("e", 60, 120, 170, 110), lac=48)
    k.duong([(700, 0), (700, 110), (700, 420), (700, 600), (700, 850)], 66, "da"); k.duong([(700, 600), (980, 610), (1360, 600)], 56, "da"); k.duong([(700, 600), (440, 620), (260, 740), (0, 800)], 46); k.duong([(700, 250), (480, 230), (220, 240), (150, 420), (220, 600), (440, 620)], 42); k.duong([(700, 250), (900, 210), (1180, 200), (1240, 400), (1160, 600)], 42); k.duong([(700, 840), (520, 840), (440, 620)], 42); k.duong([(700, 840), (900, 860), (980, 610)], 42)
    k.san(700, 600, 120, 80); k.san(700, 860, 150, 66); tran(k, 820, 170)
    bai_(k, "long_ve", "ve", (4, 560, 420, 40, 3), (4, 840, 440, 40, 3), (4, 560, 740, 38, 3), (4, 850, 730, 40, 3), (3, 1130, 440, 38, 3), kieu="truc", nep=("canh",), every=18)
    bai_(k, "hai_ngo", "ngo", (6, 400, 150, 46, 3), (6, 1060, 160, 44, 3), (6, 180, 560, 44, 3), (6, 1090, 760, 44, 3)); k.bai("lang", "da", "trieu_lang", 6, 320, 640, 40, 3, "ngu", realm=2)
    do_dac(k, [("cot_rong", x, y) for x in (622, 778) for y in (240, 330, 420)] + [("cot_rong_gay", 622, 510), ("cot_rong", 778, 510), ("cot_rong", 622, 700), ("cot_rong_gay", 778, 700), ("cot_rong_gay", 480, 540), ("cot_rong_gay", 930, 540), ("cot_rong", 1010, 680), ("cot_rong_gay", 390, 700)]
            + [("thall", 700, 930, 34), ("statue", 600, 860), ("statue", 800, 860), ("trai_ngoc", 640, 640), ("trai_ngoc", 760, 640), ("trai_ngoc", 260, 340), ("trai_ngoc", 1000, 260), ("altar", 640, 560), ("stele", 560, 590), ("stele", 850, 650), ("lamp", 648, 130), ("lamp", 752, 130), ("lamp", 1226, 550), ("lamp", 1226, 652), ("lamp", 130, 752), ("lamp", 130, 852), ("vsign", 640, 170), ("vsign", 1190, 552), ("vsign", 180, 750),
               ("xac_thuyen", 960, 330 + 90), ("ruins", 440, 330), ("ruins", 920, 330), ("ruins", 480, 860 - 60), ("stele", 520, 180), ("stele", 900, 140), ("vtent", 880, 210 + 50), ("skull", 700, 460), ("bones", 540, 660), ("bones", 900, 660), ("luoi", 1240, 700)])
    k.thu("s/1", (600, 380), shy=110); k.thu("s/1", (1060, 640), shy=110); k.thu("s/0", (820, 880), (850, 886)); k.thu("s/9", (440, 740)); k.dan("n/15", (670, 160), (740, 170)); k.dan("n/13", (1210, 580), (1220, 630))
    k.tinh_nuoc(); k.tinh_duong(0.6)
    ven_ho(k, 60, 34, ("san_ho", TIM, VANG, "scholar_bien", "reed"))
    k.rai([("san_ho", 3), (TIM, 3), (VANG, 3), ("scholar_bien", 3), ("boulder", 2), ("ruins", 1.4), ("column", 2), ("cot_rong_gay", 0.5), ("bones", 1), ("moss", 2), ("trai_ngoc", 0.5)], 150, 36, 8)
    k.lop_nen(1.4, 0.10); k.manh(["#d8cca8", "#cabd98"], 0.60, "n2", dam=0.55); k.manh(["#5a9a94", "#4c8a88"], 0.62, "n3", dam=0.4); k.ve_duong(); k.ve_nuoc(30, "bien"); ran_san_ho(k); ve_tran(k); ngan_cat(k, 260)
    k.co(1800, 1800, k_xa_bo(k) > 30); k.bong_cay(["#f4b4c8", "#9ad8d0"], 0.24)
    for p in k.props:
        if p["f"] == "cot_rong":
            k.quang(p["x"], p["y"], 44, "#a8f0e8", 0.16)
    k.vien_toi(0.28)
    return k


def hc_mu():
    k = Khu("hc_mu", "Mê Vụ Đảo", "dao", 1360, 1060, 8211, MU, "Khu Trúc Cơ Hậu kỳ Hải Châu: Mê Vụ Đảo, năm hòn đảo trong sương quanh năm, giữa đảo có gốc cây già biết đi.",
            far=True, fog=170, amb=0xC4CCDC, vien=["willow", "scholar_bien", "snag", "banana"], deco=["fern", "moss", "gravel", "fern"])
    k.spawn = (150, 560)
    k.cong("tay", 85, 560, "hc_long", "dong")
    dao = [(130, 560, 240, 180), (400, 230, 230, 130), (420, 860, 230, 120), (720, 540, 220, 170), (1010, 230, 230, 140), (1010, 850, 240, 130), (1210, 540, 170, 150)]
    k.nuoc(("tru", *[("e", *q) for q in dao]), lac=54)
    k.kho(("hcn", 0, 510, 200, 610))
    k.cau(340, 560, 540, 560, 52); k.cau(900, 540, 1070, 540, 52); k.cau(600, 236, 800, 236, 48); k.cau(620, 850, 800, 850, 48); k.cau(260, 330, 260, 440, 48); k.cau(280, 680, 280, 790, 48); k.cau(1180, 340, 1180, 430, 48); k.cau(1180, 650, 1180, 760, 48)
    k.kho(("e", 260, 310, 48, 44), ("e", 260, 450, 48, 40), ("e", 280, 670, 48, 40), ("e", 280, 800, 48, 40), ("e", 1180, 330, 48, 40), ("e", 1180, 440, 48, 40), ("e", 1180, 640, 48, 40), ("e", 1180, 770, 48, 40))
    k.duong([(0, 560), (180, 560), (360, 560)], 54); k.duong([(530, 560), (720, 550), (910, 540)], 54); k.duong([(1060, 540), (1180, 540)], 50); k.duong([(200, 550), (260, 440), (260, 320), (400, 240), (610, 236)], 40); k.duong([(790, 236), (1010, 230), (1180, 330), (1180, 440), (1190, 540)], 40); k.duong([(200, 570), (280, 680), (280, 790), (420, 860), (630, 850)], 40); k.duong([(790, 850), (1010, 850), (1180, 770), (1180, 640), (1190, 540)], 40)
    k.san(720, 550, 100, 70)
    k.bai("vuong", "truc", "thu_vuong", 1, 720, 530, 34, 4, "canh", 90, realm=2)
    bai_(k, "vu_anh", "anh", (6, 420, 190, 42, 3), (6, 440, 900, 40, 3), (6, 1040, 180, 42, 4), (6, 1040, 890, 40, 4), kieu="den"); bai_(k, "vu_vien", "vien", (4, 330, 280, 36, 3), (4, 360, 830, 36, 3), (4, 930, 270, 38, 4), (4, 930, 820, 38, 4), (4, 1240, 500, 38, 4), kieu="truc", nep=("canh", "dao")); k.bai("yeu", "truc", "san_ho_yeu", 3, 850, 630, 32, 4, "canh", realm=2)
    do_dac(k, [("altar", 720, 480), ("statue", 640, 500), ("statue", 800, 500), ("stele", 630, 610), ("stele", 810, 610), ("banyan", 600, 470), ("banyan", 850, 470), ("vsign", 180, 506), ("lamp", 132, 508), ("lamp", 132, 612), ("lamp", 340, 520), ("lamp", 340, 600), ("lamp", 536, 520), ("lamp", 536, 600), ("lamp", 906, 500), ("lamp", 906, 580), ("lamp", 1066, 500), ("lamp", 1066, 580), ("thut", 150, 460), ("vcamp", 200, 480), ("luoi", 110, 640), ("vtent", 1240, 610), ("xac_thuyen", 480, 280 + 20), ("xac_thuyen_hai", 960, 900), ("shrine", 360, 170), ("ruins_reu", 1080, 270), ("ruins_reu", 480, 820), ("skull", 720, 620), ("bones", 660, 440), ("grave", 1080, 800), ("grave", 1110, 810)])
    thuyen(k, ("thuyen", 560, 400), ("thuyen_mui", 880, 380, 1), ("xac_thuyen", 700, 960), ("thuyen", 720, 130, 1), ("thuyen_mui", 80, 860), ("xac_thuyen_hai", 1290, 260, 1))
    k.thu("s/1", (560, 540), shy=110); k.thu("s/12", (400, 300)); k.thu("s/1", (1000, 780), shy=110); k.dan("n/15", (200, 530), (160, 520)); k.dan("n/13", (180, 536), (180, 586))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    ven_ho(k, 60, 36, ("reed", "reed", "scholar_bien", "willow", "san_ho"))
    k.rai([("willow", 4), ("banana", 2), ("banyan_nho", 2), ("scholar_bien", 2), ("snag", 2), ("boulder_reu", 2), ("stump", 1), ("log", 1), ("fern", 2), ("moss", 2), ("pine", 1.4)], 120, 36, 9, nuoc=16)
    k.lop_nen(1.4, 0.10); k.manh(["#8c9c88", "#7e9080"], 0.60, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(46, "bien"); buoc_cau(k); k.ve_cau(); ngan_cat(k, 160)
    suong = np.clip((k.n1 * 0.7 + k.n2 * 0.3 - 0.5) * 3.4, 0, 1)[..., None] * 0.34 * (1 - np.clip(k.dirt, 0, 1) * 0.5)[..., None]  # sương là là mặt đất, mặt nước
    k.a = k.a * (1 - suong) + hx("#c4d2d4") * suong
    k.co(2200, 1400, k_xa_bo(k) > 60); k.bong_cay(["#7a9080", "#a8b0a0"], 0.26); quang_den(k, 0.3); k.vien_toi(0.4)
    # cổng vào Hiểm Địa Tứ Lục (T35 bước 3): thêm sau cùng để không xê dịch vật đã rải
    k.doi_bai("vien_5", 1130, 800); k.mo_cho(1262, 540); k.cong("dong", 1262, 540, "tl_tram", "nam", need=dict(realm=[3, 1])); k.dat("moc_duong", 1262, 482); k.dat("lamp", 1262, 604, light=True)
    return k


def hc_uyen():
    k = Khu("hc_uyen", "Vô Đáy Hải Uyên", "dao", 1200, 960, 8312, UYEN, "Khu hiểm Hải Châu: Vô Đáy Hải Uyên, thềm đá bên miệng vực biển, san hô tự sáng, cự chương ôm kho tàu đắm.",
            hiem=True, kin=True, lang=True, fog=165, amb=0x7C9CCC, vien=["boulder_den", "san_ho_tim", "spike_den"], deco=["gravel", "bones", "gravel"])
    k.spawn = (1050, 760)
    k.cong("ra", 1110, 760, "hc_long", "tay")
    di = [(1200, 760), (1010, 760), (860, 620), (900, 420), (760, 260), (520, 230), (300, 300), (220, 500), (340, 680), (560, 740)]
    k.nuoc(("tru", ("l", di, 78), ("e", 890, 500, 120, 120), ("e", 640, 240, 160, 90), ("e", 240, 410, 130, 130), ("e", 580, 730, 170, 120), ("e", 520, 480, 110, 80)), lac=46)
    k.kho(("hcn", 1060, 710, 1200, 810), ("l", [(300, 440), (460, 480)], 36))
    k.duong(di, 44); k.duong([(220, 480), (460, 480), (520, 480)], 38); k.san(580, 730, 96, 66)
    k.bai("vuong", "den", "uyen_chuong", 1, 580, 730, 30, 4, "canh", 60, realm=2)
    bai_(k, "tram_hon", "hon", (5, 890, 510, 46, 4), (5, 640, 230, 42, 4), (5, 230, 400, 44, 4), (4, 520, 470, 34, 4), kieu="den"); bai_(k, "loi_kinh", "kinh", (4, 400, 260, 36, 4), (4, 330, 650, 36, 4), kieu="den", nep=("canh",)); k.bai("ngo", "da", "hai_ngo", 5, 830, 330, 38, 4, "dao", realm=2)
    do_dac(k, [("xac_thuyen", 660, 660), ("xac_thuyen_hai", 480, 800), ("vchest", 620, 800), ("vchest", 644, 790), ("vbarrel", 690, 740), ("vbarrel", 500, 690), ("trai_ngoc", 560, 660), ("cot_rong_gay", 980, 700), ("cot_rong", 820, 420), ("cot_rong_gay", 180, 330), ("suon", 330, 250), ("suon", 700, 170), ("suon", 960, 420), ("quartz", 940, 600), ("quartz", 560, 300), ("quartz", 200, 580), ("quartz", 440, 640), ("lamp", 1060, 712), ("stele", 1010, 810), ("skull", 850, 570), ("bones", 480, 200), ("bones", 300, 540)])
    k.tinh_nuoc(); k.tinh_duong(0.7)
    k.rai([(TIM, 4), ("san_ho", 3), (VANG, 2), ("boulder_den", 3), ("spike_den", 2), ("quartz", 1.4), ("bones", 1.4), ("skull", 0.8), ("trai_ngoc", 0.6)], 74, 36, 8, nuoc=14)
    k.lop_nen(1.6, 0.13); k.manh(["#3a6a7c", "#2e5a70"], 0.6, "n2", dam=0.5); k.ve_duong(); tang_khong(k, ("#01040c", "#030a1a", "#06142c", "#0c2242"), ("#0c1a30", "#16304a", "#244a62", "#3a6a7e"), 58, 0.9); k.co(700, 1600); k.bong_cay(None, 0.2)
    for p in k.props:
        if p["f"].startswith(("san_ho", "quartz", "trai_ngoc", "cot_rong")):
            k.quang(p["x"], p["y"], 46, {"san_ho_tim": "#b08af0", "san_ho_vang": "#ffd070", "san_ho": "#ff8aa8"}.get(p["f"], "#6ae8d8"), 0.34)
    quang_lua(k, 0.3); k.vien_toi(0.6)
    return k


KHU = dict(bt_dinh=bt_dinh, bt_phe=bt_phe, bt_vuc=bt_vuc, un_hoa=un_hoa, un_do=un_do, un_mo=un_mo, hs_lau=hs_lau, hs_kinh=hs_kinh, hs_nguc=hs_nguc, hc_long=hc_long, hc_mu=hc_mu, hc_uyen=hc_uyen)
