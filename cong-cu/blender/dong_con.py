# Đóng tấm hình Bắc Minh Băng Côn từ các khung bang_con.py chụp: python cong-cu/blender/dong_con.py <thư mục .npz>
# Ghi public/assets/hinh/ky/bang_con.webp (một hàng 12 nhịp, dưới là mặt nạ nửa cỡ phần nằm trước người cưỡi) và src/data/thu-bay.ts.
import os
import sys

import numpy as np
from PIL import Image

from hau import hoan

W, H, N = 320, 256, 12
CHAN = (160, 240)
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def dam(im):
    """Đậm lại một chút: trong cảnh có đèn, tranh sáng bị nhạt đi"""
    a = np.asarray(im).astype(float) / 255
    c = a[..., :3]
    tb = c.mean(-1, keepdims=True)
    c = np.clip(tb + (c - tb) * 1.16, 0, 1) ** 1.22
    return Image.fromarray((np.dstack([c, a[..., 3]]) * 255 + 0.5).astype("u1"), "RGBA")


def main():
    tam = Image.new("RGBA", (W * N, H + H // 2))
    ghe, duoi = [], []
    for i in range(N):
        im, tr, g, c = hoan(f"{sys.argv[1]}/k{i:02d}.npz", W, H)
        tam.paste(dam(im), (i * W, 0))
        nho = Image.new("RGBA", (W // 2, H // 2), (0, 0, 0, 255))
        nho.putalpha(tr.resize((W // 2, H // 2), Image.LANCZOS))
        tam.paste(nho, (i * W // 2, H))
        ghe.append([round((g[0] - CHAN[0]) / 2, 1), round((CHAN[1] - g[1]) / 2, 1)])
        duoi.append([round((c[0] - CHAN[0]) / 2, 1), round((CHAN[1] - c[1]) / 2, 1)])
    a = np.array(tam)
    a[a[..., 3] == 0] = 0
    ra = os.path.join(GOC, "public", "assets", "hinh", "ky", "bang_con.webp")
    Image.fromarray(a).save(ra, quality=86, alpha_quality=88, method=6)
    dong = lambda ds: "    [\n" + "".join(f"      [{x:g}, {y:g}],\n" for x, y in ds) + "    ],\n"
    with open(os.path.join(GOC, "src", "data", "thu-bay.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"""// Sinh ra bởi cong-cu/blender/dong_con.py (T88), không sửa tay. Tọa kỵ bay: tấm có {N} cột nhịp nối vòng, đứng yên cũng vỗ vây.
import type {{ ThuId }} from './thu-cuoi';

/** Mấy cột nhịp */
export const BAY_NHIP: Partial<Record<ThuId, number>> = {{ bang_con: {N} }};
export const BAY_TAM = {{ bang_con: [{W}, {H}, {CHAN[0]}, {CHAN[1]}] as [number, number, number, number] }};
/** Chỗ ngồi theo hướng rồi theo nhịp (điểm của cảnh) */
export const BAY_GHE: Partial<Record<ThuId, [number, number][][]>> = {{
  bang_con: [
{dong(ghe)}  ],
}};
/** Chót đuôi theo hướng rồi theo nhịp: lệch ngang, cao hơn chân */
export const BAY_DUOI: Partial<Record<ThuId, [number, number][][]>> = {{
  bang_con: [
{dong(duoi)}  ],
}};
""")
    print(os.path.getsize(ra) // 1024, "KB", tam.size)


main()
