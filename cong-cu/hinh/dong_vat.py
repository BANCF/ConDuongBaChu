# Đóng các tờ biểu tượng vẽ bằng bộ tạo ảnh (T65, docs/71) thành hinh/vat.webp, mỗi biểu tượng một ô 96 điểm.
# python cong-cu/hinh/dong_vat.py <thư mục tờ gốc>. Tờ nền hồng: món đồ; tờ nền đen: hình chiêu vuông; tờ nền trong: đã tách sẵn. Tờ nào chưa có thì bỏ qua.
# Thêm --noi: giữ nguyên mọi ô đang có trong vat.webp, chỉ cắt thêm những mã mới (dùng khi máy này không đủ tờ gốc cũ).
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from tach_nen import anh, cat_o, hop, khoa, net, nen_den, thu

GOC = Path(__file__).resolve().parents[2]
NGUON = Path(sys.argv[1])
O, COT = 96, 16
TO = json.loads((Path(__file__).parent / 'to_vat.json').read_text(encoding='utf-8'))


def mo(t, kieu='RGB'):
    for d in ('.webp', '.png'):
        if (NGUON / (t + d)).exists():
            return Image.open(NGUON / (t + d)).convert(kieu)


def vua(t, le=2):
    """Cắt sát món đồ, thu vào giữa ô"""
    x, y, m, n = hop(t, 0.12)
    q = t[y:n, x:m]
    k = (O - le * 2) / max(m - x, n - y)
    w, h = max(1, round((m - x) * k)), max(1, round((n - y) * k))
    p = net(thu(q, w, h), 0.35)
    o = np.zeros((O, O, 4), np.float32)
    a, b = (O - w) // 2, (O - h) // 2
    o[b : b + h, a : a + w] = p
    return o


def bo_quang(t):
    """Tờ nền hồng mà món có quầng sáng: quầng lẫn nền nên tách ra bị ám xanh, bỏ quầng, chỉ giữ phần đặc"""
    a = np.clip((t[..., 3:] - 0.82) / 0.17, 0, 1)
    a = a * a * (3 - 2 * a)
    return np.dstack([t[..., :3], a])


def vuong(im, cot, hang):
    """Tờ hình chiêu: các ô vuông cách đều trên nền đen, tìm lề chung rồi cắt"""
    a = np.asarray(im).max(-1)
    w, h = im.width // cot, im.height // hang
    sang_x = np.stack([a[:, i * w : (i + 1) * w].max(0) for i in range(cot)]).max(0) > 40
    sang_y = np.stack([a[i * h : (i + 1) * h].max(1) for i in range(hang)]).max(0) > 40
    x0, x1 = np.nonzero(sang_x)[0][[0, -1]]
    y0, y1 = np.nonzero(sang_y)[0][[0, -1]]
    ra = []
    for j in range(hang):
        for i in range(cot):
            q = im.crop((i * w + x0, j * h + y0, i * w + x1 + 1, j * h + y1 + 1)).resize((O, O), Image.BOX if x1 - x0 > O * 1.8 else Image.LANCZOS)
            f = np.asarray(q).astype(np.float32) / 255
            ra.append(net(np.dstack([f, np.ones((O, O), np.float32)]), 0.35))
    return ra


ten, hinh = [], []
if '--noi' in sys.argv:
    ten = re.findall(r"'([^']+)'", (GOC / 'src/data/hinh-net.ts').read_text(encoding='utf-8').split('[] = [')[1])
    cu = np.asarray(Image.open(GOC / 'public/assets/hinh/vat.webp').convert('RGBA')).astype(np.float32) / 255
    hinh = [cu[i // COT * O : (i // COT + 1) * O, i % COT * O : (i % COT + 1) * O] for i in range(len(ten))]
for t in TO:
    if all(not m or m in ten for m in t['ma']):
        continue
    im = mo(t['to'], 'RGBA' if t['nen'] == 'trong' else 'RGB')
    if im is None:
        print('chưa có', t['to'])
        continue
    c, h = t.get('luoi', [4, 4])
    if t['nen'] == 'den':
        o = vuong(im, c, h)
    elif t['nen'] == 'trong':
        # tờ đã tách nền sẵn (tọa kỵ, linh thú dựng khối: yeu3d/dong_ky.py)
        a, w = np.asarray(im).astype(np.float32) / 255, im.width // c
        o = [vua(a[j * w : (j + 1) * w, i * w : (i + 1) * w]) for j in range(h) for i in range(c)]
    elif t['nen'] == 'sang':
        o = [vua(q) for q in cat_o(nen_den(im), c, h)]
    elif 'hop' in t:
        k = khoa(im)
        o = [vua(k[y:n, x:m]) for x, y, m, n in t['hop']]
    else:
        o = [vua(bo_quang(q) if t.get('quang') else q) for q in cat_o(khoa(im), c, h)]
    for ma, q in zip(t['ma'], o):
        if not ma or ma in ten:
            continue
        ten.append(ma)
        hinh.append(q)

H = -(-len(ten) // COT)
W = np.zeros((H * O, COT * O, 4), np.float32)
for i, q in enumerate(hinh):
    W[i // COT * O : (i // COT + 1) * O, i % COT * O : (i % COT + 1) * O] = q
f = GOC / 'public/assets/hinh/vat.webp'
anh(W).save(f, quality=88, alpha_quality=92, method=6)
ds = '\n'.join('  ' + ', '.join(f"'{x}'" for x in ten[i : i + 8]) + ',' for i in range(0, len(ten), 8))
s = GOC / 'src/data/hinh-net.ts'
s.write_text(
    '// Biểu tượng nét cao trong hinh/vat.webp (T65, docs/71): ô 96 điểm, 16 cột, đúng thứ tự dưới đây. Do cong-cu/hinh/dong_vat.py ghi ra.\n'
    '// i/... trùng tên khung trong atlas, k/... là hình chiêu, m/... là nút menu.\n'
    f"export const HINH_NET: string[] = [\n{ds}\n];\n",
    encoding='utf-8',
    newline='\n',
)
print(len(ten), 'biểu tượng', f.stat().st_size // 1000, 'KB')
