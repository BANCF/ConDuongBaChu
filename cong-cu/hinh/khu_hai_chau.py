"""Mô tả năm khu Hải Châu Đại Lục cho khu_moi.py (T24 đợt 3, docs/40): làng chài, quần đảo, vịnh xác thuyền, rạn đá, đảo núi lửa."""
import math

import numpy as np

from khu_hoang_sa import XICH, lo_chay
from khu_moi import Khu, hx
from khu_u_nguyen import tran, ve_tran

THU_MUC = "hai-chau"
HINH_QUAI = {"da": "m/boar", "truc": "m/jiangshi", "den": "m/octo", "chuong_vuong": "m/octo", "thuy_kinh": "m/mirror",
             "dung_nham": "m/golem", "hoa_ho": "m/fox", "huyen_vu": "b/huyen_vu"}

BIEN = dict(
    g=["#5b8650", "#6a9658", "#7aa562", "#90b771"], tuft="#47733f", hi="#b8d684", d=["#a98a62", "#bd9d72", "#cfb185"],
    s=["#5a666e", "#748088", "#919da2", "#b0babc"], w=["#66c6bc", "#43a9b4", "#2f88a6", "#24698f", "#1c4f78"], shore="#8a7c58",
    bai=["#d2b682", "#dfc692", "#c0a272"], bot="#eefaf4", dot=["#f2a8c0", "#ffd6e0"], moss="#6f8f5c", vien="#12283c",
    go=["#4c3626", "#6e5038", "#8b684a", "#a9845e"],
)
VINH = dict(
    BIEN, g=["#5f7360", "#6d8168", "#7b8e72", "#8c9c7e"], tuft="#48604c", hi="#a0b088", d=["#7f745e", "#928670", "#a69a82"],
    s=["#4a525a", "#626c74", "#7e888e", "#9aa4a8"], w=["#5fa6a4", "#40828c", "#2e6476", "#224a60", "#18364c"],
    bai=["#a89c82", "#b8ac90", "#8c826c"], bot="#d8ece8", dot=["#c8b8a0", "#8aa098"], moss="#5f7a62", vien="#0c1a28",
)
TIEU = dict(
    BIEN, g=["#4f6468", "#5d7274", "#6c8180", "#7f9390"], tuft="#3e5656", hi="#9ab4a4", d=["#5c666a", "#6e787a", "#828c8c"],
    s=["#3e4a54", "#56636c", "#737f86", "#929da1"], w=["#4aa2ae", "#2f7f98", "#226080", "#194766", "#12334e"],
    bai=["#8b9694", "#9ca6a2", "#6f7b7c"], bot="#eefaf8", moss="#4f7a6a", vien="#081624",
)
LUA = dict(
    BIEN, g=["#46424c", "#54505a", "#635e66", "#757076"], tuft="#6a7a3c", hi="#c8b84a", d=["#6a5c54", "#7c6e62", "#908274"],
    s=["#3c3a44", "#54525c", "#6e6c74", "#8c8a90"], w=["#5cb4ae", "#3d95a2", "#2b7492", "#20587a", "#183f60"],
    bai=["#7a7270", "#8c8480", "#5e5858"], bot="#e8f4ee", dot=["#e8c84a", "#c8a83a"], moss="#8a9040", vien="#120c14",
)
TIM, VANG = "san_ho_tim", "san_ho_vang"


def thuyen(k, *ds):
    """Thuyền neo trên mặt nước: chỉ để nhìn, không va chạm."""
    for f, x, y, *fx in ds:
        k.noi.append(dict(f=f, x=x, y=y, fx=bool(fx and fx[0])))


def buoc_cau(k):
    """Bóng bến và cầu trên mặt nước, vẽ sau khi có biển, trước khi lát ván."""
    for x0, y0, x1, y1, hw, _ in k.cau_:
        X0, Y0 = k.px(min(x0, x1) - (hw if x0 == x1 else 0), min(y0, y1) - (hw if y0 == y1 else 0))
        X1, Y1 = k.px(max(x0, x1) + (hw if x0 == x1 else 0), max(y0, y1) + (hw if y0 == y1 else 0))
        m = np.zeros((k.H, k.W), bool)
        m[max(0, int(Y0) + 10) : int(Y1) + 24, max(0, int(X0) + 6) : int(X1) + 12] = True
        k.a[m & k.wm] *= 0.62


def ngan_cat(k, n=160):
    """Vỏ sò, sao biển, rong khô lấm tấm trên bãi."""
    C = [hx(c) for c in ("#f6ead0", "#f0b0a0", "#e88a6a", "#5f7a4c", "#ffffff")]
    di = k_xa_bo(k)
    for _ in range(n * 60):
        if n <= 0:
            break
        x, y = k.rs.randint(8, k.W - 10), k.rs.randint(8, k.H - 8)
        if k.wm[y, x] or not (6 < di[y, x] < 60) or k.dirt[y, x]:
            continue
        c = C[k.rs.randint(len(C))]
        k.a[y, x : x + 3] = c
        k.a[y + 1, x : x + 2] = c * 0.8
        if k.rs.rand() < 0.4:
            k.a[y - 1, x + 1] = c
        n -= 1


def k_xa_bo(k):
    """Trên bờ cách mép nước bao nhiêu điểm ảnh (tính ở cỡ 1/4 cho nhanh)."""
    from PIL import Image

    from khu_moi import tn

    q = tn.edt(~k.wm[::4, ::4], 60) * 4
    return np.array(Image.fromarray(q.astype("float32")).resize((k.W, k.H), Image.BILINEAR))


def ven_ho(k, n, cach=40, loai=("reed", "reed", "scholar_bien", "san_ho", TIM, VANG), xa=(10, 26)):
    """Rải san hô, lau, đá rỗng sát mép nước, chừa bến, cổng và đường."""
    k._chuan_bi()
    for _ in range(n * 200):
        if n <= 0:
            break
        x, y = k.rs.uniform(56, k.w - 56), k.rs.uniform(66, k.h - 56)
        d = k._bd[k._o(x, y)]
        if not (xa[0] <= d <= xa[1]):
            continue
        f = loai[k.rs.randint(len(loai))]
        if k.trong(x, y, 2, cach, 10, 0):
            k.dat(f, x, y, fx=k.rs.rand() < 0.5)
            n -= 1


def hc_thon():
    k = Khu("hc_thon", "Vọng Triều Ngư Thôn", "dao", 1360, 1060, 3101, BIEN, "Khu 1 Hải Châu: Vọng Triều Ngư Thôn, làng chài hoa đào sát biển, ba bến thuyền, chợ cá.",
            vien=["peach", "dua", "pine", "peach", "boulder"], deco=["orchid", "daisy", "iris", "berry", "daisy"])
    k.safe, k.spawn = (640, 530, 430), (640, 600)
    k.cong("dong", 1275, 500, "hc_van", "tay")
    # biển ôm mặt nam và mặt tây
    k.nuoc(("bien", "n", 236), ("bien", "t", 96), ("e", 90, 800, 190, 190), ("e", 1330, 900, 200, 150), lac=54)
    k.nuoc(("e", 968, 268, 74, 40), lac=30)
    for x, y1 in ((400, 930), (640, 965), (880, 930)):
        k.cau(x, 790, x, y1, 56, "ben")
    k.cau(560, 940, 640, 940, 44, "ben"); k.cau(880, 905, 980, 905, 44, "ben"); k.cau(300, 905, 400, 905, 44, "ben")
    # trục chính, đường ven biển, ngõ
    truc = [(860, 520), (1010, 505), (1180, 500), (1360, 500)]
    k.duong(truc, 62)
    k.duong([(270, 752), (420, 742), (640, 752), (860, 744), (1040, 736)], 58)
    k.duong([(640, 640), (640, 752), (640, 800)], 58); k.duong([(400, 742), (400, 800)], 50); k.duong([(880, 744), (880, 800)], 50)
    k.duong([(420, 530), (560, 545)], 50); k.duong([(640, 470), (640, 330), (640, 250)], 50)
    k.duong([(420, 530), (300, 560), (250, 660), (270, 752)], 44); k.duong([(420, 530), (380, 400), (420, 280), (640, 262), (860, 290), (900, 400), (860, 520)], 44)
    k.duong([(1010, 505), (1040, 620), (1040, 736)], 44); k.duong([(420, 280), (330, 200)], 38); k.duong([(860, 290), (900, 190), (1010, 170)], 38); k.duong([(300, 560), (220, 500)], 36)
    k.san(640, 555, 146, 92); k.san(640, 240, 92, 42)
    tran(k, 1090, 610)
    # hải đăng, miếu, nhà lớn
    k.dat("thall", 640, 206); k.dat("ttemple", 960, 190); k.dat("tlibrary", 454, 236); k.dat("tsmith", 316, 640); k.dat("tdabao", 818, 452); k.dat("tinn", 520, 408); k.dat("tteahouse", 1006, 424)
    k.dat("ttavern", 760, 664); k.dat("tpavilion", 716, 436); k.dat("tcommand", 1120, 300); k.dat("ttower", 210, 246); k.dat("tstage", 470, 640); k.dat("tbarn", 1130, 690)
    for f, x, y in [("thome", 330, 330), ("thome_do", 268, 420), ("thut", 226, 560), ("thome_nau", 336, 470), ("thome", 540, 180), ("thome_do", 740, 180), ("thome_nau", 830, 220), ("thome_xam", 900, 454), ("thut_nau", 380, 160),
                    ("thome", 770, 320), ("thome_nau", 520, 306), ("thome_do", 1050, 330), ("thut", 1100, 420), ("thome_xam", 960, 606), ("thome_nau", 900, 660), ("thut_nau", 560, 694), ("thut", 240, 336), ("thome", 1080, 176), ("thut_nau", 1150, 370)]:
        k.dat(f, x, y, fx=x > 640)
    # chợ cá dọc bãi: sạp, sào phơi lưới, sọt
    for f, x, y in [("tfish", 500, 718), ("tfish", 700, 716), ("tfish", 940, 700), ("tfood", 580, 636), ("tcloth", 706, 610), ("tawning", 812, 706), ("tawning", 344, 716)]:
        k.dat(f, x, y)
    for i, (x, y) in enumerate(((330, 792), (470, 790), (540, 800), (716, 796), (800, 792), (960, 780), (1030, 792), (1110, 776))):
        k.dat("luoi", x, y, fx=i % 2 == 1)
    for f, x, y in [("vwell", 750, 560), ("vboard", 560, 480), ("vwheel", 876, 300 - 62), ("vbasket", 476, 716), ("vbasket", 526, 724), ("vbasket", 676, 720), ("vbasket", 730, 722), ("vbarrel", 914, 706), ("vbarrel", 966, 704), ("vwine", 720, 670), ("vwine", 804, 672),
                    ("vtable", 1040, 446), ("vbench", 1058, 452), ("vtable", 966, 446), ("vtable", 736, 690), ("vbench", 700, 690), ("vrack", 276, 664), ("vbarrel", 356, 668), ("log", 1086, 720), ("log", 1106, 734), ("log", 1064, 706), ("vcart", 1160, 540), ("vcart", 368, 690),
                    ("vchest", 864, 462), ("vchest", 776, 466), ("vbanner", 588, 262), ("vbanner", 692, 262), ("statue", 580, 236), ("statue", 700, 236), ("tripod", 916, 220), ("tripod", 1004, 214), ("vdrum", 1078, 316), ("vbanner", 1164, 310), ("vdummy", 1090, 346), ("vdummy", 1140, 352),
                    ("vmill", 270, 700), ("shrine", 1140, 650), ("stele", 566, 274), ("vsign", 1196, 462), ("vsign", 836, 780), ("vsign", 684, 784), ("vbasket", 436, 784), ("vbarrel", 600, 786), ("vbarrel", 920, 786), ("vtable", 420, 660), ("vbench", 520, 668)]:
        k.dat(f, x, y, fx=x > 640)
    for i, (x, y) in enumerate([(516, 500), (764, 500), (516, 612), (764, 606), (600, 330), (680, 330), (470, 560), (590, 700), (690, 690), (350, 722), (452, 768), (930, 766), (1006, 560), (1080, 470), (1170, 470), (1220, 540), (330, 600), (400, 330), (890, 262), (450, 470)]):
        k.dat("lamp" if i % 2 else "vlantern", x, y, fx=i % 3 == 0, light=i % 2 == 0)
    # đào quanh làng, dừa trên bãi
    for x, y in ((540, 340), (740, 380), (460, 360), (420, 440), (590, 440), (700, 440), (860, 380), (960, 340), (310, 260), (430, 180), (680, 140), (830, 150), (1080, 262), (1040, 560), (930, 560), (840, 600), (250, 480), (390, 600), (440, 590), (1140, 236)):
        k.dat("peach", x, y, fx=x % 40 == 0)
    for x, y in ((290, 770), (450, 806), (590, 806), (742, 780), (830, 800), (930, 806), (1000, 776), (1090, 800), (1150, 760), (216, 640), (1190, 740)):
        k.dat("dua", x, y, fx=x > 700)
    thuyen(k, ("thuyen_buom", 500, 960), ("thuyen", 340, 960), ("thuyen", 350, 870, 1), ("thuyen_mui", 720, 930, 1), ("thuyen_mui", 560, 890), ("thuyen", 740, 990), ("thuyen_buom", 1010, 985, 1), ("thuyen", 950, 948), ("thuyen", 820, 900, 1), ("thuyen_mui", 1090, 940),
           ("thuyen_buom", 190, 930), ("thuyen", 70, 700, 1), ("thuyen_mui", 60, 520), ("thuyen_buom", 1220, 1000), ("thuyen", 230, 1010), ("thuyen_buom", 660, 1040, 1), ("thuyen", 60, 330))
    k.nguoi("hailaotu", "Hải Lão Tứ", "Ngư ông già nhất thôn", 598, 520)
    k.nguoi("trieutamnuong", "Triệu Tam Nương", "Chủ tửu quán", 770, 712)
    k.nguoi("lotruongphuc", "Lỗ Trường Phúc", "Thợ đóng thuyền, kiêm thợ rèn", 330, 688)
    k.nguoi("tieungu", "Tiểu Ngư", "Con của Tam Nương", 664, 826)
    k.nguoi("machaisinh", "Mặc Hải Sinh", "Thư sinh dạt vào bờ, giữ Tàng Kinh Các", 454, 286)
    k.nguoi("thienkimnhi", "Thiên Kim Nhi", "Chưởng quầy Đa Bảo Các ở Hải Châu", 818, 500)
    k.nguoi("havancuu", "Hà Vân Cửu", "Thầy thuốc", 938, 640)
    D = k.dan
    D("n/15", (500, 740), (420, 748)); D("n/2", (700, 738)); D("n/3", (940, 724), (1010, 736)); D("n/10", (580, 660)); D("n/7", (706, 636)); D("n/11", (812, 730))
    D("n/15", (400, 830), (400, 900)); D("n/13", (640, 860), (640, 930)); D("n/3", (880, 830), (880, 896)); D("n/7", (590, 940)); D("n/15", (960, 905)); D("n/1", (330, 905)); D("n/11", (930, 905), (900, 890))
    D("n/8", (620, 590), (690, 566), (660, 530), cho=(0.2, 0.6), kind="tre"); D("n/9", (700, 590), (600, 600), (640, 560), cho=(0.2, 0.6), kind="tre"); D("n/8", (520, 770), (600, 774), (560, 762), cho=(0.2, 0.8), kind="tre")
    D("n/12", (420, 530), (540, 540)); D("n/6", (640, 320), (640, 440)); D("n/2", (400, 420), (420, 300)); D("n/4", (880, 310), (900, 400)); D("n/13", (1160, 480), (1160, 524)); D("n/13", (1220, 526), (1220, 478)); D("n/7", (1000, 510), (1100, 500), (900, 516))
    D("n/10", (300, 560), (256, 650)); D("n/3", (1040, 620), (1040, 720)); D("n/12", (640, 270), (560, 270)); D("n/0", (610, 430)); D("n/15", (300, 760), (380, 748)); D("n/2", (470, 690)); D("n/11", (960, 470)); D("n/7", (1108, 760), (1080, 756)); D("n/3", (400, 300), (430, 270)); D("n/4", (960, 220)); D("n/13", (1110, 340)); D("n/6", (820, 750), (720, 756))
    k.thu("s/10", (300, 510), (330, 520)); k.thu("s/12", (546, 460)); k.thu("s/0", (850, 690), (870, 704)); k.thu("s/3", (450, 700), (430, 704)); k.thu("s/11", (780, 260), (800, 280)); k.thu("s/17", (1130, 650), (1160, 640)); k.thu("s/2", (1200, 640), (1190, 680)); k.thu("s/14", (180, 170), shy=110); k.thu("s/12", (900, 760), (930, 750))
    for q in [("tu", "Hải Thần Từ", "chua", 960, 190), ("dinh", "Đình làng", "dinh", 640, 206), ("lo_ren", "Lò rèn", "ren", 316, 640), ("tang_kinh", "Tàng Kinh Các", "sach", 454, 236), ("da_bao", "Đa Bảo Các", "bao", 818, 452), ("nha_tro", "Nhà trọ", "tro", 520, 408),
              ("quan_tra", "Quán trà", "tra", 1006, 424), ("tuu_quan", "Tam Nương tửu quán", "tuu", 760, 664), ("cho_ca", "Chợ cá", "cho", 600, 716), ("san_khau", "Sân khấu", "hat", 470, 640), ("xuong", "Xưởng thuyền", "xuong", 1130, 690), ("hai_dang", "Vọng Triều Đăng", "thap", 210, 246), ("ben", "Bến lớn", "ben", 640, 850)]:
        k.noi_chon(*q)
    k.spots.append(dict(id="linh_tuyen", x=710, y=474, r=48))
    k.bai("tru_1", "da", None, 3, 1176, 160, 44, 1, "dao", scale=1.2); k.bai("tru_2", "da", None, 3, 1230, 720, 44, 1, "ngu")
    k.tinh_nuoc(); k.tinh_duong()
    trong_ = lambda x, y: 220 < x < 1160 and 130 < y < 760
    bien_ = lambda x, y: y > 740 or x < 190
    ven_ho(k, 26, 44)
    k.rai([("dua", 2.4), ("vbasket", 1.4), ("vbarrel", 1.2), ("boulder", 1), ("scholar_bien", 1.4), ("san_ho", 0.8)], 26, 44, 12, bien_)
    k.rai([("peach", 3), ("pine", 1.6), ("willow", 1), ("boulder", 1.4), ("scholar", 0.8), ("berry", 1), ("tea", 1), ("banana", 1)], 60, 44, 12, lambda x, y: not trong_(x, y) and not bien_(x, y))
    k.rai([("peach", 2.4), ("berry", 1.2), ("tea", 1.2), ("vbasket", 1), ("vbarrel", 0.8), ("banana", 1), ("vwine", 0.6), ("willow", 0.6), ("orchid", 1), ("sunflower", 0.8)], 70, 44, 11, trong_)
    k.them_loi([(1130, 500), (1196, 420), (1230, 334), (1360, 330)], 46)  # đường đông bắc lên Trấn Hải Thành (T35)
    k.them_loi([(1230, 334), (1216, 240), (1176, 160)], 44)  # lối lên bãi Dã Trư góc bắc
    k.lop_nen(1.4, 0.10); k.manh(["#86ae66", "#7ca35e"], 0.62, "n2", dam=0.6)
    k.ve_duong(); k.ve_nuoc(74, "bien"); buoc_cau(k); k.ve_cau(); ve_tran(k); ngan_cat(k)
    k.co(3600, 2600, k_xa_bo(k) > 96); k.bong_cay(["#f4b4c8", "#ffd6e0", "#e890ac"], 0.26); k.vien_toi(0.24)
    # cổng lên Vấn Kiếp Đài (T03): thêm sau cùng để không xê dịch vật đã rải
    k.cong("kiep", 354, 210, "vk_dao", "ra", need=dict(kiep=True)); k.dat("cong_kiep", 354, 194, r=0)
    k.mo_cho(1275, 330); k.cong("dongbac", 1275, 330, "hc_thanh", "tay"); k.dat("vsign", 1234, 290); k.dat("lamp", 1282, 378, light=True)
    return k


def hc_van():
    k = Khu("hc_van", "Thương Lãng Vân Đảo", "dao", 1360, 1060, 3202, BIEN, "Khu 2 Hải Châu: Thương Lãng Vân Đảo, bảy hòn đảo nối nhau bằng cầu ván.",
            vien=["dua", "peach", "scholar_bien", "pine"], deco=["orchid", "daisy", "gravel", "iris"])
    k.spawn = (150, 530)
    k.cong("tay", 85, 530, "hc_thon", "dong"); k.cong("dong", 1275, 540, "hc_loan", "tay")
    dao = [(130, 540, 210, 190), (470, 262, 206, 138), (660, 600, 206, 152), (460, 895, 212, 118), (966, 276, 206, 140), (1230, 545, 200, 160), (986, 846, 218, 138)]
    k.nuoc(("tru", *[("e", *q) for q in dao]), lac=52)
    k.kho(("hcn", 0, 500, 200, 566), ("hcn", 1160, 506, 1360, 574))
    k.cau(310, 560, 492, 560, 54); k.cau(836, 560, 1066, 560, 54)
    k.cau(556, 372, 556, 486, 50); k.cau(570, 720, 570, 812, 50); k.cau(646, 268, 792, 268, 50); k.cau(1128, 372, 1128, 434, 50); k.cau(1112, 670, 1112, 744, 50); k.cau(646, 880, 800, 880, 50)
    k.cau(190, 700, 190, 860, 50); k.cau(190, 890, 280, 890, 50)
    k.kho(("e", 190, 884, 46, 34))
    k.duong([(0, 530), (150, 535), (320, 560)], 54); k.duong([(480, 560), (660, 575), (850, 560)], 54); k.duong([(1050, 560), (1200, 545), (1360, 540)], 54)
    k.duong([(556, 380), (520, 290), (460, 262), (650, 268)], 42); k.duong([(790, 268), (960, 270), (1090, 300), (1128, 380)], 42); k.duong([(1128, 430), (1170, 540)], 42); k.duong([(1170, 545), (1112, 640), (1112, 680)], 42)
    k.duong([(1112, 740), (1000, 840), (790, 880)], 42); k.duong([(660, 880), (480, 890), (290, 890)], 42); k.duong([(570, 730), (600, 620)], 42); k.duong([(570, 800), (560, 880)], 42); k.duong([(556, 480), (600, 560)], 42); k.duong([(190, 560), (190, 710)], 40)
    for f, x, y in [("thut", 240, 450), ("luoi", 180, 440), ("vbasket", 214, 470), ("vcamp", 290, 480), ("vsign", 200, 494), ("vsign", 1190, 500), ("tpavilion", 660, 516), ("statue", 610, 524), ("statue", 712, 524), ("stele", 760, 640), ("ttemple", 966, 206), ("tripod", 916, 230), ("tripod", 1016, 230),
                    ("tlookout", 380, 210), ("vtent", 420, 954), ("vcamp", 470, 954), ("vbarrel", 388, 956), ("vchest", 500, 940), ("luoi", 350, 852), ("luoi", 560, 950), ("thut_nau", 1080, 900), ("vbasket", 1112, 912), ("luoi", 1020, 920), ("vbarrel", 1046, 906), ("xac_thuyen", 900, 906),
                    ("altar", 1240, 640), ("shrine", 480, 190), ("log", 600, 680), ("log", 720, 690), ("log", 540, 210), ("log", 1040, 340), ("log", 860, 800), ("log", 400, 830), ("vtent", 1180, 470), ("vcart", 1226, 486), ("vbarrel", 1150, 482), ("vsign", 520, 600)]:
        k.dat(f, x, y, fx=x > 660, light=f == "vcamp")
    for x, y in ((300, 524), (300, 596), (506, 524), (506, 598), (822, 524), (822, 598), (1052, 524), (1052, 598)):
        k.dat("lamp", x, y, light=y < 560)
    thuyen(k, ("thuyen_buom", 380, 700), ("thuyen", 300, 660, 1), ("thuyen_mui", 800, 420), ("thuyen_buom", 900, 700, 1), ("thuyen", 700, 420, 1), ("thuyen_buom", 230, 180), ("thuyen", 260, 260, 1), ("thuyen_mui", 740, 790), ("thuyen_buom", 1250, 260, 1), ("thuyen", 1270, 330),
           ("thuyen_buom", 1280, 860), ("thuyen", 1240, 930, 1), ("thuyen", 60, 900), ("thuyen_buom", 100, 990, 1), ("thuyen_mui", 740, 1020), ("thuyen", 950, 460), ("thuyen_buom", 720, 120), ("thuyen", 380, 420))
    k.bai("tru_1", "da", None, 7, 420, 284, 46, 1, "dao"); k.bai("tru_2", "da", None, 6, 566, 236, 40, 1, "ngu"); k.bai("tru_3", "da", None, 7, 730, 596, 46, 1, "dao"); k.bai("tru_4", "da", None, 6, 590, 650, 38, 2, "ngu"); k.bai("tru_5", "da", None, 6, 400, 900, 44, 2, "dao")
    k.bai("chuong_1", "den", None, 5, 880, 310, 44, 2, "dao"); k.bai("chuong_2", "den", None, 6, 1050, 250, 44, 2, "ngu"); k.bai("chuong_3", "den", None, 6, 1050, 830, 44, 2, "dao"); k.bai("chuong_4", "den", None, 5, 540, 906, 40, 2, "dao"); k.bai("chuong_5", "den", None, 5, 280, 630, 36, 1, "dao")
    k.bai("tru_6", "da", None, 5, 1128, 656, 32, 2, "ngu"); k.bai("vuong", "den", "chuong_vuong", 1, 900, 850, 34, 2, "canh", 40)
    k.thu("s/14", (510, 160), shy=110); k.thu("s/0", (660, 670), (690, 660)); k.thu("s/12", (260, 500)); k.thu("s/2", (980, 330), (1010, 340)); k.thu("s/14", (1120, 800), shy=110)
    k.dan("n/15", (190, 740), (190, 820)); k.dan("n/3", (350, 560), (440, 560)); k.dan("n/13", (220, 516), (220, 560)); k.dan("n/7", (900, 560), (1000, 560)); k.dan("n/11", (1200, 516))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    ven_ho(k, 52, 40)
    k.rai([("dua", 3), ("peach", 2.4), ("banana", 1.2), ("boulder", 2), ("scholar_bien", 2), ("berry", 1.2), ("tea", 1), ("pine", 1), ("log", 0.6)], 150, 38, 9, nuoc=18)
    k.lop_nen(1.4, 0.10); k.manh(["#86ae66", "#7ca35e"], 0.62, "n2", dam=0.6); k.ve_duong(); k.ve_nuoc(50, "bien"); buoc_cau(k); k.ve_cau(); ngan_cat(k, 260)
    k.co(2600, 2000, k_xa_bo(k) > 66); k.bong_cay(["#f4b4c8", "#ffd6e0"], 0.24); k.vien_toi(0.24)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.doi_bai("tru_6", 966, 330)
    k.mo_cho(1238, 634); k.mo_cho(1180, 625, 30); k.mo_cho(1300, 636, 30); k.cong("bc_than_lau", 1238, 634, "bc_than_lau", "ra", need=dict(lenh="dao", realm=[1, 3])); k.dat("trai_ngoc", 1192, 614); k.dat("trai_ngoc", 1284, 614, fx=True)
    return k


def hc_loan():
    k = Khu("hc_loan", "Trầm Chu Loan", "dao", 1360, 900, 3303, VINH, "Khu 3 Hải Châu: Trầm Chu Loan, vịnh xác thuyền lúc chạng vạng, bãi triều níu chân, bến đò ra đảo núi lửa.",
            amb=0xB4BED0, vien=["snag", "boulder", "scholar_bien", "pine"], deco=["gravel", "bones", "gravel", "reed"])
    k.spawn = (150, 420)
    k.cong("tay", 85, 420, "hc_van", "dong"); k.cong("dong", 1275, 420, "hc_tieu", "nam"); k.cong("nam", 700, 815, "hc_dao", "bac")
    # biển ăn sâu từ phía nam, bến đò chạy giữa vịnh
    k.nuoc(("bien", "n", 176), ("e", 430, 790, 210, 170), ("e", 960, 800, 230, 170), lac=64)
    k.nuoc(("e", 330, 210, 74, 40), ("e", 1010, 190, 84, 42), lac=44)
    k.cau(700, 610, 700, 900, 74, "ben")
    k.kho(("hcn", 0, 380, 200, 460), ("hcn", 1160, 380, 1360, 460))
    chinh = [(0, 420), (220, 420), (460, 440), (700, 415), (940, 440), (1140, 420), (1360, 420)]
    k.duong(chinh, 60); k.duong([(700, 415), (690, 520), (700, 640)], 56); k.duong([(460, 440), (430, 310), (520, 200), (700, 170), (880, 210), (940, 320), (940, 440)], 42); k.duong([(220, 420), (200, 560), (240, 660)], 40); k.duong([(1140, 420), (1160, 560), (1200, 640)], 40)
    tran(k, 200, 300)
    for i, (f, x, y) in enumerate([("xac_thuyen", 330, 570), ("xac_thuyen_hai", 560, 590), ("xac_thuyen", 860, 580), ("xac_thuyen_hai", 1060, 560), ("xac_thuyen_hai", 600, 290), ("xac_thuyen", 830, 330), ("xac_thuyen", 1150, 250), ("xac_thuyen_hai", 160, 690), ("xac_thuyen", 1230, 690)]):
        k.dat(f, x, y, fx=i % 3 == 1)
    for f, x, y in [("ttemple", 700, 122), ("statue", 640, 146), ("statue", 762, 146), ("grave", 560, 130), ("grave", 590, 142), ("grave", 540, 152), ("grave", 820, 130), ("grave", 850, 142), ("grave", 872, 128), ("stele", 640, 204), ("altar", 1200, 160), ("shrine", 150, 170),
                    ("tlookout", 1100, 336), ("thut_xam", 250, 340), ("vcamp", 300, 352), ("vtent", 1200, 330), ("vcamp", 1230, 356), ("vsign", 150, 376), ("vsign", 1220, 470), ("vsign", 764, 600), ("luoi", 620, 606), ("luoi", 446, 520), ("luoi", 980, 510), ("vbarrel", 400, 590), ("vbarrel", 418, 598),
                    ("vchest", 520, 610), ("vchest", 900, 596), ("skull", 380, 500), ("bones", 640, 480), ("bones", 1000, 610), ("skull", 1120, 610), ("skull", 700, 260), ("bones", 480, 350), ("log", 770, 520), ("log", 500, 500), ("log", 260, 480), ("log", 1040, 480), ("vbasket", 800, 610), ("snag", 340, 300), ("snag", 760, 220), ("snag", 1060, 270), ("column", 930, 140), ("ruins", 420, 130), ("ruins", 1080, 120)]:
        k.dat(f, x, y, fx=x > 700, light=f == "vcamp")
    for i, (x, y) in enumerate(((390, 384), (580, 392), (820, 392), (1050, 392), (390, 466), (580, 474), (820, 474), (1050, 470), (646, 620), (756, 640), (640, 230), (764, 226), (1180, 386), (170, 466))):
        k.dat("lamp", x, y, light=i % 2 == 0)
    for x, y, r in ((780, 535, 40), (290, 500, 38), (470, 540, 40), (930, 516, 40), (1120, 500, 38), (560, 246, 34), (870, 270, 36), (240, 600, 38), (1210, 580, 36)):
        k.bay.append(dict(k="lun", x=x, y=y, r=r))
    thuyen(k, ("thuyen", 640, 740, 1), ("thuyen_mui", 772, 760), ("thuyen_buom", 620, 860), ("xac_thuyen", 430, 760), ("xac_thuyen_hai", 960, 780), ("xac_thuyen", 250, 850, 1), ("xac_thuyen_hai", 1150, 860), ("thuyen", 1090, 740, 1), ("thuyen_buom", 860, 880, 1))
    k.bai("thi_1", "truc", None, 6, 390, 370, 40, 3, "dao"); k.bai("thi_2", "truc", None, 6, 760, 460, 40, 3, "ngu"); k.bai("thi_3", "truc", None, 6, 1020, 380, 40, 3, "dao"); k.bai("thi_4", "truc", None, 6, 560, 510, 40, 3, "dao"); k.bai("thi_5", "truc", None, 6, 730, 270, 40, 3, "ngu")
    k.bai("chuong_1", "den", None, 5, 260, 540, 34, 3, "dao"); k.bai("chuong_2", "den", None, 5, 1130, 650, 40, 3, "dao"); k.bai("chuong_3", "den", None, 5, 860, 506, 34, 3, "dao")
    k.bai("kinh_1", "den", "thuy_kinh", 5, 460, 220, 40, 3, "canh"); k.bai("kinh_2", "den", "thuy_kinh", 5, 940, 260, 38, 3, "canh"); k.bai("kinh_3", "den", "thuy_kinh", 4, 1160, 190, 38, 3, "canh"); k.bai("kinh_4", "den", "thuy_kinh", 4, 220, 172, 34, 3, "canh")
    k.thu("s/14", (620, 170), shy=110); k.thu("s/14", (1000, 340), shy=110); k.dan("n/15", (700, 700), (700, 780)); k.dan("n/13", (180, 400), (180, 446)); k.dan("n/7", (276, 366), (290, 380))
    k.tinh_nuoc(); k.tinh_duong(0.8)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    ven_ho(k, 36, 42, ("reed", "scholar_bien", "san_ho", TIM, "bones"))
    k.rai([("boulder", 2.4), ("scholar_bien", 2), ("snag", 2), ("log", 1.6), ("vbarrel", 1), ("skull", 1), ("bones", 1.2), ("thorn", 1.6), ("grave", 0.6), ("luoi", 0.8), ("pine", 1.4), ("cairn", 1), ("vwine", 0.6)], 130, 38, 8, kd, nuoc=18)
    k.lop_nen(1.5, 0.12); k.manh(["#8a8068", "#978c74"], 0.60, "n2", dam=0.55); k.ve_duong(); k.ve_nuoc(84, "bien"); bai_lay(k); buoc_cau(k); k.ve_cau(); ve_tran(k); ngan_cat(k, 200)
    k.co(1800, 1600, k_xa_bo(k) > 100); k.bong_cay(None, 0.26)
    for p in k.props:
        if p["f"] in ("lamp", "vcamp"):
            k.quang(p["x"], p["y"] - 4, 56 if p["f"] == "lamp" else 74, "#ffb45e", 0.10)
    k.vien_toi(0.4)
    return k


def bai_lay(k):
    """Bãi triều lầy: cát ướt sẫm, vòng sụt, vài vũng nước đọng."""
    for b in k.bay:
        if b["k"] != "lun":
            continue
        cx, cy = k.px(b["x"], b["y"])
        d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72) / (b["r"] * 1.6)
        th = np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
        m = (d + (k.n3 - 0.5) * 0.22 < 1.02) & ~k.wm
        k.a[m] = k.a[m] * 0.45 + hx("#5c5648") * 0.45
        q = (d * 3.0 + th / (2 * math.pi)) % 1.0
        k.a[m & (q < 0.16)] *= 0.82
        w = m & (k.n3 > 0.60)
        k.a[w] = hx(k.mau["w"][1]) * 0.8
        k.a[w & ~np.roll(w, 2, 0)] = hx(k.mau["w"][0])


def hc_tieu():
    k = Khu("hc_tieu", "Huyền Vũ Tiều", "dao", 1100, 900, 3404, TIEU, "Khu 4 Hải Châu: Huyền Vũ Tiều, rạn đá hình mai rùa giữa biển, sóng đánh bốn bề.",
            vien=["boulder_den", "scholar_bien", "spike_den"], deco=["gravel", "bones", "gravel"])
    k.spawn = (550, 778)
    k.cong("nam", 550, 825, "hc_loan", "dong")
    k.nuoc(("tru", ("e", 550, 412, 292, 262), ("e", 550, 940, 300, 176), ("e", 350, 1000, 240, 150), ("e", 780, 1010, 260, 160)), lac=40)
    k.kho(("e", 550, 412, 284, 254), ("hcn", 470, 770, 630, 1000))
    k.cau(550, 636, 550, 784, 76)
    k.san(550, 415, 246, 214); k.duong([(550, 600), (550, 660)], 74, "da"); k.duong([(550, 770), (550, 1000)], 70, "da")
    k.spots += [dict(id="vong_tram", x=550, y=415, r=235)]
    k.bai("vu", "boss", "huyen_vu", 1, 550, 295, 50, 4, "canh", 300)
    for i, (x, y) in enumerate(((330, 296), (770, 296), (316, 500), (784, 500), (400, 620), (700, 620))):
        k.dat("scholar_bien" if i % 2 else "boulder_den", x, y, 12, fx=x > 550)
    for f, x, y in [("spike_den", 300, 380), ("spike_den", 800, 380), ("spike_den", 304, 432), ("spike_den", 798, 440), ("statue", 494, 658), ("statue", 606, 658), ("tripod", 480, 184), ("tripod", 620, 184), ("stele", 550, 178), ("san_ho", 420, 196), (TIM, 680, 194), (VANG, 356, 238), ("san_ho", 742, 236),
                    (TIM, 330, 560), (VANG, 768, 560), ("san_ho", 446, 640), (TIM, 654, 642), ("lamp", 490, 790), ("lamp", 610, 790), ("vsign", 470, 836), ("vbanner", 476, 802), ("vbanner", 624, 802), ("boulder_den", 400, 836), ("spike_den", 440, 844), ("scholar_bien", 700, 838), ("boulder_den", 660, 846),
                    ("san_ho", 380, 852), (VANG, 736, 850), ("luoi", 420, 812), ("vbarrel", 690, 812), ("xac_thuyen", 330, 848), ("vtent", 740, 822)]:
        k.dat(f, x, y, fx=x > 550, light=f == "lamp")
    thuyen(k, ("xac_thuyen_hai", 150, 640), ("xac_thuyen", 960, 700, 1), ("thuyen", 640, 740), ("xac_thuyen", 180, 240, 1), ("xac_thuyen_hai", 940, 260), ("thuyen_buom", 900, 520, 1))
    k.thu("s/14", (430, 850), shy=110); k.dan("n/13", (520, 836), (590, 836)); k.dan("n/15", (640, 826))
    k.tinh_nuoc(); k.tinh_duong(0.3)
    k.rai([("boulder_den", 2), ("spike_den", 1.6), ("scholar_bien", 2), ("san_ho", 1), (TIM, 1), (VANG, 1)], 60, 34, 8, lambda x, y: math.hypot((x - 550) / 246, (y - 415) / 214) > 1.0, nuoc=12)
    k.lop_nen(1.5, 0.12); k.manh(["#46605e", "#3e5654"], 0.58, "n2", dam=0.6); k.ve_duong()
    mai_rua(k, 550, 415)
    k.ve_nuoc(26, "bien"); song_vo(k); buoc_cau(k); k.ve_cau(); k.co(400, 600, k.yy > k.px(0, 740)[1]); k.vien_toi(0.4)
    return k


def mai_rua(k, x, y):
    """Mai rùa khắc trên sân: ô lục giác, vành ngoài, rắn quấn."""
    cx, cy = k.px(x, y)
    X, Y = k.xx - cx, (k.yy - cy) / 0.88
    d, th = np.hypot(X, Y), np.arctan2(Y, X)
    S = [hx(c) for c in k.mau["s"]]
    sang = hx("#7ad0ff")
    # lưới lục giác cạnh R
    R = 62.0
    q = (math.sqrt(3) / 3 * X - Y / 3) / R
    r = (2 / 3 * Y) / R
    u, v, w = np.round(q), np.round(r), np.round(-q - r)
    du, dv, dw = np.abs(u - q), np.abs(v - r), np.abs(w + q + r)
    a = (du > dv) & (du > dw)
    b = ~a & (dv > dw)
    u = np.where(a, -v - w, u)
    v = np.where(b, -u - w, v)
    fq, fr = q - u, r - v
    fs = -fq - fr
    bien = np.maximum(np.maximum(np.abs(fq - fr), np.abs(fr - fs)), np.abs(fs - fq))  # 1 là mép ô
    trong_ = d < 336
    k.a[trong_] = (k.a * (1.10 - 0.16 * bien)[..., None])[trong_]
    k.a[trong_ & (bien > 0.86)] = (k.a * 0.55)[trong_ & (bien > 0.86)]
    k.a[trong_ & (bien > 0.93)] = S[0] * 0.55 + sang * 0.16
    chu = trong_ & (np.abs(bien - 0.5) < 0.035) & (((u + v * 2) % 3) == 0)
    k.a[chu] = S[0] * 0.5 + sang * 0.34
    ln = (np.abs(d - 340) < 3) | (np.abs(d - 366) < 3)
    k.a[ln] = S[0] * 0.5 + sang * 0.26
    vach = (d > 343) & (d < 363) & (np.abs(((th * 16 / math.pi) % 2) - 1) < 0.12)
    k.a[vach] = S[0] * 0.5 + sang * 0.2


def song_vo(k):
    """Bọt sóng tung sát mép rạn."""
    from khu_moi import tn

    near = tn.edt(k.wm, 40)
    for lim, w, a in ((16, 2.2, 0.7), (27, 1.6, 0.42)):
        m = k.wm & (np.abs(near - lim - (k.n3 - 0.5) * 14 - (k.n2 - 0.5) * 10) < w) & (k.n2 > 0.32)
        k.a[m] = k.a[m] * (1 - a) + hx(k.mau["bot"]) * a


def hc_dao():
    k = Khu("hc_dao", "Lưu Huỳnh Tiêu Đảo", "dao", 1200, 960, 3505, LUA, "Khu phụ Hải Châu: Lưu Huỳnh Tiêu Đảo, đảo núi lửa cát đen, miệng dung nham, khe lưu huỳnh vàng.",
            side=True, vien=["boulder_den", "spike_den", "lava", "scholar_bien"], deco=["gravel", "bones", "gravel"])
    k.spawn = (600, 176)
    k.cong("bac", 600, 95, "hc_loan", "nam")
    dao = ("e", 600, 540, 500, 356)
    k.nuoc(("tru", dao), lac=80)
    ho = [("e", 610, 520, 132, 84), ("l", [(700, 560), (820, 620), (900, 720), (976, 770)], 22), ("l", [(520, 560), (420, 640), (330, 700)], 18), ("e", 300, 712, 52, 34)]
    k.nuoc(*ho, lac=30)
    k.kho(("hcn", 560, 130, 640, 300))
    k.cau(600, 0, 600, 236, 72, "ben"); k.cau(780, 560, 780, 660, 50)
    vong = [(600, 240), (600, 330), (420, 390), (320, 520), (240, 600), (200, 700)]
    k.duong(vong, 48); k.duong([(600, 330), (790, 380), (860, 480), (980, 560), (1010, 660)], 48); k.duong([(780, 390), (780, 560), (780, 650), (700, 760), (520, 780), (420, 760)], 44); k.duong([(320, 520), (420, 540)], 36); k.duong([(520, 780), (480, 700)], 36)
    for x, y, r in ((470, 470, 34), (690, 414, 32), (860, 560, 34), (640, 680, 36), (260, 450, 32), (560, 840, 32), (940, 460, 30), (400, 330, 30)):
        k.bay.append(dict(k="lua", x=x, y=y, r=r))
    for f, x, y in [("altar", 990, 720), ("tripod", 950, 716), ("tripod", 1034, 700), ("xac_thuyen_hai", 760, 830), ("vtent", 520, 270), ("vcamp", 480, 290), ("vchest", 548, 290), ("vbarrel", 500, 262), ("vsign", 660, 260), ("skull", 836, 440), ("bones", 520, 420), ("bones", 880, 420), ("skull", 360, 600),
                    ("bones", 640, 800), ("boulder_den", 520, 400), ("boulder_den", 700, 370), ("spike_den", 560, 620), ("spike_den", 660, 624), ("spike_den", 430, 516), ("spike_den", 730, 452), ("grave", 980, 470), ("grave", 1006, 480), ("lava", 380, 600), ("lava", 730, 660), ("lava", 560, 420), ("lava", 660, 420), ("lava", 900, 640), ("lava", 350, 760), ("copper", 820, 700), ("copper", 300, 420)]:
        k.dat(f, x, y, fx=x > 600, light=f in ("vcamp",))
    for x, y in ((552, 240), (650, 236), (560, 320), (642, 314)):
        k.dat("lamp", x, y, light=True)
    thuyen(k, ("thuyen_mui", 690, 130), ("thuyen", 510, 120, 1), ("thuyen_buom", 380, 110), ("thuyen", 60, 400), ("xac_thuyen", 90, 850), ("thuyen_buom", 1150, 240, 1), ("xac_thuyen_hai", 860, 80))
    k.bai("nham_1", "truc", "dung_nham", 4, 500, 350, 36, 3, "canh"); k.bai("nham_2", "truc", "dung_nham", 4, 840, 740, 40, 3, "canh"); k.bai("nham_3", "truc", "dung_nham", 4, 580, 720, 36, 3, "canh"); k.bai("nham_4", "truc", "dung_nham", 3, 940, 526, 32, 3, "canh")
    k.bai("ho_1", "da", "hoa_ho", 6, 340, 454, 42, 3, "dao"); k.bai("ho_2", "da", "hoa_ho", 6, 850, 370, 42, 3, "dao"); k.bai("ho_3", "da", "hoa_ho", 6, 460, 820, 42, 3, "dao"); k.bai("ho_4", "da", "hoa_ho", 6, 1020, 620, 40, 3, "ngu"); k.bai("ho_5", "da", "hoa_ho", 5, 210, 610, 38, 3, "dao")
    k.bai("tru_1", "da", None, 5, 720, 780, 36, 3, "dao"); k.bai("chuong_1", "den", None, 5, 1000, 414, 34, 3, "dao"); k.bai("chuong_2", "den", None, 5, 160, 506, 34, 3, "dao")
    k.thu("s/14", (560, 270), shy=110); k.thu("s/16", (900, 700)); k.dan("n/15", (600, 130), (600, 200)); k.dan("n/11", (506, 300), (480, 310))
    k.tinh_nuoc()
    # tách biển và dung nham: dung nham là phần nước nằm trong lòng đảo
    f = np.full((k.H, k.W), 1e9, np.float32)
    for q in ho:
        f = np.minimum(f, k._hinh(q))
    ca = k.wm.copy()
    trong_ = k._hinh(("e", 600, 540, 452, 312)) < 0
    lua = ca & (f < 34) & trong_
    k.tinh_duong(0.9)
    kd = lambda x, y: all(math.hypot(b["x"] - x, b["y"] - y) > b["r"] + 8 for b in k.bay)
    k.rai([("boulder_den", 4), ("spike_den", 3), ("lava", 2), ("scholar_bien", 1.6), ("snag", 1.6), ("copper", 1.2), ("thorn", 1.6), ("bones", 0.8), ("skull", 0.8), ("cairn", 0.8), (VANG, 0.8)], 150, 36, 9, kd, nuoc=16)
    k.lop_nen(1.6, 0.14); k.manh(["#39343e", "#312c36"], 0.60, "n2", dam=0.6)
    # vân lưu huỳnh vàng quanh miệng lửa
    m = (np.abs(k.n3 - 0.5) < 0.035) & (k.n2 > 0.54) & ~ca
    k.a[m] = hx("#d8bc3c") * 0.8 + k.a[m] * 0.2
    m2 = (k.n3 > 0.66) & (k.n2 > 0.60) & ~ca
    k.a[m2] = hx("#b89c34") * 0.55 + k.a[m2] * 0.45
    k.nut("#5a1c14", 0.007, "n3", k.n1 > 0.58); k.ve_duong()
    k.wm = ca & ~lua; k.ve_nuoc(40, "bien")
    k.wm, k.mau = lua, dict(LUA, w=XICH["w"], shore=XICH["shore"])
    k.ve_nuoc(6, "dung_nham")
    k.wm, k.mau = ca, LUA
    lo_chay(k); buoc_cau(k); k.ve_cau(); k.co(700, 1200, k_xa_bo(k) > 56)
    for p in k.props:
        if p["f"] in ("lava", "vcamp"):
            k.quang(p["x"], p["y"], 60, "#ff8a3c", 0.26)
    k.vien_toi(0.34)
    # Bí Cảnh Môn (T28): thêm sau cùng để không xê dịch vật đã rải
    k.doi_bai("ho_2", 884, 402)
    k.mo_cho(742, 238); k.mo_cho(742, 292, 46); k.cong("bc_cu_kinh", 742, 238, "bc_cu_kinh", "ra", need=dict(lenh="dao", realm=[1, 4])); k.dat("suon", 696, 218); k.dat("suon", 788, 218, fx=True)
    return k


KHU = dict(hc_thon=hc_thon, hc_van=hc_van, hc_loan=hc_loan, hc_tieu=hc_tieu, hc_dao=hc_dao)
