# Cắt các khung giao diện vẽ bằng bộ tạo ảnh (T65, docs/71) thành từng tấm trong public/assets/hinh/khung/.
# python cong-cu/hinh/dong_khung.py <thư mục tờ gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from tach_nen import anh, hop, khoa, net, thu

GOC = Path(__file__).resolve().parents[2]
NGUON = Path(sys.argv[1])
RA = GOC / 'public/assets/hinh/khung'
RA.mkdir(exist_ok=True)
kho = {}


def to(t):
    if t not in kho:
        kho[t] = khoa(Image.open(NGUON / (t + '.webp')))
    return kho[t]


# tên: (tờ, khung bao rộng tay, tỷ lệ giữ, lòng cần đục rỗng: khung bao và độ tối)
KHUNG = {
    'vong-mat': ('hud-1', (30, 30, 330, 330), 0.8, None),
    'thanh': ('hud-1', (380, 110, 1000, 230), 1, (420, 152, 892, 192, 0.24)),
    'o': ('hud-1', (385, 390, 620, 625), 1, None),
    'bien-son': ('hud-1', (220, 680, 800, 830), 1, None),
    'nut-vang': ('hud-1', (36, 860, 325, 990), 1, None),
    'nut-go': ('hud-1', (375, 860, 660, 990), 1, None),
    'dong': ('hud-1', (780, 860, 910, 990), 1, None),
    'vong-ban-do': ('ui-vanh', (30, 30, 994, 994), 0.6, None),
    'trum': ('ui-trum', (10, 5, 1335, 262), 0.75, (226, 137, 1118, 191, 0.235)),
    'chi-sen': ('ui-trum', (90, 268, 1250, 364), 0.7, None),
    'cuon': ('ui-trum', (280, 366, 1064, 574), 0.75, None),
    'bien-den': ('ui-trum', (232, 568, 1112, 722), 0.75, None),
}
for ten, (t, (x, y, m, n), k, long) in KHUNG.items():
    a = to(t)[y:n, x:m].copy()
    if long:
        # lòng thanh: điểm tối nằm trong khung chữ nhật cho sẵn thì đục rỗng để thanh màu chạy bên dưới
        i, j, p, q = (long[0] - x, long[1] - y, long[2] - x, long[3] - y)
        v = a[j:q, i:p]
        toi = v[..., :3].max(-1) < long[4]
        v[..., 3] = np.where(toi, 0, v[..., 3])
    bx = hop(a, 0.3)
    if long:
        print('  lòng tính từ góc khung bao:', [int(round((c - d) * k)) for c, d in zip(long[:4], (x + bx[0], y + bx[1]) * 2)])
    a = a[bx[1] : bx[3], bx[0] : bx[2]]
    if k != 1:
        a = net(thu(a, round(a.shape[1] * k), round(a.shape[0] * k)), 0.3)
    anh(a).save(RA / (ten + '.webp'), quality=92, alpha_quality=100, method=6)
    print(ten, a.shape[1], a.shape[0], (RA / (ten + '.webp')).stat().st_size // 1000, 'KB')

# khung bảng lớn: khung ô đồ nhưng lòng trong suốt, chỉ giữ viền vàng và hoa văn góc
a = np.asarray(Image.open(RA / 'o.webp').convert('RGBA')).astype(float) / 255
h, w = a.shape[:2]
long = a[h // 2 - 20 : h // 2 + 20, w // 2 - 20 : w // 2 + 20, :3].reshape(-1, 3).mean(0)
xa = np.abs(a[..., :3] - long).max(-1)
yy, xx = np.mgrid[:h, :w]
trong = (xx > 27) & (xx < w - 28) & (yy > 27) & (yy < h - 28)
a[..., 3] = np.where(trong, a[..., 3] * np.clip((xa - 0.09) / 0.12, 0, 1), a[..., 3])
anh(a).save(RA / 'khung.webp', quality=92, alpha_quality=100, method=6)
print('khung', w, h)
