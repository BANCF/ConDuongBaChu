"""Món đội và món đeo vẽ ở cỡ nhân vật trong game (T13, docs/29): nón, quan đồng, vai giáp, ngọc bội, túi, mặt nạ. Tự vẽ bằng mã."""

import numpy as np
from PIL import Image

O = "#1a1524"
PAL = {
    ".": None,
    "o": O,
    # tre
    "a": "#6b4a24",
    "b": "#a0763a",
    "c": "#cfa558",
    "d": "#ecd08a",
    # đồng
    "e": "#5a3420",
    "f": "#955a2c",
    "g": "#cf8e42",
    "h": "#f6cf7e",
    # ngọc
    "j": "#2c7a5c",
    "k": "#62c79a",
    "l": "#c6f4dc",
    # đỏ
    "r": "#7c1f2a",
    "s": "#c23a38",
    # lõi quan xanh thẫm, ngọc lam
    "m": "#2c4a8c",
    "n": "#6fa6e0",
    "p": "#d5effb",
    "q": "#f08a6a",
    # ngà, lông sói
    "w": "#efe3cc",
    "x": "#b9a688",
}

ART = {
    # nón tre vành rộng, ba hướng gần như nhau; neo ở giữa mép dưới
    "non/0": """
...........oo...........
..........odco..........
........oodccboo........
......oodccbccbboo......
....oodccbccbccbbaoo....
..oodccbccbccbccbbaaoo..
.odccbccbccbccbccbbaaao.
odccbccbccbccbccbbbaaaao
.ooaaaaaaaaaaaaaaaaaaoo.
...oooo..........oooo...
""",
    "non/1": """
...........oo...........
..........odco..........
........oodccboo........
......oodccbccbboo......
....oodccbccbccbbaoo....
..oodccbccbccbccbbaaoo..
.odccbccbccbccbccbbaaao.
odccbccbccbccbccbbbaaaao
.ooaaaaaaaaaaaaaaaaaaoo.
...oooo..........oooo...
""",
    "non/2": """
...........oo...........
..........odco..........
........oodccboo........
......oobccbccbaoo......
....oobccbccbccbbaoo....
..oobccbccbccbccbbaaoo..
.obccbccbccbccbccbbaaao.
obccbccbccbccbccbbbaaaao
.ooaaaaaaaaaaaaaaaaaaoo.
...oooooooooooooooooo...
""",
    # Huyền Vũ Quan: quan ba cánh dát vàng, lõi xanh, ngọc đỏ giữa trán, trâm ngọc xuyên ngang
    "quan/0": """
.......o.......
......oho......
..o..ohhgo..o..
.oho.ohmgo.ogo.
.ohgohmnmgogfo.
kohggogmgoggfoj
lkkkohgsgfokkkj
.oohgfsssgfgoo.
..offfgsgfffo..
..oeooooooooe..
""",
    "quan/1": """
.......o.....
......oho....
...o.ohhgo...
..ohoohgmgo..
..ohgohmnmoo.
k.ohggogmggko
lkkkkkkkkggso
j.ohgfgggfgso
..offffggfffo
...oooooooooo
""",
    "quan/2": """
.......o.......
......oho......
..o..ohggo..o..
.oho.ohggo.ogo.
.ohgohhggfogfo.
kohggohgfoggfoj
lkkkkkkkkkkkkkj
.oohgffffffgoo.
..offfffffffo..
..oeooooooooe..
""",
    # Lang Bì Giáp: cổ lông sói vắt qua vai
    "vai/0": """
..oo..........oo..
.owwoo......oowwo.
owxwwwooooooWwwxwo
oxwxwwxwwwwxwwxwxo
.oxowxxoxxoxxwoxo.
..o.oo.oo.oo.oo...
""",
    "vai/1": """
...ooooo..
.oowwwwwo.
owwxwwxwwo
oxwwxxwxwo
.oxxooxxo.
..oo..oo..
""",
    "vai/2": """
..ooo......ooo....
.owwwoooooowwwoo..
owwxwwwwwwwwwxwwo.
oxwwxwwxwwxwwwxxo.
.oxxwxxwxxwxxxoo..
..oooooooooooo....
""",
    # ngọc bội treo hông: vòng ngọc tròn, tua chỉ
    "ngoc_tinh/0": """
.k.
kol
jk.
.s.
.r.
""",
    "ngoc_han/0": """
.n.
nop
mn.
.g.
.s.
""",
    # Túi Càn Khôn: hồ lô đỏ nút vàng buộc bên hông
    "tui/0": """
.oho.
.osr.
osqro
rssro
.orr.
""",
    # Tu La Diện: mặt quỷ đỏ, sừng ngà, đeo lệch một bên đầu
    "mat_na/0": """
w...w
osqso
shshr
osrso
.wrw.
""",
}


def hinh(txt):
    txt = txt.replace("W", "w")
    rows = txt.strip("\n").split("\n")
    w = max(map(len, rows))
    a = np.zeros((len(rows), w, 4), "uint8")
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            h = PAL[c]
            if h:
                a[y, x] = [int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255]
    return Image.fromarray(a)


SPR = {k: hinh(v) for k, v in ART.items()}
