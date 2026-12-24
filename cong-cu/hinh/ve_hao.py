"""Hào quang và vết chân ngoại trang (T42, docs/47): bóng kiếm, hoa tuyết, lửa xanh, sao, đài sen, cánh đào, vết tuyết, vệt mực, lá trúc, tàn lửa.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/hao.png.
"""
import math

from PIL import Image

from ve_do import Cv, INK

SKY = [(40, 74, 130), (92, 150, 214), (176, 222, 252), (255, 255, 255)]
FIRE = [(18, 60, 140), (38, 130, 220), (104, 208, 255), (228, 252, 255)]
SEN = [(150, 70, 96), (224, 126, 150), (255, 190, 196), (255, 236, 206), (255, 214, 116)]


def text(rows, pal, ink=None):
    rows = rows.strip("\n").split("\n")
    c = Cv(max(map(len, rows)) + 2, len(rows) + 2)
    c.rows(1, 1, rows, pal)
    if ink:
        c.outline(ink)
    return c.im()


def kiem():
    """Bóng kiếm nhỏ chỉ xuống"""
    return text(
        """
...a...
...a...
.bbabb.
..cwc..
..cwc..
..cwc..
..cwc..
..cwc..
..cwc..
..cwc..
..cwc..
..cwc..
...w...
...w...
""",
        {"a": SKY[1], "b": SKY[2], "c": SKY[2], "w": SKY[3]},
        SKY[0],
    )


def tuyet():
    return text(
        """
.....w.....
...w.w.w...
....www....
.w...w...w.
..w..w..w..
wwwwwbwwwww
..w..w..w..
.w...w...w.
....www....
...w.w.w...
.....w.....
""",
        {"w": SKY[3], "b": SKY[2]},
        SKY[1],
    )


def lua(k):
    """Đốm lửa xanh, ba khung lay động"""
    c = Cv(15, 20)
    dx = (-1.6, 0.4, 1.8)[k]
    for y in range(1, 19):
        t = (y - 1) / 17
        w = 5.4 * math.sin(math.pi * min(1, t * 0.86 + 0.02)) ** 0.8 * (t**0.35)
        m = 7 + dx * (1 - t) ** 1.4 * 2
        for x in range(15):
            u = abs(x - m)
            if u <= w:
                e = u / max(w, 0.1)
                i = 3 if e < 0.34 and t > 0.52 else 2 if e < 0.66 and t > 0.3 else 1
                c.p(x, y, FIRE[i])
    c.outline(FIRE[0])
    return c.im()


def sao():
    return text(
        """
....w....
....w....
...yyy...
..yywyy..
wwywwwyww
..yywyy..
...yyy...
....w....
....w....
""",
        {"w": (255, 252, 228), "y": (255, 214, 120)},
        (126, 84, 190),
    )


def sen():
    """Đài sen nhìn nghiêng từ trên: hai lớp cánh, nhụy vàng ở giữa"""
    W, H = 74, 40
    c = Cv(W, H)
    cx, cy = W / 2, H / 2
    for lop, n, r0, r1, wd, sh in ((0, 12, 8, 35, 7.6, 0), (1, 9, 4, 24, 6.6, 1)):
        order = sorted(range(n), key=lambda i: math.sin((i + lop * 0.5) / n * math.tau))
        for i in order:
            a = (i + lop * 0.5) / n * math.tau
            for y in range(H):
                for x in range(W):
                    dx, dy = x + 0.5 - cx, (y + 0.5 - cy) / 0.52
                    u = (dx * math.cos(a) + dy * math.sin(a) - r0) / (r1 - r0)
                    v = -dx * math.sin(a) + dy * math.cos(a)
                    if u < 0 or u > 1:
                        continue
                    w = wd * math.sin(math.pi * min(1, u * 0.9 + 0.12)) ** 0.75
                    if abs(v) > w:
                        continue
                    q = abs(v) / max(w, 0.1)
                    c.p(x, y, SEN[0 if q > 0.84 else 1 + sh if u > 0.76 else 2 + sh if q < 0.4 or u < 0.5 else 1 + sh])
    for y in range(H):
        for x in range(W):
            d = math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / 0.52)
            if d < 8:
                c.p(x, y, SEN[4] if (x + y) % 3 else (255, 244, 190))
            elif d < 9.4:
                c.p(x, y, (190, 120, 50))
    return c.im()


def trang():
    """Trăng tròn treo sau đầu (T43): mặt trăng ngả vàng, vệt tối nhạt, viền sáng một bên"""
    N = 38
    c = Cv(N, N)
    MAT = [(150, 138, 190), (206, 196, 226), (240, 232, 236), (255, 250, 232), (255, 255, 255)]
    vet = [(13, 14, 4.4), (22, 11, 2.8), (19, 22, 5.2), (27, 20, 2.6), (12, 24, 2.4), (24, 28, 2.6)]
    m = N / 2
    for y in range(N):
        for x in range(N):
            dx, dy = x + 0.5 - m, y + 0.5 - m
            d = math.hypot(dx, dy)
            if d > 17.6:
                continue
            k = 2.9 - (dx + dy) / 24 - (1.5 if d > 16.4 and dx + dy > 0 else 0)
            for vx, vy, r in vet:
                q = math.hypot(x - vx, y - vy)
                if q < r:
                    k -= 0.95 if q < r - 1 else 0.45
            if (x + y) % 2:
                k += 0.18
            c.p(x, y, MAT[max(0, min(4, round(k)))])
    c.outline((255, 236, 170))
    return c.im()


PET = {"a": (255, 236, 242), "b": (255, 182, 206), "c": (222, 104, 146)}
LEAF = {"a": (220, 246, 170), "b": (132, 206, 100), "c": (56, 128, 62)}


def sprites():
    """Danh sách (mã khung, hình, neo x, neo y)"""
    S = [
        ("nt/kiem", kiem()),
        ("nt/tuyet", tuyet()),
        ("nt/lua/0", lua(0)),
        ("nt/lua/1", lua(1)),
        ("nt/lua/2", lua(2)),
        ("nt/sao", sao()),
        ("nt/sen", sen()),
        ("nt/canh_dao/0", text("..bb.\n.babb\nbabbc\nbbbc.\n.cc..", PET)),
        ("nt/canh_dao/1", text(".bbbb.\nbaabbc\n.cbcc.", PET)),
        ("nt/vet_tuyet", text("...wwww....\n.wwwwwwwbb.\nwwwbwwwwwbb\n.bbwwwbbbb.\n...bbbb....", {"w": (250, 253, 255), "b": (190, 218, 244)})),
        ("nt/muc", text("....kkkk.....k\n..kkkkkkkkk...\nkkkkkkmkkkkkk.\n.kkkkkkkkkkk..\n...kkkkkk...k.\nk....kk.......", {"k": (30, 24, 42), "m": (74, 66, 98)})),
        ("nt/la_truc/0", text("a.......\nbba.....\n.bbba...\n..cbbba.\n...ccbbb\n.....ccc", LEAF)),
        ("nt/la_truc/1", text("...aabbb\n.abbbbcc\nbbbccc..\nccc.....", LEAF)),
        ("nt/trang", trang()),
        ("nt/sen_nho", text("...c...c...\n..cbc.cbc..\n.cbabcbabc.\ncbbaayaabbc\n.cbbyyybbc.\n..ccbbbcc..", {"a": (255, 236, 242), "b": (206, 182, 255), "c": (132, 98, 206), "y": (255, 224, 130)})),
        ("nt/dom_lua", text(".y.\nyWy\noyo\n.o.", {"W": (255, 250, 214), "y": (255, 206, 92), "o": (244, 112, 42)})),
    ]
    return [(n, im, im.width / 2, im.height / 2) for n, im in S]


if __name__ == "__main__":
    import os

    R = os.path.dirname(os.path.abspath(__file__))
    o = Image.new("RGBA", (7 * 78, 2 * 44), (86, 110, 84, 255))
    for i, (_, q, _, _) in enumerate(sprites()):
        o.alpha_composite(q, (i % 7 * 78 + 39 - q.width // 2, i // 7 * 44 + 22 - q.height // 2))
    o.resize((o.width * 3, o.height * 3), 0).save(os.path.join(R, "ra", "hao.png"))
