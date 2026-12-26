"""Ghép hình cho 60 vũ kỹ T91 từ tranh hư ảnh (hieu-ung.webp) và binh khí (binh-khi.webp) đã có của dự án: nhuộm theo hệ, xếp lớp, thêm sáng.

Chạy: python cong-cu/hinh/ghep_chieu.py <thư mục ra>  rồi  python cong-cu/hinh/dong_dang.py --chieu <thư mục ra>
"""

import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

GOC = Path(__file__).resolve().parents[2]
N = 288
ANH = ["CHEM", "PHUONG", "RONG_SET", "BANG_NO", "BAT_QUAI", "LOC", "CHUONG", "SET", "THIEN_THACH", "HO", "KIM_THAN", "MA_THAN", "CHUONG2", "SEN", "RONG_NUOC", "QUY", "QUY_THU", "KY_LAN", "TRANG", "NHAT", "TINH_VAN", "HO_DEN", "SONG", "NUI", "KIEM_LUAN", "KIEM_KHI", "DUNG_NHAM"]
# hệ: nền tối, thân màu, sáng
HE = {
    "kim": ("#2a1a06", "#e8a02c", "#fff0b4"),
    "moc": ("#08210f", "#34b85a", "#d6ffc4"),
    "thuy": ("#041c2c", "#1fa0c8", "#c4f6ff"),
    "hoa": ("#2c0805", "#f0501c", "#ffe29a"),
    "tho": ("#22170b", "#b8823c", "#ffe2ac"),
    "bang": ("#0a1f33", "#5cb8ee", "#eefcff"),
    "loi": ("#170a30", "#8a4cf0", "#efdcff"),
    "phong": ("#06231f", "#2cc09a", "#d8fff0"),
    "mac": ("#0c0d14", "#566078", "#f4f7ff"),
    "am": ("#1c0614", "#b0245c", "#ffb8c8"),
}


def rgb(s):
    return np.array([int(s[i : i + 2], 16) for i in (1, 3, 5)]) / 255


T_ANH = Image.open(GOC / "public/assets/hinh/hieu-ung.webp").convert("RGB")
T_BINH = Image.open(GOC / "public/assets/hinh/binh-khi.webp").convert("RGBA")
O_BINH = {m[1]: tuple(int(x) for x in m[2].split(",")) for m in re.finditer(r"\n  (\w+): \[([\d, ]+)\]", (GOC / "src/render/net/binh-o.ts").read_text(encoding="utf-8"))}


def dat(im, co, x, y, goc, guong=False):
    """Đặt ảnh vào giữa (x, y) của khung N, cạnh dài co phần khung, xoay ngược kim đồng hồ goc độ"""
    if guong:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    k = co * N / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im = im.rotate(goc, Image.BICUBIC, expand=True)
    o = Image.new(im.mode, (N, N))
    o.paste(im, (round(x * N - im.width / 2), round(y * N - im.height / 2)))
    return o


def nhuom(a, he):
    """Đổi màu tranh sáng trên nền đen theo hệ, giữ nét sáng tối của tranh"""
    s = a.max(-1)
    d, t, c = (rgb(k) for k in HE[he])
    u = s[..., None]
    q = np.where(u < 0.55, t * (u / 0.55) ** 1.25, t + (c - t) * ((u - 0.55) / 0.45))
    return np.clip(q, 0, 1)


def anh(ten, co=1.0, x=0.5, y=0.5, goc=0, he=None, guong=False, mo=1.0):
    i = ANH.index(ten)
    w, h = T_ANH.width / 3, T_ANH.height / 9
    im = T_ANH.crop((round(i % 3 * w) + 2, round(i // 3 * h) + 2, round((i % 3 + 1) * w) - 2, round((i // 3 + 1) * h) - 2))
    a = np.asarray(im).astype(float) / 255
    # tranh nền đen: khử nền xám nhẹ, mờ dần về mép ô để không lộ khung vuông
    a = np.clip((a - 0.05) / 0.95, 0, 1)
    r = np.linspace(-1, 1, a.shape[0])[:, None], np.linspace(-1, 1, a.shape[1])[None]
    a *= np.clip((1 - np.maximum(np.abs(r[0]), np.abs(r[1]))) / 0.12, 0, 1)[..., None]
    if he:
        a = nhuom(a, he)
    o = np.asarray(dat(Image.fromarray((a * 255).astype("u1")), co, x, y, goc, guong)).astype(float) / 255
    return ("cong", o * mo)


def binh(ten, co=1.0, x=0.5, y=0.5, goc=0, he=None, mo=1.0, guong=False):
    """Binh khí nằm ngang mũi hướng phải trong tranh; cung đứng, dây bên trái"""
    x0, y0, w, h = O_BINH[ten]
    return ("de", np.asarray(dat(T_BINH.crop((x0, y0, x0 + w, y0 + h)), co, x, y, goc, guong)).astype(float) / 255, he, mo)


def tia(x, y, he, day=0.1, manh=1.0, goc=0.0):
    """Cột sáng từ trên trời xuống điểm (x, y), hoặc vệt xiên khi có góc"""
    Y, X = np.mgrid[0:N, 0:N] / N
    a = np.radians(goc)
    d = (X - x) * np.cos(a) + (Y - y) * np.sin(a)
    u = -(X - x) * np.sin(a) + (Y - y) * np.cos(a)
    q = np.exp(-((d / day) ** 2)) * np.clip((0.05 - u) / 0.08, 0, 1)
    loi = np.exp(-((d / (day * 0.35)) ** 2)) * np.clip((0.05 - u) / 0.08, 0, 1)
    _, t, c = (rgb(k) for k in HE[he])
    return ("cong", (q[..., None] * t * 0.9 + loi[..., None] * c) * manh)


def quang(x, y, he, r=0.3, manh=0.8):
    Y, X = np.mgrid[0:N, 0:N] / N
    q = np.exp(-(((X - x) ** 2 + (Y - y) ** 2) / r**2))
    return ("cong", q[..., None] * rgb(HE[he][1]) * manh)


def nen(he, hat):
    d, t, _ = (rgb(k) for k in HE[he])
    r = np.random.default_rng(hat)
    may = np.zeros((N, N))
    for k, w in ((4, 1.0), (9, 0.55), (20, 0.28)):
        may += w * np.asarray(Image.fromarray((r.random((k, k)) * 255).astype("u1")).resize((N, N), Image.BICUBIC)) / 255
    may = (may - may.min()) / (may.max() - may.min())
    Y, X = np.mgrid[-1 : 1 : N * 1j, -1 : 1 : N * 1j]
    v = np.clip(1.15 - 0.75 * np.hypot(X, Y), 0, 1)
    c = d + (t * 0.55 - d) * (may**1.6 * v)[..., None]
    # đốm tàn sáng bay
    s = np.zeros((N, N))
    for _ in range(26):
        x, y, q = r.integers(6, N - 6), r.integers(6, N - 6), r.uniform(0.3, 1)
        s[y - 1 : y + 2, x - 1 : x + 2] += q
    s = np.asarray(Image.fromarray((np.clip(s, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(1.1))) / 255
    return np.clip(c * v[..., None] ** 0.35 + s[..., None] * rgb(HE[he][2]) * 0.9, 0, 1)


def ghep(he, lop, hat):
    c = nen(he, hat)
    for q in lop:
        if q[0] == "cong":
            c = 1 - (1 - c) * (1 - np.clip(q[1], 0, 1))
        else:
            _, o, h, mo = q
            a = o[..., 3] * mo
            hao = np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(11))) / 255
            m = rgb(HE[h or he][1])
            c = 1 - (1 - c) * (1 - np.clip(hao[..., None] * m * 1.5, 0, 0.95))
            c = c * (1 - a[..., None]) + o[..., :3] * a[..., None]
    im = Image.fromarray((np.clip(c, 0, 1) * 255).astype("u1")).resize((96, 96), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(0.8, 70, 0))
    b = np.asarray(im).astype(float) / 255
    b[[0, -1]] *= 0.35
    b[:, [0, -1]] *= 0.35
    return Image.fromarray(np.dstack([(b * 255).astype("u1"), np.full((96, 96), 255, "u1")]), "RGBA")


A, B = anh, binh
XIEN = 45
CHIEU = {
    # Hoàng: một binh khí, một vệt khí
    "kiem_nhanh": ("mac", [A("KIEM_KHI", 1.15, 0.5, 0.52, 20, "mac"), B("kiem", 0.95, 0.47, 0.5, XIEN)]),
    "dao_ngang": ("hoa", [A("CHEM", 1.2, 0.5, 0.5, 0, "hoa"), B("dao", 0.92, 0.47, 0.52, 25)]),
    "thuong_diem": ("kim", [tia(0.72, 0.30, "kim", 0.05, 0.9, 58), B("thuong_kim", 1.15, 0.42, 0.58, XIEN), quang(0.8, 0.2, "kim", 0.16, 1.2)]),
    "quyen_thau": ("tho", [A("CHEM", 0.9, 0.62, 0.5, 60, "tho"), B("quyen", 0.72, 0.42, 0.52, 20), quang(0.78, 0.36, "tho", 0.2, 1)]),
    "cung_xuyen": ("phong", [A("KIEM_KHI", 0.8, 0.62, 0.42, -25, "phong", mo=0.8), B("cung_phong", 0.98, 0.45, 0.5, 25)]),
    "truong_chan": ("thuy", [A("SONG", 1.1, 0.5, 0.60, 0, "thuy"), quang(0.5, 0.35, "thuy", 0.22, 0.9)]),
    # Huyền: hai nhịp
    "kiem_phan": ("bang", [A("KIEM_KHI", 1.0, 0.36, 0.5, 0, "bang"), A("KIEM_KHI", 1.0, 0.66, 0.5, 180, "bang"), B("kiem_bang", 0.9, 0.5, 0.5, XIEN)]),
    "kiem_tuong": ("loi", [A("SET", 0.95, 0.5, 0.5), B("kiem_loi", 0.62, 0.24, 0.26, -45), B("kiem_loi", 0.62, 0.76, 0.26, -135), B("kiem_loi", 0.62, 0.24, 0.76, 45), B("kiem_loi", 0.62, 0.76, 0.76, 135)]),
    "dao_truy": ("phong", [A("CHEM", 1.15, 0.5, 0.5, 90, "phong"), B("dao_phong", 0.98, 0.5, 0.5, 200)]),
    "dao_sat": ("am", [A("CHEM", 1.1, 0.5, 0.5, 0, "am"), A("CHEM", 1.1, 0.5, 0.5, 90, "am"), B("dao_kim", 0.95, 0.5, 0.5, XIEN), B("dao_kim", 0.95, 0.5, 0.5, 135)]),
    "thuong_hoi": ("bang", [A("LOC", 1.0, 0.36, 0.66, 0, "bang", mo=0.8), B("thuong_bang", 1.25, 0.52, 0.46, 30)]),
    "thuong_cuon": ("tho", [A("LOC", 1.25, 0.5, 0.5, 0, "tho"), B("thuong", 1.2, 0.5, 0.45, 90)]),
    "quyen_ngat": ("loi", [A("SET", 1.1, 0.62, 0.5, -30), B("quyen", 0.74, 0.42, 0.54, 35)]),
    "quyen_phach": ("kim", [A("CHUONG", 0.82, 0.27, 0.55, -28), A("CHUONG", 0.82, 0.73, 0.55, 28, guong=True), quang(0.5, 0.42, "kim", 0.12, 1.5)]),
    "cung_lui": ("moc", [A("CHEM", 1.0, 0.55, 0.55, 30, "moc", mo=0.8), B("cung_moc", 0.98, 0.46, 0.5, 12)]),
    "cung_giang": ("loi", [A("SET", 1.25, 0.55, 0.5, 0), B("cung_tho", 0.98, 0.32, 0.5, 0)]),
    "truong_goi": ("thuy", [A("HO_DEN", 1.1, 0.5, 0.5, 0, "thuy"), A("SONG", 0.8, 0.5, 0.66, 0, "thuy", mo=0.9)]),
    "truong_thap": ("moc", [tia(0.5, 0.8, "moc", 0.2, 0.7), B("thap", 0.92, 0.5, 0.5, 0), quang(0.5, 0.9, "moc", 0.2, 0.9)]),
    "chung_than": ("phong", [A("LOC", 1.15, 0.5, 0.5, 0, "phong"), A("KIEM_KHI", 0.9, 0.38, 0.5, 0, "phong"), A("KIEM_KHI", 0.9, 0.62, 0.5, 180, "phong")]),
    # Địa: binh khí và thú khí
    "kiem_mac": ("mac", [A("RONG_NUOC", 1.05, 0.5, 0.48, 0, "mac", mo=0.75), B("kiem", 0.85, 0.28, 0.5, 70), B("kiem", 0.95, 0.52, 0.5, 90), B("kiem", 0.85, 0.76, 0.5, 110)]),
    "kiem_tuyet": ("bang", [A("BANG_NO", 1.15, 0.5, 0.62), B("kiem_bang", 0.8, 0.26, 0.46, -90), B("kiem_bang", 0.95, 0.5, 0.42, -90), B("kiem_bang", 0.8, 0.74, 0.46, -90)]),
    "dao_ho": ("bang", [A("HO", 1.15, 0.52, 0.42), B("dao_kim", 0.95, 0.5, 0.74, 12)]),
    "dao_nghiep": ("hoa", [A("DUNG_NHAM", 1.25, 0.5, 0.55), B("dao_hoa", 1.0, 0.5, 0.42, -62)]),
    "thuong_phuong": ("hoa", [A("PHUONG", 1.15, 0.5, 0.44), B("thuong_hoa", 1.1, 0.5, 0.6, 35)]),
    "thuong_set": ("loi", [A("RONG_SET", 0.95, 0.5, 0.42), A("SET", 1.0, 0.5, 0.5), B("thuong_loi", 1.05, 0.5, 0.5, -90)]),
    "quyen_quy": ("moc", [A("QUY", 1.2, 0.5, 0.45), B("quyen", 0.5, 0.72, 0.76, 15)]),
    "quyen_long": ("hoa", [A("RONG_NUOC", 1.15, 0.45, 0.46, 0, "hoa"), B("quyen_hoa", 0.58, 0.68, 0.66, 10)]),
    "cung_truc": ("moc", [A("LOC", 1.1, 0.6, 0.55, 0), B("cung_moc", 1.0, 0.32, 0.5, 0), tia(0.6, 0.85, "moc", 0.03), tia(0.74, 0.9, "moc", 0.03), tia(0.87, 0.84, "moc", 0.03)]),
    "cung_nguyet": ("bang", [A("TRANG", 1.2, 0.6, 0.42), B("cung_bang", 0.98, 0.4, 0.52, 18)]),
    "truong_lien": ("moc", [A("SEN", 1.2, 0.5, 0.52, 0, "moc")]),
    "truong_dinh": ("tho", [A("DUNG_NHAM", 1.2, 0.5, 0.62, 0, "tho"), B("dinh", 0.8, 0.5, 0.42, 0)]),
    "chung_kiem": ("kim", [A("BAT_QUAI", 1.1, 0.5, 0.52, mo=0.7), B("kiem_kim", 0.72, 0.5, 0.36, -90), B("kiem_moc", 0.66, 0.2, 0.5, -70), B("kiem_hoa", 0.66, 0.8, 0.5, -110), B("kiem_thuy", 0.62, 0.35, 0.72, -80), B("dao_tho", 0.62, 0.65, 0.72, -100)]),
    "chung_long": ("tho", [A("RONG_NUOC", 1.15, 0.46, 0.5, 0, "kim"), A("NHAT", 0.42, 0.74, 0.32)]),
    # Thiên: pháp tướng, vùng rộng
    "kiem_truc": ("moc", [A("KIM_THAN", 1.05, 0.5, 0.4, 0, "moc", mo=0.8)] + [B("kiem_moc", 0.62 + 0.1 * (i % 2), 0.12 + 0.19 * i, 0.72 - 0.05 * (i % 2), 90) for i in range(5)]),
    "kiem_thuy": ("mac", [A("SONG", 1.2, 0.5, 0.66, 0, "mac"), A("RONG_NUOC", 0.95, 0.3, 0.42, 0, "mac", mo=0.8), B("kiem_thuy", 1.1, 0.6, 0.42, -90)]),
    "dao_loi": ("loi", [A("RONG_SET", 1.15, 0.5, 0.45, 0, "loi"), A("SET", 0.9, 0.7, 0.55, mo=0.8), B("dao_loi", 0.95, 0.5, 0.66, 35)]),
    "dao_tu": ("am", [A("MA_THAN", 1.2, 0.5, 0.42), B("dao_hoa", 1.0, 0.5, 0.74, 14)]),
    "thuong_bang": ("bang", [A("HO", 1.0, 0.5, 0.34), A("BANG_NO", 0.95, 0.5, 0.78, mo=0.8)] + [B("thuong_bang", 0.72, x, 0.62, 90) for x in (0.16, 0.38, 0.62, 0.84)]),
    "thuong_hoa": ("hoa", [A("PHUONG", 1.2, 0.5, 0.36), A("DUNG_NHAM", 0.9, 0.5, 0.78), B("thuong_hoa", 1.05, 0.5, 0.52, -90)]),
    "quyen_thach": ("kim", [A("KIM_THAN", 1.15, 0.5, 0.42), B("quyen_tho", 0.6, 0.5, 0.76, 0)]),
    "quyen_bao": ("phong", [A("LOC", 1.25, 0.5, 0.52, 0, "phong"), A("RONG_NUOC", 0.95, 0.46, 0.42, 0, "phong"), B("quyen", 0.5, 0.68, 0.72, 20)]),
    "cung_dau": ("thuy", [A("TINH_VAN", 1.3, 0.55, 0.5, 0, mo=0.75), B("cung", 0.98, 0.3, 0.5, 0)] + [quang(x, y, "bang", 0.045, 2.2) for x, y in ((0.52, 0.2), (0.64, 0.27), (0.72, 0.38), (0.74, 0.53), (0.66, 0.66), (0.78, 0.78), (0.92, 0.68))]),
    "cung_loan": ("phong", [A("PHUONG", 1.2, 0.56, 0.46, 0, "phong"), B("cung_phong", 0.85, 0.28, 0.56, 10)]),
    "truong_am": ("mac", [A("BAT_QUAI", 1.25, 0.5, 0.5, 0, "mac"), A("NHAT", 0.42, 0.2, 0.24), A("TRANG", 0.44, 0.8, 0.76)]),
    "truong_moc": ("moc", [A("KIM_THAN", 1.2, 0.5, 0.42, 0, "moc"), A("QUY_THU", 0.95, 0.5, 0.78, 0, "moc")]),
    "chung_kimho": ("kim", [A("HO", 1.25, 0.5, 0.5, 0, "kim"), A("CHEM", 1.0, 0.6, 0.62, 10, mo=0.8)]),
    "chung_quy": ("thuy", [A("QUY", 1.15, 0.5, 0.40, 0, "thuy"), A("SONG", 1.05, 0.5, 0.76, 0, "thuy")]),
    # Linh: lĩnh vực, cột trời
    "kiem_vuc": ("kim", [A("KIEM_LUAN", 1.35, 0.5, 0.56, 0, "kim"), tia(0.5, 0.62, "kim", 0.12), B("kiem_kim", 1.0, 0.5, 0.42, -90)]),
    "kiem_khai": ("mac", [A("TINH_VAN", 1.4, 0.5, 0.5, 0, "mac"), A("KIEM_KHI", 1.35, 0.42, 0.5, 8, "mac"), tia(0.62, 1.1, "bang", 0.05, 1.2, 28), B("kiem", 0.9, 0.56, 0.46, 62)]),
    "dao_nguc": ("am", [A("HO_DEN", 1.35, 0.5, 0.5, 0, "am"), A("QUY_THU", 0.95, 0.5, 0.78), tia(0.5, 0.6, "am", 0.1), B("dao_loi", 0.95, 0.5, 0.44, -90)]),
    "dao_hoang": ("hoa", [A("NHAT", 1.2, 0.5, 0.36), A("DUNG_NHAM", 1.15, 0.5, 0.74), B("dao_hoa", 1.12, 0.5, 0.5, -40)]),
    "thuong_trien": ("loi", [A("SET", 1.35, 0.5, 0.5), tia(0.5, 0.75, "loi", 0.14)] + [B("thuong_loi", 0.62, x, y, -90) for x, y in ((0.16, 0.6), (0.84, 0.6), (0.32, 0.74), (0.68, 0.74))] + [B("thuong_loi", 1.0, 0.5, 0.42, -90)]),
    "thuong_khung": ("thuy", [A("RONG_NUOC", 1.0, 0.27, 0.48), A("RONG_NUOC", 1.0, 0.73, 0.48, 0, guong=True), tia(0.5, 0.8, "thuy", 0.1), B("thuong_thuy", 1.15, 0.5, 0.46, -90)]),
    "quyen_de": ("kim", [tia(0.5, 0.8, "kim", 0.22, 0.8), A("CHUONG2", 1.2, 0.5, 0.52)] + [B("chuong", 0.27, x, y, 0) for x, y in ((0.13, 0.4), (0.87, 0.4), (0.18, 0.76), (0.82, 0.76))]),
    "quyen_thien": ("bang", [A("NUI", 0.7, 0.2, 0.6, 0, "bang"), A("NUI", 0.7, 0.8, 0.6, 0, "bang"), A("NUI", 1.1, 0.5, 0.46, 0, "bang"), B("quyen_bang", 0.55, 0.5, 0.72, -25)]),
    "cung_suong": ("bang", [A("BANG_NO", 1.35, 0.5, 0.56), tia(0.5, 0.62, "bang", 0.1), B("cung_bang", 0.95, 0.44, 0.48, -8)]),
    "cung_ngan": ("hoa", [A("NHAT", 1.1, 0.66, 0.36), A("TINH_VAN", 1.2, 0.36, 0.66, 0, "thuy", mo=0.8), B("cung_kim", 0.98, 0.32, 0.54, 25)]),
    "truong_lam": ("moc", [tia(0.5, 0.7, "moc", 0.16), A("LOC", 0.8, 0.2, 0.55), A("LOC", 0.8, 0.8, 0.55, guong=True), A("SEN", 0.95, 0.5, 0.64, 0, "moc")]),
    "truong_diep": ("loi", [A("TINH_VAN", 1.4, 0.5, 0.5, 30), A("BAT_QUAI", 0.9, 0.5, 0.5, 0, "loi"), quang(0.5, 0.5, "loi", 0.12, 1.4)]),
    "chung_thien": ("mac", [A("HO_DEN", 1.3, 0.5, 0.5, 0, "mac", mo=0.7), A("PHUONG", 0.62, 0.24, 0.26), A("RONG_NUOC", 0.62, 0.78, 0.26), A("HO", 0.62, 0.22, 0.76), A("QUY", 0.62, 0.78, 0.76), A("BAT_QUAI", 0.52, 0.5, 0.5)]),
}

if __name__ == "__main__":
    ra = Path(sys.argv[1])
    ra.mkdir(parents=True, exist_ok=True)
    for i, (ma, (he, lop)) in enumerate(CHIEU.items()):
        ghep(he, lop, i).save(ra / f"{ma}.png")
    print(len(CHIEU), "chiêu")
