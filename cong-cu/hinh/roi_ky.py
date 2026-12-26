"""Cho một bức tranh vẽ sẵn biết chạy (T59, docs/87): uốn từng chân, đuôi, cánh, đầu theo khớp xương ngay trên tranh, không vẽ thêm nét nào.

Dùng cho con thú mới có một tranh nhìn nghiêng. Khớp xương của từng con ghi ở roi_ky.json, đơn vị là điểm ảnh của tranh gốc.
Gọi từ yeu3d/dong_ky.py, hoặc chạy riêng để xem thử: python cong-cu/hinh/roi_ky.py <thư mục tranh, có roi-<con>.webp> <tờ xem.png> <con>...
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tach_nen import hop, khoi_lien, net, thu  # noqa: E402

BO = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "roi_ky.json"), encoding="utf-8"))
# góc từng khớp theo bốn pha của một bước: vươn tới, chống, đạp lùi, co lên (dương là bàn chân đưa về trước)
CHAN = {
    "ngua_truoc": [(27, 2, 0), (0, 0, 0), (-25, -6, -22), (14, -66, -34)],
    "ngua_sau": [(24, 4, 0), (0, 0, 0), (-25, -6, -20), (12, -46, -30)],
    "thu_truoc": [(24, 4, 0), (0, 0, 0), (-24, -8, -16), (10, -46, -24)],
    "thu_sau": [(22, 6, 0), (0, 0, 0), (-24, -6, -16), (10, -34, -22)],
    "rua": [(16, 4, 0), (0, 0, 0), (-16, -4, 0), (4, -18, 0)],
    "chim": [(20, 6, 0), (0, 0, 0), (-20, -10, 0), (8, -30, 0)],
}


# làm ở nửa cỡ tranh gốc: vẫn gấp đôi cỡ hình ra
NUA = 0.5


def mo(f, lo=()):
    """Tranh trên nền xám đều: tô loang từ viền để tách, mép thì tính độ trong theo độ khác nền"""
    im = Image.open(f).convert("RGB")
    a = np.asarray(im.resize((round(im.width * NUA), round(im.height * NUA)), Image.BOX)).astype(np.float32) / 255
    vien = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    nen = np.median(vien, 0)
    khac = np.abs(a - nen).max(-1)
    nh = khoi_lien(khac < 0.05)
    ngoai = np.isin(nh, [n for n in np.unique(np.concatenate([nh[0], nh[-1], nh[:, 0], nh[:, -1]] + [nh[round(y * NUA)][round(x * NUA) :][:1] for x, y in lo])) if n])
    # con chỉ là khối to nhất; vụn của con bên cạnh lọt vào khung thì bỏ
    con = khoi_lien(~ngoai)
    dt = np.bincount(con.ravel())
    dt[0] = 0
    gan = ngoai.copy()
    for _ in range(1):
        p = np.pad(gan, 1)
        gan = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    al = np.where(gan, np.clip((khac - 0.03) / 0.22, 0, 1), 1) * (con == dt.argmax())
    e = np.maximum(al, 0.15)[..., None]
    mau = np.where(gan[..., None], np.clip((a - (1 - al[..., None]) * nen) / e, 0, 1), a)
    return np.dstack([mau, al]).astype(np.float32)


def theo_xuong(diem, kc, xs, ys):
    """Vị trí từng điểm ảnh dọc theo khúc xương gấp (s) và khoảng cách tới xương so với bề rộng ở đó"""
    P = np.array(diem, np.float32)
    R = np.array(kc, np.float32)
    dai = np.hypot(*(P[1:] - P[:-1]).T)
    moc = np.concatenate([[0], np.cumsum(dai)])
    tot_s, tot_d = np.zeros(xs.shape, np.float32), np.full(xs.shape, np.inf, np.float32)
    for k in range(len(P) - 1):
        v = (P[k + 1] - P[k]) / dai[k]
        t = (xs - P[k][0]) * v[0] + (ys - P[k][1]) * v[1]
        c = np.clip(t, 0, dai[k])
        d = np.hypot(xs - P[k][0] - c * v[0], ys - P[k][1] - c * v[1]) / (R[k] + (R[k + 1] - R[k]) * c / dai[k])
        # phía trên khớp đầu là thân, không thuộc chi
        if k == 0:
            d = np.where(t < 0, np.inf, d)
        s = moc[k] + (t if k == len(P) - 2 else c)
        hon = d < tot_d
        tot_d, tot_s = np.where(hon, d, tot_d), np.where(hon, s, tot_s)
    return tot_s, tot_d, moc


def xoay(goc, tam):
    """Phép xoay quanh một điểm; góc dương đưa đầu dưới về bên phải"""
    c, s = np.cos(np.radians(goc)), np.sin(np.radians(goc))
    A = np.array([[c, s], [-s, c]])
    t = np.array(tam, float)
    return A, t - A @ t


def uon(chi, goc, xs, ys, s, moc):
    """Uốn mềm: qua mỗi khớp thì chuyển dần từ khúc trên sang khúc dưới, nên chỗ nối với thân không hở"""
    A, b = np.eye(2), np.zeros(2)
    x, y = xs.copy(), ys.copy()
    mem = chi.get("mem", 26 * NUA)
    for k, g in enumerate(goc):
        C, d = xoay(g, chi["xuong"][k])
        A2, b2 = A @ C, A @ d + b
        w = np.clip((s - moc[k]) / mem if k == 0 else (s - moc[k] + mem / 2) / mem, 0, 1)
        w = w * w * (3 - 2 * w)
        nx, ny = A2[0, 0] * xs + A2[0, 1] * ys + b2[0], A2[1, 0] * xs + A2[1, 1] * ys + b2[1]
        x, y = x + (nx - x) * w, y + (ny - y) * w
        A, b = A2, b2
    return x, y


def rai(lop, mau, x, y):
    """Rải các điểm ảnh đã uốn lên một lớp, rồi vá lỗ kim"""
    h, w = lop
    o = np.zeros((h * w, 5), np.float32)
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - x0, y - y0
    for dx, dy, t in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        X, Y = x0 + dx, y0 + dy
        ok = (X >= 0) & (Y >= 0) & (X < w) & (Y < h)
        j = Y[ok] * w + X[ok]
        t = t[ok]
        a = mau[ok, 3] * t
        for c in range(3):
            o[:, c] += np.bincount(j, mau[ok, c] * a, h * w)
        o[:, 3] += np.bincount(j, a, h * w)
        o[:, 4] += np.bincount(j, t, h * w)
    o = o.reshape(h, w, 5)
    # khúc bị kéo giãn thì điểm thưa đi: lấy trung bình lân cận bù vào
    q = np.pad(o, ((1, 1), (1, 1), (0, 0)))
    lan = sum(q[1 + j : h + 1 + j, 1 + i : w + 1 + i] for j in (-1, 0, 1) for i in (-1, 0, 1))
    thua = o[..., 4] < 0.55
    o = np.where(thua[..., None], np.where((lan[..., 4] > 3.2)[..., None], lan, o), o)
    al = np.clip(o[..., 3] / np.maximum(o[..., 4], 0.55), 0, 1)
    return np.dstack([o[..., :3] / np.maximum(o[..., 3:4], 1e-4), al])


def chong(duoi, tren):
    a = tren[..., 3:4] + duoi[..., 3:4] * (1 - tren[..., 3:4])
    c = (tren[..., :3] * tren[..., 3:4] + duoi[..., :3] * duoi[..., 3:4] * (1 - tren[..., 3:4])) / np.maximum(a, 1e-4)
    return np.dstack([c, a])


def co(b):
    """Đổi khớp xương về nửa cỡ"""
    n = lambda v: [n(q) for q in v] if isinstance(v, list) else v * NUA  # noqa: E731
    b = {k: n(v) if k in ("tam", "chan", "ghe", "phu", "nhun") else v for k, v in b.items()}
    b["va"] = [{**v, "vung": n(v["vung"])} for v in b.get("va", ())]
    b["chi"] = [{k: n(v) if k in ("xuong", "rong", "mem", "goi") else v for k, v in c.items()} for c in b["chi"]]
    return b


def to_vung(co, diem, mau, vien=1):
    """Mảng thân bị cánh che trong tranh gốc: tô phẳng, viền sẫm, để lúc cánh nhấc lên không thủng"""
    h, w = co
    q = [(x * 4, y * 4) for x, y in diem]
    m = Image.new("RGB", (w * 4, h * 4), tuple(mau))
    d = ImageDraw.Draw(m)
    d.line(q + q[:1], fill=tuple(c // 4 if vien else c for c in mau), width=10)
    a = Image.new("L", m.size)
    ImageDraw.Draw(a).polygon(q, fill=255)
    return np.dstack([np.asarray(i.resize((w, h), Image.BOX)).astype(np.float32) / 255 for i in (m, a)])


def dung(ten, f):
    """Năm hình (đứng, bốn nhịp) cỡ tranh gốc; mỗi hình kèm mặt nạ phần nằm trước người cưỡi và chỗ ngồi"""
    b = co(BO[ten])
    t = mo(f, b.get("lo", ()))
    LE = round(b.get("le", 80) * NUA)
    t = np.pad(t, ((LE, LE), (LE, LE), (0, 0)))
    h, w = t.shape[:2]
    ys, xs = np.nonzero(t[..., 3] > 0.01)
    mau = t[ys, xs]
    xs, ys = xs.astype(np.float32) - LE, ys.astype(np.float32) - LE
    chi = b["chi"]
    so = [theo_xuong(c["xuong"], c["rong"], xs, ys) for c in chi]
    d = np.stack([q[1] * (1 / c.get("uu", 1)) for q, c in zip(so, chi)])
    gan = d
    d = np.where(np.stack([q[1] for q in so]) > 1, np.inf, d)
    chu = np.where(np.isfinite(d.min(0)), d.argmin(0), -1)
    # mẩu khói, sợi lông rời khỏi thân thì theo chi gần nhất
    m = np.zeros((h, w), bool)
    than = chu < 0
    m[(ys[than] + LE).astype(int), (xs[than] + LE).astype(int)] = True
    nh = khoi_lien(m)
    dt = np.bincount(nh.ravel())
    dt[0] = 0
    roi = than & (nh[(ys + LE).astype(int), (xs + LE).astype(int)] != dt.argmax())
    chu = np.where(roi, np.where(np.isfinite(gan.min(0)), gan.argmin(0), -1), chu)
    phu = np.zeros(len(xs), bool)
    for x0, y0, x1, y1 in b.get("phu", ()):
        phu |= (xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1)
    ra = []
    for nhip in range(5):
        i = nhip - 1
        nang = 0 if nhip == 0 else b.get("nhun", [0, -9 * NUA, 0, -9 * NUA])[i]
        nghieng = 0 if nhip == 0 else b.get("nghieng", [1.6, 0, -1.6, 0])[i]
        T = xoay(nghieng, b["tam"])
        lop = {}
        for k in [-1, *range(len(chi))]:
            c = chi[k] if k >= 0 else {}
            if k < 0:
                # thân giữ cả đoạn đầu của mỗi chi để chỗ nối kín
                m = chu < 0
                for j, q in enumerate(so):
                    m |= (chu == j) & (q[0] < chi[j].get("goi", 14 * NUA))
                x, y = xs[m], ys[m]
            else:
                m = chu == k
                goc = (0,) * (len(c["xuong"]) - 1) if nhip == 0 else CHAN[c["buoc"]][(i + c.get("pha", 0)) % 4] if "buoc" in c else c["goc"][i]
                x, y = uon(c, goc[: len(c["xuong"]) - 1], xs[m], ys[m], so[k][0][m], so[k][2])
            x, y = T[0][0, 0] * x + T[0][0, 1] * y + T[1][0], T[0][1, 0] * x + T[0][1, 1] * y + T[1][1] + nang
            o = rai((h, w), mau[m], x + LE, y + LE)
            tr = np.zeros((h, w, 1), np.float32)
            if c.get("che"):
                tr[...] = 1
            elif k < 0 and phu.any():
                n = phu[m]
                p = rai((h, w), np.column_stack([mau[m][:, :3], mau[m][:, 3] * n]), x + LE, y + LE)
                tr = p[..., 3:4]
            lop[k] = (c.get("lop", 0), o, tr[..., 0] * o[..., 3] if c.get("che") else tr[..., 0])
        anh, che = np.zeros((h, w, 4), np.float32), np.zeros((h, w), np.float32)
        for v in b.get("va", ()):
            q = np.array(v["vung"]) @ T[0].T + T[1] + [0, nang] + LE
            lop["va"] = (-0.5, to_vung((h, w), q, v["mau"], v.get("vien", 1)), anh[..., 3])
        for _, o, m in sorted(lop.values(), key=lambda v: v[0]):
            anh = chong(anh, o)
            che = che * (1 - o[..., 3]) + m
        # vụn vài điểm còn sót thì bỏ
        nh = khoi_lien(anh[..., 3] > 0.1)
        dt = np.bincount(nh.ravel())
        anh[..., 3] *= (nh == 0) | (dt[nh] >= 60)
        gx, gy = b.get("ghe", b["tam"])
        ghe = T[0] @ np.array([gx, gy]) + T[1] + [0, nang]
        ra.append((anh, np.clip(che, 0, 1), ghe + LE))
    chan = np.array(b["chan"], float) + LE
    if b.get("lat"):
        ra = [(a[:, ::-1], m[:, ::-1], np.array([w - 1 - g[0], g[1]])) for a, m, g in ra]
        chan[0] = w - 1 - chan[0]
    return ra, chan


def dong(ten, f, phong):
    """Đóng một con: năm hình một hàng, ô vừa khít, kèm mặt nạ nửa cỡ và chỗ ngồi (điểm của cảnh) nếu là tọa kỵ"""
    b = BO[ten]
    hinh, chan = dung(ten, f)
    if "ghe" in b:
        c = b["cao"] / (chan[1] - hinh[0][2][1])
    else:
        x0, _, x1, _ = hop(hinh[0][0], 0.1)
        c = b["rong"] / (x1 - x0)
    khung = np.array([hop(a, 0.05) for a, _, _ in hinh])
    x0, y0, x1, y1 = *khung[:, :2].min(0), *khung[:, 2:].max(0)
    w, h = (int(np.ceil(v * c)) + 2 for v in (x1 - x0, y1 - y0))
    w, h = w + w % 2, h + h % 2
    tam = Image.new("RGBA", (w * 5, h + (h // 2 if "ghe" in b else 0)))
    ghe = []
    for i, (a, m, g) in enumerate(hinh):
        # lấy đúng khung w x h của ảnh thu nhỏ, bắt đầu từ góc x0, y0
        W, H = round(w / c), round(h / c)
        o = np.zeros((H, W, 5), np.float32)
        q = np.dstack([a, m])[y0 : y0 + H, x0 : x0 + W]
        o[: q.shape[0], : q.shape[1]] = q
        n = net(thu(o[..., :4], w, h), 0.35)
        tam.paste(Image.fromarray((np.clip(n, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA"), (i * w, 0))
        if "ghe" in b:
            k = Image.fromarray((np.clip(o[..., 4], 0, 1) * 255).astype(np.uint8), "L").resize((w // 2, h // 2), Image.BOX)
            z = Image.new("L", k.size)
            tam.paste(Image.merge("RGBA", (z, z, z, k)), (i * w // 2, h))
            ghe.append((round(float((g[0] - chan[0]) * c / phong), 1), round(float((chan[1] - g[1]) * c / phong), 1)))
    a = hinh[0][0]
    u, v, p, q = hop(a, 0.1)
    ic = Image.fromarray((np.clip(a[v:q, u:p], 0, 1) * 255).astype(np.uint8), "RGBA")
    return tam, [w, h, round(float(chan[0] - x0) * c), round(float(chan[1] - y0) * c)], [ghe] if ghe else None, ic


def main(ve, ra, cac):
    hang = []
    for ten in cac:
        hinh, _ = dung(ten, os.path.join(ve, f"roi-{ten}.webp"))
        k = 420 / hinh[0][0].shape[1]
        day = []
        for a, _, _ in hinh:
            nen = np.full(a.shape[:2] + (3,), [0.56, 0.62, 0.5], np.float32)
            o = a[..., :3] * a[..., 3:4] + nen * (1 - a[..., 3:4])
            day.append(Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).resize((420, round(a.shape[0] * k)), Image.LANCZOS))
        hang.append(day)
    H = sum(d[0].height for d in hang)
    to, y = Image.new("RGB", (2100, H)), 0
    for d in hang:
        for i, a in enumerate(d):
            to.paste(a, (i * 420, y))
        y += d[0].height
    to.save(ra)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
