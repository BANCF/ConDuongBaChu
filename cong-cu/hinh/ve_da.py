"""Tìm chỗ lát gạch trên từng tấm nền (T77, docs/84) và ghi mặt nạ vào public/assets/nen/da/<khu>.webp.

Gạch do `paint_cobbles` của tao-nen.py kẻ: hàng nào cũng bắt đầu bằng một vạch sáng đúng màu S[3] * 0.98 và kết bằng mạch S[0] * 0.62.
Dò đúng hai vạch ấy thì ra từng viên, không đoán theo vùng màu. Mặt nạ một phần tư cỡ nền: 255 là có gạch.
Chạy: python -X utf8 cong-cu/hinh/ve_da.py [thư mục ảnh kiểm] [khu...]
"""

import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

GOC = Path(__file__).resolve().parents[2]
NEN = GOC / "public/assets/nen"
RA = NEN / "da"


def bang_mau():
    s = (GOC / "src/data/chat-dat.ts").read_text(encoding="utf-8")
    ra = {}
    for ten, than in re.findall(r"^  (\w+): \{(.*?)^  \},", s, re.S | re.M):
        m = {k: [int(x, 16) for x in re.findall(r"0x([0-9a-f]{6})", v)] for k, v in re.findall(r"\b([gdsw]): \[(.*?)\]", than, re.S)}
        ra[ten] = {k: np.array([[(c >> 16) & 255, (c >> 8) & 255, c & 255] for c in v], float) for k, v in m.items()}
    return ra


def vien(a, S, buoc):
    """Các viên gạch của một cỡ hàng: (x0, y0, x1, y1)"""
    h, w = a.shape[:2]
    ra = []
    tren = np.abs(a - S[3] * 0.98).max(-1) < 9
    duoi = np.abs(a - S[0] * 0.62).max(-1) < 9
    for y in range(0, h - buoc, buoc):
        t = tren[y + 1]
        if not t.any():
            continue
        d = np.diff(np.r_[0, t.astype(int), 0])
        for x0, x1 in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            if x1 - x0 >= 9 and duoi[min(h - 1, y + buoc), x0:x1].mean() > 0.45:
                ra.append((max(0, x0 - 1), y + 1, min(w, x1 + 2), min(h, y + buoc + 1)))
    return ra


if __name__ == "__main__":
    xem = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    chon = sys.argv[2:]
    RA.mkdir(exist_ok=True)
    tong = 0
    for ten, m in bang_mau().items():
        f = NEN / f"{ten}.webp"
        if (chon and ten not in chon) or not f.exists() or len(m["s"]) < 4:
            continue
        a = np.asarray(Image.open(f).convert("RGB")).astype(float)
        tot = max((vien(a, m["s"], b) for b in (16, 17, 19)), key=len)
        dich = RA / f"{ten}.webp"
        if len(tot) < 12:
            print(f"{ten:16} {len(tot):5} viên, bỏ")
            dich.unlink(missing_ok=True)
            continue
        h, w = a.shape[:2]
        k = np.zeros((h, w), np.uint8)
        for x0, y0, x1, y1 in tot:
            k[y0:y1, x0:x1] = 255
        im = Image.fromarray(k).resize((w // 4, h // 4), Image.BOX)
        im.convert("RGB").save(dich, quality=60, method=6)
        tong += dich.stat().st_size
        print(f"{ten:16} {len(tot):5} viên {k.mean() / 2.55:5.1f}% {dich.stat().st_size:6} byte")
        if xem:
            o = a * 0.6
            o[k > 0] = o[k > 0] * 0.4 + np.array([255, 60, 60]) * 0.6
            Image.fromarray(o.astype(np.uint8)).resize((w // 4, h // 4), Image.LANCZOS).save(xem / f"da-{ten}.png")
    print(tong // 1024, "KB")
