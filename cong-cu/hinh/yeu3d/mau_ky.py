"""Ghép tờ mẫu tọa kỵ, linh thú (T59, docs/87) cho bộ vẽ tranh: mỗi con một tờ 5 cột (đứng, bốn nhịp chạy) x 3 hàng (trước, ngang, sau).

Chạy dung-ky.mjs trước, rồi: python cong-cu/hinh/yeu3d/mau_ky.py <thư mục ra> -> ky-<con>.png và ky-mau.json (chỗ từng dáng trên tờ).
Dáng 3D chỉ là khung xương để vẽ đè lên, không vào game. Vẽ xong thì dong_ky.py cắt ra.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, G)
from net import chieu, min_  # noqa: E402

RA = os.path.join(G, "..", "ra", "ky")
KY = ["o_van", "bach_kiem", "tuyet_ung", "viem_lan", "thien_ma", "tu_su"]
LINH = ["giap_quy", "ngan_ho", "kim_dieu", "lam_ho"]
# tên trong game -> tên mô hình
MH = {"giap_quy": "ngoc_quy", "kim_dieu": "kim_bang", "lam_ho": "nguyet_ho"}
COT, HANG, W, H, LE = 5, 3, 1376, 768, 9
# con nào có màu tím, hồng thì nền lục cho khỏi lẫn
NEN = {"tu_su": (0, 255, 0)}


def lua_lam(im):
    """đuôi lửa cam của mô hình cáo thành lam: đổi chỗ kênh đỏ và lam ở điểm nóng màu"""
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.clip((r - b - 36) / 60, 0, 1)[..., None]
    lam = np.dstack([b * 0.75, g * 0.75 + r * 0.22, r])
    a[..., :3] = a[..., :3] * (1 - k) + lam * k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")


def main(ra):
    so = {}
    for t in KY + LINH:
        rr = 2 if t in KY else 6
        nen = NEN.get(t, (255, 0, 255))
        o_w, o_h = W / COT, H / HANG
        ds = []
        for r in range(HANG):
            for i in range(COT):
                f = os.path.join(RA, MH.get(t, t), f"{r}-{i}")
                o = json.load(open(f + ".json"))
                im = min_(Image.open(f + ".png"), Image.open(f + ".ma.png"), ra=rr)
                if t == "lam_ho":
                    im = lua_lam(im)
                n = chieu([0, 0, 0], o)
                g = chieu(o["ghe"], o) if o["ghe"] else None
                ds.append((im, im.getbbox(), n, g))
        k = min(min((o_w - LE * 2) / (b[2] - b[0]), (o_h - LE * 2) / (b[3] - b[1])) for _, b, _, _ in ds)
        to = Image.new("RGB", (W, H), nen)
        o_ = []
        for j, (im, b, n, g) in enumerate(ds):
            q = im.crop(b)
            q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS)
            x = round((j % COT + 0.5) * o_w - q.width / 2)
            y = round((j // COT + 0.5) * o_h - q.height / 2)
            to.paste(q, (x, y), q)
            # điểm cảnh p nằm ở (gx, gy) + p * kc trên tờ
            o_.append({"goc": [x - b[0] * k, y - b[1] * k], "kc": rr * k, "chan": n, "ghe": g})
        to.save(os.path.join(ra, f"ky-{t}.png"))
        so[t] = {"nen": nen, "o": o_}
        print(t, round(k * rr / 2, 2))
    json.dump(so, open(os.path.join(ra, "ky-mau.json"), "w"))


if __name__ == "__main__":
    main(sys.argv[1])
