"""Rút ảnh dựng khối của tọa kỵ (T59) thành tranh nét cao: giữ nét mịn, thêm viền tối trong và ngoài, thu về hai lần cỡ cảnh.

min_(): một khung màu và khung mã, độ sâu -> (ảnh RGBA cỡ gấp đôi cảnh). Khác diem.py (ép ra điểm ảnh cho yêu thân).
"""
import numpy as np
from PIL import Image, ImageFilter

NET = np.array([26, 16, 30], np.float32) / 255


def _quanh(a, k):
    return [np.roll(a, (y, x), (0, 1)) for y, x in ((0, k), (0, -k), (k, 0), (-k, 0), (k, k), (k, -k), (-k, k), (-k, -k))]


def chieu(p, o):
    """điểm ảnh (cỡ cảnh) của một điểm trong toạ độ thú"""
    d = np.array(p) - np.array(o["C"])
    M = np.array(o["M"]).reshape(3, 3)
    return o["w"] / 2 + d @ M[0] / o["dv"], o["h"] / 2 - d @ M[1] / o["dv"]


def truoc(ma, o, ss=6, ra=2, le=2.5):
    """độ phủ 0..1 của phần thân nằm gần người xem hơn chỗ ngồi: phần này vẽ đè lên người cưỡi"""
    B = np.asarray(ma.convert("RGBA")).astype(np.float32) / 255
    m = B[..., 3] > 0.5
    t = B[..., 1] * 64 + np.round(B[..., 2] * 8) * 64
    M = np.array(o["M"]).reshape(3, 3)
    H, W = m.shape
    px = (np.arange(W) + 0.5 - W / 2) * o["dv"] / ss
    py = (H / 2 - np.arange(H) - 0.5) * o["dv"] / ss
    P = np.array(o["C"]) + px[None, :, None] * M[0] + py[:, None, None] * M[1] + (160 - t)[..., None] * M[2]
    n = np.array([M[2][0], 0, M[2][2]])
    n /= np.linalg.norm(n)
    k = m & ((P - np.array(o["ghe"])) @ n > le)
    for _ in range(4):
        k = np.logical_or.reduce([k, *[q & ~m for q in _quanh(k, 1)]]) if _ < 3 else k
    f = ss // ra
    h, w = H // f, W // f
    return k[: h * f, : w * f].reshape(h, f, w, f).mean((1, 3))


def min_(mau, ma, ss=6, ra=2):
    A = np.asarray(mau.convert("RGBA")).astype(np.float32) / 255
    B = np.asarray(ma.convert("RGBA")).astype(np.float32) / 255
    m = A[..., 3] > 0.5
    sau = np.where(m, B[..., 1] * 64 + np.round(B[..., 2] * 8) * 64, 1e3)
    c = A[..., :3].copy()
    # viền trong: nằm sau điểm kề một quãng thì tối dần
    toi = np.zeros(m.shape, np.float32)
    for k in (1, 2):
        for s in _quanh(sau, k):
            toi = np.maximum(toi, np.where(m & (s < 900), np.clip((sau - s - 1.6) / 4, 0, 1), 0) * (1 if k == 1 else 0.75))
    c = c * (1 - 0.72 * toi)[..., None] + NET * (0.3 * toi)[..., None]
    # viền ngoài: nở mặt nạ
    no = m.copy()
    for _ in range(3):
        no = np.logical_or.reduce([no, *_quanh(no, 1)])
    ngoai = no & ~m
    c[ngoai] = NET
    al = no.astype(np.float32)
    H, W = m.shape
    f = ss // ra
    h, w = H // f, W // f
    q = lambda x: x[: h * f, : w * f].reshape(h, f, w, f, -1).mean((1, 3))
    a2 = q(al)[..., 0]
    c2 = q(c * al[..., None]) / np.maximum(a2, 1e-4)[..., None]
    x = np.clip(c2, 0, 1)
    # tươi và đậm hơn một chút cho khớp tranh nhân vật
    xam = x.mean(-1, keepdims=True)
    x = np.clip(xam + (x - xam) * 1.18, 0, 1)
    im = Image.fromarray(np.dstack([np.round(x * 255), np.round(a2 * 255)]).astype(np.uint8), "RGBA")
    r = im.convert("RGB").filter(ImageFilter.UnsharpMask(1.1, 70, 2))
    r.putalpha(im.getchannel("A"))
    return r
