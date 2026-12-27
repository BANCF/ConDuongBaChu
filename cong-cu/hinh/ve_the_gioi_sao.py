"""Vẽ tranh gần của Tinh Không Cổ Chiến Trường cho thẻ Thế giới (T97, docs/104): năm mảnh đất trôi giữa trời sao, giấy cũ, đường mòn chấm.

  python cong-cu/hinh/ve_the_gioi_sao.py      # ghi public/assets/hinh/the-gioi-sao.webp

Mặt đất và cảnh của mỗi mảnh là ảnh thu nhỏ của chính tấm nền khu đó, nên tranh khớp với chỗ người chơi sẽ tới. Vị trí đọc từ src/data/the-gioi/ban-do.ts.
"""
import math
import os
import re

import numpy as np
from PIL import Image, ImageFilter

from luu_anh import luu_webp
from ve_the_gioi_troi import KHO, hx, nhieu, on
from tep_nuoc import doc_nuoc

W, H, K = 720, 440, 2


def ve():
    t = open(os.path.join(KHO, "src", "data", "the-gioi", "ban-do.ts"), encoding="utf-8").read()
    x0, y0 = map(int, re.search(r"sao: \[(\d+), (\d+)\]", t).groups())
    P = {k: ((int(x) - x0) * 2 * K, (int(y) - y0) * 2 * K) for k, x, y in re.findall(r"(ct_\w+): \[(\d+), (\d+)\]", t)}
    w, h = W * K, H * K
    n, n2 = nhieu(w, h, 21, 3.2), nhieu(w, h, 57, 2.2)
    a = hx("#0d0c22") + (hx("#2c2760") - hx("#0d0c22")) * np.clip(n * 1.5 - 0.35, 0, 1)[..., None]
    a += (hx("#7a4a9c") - hx("#1a1838")) * (np.clip(n2 * 2.4 - 1.3, 0, 1) ** 1.4)[..., None] * 0.7
    a += (hx("#2f7aa6") - hx("#101530")) * (np.clip(1.5 - n2 * 2.6, 0, 1) ** 2)[..., None] * 0.45
    rs = np.random.RandomState(5)
    for _ in range(420):
        x, y, s = rs.randint(6, w - 6), rs.randint(6, h - 6), rs.rand()
        c = hx("#fff0c8") if rs.rand() < 0.6 else hx("#b8dcff")
        a[y, x] = c * (0.5 + 0.5 * s)
        if s > 0.93:
            for q in range(1, 5):
                for dx, dy in ((q, 0), (-q, 0), (0, q), (0, -q)):
                    a[y + dy, x + dx] = np.maximum(a[y + dy, x + dx], c * (1 - q / 5))
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).convert("RGBA")
    CO = dict(ct_tram=330, ct_giap=360, ct_ham=370, ct_cot=360, ct_mon=290)
    for k, (x, y) in sorted(P.items(), key=lambda u: u[1][1]):
        nen = Image.open(os.path.join(KHO, "public", "assets", "nen", k + ".webp")).convert("RGB")
        r = CO[k]
        m = nen.resize((r, round(nen.height * r / nen.width)), Image.LANCZOS)
        b = np.asarray(m).astype(float)
        nuoc = doc_nuoc(os.path.join(KHO, "public", "assets", "nen", k + ".nuoc"))
        che = mat_na(nuoc, nen.size, m.size)
        b = 236 * np.clip(b / 255, 0, 1) ** 1.6
        tam = Image.fromarray(np.dstack([b, che * 255]).astype("uint8"), "RGBA")
        vien = Image.new("RGBA", tam.size, "#c9b8ff")
        vien.putalpha(tam.getchannel("A").filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * 0.34)))
        o = (int(x - r / 2), int(y - m.height / 2))
        # đáy đá tối thòng xuống dưới mép cho ra mảnh đất nổi
        for q in range(16, 0, -2):
            day = Image.new("RGBA", tam.size, (18 + q, 14 + q, 38 + q * 2, 255))
            day.putalpha(tam.getchannel("A"))
            im.alpha_composite(day, (max(0, o[0]), max(0, o[1]) + q))
        im.alpha_composite(vien, (max(0, o[0]), max(0, o[1])))
        im.alpha_composite(tam, (max(0, o[0]), max(0, o[1])))
    a = np.asarray(im.convert("RGB").resize((W, H), Image.LANCZOS)).astype(float)
    D = ["ct_tram", "ct_giap", "ct_ham", "ct_cot", "ct_mon"]
    for u, v in zip(D, D[1:]):
        (ax, ay), (bx, by) = ((P[u][0] / K, P[u][1] / K), (P[v][0] / K, P[v][1] / K))
        L = math.hypot(bx - ax, by - ay)
        for i in range(3, int(L / 8) - 2):
            q = i * 8 / L
            X, Y = int(ax + (bx - ax) * q), int(ay + (by - ay) * q - math.sin(q * math.pi) * 14)
            a[Y : Y + 3, X : X + 3] = hx("#ffd98a")
    a = a * 0.9 + hx("#e2c48c") * 0.1
    a *= (0.95 + 0.1 * on(W, H, 6, 9))[..., None]
    v, u = np.mgrid[0:H, 0:W].astype(float)
    mep = np.minimum.reduce([u, W - 1 - u, v, H - 1 - v]) + (nhieu(W, H, 77) - 0.5) * 26
    k = np.clip(1 - mep / 30, 0, 1)[..., None]
    a = a * (1 - k * 0.75) + hx("#7a5230") * k * 0.75
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).quantize(160, dither=Image.Dither.NONE)
    out = os.path.join(KHO, "public", "assets", "hinh", "the-gioi-sao.webp")
    print("the-gioi-sao.webp", im.size, luu_webp(im, out))


def mat_na(bits, nen, nho):
    """Mặt nạ khoảng không (1 bit một ô 8 điểm ảnh) thành độ đục của đất, cỡ ảnh nhỏ."""
    cot, hang = -(-nen[0] // 8), -(-nen[1] // 8)
    m = np.unpackbits(bits)
    print("mặt nạ", cot, hang, bits.size)
    dat = 1 - m[: cot * hang].reshape(hang, cot)
    im = Image.fromarray((dat * 255).astype("uint8")).resize(nho, Image.BICUBIC).filter(ImageFilter.GaussianBlur(0.8))
    return np.asarray(im).astype(float) / 255


if __name__ == "__main__":
    ve()
