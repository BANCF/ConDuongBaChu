"""Mặt nạ sân lát đá của từng tấm nền (T77, docs/74): chạy lại phép sinh nền, ghi đúng những điểm `paint_cobbles` đã kẻ gạch
và còn nguyên tới tấm cuối, thu còn nửa cỡ. Kênh đỏ: có gạch; kênh lục: vật khác đã vẽ đè lên gạch (vòng giếng, bậc đá), phiến đá phải chừa ra;
kênh lam: gần sân, để shader khỏi tính ở chỗ khác.
Ra public/assets/nen/da/<khu>.webp và src/data/san-da.ts. Không ghi đè tấm nền nào.

Chạy: python -X utf8 cong-cu/hinh/ve_da.py <thư mục tạm> [khu...]
"""
import importlib.util
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
NEN = os.path.join(G, "..", "..", "public", "assets", "nen")
RA = os.path.join(NEN, "da")
# sân có hoa văn vẽ đè dày (tổ ong, vòng trận, rễ cây): lát lại thì chắp vá, giữ gạch cũ
GIU_NGUYEN = set("bt_dong bt_nguyen bt_nhai bt_vuc ct_cot ct_giap ct_ham ct_mon hc_tieu hs_dai hs_lau un_dam un_thanh un_truc".split())
# sân chỉ có vệt sáng loang, không có hoa văn: lát kín, khỏi chừa
LAT_KIN = set("tl_lam tl_tram un_chieu un_hoa tl_cot un_trai un_tu un_do hs_nguc bt_phe tl_dai pc_loi tl_dam un_moc un_mo".split())
sys.path.insert(0, G)


def sinh(khu, tam):
    """Dựng lại tấm nền vào thư mục tạm, trả về các lượt lát gạch: chỗ lát và hình lúc vừa lát xong"""
    import khu_moi

    tn, nho = khu_moi.tn, []
    goc = tn.paint_cobbles

    def ghi(a, *v, **k):
        cu = a.copy()
        goc(a, *v, **k)
        nho.append(((a != cu).any(-1), a[..., :3].copy()))

    tn.paint_cobbles = ghi
    tn.O = tam + "/"
    if khu in tn.ZONES:
        tn.ZONES[khu]()
    elif khu in tn.R:
        tn.make(khu, 11 + list(tn.R).index(khu) * 7)
    else:
        for m in map(__import__, khu_moi.NHOM[khu.split("_")[0]]):
            if khu in m.KHU:
                m.KHU[khu]()
    return nho


def sang(a):
    return np.log(np.maximum(a[..., :3].astype(np.float32) @ [0.3, 0.59, 0.11], 1) + 4)


def nua(m):
    h, w = m.shape
    return m[: h // 2 * 2, : w // 2 * 2].reshape(h // 2, 2, w // 2, 2).mean((1, 3))


def loc(q, n, ng):
    """trung bình ô vuông rồi cắt ngưỡng: lấp lỗ kim, bỏ đốm lẻ"""
    p = np.pad(q, n, mode="edge")
    c = np.cumsum(np.cumsum(np.pad(p, ((1, 0), (1, 0))), 0), 1)
    k = 2 * n + 1
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / k / k > ng


def lam(viec):
    tam, khu = viec
    tam = os.path.join(tam, khu)
    os.makedirs(tam, exist_ok=True)
    # sinh lại một tấm mất cả phút: giữ các lượt lát ở thư mục tạm để chỉnh ngưỡng cho nhanh
    giu = os.path.join(tam, "lat.npz")
    if not os.path.exists(giu):
        nho = sinh(khu, tam)
        np.savez_compressed(giu, *[np.dstack([c[..., None] * 255, a]).astype(np.uint8) for c, a in nho])
    with np.load(giu) as z:
        nho = [(z[k][..., 0] > 0, z[k][..., 1:]) for k in z.files]
    dich = os.path.join(RA, khu + ".webp")
    if khu in GIU_NGUYEN:
        return khu, 0, f"{khu:14} có hoa văn, giữ gạch cũ"
    if not nho:
        return khu, 0, f"{khu:14} không có gạch"
    cu = np.asarray(Image.open(os.path.join(NEN, khu + ".webp")).convert("RGB"))
    co, con = np.zeros(cu.shape[:2], bool), np.zeros(cu.shape[:2], bool)
    for c, a in nho:
        d = sang(cu) - sang(a)
        # chỗ bị vật khác vẽ đè thì tỉ lệ sáng nhảy lung tung so với quanh nó
        p = np.pad(d, 3, mode="edge")
        tb = np.median(np.stack([p[3 + j : 3 + j + d.shape[0], 3 + i : 3 + i + d.shape[1]] for j in (-3, -1, 1, 3) for i in (-3, -1, 1, 3)]), 0)
        co |= c
        con |= c & (np.abs(d - tb) < 0.07) & (np.abs(d) < 1.1)
    do = loc(nua(co.astype(np.float32)), 1, 0.2)
    de = loc(nua((co & ~con).astype(np.float32)), 3, 0.3) & do
    de = np.zeros_like(de) if khu in LAT_KIN else loc(de.astype(np.float32), 2, 0.1)
    if do.mean() < 0.0015:
        return khu, 0, f"{khu:14} quá ít gạch, bỏ"
    Image.fromarray(np.dstack([do, de, loc(do.astype(np.float32), 13, 0.0015)]).astype(np.uint8) * 255, "RGB").save(dich, "WEBP", lossless=True, quality=90, method=5)
    return khu, 1, f"{khu:14} phủ {do.mean():.3f} chừa {de.mean():.4f} {os.path.getsize(dich)} byte"


if __name__ == "__main__":
    tam = sys.argv[1]
    os.makedirs(RA, exist_ok=True)
    tat = sorted(f[:-5] for f in os.listdir(NEN) if f.endswith(".webp"))
    ds = sys.argv[2:] or tat
    with ProcessPoolExecutor(int(os.environ.get("LAN", "2"))) as pool:
        for _, _, s in pool.map(lam, [(tam, k) for k in ds]):
            print(s, flush=True)
    co = [k for k in tat if os.path.exists(os.path.join(RA, k + ".webp"))]
    with open(os.path.join(G, "..", "..", "src", "data", "san-da.ts"), "w", encoding="utf-8", newline="\n") as f:
        f.write("// Những tấm nền có sân lát đá (T77, docs/74), mặt nạ ở nen/da/. Do cong-cu/hinh/ve_da.py ghi ra.\n")
        f.write("export const SAN_DA: readonly string[] = [\n" + "".join(f"  '{k}',\n" for k in co) + "];\n")
