"""Đóng hình 80 binh khí dựng bằng Blender (T87, docs/95) vào vat.webp, atlas.webp và than/do.png.

Dựng hình: cong-cu/blender/mon.py -> chup_vat.py -> xuat_vat.py, ra mỗi món một ô 96 điểm.
Chạy: python cong-cu/hinh/dong_dang.py <thư mục ô 96 điểm> [mã nút khác, ví dụ m/thu_bang_con=tệp.png]
Đồ mặc T92: python cong-cu/hinh/dong_dang.py --mac <thư mục dong_mac.py ghi ra>
Biểu tượng vũ kỹ: python cong-cu/hinh/dong_dang.py --chieu <thư mục ghep_chieu.py ghi ra>
dong-goi-atlas.py gọi sprites() để lấy lại khung nhỏ từ vat.webp, không cần thư mục hình gốc.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from luu_anh import luu_webp

GOC = Path(__file__).resolve().parents[2]
O, COT, CAO_ATLAS = 96, 16, 32


def doc_mon():
    """Mã 80 món theo đúng thứ tự trong dữ liệu của game"""
    ra = []
    for f, h in (("trang-bi-dang.ts", "GEAR_DANG"), ("trang-bi-dang-b.ts", "GEAR_DANG_B")):
        s = (GOC / "src/data" / f).read_text(encoding="utf-8").split(f"export const {h}")[1]
        ra += [m[1] for m in re.finditer(r"\n  (\w+): \{(.*?)\n  \},", s, re.S)]
    return ra


def doc_mac():
    """Mã 90 món mặc và pháp bảo của T92 theo thứ tự trong dữ liệu"""
    ra = []
    for x in "abc":
        s = (GOC / f"src/data/trang-bi-them-{x}.ts").read_text(encoding="utf-8")
        ra += re.findall(r"\n  (\w+): \{\n    n: '", s)
    return ra


def doi_ic(mon):
    """Món nào có hình riêng thì trường ic trỏ về hình ấy"""
    for x in "abc":
        p = GOC / f"src/data/trang-bi-them-{x}.ts"
        s = p.read_text(encoding="utf-8")
        for ma in mon:
            s = re.sub(r"(\n  " + ma + r": \{\n(?:    .*\n)*?    ic: ')[^']+'", r"\g<1>i/" + ma + "'", s)
        p.write_text(s, encoding="utf-8", newline="\n")


def doc_o():
    ten = re.findall(r"'([^']+)'", (GOC / "src/data/hinh-net.ts").read_text(encoding="utf-8").split("[] = [")[1])
    cu = Image.open(GOC / "public/assets/hinh/vat.webp").convert("RGBA")
    return ten, [cu.crop((i % COT * O, i // COT * O, i % COT * O + O, i // COT * O + O)) for i in range(len(ten))]


def thu_atlas(im96):
    """Thu ô 96x96 về cỡ điểm ảnh <=32px có viền tối mảnh 1px giống ve_cap.py"""
    # bỏ quầng sáng của Thiên cấp, Linh cấp: chỉ lấy phần đặc
    d = np.asarray(im96).astype(np.float32)
    d[..., 3] = np.clip((d[..., 3] / 255 - 0.78) / 0.2, 0, 1) * 255
    im96 = Image.fromarray(d.round().astype(np.uint8), "RGBA")
    im = im96.crop(im96.getbbox())
    k = (CAO_ATLAS - 2) / max(im.size)
    a = np.asarray(im).astype(np.float32) / 255.0
    a[..., :3] *= a[..., 3:]
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    p = np.dstack([np.asarray(Image.fromarray(a[..., c]).resize((w, h), Image.BOX)) for c in range(4)])
    dac = p[..., 3] > 0.36
    mau = np.where(dac[..., None], p[..., :3] / np.maximum(p[..., 3:], 1e-3), 0.0)
    tb = mau.mean(-1, keepdims=True)
    mau = np.clip(tb + (mau - tb) * 1.18, 0, 1)
    mau = np.clip((mau - 0.5) * 1.14 + 0.5, 0, 1)
    o = np.zeros((h + 2, w + 2, 4), np.float32)
    o[1:-1, 1:-1, :3] = np.round(mau * 24) / 24
    o[1:-1, 1:-1, 3] = dac
    d = o[..., 3] > 0
    ke = np.zeros_like(d)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        ke |= np.roll(d, (dy, dx), (0, 1))
    ke &= ~d
    o[ke] = (0.07, 0.05, 0.09, 1.0)
    return Image.fromarray((o * 255).round().astype(np.uint8), "RGBA")


def cap_nhat_vat(tiles):
    """Thay hoặc nối các ô 96 điểm vào vat.webp và src/data/hinh-net.ts"""
    hinh_net_p = GOC / "src/data/hinh-net.ts"
    vat_p = GOC / "public/assets/hinh/vat.webp"
    ten, arr = doc_o()
    for k, im in tiles:
        if k in ten:
            arr[ten.index(k)] = im
        else:
            ten.append(k)
            arr.append(im)
    hang = (len(ten) + COT - 1) // COT
    sheet = Image.new("RGBA", (COT * O, hang * O), (0, 0, 0, 0))
    for i, im in enumerate(arr):
        sheet.paste(im, (i % COT * O, i // COT * O))
    sz0 = vat_p.stat().st_size
    sheet.save(vat_p, quality=85, alpha_quality=90, method=6)
    sz1 = vat_p.stat().st_size
    ds = "\n".join("  " + ", ".join(f"'{x}'" for x in ten[i : i + 8]) + "," for i in range(0, len(ten), 8))
    hinh_net_p.write_text(
        "// Biểu tượng nét cao trong hinh/vat.webp (T65, docs/71): ô 96 điểm, 16 cột, đúng thứ tự dưới đây. Do cong-cu/hinh/dong_vat.py và dong_dang.py ghi ra.\n"
        "// i/... trùng tên khung trong atlas, k/... là hình chiêu, m/... là nút menu.\n"
        f"export const HINH_NET: string[] = [\n{ds}\n];\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"vat.webp: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB), tổng {len(ten)} ô")
    return sz1


def cap_nhat_atlas(pix_tiles):
    """Cập nhật hoặc nối các ô pixel vào public/assets/hinh/atlas.webp và atlas.json"""
    ap = GOC / "public/assets/hinh/atlas.webp"
    jp = GOC / "public/assets/hinh/atlas.json"
    fr = json.loads(jp.read_text(encoding="utf-8"))
    cu = Image.open(ap).convert("RGBA")
    sz0 = ap.stat().st_size

    existing_y = [fr["i/" + ma][1] for ma, _ in pix_tiles if ("i/" + ma) in fr]
    if len(existing_y) == len(pix_tiles):
        y_start = min(existing_y) - 1
        new_h = max(cu.height, y_start + 36)
    else:
        y_start = cu.height
        new_h = cu.height + 36

    tam = Image.new("RGBA", (cu.width, new_h), (0, 0, 0, 0))
    tam.paste(cu.crop((0, 0, cu.width, min(cu.height, y_start))), (0, 0))
    x = 1
    y = y_start + 1
    for ma, im in pix_tiles:
        if x + im.width + 2 > tam.width:
            x = 1
            y += 36
            if y + 36 > tam.height:
                mo = Image.new("RGBA", (tam.width, y + 36), (0, 0, 0, 0))
                mo.paste(tam, (0, 0))
                tam = mo
        tam.paste(im, (x, y))
        fr["i/" + ma] = [x, y, im.width, im.height, round(im.width / 2, 1), round(im.height / 2, 1)]
        x += im.width + 2

    luu_webp(tam, str(ap))
    sz1 = ap.stat().st_size
    jp.write_text(json.dumps(fr, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"atlas.webp: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB)")
    return sz1


def cap_nhat_cam_tay(pix_tiles):
    """Nối các hình cầm tay vào hàng trên của public/assets/hinh/than/do.png và than.json"""
    than = GOC / "public/assets/hinh/than"
    dp = than / "do.png"
    jp = than / "than.json"
    sz0 = dp.stat().st_size
    j = json.loads(jp.read_text(encoding="utf-8"))
    for ma, _ in pix_tiles:
        j["do"].pop(ma, None)
    cu = Image.open(dp).convert("RGBA")
    x = max(v[0] + v[2] for v in j["do"].values() if v[1] == 0)
    rong = max(v[0] + v[2] for v in j["do"].values())
    tam = Image.new("RGBA", (max(rong, x + 32 * len(pix_tiles)), cu.height), (0, 0, 0, 0))
    tam.paste(cu.crop((0, 0, rong, cu.height)), (0, 0))
    for ma, im in pix_tiles:
        o = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        o.paste(im, ((32 - im.width) // 2, (32 - im.height) // 2))
        tam.paste(o, (x, 0))
        j["do"][ma] = [x, 0, 32, 32]
        x += 32
    a = np.array(tam)
    a[a[..., 3] == 0] = 0
    Image.fromarray(a).save(dp, optimize=True)
    jp.write_text(json.dumps(j, separators=(",", ":"), ensure_ascii=False), encoding="utf-8", newline="")
    sz1 = dp.stat().st_size
    print(f"do.png: {sz1 // 1024} KB (đổi {(sz1 - sz0) / 1024:+.1f} KB)")
    return sz1


def sprites():
    """Khung nhỏ của 80 binh khí và 90 món mặc cho dong-goi-atlas.py"""
    ten, arr = doc_o()
    ra = []
    for ma in doc_mon() + [q for q in doc_mac() if "i/" + q in ten]:
        im = thu_atlas(arr[ten.index("i/" + ma)])
        ra.append(("i/" + ma, im, None, im.height / 2))
    return ra


if __name__ == "__main__":
    if sys.argv[1] == "--chieu":
        # biểu tượng vũ kỹ ghép từ kho hình của dự án (ghep_chieu.py): chỉ nối vào vat.webp
        cap_nhat_vat([("k/" + t.stem, Image.open(t).convert("RGBA")) for t in sorted(Path(sys.argv[2]).glob("*.png"))])
        sys.exit()
    if sys.argv[1] == "--mac":
        # đồ mặc và pháp bảo T92, cắt bằng dong_mac.py
        co = [(ma, Path(sys.argv[2]) / f"{ma}.png") for ma in doc_mac()]
        o = [(ma, Image.open(t).convert("RGBA")) for ma, t in co if t.exists()]
        cap_nhat_vat([("i/" + ma, im) for ma, im in o])
        cap_nhat_atlas([(ma, thu_atlas(im)) for ma, im in o])
        doi_ic([ma for ma, _ in o])
        sys.exit()
    nguon = Path(sys.argv[1])
    mon = doc_mon()
    o = [(ma, Image.open(nguon / f"{ma}.png").convert("RGBA")) for ma in mon]
    them = [k.split("=", 1) for k in sys.argv[2:]]
    cap_nhat_vat([("i/" + ma, im) for ma, im in o] + [(k, Image.open(t).convert("RGBA")) for k, t in them])
    nho = [(ma, thu_atlas(im)) for ma, im in o]
    cap_nhat_atlas(nho)
    cap_nhat_cam_tay(nho)
