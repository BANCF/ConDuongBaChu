"""Đóng tranh động của chiêu thức (T89, docs/107): từ các dải hình KanaWorks SAKUGA VFX (giấy phép ở docs/06, ghi công
"VFX: KanaWorks_AI (@KanaWorks_AI)") chọn những khung đắt nhất, cắt sát, thu nhỏ rồi xếp mỗi linh căn một tấm.
Ra: public/assets/hinh/tranh/<hệ>.webp và src/data/tranh-dong.ts.
Chạy: python -X utf8 cong-cu/hinh/dong_tranh_dong.py <thư mục có <mã>.png và <mã>.json>
"""
import json
import os
import sys

import numpy as np
from PIL import Image

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
RONG = 1280
LE = 2
# cảnh: (mã dải hình, số khung lấy, bề cao ô tính theo điểm ảnh gốc 256, đoạn lấy [từ, tới] theo tỉ lệ, số mũ dồn khung về đầu)
NO, COT, DAN = (14, 0.7, (0.02, 0.86), 1.35), (14, 0.62, (0.03, 0.86), 1.2), (10, 0.6, None, 1)
BO = {
    "hoa": {"no": ("fire_impact_01", NO), "lon": ("fire_impact_03", NO), "cot": ("rock_column_02", COT), "dan": ("fire_projectile_01", DAN), "sao": ("fire_projectile_03", DAN)},
    "thuy": {"no": ("water_impact_01", NO), "lon": ("water_impact_02", NO), "cot": ("water_column_01", COT)},
    "bang": {"no": ("ice_impact_01", NO), "gai": ("ice_impact_02", NO), "dan": ("ice_projectile_01", DAN), "ten": ("ice_projectile_02", DAN)},
    "loi": {"no": ("thunder_impact_01", NO), "cot": ("thunder_strike_01", COT)},
    "phong": {"no": ("wind_vortex_01", NO), "cot": ("wind_vortex_02", COT)},
    "tho": {"no": ("rock_impact_02", NO), "cot": ("rock_column_01", COT), "gai": ("rock_impact_03", NO)},
    "kim": {"no": ("light_impact_01", NO), "cot": ("light_column_03", COT)},
    "moc": {"no": ("poison_impact_01", NO), "cot": ("light_column_02", COT), "dan": ("poison_projectile_01", DAN)},
    # nhuộm được màu bất kỳ: hào quang quanh chân, tụ khí, khiên, vệt chém; và hệ tối
    "chung": {
        "hao": ("light_aura_01", (12, 0.62, None, 1)),
        "tu": ("light_charge_01", (16, 0.75, (0.0, 0.86), 1)),
        "khien": ("light_shield_01", (10, 0.75, None, 1)),
        "chem": ("light_slash_01", (12, 0.75, (0.0, 0.72), 1.3)),
        "toi": ("dark_impact_01", NO),
    },
}


def khung(nguon, ma, cach):
    so, ti_le, doan, mu = cach
    j = json.load(open(os.path.join(nguon, ma + ".json"), encoding="utf-8"))
    im = Image.open(os.path.join(nguon, ma + ".png")).convert("RGBA")
    gx, (w, h), n = j["grid"][0], j["cell"], j["frames"]
    ds = []
    for i in range(so):
        # dải lặp: khung cuối nối liền khung đầu nên chia cho số khung; dải một lượt: dồn khung về phần đầu, nơi hình đổi nhanh
        k = i * n / so if doan is None else (n - 1) * (doan[0] + (doan[1] - doan[0]) * (i / (so - 1)) ** mu)
        k = min(n - 1, int(round(k)))
        a = np.asarray(im.crop((k % gx * w, k // gx * h, k % gx * w + w, k // gx * h + h))).astype(np.float32) / 255
        a[..., :3] *= a[..., 3:]
        ds.append(a)
    s = np.stack(ds)
    co = s[..., 3].max(0) > 0.03
    ys, xs = np.where(co.any(1))[0], np.where(co.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    # giữ tâm ngang của ô gốc để hình không lệch
    nua = max(w / 2 - x0, x1 - w / 2)
    x0, x1 = int(max(0, w / 2 - nua)), int(min(w, w / 2 + nua))
    s = s[:, y0:y1, x0:x1]
    cw, ch = max(8, round((x1 - x0) * ti_le)), max(8, round((y1 - y0) * ti_le))
    anh = []
    for a in s:
        q = np.dstack([np.asarray(Image.fromarray(a[..., c], "F").resize((cw, ch), Image.LANCZOS)) for c in range(4)])
        al = np.clip(q[..., 3], 0, 1)
        rgb = np.where(al[..., None] > 1e-3, q[..., :3] / np.maximum(al, 1e-3)[..., None], 0)
        anh.append(Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA"))
    # gốc đứng: hình mọc từ đất thì lấy mép dưới trừ phần loang, hình nổ thì lấy tâm ô gốc
    dat = j["anchor"] == "ground" or j["form"] in ("column", "strike")
    goc = ((y1 - y0) - j["bottom_inset"] * h * 0 - 0.06 * h if dat else h / 2 - y0) / (y1 - y0)
    return anh, cw, ch, round(goc, 3), int(dat), cw / ch


def main():
    nguon = sys.argv[1]
    ra = os.path.join(RA, "public", "assets", "hinh", "tranh")
    os.makedirs(ra, exist_ok=True)
    dong, tong = [], 0
    for tam, canh in BO.items():
        o, x, y, cao = [], 0, 0, 0
        ghi = {}
        for ten, (ma, cach) in canh.items():
            anh, cw, ch, goc, dat, _ = khung(nguon, ma, cach)
            cot = RONG // (cw + 2 * LE)
            x, y = 0, y + cao
            hang = -(-len(anh) // cot)
            for i, a in enumerate(anh):
                o.append((a, i % cot * (cw + 2 * LE) + LE, y + i // cot * (ch + 2 * LE) + LE))
            ghi[ten] = [0, y, cw + 2 * LE, ch + 2 * LE, cot, len(anh), goc, dat, int(cach[2] is None)]
            cao = hang * (ch + 2 * LE)
        H = y + cao
        t = Image.new("RGBA", (RONG, H))
        for a, px, py in o:
            t.paste(a, (px, py))
        f = os.path.join(ra, tam + ".webp")
        t.save(f, "WEBP", quality=62, alpha_quality=70, method=6)
        tong += os.path.getsize(f)
        print(tam, t.size, os.path.getsize(f))
        dong.append(f"  {tam}: {{\n    w: {RONG},\n    h: {H},\n    canh: {{\n" + "".join(f"      {k}: {json.dumps(v)},\n" for k, v in ghi.items()) + "    },\n  },\n")
    print("tổng", tong)
    with open(os.path.join(RA, "src", "data", "tranh-dong.ts"), "w", encoding="utf-8", newline="") as f:
        f.write(
            "// Tranh động của chiêu thức (T89, docs/107): mỗi linh căn một tấm trong hinh/tranh/. File do cong-cu/hinh/dong_tranh_dong.py ghi ra, đừng sửa tay.\n"
            "// VFX: KanaWorks_AI (@KanaWorks_AI), giấy phép ở docs/06.\n\n"
            "/** Một cảnh động: x, y của ô đầu, rộng và cao một ô, số ô mỗi hàng, số khung, gốc đứng theo bề cao (0 tới 1), 1 là mọc từ đất, 1 là lặp */\n"
            "export type CanhDong = readonly [number, number, number, number, number, number, number, number, number];\n\n"
            "export interface TamDong {\n  w: number;\n  h: number;\n  canh: Record<string, CanhDong>;\n}\n\n"
            "export const TRANH_DONG: Record<string, TamDong> = {\n" + "".join(dong) + "};\n"
        )


main()
