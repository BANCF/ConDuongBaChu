"""Ghép ảnh xem trước khi chia sẻ link (1200x630, dưới 180 KB) từ nen-ngang.webp và logo.webp (T99).

Chạy: python cong-cu/hinh/anh_chia_se.py
"""

from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / "public" / "assets" / "hinh" / "dang-nhap"
W, H = 1200, 630
MAX_BYTES = 180 * 1024


def cover_crop(im: Image.Image, w: int, h: int) -> Image.Image:
    """Phóng/cắt vừa khít cỡ đích, giữ nguyên tỷ lệ và ưu tiên phần giữa sang phải."""
    scale = max(w / im.width, h / im.height)
    nw, nh = round(im.width * scale), round(im.height * scale)
    resized = im.convert("RGB").resize((nw, nh), Image.LANCZOS)
    x0 = (nw - w) // 2
    y0 = (nh - h) // 2
    return resized.crop((x0, y0, x0 + w, y0 + h))


def add_left_vignette(bg: Image.Image) -> Image.Image:
    """Phủ tối nhẹ bên trái và viền dưới để logo nổi bật khi hiện ở cỡ nhỏ trên Zalo, Messenger."""
    a = np.asarray(bg.convert("RGB"), dtype=np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    nx = xx / W
    ny = yy / H
    left_shade = np.clip((0.56 - nx) / 0.56, 0.0, 1.0) ** 1.45 * 0.44
    bottom_shade = np.clip((ny - 0.72) / 0.28, 0.0, 1.0) ** 1.4 * 0.35
    shade = np.clip(np.maximum(left_shade, bottom_shade), 0.0, 0.52)[..., None]
    dark = np.array([12.0, 10.0, 18.0], dtype=np.float32)
    out = a * (1.0 - shade) + dark * shade
    return Image.fromarray(out.round().astype(np.uint8), "RGB").convert("RGBA")


def drop_shadow(im: Image.Image, radius: float = 12.0, strength: float = 0.62, offset=(0, 8)) -> Image.Image:
    """Bóng mềm phía sau logo để tách khỏi nền mây sáng."""
    pad = int(radius * 3) + max(abs(offset[0]), abs(offset[1]))
    w, h = im.width + pad * 2, im.height + pad * 2
    alpha = Image.new("L", (w, h), 0)
    alpha.paste(im.getchannel("A"), (pad + offset[0], pad + offset[1]))
    blur = alpha.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: min(255, int(v * strength)))
    shadow = Image.new("RGBA", (w, h), (10, 8, 16, 0))
    shadow.putalpha(blur)
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    layer.paste(im, (pad, pad))
    return Image.alpha_composite(shadow, layer)


def build_share_image() -> Path:
    bg = cover_crop(Image.open(DIR / "nen-ngang.webp"), W, H)
    canvas = add_left_vignette(bg)

    logo = Image.open(DIR / "logo.webp").convert("RGBA")
    target_w = 510
    target_h = round(logo.height * target_w / logo.width)
    logo = logo.resize((target_w, target_h), Image.LANCZOS)
    logo_fx = drop_shadow(logo)

    cx = 305
    cy = H // 2
    x = round(cx - logo_fx.width / 2)
    y = round(cy - logo_fx.height / 2)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.paste(logo_fx, (x, y))
    final_rgb = Image.alpha_composite(canvas, layer).convert("RGB")

    out_path = DIR / "chia-se.jpg"
    data = b""
    chosen_q = 0
    for q in range(82, 54, -2):
        buf = BytesIO()
        final_rgb.save(buf, format="JPEG", quality=q, optimize=True, progressive=True, subsampling="4:2:0")
        raw = buf.getvalue()
        if len(raw) < MAX_BYTES:
            data = raw
            chosen_q = q
            break
    if not data:
        raise RuntimeError("Không nén được ảnh chia sẻ xuống dưới 180 KB")

    out_path.write_bytes(data)
    print(f"Đã tạo {out_path.relative_to(ROOT)}: {W}x{H}, {len(data) / 1024:.1f} KB (chất lượng {chosen_q})")
    return out_path


if __name__ == "__main__":
    build_share_image()
