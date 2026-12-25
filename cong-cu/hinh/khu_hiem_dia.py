"""Năm khu Hiểm Địa Tứ Lục (T35 bước 3, docs/42) cho khu_moi.py: vùng Kim Đan ở giữa Việt Long Tinh.

  python cong-cu/hinh/khu_moi.py tl --xem
"""
import math

import numpy as np

from khu_buoc_hai import bay_, do_dac, tang_khong, xa_bay
from khu_hoang_sa import CAT, quang_lua
from khu_moi import UNIT, Khu, hx, tn
from khu_mo_rong import vung_doc
from khu_u_nguyen import CHIEU, DEM, den_duong, quang_den, tran, ve_tran

THU_MUC = "hiem-dia"
HINH_QUAI = {"to_thu": "m/nhen", "thu_mau": "m/nhen", "thiet_phong": "m/ong", "kho_moc": "m/tree", "lo_binh": "m/cot_binh", "phi_yeu": "m/phi_yeu", "hoang_lang": "m/wolf", "cot_soai": "m/cot_binh",
             "xa_yeu": "m/xa_yeu", "chuong_co": "m/nam_doc", "trach_ngo": "m/ngo_cong", "xa_hau": "m/xa_yeu", "phung_ve": "m/golem", "khe_anh": "m/u_hon", "ho_ve": "m/ho_ve", "thach_tuong": "b/atula"}

TRAM = dict(CAT, g=["#66614c", "#746e57", "#837c63", "#948c70"], tuft="#4a4a36", hi="#a6a266", d=["#6a5644", "#7e6852", "#927b62"], s=["#4e4a48", "#686460", "#847f79", "#a39d94"], dot=["#c8b46a", "#9a8c5c"], moss="#77784c", vien="#1c1a16")
LAM = dict(DEM, g=["#46454c", "#545257", "#645f63", "#777072"], tuft="#2a2a32", hi="#9c9088", d=["#57494a", "#6b5c5a", "#80706a"], s=["#3e3e48", "#55545e", "#706e76", "#92909a"], dot=["#b9b2c4", "#8a7a8c"], moss="#6a6470", vien="#0c0a12")
COT = dict(CAT, g=["#6e675c", "#7e7668", "#908776", "#a39a86"], tuft="#4e483e", hi="#b8a878", d=["#5c5348", "#70665a", "#857a6c"], s=["#5a544c", "#767066", "#948d80", "#b4ad9e"], dot=["#c8bc9c", "#a8663c"], moss="#8a8468", vien="#1e1a16")
DAM = dict(CHIEU, g=["#3e2c30", "#4c363a", "#5c4346", "#6e5452"], tuft="#2a1c22", hi="#a8584a", d=["#4e3a36", "#604843", "#745a52"], s=["#443a40", "#5a4e54", "#74676a", "#948688"], w=["#65332a", "#7e4634", "#9c6044", "#e2ac80"], shore="#3a2424", dot=["#d86a4c", "#8a4a6a"], moss="#7e4640", vien="#160a10")
DAI = dict(CHIEU, g=["#4a4660", "#58536e", "#67627e", "#7a7492"], tuft="#36324a", hi="#a89ad0", d=["#443e54", "#544c64", "#665d76"], s=["#4c4860", "#645f78", "#807a94", "#a39cb4"], dot=["#c0a0f0", "#8078b0"], moss="#726a98", vien="#0a0616")


def loai_(k, kieu, loai, ma, *ds, nep=("dao", "ngu"), every=15):
    """Nhiều bãi Kim Đan cùng loài: (n, x, y, r, kỳ)."""
    for i, (n, x, y, r, st) in enumerate(ds):
        k.bai(f"{ma}_{i + 1}", kieu, loai, n, x, y, r, st, nep[i % len(nep)], every, realm=3)


def to_nhen(k):
    """Tơ dính trên đất: tấm lưới nhạt màu, nan hoa từ tâm và mấy vòng, thưa dần ra mép."""
    for b in k.bay:
        if b["k"] != "to":
            continue
        cx, cy = k.px(b["x"], b["y"])
        dx, dy = k.xx - cx, (k.yy - cy) / 0.72
        d = np.hypot(dx, dy) / (b["r"] * 1.6) + (k.n3 - 0.5) * 0.12
        th = np.arctan2(dy, dx) + b["x"]
        m = d < 1.0
        k.a[m] = (k.a * 0.86 + hx("#cfc8dc") * 0.10)[m]
        nan = np.abs((th * 11 / (2 * math.pi)) % 1.0 - 0.5) > 0.5 - 0.012 / np.clip(d, 0.08, 1)
        vong = np.abs((d * 5.2 + 0.24 * np.cos(th * 11)) % 1.0 - 0.5) < 0.055
        soi = m & (nan | vong) & (k.n3 > 0.30)
        k.a[soi] = k.a[soi] * 0.35 + hx("#e6e0f0") * 0.62


def bon_mien(k):
    """Bốn mép trạm nghỉ mang đất của bốn đại lục: tuyết phía bắc, rừng đêm phía tây, cát phía đông, bãi biển phía nam."""
    lx, ly = k.xx / k.W, k.yy / k.H
    lac = (k.n1 - 0.5) * 0.30 + (k.n2 - 0.5) * 0.16 + (k.n3 - 0.5) * 0.05
    for sau, (g, dam) in (
        (0.255 - ly, (("#a5bece", "#c1d4df", "#dce8ec", "#eef4f6"), 1.0)),
        (0.215 - lx, (("#2d4a48", "#365850", "#42695a", "#527c64"), 1.0)),
        (lx - 0.785, (("#a87a48", "#b88954", "#c69861", "#d3a870"), 1.0)),
        (ly - 0.775, (("#b9a47c", "#cbb78c", "#d9c79c", "#e6d7b0"), 1.0)),
    ):
        C = np.array([hx(c) for c in g])
        t = np.clip(((k.n1 * 0.4 + k.n2 * 0.6) - 0.5) * 1.5 + 0.5, 0, 0.999) * 3 + k.bay4 * 0.32 + 0.2
        v = sau + lac * 0.55
        m = v + k.bay4 * 0.022 > 0.02
        k.a[m] = C[np.clip(t.astype(int), 0, 3)][m] * dam
        mep = m & (v < 0.028)
        k.a[mep] = k.a[mep] * 0.9


# ================================================================ Đoạn Lộ Dịch Trạm
def tl_tram():
    k = Khu("tl_tram", "Đoạn Lộ Dịch Trạm", "giua", 1200, 960, 8101, TRAM, "Hiểm Địa Tứ Lục: Đoạn Lộ Dịch Trạm, trạm nghỉ ở chỗ bốn con đường đứt quãng gặp nhau, mỗi mép trạm là đất của một đại lục.",
            vien=["boulder", "snag", "boulder", "fir_nho"], deco=["gravel", "daisy", "gravel", "fern"])
    k.safe, k.spawn = (600, 490, 460), (600, 560)
    k.cong("bac", 600, 110, "bt_phe", "nam"); k.cong("tay", 85, 500, "un_do", "dong"); k.cong("dong", 1115, 500, "hs_kinh", "bac"); k.cong("nam", 600, 885, "hc_mu", "dong"); k.cong("lam", 196, 190, "tl_lam", "ra")
    k.duong([(600, 0), (600, 130), (590, 280), (536, 360), (536, 450), (590, 500)], 54); k.duong([(0, 500), (120, 500), (330, 512), (600, 500)], 56); k.duong([(600, 500), (850, 488), (1080, 500), (1200, 500)], 56); k.duong([(600, 500), (612, 700), (600, 860), (600, 960)], 56)
    k.duong([(196, 190), (300, 290), (430, 400), (560, 480)], 46); k.duong([(850, 488), (880, 330), (760, 240), (596, 240)], 40); k.duong([(612, 700), (790, 720), (900, 640), (900, 500)], 40); k.duong([(612, 700), (420, 720), (300, 640), (300, 510)], 40)
    k.san(600, 500, 132, 92); tran(k, 760, 610)
    k.spots.append(dict(id="linh_tuyen", x=600, y=440, r=56))
    do_dac(k, [("shrine", 600, 408), ("tinn", 440, 350), ("tstable", 330, 610 - 180), ("tsmith", 780, 378), ("tdabao", 930, 420), ("tlibrary", 420, 610), ("vtent", 960, 690), ("vtent", 250, 700), ("tteahouse", 700, 800), ("thut_xam", 480, 790), ("thut", 1010, 590), ("thut_tuyet", 480, 170), ("thut_xam", 730, 170), ("tbarn", 860, 800 - 30),
               ("moc_duong", 552, 156), ("moc_duong_gay", 132, 446), ("moc_duong_gay", 1068, 552), ("moc_duong", 652, 846), ("moc_duong_gay", 250, 200), ("steps", 600, 470, 0),
               ("vsign", 552, 118), ("vsign", 128, 548), ("vsign", 1072, 452), ("vsign", 548, 868), ("vsign", 242, 150), ("vboard", 690, 440), ("vwell", 505, 556), ("vcamp", 640, 590), ("vcamp", 992, 720), ("vcamp", 282, 736),
               ("vtable", 470, 412), ("vbench", 470, 432), ("vwine", 446, 404), ("vbarrel", 384, 392), ("vbarrel", 398, 400), ("vhay", 286, 460), ("vhay", 372, 470), ("vcart", 260, 560), ("vcart", 1000, 448), ("vchest", 978, 462), ("vbasket", 886, 462), ("vrack", 734, 420), ("vbarrel", 826, 420), ("vtable", 660, 846 - 14), ("vbench", 730, 846),
               ("vbanner", 520, 280), ("vbanner", 652, 280), ("lamp", 640, 404), ("grave", 1010, 830), ("grave", 1040, 812), ("grave", 1064, 840), ("stele", 1036, 780),
               # bốn góc trời
               ("fir", 330, 110), ("fir", 420, 96), ("fir_nho", 700, 100), ("fir", 800, 110), ("fir_nho", 900, 130), ("icicle", 520, 100), ("bui_tuyet", 660, 210), ("bui_tuyet", 380, 190), ("cot_bang", 850, 170),
               ("banyan", 110, 340), ("bamboo", 130, 610), ("bamboo", 100, 650), ("bamboo_nho", 160, 660), ("pine", 90, 760), ("mushroom", 180, 420), ("mushroom", 170, 590),
               ("xuong_rong", 1090, 380), ("xuong_rong_hoa", 1050, 320), ("cot_da", 1080, 640), ("xuong_rong", 1120, 700), ("so_rong", 1046, 210), ("boulder_cat", 1130, 300),
               ("dua", 330, 860), ("dua", 420, 890), ("dua", 820, 890), ("san_ho", 480, 880), ("san_ho_vang", 730, 890), ("thuyen", 890, 880, 14), ("dua", 230, 840)])
    den_duong(k, [(600, 190), (594, 290)], 88, 40, 2, "lamp"); den_duong(k, [(190, 505), (440, 510)], 96, 40, 2, "lamp"); den_duong(k, [(760, 492), (1010, 495)], 96, 40, 2, "lamp"); den_duong(k, [(606, 640), (604, 800)], 88, 40, 2, "lamp")
    for x, y in ((506, 480), (690, 480), (520, 610), (690, 640)):
        k.dat("vlantern", x, y, light=True)
    k.nguoi("doanlaonhi", "Đoạn lão nhị", "Chưởng quầy Đa Bảo Các", 930, 462); k.nguoi("lothietnuong", "Lỗ Thiết Nương", "Thợ rèn", 780, 420); k.nguoi("khongvotu", "Khổng Vô Tự", "Giữ Tàng Kinh Các", 420, 652); k.nguoi("aotim", "Khách áo tím", "Không rõ lai lịch", 660, 452); k.nguoi("tietcuu", "Tiết Cửu", "Người đưa thư", 552, 520)
    D = k.dan
    D("n/10", (430, 400), (500, 448)); D("n/13", (560, 170), (560, 230)); D("n/13", (170, 470), (170, 530)); D("n/7", (1010, 530), (900, 520), (800, 500)); D("n/15", (640, 800), (640, 720)); D("n/3", (300, 540), (420, 540), (540, 560)); D("n/8", (690, 560), (720, 530), (660, 540), cho=(0.3, 0.8), kind="tre"); D("n/5", (850, 560), (860, 600), cho=(5, 9)); D("n/2", (700, 842), (560, 812)); D("n/12", (940, 656), (960, 640), cho=(5, 9)); D("n/4", (300, 700), (330, 660))
    k.thu("s/18", (300, 440), (330, 470), shy=None); k.thu("s/17", (380, 440), (350, 480)); k.thu("s/3", (480, 390)); k.thu("s/8", (440, 140), shy=110); k.thu("s/15", (150, 380)); k.thu("s/20", (1070, 420), shy=70); k.thu("s/1", (380, 850), shy=110)
    for q in [("dich_tram", "Dịch trạm", "tro", 440, 350), ("lo_ren", "Lò rèn", "ren", 780, 378), ("da_bao", "Đa Bảo Các", "bao", 930, 420), ("tang_kinh", "Tàng Kinh Các", "sach", 420, 610), ("mieu", "Miếu Tứ Phương", "chua", 600, 408), ("quan_tra", "Quán trà", "tra", 700, 800)]:
        k.noi_chon(*q)
    k.tinh_nuoc(); k.tinh_duong(1.1)
    k.rai([("fir_nho", 3), ("fir", 2), ("bui_tuyet", 3), ("boulder", 1)], 18, 40, 10, lambda x, y: y < 210); k.rai([("bamboo", 3), ("bamboo_nho", 3), ("mushroom", 2), ("boulder_reu", 1), ("pine_nho", 1)], 22, 40, 10, lambda x, y: x < 230 and 220 < y < 800)
    k.rai([("xuong_rong", 3), ("boulder_cat", 2), ("cairn_cat", 2), ("bones", 1)], 20, 42, 10, lambda x, y: x > 980 and 200 < y < 780); k.rai([("dua", 3), ("san_ho", 2), ("vbasket", 1), ("luoi", 0.5)], 14, 44, 10, lambda x, y: y > 780)
    k.rai([("boulder", 2), ("cairn", 1.4), ("stump", 1.4), ("log", 1), ("berry", 1.4), ("vbarrel", 0.8), ("snag", 0.8), ("pine_nho", 1)], 46, 56, 12, lambda x, y: 230 < x < 980 and 210 < y < 780)
    # thuyền mây lên Thượng Không Phù Châu (T49): thêm sau khi rải để cảnh cũ không xê dịch
    k.them_loi([(880, 330), (950, 235), (1010, 150)], 42, 1.1); k.mo_cho(1010, 150, 88); k.cong("may", 1010, 150, "pc_do", "tay", need=dict(realm=[4, 1])); k.dat("thuyen_may", 1098, 150, 30); k.dat("cot_dieu", 946, 122); k.dat("vsign", 956, 170); k.dat("lamp", 1064, 196, light=True)
    k.lop_nen(1.4, 0.11); k.manh(["#7c7a52", "#8b895c"], 0.60, "n2", dam=0.55); bon_mien(k); k.ve_duong(); ve_tran(k); k.co(2600, 1400); k.bong_cay(None, 0.28); quang_den(k, 0.22); quang_lua(k, 0.2); k.vien_toi(0.25)
    return k


# ================================================================ Vạn Ti Khô Lâm
def tl_lam():
    k = Khu("tl_lam", "Vạn Ti Khô Lâm", "giua", 1360, 1060, 8202, LAM, "Hiểm Địa Tứ Lục, Kim Đan Sơ kỳ: Vạn Ti Khô Lâm, rừng chết khô, tơ nhện giăng thay lá.",
            far=True, mong=True, amb=0xD4CEE2, vien=["snag_dam", "snag", "boulder", "snag_dam"], deco=["bones", "gravel", "moss", "gravel"])
    k.spawn = (1200, 880)
    k.cong("ra", 1270, 900, "tl_tram", "lam"); k.cong("dong", 1275, 300, "tl_cot", "tay")
    k.duong([(1360, 900), (1200, 890), (1030, 830), (860, 860), (640, 900), (400, 850), (240, 700), (210, 480), (300, 290), (500, 200), (740, 230), (960, 210), (1130, 290), (1360, 300)], 50); k.duong([(1030, 830), (960, 640), (760, 560), (560, 540)], 44); k.duong([(740, 230), (760, 400), (760, 560)], 42); k.duong([(210, 480), (380, 520), (560, 540)], 40); k.duong([(1130, 290), (1160, 470), (960, 640)], 40)
    k.san(560, 520, 108, 76)
    k.bai("vuong", "da", "thu_mau", 1, 560, 510, 34, 1, "canh", 90, realm=3)
    loai_(k, "da", "to_thu", "nhen", (5, 890, 760, 42, 1), (5, 470, 800, 44, 1), (5, 340, 390, 42, 1), (5, 860, 330, 42, 1), (5, 1070, 540, 42, 1)); loai_(k, "den", "thiet_phong", "ong", (6, 700, 780, 44, 1), (6, 170, 860, 42, 1), (6, 560, 290, 42, 1), (6, 880, 500, 40, 1)); loai_(k, "truc", "kho_moc", "moc", (3, 150, 330, 40, 1), (3, 660, 680, 38, 1), (3, 1010, 380, 38, 1), nep=("canh",), every=20)
    bay_(k, "to", (980, 740, 34), (780, 880 - 70, 30), (330, 760, 34), (250, 590, 30), (430, 300, 34), (640, 420, 34), (450, 600, 34), (850, 620, 32), (1090, 410, 30), (650, 210, 28))
    do_dac(k, [("co_thu_kho", 560, 390), ("to_nhen", 470, 440), ("to_nhen_hai", 660, 450), ("to_nhen", 470, 590 + 50), ("to_nhen_hai", 690, 610), ("ken_to", 500, 470), ("ken_to_hai", 624, 470), ("ken_to", 640, 560), ("ken_to_hai", 480, 548), ("ken_to", 600, 440),
               ("to_nhen", 1010, 770), ("to_nhen_hai", 800, 760), ("to_nhen", 340, 700), ("to_nhen_hai", 280, 560), ("to_nhen", 430, 160), ("to_nhen_hai", 640, 170), ("to_nhen", 860, 170), ("to_nhen_hai", 1060, 230), ("to_nhen", 1230, 470), ("to_nhen_hai", 1130, 700), ("to_nhen", 720, 340), ("to_nhen", 560, 830), ("to_nhen_hai", 520, 950), ("to_nhen", 110, 620), ("ken_to", 1090, 780), ("ken_to_hai", 380, 740), ("ken_to", 200, 400), ("ken_to_hai", 820, 440), ("ken_to", 930, 280), ("ken_to_hai", 1180, 560),
               ("vsign", 1190, 846), ("vsign", 1200, 352), ("lamp", 1222, 846), ("lamp", 1222, 950), ("lamp", 1226, 248), ("lamp", 1226, 352), ("vcamp", 1110, 930), ("vtent", 1140, 960), ("moc_duong_gay", 960, 890), ("moc_duong_gay", 180, 560), ("moc_duong_gay", 600, 150), ("skull", 640, 620), ("bones", 440, 520), ("bones", 520, 600), ("grave", 1180, 960), ("vcart", 760, 930), ("vchest", 790, 944)])
    k.thu("s/15", (760, 700)); k.thu("s/15", (330, 180)); k.thu("s/9", (1180, 760)); k.dan("n/13", (1170, 900), (1150, 876)); k.dan("n/3", (1100, 960), (1130, 930), cho=(5, 9))
    k.tinh_nuoc(); k.tinh_duong(1.4)
    k.rai([("snag_dam", 7), ("snag", 5), ("stump", 2), ("log", 2), ("boulder", 2), ("to_nhen", 0.9), ("to_nhen_hai", 0.9), ("ken_to", 1.2), ("ken_to_hai", 1), ("cairn", 0.8), ("skull", 0.6), ("bones", 1)], 190, 36, 8, xa_bay(k))
    k.lop_nen(1.6, 0.13); k.manh(["#5a5260", "#665d6a"], 0.60, "n2", dam=0.55); k.manh(["#7a7078", "#867c82"], 0.64, "n3", dam=0.35); k.ve_duong(); to_nhen(k); k.co(3200, 1700); k.bong_cay(["#5c5250", "#6e6058", "#484048"], 0.34); quang_den(k, 0.26); quang_lua(k, 0.24)
    k.quang(560, 500, 130, "#d8c8ff", 0.22); k.vien_toi(0.5)
    return k


# ================================================================ Táng Cốt Cổ Đạo
def tl_cot():
    k = Khu("tl_cot", "Táng Cốt Cổ Đạo", "giua", 1360, 1060, 8303, COT, "Hiểm Địa Tứ Lục, Kim Đan Trung kỳ: Táng Cốt Cổ Đạo, con đường đá cũ nối bốn đại lục, hai bên là xương.",
            far=True, mong=True, vien=["snag", "boulder", "ruins", "suon_nho"], deco=["bones", "gravel", "skull", "gravel"])
    k.o["vien"] = ["snag", "boulder", "ruins", "boulder"]
    k.spawn = (150, 300)
    k.cong("tay", 85, 300, "tl_lam", "dong"); k.cong("nam", 1080, 985, "tl_dam", "bac")
    # đường đá cũ chạy chéo từ tây bắc xuống đông nam, một nhánh cụt lên bắc và một nhánh cụt sang đông
    chinh = [(0, 300), (180, 300), (420, 330), (640, 470), (820, 620), (1000, 760), (1080, 900), (1080, 1060)]
    k.duong(chinh, 70, "da"); k.duong([(640, 470), (720, 300), (800, 130), (820, 0)], 56, "da"); k.duong([(820, 620), (1010, 560), (1200, 520), (1360, 510)], 56, "da")
    k.duong([(420, 330), (330, 520), (300, 720), (440, 880), (700, 900), (900, 860), (1000, 760)], 44); k.duong([(720, 300), (960, 280), (1140, 330), (1200, 520)], 44); k.duong([(300, 720), (150, 800)], 38)
    k.san(700, 520, 128, 88); tran(k, 260, 200)
    k.bai("vuong", "truc", "cot_soai", 1, 700, 520, 34, 2, "canh", 90, realm=3)
    loai_(k, "truc", "lo_binh", "binh", (5, 400, 470, 44, 2), (5, 880, 740, 42, 2), (5, 1030, 640, 40, 2), (5, 860, 220, 42, 2), (5, 560, 930, 42, 2), nep=("canh", "dao"), every=18); loai_(k, "den", "phi_yeu", "phi", (5, 540, 240, 44, 2), (5, 1180, 420, 44, 2), (5, 400, 800, 42, 2), (5, 560, 640, 40, 2)); loai_(k, "da", "hoang_lang", "lang", (6, 210, 620, 44, 2), (6, 990, 400, 44, 2), (6, 760, 840, 42, 2), (6, 160, 900, 42, 2))
    do_dac(k, [("so_rong", 470, 150, 36), ("so_rong", 1220, 700, 36), ("suon_cat", 560, 380), ("suon_cat", 600, 360), ("suon_cat", 860, 520), ("suon_cat", 900, 500), ("suon_cat", 480, 560), ("suon_cat", 520, 540), ("suon_cat", 1120, 780), ("suon_cat", 1160, 760), ("suon_cat", 960, 940), ("suon_cat", 920, 960), ("suon_cat", 330, 240 - 60), ("suon_cat", 370, 170), ("suon_cat", 1010, 190), ("suon_cat", 1050, 200),
               ("suon_cat", 604, 606), ("suon_cat", 806, 436), ("column", 590, 480), ("column", 810, 560), ("stele", 700, 430), ("statue", 620, 440), ("statue", 780, 590 + 20), ("vchest", 650, 600), ("altar", 700, 408), ("skull", 640, 540), ("skull", 760, 500), ("bones", 690, 570),
               ("moc_duong", 250, 250), ("moc_duong", 370, 268), ("moc_duong_gay", 500, 440), ("moc_duong_gay", 930, 790), ("moc_duong", 1130, 880), ("moc_duong", 750, 200), ("moc_duong_gay", 860, 110), ("moc_duong", 1100, 480), ("moc_duong_gay", 1250, 560),
               ("vsign", 180, 246), ("vsign", 1136, 950), ("lamp", 132, 240), ("lamp", 132, 360), ("lamp", 1024, 960), ("lamp", 1136, 1000), ("tgate", 820, 74, 0), ("twall", 770, 78), ("twall", 874, 78), ("twall", 1290, 460), ("twall", 1290, 570), ("ruins", 240, 440), ("ruins", 640, 740), ("ruins", 1240, 260), ("vcart", 330, 390), ("vcart", 980, 860), ("vtent", 200, 146), ("vcamp", 180, 180), ("grave", 110, 760), ("grave", 140, 740), ("grave", 176, 756), ("grave", 100, 830)])
    k.thu("s/20", (450, 700), shy=70); k.thu("s/7", (1080, 260)); k.thu("s/20", (1220, 860), shy=70); k.dan("n/13", (190, 280), (190, 330)); k.dan("n/7", (220, 160), (300, 170), cho=(4, 8))
    k.tinh_nuoc(); k.tinh_duong(0.5)
    k.rai([("snag", 4), ("boulder", 3), ("suon_cat", 2.4), ("ruins", 1), ("column", 1.4), ("stump", 1.4), ("cairn", 2), ("bones", 3), ("skull", 2.4), ("spike", 1), ("grave", 1.2), ("thorn", 1.4), ("moc_duong_gay", 0.5)], 150, 40, 9)
    k.lop_nen(1.5, 0.13); k.manh(["#7e6248", "#8c6e50"], 0.60, "n2", dam=0.5); k.manh(["#5e574e", "#6a6258"], 0.63, "n3", dam=0.5); k.ve_duong(); k.nut("#4a443c", 0.008, "n3", k.dirt); ve_tran(k); k.co(2400, 1500); k.bong_cay(None, 0.28); quang_den(k, 0.2); quang_lua(k, 0.22)
    k.quang(700, 510, 120, "#ffd9a0", 0.2); k.vien_toi(0.4)
    return k


# ================================================================ Xích Chướng Đại Trạch
def tl_dam():
    k = Khu("tl_dam", "Xích Chướng Đại Trạch", "giua", 1360, 1060, 8404, DAM, "Hiểm Địa Tứ Lục, Kim Đan Hậu kỳ: Xích Chướng Đại Trạch, đầm nước đỏ, chướng khí bốc lên lúc nào cũng như chiều tà.",
            far=True, mong=True, fog=190, amb=0xE0B8B0, vien=["snag_dam", "willow", "boulder", "snag_dam"], deco=["reed", "fern", "mushroom", "reed"])
    k.spawn = (960, 170)
    k.cong("bac", 960, 110, "tl_cot", "nam"); k.cong("tay", 85, 640, "tl_dai", "ra", need=dict(realm=[3, 3]))
    k.nuoc(("e", 660, 330, 170, 96), ("e", 1160, 560, 150, 130), ("e", 330, 420, 130, 96), ("e", 860, 860, 190, 96), ("e", 420, 850, 150, 86), ("e", 1240, 260, 90, 80), ("e", 180, 180, 120, 80), ("e", 700, 640, 110, 60), lac=84)
    k.kho(("e", 640, 520, 150, 70))
    k.cau(960, 440, 960, 640, 46, "ben"); k.cau(560, 860, 760, 860, 46, "ben"); k.cau(470, 420, 470, 560, 44, "ben")
    k.duong([(960, 0), (960, 200), (940, 330), (960, 440)], 50); k.duong([(960, 640), (960, 740), (1100, 780), (1200, 900), (1020, 980), (780, 980), (640, 960)], 44); k.duong([(960, 660), (820, 580), (640, 520), (470, 540), (300, 600), (0, 640)], 48); k.duong([(940, 330), (860, 220), (660, 170), (440, 180), (440, 300), (470, 420)], 42); k.duong([(300, 600), (240, 740), (200, 900), (420, 980), (640, 960)], 42); k.duong([(940, 330), (1080, 360), (1200, 400)], 38)
    k.san(640, 510, 112, 66)
    k.bai("vuong", "da", "xa_hau", 1, 640, 510, 32, 3, "canh", 90, realm=3)
    loai_(k, "den", "xa_yeu", "xa", (5, 860, 520, 42, 3), (5, 540, 180, 44, 3), (5, 210, 820, 42, 3), (5, 1130, 820, 42, 3), (5, 300, 560, 40, 3), nep=("ngu", "dao")); loai_(k, "truc", "chuong_co", "co", (4, 790, 200, 42, 3), (4, 430, 280, 40, 3), (4, 1010, 720, 40, 3), (4, 640, 970, 40, 3), nep=("canh",), every=18); loai_(k, "da", "trach_ngo", "ngo", (4, 1160, 390, 42, 3), (4, 340, 960, 42, 3), (4, 930, 985 - 15, 42, 3), (4, 330, 690, 40, 3))
    bay_(k, "doc", (880, 330, 38), (1060, 290, 36), (740, 560, 32), (400, 620, 36), (560, 430, 30), (1190, 720, 38), (300, 760, 34), (500, 950, 34), (340, 230, 36), (860, 700, 34))
    do_dac(k, [("nam_to_cam", 560, 560), ("nam_to_cam", 740, 450), ("nam_to", 1060, 180), ("nam_to_cam", 300, 300), ("nam_to_nho", 520, 470), ("nam_to_nho", 770, 500), ("nam_to_tim", 1120, 940), ("nam_to_cam", 160, 480), ("nam_to", 560, 760), ("nam_to_nho", 1010, 640), ("nam_to_tim", 860, 440 - 30),
               ("altar", 640, 446), ("column_reu", 550, 470), ("column_reu", 744, 520), ("skull", 600, 540), ("bones", 690, 550), ("skull", 1010, 260), ("bones", 470, 230), ("vsign", 910, 170), ("lamp", 910, 96), ("lamp", 1012, 96), ("lamp", 130, 588), ("lamp", 130, 694), ("vsign", 180, 590), ("moc_duong_gay", 1012, 200), ("moc_duong_gay", 170, 700), ("moc_duong_gay", 700, 1000), ("vtent", 1050, 130), ("vcamp", 1030, 230 - 60), ("willow", 640, 240 - 20), ("willow", 1080, 860), ("willow", 120, 840), ("willow", 800, 760), ("banyan", 460, 700), ("ruins_reu", 1240, 460 - 20), ("ruins_reu", 90, 380), ("so_rong", 1240, 960, 36)])
    k.thu("s/9", (840, 270)); k.thu("s/9", (520, 640)); k.thu("s/16", (1160, 960)); k.thu("s/9", (160, 920)); k.dan("n/13", (930, 150), (1000, 150)); k.dan("n/2", (1070, 170), (1090, 200), cho=(5, 9))
    k.tinh_nuoc(); k.tinh_duong(1.2)
    k.rai([("snag_dam", 5), ("willow", 1.6), ("nam_to_nho", 1.6), ("nam_to_cam", 0.7), ("mushroom", 3), ("moss", 2), ("stump", 2), ("log", 2), ("boulder_reu", 1.6), ("day_gai", 0.5), ("lingzhi", 1), ("bones", 1), ("snag", 1.6)], 130, 38, 8, xa_bay(k))
    k.rai_noi(["lily", "duckweed", "duckweed"], 46, 24, 8)
    k.lop_nen(1.6, 0.12); k.manh(["#5e3a34", "#6e463c"], 0.58, "n2", dam=0.6); k.manh(["#4a3040", "#563848"], 0.64, "n3", dam=0.5); k.ve_duong(); k.ve_nuoc(9, "dam"); vung_doc(k); k.ve_cau(); k.co(3000, 1500); k.bong_cay(["#6e3c34", "#824a3a"], 0.32); quang_den(k, 0.24); quang_lua(k, 0.24)
    for p in k.props:
        if p["f"] in ("nam_to_cam", "nam_to"):
            k.quang(p["x"], p["y"], 46, "#ff9a5a", 0.26)
    k.quang(640, 500, 120, "#ff8a6a", 0.2); k.vien_toi(0.5)
    return k


# ================================================================ Phùng Thiên Đài
def tl_dai():
    k = Khu("tl_dai", "Phùng Thiên Đài", "giua", 1200, 960, 8505, DAI, "Khu hiểm Hiểm Địa Tứ Lục, Kim Đan Viên mãn: Phùng Thiên Đài, đài đá người xưa dựng để khâu lại chỗ trời rách.",
            hiem=True, mong=True, amb=0xB4A8D8, vien=["boulder", "spike", "boulder", "column"], deco=["gravel", "bones", "gravel"])
    k.spawn = (1050, 800)
    k.cong("ra", 1110, 800, "tl_dam", "tay")
    di = [(1200, 800), (1000, 800), (820, 850), (600, 820), (380, 840), (200, 720), (190, 500), (300, 330), (480, 260), (600, 240)]
    k.nuoc(("tru", ("l", di, 72), ("e", 600, 270, 230, 150), ("e", 600, 810, 170, 100), ("e", 210, 560, 130, 150), ("e", 960, 460, 170, 130), ("l", [(820, 850), (930, 640), (960, 460), (840, 320), (700, 260)], 62)), lac=46)
    k.kho(("hcn", 1060, 750, 1200, 850))
    k.duong(di, 46, "da"); k.duong([(820, 850), (930, 640), (960, 460), (840, 320), (700, 260)], 44, "da"); k.san(600, 280, 168, 104)
    k.bai("vuong", "truc", "thach_tuong", 1, 600, 300, 28, 4, "canh", 120, realm=3)
    loai_(k, "truc", "phung_ve", "ve", (3, 930, 480, 44, 4), (3, 200, 600, 42, 4), (3, 600, 800, 42, 4), nep=("canh",), every=24); loai_(k, "den", "khe_anh", "anh", (5, 780, 860, 38, 4), (5, 270, 390, 40, 4), (5, 850, 340, 36, 4), nep=("dao",), every=18); loai_(k, "da", "ho_ve", "ho", (4, 390, 830, 42, 4), (4, 920, 640, 38, 4), nep=("dao", "ngu"), every=18)
    do_dac(k, [("khe_troi", 600, 180), ("column", 470, 200), ("column", 730, 200), ("column", 440, 280), ("column", 760, 290), ("statue", 500, 350), ("statue", 700, 350), ("stele", 520, 216), ("stele", 680, 216), ("altar", 600, 236), ("vchest", 470, 330), ("vchest", 736, 330), ("lamp", 1064, 752), ("lamp", 1064, 850), ("vsign", 1016, 752), ("moc_duong", 990, 852), ("moc_duong_gay", 700, 790), ("moc_duong_gay", 160, 690), ("moc_duong_gay", 330, 300),
               ("quartz", 1040, 420), ("quartz", 880, 420), ("quartz", 160, 480), ("quartz", 260, 640), ("quartz", 520, 860), ("quartz", 700, 850), ("ruins", 1040, 520), ("ruins", 130, 580), ("tripod", 960, 390), ("skull", 640, 370), ("bones", 550, 360), ("skull", 880, 820), ("bones", 440, 800), ("bones", 940, 560)])
    k.thu("s/6", (960, 780), (1000, 830)); k.thu("s/6", (560, 760))
    k.tinh_nuoc(); k.tinh_duong(0.6)
    k.rai([("boulder", 3), ("column", 2), ("spike", 2), ("quartz", 1.6), ("cairn", 2), ("ruins", 0.8), ("bones", 1), ("skull", 0.8), ("stele", 0.8)], 56, 40, 8, nuoc=16)
    k.lop_nen(1.5, 0.13); k.manh(["#6a5f8a", "#786c98"], 0.60, "n2", dam=0.5); k.ve_duong(); k.nut("#c8a8ff", 0.006, "n3", ~k.wm)
    tang_khong(k, ("#0a0618", "#140c2a", "#221440", "#3a2464", "#6a48a0"), ("#1a1630", "#2c2648", "#443c66", "#645a8a"), 60, 1.0); k.co(700, 1100); k.bong_cay(None, 0.2)
    for p in k.props:
        if p["f"] in ("quartz", "khe_troi"):
            k.quang(p["x"], p["y"], 54 if p["f"] == "quartz" else 170, "#b48aff", 0.32)
    quang_den(k, 0.24); k.vien_toi(0.55)
    return k


KHU = dict(tl_tram=tl_tram, tl_lam=tl_lam, tl_cot=tl_cot, tl_dam=tl_dam, tl_dai=tl_dai)
