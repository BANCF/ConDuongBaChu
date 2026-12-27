# Đóng năm khung danh hiệu vẽ bằng bộ tạo ảnh (T108, docs/115): cắt tờ nền xám thành năm biển, rút ngắn khúc giữa vì game tự giãn.
# python cong-cu/hinh/dong_hieu.py <tờ hk_1, năm biển xếp dọc> [thư mục ra]; in ra bảng HIEU_KHUNG để dán vào src/data/danh-hieu.ts
import os
import sys

import numpy as np
from PIL import Image

from tach_nen import khoi_lien

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
CAO = 96
GIUA = 24


def tach(a):
    """Tách nền xám đều: tô loang từ viền, mép tính độ trong theo độ khác nền"""
    v = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    nen = np.median(v, 0)
    khac = np.abs(a - nen).max(-1)
    nh = khoi_lien(khac < 0.06)
    vien = np.unique(np.concatenate([nh[0], nh[-1], nh[:, 0], nh[:, -1]]))
    ngoai = np.isin(nh, vien[vien > 0])
    # khoảng xám lọt giữa hoa văn cũng là nền
    dt = np.bincount(nh.ravel())
    ngoai |= (dt[nh] > 60) & (nh > 0) & (khac < 0.035)
    p = np.pad(ngoai, 1)
    gan = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    al = np.where(gan, np.clip((khac - 0.04) / 0.22, 0, 1), 1)
    e = np.maximum(al, 0.15)[..., None]
    mau = np.where(gan[..., None], np.clip((a - (1 - al[..., None]) * nen) / e, 0, 1), a)
    return np.dstack([mau, al]).astype(np.float32)


def hang(t):
    """Năm dải ngang có hình, từ trên xuống"""
    co = (t[..., 3] > 0.3).sum(1) > t.shape[1] * 0.04
    d = np.flatnonzero(np.diff(np.concatenate([[0], co.astype(int), [0]])))
    l = [(a, b) for a, b in zip(d[::2], d[1::2]) if b - a > t.shape[0] * 0.03]
    # tua, lông vũ rời khỏi biển thì nhập vào dải gần nhất
    while len(l) > 5:
        i = min(range(len(l) - 1), key=lambda k: l[k + 1][0] - l[k][1])
        l[i : i + 2] = [(l[i][0], l[i + 1][1])]
    assert len(l) == 5, l
    return l


def dau_bien(t):
    """Bề rộng đầu biển: từ mép trái tới chỗ cột ảnh bắt đầu giống hệt cột giữa"""
    n = t.shape[1]
    # đá quý gắn giữa thân thì so với cột ở một phần ba
    mau = np.median(t[:, int(n * 0.36) : int(n * 0.42)], 1)
    lech = np.abs(t[:, : n // 2] - mau[:, None]).mean((0, 2))
    xa = np.flatnonzero(lech[: int(n * 0.36)] > 0.045)
    return (xa.max() + 1 if len(xa) else 0) + 4, mau


def main():
    a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.float32) / 255
    ra = sys.argv[2] if len(sys.argv) > 2 else os.path.join(GOC, "public", "assets", "hinh", "hieu")
    os.makedirs(ra, exist_ok=True)
    t = tach(a)
    for ph, (y0, y1) in enumerate(hang(t)):
        o = t[y0:y1]
        x = np.flatnonzero((o[..., 3] > 0.3).sum(0) > 2)
        o = o[:, x.min() : x.max() + 1]
        dau, giua = dau_bien(o)
        # hai đầu đối xứng: lấy đầu trái, lật sang phải; khúc giữa là một cột trải ra
        trai = o[:, :dau]
        g = np.repeat(giua[:, None], round(GIUA * o.shape[0] / CAO), 1)
        b = np.concatenate([trai, g, trai[:, ::-1]], 1)
        k = CAO / b.shape[0]
        w, d = round(b.shape[1] * k), round(dau * k)
        p = np.dstack([b[..., :3] * b[..., 3:], b[..., 3]])
        im = np.stack([np.asarray(Image.fromarray(p[..., c]).resize((w, CAO), Image.LANCZOS)) for c in range(4)], -1)
        al = np.clip(im[..., 3:], 0, 1)
        mau = np.where(al > 0.004, im[..., :3] / np.maximum(al, 0.004), 0)
        f = os.path.join(ra, f"hieu_{ph}.webp")
        Image.fromarray((np.clip(np.concatenate([mau, al], -1), 0, 1) * 255 + 0.5).astype(np.uint8)).save(f, quality=90, alpha_quality=90, method=6)
        # tim dòng chữ: giữa phần đặc của khúc giữa
        dac = np.flatnonzero(giua[:, 3] > 0.5)
        print(f"  {{ w: {w}, h: {CAO}, dau: {d}, tim: {round((dac.min() + dac.max()) / 2 * k)} , than: {round((dac.max() - dac.min()) * k)} }},  // {ph}: {os.path.getsize(f)} byte")


main()
