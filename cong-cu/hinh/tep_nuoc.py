# Đọc, ghi bản đồ nước public/assets/nen/<khu>.nuoc (T106, docs/112): từng cặp [số lần, byte], giải ra là mặt nạ 1 bit mỗi ô 8 điểm.
import numpy as np


def ghi_nuoc(tep, bit):
    """bit: mặt nạ đúng sai theo ô 8 điểm"""
    b = np.packbits(bit)
    ra = bytearray()
    dau = np.concatenate([[0], np.nonzero(np.diff(b))[0] + 1, [len(b)]])
    for i, j in zip(dau[:-1], dau[1:]):
        dai = int(j - i)
        while dai:
            n = min(255, dai)
            ra += bytes((n, int(b[i])))
            dai -= n
    with open(tep, "wb") as f:
        f.write(ra)
    return len(ra)


def doc_nuoc(tep):
    """Trả lại dãy byte gốc, đem np.unpackbits là ra mặt nạ"""
    a = np.fromfile(tep, np.uint8)
    return np.repeat(a[1::2], a[::2])
