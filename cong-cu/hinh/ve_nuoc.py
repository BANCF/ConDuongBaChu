"""Mặt nạ nước, dung nham, biển mây của từng tấm nền (T73, docs/80): public/assets/nen/nuoc/<khu>.webp và src/data/nuoc.ts.

Chạy: python -X utf8 cong-cu/hinh/ve_nuoc.py [thư mục xem thử]. Đọc bảng màu ở src/data/chat-dat.ts, so màu từng điểm của tấm nền.
Mặt nạ bằng 1/4 tấm nền, mỗi điểm là khoảng cách tới bờ: 128 là đúng bờ, lớn hơn là trong lòng nước, hết cỡ 255 là cách bờ XA điểm ảnh.
"""

import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__)) + "/../.."
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tach_nen import khoi_lien  # noqa: E402
from tep_nuoc import doc_nuoc

XA = 48  # điểm ảnh tấm nền
BO = ("hs_kinh", "bt_dong")  # mặt muối gương, vách hang băng: không phải nước
SANG = dict(bt_nhai=0.24)  # khu có cổng đá nằm trong phần bị chặn: chỗ sáng hơn chừng này là đá
DAU = """// Mặt nước, dung nham, biển mây sống (T73, docs/80): khu nào có, loại gì, bốn màu từ tối tới sáng. Do cong-cu/hinh/ve_nuoc.py ghi ra.
export type LoaiMat = 'nuoc' | 'lua' | 'may';

export const MAT_NUOC: Readonly<Record<string, { loai: LoaiMat; mau: readonly [number, number, number, number] }>> = {
"""
RIA = 150  # bề dày phần rìa tối của tấm nền
GO = [0x593A24, 0x764E31, 0x91633F]


def rgb(c):
    return np.array([c >> 16 & 255, c >> 8 & 255, c & 255], np.float32) / 255


def doan(a, cs):
    """Bình phương khoảng cách màu tới đường gấp khúc qua các màu cs"""
    if not cs:
        return np.full(a.shape[:2], 9, np.float32)
    p = [rgb(c) for c in cs]
    if len(p) == 1:
        p = p * 2
    m = None
    for x, y in zip(p, p[1:]):
        d = y - x
        t = np.clip(((a - x) @ d) / max(float(d @ d), 1e-6), 0, 1)
        q = ((a - x - t[..., None] * d) ** 2).sum(-1)
        m = q if m is None else np.minimum(m, q)
    return m


def mo(m, r):
    """Trung bình ô vuông cạnh 2r+1"""
    n = 2 * r + 1
    p = np.pad(m, ((r + 1, r), (r + 1, r)), "edge").cumsum(0).cumsum(1)
    return (p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n]) / (n * n)


def cach(m, xa):
    """Khoảng cách Euclid (điểm ảnh) từ mỗi điểm trong m tới điểm ngoài gần nhất, chặn ở xa"""
    BIG = 1e4
    h, w = m.shape
    d = np.where(m, BIG, 0.0).astype(np.float32)
    for x in range(1, w):
        d[:, x] = np.minimum(d[:, x], d[:, x - 1] + 1)
    for x in range(w - 2, -1, -1):
        d[:, x] = np.minimum(d[:, x], d[:, x + 1] + 1)
    d2 = np.minimum(d, xa + 1) ** 2
    o = d2.copy()
    for k in range(1, xa + 1):
        o[k:] = np.minimum(o[k:], d2[:-k] + k * k)
        o[:-k] = np.minimum(o[:-k], d2[k:] + k * k)
    return np.minimum(np.sqrt(o), xa)


def bo_nho(m, it):
    """Bỏ khối liền nhỏ hơn `it` điểm"""
    nh = khoi_lien(m)
    dt = np.bincount(nh.ravel())
    dt[0] = 0
    return dt[nh] >= it


def luoi(k, hinh):
    h, w = hinh
    gh, gw = (h + 7) // 8, (w + 7) // 8
    b = np.unpackbits(doc_nuoc(f"{G}/public/assets/nen/{k}.nuoc"))[: gh * gw].reshape(gh, gw)
    return b.repeat(8, 0).repeat(8, 1)[:h, :w] > 0


# Vực, biển mây: không có màu nước, lấy phần lưới chặn nối tới rìa bản đồ. Số là bề cao vách đá dưới mép đảo (điểm ảnh).
MAY = dict(pc_do=96, pc_ruong=108, pc_dien=92, pc_loi=100, pc_nhai=92, bt_vuc=56, hc_uyen=56, tl_dai=56, bt_nhai=30,
           bc_kiem_trung=20, bc_cu_kinh=30, bc_sa_tang=20, bc_than_lau=14, bc_bang_tinh=20, bc_huyet_nguyet=24, bt_dinh=44)


def mat_may(k, a):
    chan = luoi(k, a.shape[:2])
    dat = ~chan
    # mép đảo kéo xuống thêm phần vách
    d = dat.copy()
    for y in range(1, MAY[k] + 1):
        d[y:] |= dat[:-y]
    m = mo((~d).astype(np.float32), 6) > 0.5
    if k in SANG:
        da = bo_nho(mo(a.mean(-1), 4) > SANG[k], 24000)
        m &= mo(da.astype(np.float32), 14) < 0.02
    m = bo_nho(m, 20000)
    if not m.any():
        return None, None
    px = a[m][:: max(1, int(m.sum()) // 60000)]
    px = px[np.argsort(px.sum(-1))]
    mau = [px[int(len(px) * q) : int(len(px) * q) + max(1, len(px) // 50)].mean(0) for q in (0.04, 0.35, 0.7, 0.95)]
    return m, [int(round(c[0] * 255)) << 16 | int(round(c[1] * 255)) << 8 | int(round(c[2] * 255)) for c in mau]


def mat_nuoc(k, a, mau):
    w = sorted(mau["w"], key=lambda c: rgb(c).sum())
    lua = rgb(mau["w"][1])[0] > 0.6 and rgb(mau["w"][1])[2] < 0.35
    khac = np.minimum.reduce([doan(a, mau["g"]), doan(a, mau["d"]), doan(a, mau["s"]), doan(a, GO)])
    # màu sáng nhất của nước là bọt, dễ lẫn với tuyết: chỉ tính khi sát chỗ chắc chắn là nước
    chac = doan(a, w[:-1]) + (0.0004 if not lua else 0) < np.minimum(khac, 0.006 if not lua else 0.03)
    nuoc = doan(a, w) < np.minimum(khac * 1.5 + 0.0005, 0.02 if not lua else 0.05)
    chac = bo_nho(mo(chac.astype(np.float32), 2) > 0.5, 260)
    m1 = chac | (nuoc & (mo(chac.astype(np.float32), 5) > 0.12))
    m1 = mo(m1.astype(np.float32), 2) > 0.5
    # lưới chặn đi 8 điểm của khu (gồm cả nước) làm rào: ngoài lưới thì chắc chắn không phải nước
    chan = luoi(k, m1.shape)
    if lua:
        # vỏ đá đen nổi trên dung nham cũng là dung nham
        m1 = m1 | (chan & (mo(m1.astype(np.float32), 16) > 0.22))
    m1 &= mo(chan.astype(np.float32), 10) > 0.02
    # rìa tấm nền tối dần nên màu lệch hẳn: cả cột từ rìa vào đều bị chặn và hàng RIA là nước thì cả cột là nước
    for ax, sau in ((0, 0), (0, 1), (1, 0), (1, 1)):
        q = np.flip(m1, ax) if sau else m1
        c = np.flip(chan, ax) if sau else chan
        q, c = (q, c) if ax == 0 else (q.T, c.T)
        cot = q[RIA] & c[:RIA].all(0)
        q[:RIA][:, cot] = True
    m1 = ~bo_nho(~m1, 160 if not lua else 900)
    m1 = bo_nho(m1, 700)
    chon = [w[round(i * (len(w) - 1) / 3)] for i in range(4)]
    return (m1, chon, lua) if m1.mean() > 0.003 else (None, None, lua)


def lam(viec):
    k, mau, xem = viec
    a = np.asarray(Image.open(f"{G}/public/assets/nen/{k}.webp").convert("RGB")).astype(np.float32) / 255
    a = np.dstack([mo(a[..., i], 1) for i in range(3)])
    if k in MAY:
        m1, chon = mat_may(k, a)
        loai = "may"
    else:
        m1, chon, lua = mat_nuoc(k, a, mau)
        loai = "lua" if lua else "nuoc"
    if m1 is None:
        return None
    d = np.where(m1, cach(m1, XA), -cach(~m1, XA))
    h, wd = d.shape
    q = d[: h // 4 * 4, : wd // 4 * 4].reshape(h // 4, 4, wd // 4, 4).mean((1, 3))
    q = mo(q, 2)  # lưới chặn 8 điểm để lại bậc thang ở bờ: làm mềm
    v = np.clip(128 + q / XA * 127, 0, 255).astype(np.uint8)
    f = f"{G}/public/assets/nen/nuoc/{k}.webp"
    Image.fromarray(v, "L").convert("RGB").save(f, "WEBP", quality=88, method=6)
    if xem:
        b = (a * 255).astype(np.uint8)
        b[m1] = (b[m1] * 0.4 + np.array([255, 0, 255]) * 0.6).astype(np.uint8)
        Image.fromarray(b).resize((wd // 4, h // 4)).save(f"{xem}/{k}.png")
    print(k, loai, round(float(m1.mean()), 3), os.path.getsize(f) // 1024, "KB", flush=True)
    return k, loai, chon


def main():
    s = open(G + "/src/data/chat-dat.ts", encoding="utf-8").read()
    os.makedirs(G + "/public/assets/nen/nuoc", exist_ok=True)
    xem = sys.argv[1] if len(sys.argv) > 1 else None
    chi = sys.argv[2:]
    viec = []
    for m in re.finditer(r"^  (\w+): \{(.*?)^  \}", s, re.S | re.M):
        mau = {q: [int(x, 16) for x in re.findall(r"0x[0-9a-f]+", re.search(rf"\b{q}: \[([^\]]*)\]", m[2])[1])] for q in "gdsw"}
        if (mau["w"] or m[1] in MAY) and m[1] not in BO:
            viec.append((m[1], mau, xem))
    viec += [(k, None, xem) for k in MAY if k not in [v[0] for v in viec]]
    viec = [v for v in viec if not chi or v[0] in chi]
    f = G + "/src/data/nuoc.ts"
    cu = dict(re.findall(r"^  (\w+): (\{.*\}),$", open(f, encoding="utf-8").read(), re.M)) if chi and os.path.exists(f) else {}
    with ProcessPoolExecutor(int(os.environ.get("LUONG", 3))) as ex:
        for r in ex.map(lam, viec):
            if r:
                k, loai, c = r
                cu[k] = "{ loai: '%s', mau: [%s] }" % (loai, ", ".join("0x%06x" % x for x in c))
    with open(f, "w", encoding="utf-8", newline="\n") as o:
        o.write(DAU + "".join(f"  {k}: {v},\n" for k, v in sorted(cu.items())) + "};\n")
    print(len(cu), "khu")


if __name__ == "__main__":
    main()
