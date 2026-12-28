"""Cắt và nén hình cho trang giới thiệu (T119).
Chạy: python cong-cu/hinh/trang_chu.py <thư mục ảnh chụp trong game>
Ảnh chụp 1280x800 trong game, giấu nút và chữ. Ra public/assets/trang-chu/: cg-*.webp, co-*.webp, binh-khi.webp.
"""
import os
import re
import sys

from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RA = os.path.join(GOC, "public/assets/trang-chu")
# tên ra: (ảnh chụp, tâm x, tâm y, chiều cao lấy trong ảnh, rộng ra, cao ra)
CANH = {
    "cg-luyen-khi": ("luyen-khi", 660, 440, 620, 400, 460),
    "cg-truc-co": ("truc-co-c-0", 640, 440, 640, 400, 460),
    "cg-kim-dan": ("kim-dan", 560, 400, 700, 400, 460),
    "cg-nguyen-anh": ("nguyen-anh-0", 700, 420, 600, 400, 460),
    "cg-hoa-than": ("hoa-than-0", 560, 400, 640, 400, 460),
    "cg-luyen-hu": ("luyen-hu-0", 640, 420, 640, 400, 460),
    "cg-hop-the": ("hop-the", 590, 330, 640, 400, 460),
    "cg-do-kiep": ("do-kiep", 700, 400, 640, 400, 460),
    "co-phuong": ("phuonga", 640, 400, 700, 760, 400),
    "co-thap": ("thap3", 1010, 480, 640, 360, 560),
    "co-thu": ("truc-co", 660, 360, 440, 400, 340),
    "co-thien": ("thien2", 640, 420, 560, 640, 330),
    "co-trum": ("ngob-1", 640, 380, 640, 640, 360),
}
BINH = ["sword", "dao3", "spear2", "claw2", "bow2", "staff3"] + [
    d + "_linh"
    for d in (
        "song_kiem trong_kiem phu liem con trao no phien nhuyen_kiem loan_dao kich dinh_ba hoan phi_dao cam phat_tran"
    ).split()
]
O = 96
NHO = 80


def canh(tu):
    for ten, (anh, x, y, cao, w, h) in CANH.items():
        i = Image.open(os.path.join(tu, anh + ".jpg")).convert("RGB")
        cao = min(cao, i.height)
        rong = min(i.width, cao * w / h)
        x0 = max(0, min(i.width - rong, x - rong / 2))
        y0 = max(0, min(i.height - cao, y - cao / 2))
        i = i.crop((round(x0), round(y0), round(x0 + rong), round(y0 + cao))).resize((w, h), Image.LANCZOS)
        i.save(os.path.join(RA, ten + ".webp"), "WEBP", quality=42, method=6)


def binh():
    ten = re.findall(r"^\s+'([\w/]+)',", open(os.path.join(GOC, "src/data/hinh-net.ts"), encoding="utf-8").read(), re.M)
    tam = Image.open(os.path.join(GOC, "public/assets/hinh/vat.webp")).convert("RGBA")
    ra = Image.new("RGBA", (NHO * len(BINH), NHO))
    for n, t in enumerate(BINH):
        k = ten.index("i/" + t)
        x, y = k % 16 * O, k // 16 * O
        ra.paste(tam.crop((x, y, x + O, y + O)).resize((NHO, NHO), Image.LANCZOS), (n * NHO, 0))
    ra.save(os.path.join(RA, "binh-khi.webp"), "WEBP", quality=66, alpha_quality=40, method=6)


if __name__ == "__main__":
    canh(sys.argv[1])
    binh()
    for f in sorted(os.listdir(RA)):
        print(f, os.path.getsize(os.path.join(RA, f)))
