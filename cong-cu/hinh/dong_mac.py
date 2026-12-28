# Đóng biểu tượng 90 món mặc và pháp bảo vẽ bằng bộ tạo ảnh (T92, docs/99): cắt tờ nền hồng thành ô 96 điểm.
# python cong-cu/hinh/dong_mac.py <thư mục có mon.json và to/tb-1..6.png> <thư mục ra>, rồi python cong-cu/hinh/dong_dang.py --mac <thư mục ra>
# mon.json: 90 mã món theo thứ tự trong docs/99. Hai ô cuối tờ 6 vẽ lại cho món số 1 và số 44.
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from tach_nen import anh, cat_o, hop, khoa, net, thu

O = 96
VAO, RA = Path(sys.argv[1]), Path(sys.argv[2])


def vua(t, le=2):
    """Cắt sát món đồ, thu vào giữa ô 96 điểm"""
    x, y, m, n = hop(t, 0.12)
    k = (O - le * 2) / max(m - x, n - y)
    w, h = max(1, round((m - x) * k)), max(1, round((n - y) * k))
    o = np.zeros((O, O, 4), np.float32)
    a, b = (O - w) // 2, (O - h) // 2
    o[b : b + h, a : a + w] = net(thu(t[y:n, x:m], w, h), 0.35)
    return o


RA.mkdir(parents=True, exist_ok=True)
MON = json.loads((VAO / "mon.json").read_text(encoding="utf-8"))
MON += [MON[0], MON[43]]
o = 0
for i in range(1, 7):
    cot, hang = (4, 4) if i < 6 else (4, 3)
    p = VAO / "to" / f"tb-{i}.png"
    if p.exists():
        for ma, t in zip(MON[o : o + cot * hang], cat_o(khoa(Image.open(p)), cot, hang)):
            anh(vua(t)).save(RA / f"{ma}.png")
    o += cot * hang
