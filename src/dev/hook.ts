// Cửa sổ window.T cho bài test hình ảnh và để thử nhanh trong Console khi chạy npm run dev.
import { IMAGES, WATER_MASK } from '../assets';
import { heroAttack } from '../combat/attack';
import { releaseHeavy } from '../combat/heavy-attacks';
import { seedSeals } from '../combat/seals';
import { fxLite, playVfx, setFxLite } from '../combat/vfx';
import { secretRun } from '../core/bi-canh';
import { dangCam } from '../core/dang-binh';
import { dongDao, gapDongDao, nhanLo } from '../core/dong-dao';
import { dangCuu } from '../core/cuu';
import { gapNguoiTo, maTo, nguoiTo } from '../core/to-doi';
import { emit } from '../core/events';
import { fixNow, now } from '../core/gio';
import { knRun, knZoneOf, luotAt } from '../core/ky-ngo-lich';
import { ownNt, wearNt } from '../core/ngoai-trang';
import {
  onCastPassive,
  onCrit,
  onDodgePassive,
  onHurtPassive,
  onKillPassive,
  onPerfectDodge,
  onSwapPassive,
  onUltPassive,
  passiveDmg,
} from '../core/noi-tai';
import { giveQua } from '../core/phuc-loi';
import { hocTp, khieuCon, tayTp, tpStat, xungTi } from '../core/kinh-mach';
import { ctAny, ctTinhLai, ctTongHop, nhanBacCt, nhanCongTich, nhanHetCt } from '../core/cong-tich';
import { syncVq, vqGia, vqKy, vqTiLe } from '../core/vong-quay';
import { hurtHero, killFoe } from '../core/damage';
import { addDan } from '../core/dan-duoc';
import { hoiSinhCuaKhu, hoiSinhState, hoiSinhTaiCho, hoiSinhVeThon, nguyenAnhState, tanNguyenAnh } from '../core/hoi-sinh';
import { hoaBien } from '../core/bien-di';
import { spawnFoe } from '../core/foes';
import { dodgeRoll, swapWeapon } from '../core/hero-actions';
import { keys } from '../core/input';
import { diRun } from '../core/di-vat';
import { enterZone } from '../core/packs';
import { addLinhKhi, prog } from '../core/progress';
import { skillSlots } from '../core/rules';
import { acceptQuest, bumpGoal, isDone, noteFeat, questStep, turnIn } from '../core/nhiem-vu';
import { trackLines } from '../core/chi-duong';
import { playScene, talkNext, talkTo } from '../core/thoai';
import { equipArt, learnArt } from '../core/cong-phap';
import { addCoin, addHoPhu, addTinhThach, addYeuCot, dropGear } from '../core/roi';
import { buyHoPhu, cuongHoa } from '../core/ren';
import { addNgoc, ghepHetNgoc, ghepNgoc, kham, thaoNgoc } from '../core/ngoc-kham';
import { chonTayLuyen, tayLuyen } from '../core/tay-luyen';
import { activeSets } from '../core/do-bo';
import { pushNews } from '../core/tin';
import { addGear, equipGear, grantStarterGear, makeGear, unequipGear } from '../core/trang-bi';
import { gainMastery, setLink } from '../core/vu-ky';
import { firePowers, powerState } from '../skills/than-thong';
import { demHaiThuc, vatHaiThuc } from '../skills/than-thong-hai-thuc';
import { DANG_BINH } from '../data/dang-binh';
import { NGOAI_TRANG, NT_BO } from '../data/ngoai-trang';
import { ntStats } from '../render/ngoai-trang';
import { POWERS } from '../data/than-thong';
import { SKILLS } from '../data/skills';
import { build, game, setRunning, startMode } from '../core/state';
import { stepGame } from '../core/step';
import { isMeditating, startThien, stopThien } from '../core/thien';
import { condense, kiepDeny, kiepRate, startKiep } from '../core/thien-kiep';
import { PHUC, PHUC_HIEM } from '../data/van-tam-thap';
import { bongCon, chonBia, thapRun } from '../core/thap';
import { world } from '../core/world';
import { getFolkLivePositions } from '../render/dan-lang';
import { getLoadedGroundKeys } from '../render/nen-khu';
import { quaiCpuMs } from '../render/quai-dong';
import { duLieuVeText } from '../render/text';
import { fixSky, skyNow } from '../render/troi';
import {
  cam,
  dpr,
  fogImg,
  getPreferredZoomLevel,
  getZoomLevel,
  getZoomOptions,
  hasWebGL,
  net,
  scene,
  setZoomLevel,
  stepZoomLevel,
  toPxX,
  toPxY,
  viewH,
  viewW,
  zoom,
} from '../render/view';
import { syncHero } from '../render/than-nhan-vat';
import { opts } from '../core/tuy-chon';
import { castNow, castSlot } from '../skills';
import { closeBigMap, getBigMapState, isBigMapOpen, openBigMap } from '../ui/ban-do';
import { getZoneMapStats } from '../ui/ban-do-nen';
import { getMinimapState } from '../ui/minimap';
import { bookPage, closeBook, openBook } from '../ui/sach';

export function expose() {
  // bài kiểm mở trang kèm ?thu: giữ đồng hồ ở giờ không có kỳ ngộ, không có lễ, để lượt chạy nào cũng như nhau (T41)
  if (new URLSearchParams(location.search).has('thu')) {
    fixNow(new Date(2026, 10, 15, 10, 10).getTime());
  }
  (window as any).T = {
    get game() {
      return game;
    },
    get build() {
      return build;
    },
    get world() {
      return world;
    },
    get prog() {
      return prog;
    },
    /** vòng sương Hàn Vụ Lâm đang hiện không */
    get fogOn() {
      return !!fogImg?.visible;
    },
    get fogInfo() {
      const f = fogImg;
      return f
        ? {
            v: f.visible,
            x: f.x,
            y: f.y,
            sx: f.scaleX,
            sy: f.scaleY,
            d: f.depth,
            a: f.alpha,
            w: f.width,
            h: f.height,
            key: f.texture?.key,
            cam: [cam.sx, cam.sy],
          }
        : null;
    },
    /** giữ yên giờ và trời: fixSky({ h: 22, n: 'mưa giông' }), null thì về đồng hồ thật */
    fixSky,
    skyNow,
    /** giữ đồng hồ sự kiện ở một mốc, null thì chạy theo giờ máy */
    fixNow,
    now,
    knRun,
    knZoneOf,
    luotAt,
    ownNt,
    wearNt,
    NT_IDS: Object.keys(NGOAI_TRANG).filter((id) => NGOAI_TRANG[id].o !== 'hieu'),
    NT_BO,
    ntStats,
    giveQua,
    ctAny,
    ctTinhLai,
    ctTongHop,
    nhanCongTich,
    nhanBacCt,
    nhanHetCt,
    hocTp,
    tayTp,
    khieuCon,
    xungTi,
    tpStat,
    syncVq,
    vqKy,
    vqTiLe,
    vqGia,
    addLinhKhi,
    condense,
    kiepDeny,
    kiepRate,
    startKiep,
    isMeditating,
    startThien,
    stopThien,
    setBuild: (b: any) => Object.assign(build, b),
    startMode,
    /** người chơi khác trong khu (O07A) */
    dongDao,
    gapDongDao,
    nhanLo,
    /** tổ đội (O07B) */
    to: { gapNguoiTo, maTo, nguoiTo, dangCuu },
    emit,
    enterZone,
    diRun,
    secretRun,
    PHUC: { ...PHUC, ...PHUC_HIEM },
    thapRun,
    chonBia,
    bongCon,
    setRunning,
    syncHero,
    stepGame,
    heroAttack,
    releaseHeavy,
    dangCam,
    DANG_BINH,
    castNow,
    opts,
    castSlot,
    playVfx,
    setFxLite,
    get fxLite() {
      return fxLite;
    },
    net,
    get scene() {
      return scene;
    },
    skillSlots,
    gainMastery,
    firePowers,
    powerState,
    vatHaiThuc,
    dodgeRoll,
    swapWeapon,
    demHaiThuc,
    POWERS,
    SKILLS,
    learnArt,
    equipArt,
    addCoin,
    addYeuCot,
    addTinhThach,
    addHoPhu,
    cuongHoa,
    buyHoPhu,
    addNgoc,
    kham,
    thaoNgoc,
    ghepNgoc,
    ghepHetNgoc,
    tayLuyen,
    chonTayLuyen,
    activeSets,
    dropGear,
    /** gọi nội tại trang bị đúng lúc nó chạy (T46) */
    noiTai: {
      bao: onCrit,
      ha: onKillPassive,
      biDanh: onHurtPassive,
      luot: onDodgePassive,
      chieu: onCastPassive,
      hop: onUltPassive,
      satThuong: passiveDmg,
      neDung: onPerfectDodge,
      doiVuKhi: onSwapPassive,
    },
    addGear,
    makeGear,
    equipGear,
    unequipGear,
    grantStarterGear,
    setLink,
    pushNews,
    seedSeals,
    acceptQuest,
    bumpGoal,
    isDone,
    noteFeat,
    questStep,
    turnIn,
    trackLines,
    playScene,
    talkNext,
    talkTo,
    spawnFoe,
    hoaBien,
    killFoe,
    hurtHero,
    addDan,
    hoiSinh: {
      bang: hoiSinhState,
      na: nguyenAnhState,
      cuaKhu: hoiSinhCuaKhu,
      taiCho: hoiSinhTaiCho,
      veThon: hoiSinhVeThon,
      tan: tanNguyenAnh,
    },
    keys,
    getZoomLevel,
    getPreferredZoomLevel,
    getZoomOptions,
    setZoomLevel,
    stepZoomLevel,
    openBook,
    closeBook,
    bookPage,
    openBigMap,
    closeBigMap,
    isBigMapOpen,
    getMinimapState,
    getBigMapState,
    getZoneMapStats,
    getFolkLivePositions,
    quaiCpuMs,
    soVuaVe: duLieuVeText,
    toScreen: (x: number, y: number) => ({
      x: ((toPxX(x) - (cam.sx ?? 0)) * zoom) / dpr,
      y: ((toPxY(y) - (cam.sy ?? 0)) * zoom) / dpr,
    }),
    info: () => ({
      webgl: hasWebGL,
      fps: scene?.game.loop.actualFps,
      zoom,
      dpr,
      viewW,
      viewH,
      camX: cam.sx ?? 0,
      camY: cam.sy ?? 0,
      zoomLevel: getZoomLevel(),
      preferredZoom: getPreferredZoomLevel(),
      zoomOptions: getZoomOptions(),
      mapStats: getZoneMapStats(),
      groundKeys: getLoadedGroundKeys(),
      phaserGroundTextures: scene ? Object.keys(scene.textures.list).filter((k: string) => k.startsWith('g_')) : [],
      phaserTotalTextures: scene ? Object.keys(scene.textures.list).length : 0,
      // ảnh nền khu có dạng bt_thon; ảnh thân nhân vật (than/anh_ve) nạp một lần, không tính vào đây
      zoneImages: Object.keys(IMAGES).filter((k) => k.includes('_') && !k.includes('/')),
      zoneMasks: Object.keys(WATER_MASK).filter((k) => k.includes('_')),
    }),
  };
}
