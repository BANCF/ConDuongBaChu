# Đóng tấm binh khí nét cao cho lớp hiệu ứng chiêu: public/assets/hinh/binh-khi.webp và src/render/net/binh-o.ts (T64, docs/70).
# Chạy: python -X utf8 cong-cu/hinh/dong_binh.py <thư mục tờ vẽ gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from tach_nen import cat_o, hop, khoa  # noqa: E402

GOC = Path(__file__).resolve().parents[2]
LE = 12  # lề quanh mỗi hình, đủ cho quầng sáng lấy từ mức mip 3
RONG = 1024

# tên: (tờ, ô trong lưới 4x4, góc của mũi trong tờ vẽ tính theo độ, cạnh dài tối đa); mũi xoay về bên phải
O = {
    'kiem': ('g1', 0, 45, 300),
    'kiem_loi': ('g1', 7, 45, 300),
    'kiem_bang': ('g1', 6, 45, 300),
    'kiem_thuy': ('h1', 0, 45, 300),
    'kiem_hoa': ('h1', 1, 45, 300),
    'kiem_kim': ('h3', 0, 45, 300),
    'kiem_moc': ('thu-1', 0, 45, 300),
    'dao': ('g1', 1, 45, 300),
    'dao_loi': ('g1', 8, 45, 300),
    'dao_hoa': ('thu-1', 1, 45, 300),
    'dao_phong': ('h3', 3, 45, 300),
    'dao_moc': ('h1', 3, 45, 300),
    'dao_tho': ('h1', 2, 45, 300),
    'dao_kim': ('h3', 2, 45, 300),
    'thuong': ('thu-1', 2, 45, 300),
    'thuong_loi': ('h3', 4, 45, 300),
    'thuong_hoa': ('h1', 5, 45, 300),
    'thuong_bang': ('g1', 10, 45, 300),
    'thuong_kim': ('g1', 11, 45, 300),
    'thuong_thuy': ('h3', 5, 45, 300),
    'quyen': ('g1', 3, 45, 190),
    'quyen_tho': ('h1', 6, 45, 190),
    'quyen_bang': ('h1', 7, 45, 190),
    'quyen_hoa': ('g1', 13, 45, 190),
    # cung: hướng bắn trong tờ vẽ là góc trái trên nên xoay 135 độ
    'cung': ('g1', 4, 135, 300),
    'cung_kim': ('thu-1', 4, 135, 300),
    'cung_hoa': ('h3', 8, 135, 300),
    'cung_bang': ('h3', 9, 135, 300),
    'cung_moc': ('h1', 9, 135, 300),
    'cung_tho': ('h1', 8, 135, 300),
    'cung_phong': ('g1', 15, 135, 300),
    'chuong': ('thu-1', 7, 0, 240),
    'thap': ('thu-1', 8, 0, 240),
    'an': ('thu-1', 11, 0, 240),
    'dinh': ('h2', 8, 0, 240),
    # mười sáu dạng binh khí (T111): tên theo tiền tố mã chiêu trong src/data/bo-binh.ts
    'phien': ('dang-1a', 0, 90, 270),
    'liem': ('dang-1b', 1, 45, 290),
    'cam': ('dang-1a', 2, 45, 290),
    'phattran': ('dang-1a', 3, 45, 270),
    'trao': ('dang-1a', 4, 45, 240),
    'hoan': ('dang-1b', 5, 45, 220),
    'no': ('dang-1a', 6, 45, 270),
    'phidao': ('dang-1a', 7, 45, 240),
    'songkiem': ('dang-1a', 8, 90, 250),
    'trongkiem': ('dang-1a', 9, 45, 290),
    'nhuyenkiem': ('dang-1a', 10, 45, 270),
    'loandao': ('dang-1a', 11, 45, 280),
    'phu': ('dang-1a', 12, 45, 280),
    'con': ('dang-1a', 13, 45, 290),
    'kich': ('dang-1a', 14, 45, 300),
    'dinhba': ('dang-1a', 15, 45, 300),
    # một thanh lẻ tách từ chùm phi đao, dùng cho dao đang bay
    'phidao1': ('dang-1a', 7, 45, 140),
}

# khoanh đa giác sau khi xoay và cắt sát: chỉ giữ phần bên trong
KHOANH = {'phidao1': [(58, 138.5), (96, 138), (109, 130), (198, 140), (198, 146), (110, 159), (96, 152), (58, 152)]}


def xoay(t, goc):
    """Xoay ảnh RGBA 0..1 theo góc (độ, chiều kim đồng hồ) trên ảnh đã nhân alpha"""
    if not goc:
        return t
    p = t.copy()
    p[..., :3] *= p[..., 3:4]
    ch = [np.asarray(Image.fromarray(p[..., i], 'F').rotate(-goc, Image.BICUBIC, expand=True)) for i in range(4)]
    o = np.dstack(ch)
    al = np.clip(o[..., 3], 0, 1)
    f = np.where(al[..., None] > 1e-3, o[..., :3] / np.maximum(al, 1e-3)[..., None], 0)
    return np.dstack([np.clip(f, 0, 1), al])


def main():
    nguon = Path(sys.argv[1])
    to = {}
    ds = []
    for ten, (t, o, goc, dai) in O.items():
        if t not in to:
            to[t] = cat_o(khoa(Image.open(nguon / f'{t}.webp')), 4, 4)
        q = xoay(to[t][o], goc)
        x0, y0, x1, y1 = hop(q, 0.12)
        q = q[y0:y1, x0:x1]
        if ten in KHOANH:
            m = Image.new('L', (q.shape[1] * 4, q.shape[0] * 4))
            ImageDraw.Draw(m).polygon([(a * 4, b * 4) for a, b in KHOANH[ten]], fill=255)
            q = q.copy()
            q[..., 3] *= np.asarray(m.resize((q.shape[1], q.shape[0]), Image.LANCZOS), np.float32) / 255
            x0, y0, x1, y1 = hop(q, 0.12)
            q = q[y0:y1, x0:x1]
        k = min(1, dai / max(q.shape[:2]))
        im = Image.fromarray((q * 255 + 0.5).astype(np.uint8), 'RGBA')
        if k < 1:
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        ds.append((ten, im))
    ds.sort(key=lambda d: -d[1].height)
    x = y = cao = 0
    cho = {}
    for ten, im in ds:
        w, h = im.width + LE * 2, im.height + LE * 2
        if x + w > RONG:
            x, y, cao = 0, y + cao, 0
        cho[ten] = (x + LE, y + LE, im.width, im.height)
        x += w
        cao = max(cao, h)
    ca = (y + cao + 15) // 16 * 16
    tam = Image.new('RGBA', (RONG, ca))
    for ten, im in ds:
        tam.paste(im, cho[ten][:2])
    ra = GOC / 'public/assets/hinh/binh-khi.webp'
    tam.save(ra, 'WEBP', quality=90, method=6, alpha_quality=95)
    dong = [
        '// Vị trí từng hình trong public/assets/hinh/binh-khi.webp (x, y, rộng, cao). Do cong-cu/hinh/dong_binh.py viết ra, không sửa tay.',
        f'export const BINH_CO = [{RONG}, {ca}] as const;',
        '',
        f'export const BINH_LE = {LE};',
        '',
        'export const BINH_O: Record<string, readonly [number, number, number, number]> = {',
    ]
    dong += [f"  {t}: [{', '.join(map(str, cho[t]))}]," for t in O]
    dong += ['};', '']
    (GOC / 'src/render/net/binh-o.ts').write_text('\n'.join(dong), encoding='utf8', newline='\n')
    print(ra.name, tam.size, ra.stat().st_size // 1024, 'KB', len(ds), 'hình')


main()
