"""Mô tả năm khu Hoàng Sa Đại Lục cho khu_moi.py (T24 đợt 2, docs/40): sa mạc, ốc đảo, sông lửa, thành cổ vùi cát."""
import math

import numpy as np

from khu_moi import Khu, hx
from khu_u_nguyen import tran, ve_tran

THU_MUC = "hoang-sa"
HINH_QUAI = {"da": "m/scorp", "truc": "m/ogre", "den": "m/demon", "xich_lang": "m/wolf", "hat_vuong": "m/scorp", "thach_ve": "m/golem",
             "sa_thi": "m/jiangshi", "sa_yeu": "m/u_hon", "chu_tuoc": "b/chu_tuoc"}

CAT = dict(
    g=["#a87a48", "#b88954", "#c69861", "#d3a870"], tuft="#7f6a3a", hi="#c9b060", d=["#8a6240", "#9f754c", "#b4895a"],
    s=["#6f5c4a", "#8b7560", "#a68f74", "#c2ab8c"], w=["#1f6d80", "#2c8a96", "#4fb0ae", "#c8efdc"], shore="#8a7446",
    dot=["#e0b85a", "#c8643c"], moss="#8d8a4e", vien="#3a2414", go=["#4a3020", "#6a4630", "#87603f", "#a98055"],
)
XICH = dict(
    CAT, g=["#8a4430", "#9b5038", "#aa5e41", "#b96e4d"], tuft="#5a2c22", hi="#c98a4e", d=["#673628", "#7b4433", "#905541"],
    s=["#4d3a38", "#66504a", "#806860", "#9c847a"], w=["#a02a10", "#d8501a", "#f58a2a", "#ffe08a"], shore="#3c201c",
    dot=["#e08a3c", "#6a2a20"], moss="#7a4a34", vien="#1e0c0c", go=["#3a2a28", "#5a4540", "#74605a", "#927e74"],
)
THANH = dict(
    CAT, g=["#96714a", "#a57f55", "#b38d61", "#c09b6e"], d=["#7c5b40", "#8e6c4c", "#a17e5a"],
    s=["#5c4c40", "#78675a", "#948272", "#b2a08c"], vien="#22150f", dot=["#d0a050", "#a85a3c"], moss="#8a7a50",
)
XR = "xuong_rong"


def vet_banh(k, pts, lech=9, mau="#7a5638"):
    """Hai vệt bánh xe chạy dọc đường."""
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        for i in range(int(L * 1.6)):
            t = i / (L * 1.6)
            for q in (-lech, lech):
                w = q + math.sin(t * L / 26) * 2.4
                x, y = k.px(a[0] + (b[0] - a[0]) * t + nx * w, a[1] + (b[1] - a[1]) * t + ny * w)
                x, y = int(x), int(y)
                if 2 < x < k.W - 3 and 2 < y < k.H - 3 and k.dirt[y, x] and not k.wm[y, x] and k.rs.rand() < 0.72:
                    k.a[y : y + 2, x : x + 2] = k.a[y : y + 2, x : x + 2] * 0.55 + hx(mau) * 0.45


def quang_lua(k, amp=0.3):
    for p in k.props:
        if p["f"] in ("vcamp", "lava"):
            k.quang(p["x"], p["y"], 62, "#ff8a3c", amp)


def hs_tran():
    k = Khu("hs_tran", "Nguyệt Tuyền Trấn", "viem", 1360, 1060, 2101, CAT, "Khu 1 Hoàng Sa: Nguyệt Tuyền Trấn, trấn quanh hồ trăng khuyết, dừa, chợ lều, đoàn buôn.",
            vien=["dua", "scholar_cat", "boulder_cat", "xuong_rong", "dua"], deco=["reed", "gravel", "daisy", "gravel"])
    k.safe, k.spawn = (640, 530, 430), (640, 668)
    k.cong("dong", 1275, 530, "hs_coc", "tay")
    # hồ trăng khuyết ôm lấy Nguyệt Đình
    k.nuoc(("e", 612, 512, 158, 118), lac=26)
    k.kho(("e", 664, 462, 126, 92))
    k.nuoc(("e", 214, 900, 92, 46), lac=44)
    vong = [(640, 716), (430, 690), (352, 560), (366, 410), (500, 318), (690, 296), (850, 372), (900, 500), (868, 640), (740, 712), (640, 716)]
    k.duong(vong, 52)
    k.san(640, 700, 132, 62); k.san(674, 452, 70, 48)
    k.duong([(720, 430), (800, 372), (850, 372)], 40)
    truc = [(890, 530), (1040, 530), (1200, 530), (1360, 530)]
    k.duong(truc, 62)
    k.duong([(640, 740), (640, 860), (600, 960)], 46); k.duong([(352, 560), (230, 590), (150, 640)], 42); k.duong([(500, 318), (470, 220)], 40); k.duong([(850, 372), (960, 270)], 38)
    k.duong([(868, 640), (940, 760), (900, 860)], 40); k.duong([(430, 690), (360, 800)], 38)
    tran(k, 640, 812)
    k.spots.append(dict(id="linh_tuyen", x=676, y=486, r=52))
    k.dat("tpavilion_cat", 676, 430)
    # nhà chính
    k.dat("thall_cat", 610, 232); k.dat("tlibrary_cat", 420, 282); k.dat("ttower_cat", 800, 250); k.dat("tinn_cat", 262, 470); k.dat("tteahouse_cat", 268, 676)
    k.dat("tsmith_cat", 956, 616); k.dat("tdabao", 776, 806); k.dat("ttavern_cat", 498, 808); k.dat("ttemple_cat", 960, 214); k.dat("tstable", 1012, 742, fx=True); k.dat("tbarn", 372, 872); k.dat("tstage", 510, 190 - 30)
    for f, x, y in [("thome_cat", 300, 330), ("thome_dat", 210, 372), ("thome_cat", 334, 232), ("thome_dat", 700, 176), ("thome_cat", 882, 150), ("thome_dat", 1040, 300), ("thome_cat", 1034, 404), ("thome_dat", 946, 446),
                    ("thome_cat", 188, 540), ("thome_dat", 270, 780), ("thome_cat", 448, 924), ("thome_dat", 716, 930), ("thome_cat", 846, 922), ("thome_dat", 964, 868), ("thut_nau", 1064, 640),
                    ("thome_dat", 420, 176), ("thome_cat", 566, 930), ("thut_nau", 176, 700)]:
        k.dat(f, x, y, fx=x > 640)
    # tường trấn hai mặt bắc nam, vọng lâu bốn góc, cổng đông
    for i in range(14):
        x = 250 + i * 60
        k.dat("twall_cat", x, 92 if 380 < x < 900 else 112, 14)
        if abs(x - 610) > 34:
            k.dat("twall_cat", x, 1000 if 380 < x < 900 else 984, 14)
    for x, y in ((184, 150), (1106, 150), (184, 1000), (1098, 984), (1120, 440), (1120, 640)):
        k.dat("tturret", x, y, 22, fx=x > 640)
    k.dat("tgate", 1122, 512, 0)
    for x, y in ((1150, 480), (1150, 584), (1090, 480), (1090, 584)):
        k.dat("vbanner", x, y, fx=y > 530)
    # chợ lều trục đông, trại đoàn buôn
    for f, x, y in [("tcloth", 948, 494), ("tfood", 1012, 492), ("tawning", 1000, 572), ("vtent", 1068, 566), ("tfish", 760, 740 + 20), ("tawning", 852, 716)]:
        k.dat(f, x, y)
    for f, x, y in [("vwell", 520, 652), ("vwheel", 470, 640 - 6), ("vboard", 728, 648), ("vbasket", 984, 498), ("vwine", 1040, 498), ("vchest", 1034, 580), ("vbarrel", 966, 578), ("vcart", 1090, 604),
                    ("vrack", 906, 620), ("vbarrel", 1000, 628), ("log", 996, 664), ("vchest", 832, 812), ("vwine", 730, 820), ("vbasket", 838, 830), ("vtable", 556, 830), ("vbench", 580, 836), ("vtable", 214, 700), ("vbench", 236, 712),
                    ("vhay", 1064, 772), ("vhay", 964, 772), ("vcart", 930, 806), ("vtent", 1070, 850), ("vtent", 1012, 900), ("vcamp", 1036, 866), ("vbarrel", 1104, 872), ("vbasket", 980, 918), ("vdrum", 560, 262), ("vdrum", 662, 262),
                    ("statue_cat", 566, 286 - 12), ("statue_cat", 654, 286 - 12), ("vbanner", 546, 252), ("vbanner", 676, 246), ("stele", 760, 474), ("lamp", 604, 420), ("lamp", 748, 420), ("lamp", 560, 668), ("lamp", 720, 668), ("lamp", 560, 740), ("lamp", 720, 740),
                    ("vtable", 604, 462 - 20), ("tripod", 912, 246), ("tripod", 1006, 246), ("shrine", 196, 262), ("vbench", 640, 350 - 14), ("vbench", 424, 330)]:
        k.dat(f, x, y, fx=x > 640)
    # dừa ôm hồ, cây ăn quả
    for x, y in ((436, 520), (452, 588), (500, 610 + 10), (560, 638), (446, 452), (484, 396), (540, 378), (600, 372), (716, 632), (770, 588), (790, 530), (812, 470), (590, 380 - 26)):
        k.dat("dua", x, y, fx=x > 600)
    for x, y in ((960, 700), (1060, 474), (300, 600), (220, 610 - 26), (380, 640), (330, 380), (556, 288), (752, 292), (920, 330), (330, 740), (600, 900), (690, 868), (560, 780)):
        k.dat("dua", x, y, fx=y > 500)
    for i, (x, y) in enumerate([(448, 650), (318, 500), (400, 366), (590, 330), (770, 316), (930, 470), (900, 690), (600, 770), (690, 770), (1180, 482), (1180, 580), (560, 880), (820, 680)]):
        k.dat("lamp" if i % 3 else "vlantern", x, y, fx=i % 2 == 0, light=i % 2 == 0)
    k.nguoi("sathuaan", "Sa Thừa Ân", "Quan trấn của Bạch Sa Hoàng Triều", 610, 286)
    k.nguoi("dolaocan", "Đỗ Lão Căn", "Người đào giếng", 546, 676)
    k.nguoi("nguyetvan", "Nguyệt Vãn", "Người gảy đàn, giữ Tàng Kinh Các", 420, 332)
    k.nguoi("matamlo", "Mã Tam Lộ", "Lái buôn, trông Đa Bảo Các", 776, 850)
    k.nguoi("thietsahung", "Thiết Sa Hùng", "Thợ rèn", 930, 652)
    k.nguoi("ninhba", "Ninh bà bà", "Thầy thuốc", 330, 690)
    D = k.dan
    D("n/2", (948, 514)); D("n/11", (1012, 512)); D("n/3", (1000, 548)); D("n/15", (760, 738)); D("n/10", (852, 694)); D("n/6", (1068, 588))
    D("n/7", (930, 530), (1080, 520), (1060, 544)); D("n/12", (1000, 530), (900, 536)); D("n/13", (1140, 508), (1140, 556)); D("n/13", (1200, 556), (1200, 506))
    D("n/8", (600, 700), (690, 716), (640, 730), cho=(0.2, 0.6), kind="tre"); D("n/9", (680, 690), (610, 728), (590, 690), cho=(0.2, 0.6), kind="tre")
    D("n/6", (430, 690), (352, 560), (366, 420)); D("n/2", (500, 318), (690, 296), (850, 372)); D("n/10", (900, 500), (868, 640), (760, 706)); D("n/3", (366, 410), (480, 322))
    D("n/11", (640, 860), (612, 940)); D("n/12", (240, 590), (330, 566)); D("n/7", (960, 280), (870, 360)); D("n/15", (930, 750), (910, 840)); D("n/2", (470, 240), (490, 300))
    D("n/3", (1040, 880), (1060, 896)); D("n/6", (1010, 868)); D("n/10", (534, 664), (556, 700), cho=(4, 8)); D("n/4", (700, 470)); D("n/12", (690, 320), (560, 330)); D("n/7", (370, 790), (420, 700)); D("n/11", (820, 390), (740, 430)); D("n/13", (640, 300), (580, 300))
    k.thu("s/21", (1026, 790), shy=None); k.thu("s/22", (976, 790), shy=None); k.thu("s/21", (1112, 900), shy=None); k.thu("s/3", (470, 860), (500, 870)); k.thu("s/11", (330, 300), (360, 310)); k.thu("s/17", (250, 830), (290, 850))
    k.thu("s/10", (270, 850), (310, 866)); k.thu("s/12", (860, 560)); k.thu("s/0", (780, 640), (800, 660)); k.thu("s/2", (1210, 700), (1180, 740)); k.thu("s/18", (1210, 330), shy=110)
    for q in [("dinh", "Trấn phủ", "dinh", 610, 232), ("lo_ren", "Lò rèn", "ren", 956, 616), ("tang_kinh", "Tàng Kinh Các", "sach", 420, 282), ("da_bao", "Đa Bảo Các", "bao", 776, 806), ("nha_tro", "Nhà trọ", "tro", 262, 470),
              ("quan_tra", "Quán trà", "tra", 268, 676), ("tuu_lau", "Tửu lầu", "tuu", 498, 808), ("mieu", "Hỏa Thần Miếu", "chua", 960, 214), ("ho", "Nguyệt Đình", "ho", 676, 430), ("cho", "Chợ lều", "cho", 1000, 524),
              ("trai", "Trại đoàn buôn", "trai", 1040, 874), ("thap", "Vọng Sa Tháp", "thap", 800, 250)]:
        k.noi_chon(*q)
    k.bai("hat_1", "da", None, 3, 1160, 250, 54, 1, "dao", scale=1.1)
    k.bai("hat_2", "da", None, 4, 1190, 820, 60, 1, "ngu")
    k.tinh_nuoc(); k.tinh_duong()
    trong_ = lambda x, y: 210 < x < 1090 and 140 < y < 960
    k.rai([(XR, 4), ("xuong_rong_hoa", 1.6), ("scholar_cat", 1.6), ("boulder_cat", 2), ("cairn_cat", 1), ("dua", 1), ("thorn", 1.6), ("bones", 0.6), ("cot_da_nho", 0.8)], 74, 44, 12, lambda x, y: not trong_(x, y))
    k.rai([("dua", 2.4), ("vbasket", 1.2), ("vbarrel", 1.2), ("vwine", 1), ("thorn", 0.8), (XR, 1.4), ("berry", 1), ("xuong_rong_hoa", 1), ("vhay", 0.4)], 62, 46, 12, trong_)
    k.rai_noi(["lotus", "lily", "lily"], 20)
    k.them_loi([(604, 950), (606, 1060)], 46)  # đường nam ra Kim Ô Thành (T35)
    k.lop_nen(1.3, 0.08); k.manh(["#c2a468", "#b8955a"], 0.6, "n2", dam=0.5)
    ngoai = np.hypot((k.xx - k.px(640, 0)[0]) / (490 * 1.6), (k.yy - k.px(0, 540)[1]) / (430 * 1.6)) > 1
    k.con_cat(170, 0.13, ngoai)
    # cỏ xanh quanh hồ
    from khu_moi import tn

    di = np.array(__import__("PIL.Image", fromlist=["Image"]).fromarray((tn.edt(~k.wm[::4, ::4], 40) * 4).astype("float32")).resize((k.W, k.H)))
    m = (di < 74 + (k.n3 - 0.5) * 46 + (k.n2 - 0.5) * 40) & ~k.wm
    X = np.array([hx(c) for c in ("#6f8a48", "#7f9a50", "#8fa858")])
    k.a[m] = X[np.clip((k.n3 * 3 + k.bay4 * 0.5).astype(int), 0, 2)][m]
    k.ve_duong(); k.ve_nuoc(6); vet_banh(k, truc); ve_tran(k); k.co(2600, 1500); k.bong_cay(["#b8a050", "#8a9a4c"], 0.26); quang_lua(k, 0.2); k.vien_toi(0.26)
    # cổng lên Vấn Kiếp Đài (T03): thêm sau cùng để không xê dịch vật đã rải
    k.cong("kiep", 437, 728, "vk_viem", "ra", need=dict(kiep=True)); k.dat("cong_kiep", 437, 712, r=0)
    k.cong("nam", 606, 1002, "hs_kim", "tay")
    return k


def hs_coc():
    k = Khu("hs_coc", "Xích Sa Viêm Cốc", "viem", 1360, 1060, 2202, XICH, "Khu 2 Hoàng Sa: Xích Sa Viêm Cốc, cát đỏ, sông lửa chia đôi khu, vách đá nung.",
            vien=["cot_da", "scholar_cat", "boulder_cat", "cot_da_nho", "spike_cat"], deco=["gravel", "bones", "thorn", "gravel"])
    k.spawn = (150, 530)
    k.cong("tay", 85, 530, "hs_tran", "dong"); k.cong("dong", 1275, 530, "hs_thanh", "tay"); k.cong("nam", 430, 985, "hs_thach", "bac")
    k.nuoc(("l", [(760, -140), (770, 60), (850, 230), (800, 400), (700, 530), (690, 700), (790, 860), (800, 1000), (760, 1200)], 40), lac=70)
    k.nuoc(("e", 1130, 250, 86, 46), ("e", 260, 250, 74, 40), ("e", 1140, 820, 74, 44), lac=56)
    k.kho(("hcn", 0, 480, 610, 580), ("hcn", 772, 480, 1360, 580))
    k.cau(606, 530, 776, 530, 60);
    k.cau(700, 862, 880, 862, 50)
    chinh = [(0, 530), (240, 540), (420, 510), (610, 530), (770, 530), (930, 545), (1120, 515), (1360, 530)]
    k.duong(chinh, 58)
    k.duong([(420, 510), (380, 700), (430, 860), (430, 1060)], 46); k.duong([(430, 860), (560, 862), (700, 862), (880, 862), (1010, 760), (1080, 520)], 42)
    k.duong([(240, 540), (300, 400), (430, 300), (600, 210)], 40); k.duong([(930, 545), (960, 380), (1010, 200)], 40); k.duong([(380, 700), (230, 780)], 34)
    # trại đoàn buôn bỏ lại, bia, trụ lửa
    for f, x, y in [("vtent", 1108, 420), ("vtent", 1168, 452), ("vcamp", 1140, 478), ("vcart", 1206, 474), ("vchest", 1080, 446), ("vbarrel", 1192, 430), ("vsign", 214, 496), ("vsign", 1200, 584), ("vsign", 474, 940), ("vcart", 560, 568), ("vbasket", 590, 578),
                    ("vchest", 540, 582), ("bones", 520, 480), ("skull", 660, 470 - 14), ("ruins_cat", 210, 420), ("column_cat", 256, 396), ("column_cat", 170, 398), ("statue_cat", 588, 486), ("statue_cat", 794, 486), ("lamp", 588, 578), ("lamp", 794, 578),
                    ("stele", 630, 180), ("tripod", 590, 172), ("tripod", 668, 176), ("ruins_cat", 1070, 170), ("column_cat", 1030, 158), ("altar", 1200, 160), ("shrine", 180, 740), ("lamp", 382, 950), ("lamp", 478, 984),
                    ("cot_da_to", 470, 420), ("cot_da_to", 880, 420), ("cot_da_to", 300, 620), ("cot_da_to", 1030, 640), ("cot_da_to", 560, 960), ("cot_da_to", 930, 960), ("cot_da_to", 150, 180), ("cot_da_to", 640, 300)]:
        k.dat(f, x, y, fx=x > 700, light=f in ("lamp", "vcamp"))
    for x, y, r in ((560, 660, 34), (900, 300, 36), (640, 380 + 6, 32), (330, 330 - 130, 34), (980, 880, 36), (1230, 700, 36), (560, 760, 30), (180, 640, 32)):
        k.bay.append(dict(k="lua", x=x, y=y, r=r))
    k.bai("hat_1", "da", None, 7, 340, 440 - 6, 58, 1); k.bai("hat_2", "da", None, 7, 500, 700 + 60, 56, 1, "ngu"); k.bai("hat_3", "da", None, 7, 900, 680, 62, 2)
    k.bai("la_1", "truc", None, 5, 480, 170 + 10, 54, 1, "canh"); k.bai("la_2", "truc", None, 5, 1190, 920, 54, 2, "canh"); k.bai("la_3", "truc", None, 5, 1180, 350, 48, 2, "canh"); k.bai("la_4", "truc", None, 4, 240, 890, 56, 1, "canh")
    k.bai("lang_1", "da", "xich_lang", 6, 900, 170, 52, 2, "dao"); k.bai("lang_2", "da", "xich_lang", 6, 650, 960 - 6, 48, 2, "ngu"); k.bai("lang_3", "da", "xich_lang", 5, 130, 300, 48, 1, "dao"); k.bai("vuong", "da", "hat_vuong", 1, 1130, 680, 32, 2, "canh", 40)
    k.thu("s/18", (600, 430), shy=110); k.thu("s/9", (330, 760)); k.thu("s/16", (980, 460)); k.thu("s/9", (1050, 330)); k.thu("s/2", (520, 330), (560, 350))
    k.dan("n/11", (1130, 500), (1100, 480)); k.dan("n/3", (1170, 498)); k.dan("n/13", (200, 516), (200, 556)); k.dan("n/7", (460, 526), (540, 540))
    k.tinh_nuoc(); k.tinh_duong(1.2)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([("cot_da", 3), ("cot_da_nho", 3), ("spike_cat", 2.4), ("boulder_cat", 3), ("scholar_cat", 2), ("lava", 1.8), ("copper", 1.4), ("snag", 1.6), ("thorn", 2), (XR, 1), ("bones", 1), ("skull", 0.8), ("cairn_cat", 1)], 190, 38, 9, kd)
    k.lop_nen(1.6, 0.12); k.manh(["#7a3828", "#6b3024"], 0.60, "n2", dam=0.55); k.con_cat(140, 0.12, soi=False)
    k.nut("#4a1f1a", 0.006, "n3", k.n1 > 0.60); k.ve_duong(); k.ve_nuoc(7, "dung_nham")
    lo_chay(k)
    k.ve_cau(); k.co(1500, 2200); k.bong_cay(None, 0.24); quang_lua(k); k.vien_toi(0.4)
    return k


def lo_chay(k):
    """Đất cháy: tro đen, khe đỏ."""
    for b in k.bay:
        if b["k"] != "lua":
            continue
        cx, cy = k.px(b["x"], b["y"])
        d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / (b["r"] * 1.6) + (k.n3 - 0.5) * 0.45
        for lim, c in ((1.08, "#4a2620"), (0.9, "#2e1a1a"), (0.5, "#4e1c14")):
            m = (d < lim) & ~k.wm
            k.a[m] = k.a[m] * 0.22 + hx(c) * 0.78
        m = (np.abs(k.n3 - 0.5) < 0.02) & (d < 0.92)
        k.a[m] = hx("#ff8a34")
        m2 = np.roll(m, 1, 0) & ~m & (d < 0.92)
        k.a[m2] = hx("#c23c14")


def cat_lun(k):
    """Cát lún: vòng xoáy tối dần vào giữa."""
    for b in k.bay:
        if b["k"] != "lun":
            continue
        cx, cy = k.px(b["x"], b["y"])
        d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / (b["r"] * 1.6)
        th = np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
        m = d + (k.n3 - 0.5) * 0.16 < 1.02
        q = ((d * 3.2 + th / (2 * math.pi)) % 1.0)
        k.a[m] = (k.a * (0.92 - 0.42 * (1 - np.clip(d, 0, 1)))[..., None])[m]
        s = m & (q < 0.22)
        k.a[s] = k.a[s] * 0.80
        s = m & (q > 0.90)
        k.a[s] = np.minimum(255, k.a[s] * 1.18)


def hs_thanh():
    k = Khu("hs_thanh", "Trầm Sa Cổ Thành", "viem", 1360, 900, 2303, THANH, "Khu 3 Hoàng Sa: Trầm Sa Cổ Thành, thành cổ vùi nửa trong cát lúc chiều tà, cát lún níu chân.",
            amb=0xD2A88C, vien=["ruins_cat", "column_cat", "boulder_cat", "twall_cat"], deco=["gravel", "bones", "gravel", "thorn"])
    k.spawn = (150, 450)
    k.cong("tay", 85, 450, "hs_coc", "dong"); k.cong("dong", 1275, 450, "hs_dai", "nam")
    chinh = [(0, 450), (220, 450), (420, 450), (640, 450), (860, 450), (1080, 450), (1360, 450)]
    k.duong(chinh, 66, "da"); k.duong([(640, 356), (640, 250), (640, 170)], 54, "da"); k.duong([(640, 450), (640, 660), (640, 800)], 54, "da")
    k.duong([(300, 450), (300, 260), (420, 170), (640, 170)], 42); k.duong([(300, 450), (290, 640), (430, 760), (640, 760)], 42); k.duong([(980, 450), (990, 260), (860, 170), (640, 170)], 42); k.duong([(980, 450), (1000, 650), (860, 760), (640, 760)], 42)
    k.san(640, 450, 128, 96); k.san(640, 150, 90, 46)
    tran(k, 206, 560)
    # tháp giữa thành, tường đổ theo ô phố
    k.dat("ttower_cat", 640, 402); k.dat("ttemple_cat", 640, 112)
    for x, y in ((540, 372), (740, 372), (530, 528), (750, 528), (560, 96), (720, 96)):
        k.dat("statue_cat", x, y, fx=x > 640)
    day = lambda x0, y, n, f="twall_cat": [k.dat(f, x0 + i * 60, y + (i % 3) * 2, 14) for i in range(n)]
    day(352, 330, 3); day(800, 330, 3); day(352, 590, 3); day(800, 590, 3); day(1060, 350, 2); day(1090, 560, 3); day(120, 330, 2); day(400, 846, 3); day(780, 846, 3); day(1090, 140, 3); day(130, 130, 2)
    for f, x, y in [("thome_cat", 420, 268), ("tturret", 520, 300), ("thall_cat", 880, 262), ("tcell", 1110, 300), ("tfort", 1140, 220 + 460), ("thome_dat", 400, 690), ("tturret", 780, 700), ("tcell", 190, 230), ("tlookout", 1200, 380), ("tlookout", 1200, 520),
                    ("ruins_cat", 520, 700), ("ruins_cat", 900, 690), ("ruins_cat", 300 + 60, 110), ("ruins_cat", 960, 110), ("ruins_cat", 160, 740), ("buddha", 1180, 800), ("altar", 520, 200), ("tripod", 760, 214), ("grave", 236, 800), ("grave", 270, 812), ("grave", 206, 816),
                    ("stele", 588, 214), ("stele", 690, 214), ("vtent", 200, 660), ("vcamp", 240, 676), ("vcart", 160, 630), ("vsign", 170, 412), ("vsign", 1186, 412), ("skull", 700, 640), ("bones", 460, 480), ("bones", 1060, 480), ("skull", 330, 380)]:
        k.dat(f, x, y, fx=x > 700, light=f == "vcamp")
    for x in (240, 360, 480, 800, 920, 1040, 1150):
        k.dat("column_cat", x, 398, fx=x % 80 == 0); k.dat("column_cat", x + 14, 506)
    for x, y in ((420, 402), (420, 512), (860, 402), (860, 512), (600, 240), (680, 300), (600, 640), (680, 700), (1230, 402), (1230, 500), (130, 402), (130, 500)):
        k.dat("lamp", x, y, light=True)
    for x, y, r in ((470, 600, 44), (820, 250 - 6, 40), (930, 560, 42), (380, 210 + 10, 36), (760, 640, 40), (1080, 690 + 60, 44), (300, 720 + 60, 40), (1130, 400 - 160, 34)):
        k.bay.append(dict(k="lun", x=x, y=y, r=r))
    k.bai("den_1", "den", None, 6, 460, 320 - 100, 46, 3, "dao"); k.bai("den_2", "den", None, 6, 760, 300, 40, 3, "ngu"); k.bai("den_3", "den", None, 6, 560, 780, 46, 3, "dao"); k.bai("den_4", "den", None, 6, 880, 790, 44, 3, "ngu")
    k.bai("thi_1", "truc", "sa_thi", 5, 350, 540, 38, 3, "dao"); k.bai("thi_2", "truc", "sa_thi", 5, 1060, 620, 40, 3, "dao"); k.bai("thi_3", "truc", "sa_thi", 5, 1020, 180, 44, 3, "dao")
    k.bai("ve_1", "truc", "thach_ve", 2, 560, 640, 36, 3, "canh", 25); k.bai("ve_2", "truc", "thach_ve", 2, 244, 316, 34, 3, "canh", 25); k.bai("ve_3", "truc", "thach_ve", 2, 1190, 640, 30, 3, "canh", 25)
    k.thu("s/18", (470, 380), shy=110); k.thu("s/16", (1000, 330)); k.thu("s/9", (240, 720)); k.dan("n/7", (240, 632), (256, 650)); k.dan("n/13", (160, 470), (200, 440))
    k.tinh_nuoc(); k.tinh_duong(0.5)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([("column_cat", 3), ("ruins_cat", 1.4), ("boulder_cat", 2), ("cairn_cat", 1.6), ("statue_cat", 0.7), ("twall_cat", 1.6), ("thorn", 2), (XR, 1.2), ("snag", 1.2), ("skull", 1), ("bones", 1), ("grave", 0.8), ("vwine", 0.8)], 128, 38, 8, kd)
    k.lop_nen(1.4, 0.12); k.manh(["#c4a272", "#b8935f"], 0.6, "n2", dam=0.5); k.con_cat(160, 0.12); k.ve_duong()
    # cát lấn lên mặt đá từng vạt
    m = (k.n1 * 0.6 + k.n2 * 0.4 > 0.56 + (k.n3 - 0.5) * 0.12)
    G = np.array([hx(c) for c in k.mau["g"]])
    k.a[m & k.dirt] = (k.a * 0.25 + G[np.clip((k.n3 * 4).astype(int), 0, 3)] * 0.75)[m & k.dirt]
    cat_lun(k); ve_tran(k); k.co(1500, 1200); k.bong_cay(None, 0.24); quang_lua(k, 0.14); den_chieu(k); k.vien_toi(0.4)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(176, 750); k.cong("bc_sa_tang", 176, 750, "bc_sa_tang", "ra", need=dict(lenh="viem", realm=[1, 3])); k.dat("column_cat", 130, 730); k.dat("column_cat", 222, 730, fx=True)
    return k


def den_chieu(k):
    for p in k.props:
        if p["f"] == "lamp":
            k.quang(p["x"], p["y"] - 4, 44, "#ffb45e", 0.09)


def hs_dai():
    k = Khu("hs_dai", "Chu Tước Đài", "viem", 1100, 900, 2404, XICH, "Khu 4 Hoàng Sa: Chu Tước Đài, đài đá nung nổi giữa biển lửa, một cầu đá dẫn vào.",
            vien=["spike_cat", "cot_da", "boulder_cat"], deco=["gravel", "bones", "gravel"])
    k.spawn = (550, 778)
    k.cong("nam", 550, 825, "hs_thanh", "dong")
    k.nuoc(("tru", ("e", 550, 412, 292, 262), ("e", 550, 930, 370, 178), ("e", 330, 1000, 300, 170), ("e", 800, 1010, 330, 190), ("bien", "b", 34)), lac=44)
    k.kho(("e", 550, 412, 284, 254), ("hcn", 470, 760, 630, 1000))
    k.cau(550, 640, 550, 772, 76)
    k.san(550, 415, 246, 214); k.duong([(550, 600), (550, 660)], 74, "da"); k.duong([(550, 760), (550, 1000)], 70, "da")
    k.spots += [dict(id="vong_tram", x=550, y=415, r=235)]
    k.bai("tuoc", "boss", "chu_tuoc", 1, 550, 295, 50, 4, "canh", 300)
    for x, y in ((324, 300), (776, 300), (324, 540), (776, 540)):
        k.dat("cot_da_to", x, y, 14, fx=x > 550)
    for x, y in ((304, 420), (796, 420), (430, 196), (670, 196), (424, 634), (676, 634)):
        k.dat("lava", x, y, light=True)
    for f, x, y in [("tripod", 470, 184), ("tripod", 630, 184), ("statue_cat", 494, 658), ("statue_cat", 606, 658), ("ruins_cat", 352, 228), ("ruins_cat", 748, 228), ("skull", 520, 214), ("bones", 580, 212), ("vbanner", 488, 800), ("vbanner", 612, 800),
                    ("lamp", 490, 768), ("lamp", 610, 768), ("vsign", 470, 830), ("cot_da", 330, 800), ("cot_da", 770, 800), ("cot_da_to", 262, 852), ("cot_da_to", 846, 852), ("cot_da_nho", 322, 846), ("spike_cat", 400, 836), ("spike_cat", 700, 838),
                    ("cot_da_nho", 776, 846), ("vtent", 700, 790), ("vcamp", 664, 806), ("boulder_cat", 420, 792), ("thorn", 366, 826), ("column_cat", 300, 356), ("column_cat", 802, 356), ("column_cat", 306, 486), ("column_cat", 796, 486)]:
        k.dat(f, x, y, fx=x > 550)
    k.thu("s/18", (430, 850), shy=110); k.thu("s/16", (740, 846)); k.dan("n/13", (520, 836), (590, 836))
    k.tinh_nuoc(); k.tinh_duong(0.3)
    k.lop_nen(); k.manh(["#7a3828", "#6b3024"], 0.6, "n2", dam=0.5); k.ve_duong()
    # chim lửa tám cánh khắc trên sân
    cx, cy = k.px(550, 415)
    d, th = np.hypot(k.xx - cx, (k.yy - cy) / 0.88), np.arctan2((k.yy - cy) / 0.88, k.xx - cx)
    S = [hx(c) for c in k.mau["s"]]
    lua = hx("#e8662c")
    ln = (np.abs(d - 366) < 3) | (np.abs(d - 344) < 1.6) | (np.abs(d - 96) < 2.4) | (np.abs(d - 82) < 1.4)
    canh = np.abs(np.sin(th * 4 + np.clip(d - 100, 0, 260) * 0.0052))  # lông xoáy
    long = (d > 108) & (d < 330) & (canh < 0.30 * (1 - (d - 108) / 260))
    k.a[long] = (k.a * 0.5 + lua * 0.42)[long]
    gan = (d > 108) & (d < 330) & (np.abs(canh - 0.30 * (1 - (d - 108) / 260)) < 0.045)
    k.a[gan] = S[0] * 0.62
    k.a[(d > 108) & (d < 330) & (canh < 0.03)] = hx("#ffb45a") * 0.86
    k.a[ln & (d < 370)] = S[0] * 0.5 + lua * 0.3
    k.a[(d < 80) & (np.abs(np.sin(th * 3)) < 0.12) & (d > 24)] = S[0] * 0.6 + lua * 0.3
    k.ve_nuoc(8, "dung_nham")
    k.ve_cau(); k.co(700, 900, k.yy > k.px(0, 700)[1]); k.bong_cay(None, 0.24); quang_lua(k, 0.26); k.vien_toi(0.4)
    return k


def hs_thach():
    k = Khu("hs_thach", "Phong Thực Thạch Lâm", "viem", 1200, 960, 2505, CAT, "Khu phụ Hoàng Sa: Phong Thực Thạch Lâm, rừng cột đá gió mài, lốc cát đi ngang cuốn người.",
            side=True, vien=["cot_da", "cot_da_nho", "cot_da", "boulder_cat"], deco=["gravel", "gravel", "bones"])
    k.spawn = (600, 150)
    k.cong("bac", 600, 95, "hs_coc", "nam")
    k.duong([(600, 0), (600, 200), (560, 380), (620, 520), (580, 700), (640, 840)], 50); k.duong([(560, 380), (380, 330), (200, 400), (190, 600), (330, 740), (580, 700)], 40)
    k.duong([(620, 520), (800, 470), (980, 400), (1030, 560), (930, 730), (640, 840)], 40); k.duong([(800, 470), (820, 300), (960, 180)], 38); k.duong([(380, 330), (300, 180)], 36)
    k.san(960, 180, 62, 44)
    for i, (x, y) in enumerate([(470, 470), (700, 380), (720, 600), (480, 610), (330, 480), (300, 610 - 18), (440, 240), (700, 220), (900, 560), (860, 640 + 160), (1080, 300), (1100, 640), (120, 280), (110, 760), (450, 840), (740, 740), (900, 340), (240, 280), (520, 800 - 6)]):
        k.dat("cot_da_to", x, y, fx=i % 2 == 1)
    for f, x, y in [("stele", 960, 150), ("statue_cat", 910, 170), ("statue_cat", 1010, 170), ("lamp", 912, 214), ("lamp", 1008, 214), ("lamp", 548, 130), ("lamp", 652, 130), ("vsign", 540, 176), ("vtent", 250, 160), ("vcamp", 288, 200), ("vcart", 210, 206), ("vbarrel", 232, 214),
                    ("ruins_cat", 640, 880), ("column_cat", 590, 880), ("column_cat", 700, 872), ("bones", 420, 400), ("skull", 690, 480), ("bones", 860, 420), ("grave", 1060, 820), ("grave", 1090, 830), ("skull", 260, 660)]:
        k.dat(f, x, y, fx=x > 600, light=f == "vcamp")
    # lốc cát đi qua đi lại theo hướng `di`
    for x, y, r, dx, dy in ((420, 540, 34, 60, 20), (780, 540, 34, 50, 40), (500, 300 + 10, 32, 30, 40), (1000, 480, 34, 20, 60), (260, 500, 32, 30, 60), (760, 860, 34, 70, 10)):
        k.bay.append(dict(k="loc", x=x, y=y, r=r, di=[dx, dy]))
    k.bai("lang_1", "da", "xich_lang", 6, 400, 700, 48, 2, "dao"); k.bai("lang_2", "da", "xich_lang", 6, 840, 230 - 30, 44, 2, "ngu"); k.bai("lang_3", "da", "xich_lang", 5, 1080, 740, 44, 2, "dao")
    k.bai("yeu_1", "den", "sa_yeu", 6, 620, 640 - 30, 40, 2, "ngu"); k.bai("yeu_2", "den", "sa_yeu", 6, 960, 640, 46, 2, "dao"); k.bai("yeu_3", "den", "sa_yeu", 6, 150, 520, 44, 2, "dao")
    k.bai("hat_1", "da", None, 6, 250, 840, 52, 2, "dao"); k.bai("hat_2", "da", None, 5, 1080, 440, 40, 2, "dao"); k.bai("la_1", "truc", None, 3, 340, 400, 36, 2, "canh"); k.bai("la_2", "truc", None, 3, 560, 900 - 10, 34, 2, "canh")
    k.thu("s/18", (680, 300), shy=110); k.thu("s/16", (220, 720)); k.thu("s/9", (860, 700)); k.dan("n/11", (300, 170), (330, 200))
    k.tinh_nuoc(); k.tinh_duong(1.3)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 30 for b in k.bay)
    k.rai([("cot_da", 6), ("cot_da_nho", 5), ("boulder_cat", 2.6), ("cairn_cat", 2), ("scholar_cat", 2), ("spike_cat", 1.4), ("thorn", 2), (XR, 1.6), ("xuong_rong_hoa", 0.6), ("bones", 0.8)], 168, 36, 9, kd)
    k.lop_nen(1.5, 0.12); k.manh(["#b07a50", "#a46c46"], 0.58, "n2", dam=0.55); k.con_cat(130, 0.17); k.ve_duong(); k.co(1300, 1500); k.bong_cay(None, 0.2)
    # bóng dài của cột đá
    for p in k.props:
        if not p["f"].startswith("cot_da"):
            continue
        cx, cy = k.px(p["x"], p["y"])
        L, w = (150, 26) if p["f"].endswith("to") else (86, 15) if p["f"] == "cot_da" else (52, 13)
        u = (k.xx - cx) * 0.86 + (k.yy - cy) * 0.5
        v = -(k.xx - cx) * 0.5 + (k.yy - cy) * 0.86
        m = (u > 0) & (u < L) & (np.abs(v) < w * (1 - u / L * 0.45))
        k.a[m] *= 0.80
    k.vien_toi(0.3)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(1072, 162); k.mo_cho(1075, 258, 66); k.cong("bc_hoa_linh", 1072, 162, "bc_hoa_linh", "ra", need=dict(lenh="viem", realm=[1, 4])); k.dat("lava", 1026, 142); k.dat("lava", 1118, 142, fx=True)
    return k


KHU = dict(hs_tran=hs_tran, hs_coc=hs_coc, hs_thanh=hs_thanh, hs_dai=hs_dai, hs_thach=hs_thach)
