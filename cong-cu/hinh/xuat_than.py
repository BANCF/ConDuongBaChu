"""Xuất thân nhân vật cho game (T13 phần B, docs/29): mỗi dáng một tờ khung 64x64 không cầm vũ khí, kèm mặt nạ nhóm màu.

Chạy: python cong-cu/hinh/xuat_than.py [--soi]
Ra public/assets/hinh/than/<dáng>.png (nửa trên là hình, nửa dưới là mặt nạ), do.png (món đồ cầm và đội) và than.json.
Game tự ghép thân, màu tóc áo da, vũ khí và đồ đang mặc lúc chạy (src/render/ngoai-hinh.ts).
"""

import argparse
import json
import os

import numpy as np
from PIL import Image

import ve_binh
import ve_do
import ve_huyen
from chung import AX, AY, CH, CW, DX, DY, G, H, L, bare, cell48, cell64, cells, hue
from dung_yen import cham_mat, dung
from luu_anh import luu_bang_mau
from than import _HERO_ORG, BANG_AO, BANG_DA, BANG_TOC, NGUON_THAN, NHOM_MAU_DANG, TAY, hex_to_rgb, region_mask, sample_ramp, sample_skin_ramp

RA = os.path.join(G, "..", "..", "public", "assets", "hinh", "than")
BODIES = ["hiep_khach", "vo_tang", "anh_ve", "cam_nu", "tuyet_nu", "liep_nu", "nu_tuong"]
KINDS = ["quyen", "kiem", "dao", "thuong", "cung", "truong"]
# mã nhóm trong mặt nạ, trùng thứ tự với NHOM ở src/render/ngoai-hinh.ts
TOC, AO, PHU, DA, GIAY, TAYAO, DAI, LOT = 1, 2, 3, 4, 5, 6, 7, 8


def c64(im):
    """Đưa khung về ô 64x64 trùng hệ tọa độ của chung.py"""
    if im.size == (64, 64):
        return im
    return cell48(im).crop((DX, DY, DX + 64, DY + 64))


def frames(body):
    """Các khung thân không vũ khí: 3 hàng hướng. Trả (hàng khung, bản đồ khung của từng loại vũ khí)."""
    if body == "hiep_khach":
        a = cells(L("actions.png"), 64, 64)
        sp = cells(L("sprint.png"), 64, 64)
        c = cells(L("magic/hero_cast.png"), 64, 64)[0]
        rows = []
        for r, ar in enumerate((1, 0, 2)):
            row = [dung(bare(a[ar][0], r, 0), r)] + sp[ar][:4] + [bare(a[ar][k], r, k) for k in range(4)] + [a[ar][k] for k in range(4)]
            rows.append(row + [a[3][1], c[r * 2], c[r * 2 + 1], a[3][2], a[3][3]])
        std = [0, 1, 2, 3, 4]
        end = [13, 14, 15, 16, 17]
        at = {"quyen": [5, 7, 7, 8], "kiem": [5, 6, 7, 8], "kiem0": [9, 10, 11, 12], "dao": [5, 6, 7, 8], "thuong": [5, 7, 7, 7], "cung": [7, 7, 7, 7], "truong": [6, 6, 7, 7]}
        return rows, {k: std + v + end for k, v in at.items()}
    d = NGUON_THAN + body + "/"
    im = lambda n: cells(Image.open(d + n).convert("RGBA"), 64, 64)
    s, c, f = im("than.png"), im("cast.png")[0], im("fall.png")[0]
    rows = [s[r][:6] + [c[r * 2], c[r * 2 + 1], f[0], f[1]] for r in range(3)]
    m = [0, 0, 1, 0, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9]
    return rows, {k: m for k in KINDS}


GRIP = {"kiem": (7, 25), "dao": (6, 26), "thuong": (9, 23), "cung": (13, 16), "truong": (11, 21)}
SC = {"kiem": 1.0, "dao": 1.0, "thuong": 1.25, "cung": 1.0, "truong": 1.1}


def draws(body, kind, mp):
    """Chỗ đặt vũ khí cho 14 khung x 3 hướng: [khung thân, lớp, góc, x tay, y tay, x cầm, y cầm, cỡ].
    Lớp 0 không vẽ, 1 dưới thân, 2 trên thân. Khớp với hero() ở chung.py và build_body() ở than.py."""
    out = []
    for r in range(3):
        by = [(32, 44), (27, 43), (32, 44)][r]
        ab = [-128, -122, -52][r]
        back = lambda dy: [2 if r == 2 else 1, ab, by[0], by[1] + dy, 16, 16, 1]
        row = [[0]] * 14
        wear = kind != "quyen"
        for i in (0, 1, 2, 3, 4, 9, 10, 11):
            row[i] = back(-1 if 1 <= i <= 4 else 0) if wear else [0]
        if body == "hiep_khach":
            P = H[r]
            q = lambda k, ang=None, un=False, g=GRIP.get(kind), dx=0, dy=0: [1 if un else 2, P[k][2] if ang is None else ang, P[k][0] + dx, P[k][1] + dy, *g, SC[kind]]
            if kind in ("dao", "kiem"):
                at = [q(k) for k in range(4)]
            elif kind == "thuong":
                g2 = [90, 0, -62][r]
                d = [(0, 1), (1, 0), (0.5, -0.9)][r]
                at = [q(0, [90, 0, -90][r], True, (19, 13)), q(2, g2, False, (9, 23)), q(2, g2, False, (9, 23), d[0] * 3, d[1] * 3), q(2, g2, False, (13, 19))]
            elif kind == "cung":
                f = [90, 0, -37][r]
                at = [q(2, f + 90, g=(12, 12)), q(2, f + 90, g=(12, 12), dx=-1), q(2, f + 90, g=(12, 12)), q(2, f + 90, g=(12, 12))]
            elif kind == "truong":
                at = [q(1, [-60, -75, -110][r]), q(1, [-40, -50, -130][r]), q(2, [60, -28, -60][r]), q(2, [60, -28, -60][r])]
            else:
                at = [[0]] * 4
        else:
            h = TAY[body][r]
            (wx, wy), (fx, fy), (sx, sy), left = h["wind"], h["front"], h["strike"], h["left"]
            g0 = GRIP.get(kind)
            hand = lambda ang, x, y, g=g0, un=False: [1 if un else 2, ang, x, y, *g, SC[kind]]
            if kind in ("kiem", "dao"):
                w = [(-125, -100), (-125, -95), (-115 if not left else -65, -85 if not left else -95)][r]
                s = [(55, 85), (-18, 22), (-65, -35) if not left else (-125, -155)][r]
                if (body == "cam_nu" and r in (0, 1)) or (body in ("vo_tang", "tuyet_nu") and r == 2):
                    w = (-55, -35)
                un = r == 2 and not left
                at = [hand(w[0], wx, wy, un=un), hand(w[1], wx, wy, un=un), hand(s[0], sx, sy), hand(s[1], sx, sy)]
            elif kind == "thuong":
                a = [85, 0, -115 if left else -62][r]
                at = [hand(a, fx, fy, (17, 15), r == 2), hand(a, fx, fy, (15, 17), r == 2), hand(a, sx, sy, (9, 23)), hand(a, sx, sy, (11, 21))]
            elif kind == "cung":
                a = [180, 90, 20 if left else -15][r]
                at = [hand(a, fx, fy), hand(a, fx - (0 if left else 1), fy), hand(a, sx, sy), hand(a, sx, sy)]
            elif kind == "truong":
                w = [-78, -82, -105 if left else -85][r]
                s = [48, -28, -120 if left else -60][r]
                at = [hand(w, wx, wy, (13, 19), r == 2), hand(w + 12, wx, wy, (13, 19), r == 2), hand(s, sx, sy, (11, 21)), hand(s + 10, sx, sy, (11, 21))]
            else:
                at = [[0]] * 4
        row[5:9] = at
        out.append([[mp[i], *row[i]] for i in range(14)])
    return out


HX = lambda *a: [tuple(int(h[i : i + 2], 16) for i in (0, 2, 4)) for h in a]
TOI = HX("201d31", "333049", "505069")
NAU = HX("461631", "613629", "945332", "c58345")
# khung chấm lại mắt cho rõ (T40); khung đứng của hiệp khách đã vẽ sẵn
MAT_KHUNG = {b: (1, 2, 3, 4, 5, 6, 7, 8) if b == "hiep_khach" else (0, 1, 2, 3, 4) for b in BODIES}
# giày: mấy dòng cuối, những màu nào; đai: những màu nào trong khoảng eo
GIAY_DAI = {
    "hiep_khach": (11, TOI, HX("613629", "945332", "c58345", "f3b854")),
    "vo_tang": (5, TOI + HX("77768a", "a4a1ac", "d2ced0"), HX("461631", "771e32", "aa2831")),
    "anh_ve": (5, TOI, HX("613629", "945332", "c58345", "f3b854")),
    "cam_nu": (3, TOI + NAU, HX("613629", "945332", "c58345")),
    "tuyet_nu": (2, TOI + HX("77768a", "29586a", "367980"), HX("c58345", "f3b854", "945332")),
    "liep_nu": (11, NAU, HX("613629", "945332", "c58345", "f3b854")),
    "nu_tuong": (9, TOI + HX("613629", "945332"), HX("945332", "c58345", "f3b854", "613629")),
}
# dáng tay giấu trong ống áo thì không có nhóm bàn tay
CO_TAY = {"hiep_khach", "vo_tang", "anh_ve", "liep_nu", "nu_tuong"}
MAU_TAY = HX("f29474", "ffbe91")
# váy trong màu trắng có bóng hồng: đổi màu áo thì đổi luôn bóng cho khỏi giống màu da
VAY_LOT = {"cam_nu": HX("ffbe91", "fff1d7", "f3b854")}
# chỉnh thêm trên bảng nhóm màu của phần A: ảnh vệ có đuôi tóc xám, tuyết nữ áo và tóc cùng màu xám nên chia theo dòng, liệp nữ quần tối
NHOM = {b: {**g, "vung": dict(g["vung"])} for b, g in NHOM_MAU_DANG.items()}
NHOM["anh_ve"]["toc"] = ["#201d31", "#333049", "#505069", "#77768a"]
NHOM["anh_ve"]["vung"]["toc"] = {"y_tu": 0.0, "y_den": 0.3}
NHOM["tuyet_nu"]["ao"] = ["#505069", "#77768a", "#a4a1ac", "#d2ced0"]
NHOM["liep_nu"]["vung"]["toc"] = {"y_tu": 0.0, "y_den": 0.72}
TOC_TUYET = [0.4, 0.42, 0.6]


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def palettes(body, rows):
    """Bảng màu gốc của từng nhóm và mọi màu đổi được. Hiệp khách mặc áo Ma tu, Yêu tu thì giữ đúng phép đổi sắc của atlas cũ."""
    g = NHOM[body]
    src = {TOC: [hex_to_rgb(h) for h in g.get("toc", [])], AO: [hex_to_rgb(h) for h in g["ao"]], PHU: [], DA: [hex_to_rgb(h) for h in g["da"]]}
    dst = {k: [src[k]] for k in src}
    if body == "hiep_khach":
        px = np.unique(np.concatenate([np.array(f).reshape(-1, 4) for r in rows for f in r]), axis=0)
        px = px[px[:, 3] > 0]
        one = Image.fromarray(px[None].astype("uint8"))
        new = [np.array(hue(one, _HERO_ORG[k]))[0] for k in (1, 2)]
        ao, phu = [], []
        for i, c in enumerate(px):
            if (new[0][i] != c).any():
                r, gg, b = map(int, c[:3])
                (phu if r > b and r > gg else ao).append(i)
        for k, ids in ((AO, ao), (PHU, phu)):
            ids.sort(key=lambda i: lum(px[i]))
            src[k] = [tuple(map(int, px[i][:3])) for i in ids]
            dst[k] = [src[k]] + [[tuple(map(int, n[i][:3])) for i in ids] for n in new]
    for k, bang in ((TOC, BANG_TOC), (AO, BANG_AO), (DA, BANG_DA)):
        if not src[k]:
            continue
        for e in bang[len(dst[k]) :]:
            if k == DA:
                dst[k].append(sample_skin_ramp(e["dai"], ["#%02x%02x%02x" % c for c in src[k]]))
            elif k == AO and body == "hiep_khach":
                base = [hex_to_rgb(h) for h in g["ao"]]
                ramp = sample_ramp(e["dai"], len(base))
                dst[k].append([ramp[min(range(len(base)), key=lambda j: abs(lum(base[j]) - lum(c)))] for c in src[k]])
            else:
                dst[k].append(sample_ramp(e["dai"], len(src[k])))
    return src, dst


def comps(m):
    h, w = m.shape
    seen = np.zeros_like(m)
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]:
            continue
        st, c = [(y, x)], []
        seen[y, x] = True
        while st:
            cy, cx = st.pop()
            c.append((cy, cx))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        st.append((ny, nx))
        yield c


def mask(body, im, src, r, k, n, cx):
    """Mặt nạ nhóm của một khung: R là nhóm, G là thứ tự màu trong nhóm"""
    a = np.array(im.convert("RGBA")).astype(int)
    vis = a[..., 3] > 0
    out = np.zeros(a.shape, "uint8")
    vung = NHOM[body]["vung"]
    which = lambda cs: [(i, (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2]) & vis) for i, c in enumerate(cs)]

    def put(grp, m, cs):
        for i, q in which(cs):
            z = q & m
            out[z] = (grp, i, 0, 255)

    full = np.ones_like(vis)
    lie = k == n - 1
    hexes = lambda cs: ["#%02x%02x%02x" % c for c in cs]
    if body == "tuyet_nu":
        vung = {**vung, "toc": {"y_tu": 0.0, "y_den": TOC_TUYET[r]}}
    toc = region_mask(vis, None if lie else vung.get("toc"), a, None)
    put(AO, full, src[AO])
    if src[TOC]:
        put(TOC, toc, src[TOC])
    if src[PHU]:
        put(PHU, full, src[PHU])
    ys, xs = np.nonzero(vis)
    y0, y1 = ys.min(), ys.max()
    span = y1 - y0
    rows_ = np.arange(64)[:, None] * np.ones((1, 64), int)
    if span > 26:
        rule, giay, dai = GIAY_DAI[body]
        eo = (rows_ >= y0 + span * 0.48) & (rows_ <= y0 + span * (0.6 if body == "nu_tuong" else 0.66))
        if body == "cam_nu":
            eo &= np.abs(np.arange(64)[None, :] - cx) <= 4
        put(DAI, eo, dai)
        put(GIAY, rows_ > y1 - rule, giay)
    face = region_mask(vis, vung.get("da"), a, hexes(src[DA]))
    tay = np.zeros_like(vis)
    if body in CO_TAY and span > 26:
        # bàn tay: cụm màu da nhỏ nằm ngoài mặt
        sk = np.zeros_like(vis)
        for _, q in which(MAU_TAY):
            sk |= q
        # võ tăng để trần cánh tay: đứng và đi thì bàn tay ngang đùi, vung tay thì là cụm da nằm xa giữa thân
        tran = body == "vo_tang"
        if not tran:
            sk &= ~face
        for c in comps(sk):
            cy = np.mean([p[0] for p in c])
            cao = (cy - y0) / span
            xa = abs(np.mean([p[1] for p in c]) - xs.mean())
            if (4 <= len(c) <= 20 and cao < 0.72 and (cao > 0.55 if k < 3 else xa > 11)) if tran else 3 <= len(c) <= 16 and cy > y0 + span * (0.38 if k in (0, 1, 2) or body != "hiep_khach" else 0.0) and cy < y0 + span * 0.82:
                m = np.zeros_like(vis)
                for p in c:
                    m[p] = True
                tay |= m
    if body in VAY_LOT:
        put(LOT, ~face & (rows_ > y0 + span * 0.4), VAY_LOT[body])
    put(DA, face, src[DA])
    put(TAYAO, tay, src[DA])
    return Image.fromarray(out)


# binh khí trấn phái đổi màu từ bộ Jade Pass (T47)
TRAN_KHAC = ("spear_quan", "spear_trieu", "staff_tich", "staff_but", "bow_no")


def icon32(n):
    """Hình vũ khí trong ô 32x32 gốc, kể cả bản đổi màu của ve_do.py và bản tự vẽ của ve_binh.py"""
    if n in ve_binh.BINH or n in ve_binh.TRAN_PHAI:
        return ve_binh.hinh(n)
    if n in TRAN_KHAC:
        im = ve_huyen.tran_phai(L)[n]
        # nỏ bắn về phía đầu nỏ (góc phải trên), cung bắn về phía lưng cung (góc trái trên): xoay cho cùng hướng
        return im.transpose(Image.Transpose.ROTATE_90) if n == "bow_no" else im
    where = {"sword": "sword.png", "dao": "dao.png", "spear": "spear.png", "bow": "arms/bow.png", "staff": "arms/staff.png"}
    alt = {a: (s_, f) for a, s_, f in ve_do.ALT}
    base, f = alt.get(n, (n, None))
    im = L(where[base])
    if f is None:
        return im
    bb = im.getbbox()
    o = Image.new("RGBA", im.size)
    o.paste(f(im.crop(bb)), bb[:2])
    return o


ICONS = [b + s_ for b in ("sword", "dao", "spear", "bow", "staff") for s_ in ("", "2", "3")] + list(ve_binh.BINH) + list(ve_binh.TRAN_PHAI) + list(TRAN_KHAC)


def xuat():
    os.makedirs(RA, exist_ok=True)
    dau = json.load(open(os.path.join(G, "dau.json"), encoding="utf-8"))
    out = {"dang": {}, "do": {}}
    for b in BODIES:
        rows, mp = frames(b)
        n = len(rows[0])
        src, dst = palettes(b, rows)
        sh = Image.new("RGBA", (n * 64, 6 * 64))
        for r in range(3):
            for k in range(n):
                if k >= n - 2 and r:
                    continue
                f = rows[r][k].convert("RGBA")
                if k in MAT_KHUNG[b]:
                    f = cham_mat(f, b, r, k, dau[b][r][0], dau[b][r][k])
                sh.paste(f, (k * 64, r * 64))
                sh.paste(mask(b, f, src, r, k, n, (dau[b][r][k] or dau[b][r][0])[0]), (k * 64, (r + 3) * 64))
        luu_bang_mau(sh, os.path.join(RA, b + ".png"))
        hexs = lambda l: "".join("%02x%02x%02x" % tuple(c) for c in l)
        out["dang"][b] = {
            "n": n,
            "mau": {str(k): [hexs(x) for x in v] for k, v in dst.items() if v[0]},
            "tay": {k: draws(b, "kiem" if k == "kiem0" else k, m) for k, m in mp.items()},
            "dau": dau[b],
        }
    from do_huyen import SPR as SPR_HUYEN
    from do_mac import SPR

    import ve_lung

    # hàng trên là vũ khí và món nhỏ, hàng dưới là món đeo lưng (T42), kèm số dòng từ mép trên tới điểm vai
    nho = {k: im for k, im in ve_lung.SPR.items() if k not in ve_lung.NEO}
    spr = [(k, icon32(k)) for k in ICONS] + list(SPR.items()) + list(SPR_HUYEN.items()) + list(nho.items())
    lung = [(k, ve_lung.SPR[k]) for k in ve_lung.NEO]
    W = max(sum(im.width for _, im in l) for l in (spr, lung))
    sh = Image.new("RGBA", (W, 32 + max(im.height for _, im in lung)))
    for y, l in ((0, spr), (32, lung)):
        x = 0
        for k, im in l:
            sh.paste(im, (x, y))
            out["do"][k] = [x, y, im.width, im.height] + ([ve_lung.NEO[k]] if k in ve_lung.NEO else [])
            x += im.width
    # điểm trong suốt cho về 0 hết, để bản đọc trong trình duyệt và trong bài kiểm giống nhau
    a = np.array(sh)
    a[a[..., 3] == 0] = 0
    Image.fromarray(a).save(os.path.join(RA, "do.png"), optimize=True)
    t = json.dumps(out, separators=(",", ":"), ensure_ascii=False)
    open(os.path.join(RA, "than.json"), "w", encoding="utf-8", newline="").write(t)
    print("than.json", len(t))
    for f in sorted(os.listdir(RA)):
        print(f, os.path.getsize(os.path.join(RA, f)))


def soi_nhom(body, path):
    """Tô mỗi nhóm một màu để soi mặt nạ"""
    im = Image.open(os.path.join(RA, body + ".png"))
    a = np.array(im)
    h = a.shape[0] // 2
    c = {1: (90, 160, 255), 2: (255, 200, 60), 3: (255, 90, 90), 4: (255, 150, 200), 5: (90, 255, 120), 6: (255, 0, 255), 7: (0, 255, 255)}
    o = a[:h].copy()
    for k, v in c.items():
        m = a[h:, :, 0] == k
        o[m, :3] = (np.array(v) * 0.75 + o[m, :3] * 0.25).astype("uint8")
    bg = Image.new("RGBA", (im.width, h * 2), (70, 74, 84, 255))
    bg.alpha_composite(Image.fromarray(a[:h]))
    bg.alpha_composite(Image.fromarray(o), (0, h))
    bg.resize((bg.width * 3, bg.height * 3), 0).convert("RGB").save(path)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--soi", default=None, help="Thư mục xuất ảnh soi mặt nạ nhóm màu")
    a = ap.parse_args()
    xuat()
    if a.soi:
        for b in BODIES:
            soi_nhom(b, os.path.join(a.soi, "nhom-" + b + ".png"))
