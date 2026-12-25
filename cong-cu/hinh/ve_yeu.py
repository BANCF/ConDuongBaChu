"""Đám sương độc cho biểu tượng chiêu Linh Xà Độc Vụ (T19). Hình yêu thân và hư ảnh từ T51 dựng ở yeu3d/ và ve_vuot.py. Hình của dự án, không lấy từ đâu."""
import numpy as np

from ve_vat import Ve

# xám đậm vừa: tô kiểu overlay thì xám giữa ra đúng màu linh căn, sáng quá sẽ thành trắng
XAM = ["#26262e", "#44444e", "#64646e", "#82828e", "#a8a8b4", "#dcdce6"]


def khoi():
    """Đám sương độc cuộn, có hai đốm mắt rắn: hình ô chiêu Linh Xà Độc Vụ."""
    W, H = 46, 40
    v = Ve(W, H)
    for x, y, r in ((12, 25, 9), (33, 26, 9), (22, 28, 11), (17, 15, 8.5), (29, 14, 8), (23, 20, 11)):
        d = np.hypot(v.xx - x, v.yy - y) / r
        v.to(d < 1, XAM[1:], 0.95 - d * 0.35 - (v.yy - y) / (r * 3.4) + (v.n - 0.5) * 0.3)
    v.vien((34, 34, 48, 255))
    for x in (17, 29):
        v.to(v.da_giac([(x - 3.4, 20), (x, 17.4), (x + 3.4, 20), (x, 23)]), ["#ffffff"] * 2, 1)
        v.to(v.net(x, 18.6, x, 22, 0.7), XAM, 0)
    return v.anh()


def sprites():
    yield "y/khoi", khoi(), 23, 20
