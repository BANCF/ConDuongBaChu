"""Mô tả năm khu U Nguyên Đại Lục cho khu_moi.py (T24 đợt 1, docs/40): rừng, đèn lồng, đêm dài."""
import math

from khu_moi import Khu, hx

THU_MUC = "u-nguyen"
HINH_QUAI = {"da": "m/mantis", "truc": "m/tree", "den": "m/demon", "thanh_ho": "m/fox", "duong_lang_vuong": "m/mantis",
             "bich_ngo": "m/ngo_cong", "co_moc_yeu": "m/tree", "chieu_hon": "m/u_hon", "dam_vien": "m/tuyet_vien", "thuong_long": "b/long"}

RUNG = dict(
    g=["#29493c", "#32573f", "#3d6848", "#4d7c51"], tuft="#1f3a31", hi="#7fb064", d=["#5b4936", "#6e593f", "#84704e"],
    s=["#434a52", "#5c6266", "#7a7d7d", "#9d9d94"], w=["#1c4f66", "#24667c", "#378496", "#9ad3c6"], shore="#85794f",
    dot=["#a5c96a", "#d3bf62"], moss="#517f4a", vien="#0c2028", go=["#46301f", "#64462e", "#7d5a3a", "#9d774c"],
)
DEM = dict(RUNG, g=["#2d4a48", "#365850", "#42695a", "#527c64"], d=["#5d4c3d", "#715d48", "#897257"], vien="#0a1722")
CO_MOC = dict(
    RUNG, g=["#22383c", "#2a4545", "#34554f", "#41675b"], tuft="#182b2f", hi="#5f9f84", d=["#3a3530", "#4a4339", "#5d5445"],
    s=["#2f3a40", "#445157", "#5d6b6e", "#7f8c89"], w=["#123848", "#1a4c5c", "#2a6c78", "#86d6c8"], shore="#4a5a48",
    dot=["#6fe0c4", "#8c7ad0"], moss="#3f7258", vien="#070f18",
)
CHIEU = dict(
    RUNG, g=["#2f3a30", "#3a4638", "#475440", "#57664a"], tuft="#25302a", hi="#8a9a5c", d=["#443a34", "#54483d", "#675949"],
    w=["#243a30", "#2f4a3a", "#436049", "#8fa677"], shore="#4c4434", dot=["#9a86c4", "#a8b05c"], moss="#64803e", vien="#141c20",
)


def den_duong(k, pts, cach=88, lech=30, moi=2, f="vlantern"):
    """Đèn lồng dọc đường, so le hai bên; cứ `moi` cái thì một cái có đèn động."""
    i = 0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, round(L / cach))
        nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        for j in range(n):
            t = (j + 0.5) / n
            q = lech if i % 2 else -lech
            x, y = a[0] + (b[0] - a[0]) * t + nx * q, a[1] + (b[1] - a[1]) * t + ny * q
            # đèn cách nhau ít nhất 58 để hai con đường gặp nhau không có đèn đôi, sáng lóa
            if all(math.hypot(p["x"] - x, p["y"] - y) > max(p["r"] + 14, 58 if p["f"] in ("vlantern", "lamp") else 0) for p in k.props):
                k.dat(f, x, y, fx=i % 2 == 0, light=i % moi == 0)
            i += 1


def quang_den(k, amp=0.36):
    for p in k.props:
        if p["f"] in ("lamp", "vlantern"):
            k.quang(p["x"], p["y"] - 4, 62, "#ffb45e", amp)
        elif p["f"] == "vcamp":
            k.quang(p["x"], p["y"], 84, "#ff8a3c", amp * 1.3)
        elif p["f"] in ("mushroom", "co_thu_dem"):
            k.quang(p["x"], p["y"] + (6 if p["f"] == "co_thu_dem" else 0), 40 if p["f"] == "mushroom" else 70, "#4ae0c4", 0.34)
        elif p["f"] == "lingzhi":
            k.quang(p["x"], p["y"], 38, "#c07cf0", 0.34)
        elif p["f"] == "quartz":
            k.quang(p["x"], p["y"], 50, "#8f78f0", 0.32)


def tran(k, x, y, mau="#7ae3ff"):
    """Truyền Tống Trận: vòng đá khắc phù trên đất, bốn cột nhỏ; game vẽ thêm ánh sáng khi đã kích hoạt."""
    k.tran = (x, y)
    k.o["tran"] = dict(x=x, y=y)
    k.spots.append(dict(id="tran", x=x, y=y, r=40))
    for a, b in ((-46, -26), (46, -26), (-46, 32), (46, 32)):
        k.dat("cairn", x + a, y + b, 5, fx=a > 0)


def ve_tran(k, sang="#7ae3ff"):
    if not hasattr(k, "tran"):
        return
    import numpy as np

    cx, cy = k.px(*k.tran)
    d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72)
    S = [hx(c) for c in k.mau["s"]]
    m = d < 66
    k.a[m] = (S[1] * 0.75 + k.a * 0.25)[m]
    m = (d < 66) & (k.n3 > 0.5)
    k.a[m] = k.a[m] * 1.08
    th = np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
    ln = (np.abs(d - 63) < 2.2) | (np.abs(d - 48) < 1.2) | (np.abs(d - 24) < 1.4)
    ln |= (d > 48) & (d < 63) & (np.abs(((th * 12 / math.pi) % 2) - 1) < 0.16)
    ln |= (d > 24) & (d < 48) & (np.abs(((th * 4 / math.pi + 0.5) % 2) - 1) < 0.07)
    k.a[ln] = k.a[ln] * 0.35 + hx(sang) * 0.5
    k.a[(np.abs(d - 67) < 1.6)] = S[0] * 0.7


def la_truc(k, n, mau=("#8fae5a", "#b9a552", "#5d8a4c")):
    """Lá trúc rụng: nét xiên ngắn hai màu."""
    for _ in range(n):
        x, y = k.rs.randint(8, k.W - 10), k.rs.randint(8, k.H - 8)
        if k.wm[y, x] or k.chan[y, x]:
            continue
        c = hx(mau[k.rs.randint(len(mau))])
        d = 1 if k.rs.rand() < 0.5 else -1
        for j in range(4):
            k.a[y + (j // 2), x + j * d] = c * (0.86 if j < 1 else 1)


def un_trai():
    k = Khu("un_trai", "Đăng Hỏa Trại", "truc", 1360, 1060, 1101, DEM, "Khu 1 U Nguyên: Đăng Hỏa Trại, trại gỗ giữa rừng đêm, đèn lồng thắp suốt.",
            amb=0xA4B0D4, vien=["bamboo", "pine", "banyan", "pine", "bamboo"], deco=["fern", "shoots", "mushroom", "fern", "iris"])
    k.safe, k.spawn = (640, 530, 430), (640, 585)
    k.cong("dong", 1275, 530, "un_truc", "tay")
    # sông nhỏ phía tây, ao đông nam
    k.nuoc(("l", [(96, -120), (128, 220), (92, 520), (150, 800), (120, 1200)], 40), lac=60)
    k.nuoc(("e", 1190, 1010, 150, 70), lac=60)
    k.kho(("e", 640, 530, 455, 400))
    # đường: quảng trường, trục đông tây, vòng trong trại
    k.san(640, 545, 150, 112)
    k.duong([(740, 530), (1000, 530), (1120, 530)], 66, "da")
    k.duong([(1090, 530), (1360, 530)], 58)
    k.duong([(640, 640), (640, 760), (640, 930), (610, 1100)], 50)
    k.duong([(540, 530), (400, 520), (290, 560)], 50)
    vong = [(400, 370), (520, 268), (700, 262), (860, 340), (930, 470), (930, 600), (860, 730), (700, 795), (520, 770), (400, 690), (368, 540), (400, 370)]
    k.duong(vong, 46)
    k.duong([(640, 450), (640, 262)], 48)
    k.duong([(1060, 530), (1140, 420), (1150, 270)], 36)
    tran(k, 640, 700)
    # tháp đèn và nhà
    k.dat("ttower", 640, 412)
    # ngồi thiền dưới Trường Minh Đăng nhanh gấp đôi, như linh tuyền ở Tuyết Khê Thôn (docs/11)
    k.spots.append(dict(id="linh_tuyen", x=640, y=476, r=56))
    k.dat("tcommand", 452, 452)
    k.dat("tsmith_reu", 838, 436)
    k.dat("tlibrary_reu", 772, 330, fx=True)
    k.dat("tdabao", 836, 676)
    k.dat("tinn_reu", 448, 640)
    k.dat("tteahouse", 520, 352)
    k.dat("tbarn", 300, 470)
    k.dat("tstable_reu", 790, 868)
    k.dat("tmill", 222, 640)
    for f, x, y in [("thut_reu", 330, 330), ("thut_nau", 418, 236), ("tbamboo", 548, 200), ("thome_reu", 672, 190), ("thut_reu", 800, 210),
                    ("tbamboo", 920, 262), ("thome_reu", 1004, 400), ("thut_nau", 1010, 652), ("thut_reu", 966, 770), ("tbamboo", 640 + 40, 872),
                    ("thome_reu", 548, 866), ("thut_reu", 430, 812), ("thut_nau", 328, 742),
                    ("tbamboo", 1006, 262 + 44), ("thut_nau", 734, 254), ("thut_reu", 460, 306 - 14), ("thome_reu", 390, 720 - 24), ("tbamboo", 270, 400), ("thut_reu", 580, 760)]:
        k.dat(f, x, y, fx=x > 640)
    # hàng rào trúc quanh trại, chừa cổng đông và cổng nam
    n = 92
    for i in range(n):
        a = i * 2 * math.pi / n
        x, y = 640 + 450 * math.cos(a), 535 + 396 * math.sin(a)
        if abs(y - 530) < 48 and x > 640 or abs(x - 640) < 44 and y > 640 or x < 218:
            continue
        k.dat("vfence", x, y, 7)
    for x, y in ((1074, 452), (1074, 612), (566, 938), (322, 218), (958, 212), (322, 860)):
        k.dat("tlookout", x, y)
    k.dat("tgate", 1112, 512, 0)
    for x, y in ((1112, 470), (1112, 592)):
        k.dat("vbanner", x, y)
    # chợ đêm hai bên trục đông
    for f, x, y in [("tfood", 756, 478), ("tcloth", 926 - 8, 480), ("tawning", 742, 604), ("tfish", 988, 588), ("tfood", 994, 474)]:
        k.dat(f, x, y)
    for f, x, y in [("vbarrel", 786, 484), ("vbasket", 802, 490), ("vwine", 728, 486), ("vtable", 772, 612), ("vbench", 800, 616), ("vcart", 960, 586),
                    ("vbasket", 1016, 596), ("vchest", 896, 684), ("vwine", 800, 690), ("vbarrel", 784, 694), ("vrack", 802, 446), ("vdrum", 508, 462),
                    ("vdummy", 398, 476), ("vdummy", 384, 500), ("vhay", 262, 500), ("vhay", 338, 500), ("vwheel", 184, 560), ("vwell", 556, 640),
                    ("vboard", 716, 640), ("vsign", 1040, 566), ("vbench", 602, 552), ("vbench", 678, 552), ("log", 640, 604 - 74), ("vmill", 470, 700),
                    ("vbarrel", 486, 676), ("vtable", 560, 384), ("vbench", 586, 392), ("vcart", 744, 890), ("vhay", 838, 890), ("shrine", 1070, 330),
                    ("statue", 602, 446), ("statue", 678, 446), ("tea", 300, 806), ("tea", 324, 812), ("tea", 300, 826), ("tea", 324, 832), ("berry", 466, 842)]:
        k.dat(f, x, y, fx=x > 640)
    k.dat("vcamp", 640, 560, 7, light=True)
    k.dat("vcamp", 352, 632, 6, light=True)
    k.dat("vcamp", 902, 812, 6, light=True)
    den_duong(k, [(740, 530), (1090, 530)], 78, 40, 2)
    den_duong(k, vong, 84, 32, 3)
    den_duong(k, [(640, 750), (640, 930)], 80, 32, 2)
    den_duong(k, [(540, 530), (330, 545)], 80, 32, 2)
    den_duong(k, [(1130, 530), (1260, 530)], 70, 38, 1, "lamp")
    for x, y in ((562, 480), (718, 480), (562, 622), (722, 612)):
        k.dat("lamp", x, y, light=True)
    # người
    k.nguoi("macba", "Mặc lão bà", "Người giữ đèn", 640, 452)
    k.nguoi("lucthanh", "Lục Thanh", "Thợ săn trẻ", 452, 492)
    k.nguoi("chumocson", "Chu Mộc Sơn", "Thợ rèn", 838, 476)
    k.nguoi("lieuthuhien", "Liễu Thư Hiên", "Giữ Tàng Kinh Các", 772, 368)
    k.nguoi("thientieubao", "Thiên Tiểu Bảo", "Chưởng quầy Đa Bảo Các", 836, 716)
    k.nguoi("vanco", "Vân cô", "Thầy thuốc", 520, 392)
    k.nguoi("dautu", "Đậu Tử", "Trẻ mồ côi", 690, 578)
    D = k.dan
    D("n/2", (756, 502)); D("n/11", (918, 502)); D("n/10", (742, 580)); D("n/15", (988, 562)); D("n/3", (994, 498))
    D("n/7", (800, 540), (900, 520), (1010, 540)); D("n/12", (870, 548), (760, 536)); D("n/13", (1064, 508), (1064, 560)); D("n/13", (1138, 560), (1138, 500))
    D("n/8", (600, 600), (680, 612), (700, 560), (640, 620), cho=(0.2, 0.6), kind="tre"); D("n/9", (690, 618), (610, 592), (590, 560), cho=(0.2, 0.6), kind="tre")
    D("n/6", (520, 420), (600, 480), (690, 490)); D("n/2", (430, 300), (520, 270), (640, 268)); D("n/10", (700, 262), (850, 336), (926, 460))
    D("n/3", (930, 600), (870, 720), (720, 790)); D("n/12", (520, 772), (420, 700), (380, 600)); D("n/7", (420, 500), (440, 520)); D("n/15", (240, 690), (262, 620))
    D("n/11", (300, 510), (330, 540)); D("n/3", (800, 830), (764, 900)); D("n/2", (640, 780), (640, 900)); D("n/10", (570, 640), (590, 655), cho=(4, 8))
    D("n/13", (640, 960), (600, 990)); D("n/7", (1080, 480), (1140, 400), (1140, 330)); D("n/6", (1000, 398), (940, 420)); D("n/12", (330, 372), (390, 400))
    k.thu("s/3", (470, 690), (500, 690)); k.thu("s/11", (960, 180), (1000, 190)); k.thu("s/0", (250, 380)); k.thu("s/15", (1180, 420)); k.thu("s/22", (752, 850), shy=None)
    k.thu("s/21", (828, 852), shy=None); k.thu("s/17", (282, 540), (320, 566)); k.thu("s/10", (300, 560), (330, 580)); k.thu("s/12", (520, 940)); k.thu("s/2", (1210, 700), (1180, 740))
    for q in [("thap_den", "Trường Minh Đăng", "chua", 640, 412), ("lo_ren", "Lò rèn", "ren", 838, 436), ("tang_kinh", "Tàng Kinh Các", "sach", 772, 330),
              ("da_bao", "Đa Bảo Các", "bao", 836, 676), ("nha_tro", "Nhà trọ", "tro", 448, 640), ("quan_tra", "Quán trà", "tra", 520, 352),
              ("trai_chu", "Trướng thợ săn", "dinh", 452, 452), ("cho", "Chợ đêm", "cho", 870, 500), ("kho", "Kho lương", "kho", 300, 470), ("chuong", "Chuồng ngựa", "chuong", 790, 868)]:
        k.noi_chon(*q)
    k.bai("lang_1", "da", None, 3, 1150, 236, 56, 1, "dao", scale=1.15)
    k.bai("lang_2", "da", None, 4, 1160, 800, 60, 1, "ngu")
    k.tinh_nuoc(); k.tinh_duong()
    ngoai = lambda x, y: ((x - 640) / 478) ** 2 + ((y - 535) / 420) ** 2 > 1
    trong_ = lambda x, y: ((x - 640) / 420) ** 2 + ((y - 535) / 366) ** 2 < 1
    k.rai([("banyan", 1)], 6, 120, 22, ngoai)
    k.rai([("bamboo", 5), ("bamboo_nho", 3), ("pine", 4), ("pine_nho", 2), ("snag", 0.6), ("stump", 0.8), ("log", 0.6), ("boulder_reu", 1), ("moss", 1)], 190, 30, 12, ngoai)
    k.rai([("bamboo_nho", 2), ("tea", 2), ("berry", 1.4), ("vbarrel", 1), ("vbasket", 1), ("stump", 0.6), ("boulder_reu", 0.6), ("peach", 0.6)], 46, 52, 12, trong_)
    k.rai_noi(["lily", "lotus"], 18)
    k.lop_nen(); k.manh(["#3f5a3c", "#4a6844"], 0.62, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(6); ve_tran(k)
    k.ve_cau(); k.co(6400, 2200); la_truc(k, 900); k.bong_cay(["#6f7a3c", "#8a7a3e", "#4d6a3c"]); quang_den(k); k.vien_toi(0.4)
    # cổng lên Vấn Kiếp Đài (T03): thêm sau cùng để không xê dịch vật đã rải
    k.cong("kiep", 602, 234, "vk_truc", "ra", need=dict(kiep=True)); k.dat("cong_kiep", 602, 218, r=0)
    # đường nam ra Dạ Lan Thành (T35)
    k.props = [p for p in k.props if not (p["f"] == "vlantern" and 596 < p["x"] < 622 and 780 < p["y"] < 950)]  # nới lối ra cổng
    k.mo_cho(628, 996); k.cong("nam", 628, 996, "un_thanh", "tay"); k.dat("vsign", 584, 966); k.dat("lamp", 668, 972, light=True); k.dat("lamp", 586, 1010, light=True)
    return k


def un_truc():
    k = Khu("un_truc", "Thanh Lam Trúc Hải", "truc", 1360, 1060, 1202, RUNG, "Khu 2 U Nguyên: Thanh Lam Trúc Hải, rừng trúc bạt ngàn, suối chia đôi khu, hai cầu gỗ.",
            vien=["bamboo", "bamboo", "bamboo", "pine"])
    k.spawn = (150, 530)
    k.cong("tay", 85, 530, "un_trai", "dong")
    k.cong("dong", 1275, 530, "un_moc", "tay")
    k.nuoc(("l", [(930, -140), (880, 120), (740, 330), (650, 530), (690, 700), (630, 850), (520, 1010), (470, 1200)], 46), ("e", 905, 95, 90, 70), lac=74)
    k.nuoc(("e", 1150, 960, 120, 74), lac=60)
    k.kho(("hcn", 0, 480, 575, 580), ("hcn", 722, 480, 1360, 580), ("hcn", 420, 800, 560, 880), ("hcn", 712, 800, 900, 880))
    k.cau(566, 530, 732, 530, 58)
    k.cau(548, 842, 722, 842, 50)
    chinh = [(0, 530), (250, 545), (420, 515), (560, 530), (730, 530), (900, 548), (1080, 515), (1360, 530)]
    k.duong(chinh, 58)
    k.duong([(250, 545), (300, 420), (330, 300)], 40); k.duong([(330, 300), (520, 210), (640, 180), (700, 130)], 36)
    k.duong([(300, 560), (330, 720), (430, 842), (560, 842)], 42); k.duong([(715, 842), (900, 842), (1060, 730), (1100, 530)], 42)
    k.duong([(900, 548), (985, 420), (1040, 300)], 38); k.duong([(1040, 300), (1180, 230)], 34); k.duong([(330, 720), (230, 830)], 34)
    k.san(1040, 300, 60, 44)
    # Trúc Hiên của Văn Tử Kính
    k.dat("tbamboo", 318, 236); k.nguoi("vantukinh", "Văn Tử Kính", "Học giả ghi chép yêu thú", 352, 282)
    for f, x, y in [("vtable", 392, 268), ("vbench", 412, 280), ("vchest", 270, 262), ("vboard", 250, 300), ("lamp", 368, 314), ("vfence", 236, 226), ("vfence", 236, 252),
                    ("tea", 408, 214), ("tea", 430, 220), ("tea", 408, 234), ("tea", 430, 240),
                    ("tpavilion", 1040, 284), ("lamp", 990, 318), ("lamp", 1092, 318), ("vtable", 1078, 292), ("scholar", 1142, 304), ("statue", 540, 498), ("statue", 756, 498),
                    ("lamp", 540, 566), ("lamp", 758, 566), ("shrine", 216, 800), ("lamp", 176, 822), ("lamp", 262, 822), ("stele", 622, 138), ("scholar", 580, 156), ("lamp", 700, 188),
                    ("vsign", 1112, 494), ("vsign", 214, 502), ("tlookout", 1206, 470), ("vtent", 1168, 430 - 44), ("vcamp", 1190, 410), ("vcart", 470, 560), ("log", 834, 506),
                    ("banyan", 180, 380), ("banyan", 860, 470 + 160), ("banyan", 1210, 640), ("banyan", 500, 700), ("banyan", 470, 370), ("banyan", 960, 940)]:
        k.dat(f, x, y, fx=x > 700)
    den_duong(k, [(130, 530), (540, 530)], 118, 42, 1, "lamp"); den_duong(k, [(780, 535), (1230, 530)], 118, 44, 1, "lamp")
    k.bai("lang_1", "da", None, 7, 372, 418, 64, 1); k.bai("lang_2", "da", None, 7, 460, 940 - 180, 58, 1, "ngu"); k.bai("lang_3", "da", None, 7, 880, 730, 66, 2)
    k.bai("lang_4", "da", None, 7, 860, 400, 58, 2, "dao"); k.bai("moc_1", "truc", None, 5, 530, 262, 56, 1, "canh"); k.bai("moc_2", "truc", None, 5, 1140, 836, 58, 2, "canh")
    k.bai("moc_3", "truc", None, 5, 250, 940, 58, 1, "canh"); k.bai("moc_4", "truc", None, 4, 1150, 140, 52, 2, "canh")
    k.bai("ho_1", "da", "thanh_ho", 5, 760, 960, 58, 2, "dao"); k.bai("ho_2", "da", "thanh_ho", 5, 700, 130, 50, 2, "ngu"); k.bai("vuong", "da", "duong_lang_vuong", 1, 1000, 640, 34, 2, "canh", 40)
    k.thu("s/4", (420, 330), (440, 344)); k.thu("s/23", (1120, 380)); k.thu("s/6", (300, 640), (340, 660)); k.thu("s/6", (1000, 240), (1060, 250)); k.thu("s/1", (930, 210), (950, 230))
    k.thu("s/9", (1090, 900)); k.thu("s/7", (780, 290)); k.thu("s/2", (180, 660), (210, 690)); k.thu("s/11", (620, 240)); k.thu("s/23", (120, 200), shy=120)
    k.dan("n/3", (620, 530), (690, 530), (600, 530)); k.dan("n/11", (430, 540), (520, 536)); k.dan("n/13", (1180, 514), (1180, 556))
    k.tinh_nuoc(); k.tinh_duong(1.2)
    k.rai([("bamboo", 8), ("bamboo_nho", 5), ("pine", 1)], 265, 27, 10, bai=0.95)
    k.rai([("boulder_reu", 3), ("moss", 3), ("stump", 1), ("log", 1), ("tea", 2), ("scholar", 1), ("cairn", 1)], 46, 46, 8)
    k.rai_noi(["lotus", "lily", "lily"], 26)
    k.lop_nen(); k.manh(["#567a45", "#648a4c"], 0.60, "n2", dam=0.55); k.manh(["#3a5a3a", "#4a6a40"], 0.66, "n3", dam=0.5); k.ve_duong(); k.ve_nuoc(8)
    # đá cuội trong suối
    for _ in range(420):
        x, y = k.rs.randint(10, k.W - 12), k.rs.randint(10, k.H - 10)
        if k.wm[y, x] and not k.wm[max(0, y - 26) : y + 26, max(0, x - 26) : x + 26].all():
            q = k.rs.randint(2, 5)
            k.a[y - q // 2 : y + q // 2 + 1, x - q : x + q] = hx("#6d7672"); k.a[y - q // 2, x - q + 1 : x + q - 1] = hx("#a7b0a4")
    k.ve_cau(); k.co(6800, 2600); la_truc(k, 4200); k.bong_cay(["#7f9a4a", "#a3954c", "#5d7f42"], 0.34)
    # vệt nắng xiên qua tán trúc
    import numpy as np

    v = np.clip(np.sin((k.xx + k.yy * 0.55) / 96 + k.n1 * 5) - 0.72, 0, 1) * 3.2 * np.clip(k.n1 * 2 - 0.5, 0, 1)
    k.a += v[..., None] * hx("#d8e08a") * 0.085
    k.vien_toi(0.30)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(260, 666); k.cong("bc_van_dang", 260, 666, "bc_van_dang", "ra", need=dict(lenh="truc", realm=[1, 2])); k.dat("column_reu", 214, 646); k.dat("column_reu", 306, 646, fx=True)
    return k


def un_moc():
    k = Khu("un_moc", "Cổ Mộc Khư", "truc", 1360, 900, 1303, CO_MOC, "Khu 3 U Nguyên: Cổ Mộc Khư, cổ thụ khổng lồ, rễ nổi khắp đất, tối và đầy nấm sáng.",
            amb=0x7C90B4, vien=["pine", "snag_dam", "banyan", "boulder_reu"], deco=["mushroom", "fern", "mushroom", "lingzhi", "fern"])
    k.spawn = (150, 450)
    k.cong("tay", 85, 450, "un_truc", "dong"); k.cong("dong", 1275, 450, "un_dam", "nam"); k.cong("bac", 700, 95, "un_chieu", "nam")
    k.nuoc(("e", 560, 760, 110, 52), ("e", 980, 180, 84, 46), ("e", 1130, 760, 120, 60), ("e", 330, 120, 80, 40), lac=66)
    chinh = [(0, 450), (230, 440), (400, 510), (600, 470), (760, 400), (930, 470), (1100, 430), (1360, 450)]
    k.duong(chinh, 58); k.duong([(400, 510), (330, 640), (420, 790)], 40); k.duong([(600, 470), (620, 330), (690, 200), (700, 0)], 44)
    k.duong([(760, 400), (860, 280), (1090, 250), (1100, 430)], 40); k.duong([(930, 470), (900, 640), (760, 740)], 40); k.duong([(230, 440), (240, 300), (420, 220), (620, 330)], 38)
    k.duong([(900, 640), (1040, 660), (1180, 600)], 36)
    k.san(760, 590, 96, 66); tran(k, 262, 560)
    cay = [(300, 366), (508, 396), (480, 640), (720, 300), (860, 566), (1010, 366), (1180, 330), (650, 640), (1040, 560 + 20), (560, 190), (200, 740), (860, 160)]
    for i, (x, y) in enumerate(cay):
        k.dat("co_thu_dem", x, y, fx=i % 2 == 1)
    for f, x, y in [("altar", 760, 560), ("column_reu", 690, 562), ("column_reu", 830, 610), ("column_reu", 700, 636), ("ruins_reu", 790, 668), ("statue", 712, 596), ("stele", 816, 552),
                    ("ruins_reu", 1090, 210), ("column_reu", 1150, 236), ("column_reu", 1040, 214), ("grave", 420, 746), ("grave", 456, 736), ("grave", 392, 764), ("stele", 640, 160), ("stele", 760, 160),
                    ("lamp", 652, 120), ("lamp", 748, 120), ("vtent", 1190, 520), ("vcamp", 1160, 540), ("log", 1136, 556), ("vbarrel", 1220, 536), ("vsign", 1180, 412), ("vsign", 160, 414),
                    ("lamp", 1230, 402), ("lamp", 1230, 500), ("lamp", 128, 402), ("lamp", 128, 500), ("ruins_reu", 1250, 700), ("quartz", 962, 236), ("quartz", 610, 690), ("quartz", 1060, 700),
                    ("quartz", 290, 170), ("skull", 1000, 470), ("bones", 700, 470), ("bones", 360, 560)]:
        k.dat(f, x, y, fx=x > 700, light=f in ("lamp", "vcamp", "quartz"))
    for i, (x, y) in enumerate([(840, 420), (440, 460), (640, 420), (330, 620), (900, 700), (1010, 270), (400, 270), (690, 250)]):
        k.dat("vlantern", x, y, fx=i % 2 == 0, light=True)
    k.bai("den_1", "den", None, 6, 400, 590, 50, 3); k.bai("den_2", "den", None, 6, 860, 330, 54, 3, "ngu"); k.bai("den_3", "den", None, 6, 960, 680 + 80, 56, 3); k.bai("den_4", "den", None, 6, 500, 280, 50, 3)
    k.bai("den_5", "den", None, 5, 1130, 610 + 50, 44, 3); k.bai("ngo_1", "da", "bich_ngo", 5, 300, 800, 54, 3, "dao"); k.bai("ngo_2", "da", "bich_ngo", 5, 1200, 180, 54, 3, "dao")
    k.bai("moc_1", "truc", "co_moc_yeu", 2, 760, 800, 46, 3, "canh", 25); k.bai("moc_2", "truc", "co_moc_yeu", 2, 170, 230, 46, 3, "canh", 25)
    k.thu("s/15", (430, 420), shy=80); k.thu("s/3", (1200, 560), shy=None); k.thu("s/12", (560, 540)); k.thu("s/16", (1050, 500))
    k.dan("n/7", (1150, 500), (1176, 474))
    k.tinh_nuoc(); k.tinh_duong(1.3)
    k.rai([("mushroom", 5), ("lingzhi", 3), ("moss", 3), ("boulder_reu", 2), ("snag_dam", 1.6), ("stump", 1), ("log", 1), ("pine", 2), ("pine_nho", 2), ("banyan_nho", 1.6), ("quartz", 0.7), ("ruins_reu", 0.4)], 150, 36, 8)
    k.rai_noi(["lotus", "lily"], 16)
    k.lop_nen(1.6, 0.12); k.manh(["#3c4a34", "#46583a"], 0.58, "n2", dam=0.5); k.ve_duong()
    k.ve_nuoc(6); ve_tran(k)
    for x, y in cay:
        k.re_cay(x, y, 96, 13)
    k.co(4600, 2600); k.bong_cay(["#4f5f34", "#6a5a34", "#3a5246"], 0.42); quang_den(k); k.vien_toi(0.5)
    return k


def un_dam():
    k = Khu("un_dam", "Thương Long Đàm", "truc", 1100, 900, 1404, dict(RUNG, w=["#123c50", "#18506a", "#2a7486", "#a2e0d4"]), "Khu 4 U Nguyên: Thương Long Đàm, đài đá giữa đầm sâu, thác đổ phía bắc, cầu dài dẫn vào.",
            vien=["willow", "bamboo", "pine"])
    k.spawn = (550, 778)
    k.cong("nam", 550, 825, "un_moc", "dong")
    import numpy as np

    k.nuoc(("tru", ("e", 550, 412, 292, 262), ("e", 550, 930, 370, 178), ("e", 330, 1000, 300, 170), ("e", 800, 1010, 330, 190), ("bien", "b", 60)), lac=44)
    k.kho(("e", 550, 412, 284, 254), ("hcn", 470, 760, 630, 1000))
    k.cau(550, 640, 550, 772, 76)
    k.san(550, 415, 246, 214); k.duong([(550, 600), (550, 660)], 74, "da"); k.duong([(550, 760), (550, 1000)], 70, "da")
    k.spots += [dict(id="vong_tram", x=550, y=415, r=235)]
    k.bai("long", "boss", "thuong_long", 1, 550, 295, 50, 4, "canh", 300)
    for x, y in ((324, 300), (776, 300), (324, 540), (776, 540)):
        k.dat("column_reu", x, y, 10, fx=x > 550)
    for x, y in ((304, 420), (796, 420), (430, 196), (670, 196), (424, 634), (676, 634)):
        k.dat("lamp", x, y)
    for f, x, y in [("stele", 470, 180), ("stele", 630, 180), ("statue", 494, 690 - 32), ("statue", 606, 690 - 32), ("ruins_reu", 346, 230), ("ruins_reu", 752, 236), ("skull", 520, 216), ("bones", 580, 212),
                    ("bones", 372, 470), ("vbanner", 488, 800), ("vbanner", 612, 800), ("lamp", 490, 768), ("lamp", 610, 768), ("vsign", 470, 830), ("willow", 330, 800), ("willow", 770, 800),
                    ("banyan", 262, 852), ("banyan", 846, 852), ("bamboo", 322, 832), ("bamboo", 400, 836), ("bamboo", 700, 838), ("bamboo", 776, 836), ("vtent", 700, 790), ("vcamp", 664, 806),
                    ("boulder_reu", 420, 792), ("moss", 366, 826), ("tea", 640, 846), ("willow", 300, 360), ("willow", 802, 356), ("bamboo_nho", 384, 208), ("bamboo_nho", 716, 210),
                    ("stump", 352, 852)]:
        k.dat(f, x, y, fx=x > 550)
    k.thu("s/1", (440, 812), (470, 846)); k.thu("s/9", (366, 790)); k.thu("s/6", (740, 838), (780, 820)); k.dan("n/13", (520, 836), (590, 836))
    k.tinh_nuoc(); k.tinh_duong(0.3)
    k.rai_noi(["lotus", "lily", "lily", "lotus"], 74, 30, 10)
    k.lop_nen(); k.manh(["#567a45", "#648a4c"], 0.6, "n2", dam=0.5); k.ve_duong()
    # hoa văn rồng cuộn trên sân đá
    cx, cy = k.px(550, 415)
    d, th = np.hypot(k.xx - cx, (k.yy - cy) / 0.88), np.arctan2((k.yy - cy) / 0.88, k.xx - cx)
    S = [hx(c) for c in k.mau["s"]]
    ln = (np.abs(d - 366) < 3) | (np.abs(d - 344) < 1.6) | (np.abs(d - 150) < 2.4) | (np.abs(d - 132) < 1.4)
    xo = np.abs(d - (240 + 66 * np.sin(th * 3))) < 15
    k.a[xo & (d > 160) & (d < 340)] = (k.a * 0.55 + hx("#3f8f86") * 0.45)[xo & (d > 160) & (d < 340)]
    vay_ = xo & (((d * 0.5 + th * 60).astype(int) % 7) < 2)
    k.a[vay_] = k.a[vay_] * 0.72
    k.a[ln & (d < 370)] = S[0] * 0.55 + hx("#5cc8b4") * 0.25
    ty = np.hypot(k.xx - cx, (k.yy - cy) / 0.88) < 128
    k.a[ty & (np.abs(np.sin(th * 4)) < 0.10) & (d > 34)] = S[0] * 0.6 + hx("#5cc8b4") * 0.3
    k.ve_nuoc(8)
    # vách bắc và thác
    M = k._hinh(("bien", "b", 26)) + (k.n1 - 0.5) * 84 + (k.n2 - 0.5) * 40 < 0
    k.vach(M, ["#2f5a44", "#3b6d4c", "#4c8256"], ["#26323a", "#36454c", "#4c5c60", "#68787a"], 86)
    X0, Y0 = k.px(0, 24)
    for gx, w in ((550, 92), (240, 40), (880, 46)):
        gcx, _ = k.px(gx, 0)
        m = (np.abs(k.xx - gcx + (k.n2 - 0.5) * 34) < w * (0.62 + 0.2 * np.clip((k.yy - Y0) / 90, 0, 1))) & (k.yy > Y0 - 26) & (k.yy < Y0 + 96 + (k.n3 - 0.5) * 14)
        soc = np.sin(k.xx * 0.55 + k.n3 * 4) * 0.5 + np.sin(k.xx * 0.19) * 0.5
        c = hx("#5fb4c0") * (0.86 + 0.0) + soc[..., None] * 34
        k.a[m] = np.clip(c, 0, 236)[m]
        bot = np.exp(-(((k.xx - gcx) / (w * 1.3)) ** 2 + ((k.yy - Y0 - 100) / 20) ** 2))
        k.a = np.minimum(236, k.a + bot[..., None] * hx("#cfeee8") * 0.62)
    k.ve_cau(); k.co(2600, 900, k.yy > k.px(0, 700)[1]); k.bong_cay(["#7f9a4a", "#a3954c"], 0.3); k.vien_toi(0.34)
    return k


def un_chieu():
    k = Khu("un_chieu", "Mê Vụ Chiểu", "truc", 1200, 960, 1505, CHIEU, "Khu phụ U Nguyên: Mê Vụ Chiểu, đầm lầy sương độc, đứng trong vũng tím thì mất máu dần.",
            side=True, fog=135, vien=["snag_dam", "willow", "snag_dam", "boulder_reu"], deco=["fern", "mushroom", "reed", "fern"])
    k.spawn = (600, 850)
    k.cong("nam", 600, 905, "un_moc", "bac")
    k.nuoc(("e", 300, 560, 150, 92), ("e", 860, 640, 170, 88), ("e", 560, 330, 150, 78), ("e", 960, 260, 120, 66), ("e", 200, 230, 100, 66), ("e", 1090, 460, 70, 60), ("e", 380, 800, 90, 40), lac=96)
    k.kho(("e", 600, 870, 110, 90))
    k.cau(652, 640, 1010, 640, 46, "ben"); k.cau(560, 236, 560, 420, 46, "ben")
    k.duong([(600, 1000), (600, 800), (560, 640), (600, 500), (560, 420)], 48); k.duong([(560, 240), (560, 140)], 44); k.duong([(560, 640), (660, 640)], 40); k.duong([(1000, 640), (1090, 640), (1060, 780)], 40)
    k.duong([(560, 640), (470, 700), (170, 720), (110, 560)], 38); k.duong([(600, 500), (740, 470), (930, 400), (1100, 340)], 38); k.duong([(560, 150), (380, 150), (330, 330), (420, 440)], 38); k.duong([(560, 150), (760, 140), (800, 280), (760, 460)], 38)
    k.san(560, 140, 74, 46)
    for f, x, y in [("shrine", 560, 112), ("stele", 500, 132), ("stele", 620, 132), ("lamp", 506, 176), ("lamp", 614, 176), ("lamp", 548, 872), ("lamp", 652, 872), ("vsign", 540, 838),
                    ("thut_xam", 1060, 820), ("vdock", 1000, 812), ("vbarrel", 1096, 836), ("luoi", 1112, 790), ("vcamp", 1030, 846), ("grave", 160, 690), ("grave", 196, 680), ("grave", 130, 712), ("grave", 214, 706),
                    ("ruins_reu", 820, 180), ("column_reu", 872, 196), ("statue", 776, 200), ("skull", 700, 520), ("bones", 460, 480), ("willow", 700, 760), ("willow", 460, 600), ("willow", 780, 380), ("willow", 330, 420),
                    ("willow", 1010, 540 + 10), ("banyan", 120, 430), ("banyan", 960, 130)]:
        k.dat(f, x, y, fx=x > 600)
    for x, y, r in ((690, 540, 42), (420, 700 + 40, 40), (250, 400, 46), (700, 700, 40), (900, 500, 44), (440, 250, 40), (930, 760 + 40, 44), (1100, 240, 40)):
        k.bay.append(dict(k="doc", x=x, y=y, r=r))
    k.bai("hon_1", "den", "chieu_hon", 6, 300, 720, 58, 3); k.bai("hon_2", "den", "chieu_hon", 6, 860, 390, 52, 3, "ngu"); k.bai("hon_3", "den", "chieu_hon", 6, 400, 330 - 130, 48, 3)
    k.bai("ngo_1", "da", "bich_ngo", 5, 800, 800, 48, 3); k.bai("ngo_2", "da", "bich_ngo", 5, 480, 500, 46, 3)
    k.bai("vien_1", "truc", "dam_vien", 3, 1080, 360 - 10, 48, 3, "canh"); k.bai("vien_2", "truc", "dam_vien", 3, 120, 580, 44, 3, "canh"); k.bai("moc", "truc", "co_moc_yeu", 1, 720, 150, 34, 3, "canh", 40)
    k.thu("s/9", (520, 760)); k.thu("s/9", (980, 700), shy=70); k.thu("s/16", (660, 420)); k.thu("s/15", (1100, 700))
    k.tinh_nuoc(); k.tinh_duong(1.3)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([("snag_dam", 5), ("snag", 2), ("willow", 1.6), ("pine", 1.4), ("moss", 3), ("mushroom", 4), ("stump", 2), ("log", 2), ("boulder_reu", 2), ("lingzhi", 1.5), ("grave", 0.6)], 165, 36, 8, kd)
    k.rai_noi(["lily", "lily", "lotus"], 60, 24, 8)
    k.lop_nen(1.6); k.manh(["#3f4a2e", "#4d5a34"], 0.58, "n2", dam=0.6); k.manh(["#3a342c", "#463d32"], 0.64, "n3", dam=0.6); k.ve_duong(); k.ve_nuoc(10, "dam")
    import numpy as np

    for b in k.bay:  # vũng độc: đất tím sủi bọt
        cx, cy = k.px(b["x"], b["y"])
        d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / (b["r"] * 1.6) + (k.n3 - 0.5) * 0.4
        for lim, c in ((1.08, "#3a2f3c"), (0.94, "#4c2f63"), (0.66, "#66408a"), (0.36, "#8656ac")):
            m = (d < lim) & ~k.wm
            k.a[m] = k.a[m] * 0.25 + hx(c) * 0.75
        m = (np.abs(k.n3 - 0.5) < 0.012) & (d < 0.9)
        k.a[m] = hx("#b98ae0")
    k.ve_cau(); k.co(4200, 1500); k.bong_cay(["#4e4a30", "#5f5836"], 0.36); quang_den(k, 0.25); k.vien_toi(0.5)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.mo_cho(932, 150); k.cong("bc_huyet_nguyet", 932, 150, "bc_huyet_nguyet", "ra", need=dict(lenh="truc", realm=[1, 4])); k.dat("grave", 886, 130); k.dat("grave", 978, 130, fx=True)
    return k


KHU = dict(un_trai=un_trai, un_truc=un_truc, un_moc=un_moc, un_dam=un_dam, un_chieu=un_chieu)
