"""Đóng gói yêu hình (T51, docs/57) từ ảnh dựng ở cong-cu/hinh/ra/yeu3d/ (chạy dung-het.mjs trước).

Chạy: python cong-cu/hinh/yeu3d/dong_goi.py, rồi python cong-cu/hinh/dong-goi-atlas.py
Ra: public/assets/hinh/yeu/<tên>.webp (thân, lưới 14 cột 3 hàng), src/data/yeu-tam.ts (cỡ ô),
    cong-cu/hinh/nguon/yeu/anh.webp và anh.json (hư ảnh và vài khung thân để atlas dùng).
Ảnh kiểm: cong-cu/hinh/ra/yeu-<tên>.png, yeu-hu.png.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [G, os.path.dirname(G)]
from diem import bang, gop, hu, rut  # noqa: E402
from luu_anh import luu_webp  # noqa: E402

RA = os.path.join(G, "..", "ra", "yeu3d")
KIEM = os.path.join(G, "..", "ra")
GOC = os.path.join(G, "..", "..", "..")
TAM = os.path.join(GOC, "public", "assets", "hinh", "yeu")
NGUON = os.path.join(G, "..", "nguon", "yeu")
THAN = ["ho_ly3", "ho_ly6", "ho_ly9", "ho", "xa", "ung", "quy"]
MAU = 32
# khung thân cho vào atlas: chân dung ở thẻ chọn tộc và khi tấm chưa tải xong, hình biểu tượng chiêu
CHAN_DUNG = {
    "y/ho_ly/0/0": ("ho_ly3", "0-0"),
    "y/ho_ly/1/3": ("ho_ly3", "1-10"),
    "y/ho_ly/1/4": ("ho_ly3", "1-11"),
    "y/ho/0/0": ("ho", "0-0"),
    "y/ho/1/3": ("ho", "1-11"),
    "y/xa/0/0": ("xa", "0-0"),
    "y/ung/0/0": ("ung", "1-1"),  # nhìn ngang, cánh giương: hình gọn, thu nhỏ vẫn ra con chim
    "y/ung/1/4": ("ung", "1-11"),
    "y/quy/0/0": ("quy", "0-0"),
    "y/quy/1/3": ("quy", "1-11"),
}


def _gop(d):
    return gop(Image.open(d + ".png"), Image.open(d + ".ma.png"))


def _hu(d):
    return hu(Image.open(d + ".png"))


def hop(ims):
    """khung bao chung của mọi hình"""
    b = [im.getbbox() for im in ims]
    return min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)


def luoi(ims, cot, k=3, nen=(92, 108, 118, 255)):
    w, h = max(i.width for i in ims), max(i.height for i in ims)
    t = Image.new("RGBA", (cot * w * k, (len(ims) + cot - 1) // cot * h * k), nen)
    for i, im in enumerate(ims):
        t.alpha_composite(im.resize((im.width * k, im.height * k), Image.NEAREST), (i % cot * w * k, i // cot * h * k))
    return t.convert("RGB")


def than(ten, pool):
    d = os.path.join(RA, ten)
    so = json.load(open(os.path.join(d, "so.json")))
    tens = [f"{r}-{i}" for r in range(3) for i in range(14)]
    ds = list(pool.map(_gop, [os.path.join(d, t) for t in tens]))
    M = bang(ds, MAU)
    ims = {t: rut(r, m, M) for t, (r, m) in zip(tens, ds)}
    x0, y0, x1, y1 = hop(ims.values())
    W, H = Image.open(os.path.join(d, "0-0.png")).size
    if x0 <= 0 or y0 <= 0 or x1 >= W // 4 or y1 >= H // 4:
        print("  CHẠM MÉP", ten, (x0, y0, x1, y1), (W // 4, H // 4))
    w, h = x1 - x0, y1 - y0
    # ba hướng có thể lệch điểm đặt chân: dời cho trùng hướng thứ nhất
    neo = [so[f"{r}-0"]["neo"] for r in range(3)]
    nx, ny = max(n[0] for n in neo), max(n[1] for n in neo)
    lech = [(round(nx - n[0]), round(ny - n[1])) for n in neo]
    w += max(l[0] for l in lech)
    h += max(l[1] for l in lech)
    tam = Image.new("RGBA", (w * 14, h * 3))
    for r in range(3):
        for i in range(14):
            tam.paste(ims[f"{r}-{i}"].crop((x0, y0, x1, y1)), (i * w + lech[r][0], r * h + lech[r][1]))
    os.makedirs(TAM, exist_ok=True)
    nang = luu_webp(tam, os.path.join(TAM, ten + ".webp"))
    luoi([tam.crop((i * w, r * h, i * w + w, r * h + h)) for r in range(3) for i in range(14)], 7, 2).save(os.path.join(KIEM, f"yeu-{ten}.png"))
    print(ten, (w, h), tam.size, nang, "byte")
    return [w, h, round(nx - x0, 1), round(ny - y0, 1)], ims, so, nang


def main():
    chi = set(sys.argv[1:])  # chỉ làm vài tấm khi đang chỉnh mô hình; bản nộp phải chạy đủ
    bang_o, khung, tong = {}, {}, 0
    with ProcessPoolExecutor(6) as pool:
        for t in THAN:
            if chi and t not in chi:
                continue
            bang_o[t], ims, so, nang = than(t, pool)
            tong += nang
            for ten, (con, k) in CHAN_DUNG.items():
                if con == t:
                    khung[ten] = (ims[k], *so[k]["neo"])
        chot = []
        if not chi or "hu" in chi:
            d = os.path.join(RA, "hu")
            so = json.load(open(os.path.join(d, "so.json")))
            xam = [t for t in so if so[t]["hu"]]
            mau = [t for t in so if not so[t]["hu"]]
            for t, im in zip(xam, pool.map(_hu, [os.path.join(d, t) for t in xam])):
                khung["y/" + t.replace("-", "/")] = (im, *so[t]["neo"])
            ds = list(pool.map(_gop, [os.path.join(d, t) for t in mau]))
            M = bang(ds, 24)
            for t, (r, m) in zip(mau, ds):
                khung["y/" + t.replace("-", "/")] = (rut(r, m, M), *so[t]["neo"])
            chot = [[[round(x - so[t]["neo"][0], 1), round(y - so[t]["neo"][1], 1)] for x, y in so[t]["chot"]] for t in sorted(so) if "chot" in so[t]]
    print("thân tổng", tong, "byte;", len(khung), "khung cho atlas")
    if not khung:
        return
    # xếp kệ các khung nguồn cho atlas
    ds = sorted(khung.items(), key=lambda q: -q[1][0].getbbox()[3] + q[1][0].getbbox()[1])
    x = y = cao = 0
    so, dat = {}, []
    for ten, (im, ax, ay) in ds:
        b = im.getbbox()
        c = im.crop(b)
        if x + c.width > 1200:
            x, y, cao = 0, y + cao, 0
        so[ten] = [x, y, c.width, c.height, round(ax - b[0], 1), round(ay - b[1], 1)]
        dat.append((c, x, y))
        x += c.width
        cao = max(cao, c.height)
    t = Image.new("RGBA", (1200, y + cao))
    for c, x, y in dat:
        t.paste(c, (x, y))
    nen = Image.new("RGBA", t.size, (52, 60, 78, 255))
    nen.alpha_composite(t)
    nen.convert("RGB").save(os.path.join(KIEM, "yeu-hu.png"))
    if chi:
        print("chạy thử, chưa ghi bảng"); return
    os.makedirs(NGUON, exist_ok=True)
    print("nguồn cho atlas", t.size, luu_webp(t, os.path.join(NGUON, "anh.webp")), "byte")
    json.dump(so, open(os.path.join(NGUON, "anh.json"), "w"), separators=(",", ":"))
    with open(os.path.join(GOC, "src", "data", "yeu-tam.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write("// Sinh ra bởi cong-cu/hinh/yeu3d/dong_goi.py (T51), không sửa tay. Tấm hình yêu thân: lưới 14 cột 3 hàng.\n\n")
        f.write("/** Mỗi tấm: rộng, cao một ô; điểm đặt chân trong ô */\n")
        f.write("export const YEU_TAM: Record<string, [number, number, number, number]> = {\n")
        for t_, o in bang_o.items():
            f.write(f"  {t_}: [{', '.join(f'{v:g}' for v in o)}],\n")
        f.write("};\n\n/** Chót chín đuôi của hư ảnh linh hồ theo từng nhịp vẫy, tính từ điểm neo (điểm ảnh) */\n")
        f.write("export const CHOT_DUOI: [number, number][][] = [\n")
        for q in chot:
            f.write("  [\n" + "".join(f"    [{a:g}, {b:g}],\n" for a, b in q) + "  ],\n")
        f.write("];\n")


if __name__ == "__main__":
    main()
