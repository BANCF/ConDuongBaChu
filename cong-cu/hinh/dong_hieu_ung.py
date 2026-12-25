# Đóng ảnh mẫu 3x3 ô (.viec/mau-hinh-ve.png) thành public/assets/hinh/hieu-ung.webp (1024x1024, chất lượng 86, nền đen).
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / ".viec" / "mau-hinh-ve.png"
DST = ROOT / "public" / "assets" / "hinh" / "hieu-ung.webp"


def clean_black_bg(im: Image.Image) -> Image.Image:
    """Kéo nhẹ nền gần đen về đen tuyệt đối và làm mềm viền mỗi ô 3x3 để khi vẽ cộng sáng không lộ khung."""
    rgb = im.convert("RGB")
    if rgb.size != (1024, 1024):
        rgb = rgb.resize((1024, 1024), Image.Resampling.LANCZOS)
    # Khử nhiễu nền đen (< 7 về 0) để vẽ cộng sáng không tạo ô vuông xám
    lut = [0 if i < 7 else min(255, int((i - 7) * 255 / 248)) for i in range(256)]
    rgb = rgb.point(lut * 3)
    # Tăng nhẹ độ rực màu
    rgb = ImageEnhance.Color(rgb).enhance(1.06)

    # Làm tối mềm 4px ở mép mỗi ô 3x3 để không rò sang ô kề nhau khi lấy mẫu tuyến tính (GL_LINEAR)
    w, h = rgb.size
    px = rgb.load()
    cell_w = w / 3.0
    cell_h = h / 3.0
    fade = 6.0
    for y in range(h):
        ly = y % cell_h
        dy = min(ly, cell_h - 1.0 - ly)
        fy = 1.0 if dy >= fade else max(0.0, dy / fade)
        for x in range(w):
            lx = x % cell_w
            dx = min(lx, cell_w - 1.0 - lx)
            fx = 1.0 if dx >= fade else max(0.0, dx / fade)
            f = fx * fy
            if f < 1.0:
                r, g, b = px[x, y]
                px[x, y] = (int(r * f), int(g * f), int(b * f))
    return rgb


def main() -> None:
    if not SRC.exists():
        raise FileNotFoundError(f"Không tìm thấy ảnh nguồn: {SRC}")
    DST.parent.mkdir(parents=True, exist_ok=True)
    out = clean_black_bg(Image.open(SRC))
    out.save(DST, format="WEBP", quality=86, method=6)
    kb = DST.stat().st_size / 1024
    print(f"Đã đóng {DST} ({out.size[0]}x{out.size[1]}, {kb:.1f} KB)")


if __name__ == "__main__":
    main()
