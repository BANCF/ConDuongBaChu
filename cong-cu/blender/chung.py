# Đồ dùng chung khi vẽ hình bằng Blender: dựng lưới từ numpy, chất liệu màu nước lì, đèn, máy quay và các lượt chụp.
# Chạy trong Blender (blender -b -P ...). Mỗi khung ghi một tệp .npz: màu, mã mảnh, độ sâu, pháp tuyến; hau.py đi nét và thu nhỏ.
import bpy, math, os
import numpy as np
from khoi import *


def dung_luoi(g, ob):
    """Dựng lưới Blender từ các mảng của Kho.goi()"""
    v, f = g["v"], g["f"]
    me = bpy.data.meshes.new("khoi")
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype="i4"))
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    for ten, d in (("col", np.hstack([g["c"], np.ones((len(v), 1), "f4")])), ("ma", g["m"]), ("kieu", g["k"])):
        a = me.attributes.new(ten, "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", d.astype("f4").ravel())
    cu = ob.data
    ob.data = me
    if cu:
        bpy.data.meshes.remove(cu)
    return len(v)


def xoa_canh():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _nut(m, loai):
    return m.node_tree.nodes.new(loai)


def chat_lieu():
    """Màu vẽ lì: ít bóng, vây mỏng cho ánh sáng xuyên qua, chỗ phát sáng theo thuộc tính"""
    m = bpy.data.materials.new("son")
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    c, k = _nut(m, "ShaderNodeAttribute"), _nut(m, "ShaderNodeAttribute")
    c.attribute_name, k.attribute_name = "col", "kieu"
    s = _nut(m, "ShaderNodeSeparateColor")
    t.links.new(k.outputs["Color"], s.inputs[0])
    p = _nut(m, "ShaderNodeBsdfPrincipled")
    vao = lambda ten: next(i for i in p.inputs if i.identifier == ten)
    t.links.new(c.outputs["Color"], vao("Base Color"))
    t.links.new(s.outputs[0], vao("Roughness"))
    vao("Specular IOR Level").default_value = 0.22
    q, sq = _nut(m, "ShaderNodeAttribute"), _nut(m, "ShaderNodeSeparateColor")
    q.attribute_name = "ma"
    t.links.new(q.outputs["Color"], sq.inputs[0])
    t.links.new(sq.outputs[2], vao("Metallic"))
    tl = _nut(m, "ShaderNodeBsdfTranslucent")
    t.links.new(c.outputs["Color"], tl.inputs["Color"])
    mx = _nut(m, "ShaderNodeMixShader")
    t.links.new(s.outputs[2], mx.inputs[0])
    t.links.new(p.outputs[0], mx.inputs[1])
    t.links.new(tl.outputs[0], mx.inputs[2])
    e = _nut(m, "ShaderNodeEmission")
    t.links.new(c.outputs["Color"], e.inputs["Color"])
    t.links.new(s.outputs[1], e.inputs["Strength"])
    ad = _nut(m, "ShaderNodeAddShader")
    t.links.new(mx.outputs[0], ad.inputs[0])
    t.links.new(e.outputs[0], ad.inputs[1])
    o = _nut(m, "ShaderNodeOutputMaterial")
    t.links.new(ad.outputs[0], o.inputs["Surface"])
    return m


def phat(ten, dung):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    e, o = _nut(m, "ShaderNodeEmission"), _nut(m, "ShaderNodeOutputMaterial")
    t.links.new(dung(m, t), e.inputs["Color"])
    t.links.new(e.outputs[0], o.inputs["Surface"])
    return m


def lop_ma():
    def d(m, t):
        a = _nut(m, "ShaderNodeAttribute")
        a.attribute_name = "ma"
        return a.outputs["Color"]

    return phat("ma", d)


def lop_vi_tri():
    def d(m, t):
        return _nut(m, "ShaderNodeNewGeometry").outputs["Position"]

    return phat("vi_tri", d)


def lop_phap():
    def d(m, t):
        g = _nut(m, "ShaderNodeNewGeometry")
        v = _nut(m, "ShaderNodeVectorMath")
        v.operation = "MULTIPLY_ADD"
        t.links.new(g.outputs["Normal"], v.inputs[0])
        v.inputs[1].default_value = (0.5, 0.5, 0.5)
        v.inputs[2].default_value = (0.5, 0.5, 0.5)
        return v.outputs[0]

    return phat("phap", d)


def huong(az, el):
    """Hướng từ vật ra máy quay: az độ lệch về phía mũi, el độ cao"""
    a, e = math.radians(az), math.radians(el)
    return np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])


class May:
    """Máy quay song song: 'rong' đơn vị cảnh trải hết chiều ngang ảnh; diem() đổi điểm ba chiều ra điểm ảnh thành phẩm"""

    def __init__(self, w, h, gap, rong, tam, az, el):
        from mathutils import Matrix, Vector

        self.w, self.h, self.rong = w, h, rong
        self.tam = np.array(tam, float)
        self.ra = huong(az, el)
        ph = np.cross([0, 0, 1], self.ra)
        self.ph = ph / np.linalg.norm(ph)
        self.len = np.cross(self.ra, self.ph)
        sc = bpy.context.scene
        cd = bpy.data.cameras.new("may")
        cd.type = "ORTHO"
        cd.ortho_scale = rong
        cd.clip_end = 200
        ob = bpy.data.objects.new("may", cd)
        sc.collection.objects.link(ob)
        M = Matrix(np.column_stack([self.ph, self.len, self.ra]).tolist()).to_4x4()
        M.translation = Vector((self.tam + self.ra * 40).tolist())
        ob.matrix_world = M
        sc.camera = ob
        r = sc.render
        r.resolution_x, r.resolution_y, r.resolution_percentage = w * gap, h * gap, 100
        r.film_transparent = True

    def diem(self, p):
        d = np.asarray(p, float) - self.tam
        k = self.w / self.rong
        return np.stack([self.w / 2 + d @ self.ph * k, self.h / 2 - d @ self.len * k], -1)

    def sau(self, p):
        return (np.asarray(p, float) - self.tam) @ self.ra


def den(ten, h, mau, suc, goc):
    from mathutils import Vector

    d = bpy.data.lights.new(ten, "SUN")
    d.energy, d.color, d.angle = suc, mau, math.radians(goc)
    o = bpy.data.objects.new(ten, d)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector(h).to_track_quat("Z", "Y")
    bpy.context.scene.collection.objects.link(o)


def troi(mau, suc):
    w = bpy.data.worlds.new("troi")
    bpy.context.scene.world = w
    w.use_nodes = True
    b = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    b.inputs[0].default_value = (*mau, 1)
    b.inputs[1].default_value = suc


def cai_dat(mau_thu=48):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    pf = bpy.context.preferences.addons["cycles"].preferences
    for loai in ("OPTIX", "CUDA"):
        try:
            pf.compute_device_type = loai
            pf.get_devices()
            for d in pf.devices:
                d.use = d.type == loai
            if any(d.use for d in pf.devices):
                sc.cycles.device = "GPU"
                break
        except TypeError:
            pass
    sc.cycles.samples = mau_thu
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 5
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "32"
    sc.render.use_persistent_data = False


def chup(ob, vat, tep, mau_thu, loc=True):
    sc = bpy.context.scene
    ob.data.materials.clear()
    ob.data.materials.append(vat)
    sc.cycles.samples = mau_thu
    sc.cycles.use_denoising = loc
    sc.cycles.pixel_filter_type = "BLACKMAN_HARRIS" if loc else "BOX"
    sc.render.filepath = tep
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(tep)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    a = np.empty(w * h * 4, "f4")
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    os.remove(tep)
    return a.reshape(h, w, 4)[::-1]
