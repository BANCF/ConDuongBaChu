"""Khung dựng khu cho các đại lục mới (T24): từ một mô tả, vẽ nền đất, mặt nạ nước, rải vật rồi ghi luôn file dữ liệu khu.

Mỗi đại lục có một file mô tả (khu_u_nguyen.py, khu_hoang_sa.py, khu_hai_chau.py). Chạy:
  python cong-cu/hinh/khu_moi.py un              # cả đại lục
  python cong-cu/hinh/khu_moi.py un_trai un_truc # vài khu
  python cong-cu/hinh/khu_moi.py un --xem        # chỉ xem thử ở cong-cu/hinh/ra/khu-*.png, không ghi vào kho
Xong thì chạy prettier lên src/data/the-gioi. Cần: pip install pillow numpy. Số liệu và luật ở docs/40.
"""

import importlib.util
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

from luu_anh import luu_nen as luu_anh_nen
from tep_nuoc import ghi_nuoc

G = os.path.dirname(os.path.abspath(__file__))
_sp = importlib.util.spec_from_file_location("tao_nen", os.path.join(G, "tao-nen.py"))
tn = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(tn)

UNIT, OX, OY, hx = tn.UNIT, tn.OX, tn.OY, tn.hx
KIEM = os.path.join(G, "ra")
KHO = os.path.join(G, "..", "..")
O_CELL = 5  # một ô mặt nạ 8 điểm ảnh = 5 đơn vị

# bán kính va chạm mặc định của từng vật; 0 là đi qua được
BK = {
    "thall": 34, "tsmith": 30, "tteahouse": 30, "tinn": 32, "tbarn": 30, "tstable": 30, "ttavern": 32, "tdabao": 32,
    "tstage": 32, "tmill": 30, "tcell": 28, "tfort": 34, "ttemple": 32, "ttower": 28, "thome": 28, "thut": 26,
    "tlibrary": 32, "tbamboo": 28, "tpavilion": 24, "tcommand": 26, "tturret": 24, "tlookout": 16, "twall": 14,
    "tfood": 16, "tfish": 16, "tcloth": 15, "tawning": 16, "vtent": 16, "tgate": 0, "varch": 0,
    "vwall": 10, "vfence": 7, "vwell": 10, "vcart": 9, "vhay": 8, "vtable": 7, "vbench": 6, "vboard": 8, "vdrum": 8,
    "vdummy": 6, "vrack": 8, "vwheel": 12, "vmill": 8, "vchest": 6, "vbarrel": 5, "vbasket": 4, "vwine": 4, "vsign": 5,
    "vbanner": 4, "vlantern": 4, "vcamp": 6, "vdock": 0, "vplank": 0, "lamp": 7, "steps": 0, "fir": 10, "pine": 10,
    "bamboo": 9, "maple": 10, "peach": 9, "pear": 9, "willow": 11, "ginkgo": 11, "banyan": 15, "snag": 8, "banana": 6,
    "co_thu": 26, "boulder": 11, "cairn": 7, "icicle": 9, "quartz": 8, "lava": 8, "spike": 8, "copper": 8, "scholar": 11,
    "ruins": 16, "column": 9, "altar": 13, "shrine": 13, "statue": 10, "stele": 9, "tripod": 11, "grave": 8,
    "buddha": 18, "log": 7, "stump": 6, "skull": 0, "bones": 0, "berry": 4, "tea": 4, "moss": 5, "thorn": 4,
    "cot_da": 14, "cot_da_to": 20, "xuong_rong": 6, "dua": 6, "san_ho": 6, "xac_thuyen": 30, "thuyen_can": 18,
    "luoi": 10, "day_gai": 17, "suon": 13, "dau_kinh": 0, "quan_tai": 14, "quan_tai_mo": 14, "cot_ngoc": 12, "cot_ngoc_gay": 11, "trai_ngoc": 11, "truyen_tong": 0, "bia_rong": 12, "long_cot": 0, "loi_thach": 12,
    "nam_to": 15, "nam_to_nho": 9, "thap_bang": 18, "thap_bang_nho": 13, "hai_dang": 26, "so_rong": 36, "tru_kim_o": 24, "tru_loi": 9, "cot_bang": 9, "bui_tuyet": 4,
    "cong_trang": 26, "van_tam_thap": 30, "to_nhen": 16, "ken_to": 8, "moc_duong": 9, "khe_troi": 0, "bi_ngan": 0, "bi_ngan_cum": 0, "luu_ly": 18, "luu_ly_lam": 16, "luu_ly_nho": 13, "tuong_vua": 36, "cot_rong": 13, "cot_rong_gay": 13,
    "thuyen_may": 30, "coi_gio": 30, "cot_dieu": 9, "den_gio": 10, "cot_trang": 9, "cot_trang_gay": 9, "cong_ngoc": 0, "manh_ngoc": 9, "manh_ngoc_nho": 5, "sao_roi": 16, "sao_roi_nho": 8, "lua": 0, "lua_hai": 0, "bu_nhin": 5, "to_nga": 0, "da_sao": 9,
}
NHA = {
    "thall", "tsmith", "tteahouse", "tinn", "tbarn", "tstable", "ttavern", "tdabao", "tstage", "tmill", "tcell", "tfort",
    "ttemple", "ttower", "tlibrary", "tbamboo", "tpavilion", "tcommand", "tturret",
}
CAY = {"fir", "pine", "bamboo", "maple", "peach", "pear", "willow", "ginkgo", "banyan", "snag", "banana", "co_thu", "dua"}


def goc(f):
    """Tên gốc của một biến thể màu hay cỡ: thome_cat -> thome."""
    if f in BK:
        return f
    k = f
    while "_" in k:
        k = k.rsplit("_", 1)[0]
        if k in BK:
            return k
    return f


def bk(f):
    r = BK.get(goc(f), 0)
    if f.endswith("_nho"):
        r = max(0, r - 2)
    elif f.endswith("_to") and f not in BK:
        r = r + 3
    return r


def la_nha(f):
    g = goc(f)
    return g in NHA or g.startswith(("thome", "thut"))


class Khu:
    def __init__(s, id, ten, vung, w, h, seed, mau, mo="", **o):
        assert w % 5 == 0 and h % 5 == 0, f"{id}: cỡ khu phải là bội của 5"
        s.id, s.ten, s.vung, s.w, s.h, s.seed, s.mau, s.mo, s.o = id, ten, vung, w, h, seed, mau, mo, o
        s.pw, s.ph = round(w * UNIT), round(h * UNIT)
        s.W, s.H = s.pw + 2 * OX, s.ph + 2 * OY
        s.rs = np.random.RandomState(seed)
        s.duong_, s.san_, s.nuoc_, s.kho_, s.cau_ = [], [], [], [], []
        s.props, s.gates, s.npcs, s.folk, s.places, s.packs, s.spots, s.bay, s.noi = [], [], [], [], [], [], [], [], []
        s.safe = s.spawn = None
        s.chan = np.zeros((s.H, s.W), bool)  # vách đá: chặn đường như nước nhưng vẽ khác
        s.moc = [2, 4]
        s._nen()

    # ---- mô tả
    def duong(s, pts, rong=42, loai="dat"):
        s.duong_.append((pts, rong / 2, loai))

    def san(s, x, y, rx, ry, loai="da"):
        s.san_.append((x, y, rx, ry, loai))

    def nuoc(s, *shapes, lac=70):
        s.nuoc_.append((shapes, lac))

    def kho(s, *shapes):
        s.kho_ += shapes

    def cau(s, x0, y0, x1, y1, rong=52, kieu="go"):
        """Cầu ngang (y0 == y1) hoặc dọc (x0 == x1)."""
        s.cau_.append((x0, y0, x1, y1, rong / 2, kieu))

    def cong(s, id, x, y, to, at, **need):
        s.gates.append(dict(id=id, x=x, y=y, to=to, at=at, **need))

    def nguoi(s, id, ten, vai, x, y):
        s.npcs.append(dict(id=id, name=ten, role=vai, x=x, y=y))

    def dan(s, art, *pts, cho=(2, 4), kind="dan", shy=None):
        d = dict(art=art, kind=kind, path=[list(p) for p in pts], wait=list(cho))
        if shy:
            d["shy"] = shy
        s.folk.append(d)

    def thu(s, art, *pts, cho=(2, 5), shy=90):
        s.dan(art, *pts, cho=cho, kind="thu", shy=shy)

    def noi_chon(s, id, ten, icon, x, y):
        s.places.append(dict(name=ten, x=x, y=y))

    def bai(s, ma, k, loai, n, x, y, r, stage, nep="dao", every=15, scale=None, realm=1):
        d = dict(id=f"{s.id}_{ma}", k=k, loai=loai, n=n, x=x, y=y, r=r, realm=realm, stage=stage, every=every, nep=nep, scale=scale)
        s.packs.append({a: b for a, b in d.items() if b is not None})

    def dat(s, f, x, y, r=None, fx=False, light=False):
        s.props.append(dict(f=f, x=round(x), y=round(y), r=bk(f) if r is None else r, fx=fx, light=light))

    def day(s, f, x0, y0, x1, y1, cach, r=None, bo=None, fx=False):
        """Đặt một dãy vật cách đều; bo(x, y) trả True thì chừa ra."""
        n = max(1, round(math.hypot(x1 - x0, y1 - y0) / cach))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            if not (bo and bo(x, y)):
                s.dat(f, x, y, r, fx=fx and i % 2 == 1)

    def mo_cho(s, x, y, r=62):
        """Dọn vật nhỏ quanh một chỗ để đặt cổng thêm sau khi đã rải; nhà và cổ thụ giữ nguyên."""
        s.props = [p for p in s.props if not p["r"] or la_nha(p["f"]) or goc(p["f"]) == "co_thu" or math.hypot(p["x"] - x, (p["y"] - y) * 1.25) >= r]

    def them_loi(s, pts, rong=48, uon=1.0):
        """Mở thêm một lối sau khi đã rải vật: vẽ như đường thường, dọn cây và đồ nhỏ nằm trên lối."""
        s.duong(pts, rong)
        s.tinh_duong(uon)
        gan = lambda p: min(seg(p["x"], p["y"], *a, *b) for a, b in zip(pts, pts[1:])) - p["r"] < rong / 2 + 6
        s.props = [p for p in s.props if not gan(p)]

    def doi_bai(s, ma, x, y):
        """Dời một bãi quái sau khi đã rải vật, cho xa cổng mới."""
        for p in s.packs:
            if p["id"] == f"{s.id}_{ma}":
                p["x"], p["y"] = x, y

    # ---- nền
    def _nen(s):
        rs, w, h = s.rs, s.W, s.H
        s.yy, s.xx = np.mgrid[0:h, 0:w].astype(np.float32)
        s.bay4 = np.tile(tn.B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
        s.n1, s.n2, s.n3 = (tn.noise(rs, k, c, w, h).astype(np.float32) for k, c in ((220, 4), (74, 4), (29, 3)))

    def px(s, x, y):
        return tn.px_xy(x, y)

    def _hinh(s, q):
        """Khoảng cách có dấu (điểm ảnh) tới một hình, âm là ở trong."""
        k = q[0]
        if k == "e":  # elip
            cx, cy = s.px(q[1], q[2])
            return (np.hypot((s.xx - cx) / (q[3] * UNIT), (s.yy - cy) / (q[4] * UNIT)) - 1) * min(q[3], q[4]) * UNIT
        if k == "l":  # dòng chảy: các điểm, nửa bề rộng
            d = np.full((s.H, s.W), 1e9, np.float32)
            for a, b in zip(q[1], q[1][1:]):
                d = np.minimum(d, tn.seg_dist(s.xx, s.yy, *s.px(*a), *s.px(*b)))
            return d - q[2] * UNIT
        if k == "bien":  # biển từ một cạnh vào sâu bao nhiêu đơn vị
            x0, y0 = s.px(0, 0)
            x1, y1 = s.px(s.w, s.h)
            m = q[2] * UNIT
            return {"b": s.yy - y0 - m, "n": y1 - m - s.yy, "t": s.xx - x0 - m, "d": x1 - m - s.xx}[q[1]]
        if k == "tru":  # phần nằm ngoài mọi hình liệt kê (đảo giữa biển)
            d = np.full((s.H, s.W), 1e9, np.float32)
            for z in q[1:]:
                d = np.minimum(d, s._hinh(z))
            return -d
        if k == "hcn":  # chữ nhật x0 y0 x1 y1
            x0, y0 = s.px(q[1], q[2])
            x1, y1 = s.px(q[3], q[4])
            return np.maximum(np.maximum(x0 - s.xx, s.xx - x1), np.maximum(y0 - s.yy, s.yy - y1))
        raise ValueError(k)

    def tinh_nuoc(s):
        wm = np.zeros((s.H, s.W), bool)
        for shapes, lac in s.nuoc_:
            f = np.full((s.H, s.W), 1e9, np.float32)
            for q in shapes:
                f = np.minimum(f, s._hinh(q))
            wm |= f + (s.n1 - 0.5) * lac + (s.n2 - 0.5) * lac * 0.4 < 0
        for q in s.kho_:
            wm &= ~(s._hinh(q) < 0)
        s.wm = tn.bin_open(tn.bin_close(wm, 3), 3) if wm.any() else wm

    def tinh_duong(s, uon=1.0):
        """Trường đường đi: nhỏ hơn 1 là mặt đường. s.rd là khoảng cách tới mép đường theo đơn vị, ở ô 5x5."""
        ux = s.xx + (s.n1 - 0.5) * 90 * uon + (s.n2 - 0.5) * 26 * uon
        uy = s.yy + (s.n1 - 0.5) * 74 * uon + (s.n2 - 0.5) * 22 * uon
        s.f = {}
        rd = np.full((s.H, s.W), 1e9, np.float32)
        for pts, hw, loai in s.duong_:
            d = np.full((s.H, s.W), 1e9, np.float32)
            for a, b in zip(pts, pts[1:]):
                d = np.minimum(d, tn.seg_dist(ux, uy, *s.px(*a), *s.px(*b)))
            s.f[loai] = np.minimum(s.f.get(loai, 9.0), d / (hw * UNIT))
            rd = np.minimum(rd, d / UNIT - hw)
        for x, y, rx, ry, loai in s.san_:
            cx, cy = s.px(x, y)
            e = np.hypot((s.xx - cx + (s.n2 - 0.5) * 28) / (rx * UNIT), (s.yy - cy + (s.n2 - 0.5) * 22) / (ry * UNIT))
            s.f[loai] = np.minimum(s.f.get(loai, 9.0), e)
            rd = np.minimum(rd, (e - 1) * min(rx, ry))
        s.rd = rd[::8, ::8]
        # mỗi bãi quái có một lối trống nối thẳng tới đường gần nhất, cây không rải lên
        s.loi_ = []
        for p in s.packs:
            tot = None
            for pts, _, _ in s.duong_:
                for a, b in zip(pts, pts[1:]):
                    for i in range(9):
                        x, y = a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8
                        if not (50 < x < s.w - 50 and 60 < y < s.h - 50):
                            continue
                        uot = sum(s.wm[s._o8(p["x"] + (x - p["x"]) * j / 12, p["y"] + (y - p["y"]) * j / 12)] for j in range(13))
                        d = math.hypot(x - p["x"], y - p["y"]) + uot * 90
                        if tot is None or d < tot[0]:
                            tot = (d, x, y)
            if tot:
                s.loi_.append((p["x"], p["y"], tot[1], tot[2]))

    def lop_nen(s, do_goc=1.5, dam=0.10):
        """Bốn tông đất theo nhiễu, thêm sáng tối theo địa hình để mặt đất có gò có trũng."""
        g = np.array([hx(c) for c in s.mau["g"]])
        v = s.n1 * 0.55 + s.n2 * 0.45
        v = (v - v.min()) / (v.max() - v.min())
        t = np.clip((v - 0.5) * do_goc + 0.5, 0, 0.999) * 3 + s.bay4 * 0.32 + 0.2
        a = g[np.clip(t.astype(int), 0, 3)]
        z = s.n1 * 1.0 + s.n2 * 0.35
        k = np.clip((z - np.roll(np.roll(z, 9, 0), 7, 1)) * 2.2, -1, 1)
        s.a = a * (1 + dam * k[..., None])

    def manh(s, mau, nguong, lop="n2", mem=0.05, mask=None, dam=1.0):
        """Mảng đất khác màu theo nhiễu (rêu, đất trơ, cát ướt)."""
        n = getattr(s, lop)
        m = n > nguong + s.bay4 * mem
        if mask is not None:
            m &= mask
        c = np.array([hx(x) for x in mau])
        t = np.clip((s.n3 * len(mau) + s.bay4 * 0.5).astype(int), 0, len(mau) - 1)
        s.a[m] = s.a[m] * (1 - dam) + c[t][m] * dam
        return m

    def ve_duong(s):
        r = s.mau
        D = np.array([hx(c) for c in r["d"]])
        fd = s.f.get("dat", np.full((s.H, s.W), 9.0)) + (s.n3 - 0.5) * 0.42 + (s.n2 - 0.5) * 0.2
        if "da" in s.f:
            fd = np.minimum(fd, s.f["da"] + (s.n3 - 0.5) * 0.3 - 0.06)
        dirt = fd < 1.05
        td = np.clip(((s.n3 * 0.6 + s.n2 * 0.4) - 0.5) * 1.9 + 0.5, 0, 0.999) * 2 + s.bay4 * 0.42 + 0.3
        s.a[dirt] = D[np.clip(td.astype(int), 0, 2)][dirt]
        s.a[dirt & ~tn.bin_erode(dirt, 2)] = D[0] * 0.82
        s.a[dirt & ~np.roll(dirt, 2, 0)] = D[0] * 0.66
        s.a[tn.bin_dilate(dirt) & ~dirt] = hx(r["g"][3])
        s.dirt = dirt
        for _ in range(int(s.W * s.H / 5200)):  # sỏi vụn trên đường
            x, y = s.rs.randint(4, s.W - 6), s.rs.randint(4, s.H - 6)
            if dirt[y, x] and dirt[y + 2, x + 3]:
                w = s.rs.randint(1, 4)
                s.a[y, x : x + w] = np.minimum(255, D[2] * 1.12)
                s.a[y + 1, x : x + w] = D[0] * 0.8
        if "da" in s.f:
            S = np.array([hx(c) for c in r["s"]])
            tn.paint_cobbles(s.a, s.rs, s.f["da"] + (s.n3 - 0.5) * 0.28, s.n3, s.bay4, S, r["moss"], limit=0.92, step_w=34, step_h=17)

    def ve_nuoc(s, bo=6, kieu="nuoc"):
        """kieu: nuoc, dam (đầm lầy), dung_nham, bien (biển sâu có bọt sóng)."""
        wm, a, r = s.wm, s.a, s.mau
        if not wm.any():
            return
        if kieu == "bien":
            s._ve_bien(bo)
            return
        tn.paint_water(a, wm, s.n3, s.bay4, r, s.rs, shore_w=bo, ice_cracks=False)
        dist = tn.edt(wm)
        if kieu == "dung_nham":
            c = wm & (s.n3 < 0.42) & (dist > 4)
            a[c] = hx("#3a1a1c")
            a[c & ~tn.bin_erode(c)] = hx("#8a2c18")
            di = tn.edt(~wm)
            k = np.where(wm, 0, np.exp(-di / 15.0)) * (di < 39)
            a += k[..., None] * hx("#ff6a1c") * 0.42
            np.clip(a, 0, 236, out=a)
        elif kieu == "dam":
            W = np.array([hx(x) for x in r["w"]])
            c = wm & (s.n2 > 0.56) & (dist > 3)
            a[c] = a[c] * 0.6 + hx(r["moss"]) * 0.4
            for _ in range(int(wm.sum() / 5200)):  # bọt khí
                y, x = s.rs.randint(6, s.H - 6), s.rs.randint(6, s.W - 6)
                if wm[y, x] and dist[y, x] > 8:
                    q = s.rs.randint(1, 3)
                    a[y - q : y + q + 1, x - q : x + q + 1] = W[2]
                    a[y - q, x] = W[3]

    def _ve_bien(s, bo):
        wm, a, r = s.wm, s.a, s.mau
        # khoảng cách xa bờ tính ở cỡ 1/4 cho nhanh
        xa = lambda m, d: np.array(Image.fromarray((tn.edt(m[::4, ::4], d) * 4).astype("float32")).resize((s.W, s.H), Image.BILINEAR))
        far = xa(wm, 40)
        near = tn.edt(wm, 14)
        di = np.minimum(tn.edt(~wm, 8) + (tn.edt(~wm, 8) >= 8) * 999, np.maximum(xa(~wm, int(bo / 2) + 4), 7))  # sát mép tính kỹ, xa mép tính ở cỡ 1/4
        B = np.array([hx(x) for x in r["bai"]])  # bãi cát: khô, giữa, ướt
        lim = bo + (s.n3 - 0.5) * bo * 0.9 + (s.n2 - 0.5) * bo * 0.8
        sand = (~wm) & (di < lim)
        tt = np.clip((di / np.maximum(4, lim) * 3 + (s.n3 - 0.5) * 0.7 + s.bay4 * 0.4).astype(int), 0, 2)
        a[sand] = B[::-1][tt][sand]
        rim = sand & ~tn.bin_erode(sand | wm, 1)
        a[rim] = B[0] * 0.86
        W = np.array([hx(x) for x in r["w"]])  # nông tới sâu
        k = len(W) - 1
        t = np.clip(far / 34 + (s.n1 - 0.5) * 1.4 + (s.n3 - 0.5) * 0.5 + s.bay4 * 0.5, 0, k - 0.001).astype(int)
        a[wm] = W[t][wm]
        foam = hx(r["bot"])
        a[wm & (near < 3)] = foam
        ring = wm & (np.abs(near - 8 - (s.n3 - 0.5) * 6) < 0.9) & (s.n2 > 0.36)
        a[ring] = foam * 0.62 + W[0] * 0.38
        ring2 = wm & (np.abs(far - 26 - (s.n3 - 0.5) * 16) < 0.9) & (s.n1 > 0.5)
        a[ring2] = foam * 0.35 + W[0] * 0.65
        for _ in range(int(s.W * s.H / 620)):  # gợn sóng ngắn
            x, y = s.rs.randint(4, s.W - 18), s.rs.randint(4, s.H - 4)
            n = s.rs.randint(4, 12)
            if wm[y, x] and wm[y, x + n] and near[y, x] > 9:
                c = a[y, x] * 1.22 + 10 if s.rs.rand() < 0.8 else foam * 0.6 + a[y, x] * 0.4
                a[y, x : x + n] = np.minimum(245, c)
                if n > 7:
                    a[y - 1, x + 2 : x + n - 3] = np.minimum(245, a[y - 1, x + 2 : x + n - 3] * 1.12)

    def ve_cau(s):
        go = [hx(c) for c in s.mau.get("go", ["#4c3220", "#6b4830", "#855d3d", "#a47a50"])]
        lan = go[0] * 0.75
        for x0, y0, x1, y1, hw, kieu in s.cau_:
            doc = x0 == x1
            X0, Y0 = s.px(min(x0, x1), min(y0, y1))
            X1, Y1 = s.px(max(x0, x1), max(y0, y1))
            b = hw * UNIT
            if doc:
                X0, X1 = X0 - b, X1 + b
            else:
                Y0, Y1 = Y0 - b, Y1 + b
            X0, X1, Y0, Y1 = (int(round(v)) for v in (X0, X1, Y0, Y1))
            # khoét mặt nạ rộng hơn mép cầu một ô để không kẹt chân
            s.wm[max(0, Y0 - 8) : Y1 + 8, max(0, X0 - 8) : X1 + 8] = False
            s.a[Y1 : min(s.H, Y1 + 9), X0:X1] *= 0.62
            if doc:
                s.a[Y0:Y1, X1 : min(s.W, X1 + 5)] *= 0.7
            for i, v in enumerate(range(Y0, Y1, 9) if doc else range(X0, X1, 10)):
                tone = go[1 + (i % 2)] * (0.93 + s.rs.rand() * 0.14)
                if doc:
                    e = min(Y1, v + 9)
                    s.a[v:e, X0:X1] = tone
                    s.a[v : v + 1, X0:X1] = go[0] * 0.8
                    s.a[v + 1 : v + 2, X0:X1] = np.minimum(255, tone * 1.18)
                else:
                    e = min(X1, v + 10)
                    s.a[Y0:Y1, v:e] = tone
                    s.a[Y0:Y1, v : v + 1] = go[0] * 0.8
                for _ in range(2):
                    if doc:
                        q = s.rs.randint(X0 + 4, max(X0 + 5, X1 - 14))
                        s.a[min(e - 1, v + 4), q : q + 9] = go[3] * 0.92
                    else:
                        q = s.rs.randint(Y0 + 6, max(Y0 + 7, Y1 - 10))
                        s.a[q, v + 2 : e - 1] = go[3] * 0.92
            if kieu == "ben":  # bến ván: chỉ có cọc hai bên, không lan can
                for v in range((Y0 if doc else X0) + 6, (Y1 if doc else X1) - 4, 38):
                    for w in (X0 - 3, X1 - 4) if doc else (Y0 - 3, Y1 - 4):
                        y, x = (v, w) if doc else (w, v)
                        s.a[y : y + 9, x : x + 7] = lan
                        s.a[y + 1 : y + 4, x + 1 : x + 6] = go[3]
                continue
            for w in (X0, X1 - 5) if doc else (Y0, Y1 - 5):
                if doc:
                    s.a[Y0:Y1, w : w + 5] = lan
                    s.a[Y0:Y1, w + 1 : w + 3] = go[2]
                else:
                    s.a[w : w + 5, X0:X1] = lan
                    s.a[w + 1 : w + 3, X0:X1] = go[2]
            for v in range((Y0 if doc else X0) + 6, (Y1 if doc else X1) - 4, 42):
                for w in (X0 - 2, X1 - 5) if doc else (Y0 - 3, Y1 - 6):
                    y, x = (v, w) if doc else (w, v)
                    s.a[y : y + 9, x : x + 7] = lan
                    s.a[y + 1 : y + 5, x + 1 : x + 6] = go[3]

    def vach(s, M, dinh, mat, cao=40, lac=0):
        """Vách đá: M là mặt trên (mặt nạ điểm ảnh), dưới mép nam có mặt vách cao `cao` điểm ảnh. Chặn đường."""
        M = tn.bin_open(tn.bin_close(M, 3), 3)
        T = np.array([hx(c) for c in dinh])
        F = np.array([hx(c) for c in mat])
        t = np.clip((s.n2 * 0.6 + s.n3 * 0.4 - 0.5) * 2.4 + 0.5, 0, 0.999) * len(T) + s.bay4 * 0.5
        s.a[M] = T[np.clip(t.astype(int), 0, len(T) - 1)][M]
        dd = np.zeros((s.H, s.W), np.int16)
        for k in range(1, cao + 1):
            m = np.zeros_like(M)
            m[k:] = M[:-k]
            dd[m & ~M & (dd == 0)] = k
        face = dd > 0
        soc = np.sin(s.xx * 0.21 + s.n2 * 9) * 0.5 + np.sin(s.xx * 0.07 + s.n1 * 14) * 0.7 + (s.n3 - 0.5) * 1.6
        tang = np.sin((dd + s.n2 * 26) * 0.42) * 0.45
        q = np.clip(1.9 - dd / cao * 1.7 + soc * 0.55 + tang + s.bay4 * 0.5, 0, len(F) - 0.01).astype(int)
        s.a[face] = F[q][face]
        s.a[face & (dd <= 2)] = np.minimum(255, T[-1] * 1.10)
        s.a[M & ~tn.bin_erode(M, 2)] = np.minimum(255, T[-1] * 1.04)
        s.a[face & ~np.roll(face | M, -2, 0)] = F[0] * 0.6
        B = M | face
        sh = np.zeros_like(M)
        for k in range(1, 15):
            sh[k:] |= B[:-k]
        s.a[sh & ~B] *= 0.70
        s.chan |= B
        return B

    def con_cat(s, chu_ky=150, dam=0.16, mask=None, soi=True):
        """Đụn cát: sườn đón gió sáng dần, sườn khuất tối, gợn cát nhỏ chạy theo."""
        ph = (s.yy * 0.86 + s.xx * 0.42) / chu_ky + s.n1 * 2.3 + s.n2 * 0.5
        t = ph % 1.0
        k = np.where(t < 0.13, -1.25 + t * 5, (t - 0.45) * 1.25)
        m = np.ones((s.H, s.W), bool) if mask is None else mask
        s.a[m] = (s.a * (1 + dam * k[..., None]))[m]
        crest = m & (t > 0.985)
        s.a[crest] = np.minimum(255, s.a[crest] * 1.12)
        if not soi:  # bỏ gợn nhỏ cho ảnh nén nhẹ hơn
            return
        g = m & (((s.yy + s.xx * 0.3 + s.n2 * 70 + s.n3 * 16) % 9.0) < 1.1) & (s.n3 > 0.44) & (t > 0.2)
        s.a[g] = s.a[g] * 0.92

    def nut(s, mau, nguong=0.010, lop="n3", mask=None):
        n = getattr(s, lop)
        m = np.abs(n - 0.5) < nguong
        if mask is not None:
            m &= mask
        s.a[m] = hx(mau)
        e = np.roll(m, 1, 0) & ~m
        s.a[e] = np.minimum(255, s.a[e] * 1.14)

    def co(s, count=5200, dot=1800, mask=None):
        m = ~s.dirt & ~s.wm & ~s.chan
        tn.paint_tufts(s.a, s.rs, s.n2, s.n3, s.mau, count, dot, mask=m if mask is None else m & mask)

    def quang(s, x, y, sig, mau, amp=0.4):
        """Quầng sáng vẽ sẵn trên đất (đèn, nấm, lửa) cho khu tối."""
        cx, cy = s.px(x, y)
        R = int(sig * 2.8)
        x0, x1, y0, y1 = max(0, int(cx - R)), min(s.W, int(cx + R)), max(0, int(cy - R)), min(s.H, int(cy + R))
        if x1 <= x0 or y1 <= y0:
            return
        dx, dy = s.xx[y0:y1, x0:x1] - cx, (s.yy[y0:y1, x0:x1] - cy) * 1.2
        g = amp * np.exp(-(dx * dx + dy * dy) / (2 * sig * sig))[..., None]
        cu = s.a[y0:y1, x0:x1]
        # chỗ vốn đã trắng hơn 228 (mây, tuyết) thì để nguyên, kẻo hiện ra một ô vuông xám quanh đèn
        s.a[y0:y1, x0:x1] = np.maximum(np.minimum(228, cu * (1 + g * 0.9) + g * hx(mau) * 0.62), np.minimum(cu, 255))

    def bong_cay(s, la=None, dam=0.30):
        """Bóng tán cây và lá rụng dưới gốc."""
        sh = np.zeros((s.H, s.W), np.float32)
        for p in s.props:
            g = goc(p["f"])
            if g not in CAY:
                continue
            big = {"co_thu": 86.0, "banyan": 46.0, "willow": 38.0, "bamboo": 28.0, "snag": 18.0, "banana": 16.0, "dua": 22.0}.get(g, 34.0)
            if p["f"].endswith("_nho"):
                big *= 0.7
            cx, cy = s.px(p["x"], p["y"])
            R = int(big * 2.2)
            x0, x1, y0, y1 = max(0, int(cx - R)), min(s.W, int(cx + R)), max(0, int(cy - R)), min(s.H, int(cy + R))
            if x1 <= x0 or y1 <= y0:
                continue
            dx, dy = s.xx[y0:y1, x0:x1] - cx - 6, (s.yy[y0:y1, x0:x1] - cy - 4) * 1.5
            sh[y0:y1, x0:x1] += np.exp(-(dx * dx + dy * dy) / (2 * big * big))
            if la:
                for _ in range(int(big * 0.7)):
                    qx, qy = int(cx + s.rs.normal(0, big * 0.8)), int(cy + s.rs.normal(0, big * 0.5))
                    if 2 <= qx < s.W - 3 and 2 <= qy < s.H - 2 and not s.wm[qy, qx] and not s.chan[qy, qx]:
                        s.a[qy, qx : qx + s.rs.randint(2, 4)] = hx(la[s.rs.randint(len(la))])
        s.a *= 1 - dam * np.clip(sh, 0, 1.25)[..., None] / 1.25

    def re_cay(s, x, y, R, n=11, mau=("#2a1d16", "#4a3526", "#6b4e36", "#8a6a48")):
        """Rễ cổ thụ nổi trên đất, tỏa ra từ gốc."""
        C = [hx(c) for c in mau]
        cx, cy = s.px(x, y)
        for i in range(n):
            th = i * 2 * math.pi / n + s.rs.uniform(-0.22, 0.22)
            L = R * UNIT * s.rs.uniform(0.62, 1.05)
            px_, py_, w0 = cx, cy, s.rs.uniform(7, 11)
            step = 2.0
            for k in range(int(L / step)):
                t = k * step / L
                th += s.rs.uniform(-0.11, 0.11)
                px_ += math.cos(th) * step
                py_ += math.sin(th) * step * 0.74
                w = max(1.0, w0 * (1 - t) ** 0.8)
                X, Y, q = int(px_), int(py_), int(round(w))
                if not (12 < X < s.W - 12 and 12 < Y < s.H - 12) or s.wm[Y, X]:
                    break
                s.a[Y - q : Y + q + 2, X - 1 : X + 2] = s.a[Y - q : Y + q + 2, X - 1 : X + 2] * 0.35 + C[0] * 0.65
                q2 = max(1, q - 1)
                s.a[Y - q2 : Y + q2, X - 1 : X + 2] = C[1]
                s.a[Y - q2 : Y, X - 1 : X + 2] = C[2]
                if k % 5 < 3:
                    s.a[Y - q2, X - 1 : X + 2] = C[3]

    # ---- rải vật
    def _o(s, x, y):
        X, Y = int(OX + x * UNIT) >> 3, int(OY + y * UNIT) >> 3
        return min(max(Y, 0), s.H // 8 - 1), min(max(X, 0), s.W // 8 - 1)

    def _o8(s, x, y):
        """Chỉ số điểm ảnh của một chỗ trên bản đồ."""
        return min(max(int(OY + y * UNIT), 0), s.H - 1), min(max(int(OX + x * UNIT), 0), s.W - 1)

    def uot(s, x, y):
        i = s._o(x, y)
        return bool(s.wm[::8, ::8][i] or s.chan[::8, ::8][i])

    def _chuan_bi(s):
        s._b = (s.wm | s.chan)[::8, ::8]
        s._bd = tn.edt(~s._b, 12) * O_CELL  # cách chỗ chặn bao xa, đơn vị

    def trong(s, x, y, r, cach, duong, nuoc=10, bai=0.9):
        if not (46 + r * 0.5 <= x <= s.w - 46 - r * 0.5 and 58 <= y <= s.h - 46):
            return False
        i = s._o(x, y)
        if s._b[i] or s._bd[i] < min(55, r * 0.8 + nuoc) or s.rd[i] < duong + r * 0.6:
            return False
        for g in s.gates:
            if math.hypot(g["x"] - x, g["y"] - y) < 78 + r:
                return False
        for p in s.packs:
            if math.hypot(p["x"] - x, p["y"] - y) < p["r"] * bai + r:
                return False
        for q in s.spots:
            if math.hypot(q["x"] - x, q["y"] - y) < q["r"] + 14 + r:
                return False
        for q in s.npcs:
            if math.hypot(q["x"] - x, q["y"] - y) < 34 + r:
                return False
        for q in s.folk:
            for a, b in zip(q["path"], q["path"][1:] or q["path"]):
                if seg(x, y, *a, *b) < 20 + r:
                    return False
        for q in s.cau_:
            if seg(x, y, *q[:4]) < q[4] + 20 + r:
                return False
        for q in s.loi_:
            if seg(x, y, *q) < 24 + r:
                return False
        if s.spawn and math.hypot(s.spawn[0] - x, s.spawn[1] - y) < 60 + r:
            return False
        for p in s.props:
            k = 52 if la_nha(p["f"]) else 46 if goc(p["f"]) == "co_thu" else 0
            if math.hypot(p["x"] - x, (p["y"] - y) * 1.25) < max(cach, k, p["r"] + r + 8):
                return False
        return True

    def rai(s, pool, n, cach=36, duong=14, vung=None, nuoc=10, bai=0.9, thu=60):
        """Rải ngẫu nhiên. pool: [(tên, trọng số)]; vung(x, y) trả False thì bỏ."""
        s._chuan_bi()
        ten = [p[0] for p in pool]
        ts = np.cumsum([p[1] for p in pool], dtype=float)
        ok = 0
        for _ in range(n * thu):
            if ok >= n:
                break
            x, y = s.rs.uniform(46, s.w - 46), s.rs.uniform(58, s.h - 46)
            if vung and not vung(x, y):
                continue
            f = ten[int(np.searchsorted(ts, s.rs.rand() * ts[-1]))]
            r = bk(f)
            if s.trong(x, y, r, cach, duong, nuoc, bai):
                s.dat(f, x, y, r, fx=s.rs.rand() < 0.5)
                ok += 1
        return ok

    def rai_noi(s, pool, n, cach=26, sau=12, vung=None):
        """Vật nổi trên mặt nước (sen, súng, bèo); không va chạm."""
        d = tn.edt(s.wm[::8, ::8], 12) * O_CELL
        for _ in range(n * 80):
            if n <= 0:
                break
            x, y = s.rs.uniform(-60, s.w + 60), s.rs.uniform(-40, s.h + 60)
            if d[s._o(x, y)] < sau or (vung and not vung(x, y)):
                continue
            if any(math.hypot(q["x"] - x, q["y"] - y) < cach for q in s.noi):
                continue
            if any(seg(x, y, *q[:4]) < q[4] + 16 for q in s.cau_):
                continue
            s.noi.append(dict(f=pool[s.rs.randint(len(pool))], x=round(x), y=round(y), fx=bool(s.rs.rand() < 0.5)))
            n -= 1

    # ---- kiểm
    def kiem(s):
        """Đi thông: từ chỗ hiện ra tới mọi cổng, bãi quái, nhân vật với lối rộng ít nhất 40 đơn vị."""
        s._chuan_bi()
        loi = []
        for p in s.props:
            if s.uot(p["x"], p["y"]):
                loi.append(f"vật {p['f']} ({p['x']},{p['y']}) nằm trên nước hoặc vách")
            if not (40 <= p["x"] <= s.w - 40 and 50 <= p["y"] <= s.h - 40):
                loi.append(f"vật {p['f']} ({p['x']},{p['y']}) ngoài biên")
        for pts, hw, _ in s.duong_:  # đường rộng từ 50: không vật nào chắn giữa đường
            for a, b in zip(pts, pts[1:]) if hw >= 25 else ():
                for p in s.props:
                    if p["r"] and seg(p["x"], p["y"], *a, *b) - p["r"] <= 4:
                        loi.append(f"vật {p['f']} ({p['x']},{p['y']}) chắn giữa đường")
        for p in s.packs:
            for g in s.gates:
                if math.hypot(p["x"] - g["x"], p["y"] - g["y"]) - p["r"] < 150:
                    loi.append(f"bãi {p['id']} quá gần cổng {g['id']}")
            if s.safe and math.hypot(p["x"] - s.safe[0], p["y"] - s.safe[1]) - p["r"] < s.safe[2]:
                loi.append(f"bãi {p['id']} đè vùng an toàn")
        H_, W_ = s.h // O_CELL + 1, s.w // O_CELL + 1

        def luoi(than):
            ok = np.zeros((H_, W_), bool)
            for j in range(H_):
                for i in range(W_):
                    x, y = i * O_CELL, j * O_CELL
                    if 34 + than <= x <= s.w - 34 - than and 64 + than * 0.5 <= y <= s.h - 30 - than * 0.5:
                        q = s._o(x, y)
                        ok[j, i] = not s._b[q] and s._bd[q] >= than * 0.8
            for p in s.props:
                k = p["r"] + than
                if not p["r"]:
                    continue
                for j in range(max(0, int((p["y"] - k) / O_CELL)), min(H_, int((p["y"] + k) / O_CELL) + 2)):
                    for i in range(max(0, int((p["x"] - k) / O_CELL)), min(W_, int((p["x"] + k) / O_CELL) + 2)):
                        if math.hypot(i * O_CELL - p["x"], (j * O_CELL - p["y"]) * 1.35) < k:
                            ok[j, i] = False
            return ok

        def loang(ok, x, y):
            seen = np.zeros_like(ok)
            q = [(round(y / O_CELL), round(x / O_CELL))]
            # cho phép xuất phát ở ô kề
            q = [(q[0][0] + a, q[0][1] + b) for a in range(-3, 4) for b in range(-3, 4)]
            q = [c for c in q if 0 <= c[0] < H_ and 0 <= c[1] < W_ and ok[c]]
            for c in q:
                seen[c] = True
            while q:
                j, i = q.pop()
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    c = (j + a, i + b)
                    if 0 <= c[0] < H_ and 0 <= c[1] < W_ and ok[c] and not seen[c]:
                        seen[c] = True
                        q.append(c)
            return seen

        def toi(seen, x, y, k):
            j, i = round(y / O_CELL), round(x / O_CELL)
            return seen[max(0, j - k) : j + k + 1, max(0, i - k) : i + k + 1].any()

        rong, hep = loang(luoi(20), *s.spawn), loang(luoi(11), *s.spawn)
        for g in s.gates:
            if not toi(rong, g["x"], g["y"], 4):
                loi.append(f"cổng {g['id']} không tới được bằng lối rộng 40")
        for p in s.packs:
            if not toi(rong, p["x"], p["y"], 3):
                ung = [  # gợi ý chỗ gần nhất đứng được, đủ xa cổng và vùng an toàn
                    (math.hypot(i * O_CELL - p["x"], j * O_CELL - p["y"]), i * O_CELL, j * O_CELL)
                    for j, i in zip(*np.nonzero(rong))
                    if all(math.hypot(i * O_CELL - g["x"], j * O_CELL - g["y"]) - p["r"] >= 152 for g in s.gates)
                    and (not s.safe or math.hypot(i * O_CELL - s.safe[0], j * O_CELL - s.safe[1]) - p["r"] >= s.safe[2] + 2)
                ]
                loi.append(f"bãi {p['id']} không tới được bằng lối rộng 40, gần nhất có thể đặt: {min(ung)[1:] if ung else 'không có'}")
        for g in getattr(s, "gio", []):
            for x, y in ((g["x"], g["y"]), g["toi"]):
                if not toi(rong, x, y, 1):
                    loi.append(f"cột gió ({x},{y}) không nằm trên đất đi tới được")
            if any(math.hypot(q["x"] - x, q["y"] - y) < 90 for q in s.gates for x, y in ((g["x"], g["y"]), g["toi"])):
                loi.append(f"cột gió ({g['x']},{g['y']}) quá gần cổng")
        for p in s.npcs + s.places:
            if not toi(hep, p["x"], p["y"], 8):
                loi.append(f"{p['id']} không tới được")
        for d in s.folk:
            if d["kind"] == "thu":
                continue
            for x, y in d["path"]:
                if s.uot(x, y):
                    loi.append(f"dân {d['art']} ({x},{y}) đứng trên nước")
        # khoảng trống lớn: vòng tròn 95 đơn vị không có vật, bãi, đường nước nào
        trong_ = 0
        for y in range(120, s.h - 100, 60):
            for x in range(120, s.w - 100, 60):
                if s.uot(x, y):
                    continue
                d = min([math.hypot(p["x"] - x, p["y"] - y) for p in s.props + s.npcs] or [999])
                if d > 105 and not any(math.hypot(p["x"] - x, p["y"] - y) < p["r"] + 40 for p in s.packs):
                    if s._bd[s._o(x, y)] > 50 and not any(math.hypot(q["x"] - x, q["y"] - y) < q["r"] + 60 for q in s.spots):
                        trong_ += 1
        return loi, trong_

    # ---- xuất
    def vien_toi(s, manh=0.30):
        ed = np.maximum(np.abs(s.xx - s.W / 2) - s.pw / 2, np.abs(s.yy - s.H / 2) - s.ph / 2)
        dk = np.clip((ed + 20) / 190, 0, 1)[..., None] * manh
        s.a = s.a * (1 - dk) + hx(s.mau["vien"]) * dk

    def luu_nen(s):
        # nền nhiều cát, nhiều cỏ nén kém: bớt dần số màu tới khi dưới 1,15 MB (luật kho là 1,2 MB)
        noi = os.path.join(KHO, "public", "assets", "nen", s.id)
        im = Image.fromarray(np.clip(s.a, 0, 255).astype("uint8"))
        for mau in (160, 112, 84, 64):
            q = im.quantize(mau, method=Image.MEDIANCUT, kmeans=1, dither=Image.NONE)
            nang = luu_anh_nen(q, noi + ".webp")
            if nang < 1.15e6:
                break
        ghi_nuoc(noi + ".nuoc", (s.wm | s.chan)[::8, ::8])
        print(f"{s.id}: {im.size}, {mau} màu, {nang / 1e6:.2f} MB")

    def ts(s):
        j = lambda v: json.dumps(v, ensure_ascii=False)

        def obj(d):
            out = []
            for k, v in d.items():
                if v is None or v is False:
                    continue
                out.append(f"{k}: {obj(v) if isinstance(v, dict) else j(v)}")
            return "{ " + ", ".join(out) + " }"

        goi = lambda ds: "\n".join("    " + ", ".join(ds[i : i + 4]).replace('"', "'") + "," for i in range(0, len(ds), 4))
        o = [f"// {s.mo}", "// File do cong-cu/hinh/khu_moi.py ghi ra, đừng sửa tay: sửa mô tả ở cong-cu/hinh rồi chạy lại (docs/40)."]
        o += ["import type { Zone } from '../../../types';", "", f"export const {s.id.upper()}: Zone = {{"]
        o.append(f"id: {j(s.id)}, name: {j(s.ten)}, region: {j(s.vung)},")
        for k, v in s.o.items():
            o.append(f"{k}: {hex(v) if k == 'amb' else j(v)},")
        o.append(f"w: {s.w}, h: {s.h},")
        if s.safe:
            o.append(f"safe: {{ x: {s.safe[0]}, y: {s.safe[1]}, r: {s.safe[2]} }},")
        if s.cau_:
            br = []
            for x0, y0, x1, y1, hw, _ in s.cau_:
                if x0 == x1:
                    br.append(dict(x0=x0 - hw, x1=x0 + hw, y=(y0 + y1) / 2, r=abs(y1 - y0) / 2))
                else:
                    br.append(dict(x0=min(x0, x1), x1=max(x0, x1), y=y0, r=hw))
            o.append("bridges: [" + ", ".join(obj({k: int(v) if v == int(v) else v for k, v in b.items()}) for b in br) + "],")
        o.append(f"spawn: {{ x: {s.spawn[0]}, y: {s.spawn[1]} }},")
        # cổng tháp đứng cuối danh sách: chỗ khác lấy cổng đầu làm cổng chính của khu
        s.gates.sort(key=lambda g: g["id"] == "van_tam")
        for k in ("gates", "npcs", "folk", "places", "packs"):
            o.append(f"{k}: [" + ",\n".join(obj(d) for d in getattr(s, k)) + "],")
        # đường đi: [nửa rộng, x0, y0, x1, y1, ...], sân ghi thành đoạn ngắn; game dùng để không rải cỏ lên mặt đường
        dg = [[round(hw), *[int(v) for q in pts for v in q]] for pts, hw, _ in s.duong_]
        dg += [[round(min(rx, ry)), int(x - max(0, rx - ry)), int(y - max(0, ry - rx)), int(x + max(0, rx - ry)), int(y + max(0, ry - rx))] for x, y, rx, ry, _ in s.san_]
        o.append("duong: [" + ", ".join(j(d) for d in dg) + "],")
        o.append("pickups: [],")
        o.append("spots: [" + ", ".join(obj(d) for d in s.spots) + "],")
        if getattr(s, "gio", None):
            o.append("gio: [" + ", ".join(obj(d) for d in s.gio) + "],")
        if s.bay:
            o.append("bay: [" + ",\n".join(obj(d) for d in s.bay) + "],")
        if s.noi:
            o.append("// prettier-ignore")
            o.append("noi: [\n" + goi([obj(dict(d, f="p/" + d["f"])) for d in s.noi]) + "\n],")
        ps = sorted(s.props, key=lambda p: (p["y"], p["x"]))
        # bốn vật một dòng, không để prettier tách ra cho file khỏi dài
        o.append("// prettier-ignore")
        o.append("props: [")
        dong = []
        for p in ps:
            q = dict(f="p/" + p["f"], x=p["x"], y=p["y"], r=p["r"])
            if p["fx"]:
                q["fx"] = True
            if p["light"]:
                q["light"] = True
            dong.append(obj(q))
        o += [goi(dong), "],", "};", ""]
        return "\n".join(o)

    def xem(s, ten=None):
        """Ghép hình thật lên nền để xem thử cả khu (gần giống trong game)."""
        at = _atlas()
        im = Image.fromarray(np.clip(s.a, 0, 255).astype("uint8")).convert("RGBA")
        ds = [(p["y"], "p/" + p["f"], p["x"], p["y"], p["fx"]) for p in s.props]
        ds += [(-1e6 + p["y"], "p/" + p["f"], p["x"], p["y"], p["fx"]) for p in s.noi]
        ds += [(p["y"], _nguoi(p["id"]), p["x"], p["y"], False) for p in s.npcs]
        ds += [(d["path"][0][1], d["art"], d["path"][0][0], d["path"][0][1], False) for d in s.folk]
        rs = np.random.RandomState(3)
        for p in s.packs:
            for _ in range(p["n"]):
                th, q = rs.uniform(0, 6.28), math.sqrt(rs.rand()) * p["r"]
                x, y = p["x"] + math.cos(th) * q, p["y"] + math.sin(th) * q
                ds.append((y, s.hinh_quai.get(p.get("loai") or p["k"], "m/wolf") + "/0", x, y, rs.rand() < 0.5))
        thieu = set()
        for _, f, x, y, fx in sorted(ds, key=lambda d: d[0]):
            q = at(f)
            if q is None:
                thieu.add(f)
                continue
            g, ax, ay = q
            if fx:
                g, ax = g.transpose(Image.FLIP_LEFT_RIGHT), g.width - ax
            X, Y = s.px(x, y)
            im.alpha_composite(g, (max(0, int(X - ax)), max(0, int(Y - ay)))) if X - ax < s.W - 2 and Y - ay < s.H - 2 else None
        im = im.convert("RGB")
        if "amb" in s.o:
            c = s.o["amb"]
            k = np.array([c >> 16, (c >> 8) & 255, c & 255]) / 255
            b = np.array(im).astype(float) * k
            for p in s.props:
                if goc(p["f"]) in ("lamp", "vlantern", "vcamp"):
                    X, Y = s.px(p["x"], p["y"])
                    x0, x1, y0, y1 = int(max(0, X - 150)), int(min(s.W, X + 150)), int(max(0, Y - 150)), int(min(s.H, Y + 150))
                    d = np.hypot(s.xx[y0:y1, x0:x1] - X, s.yy[y0:y1, x0:x1] - Y + 20)
                    b[y0:y1, x0:x1] *= 1 + (np.array([1.1, 0.75, 0.4]) * np.exp(-((d / 78) ** 2))[..., None] * (1.0 if p["light"] else 0.45))
            im = Image.fromarray(np.clip(b, 0, 255).astype("uint8"))
        d = ImageDraw.Draw(im)
        for g in s.gates:
            X, Y = s.px(g["x"], g["y"])
            d.ellipse([X - 54, Y - 37, X + 54, Y + 37], outline=(122, 227, 255), width=3)
        for g in getattr(s, "gio", []):
            d.line([s.px(g["x"], g["y"]), s.px(*g["toi"])], fill=(255, 80, 80), width=3)
        for b in s.bay:
            X, Y = s.px(b["x"], b["y"])
            q = b["r"] * UNIT
            d.ellipse([X - q, Y - q * 0.7, X + q, Y + q * 0.7], outline=(230, 120, 255), width=3)
        for q in s.spots:
            X, Y = s.px(q["x"], q["y"])
            d.ellipse([X - q["r"] * UNIT, Y - q["r"] * UNIT, X + q["r"] * UNIT, Y + q["r"] * UNIT], outline=(255, 255, 255), width=2)
        im.save(os.path.join(KIEM, f"khu-{ten or s.id}.png"))
        if thieu:
            print("  thiếu hình:", sorted(thieu))
        return im


def seg(px_, py_, x0, y0, x1, y1):
    dx, dy = x1 - x0, y1 - y0
    t = min(1, max(0, ((px_ - x0) * dx + (py_ - y0) * dy) / (dx * dx + dy * dy + 1e-9)))
    return math.hypot(px_ - x0 - t * dx, py_ - y0 - t * dy)


_AT = {}


def _atlas():
    if not _AT:
        d = os.path.join(KHO, "public", "assets", "hinh")
        _AT["im"] = Image.open(os.path.join(d, "atlas.webp")).convert("RGBA")
        _AT["fr"] = json.load(open(os.path.join(d, "atlas.json"), encoding="utf-8"))
        _AT["c"] = {}

    def lay(f):
        if f not in _AT["fr"]:
            f = f + "/0"
        if f not in _AT["fr"]:
            return None
        if f not in _AT["c"]:
            x, y, w, h, ax, ay = _AT["fr"][f]
            _AT["c"][f] = (_AT["im"].crop((x, y, x + w, y + h)), ax, ay)
        return _AT["c"][f]

    return lay


def _nguoi(id):
    """Hình của nhân vật có tên, đọc từ src/data/the-gioi/nguoi.ts."""
    if "ng" not in _AT:
        import re

        t = open(os.path.join(KHO, "src", "data", "the-gioi", "nguoi.ts"), encoding="utf-8").read()
        _AT["ng"] = dict(re.findall(r"id: '(\w+)',[^}]*?art: '([^']+)'", t))
    return _AT["ng"].get(id, "n/0")


NHOM = {"bt": ["khu_mo_rong", "khu_buoc_hai"], "un": ["khu_u_nguyen", "khu_mo_rong", "khu_buoc_hai"], "hs": ["khu_hoang_sa", "khu_mo_rong", "khu_buoc_hai"], "hc": ["khu_hai_chau", "khu_mo_rong", "khu_buoc_hai"], "bc": ["khu_bi_canh"], "bcct": ["khu_bi_canh_tinh_khong"], "tl": ["khu_hiem_dia"], "pc": ["khu_phu_chau"], "ct": ["khu_tinh_khong"]}


def main(args):
    xem_thoi = "--xem" in args
    args = [a for a in args if not a.startswith("--")]
    sys.path.insert(0, G)
    for a in args or list(NHOM):
        for m, id, fn in [(m, id, fn) for m in map(__import__, NHOM[a.split("_")[0]]) for id, fn in m.KHU.items()]:
            if a != id and a != id.split("_")[0] and a != getattr(m, "NHOM_MA", None):
                continue
            k = fn()
            k.hinh_quai = m.HINH_QUAI
            loi, trong_ = k.kiem()
            print(f"{id}: {len(k.props)} vật, {sum(p['n'] for p in k.packs)} quái, {len(k.folk)} dân, chỗ trống {trong_}")
            for q in loi:
                print("  LỖI", q)
            k.xem()
            if not xem_thoi and not loi:
                k.luu_nen()
                thu = os.path.join(KHO, "src", "data", "the-gioi", getattr(m, "THU", {}).get(id, m.THU_MUC))
                os.makedirs(thu, exist_ok=True)
                with open(os.path.join(thu, id.replace("_", "-") + ".ts"), "w", encoding="utf-8", newline="\n") as fh:
                    fh.write(k.ts())


if __name__ == "__main__":
    main(sys.argv[1:])
