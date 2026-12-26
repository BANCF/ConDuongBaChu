"""Đóng tọa kỵ và linh thú (T59, docs/87) từ tờ tranh đã vẽ đè lên tờ mẫu của mau_ky.py.

Chạy: python cong-cu/hinh/yeu3d/dong_ky.py <thư mục tranh, có ky-<con>.webp> <thư mục mẫu, có ky-mau.json>
Ra: public/assets/hinh/ky/<con>.webp: 5 cột nhịp (0 đứng, 1..4 chạy), 3 hàng hướng (trước, ngang, sau; con chỉ có roi-<con>.webp thì một hàng ngang, xem roi_ky.py), tranh gấp đôi cỡ cảnh; tọa kỵ có thêm
    mặt nạ (chỉ có độ trong, nửa cỡ, nửa trái tấm) cho phần thân nằm trước người cưỡi; src/render/tam-thu.ts ghép lại lúc tải.
    src/data/thu-tam.ts: cỡ ô, chỗ đặt chân, chỗ ngồi từng nhịp. Kèm tờ biểu tượng thu-ic.png cho dong_vat.py.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageChops

G = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [G, os.path.dirname(G)]
from dong_ve import do_lech, tach, thu_nho  # noqa: E402
from mau_ky import COT, HANG, KY, LINH, MH, RA  # noqa: E402
from net import truoc  # noqa: E402
import roi_ky  # noqa: E402
from tach_nen import cat_o, hop, thu  # noqa: E402

GOC = os.path.join(G, "..", "..", "..")
PHONG = 2


def tach_nen(im, nen):
    """nền lục thì đảo màu cho thành nền hồng, tách xong đảo lại"""
    if nen[1] == 0:
        return tay_vet(tach(im), [0, 2], [1])
    t = tach(ImageChops.invert(im))
    t[..., :3] = 1 - t[..., :3]
    return tay_vet(t, [1], [0, 2])


def tay_vet(t, manh, yeu):
    """vệt màu nền kẹt giữa chân, mép lông: ngả hẳn về màu nền thì cho trong, ngả ít thì trả về màu thường"""
    k = t[..., manh].min(-1) - t[..., yeu].max(-1)
    t[..., manh] -= np.maximum(k - 0.06, 0)[..., None]
    t[..., 3] *= 1 - np.clip((k - 0.3) / 0.2, 0, 1)
    return t


def con(viec):
    ten, ve, mau, v = viec
    ra = os.path.join(GOC, "public", "assets", "hinh", "ky", ten + ".webp")
    # chưa có tờ ba hướng thì cho bức nhìn nghiêng chạy theo khớp xương
    roi = os.path.join(ve, f"roi-{ten}.webp")
    if not os.path.exists(os.path.join(ve, f"ky-{ten}.webp")) and os.path.exists(roi):
        tam, o, ghe, ic = roi_ky.dong(ten, roi, PHONG)
        tam.save(ra, quality=86, alpha_quality=85, method=6)
        return ten, o, ghe, ic, f"{ten} {o[0]}x{o[1]} một hướng {os.path.getsize(ra) // 1000} KB"
    to = Image.open(os.path.join(ve, f"ky-{ten}.webp")).convert("RGB")
    im_mau = Image.open(os.path.join(mau, f"ky-{ten}.png")).convert("RGB")
    ty = to.width / im_mau.width
    o_ve = cat_o(tach_nen(to, v["nen"]), COT, HANG)
    o_mau = cat_o(tach_nen(im_mau, v["nen"]), COT, HANG)
    ky = ten in KY
    lech = [do_lech(thu_nho(o_ve[j][..., 3], 2), thu_nho(np.asarray(Image.fromarray(o_mau[j][..., 3]).resize(to.size, Image.BILINEAR)), 2)) for j in range(COT * HANG)]
    # một con một độ to
    s = float(np.median([d[0] for d in lech]))
    manh = []
    for j, (o, d) in enumerate(zip(v["o"], lech)):
        q = s if abs(d[0] / s - 1) > 0.06 else d[0]
        dx, dy = d[1] * 2, d[2] * 2
        if d[3] < 0.75:
            print("  lệch", ten, j, round(d[3], 2))
        k = o["kc"] * ty * q  # điểm cảnh -> điểm tranh
        tren = lambda p: ((o["goc"][0] * ty) * q + dx + p[0] * k, (o["goc"][1] * ty) * q + dy + p[1] * k)  # noqa: B023, E731
        cx, cy = tren(o["chan"])
        x0, y0, x1, y1 = hop(o_ve[j], 0.1)
        c = PHONG / k
        t = thu(o_ve[j][y0:y1, x0:x1], max(1, round((x1 - x0) * c)), max(1, round((y1 - y0) * c)))
        manh.append([t, (cx - x0) * c, (cy - y0) * c, j, c])
    T, L = max(m[1] for m in manh), max(m[2] for m in manh)
    P, D = max(m[0].shape[1] - m[1] for m in manh), max(m[0].shape[0] - m[2] for m in manh)
    w, h = (int(np.ceil(z)) + 2 + (int(np.ceil(z)) % 2) for z in (T + P, L + D))
    ax, ay = int(np.ceil(T)) + 1, int(np.ceil(L)) + 1
    tam = Image.new("RGBA", (w * COT, h * HANG + (h * HANG // 2 if ky else 0)))
    ghe = [[] for _ in range(HANG)]
    for t, x, y, j, _ in manh:
        r, i = divmod(j, COT)
        o = Image.new("RGBA", (w, h))
        o.paste(Image.fromarray((np.clip(t, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA"), (round(ax - x), round(ay - y)))
        tam.paste(o, (i * w, r * h))
        if ky:
            f = os.path.join(RA, MH.get(ten, ten), f"{r}-{i}")
            so = json.load(open(f + ".json"))
            m = Image.fromarray(np.round(np.clip(truoc(Image.open(f + ".ma.png"), so), 0, 1) * 255).astype(np.uint8), "L")
            n = v["o"][j]["chan"]
            o = Image.new("L", (w, h))
            o.paste(m, (ax - round(n[0] * PHONG), ay - round(n[1] * PHONG)))
            g = v["o"][j]["ghe"]
            if r == 1 and ten != "tu_su":
                # nhìn ngang thì chân người buông ngoài yên, chỉ cổ và đầu thú che người (sư vương còn cánh che)
                o.paste(0, (0, 0, ax + round((g[0] - n[0] + 9) * PHONG), h))
            o = o.resize((w // 2, h // 2), Image.BOX)
            z = Image.new("L", o.size)
            tam.paste(Image.merge("RGBA", (z, z, z, o)), (i * w // 2, h * HANG + r * h // 2))
            ghe[r].append((round(g[0] - n[0], 1), round(n[1] - g[1], 1)))
    f = ra
    tam.save(f, quality=84, alpha_quality=80, method=6)
    # biểu tượng: tọa kỵ lấy đầu và ngực nhìn nghiêng trước, linh thú cả con, cắt từ tranh gốc cho nét
    x0, y0, x1, y1 = hop(o_ve[0], 0.1)
    ic = Image.fromarray((np.clip(o_ve[0][y0:y1, x0:x1], 0, 1) * 255).astype(np.uint8), "RGBA")
    return ten, [w, h, ax, ay], ghe if ky else None, ic, f"{ten} {w}x{h} độ to {s:.2f} khớp {min(d[3] for d in lech):.2f} {os.path.getsize(f) // 1000} KB"


def main(ve, mau):
    so = json.load(open(os.path.join(mau, "ky-mau.json")))
    with ProcessPoolExecutor(5) as pool:
        ds = list(pool.map(con, [(t, ve, mau, so[t]) for t in KY + LINH]))
    W = 256
    s = Image.new("RGBA", (W * 5, W * 2))
    for k, (_, _, _, i, chu) in enumerate(ds):
        print(chu)
        q = min((W - 8) / i.width, (W - 8) / i.height)
        i = i.resize((max(1, round(i.width * q)), max(1, round(i.height * q))), Image.LANCZOS)
        s.alpha_composite(i, (k % 5 * W + (W - i.width) // 2, k // 5 * W + (W - i.height) // 2))
    s.save(os.path.join(ve, "thu-ic.png"))
    with open(os.path.join(GOC, "src", "data", "thu-tam.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write("// Sinh ra bởi cong-cu/hinh/yeu3d/dong_ky.py (T59), không sửa tay. Tấm hình tọa kỵ và linh thú: 5 cột nhịp, 3 hàng hướng, tranh gấp đôi cỡ cảnh.\n")
        f.write("import { BAY_GHE, BAY_TAM } from './thu-bay';\nimport type { ThuId } from './thu-cuoi';\n\n/** Mỗi tấm: rộng, cao một ô; điểm đặt chân trong ô (điểm của tranh) */\n")
        f.write("export const THU_TAM: Record<ThuId, [number, number, number, number]> = {\n")
        for t, v, *_ in ds:
            f.write(f"  {t}: [{', '.join(map(str, v))}],\n")
        f.write("  ...BAY_TAM,\n};\n\n/** Con mới có tranh nhìn nghiêng: tấm chỉ có một hàng, đi hướng nào cũng nhìn ngang */\n")
        mot = [t for t in KY + LINH if not os.path.exists(os.path.join(ve, f"ky-{t}.webp"))]
        f.write(f"export const THU_MOT: ThuId[] = [{', '.join(repr(t) for t in mot)}];\n")
        f.write("\n/** Chỗ ngồi trên lưng theo hướng rồi theo nhịp: lệch ngang, cao hơn chân (điểm của cảnh, lúc con thú chưa lật) */\n")
        f.write("export const THU_GHE: Partial<Record<ThuId, [number, number][][]>> = {\n")
        for t, _, g, *_ in ds:
            if g:
                f.write(f"  {t}: [\n")
                for r in g:
                    f.write("    [\n" + "".join(f"      [{a:g}, {b:g}],\n" for a, b in r) + "    ],\n")
                f.write("  ],\n")
        f.write("  ...BAY_GHE,\n};\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
