"""Món mặc Huyền cấp ở cỡ nhân vật trong game (T46, docs/51): nón sa, kim quan cắm lông trĩ, vai giáp vảy, ngọc bội, hồ lô, mặt nạ. Tự vẽ bằng mã."""

import numpy as np
from PIL import Image

PAL = {
    ".": None,
    "o": "#1a1524",
    # vàng
    "e": "#5a3420",
    "f": "#a8642c",
    "g": "#e0a048",
    "h": "#ffe08a",
    # nón mây tối
    "K": "#2c2540",
    "L": "#5a4f7c",
    "M": "#8f84b4",
    "N": "#d6cdec",
    # sa trắng
    "S": "#7f94bc",
    "Q": "#c4d4ec",
    "P": "#ffffff",
    # tím
    "T": "#4a2580",
    "U": "#8a4fd6",
    "V": "#d2a6ff",
    # vảy đen ánh lam
    "X": "#141b30",
    "Y": "#2f4270",
    "Z": "#7fa4e0",
    # đỏ
    "r": "#7c1f2a",
    "s": "#d8403a",
    "t": "#ffa08a",
    # ngọc xanh
    "j": "#1f6a6c",
    "k": "#56b8b0",
    "l": "#d2fff0",
    # trắng ngà mặt nạ
    "w": "#ffffff",
    "x": "#c9c6da",
    "y": "#8f8cac",
}

ART = {
    # Vân Sa Đấu Lạp: nón vành rộng, sa trắng buông hai bên và sau gáy
    "non_sa/0": """
...........oo...........
..........ohgo..........
........ooNMLKoo........
......ooNMLNMLKLoo......
....ooNMLNMLNMLLKKoo....
..ooNMLNMLNMLNMLLLKKoo..
.oNMLNMLNMLNMLNMLLKKKKo.
oNMLNMLNMLNMLNMLLLKKKKKo
.ohggggggggggggggggggfo.
.oPQSoooooooooooooooPQo.
.oQPSo............oQPSo.
.oPQSo............oPQSo.
.oQQSo............oQPSo.
.oPQSo............oQQSo.
..oSo..............oSo..
""",
    "non_sa/1": """
...........oo...........
..........ohgo..........
........ooNMLKoo........
......ooNMLNMLKLoo......
....ooNMLNMLNMLLKKoo....
..ooNMLNMLNMLNMLLLKKoo..
.oNMLNMLNMLNMLNMLLKKKKo.
oNMLNMLNMLNMLNMLLLKKKKKo
.ohggggggggggggggggggfo.
.oPQSPQSPQoooooooooooo..
.oQPSQPSQPo.............
.oPQSPQSPQo.............
.oQQSPQSQQo.............
.oPQSQPSPQo.............
..oSoPQSoSo.............
""",
    "non_sa/2": """
...........oo...........
..........ohgo..........
........ooNMLKoo........
......ooMMLMLLKLoo......
....ooMMLMMLMMLLKKoo....
..ooMMLMMLMMLMMLLLKKoo..
.oMMLMMLMMLMMLMMLLKKKKo.
oMMLMMLMMLMMLMMLLLKKKKKo
.ohggggggggggggggggggfo.
..oPQSPQPSPQPQSPQPSQSo..
..oQPSQPQSQPQPSQPQSPSo..
..oPQSPQPSPQPQSPQPSQSo..
..oQQSQPQSPQQPSQPQSQSo..
..oPQSPQPSQPPQSPQQSPSo..
...oSoQPoSoPQoSoPQoSo...
""",
    # Tử Vũ Kim Quan: mão vàng ngọc tím, hai lông trĩ vểnh ra hai bên
    "quan_vu/0": """
.UVV...............VVU.
UVo.................oVU
.UV.................VU.
..UV.......o.......VU..
...UV.....oho.....VU...
....UVo..ohhgo..oVU....
.....UVoohhVggooVU.....
......oUohVUVgoUo......
......ohohhVggogo......
......ohhghhggfgo......
......ohhghggfggo......
......oVgVgVgVgVo......
......offffffffeo......
.......ooooooooo.......
""",
    "quan_vu/1": """
VVU................
.oVU...............
..oVU......o.......
...oVU....oho......
....oVU..ohhgo.....
.....oVUoohVggo....
......oVUohUVgo....
.......oUohVggo....
.......ohhhgggo....
.......ohhgggfo....
.......oVgVgVgo....
.......offffffo....
........oooooo.....
""",
    "quan_vu/2": """
.UVV...............VVU.
UVo.................oVU
.UV.................VU.
..UV.......o.......VU..
...UV.....oho.....VU...
....UVo..ohhgo..oVU....
.....UVoohhgggooVU.....
......oUohhggfoUo......
......ohohhggfogo......
......ohhhhgggfgo......
......ohhhggggfgo......
......offffffffeo......
......ohhggggggfo......
.......ooooooooo.......
""",
    # Mặc Lân Chiến Giáp: hai mảnh vai đầu thú vàng, vảy đen phủ ngực
    "vai_lan/0": """
.oooo..........oooo.
ohhggo........oghhgo
ohsgsgooooooooogsgfo
oghhggoXZYZYZXoghgfo
.oggfoYZYZYZYXXoggo.
.oYXYoXYXYXYXYXoXYo.
.oZXo..oooooooo.oZo.
..oo.............o..
""",
    "vai_lan/1": """
...oooooo...
..ohhggfgo..
.ohsghhggfo.
.oghhggggfo.
..oggggffo..
..oYZXYZXo..
...oXYXYo...
....oooo....
""",
    "vai_lan/2": """
.oooo..........oooo.
ohhggo........oghhgo
oghhggooooooooogggfo
ogghggoYZYZYZXoghgfo
.oggfoXYXYXYXYXoggo.
.oYXYoYZYZYZYZXoXYo.
.oZXo.oXYXYXYXo.oZo.
..oo...ooooooo...o..
""",
    # ngọc bội treo hông
    "ngoc_loan/0": """
.lk.
l.kj
kljj
.jj.
.s..
.r..
""",
    "ngoc_huyet/0": """
.gh.
gtsf
hssr
.sr.
.g..
.f..
""",
    # Chiếu Yêu Kính: gương tròn viền ngọc, tua lam
    "kinh/0": """
.Qk.
kPPj
kQPj
.jj.
.U..
""",
    # Thanh Tâm Như Ý: đầu mây ngọc, cán vàng, tua đỏ
    "nhu_y/0": """
lkk.
kskj
.g..
.fs.
.fr.
""",
    # Tử Kim Hồ Lô: hồ lô tím nút vàng
    "ho_lo_tim/0": """
.oho.
.oVo.
.oUo.
oVUTo
oUUTo
.ooo.
""",
    # Vô Tướng Diện: mặt nạ trắng đeo lệch bên đầu
    "mat_vo/0": """
.wwx.
wwwxy
wowoy
wwgxy
.wxy.
..y..
""",
}


def hinh(txt):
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

if __name__ == "__main__":
    import sys

    for k, v in ART.items():
        ws = sorted({len(r) for r in v.strip("\n").split("\n")})
        if len(ws) > 1:
            print("lệch bề rộng", k, ws)
    K = 9
    o = Image.new("RGB", (1300, 640), (120, 132, 150))
    x = y = 6
    mh = 0
    for k, im in SPR.items():
        b = im.resize((im.width * K, im.height * K), 0)
        if x + b.width > 1290:
            x, y, mh = 6, y + mh + 10, 0
        o.paste(b, (x, y), b)
        x += b.width + 12
        mh = max(mh, b.height)
    o.save(sys.argv[1])
