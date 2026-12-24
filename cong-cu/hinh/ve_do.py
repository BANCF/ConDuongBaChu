"""Tự vẽ hình trang bị và bí kíp (T31): sách đóng chỉ cho công pháp, trúc giản cho vũ kỹ, áo, mũ, đai, bản đổi màu của vũ khí.

dong-goi-atlas.py gọi sprites(L). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/do.png.
"""
import colorsys
import math

import numpy as np
from PIL import Image

INK = (26, 17, 30)
# dải màu bìa theo linh căn: tối tới sáng
COVER = {
    "kim": [(74, 50, 14), (120, 84, 22), (168, 122, 36), (206, 160, 62), (238, 204, 112)],
    "moc": [(16, 50, 26), (28, 82, 40), (46, 116, 56), (78, 152, 76), (132, 194, 112)],
    "thuy": [(12, 38, 78), (20, 64, 120), (32, 96, 162), (62, 134, 200), (122, 184, 232)],
    "hoa": [(82, 16, 12), (130, 30, 18), (178, 50, 24), (218, 88, 36), (246, 146, 66)],
    "tho": [(58, 38, 20), (94, 64, 34), (132, 94, 52), (170, 128, 76), (208, 170, 112)],
    "bang": [(18, 60, 80), (30, 96, 120), (56, 138, 160), (104, 184, 200), (178, 230, 236)],
    "phong": [(22, 66, 54), (38, 102, 82), (66, 140, 112), (108, 180, 146), (170, 220, 186)],
    "loi": [(44, 22, 88), (72, 40, 132), (106, 66, 176), (146, 104, 212), (196, 164, 242)],
    "khong": [(40, 34, 46), (64, 56, 72), (94, 84, 102), (130, 120, 138), (176, 168, 182)],
}
GOLD = [(92, 58, 18), (150, 100, 34), (206, 152, 60), (244, 208, 116), (255, 242, 190)]
PAPER = [(150, 122, 82), (196, 168, 120), (226, 204, 158), (244, 230, 194)]
METAL = [
    [(70, 62, 60), (112, 102, 96), (156, 146, 136), (200, 192, 180)],
    [(40, 74, 44), (72, 122, 70), (118, 172, 104), (182, 224, 156)],
    [(34, 62, 112), (62, 104, 168), (108, 156, 218), (178, 212, 246)],
    [(110, 70, 20), (176, 122, 40), (232, 184, 84), (255, 236, 168)],
]


class Cv:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.uint8)

    def p(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h and c is not None:
            self.a[y, x] = (*c[:3], 255)

    def r(self, x, y, w, h, c):
        for j in range(h):
            for i in range(w):
                self.p(x + i, y + j, c)

    def poly(self, pts, c):
        ys = [q[1] for q in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            for i, a in enumerate(pts):
                b = pts[(i + 1) % len(pts)]
                if (a[1] <= y) != (b[1] <= y):
                    xs.append(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(round(xs[i]), round(xs[i + 1])):
                    self.p(x, y, c(x, y) if callable(c) else c)

    def rows(self, x, y, rows, pal):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in pal:
                    self.p(x + i, y + j, pal[ch])

    def outline(self, c=INK):
        m = self.a[..., 3] > 0
        n = np.zeros_like(m)
        n[1:] |= m[:-1]
        n[:-1] |= m[1:]
        n[:, 1:] |= m[:, :-1]
        n[:, :-1] |= m[:, 1:]
        self.a[n & ~m] = (*c, 255)

    def im(self):
        return Image.fromarray(self.a)


def disc(cv, cx, cy, r, f):
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                cv.p(x, y, f(x, y, d))


# dấu ấn 13 x 13 giữa bìa. a sáng nhất, b vừa, c tối
MARK = {
    "hoa": ["......a......", ".....ab......", ".....abb.....", "....abbb..a..", "..a.abbbb.b..", "..babbabbbb..", ".abbbbaabbbb.",
            ".bbbbaaabbbc.", ".bbbaaaaabbc.", ".cbbaaaaabbc.", "..cbbaaabbc..", "...ccbbbcc...", ".....ccc....."],
    "thuy": [".....aaaa....", "...aabbbba...", "..abbcccbba..", ".abbc...cbba.", ".abc..aa.cba.", ".abc.abba.ba.", ".abbc..ba.bb.",
             "..abbbbba.b..", "a..abbba.bb.a", "ba......bb.ab", "bbaa..aabbaab", ".cbbbbbbcbbbc", "...cccc..ccc."],
    "bang": ["......a......", "..a..aba..a..", "...b..a..b...", "a...b.a.b...a", ".aa..bab..aa.", "...aabbbaa...", "aabaabcbaabaa",
             "...aabbbaa...", ".aa..bab..aa.", "a...b.a.b...a", "...b..a..b...", "..a..aba..a..", "......a......"],
    "loi": ["......aaaaa..", ".....abbbb...", "....abbbb....", "...abbbb.....", "..abbbb......", ".abbbbaaaa...", ".ccbbbbbbb...",
            "....abbbb....", "...abbbc.....", "...abbc......", "..abbc.......", "..abc........", "..ac........."],
    "moc": [".........aaa.", ".......aabbba", ".....aabbbbba", "....abbbabbb.", "...abbbabbbc.", "..abbbabbbc..", "..abbabbbbc..",
            "..abbabbbc...", "..ababbbc....", "..cabbcc.....", "..acc........", ".ac..........", "ac..........."],
    "phong": ["....aaaaa....", "..aabbbbbaa..", ".abb.....bba.", ".ab..aaa..bba", "ab..abbba..ba", "ab.ab..ba..bb", "ab.ab.ab..bb.",
              "abb.bbb..bb..", ".abb....bbc..", "..abbbbbbc..a", "....cccc..aab", "a.......aabb.", ".aaabbbbbc..."],
    "tho": ["......a......", ".....aab.....", "....aabbb....", "....abbbb....", "...aabbbbc.a.", "..aabbabbcaab", "..abbaabbbabb",
            ".aabbabbbcabb", ".abbbbbbbcbbb", "aabbbbbbbccbb", "abbbbbbbbbccb", "ccccccccccccc", ".ccc.ccc.ccc."],
    "kim": [".....aaa.....", "...aabbbaa...", "..abbbbbbba..", ".abbbaaabbba.", ".abbb...bbba.", "abbba...abbbc", "abbba...abbbc",
            "abbba...abbbc", ".bbbb...bbbc.", ".cbbbbbbbbbc.", "..cbbbbbbbc..", "...ccbbbcc...", ".....ccc....."],
    "khong": ["....aaaaa....", "..aaaaaaacc..", ".aaaaaaaaccc.", ".aaaacaaaccc.", "aaaaaaaaacccc", "aaaaaaaaccccc", "aaaaaacccccccc"[:13],
              "aaaaaccccccc.", "aaaaccccccccc", ".aaaccccaccc.", ".aaacccccccc.", "..aacccccccc.", "....ccccc...."],
}


def night(C):
    """Màu bìa Huyền cấp: gấm sẫm như trời đêm, vẫn nhận ra hệ."""
    return [tuple(int(a * 0.5 + b * 0.5) for a, b in zip(c, n)) for c, n in zip(C, [(10, 8, 24), (20, 16, 44), (34, 28, 68), (70, 62, 116), (150, 146, 200)])]


def book(el, ph, cap=0):
    """Sách đóng chỉ 46 x 56, bìa gấm theo hệ, góc bịt đồng theo phẩm 0 tới 3. cap 1 là Huyền cấp: bìa đêm, vành trăng, sao bạc."""
    cv = Cv(48, 60)
    C = night(COVER[el]) if cap else COVER[el]
    X0, Y0, W, H = 3, 2, 36, 47
    M = METAL[ph]
    # ruột sách: mép dưới và mép phải, nhiều lớp giấy
    for i in range(5):
        cv.r(X0 + 3 + i, Y0 + H + i - 1, W - 1, 1, PAPER[3 if i % 2 == 0 else 1])
        cv.r(X0 + W + i - 1, Y0 + 3 + i, 1, H - 1, PAPER[2 if i % 2 == 0 else 1])
    cv.r(X0 + 5, Y0 + H + 4, W + 1, 1, C[1])
    cv.r(X0 + W + 4, Y0 + 5, 1, H, C[1])
    cv.p(X0 + W + 4, Y0 + H + 4, C[0])
    # bìa: sáng từ góc trái trên, hoa văn gấm lượn mây
    for y in range(H):
        for x in range(W):
            k = 1.15 - (x / W * 0.5 + y / H * 0.75)
            t = 2 if k > 0.42 else 1
            if abs(k - 0.42) < 0.09 and (x + y) % 2:
                t = 3 - t
            u, v = (x + (6 if (y // 9) % 2 else 0)) % 12, y % 9
            q = math.hypot(u - 5.5, (v - 5) * 1.25)
            if (abs(q - 4.4) < 0.55 and v <= 5) or (abs(q - 2.0) < 0.5 and v <= 5):
                t = min(4, t + 1)
            cv.p(X0 + x, Y0 + y, C[t])
    cv.r(X0, Y0, W, 1, C[3])
    cv.r(X0, Y0, 1, H, C[3])
    cv.r(X0, Y0 + H - 1, W, 1, C[0])
    cv.r(X0 + W - 1, Y0, 1, H, C[0])
    # gáy: dải lụa sẫm và năm mũi chỉ
    cv.r(X0 + 1, Y0 + 1, 6, H - 2, C[0])
    cv.r(X0 + 1, Y0 + 1, 1, H - 2, C[1])
    cv.r(X0 + 7, Y0 + 1, 1, H - 2, GOLD[1])
    for i in range(5):
        y = Y0 + 4 + i * 9 + (1 if i > 2 else 0)
        cv.r(X0, y, 7, 1, PAPER[3])
        cv.r(X0, y + 1, 7, 1, PAPER[0])
    cv.r(X0 + 5, Y0 + 4, 1, H - 8, PAPER[2])
    # khung chỉ vàng trong bìa
    fx, fy, fw, fh = X0 + 10, Y0 + 3, W - 13, H - 6
    g = GOLD[2] if ph else C[3]
    for x in range(fx, fx + fw):
        cv.p(x, fy, g)
        cv.p(x, fy + fh - 1, g)
    for y in range(fy, fy + fh):
        cv.p(fx, y, g)
        cv.p(fx + fw - 1, y, g)
    # nhãn tên sách: giấy dán dọc, nét mực
    lx, ly = X0 + 17, Y0 + 5
    cv.r(lx - 1, ly - 1, 10, 14, GOLD[1])
    cv.r(lx, ly, 8, 12, PAPER[3])
    cv.r(lx, ly + 11, 8, 1, PAPER[2])
    for gx, gy, gw, gh in [(2, 1, 4, 1), (3, 2, 1, 3), (1, 3, 6, 1), (5, 4, 1, 1), (2, 6, 4, 1), (3, 6, 2, 4), (1, 8, 6, 1), (2, 10, 1, 1), (5, 10, 1, 1)]:
        cv.r(lx + gx, ly + gy, gw, gh, (58, 34, 28))
    # ấn tròn giữa bìa mang dấu linh căn
    cx, cy = X0 + 21, Y0 + 31
    disc(cv, cx, cy, 10.4, lambda x, y, d: GOLD[1] if d > 9.4 else GOLD[3 if (x - cx) + (y - cy) < -2 else 2] if d > 8.4 else C[0])
    if ph >= 2:
        for a in range(8):
            cv.p(cx + round(math.cos(a * math.pi / 4) * 11.6), cy + round(math.sin(a * math.pi / 4) * 11.6), GOLD[4])
    if cap:
        # vành trăng bạc quanh ấn và chùm sao rải trên bìa
        for a in range(40):
            z = a * math.pi / 20
            if 0.18 < (a / 40) < 0.9:
                cv.p(cx + round(math.cos(z - 1) * 13), cy + round(math.sin(z - 1) * 13), (226, 232, 250) if a % 3 else (150, 160, 206))
        for x, y, b in [(12, 6, 1), (33, 9, 0), (13, 22, 0), (32, 20, 1), (12, 43, 1), (33, 42, 0), (30, 4, 0)]:
            cv.p(X0 + x, Y0 + y, (240, 244, 255))
            if b:
                for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                    cv.p(X0 + x + dx, Y0 + y + dy, (140, 148, 200))
    pal = {"a": COVER[el][4], "b": COVER[el][3], "c": COVER[el][2]}
    if el == "khong":
        pal = {"a": (240, 234, 220), "b": (180, 170, 170), "c": (92, 80, 100)}
    if el == "kim":
        pal = {"a": GOLD[4], "b": GOLD[3], "c": GOLD[2]}
    cv.rows(cx - 6, cy - 6, MARK[el], pal)
    # góc bịt đồng, phẩm càng cao càng lớn
    s = [5, 7, 9, 10][ph]
    for sx, sy, ox, oy in [(1, 1, X0, Y0), (-1, 1, X0 + W - 1, Y0), (1, -1, X0, Y0 + H - 1), (-1, -1, X0 + W - 1, Y0 + H - 1)]:
        if sx == 1 and ph < 2:
            continue
        for i in range(s):
            for j in range(s - i):
                t = 3 if i == 0 or j == 0 else 2 if i + j < s - 2 else 1
                if sy == -1 and j == 0 or sx == -1 and i == 0:
                    t = 1
                cv.p(ox + sx * i, oy + sy * j, M[t])
        cv.p(ox + sx * 2, oy + sy * 2, M[0])
    if ph == 3:
        # viên ngọc đính ở khung trên và dưới
        for yy in (fy, fy + fh - 1):
            for dx, dy, c in [(0, -1, (255, 220, 255)), (-1, 0, (214, 150, 255)), (0, 0, (240, 190, 255)), (1, 0, (170, 96, 226)), (0, 1, (120, 60, 180))]:
                cv.p(cx + dx, yy + dy, c)
    # dây đánh dấu trang thò ra dưới, có hạt ngọc
    tx = X0 + 27
    red = [(120, 22, 20), (186, 42, 30), (226, 84, 52)]
    cv.r(tx, Y0 + H + 3, 2, 3, red[1])
    cv.r(tx - 1, Y0 + H + 6, 4, 2, (104, 206, 176) if ph else (190, 160, 110))
    cv.p(tx - 1, Y0 + H + 6, (196, 246, 226))
    cv.r(tx - 1, Y0 + H + 8, 1, 2, red[0])
    cv.r(tx, Y0 + H + 8, 1, 2, red[2])
    cv.r(tx + 1, Y0 + H + 8, 1, 2, red[1])
    cv.r(tx + 2, Y0 + H + 8, 1, 2, red[0])
    cv.outline()
    return cv.im()


SLIP = [(88, 58, 26), (132, 92, 44), (176, 132, 70), (212, 174, 106), (238, 212, 150)]


def slip(icon, ph, cap=0):
    """Trúc giản 54 x 50: thẻ tre mở giữa, hai đầu cuộn, dây lụa theo phẩm, hình vũ khí khắc giữa."""
    cv = Cv(56, 52)
    # Huyền cấp: thẻ ngọc đêm thay cho thẻ tre
    SL = [(16, 14, 36), (34, 32, 72), (60, 60, 116), (96, 102, 168), (160, 172, 226)] if cap else SLIP
    S = [[(92, 40, 34), (150, 62, 48), (196, 98, 72)], [(28, 78, 44), (50, 124, 66), (98, 172, 98)], [(26, 58, 120), (48, 96, 176), (100, 150, 222)],
         [(78, 36, 124), (124, 66, 182), (178, 122, 226)]][ph]
    # thẻ tre
    for i in range(7):
        x = 11 + i * 5
        dy = [2, 1, 0, 0, 0, 1, 2][i]
        for y in range(4 + dy, 45 + dy):
            for k in range(5):
                t = [3, 4, 3, 2, 0][k]
                if y % 13 == (i * 5) % 13 and k < 4:
                    t = max(1, t - 1)
                if y > 40 + dy and k < 4:
                    t = max(1, t - 1)
                cv.p(x + k, y, SL[t])
    # hai cuộn ở hai đầu
    for side in (0, 1):
        x0 = 3 if side == 0 else 44
        for k in range(9):
            t = [1, 2, 3, 4, 4, 3, 2, 1, 0][k]
            for y in range(4, 48):
                cv.p(x0 + k, y, SL[t if (y + k) % 11 else max(0, t - 1)])
        for yy, h in ((1, 3), (48, 3)):
            for k in range(1, 8):
                cv.r(x0 + k, yy, 1, h, GOLD[[1, 2, 3, 4, 3, 2, 1][k - 1]])
        cv.r(x0 + 3, 0, 3, 1, GOLD[2])
        cv.r(x0 + 3, 51, 3, 1, GOLD[1])
    # dây lụa buộc ngang
    for yy in (10, 38):
        for x in range(3, 53):
            d = 0 if x < 12 or x > 43 else [1, 1, 0, 0, 0, 0, 1][min(6, (x - 11) // 5)]
            cv.p(x, yy + d, S[2])
            cv.p(x, yy + 1 + d, S[1])
            cv.p(x, yy + 2 + d, S[0])
    # cột chữ mờ hai bên
    for x in (13, 18, 38, 43):
        for y in range(15, 36, 3):
            if x < 43:
                cv.p(x + (y // 3) % 2, y, (96, 62, 36))
                cv.p(x + 1, y + 1, (96, 62, 36))
    # khung lụa giữa, hình vũ khí
    cx, cy = 28, 25
    disc(cv, cx, cy, 13.2, lambda x, y, d: GOLD[1] if d > 12.2 else GOLD[3 if (x - cx) + (y - cy) < 0 else 2] if d > 11 else S[0] if d > 5 + ((x + y) % 2) * 2 else S[1])
    out = cv.im()
    ic = icon.crop(icon.getbbox())
    if max(ic.size) > 28:
        q = 28 / max(ic.size)
        ic = ic.resize((round(ic.width * q), round(ic.height * q)), 0)
    out.alpha_composite(ic, (cx - ic.width // 2, cy - ic.height // 2))
    cv.a = np.array(out)
    # triện son góc dưới
    cv.r(37, 31, 6, 6, (176, 36, 26))
    for x, y in [(38, 32), (39, 33), (41, 32), (41, 34), (38, 35), (40, 35), (39, 32)]:
        cv.p(x, y, (246, 214, 190))
    cv.outline()
    return cv.im()


def robe(k):
    cv = Cv(36, 36)
    if k == "ao_to":
        A, B, D, E, G = (196, 236, 240), (128, 190, 204), (74, 132, 156), (40, 82, 108), GOLD
    else:
        A, B, D, E, G = (206, 170, 124), (158, 116, 76), (112, 76, 48), (70, 44, 30), [(60, 62, 70), (104, 108, 118), (150, 156, 166), (204, 210, 216), (240, 244, 246)]
    body = [(12, 3), (23, 3), (26, 7), (24, 16), (28, 33), (7, 33), (11, 16), (9, 7)]
    cv.poly([(11, 4), (9, 14), (6, 25), (0, 22), (4, 9)], lambda x, y: A if x < 4 else B)
    cv.poly([(24, 4), (31, 9), (35, 22), (29, 25), (26, 14)], lambda x, y: D if x > 31 else B)
    cv.poly(body, lambda x, y: A if x < 13 else B if x < 20 else D)
    # nếp vạt áo
    for x, y0 in [(11, 21), (15, 23), (21, 21), (24, 24)]:
        for y in range(y0, 33):
            cv.p(x + (y - y0) // 7 * (1 if x > 17 else -1), y, D if x < 20 else E)
    # cổ chéo
    for i in range(12):
        cv.r(12 + i, 3 + i, 3, 1, E)
        cv.p(12 + i, 3 + i, G[3])
    for i in range(8):
        cv.r(22 - i, 3 + i, 2, 1, E)
        cv.p(23 - i, 3 + i, G[3])
    cv.r(16, 3, 4, 2, (246, 240, 226))
    # tay áo viền
    for a, b in [((0, 21), (7, 24)), ((29, 24), (35, 21))]:
        for t in range(8):
            x = a[0] + (b[0] - a[0]) * t / 7
            y = a[1] + (b[1] - a[1]) * t / 7
            cv.r(x, y - 1, 1, 2, E)
            cv.p(x, y - 2, G[2])
    # đai lưng
    cv.r(11, 16, 14, 3, E)
    cv.r(11, 16, 14, 1, G[2])
    cv.r(16, 15, 4, 5, G[2])
    cv.r(17, 16, 2, 3, (110, 214, 184) if k == "ao_to" else (190, 60, 40))
    cv.r(18, 20, 2, 8, G[1])
    cv.r(18, 20, 1, 8, G[3])
    cv.r(7, 31, 21, 1, G[2])
    if k == "ao_giap":
        # lông thú trên vai, vảy giáp ngực
        F = [(238, 232, 220), (204, 194, 180), (150, 138, 126)]
        for x in range(5, 31):
            h = 3 + (x * 7 % 3)
            y0 = 2 + abs(x - 18) // 5
            if 15 <= x <= 20:
                continue
            for j in range(h):
                cv.p(x, y0 + j, F[min(2, j // 2 + (x % 2))])
        for y in range(9, 15, 3):
            for x in range(12, 25, 3):
                cv.r(x, y, 2, 2, G[2])
                cv.p(x, y, G[4])
                cv.r(x, y + 2, 2, 1, G[0])
    cv.outline()
    return cv.im()


def hat(k):
    cv = Cv(36, 34)
    if k == "non":
        T = [(94, 62, 26), (146, 102, 44), (196, 150, 74), (232, 196, 116), (252, 230, 164)]
        cv.poly([(17, 3), (19, 3), (35, 19), (32, 23), (4, 23), (1, 19)], lambda x, y: T[3 if x < 13 else 2 if x < 24 else 1])
        for i in range(-7, 8):
            for y in range(4, 22):
                x = 18 + i * (y - 3) / 7.6
                if (y + i) % 2 == 0:
                    cv.p(x, y, T[1] if i > -3 else T[4])
        for y in (9, 14, 18):
            w = int((y - 3) * 0.98)
            for x in range(18 - w, 18 + w):
                cv.p(x, y, T[1] if x > 14 else T[2])
        cv.r(4, 21, 28, 2, T[1])
        cv.r(2, 19, 32, 1, T[4])
        cv.r(16, 1, 4, 3, (190, 52, 34))
        cv.p(16, 1, (240, 130, 90))
        # rèm lụa hai bên
        for x0 in (5, 25):
            for x in range(6):
                for y in range(23, 31 - (x % 3)):
                    cv.p(x0 + x, y, [(196, 226, 232), (150, 190, 204), (104, 146, 168)][x % 3])
    else:
        # quan: vương miện búi tóc bằng đồng dát vàng, ngọc đỏ giữa trán, trâm ngọc xuyên ngang
        G = GOLD
        def shade(x, y):
            return G[4 if x < 12 else 3 if x < 17 else 2 if x < 25 else 1]
        # ba cánh quan xòe lên
        cv.poly([(18, 1), (23, 10), (23, 22), (13, 22), (13, 10)], shade)
        cv.poly([(5, 7), (12, 13), (14, 23), (7, 23)], shade)
        cv.poly([(31, 7), (29, 23), (22, 23), (24, 13)], shade)
        # rãnh giữa các cánh, lõi xanh thẫm
        for x in (13, 23):
            cv.r(x, 12, 1, 11, G[0])
        cv.poly([(18, 7), (21, 12), (21, 18), (15, 18), (15, 12)], (36, 52, 92))
        cv.poly([(18, 9), (19, 12), (19, 17), (16, 17), (16, 12)], (70, 104, 166))
        # vành dưới chạm mây
        cv.r(6, 22, 24, 6, G[2])
        cv.r(6, 22, 24, 1, G[4])
        cv.r(6, 27, 24, 1, G[0])
        for x in range(8, 29, 4):
            cv.r(x, 24, 2, 2, G[1])
        # trâm ngọc
        cv.r(0, 18, 36, 2, (118, 214, 186))
        cv.r(0, 18, 36, 1, (212, 252, 236))
        cv.r(0, 16, 3, 5, (72, 164, 138))
        cv.r(33, 16, 3, 5, (72, 164, 138))
        disc(cv, 18, 20, 3.6, lambda x, y, d: G[3] if d > 2.6 else (196, 44, 34) if x + y > 37 else (255, 138, 104))
        cv.p(17, 18, (255, 224, 206))
        cv.r(8, 28, 2, 4, (186, 42, 30))
        cv.r(26, 28, 2, 4, (186, 42, 30))
    cv.outline()
    return cv.im()


def bone():
    """Yêu cốt: khúc xương bắt chéo, khí tím còn đọng trong kẽ"""
    cv = Cv(30, 30)
    B = [(126, 104, 84), (186, 164, 134), (226, 210, 180), (250, 242, 220)]
    V = (152, 96, 214)
    def limb(x0, y0, x1, y1, w):
        n = 60
        for t in range(n + 1):
            x, y = x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n
            for a in range(-w, w + 1):
                for b in range(-w, w + 1):
                    if a * a + b * b <= w * w + 1:
                        cv.p(x + a, y + b, B[3 if a + b < -1 else 2 if a + b < 2 else 1])
    def knob(x, y, r):
        disc(cv, x, y, r, lambda i, j, d: B[3 if i + j < x + y - 1 else 2 if i + j < x + y + 2 else 1])
    limb(6, 8, 23, 22, 1)
    for q in ((4, 9), (8, 5), (22, 25), (26, 21)):
        knob(*q, 2.7)
    limb(23, 7, 7, 22, 2)
    for q in ((21, 4.5), (26, 8), (4, 21), (9, 26)):
        knob(*q, 3.2)
    for x, y in ((14, 14), (15, 15), (13, 16), (16, 13), (15, 13), (18, 10), (11, 18)):
        cv.p(x, y, V)
    cv.p(14, 15, (214, 168, 255))
    cv.p(15, 14, (214, 168, 255))
    cv.outline()
    return cv.im()


STONE = [
    [(70, 86, 98), (112, 134, 146), (158, 182, 192), (204, 222, 228), (246, 252, 253)],
    [(24, 84, 40), (46, 128, 58), (88, 178, 84), (150, 222, 126), (228, 255, 210)],
    [(18, 60, 122), (32, 98, 172), (66, 148, 220), (132, 196, 248), (224, 244, 255)],
    [(70, 30, 122), (110, 58, 174), (154, 98, 222), (200, 154, 250), (244, 228, 255)],
]


def spirit_stone(ph):
    """Linh thạch bốn phẩm (hạ, trung, thượng, cực): hai phiến ngọc lục giác xếp chồng, viền sáng"""
    cv = Cv(32, 28)
    T = STONE[ph]
    def gem(x, y):
        cv.poly([(x + 5, y), (x + 15, y), (x + 20, y + 7), (x + 15, y + 14), (x + 5, y + 14), (x, y + 7)], T[2])
        cv.poly([(x + 5, y), (x + 15, y), (x + 13, y + 4), (x + 7, y + 4)], T[4])
        cv.poly([(x + 5, y), (x + 7, y + 4), (x + 7, y + 10), (x + 5, y + 14), (x, y + 7)], T[3])
        cv.poly([(x + 15, y), (x + 20, y + 7), (x + 15, y + 14), (x + 13, y + 10), (x + 13, y + 4)], T[1])
        cv.poly([(x + 7, y + 10), (x + 13, y + 10), (x + 15, y + 14), (x + 5, y + 14)], T[0])
        cv.r(x + 7, y + 4, 6, 6, T[3])
        cv.r(x + 7, y + 4, 3, 3, T[4])
        for q in range(4):
            cv.p(x + 9 + q % 2, y + 5 + q, T[1])
    gem(10, 2)
    cv.outline()
    gem(1, 11)
    cv.outline()
    return cv.im()


def pill():
    """Đan dược: viên lớn có vân mây, một viên nhỏ lăn ra trước. Vẽ xám để trang túi tô màu theo loại đan"""
    cv = Cv(32, 30)
    K = (26, 22, 34)
    G = [(84, 84, 88), (122, 122, 126), (164, 164, 168), (208, 208, 212), (246, 246, 248)]

    def ball(cx, cy, r):
        disc(cv, cx, cy, r + 1.1, lambda x, y, d: K)

        def f(x, y, d):
            k = ((x - cx) * 0.5 + (y - cy) * 0.87) / r
            if d > r - 1.2 and k > 0.1:
                return G[2] if k > 0.75 else G[0]
            return G[4 if k < -0.6 else 3 if k < -0.12 else 2 if k < 0.42 else 1]

        disc(cv, cx, cy, r, f)

    cx, cy = 13, 13
    ball(cx, cy, 11.2)
    # vân mây: một đường xoắn hai vòng khắc chìm, có mép sáng dưới
    t = 0.0
    while t < 9.4:
        a = 1.2 + t * 0.62
        x, y = cx + math.cos(t + 0.6) * a * 1.12, cy + 1.2 + math.sin(t + 0.6) * a * 0.92
        cv.p(round(x), round(y) + 1, G[4])
        t += 0.05
    t = 0.0
    while t < 9.4:
        a = 1.2 + t * 0.62
        x, y = cx + math.cos(t + 0.6) * a * 1.12, cy + 1.2 + math.sin(t + 0.6) * a * 0.92
        cv.p(round(x), round(y), G[0])
        t += 0.05
    cv.r(6, 5, 4, 2, (255, 255, 255))
    cv.r(5, 7, 2, 2, (255, 255, 255))
    # viên nhỏ nằm trước, lăn ra góc phải
    ball(24, 22, 6)
    cv.r(20, 18, 3, 1, (255, 255, 255))
    cv.r(20, 19, 1, 2, (255, 255, 255))
    return cv.im()


def belt(k):
    cv = Cv(38, 30)
    L = [(66, 38, 22), (112, 68, 38), (158, 104, 60), (200, 148, 92)] if k == "dai_thu" else [(78, 84, 102), (124, 132, 152), (178, 186, 202), (230, 236, 242)]
    for x in range(2, 36):
        y = 9 + round(3.2 * math.sin((x - 2) / 33 * math.pi))
        for j in range(8):
            cv.p(x, y + j, L[3 if j == 0 else 2 if j < 3 else 1 if j < 7 else 0])
        if x % 5 == 0 and not 12 < x < 26:
            cv.r(x, y + 3, 2, 2, GOLD[3])
            cv.p(x + 1, y + 4, GOLD[1])
    cx, cy = 19, 15
    if k == "dai_thu":
        disc(cv, cx, cy, 7.6, lambda x, y, d: GOLD[1] if d > 6.6 else GOLD[3 if x + y < 33 else 2])
        # mặt thú
        for x, y, c in [(15, 12, 0), (16, 11, 0), (22, 11, 0), (23, 12, 0), (16, 14, 4), (17, 14, 0), (21, 14, 0), (22, 14, 4), (19, 15, 1), (19, 16, 1), (18, 17, 0), (19, 18, 0),
                        (20, 17, 0), (16, 19, 4), (22, 19, 4), (17, 18, 0), (21, 18, 0)]:
            cv.p(x, y, GOLD[c])
        cv.p(16, 14, (230, 60, 40))
        cv.p(22, 14, (230, 60, 40))
        t = (186, 42, 30)
    else:
        disc(cv, cx, cy, 7.4, lambda x, y, d: L[3] if d > 6.2 else (54, 130, 150) if d > 4.6 else (170, 232, 232) if x + y < 33 else (98, 184, 196))
        t = (74, 150, 170)
    for x in (12, 25):
        cv.r(x, 19, 2, 8, t)
        cv.p(x, 19, GOLD[3])
        cv.p(x + 1, 27, t)
    cv.outline()
    return cv.im()


def hue(im, dh, sat=1.0, val=1.0, keep=None):
    """Đổi sắc các điểm có màu, giữ nguyên xám và viền tối"""
    a = np.array(im.convert("RGBA"))
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            r, g, b, al = a[y, x]
            if not al:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if v < 0.2 or (keep and keep(h, s, v)):
                continue
            q = colorsys.hsv_to_rgb((h + dh) % 1, min(1, s * sat), min(1, v * val))
            a[y, x, :3] = [round(c * 255) for c in q]
    return Image.fromarray(a)


def tint(im, c, k):
    """Pha phần xám sáng (lưỡi thép) về màu c"""
    a = np.array(im.convert("RGBA")).astype(float)
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    m = (a[..., 3] > 0) & (mx > 90) & (mx - mn < 60)
    for i in range(3):
        a[..., i][m] = a[..., i][m] * (1 - k) + mx[m] / 255 * c[i] * k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


# (tên mới, hình gốc, cách đổi)
ALT = [
    ("sword2", "sword", lambda i: tint(hue(i, 0.32), (206, 150, 255), 0.75)),
    ("dao2", "dao", lambda i: tint(hue(i, -0.08, 1.2), (255, 120, 96), 0.7)),
    ("spear2", "spear", lambda i: tint(hue(i, 0.55), (150, 226, 255), 0.7)),
    ("bracer2", "bracer", lambda i: hue(i, -0.07, 1.35, 1.05)),
    ("bow2", "bow", lambda i: hue(i, 0.45, 1.0, 1.05)),
    ("staff2", "staff", lambda i: hue(i, 0.3, 1.0, 1.05)),
    ("boot2", "boot", lambda i: hue(i, 0.52, 0.75, 0.92)),
    ("claw2", "claw", lambda i: hue(i, 0.5, 1.0)),
    ("jade2", "jade", lambda i: hue(i, 0.1, 1.25, 1.05)),
    ("sword3", "sword", lambda i: tint(hue(i, 0.55, 1.1), (146, 226, 255), 0.75)),
    ("dao3", "dao", lambda i: tint(hue(i, 0.4, 1.1), (150, 226, 255), 0.7)),
    ("spear3", "spear", lambda i: tint(hue(i, 0.05, 1.2), (255, 200, 110), 0.65)),
    ("bracer3", "bracer", lambda i: hue(i, 0.5, 1.1, 1.05)),
    ("bow3", "bow", lambda i: hue(i, 0.75, 1.1, 1.05)),
    ("staff3", "staff", lambda i: hue(i, 0.62, 1.05, 1.05)),
]
WEAPON = {"kiem": "sword", "dao": "dao", "thuong": "spear", "quyen": "bracer", "cung": "bow", "truong": "staff"}


def sprites(icon):
    """icon(tên) trả hình i/<tên> gốc. Ra danh sách (mã khung, hình, neo x, neo y)."""
    out = []

    def add(n, im):
        out.append((n, im, im.width // 2, im.height // 2))

    for el in COVER:
        for ph in range(4):
            add(f"bk/{el}/{ph}", book(el, ph))
            add(f"bk/{el}/{ph + 4}", book(el, ph, 1))
    for w, n in WEAPON.items():
        for ph in range(4):
            add(f"tg/{w}/{ph}", slip(icon(n), ph))
            add(f"tg/{w}/{ph + 4}", slip(icon(n), ph, 1))
    for ph in range(4):
        add(f"tg/khac/{ph}", slip(icon("gourd"), ph))
        add(f"tg/khac/{ph + 4}", slip(icon("gourd"), ph, 1))
    for k in ("ao_to", "ao_giap"):
        add("i/" + k, robe(k))
    for k in ("non", "quan"):
        add("i/" + k, hat(k))
    for k in ("dai_thu", "dai_ho"):
        add("i/" + k, belt(k))
    add("i/yeu_cot", bone())
    for ph in range(4):
        add(f"i/linh_thach{ph}", spirit_stone(ph))
    for n, src, f in ALT:
        add("i/" + n, f(icon(src)))
    add("i/dan", pill())
    return out


if __name__ == "__main__":
    import json
    import os

    R = os.path.dirname(os.path.abspath(__file__))
    P = os.path.join(R, "..", "..", "public", "assets", "hinh")
    A = json.load(open(os.path.join(P, "atlas.json"), encoding="utf8"))
    im = Image.open(os.path.join(P, "atlas.webp")).convert("RGBA")

    def icon(n):
        x, y, w, h = A["i/" + n][:4]
        return im.crop((x, y, x + w, y + h))

    S = sprites(icon)
    K, CW = 3, 190
    o = Image.new("RGBA", (CW * 9, 200 * ((len(S) + 8) // 9)), (208, 184, 140, 255))
    for i, (n, q, _, _) in enumerate(S):
        b = q.resize((q.width * K, q.height * K), 0)
        o.alpha_composite(b, (i % 9 * CW + 10, i // 9 * 200 + 8))
    os.makedirs(os.path.join(R, "ra"), exist_ok=True)
    o.save(os.path.join(R, "ra", "do.png"))
    print(len(S), o.size)
