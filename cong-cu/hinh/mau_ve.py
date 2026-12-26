# Xếp khung hình trong atlas thành tờ mẫu để vẽ lại nét cao (T72, docs/79): mỗi ô một dáng, đứng đúng chỗ, nền hồng tách.
# python -X utf8 cong-cu/hinh/mau_ve.py <thư mục ra>  -> <tờ>.png cho từng tờ trong TO, và to_ve.json ghi ô của từng khung
import json
import sys
from pathlib import Path

from PIL import Image

GOC = Path(__file__).resolve().parents[2]
NEN = (255, 0, 255)
CANH = 1024


def bo(ten, n):
    return [f'{ten}/{i}' for i in range(n)]


def vat(s):
    return ['p/' + t for t in s.split()]


# tờ: (số cột, số hàng, các khung theo thứ tự đọc)
TO = {
    'tr-bachho': (3, 2, bo('b/bach_ho', 5)),
    'tr-chutuoc': (3, 2, bo('b/chu_tuoc', 5)),
    'tr-thuonglong': (3, 2, bo('b/thuong_long', 5)),
    'tr-huyenvu': (3, 2, bo('b/huyen_vu', 5)),
    'tr-nam': (5, 5, [f for t in ('b/ho', 'b/tuoc', 'b/long', 'b/quy', 'b/atula') for f in bo(t, 5)]),
    'qu-1': (6, 6, [f for t in ('wolf', 'soi_dau_dan', 'tuyet_vien', 'golem', 'fox', 'boar') for f in bo('m/' + t, 6)]),
    'qu-2': (6, 6, [f for t in ('mantis', 'ngo_cong', 'nam_doc', 'xa_yeu', 'ong', 'nhen') for f in bo('m/' + t, 6)]),
    'qu-3': (6, 6, [f for t in ('scorp', 'jiangshi', 'cot_binh', 'thach_su', 'octo', 'ogre') for f in bo('m/' + t, 6)]),
    'qu-4': (6, 6, [f for t in ('demon', 'anh_khach', 'ho_ve', 'u_hon', 'mirror', 'phi_yeu') for f in bo('m/' + t, 6)]),
    'qu-5': (6, 6, [f for t in ('tree', 'dieu', 'duong', 'loi_dieu', 'nga', 'khoi_loi') for f in bo('m/' + t, 6)]),
    'qu-6': (4, 4, bo('m/dien_vuong', 6) + bo('m/ngoc_tuong', 6)),
    'qu-7': (4, 4, bo('m/loi_man', 6) + bo('m/nga_mau', 6)),
    # người trong thôn và thú nhỏ
    'dan-1': (5, 4, bo('n', 17)),
    'thu-2': (5, 5, bo('s', 25)),
    # cây, nhà, đồ vật: món đổi màu hay thu nhỏ từ món khác thì dong_ve.py tự suy ra, không vẽ
    'cay-1': (4, 4, vat('pine fir snag bamboo banyan willow maple ginkgo peach pear dua fir_to banana xuong_rong xuong_rong_hoa stump')),
    'nha-1': (3, 3, vat('tinn tlibrary ttavern thall ttemple ttower tsmith tteahouse thome')),
    'nha-2': (3, 3, vat('tfort tstage tbarn tstable thut tcommand tturret tmill tpavilion')),
    'nha-3': (4, 4, vat('tfood tcloth tfish tawning tbamboo vtent tcell tgate twall tlookout shrine vwell varch vplank vdock vwheel')),
    'vat-1': (
        6,
        6,
        vat(
            'lamp bones lily mushroom log boulder moss skull lotus thorn cairn bui_tuyet quartz grave scholar vwall spike san_ho '
            'vbarrel vlantern icicle vbasket reed lingzhi vfence berry vsign lava tea lua stele vwine column vbanner statue vchest'
        ),
    ),
    'vat-2': (
        6,
        6,
        vat(
            'bi_ngan bi_ngan_cum vcamp vhay copper den_troi vbench tripod vcart vtable altar fern duckweed orchid vdrum vrack vdummy trai_ngoc '
            'ruins buddha vboard vmill sunflower steps gravel daisy iris shoots moc_duong moc_duong_gay manh_ngoc_nho cot_trang_gay cot_ngoc_gay bia_tam tru_loi lua_hai'
        ),
    ),
    'to-1': (4, 4, vat('cot_da suon cot_bang nam_to thap_bang luu_ly xac_thuyen thuyen_buom thuyen thuyen_mui luoi cot_rong_gay den_gio')),
    'to-2': (3, 3, vat('co_thu khe_troi dau_kinh to_nga van_tam_thap so_rong cong_ngoc tuong_vua thuyen_may')),
    # vật cao lớn cần ô to thì nét mới đủ; co_thu ở to-2 quá nhỏ, có to-3 thì dùng to-3
    'to-3': (2, 2, vat('co_thu hai_dang tru_kim_o cot_rong')),
}


def con_cua(f):
    """Các dáng của một con chung một tỷ lệ; dân làng, đồ vật thì mỗi khung một tỷ lệ riêng"""
    return f if f[0] in 'ps' else f.rsplit('/', 1)[0]


def main(ra):
    ra = Path(ra)
    ra.mkdir(parents=True, exist_ok=True)
    atlas = Image.open(GOC / 'public/assets/hinh/atlas.webp').convert('RGBA')
    a = json.loads((GOC / 'public/assets/hinh/atlas.json').read_text(encoding='utf-8'))
    khung = a.get('frames', a)
    so = {}
    for ten, (cot, hang, ds) in TO.items():
        ow, oh = CANH // cot, CANH // hang
        # một tỷ lệ cho cả hàng (cùng một con) để các dáng không to nhỏ khác nhau
        anh = Image.new('RGB', (CANH, CANH), NEN)
        o = {}
        theo = {}
        for f in ds:
            theo.setdefault(con_cua(f), []).append(khung[f])
        for i, f in enumerate(ds):
            con = theo[con_cua(f)]
            k = min(ow * 0.9 / max(q[2] for q in con), oh * 0.9 / max(q[3] for q in con))
            x, y, w, h = khung[f][:4]
            cat = atlas.crop((x, y, x + w, y + h))
            # nhân sẵn alpha rồi mới phóng cho mép sạch
            to = cat.convert('RGBa').resize((round(w * k), round(h * k)), Image.LANCZOS).convert('RGBA')
            cx, cy = (i % cot) * ow, (i // cot) * oh
            px = cx + (ow - to.width) // 2
            py = cy + round(oh * 0.95) - to.height
            anh.paste(to, (px, py), to)
            o[f] = [px, py, to.width, to.height, round(k, 4)]
        anh.save(ra / f'{ten}.png')
        so[ten] = {'cot': cot, 'hang': hang, 'o': o}
        print(ten, len(ds))
    (ra / 'to_ve.json').write_text(json.dumps(so), encoding='utf-8')


if __name__ == '__main__':
    main(sys.argv[1])
