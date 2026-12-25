# Đóng các tờ hư ảnh nền đen (fx-1, fx-2, fx-3; mỗi tờ 3x3 ô) chồng dọc thành public/assets/hinh/hieu-ung.webp (1024 x 3072).
# Chạy: python cong-cu/hinh/dong_hieu_ung.py <thư mục tranh gốc> — đổi số tờ thì sửa HANG_ANH trong src/render/net/loai.ts.
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
DST = ROOT / "public" / "assets" / "hinh" / "hieu-ung.webp"
TO = ("fx-1", "fx-2", "fx-3")
CANH = 1024
MEP = 6.0


def sach_nen(im: Image.Image) -> Image.Image:
    """Kéo nền gần đen về đen hẳn, tăng nhẹ độ rực, làm tối mềm mép từng ô để vẽ cộng sáng không lộ khung vuông."""
    rgb = im.convert("RGB")
    if rgb.size != (CANH, CANH):
        rgb = rgb.resize((CANH, CANH), Image.Resampling.LANCZOS)
    lut = [0 if i < 7 else min(255, int((i - 7) * 255 / 248)) for i in range(256)]
    rgb = ImageEnhance.Color(rgb.point(lut * 3)).enhance(1.06)
    o = CANH / 3.0
    v = np.arange(CANH) % o
    f = np.clip(np.minimum(v, o - 1.0 - v) / MEP, 0, 1)
    a = np.asarray(rgb).astype(np.float32) * (f[:, None] * f[None, :])[..., None]
    return Image.fromarray(a.astype(np.uint8))


def main() -> None:
    goc = Path(sys.argv[1])
    out = Image.new("RGB", (CANH, CANH * len(TO)))
    for i, t in enumerate(TO):
        out.paste(sach_nen(Image.open(goc / f"{t}.webp")), (0, i * CANH))
    out.save(DST, format="WEBP", quality=84, method=6)
    print(f"Đã đóng {DST} ({out.size[0]}x{out.size[1]}, {DST.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
