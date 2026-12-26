# Chụp các khối .npz (binh_khi.py ghi ra) bằng Cycles, đèn xưởng cho kim loại có mảng sáng tối rõ.
# blender -b -P cong-cu/blender/chup_vat.py -- <thư mục .npz> <cỡ ảnh> [tên,tên...]
import glob, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chung import *


def hop_den(ten, vi, co, mau, suc):
    from mathutils import Vector

    d = bpy.data.lights.new(ten, "AREA")
    d.shape, d.size, d.size_y, d.energy, d.color = "RECTANGLE", co[0], co[1], suc, mau
    o = bpy.data.objects.new(ten, d)
    o.location = vi
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector(vi).to_track_quat("Z", "Y")
    bpy.context.scene.collection.objects.link(o)


def main():
    ds = sys.argv[sys.argv.index("--") + 1 :]
    goc, co = ds[0], int(ds[1])
    chon = ds[2].split(",") if len(ds) > 2 else sorted(os.path.basename(f)[:-4] for f in glob.glob(goc + "/*.npz") if not f.endswith("_a.npz"))
    xoa_canh()
    cai_dat()
    sc = bpy.context.scene
    from mathutils import Matrix

    cd = bpy.data.cameras.new("may")
    cd.type, cd.ortho_scale, cd.clip_end = "ORTHO", 1.0, 50
    cam = bpy.data.objects.new("may", cd)
    cam.matrix_world = Matrix.Translation((0, 0, 10))
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x = sc.render.resolution_y = co
    sc.render.film_transparent = True
    # đèn chính trên trái, vệt dài bên phải cho thép ánh lên, hắt ấm từ dưới
    hop_den("chinh", (-1.6, 2.0, 2.4), (1.1, 1.1), (1.0, 0.95, 0.86), 135)
    hop_den("vet", (2.4, 1.2, 1.3), (0.35, 2.6), (0.72, 0.86, 1.0), 80)
    hop_den("am", (-0.6, -2.4, 1.2), (2.2, 0.5), (1.0, 0.72, 0.5), 40)
    troi((0.40, 0.44, 0.56), 0.55)
    ob = bpy.data.objects.new("vat", bpy.data.meshes.new("x"))
    sc.collection.objects.link(ob)
    son, l_ma, l_vt, l_ph = chat_lieu(), lop_ma(), lop_vi_tri(), lop_phap()
    for ten in chon:
        so = dung_luoi(np.load(f"{goc}/{ten}.npz"), ob)
        tep = f"{goc}/{ten}.exr"
        mau = chup(ob, son, tep, 96)
        ma = chup(ob, l_ma, tep, 6, False)
        vt = chup(ob, l_vt, tep, 1, False)
        ph = chup(ob, l_ph, tep, 4, False)
        np.savez(f"{goc}/{ten}_a.npz", mau=mau.astype("f2"), ma=ma[..., :2].astype("f2"), vt=vt[..., :3], ph=ph[..., :3].astype("f2"))
        print("VAT", ten, so, flush=True)


main()
