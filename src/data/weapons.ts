// Vũ khí, tên đòn kết và trọng kích theo linh căn, mô tả khí ấn, và hai số cân sức giữa các vũ khí (T45).
import type { HeldId } from '../types';

export const WEAPONS = {
  kiem: {
    n: 'Thái Hư Lưu Quang Kiếm',
    t: 'Kiếm',
    d: '4 nhịp: chém, chém ngược, đâm, xoay vòng phóng kiếm khí',
  },
  dao: {
    n: 'Đoạn Nhạc Huyền Sát Đao',
    t: 'Đao',
    d: '3 nhịp nặng: bổ chéo, quét rộng, nhảy bổ nứt đất',
  },
  thuong: {
    n: 'Phá Quân Kinh Hồng Thương',
    t: 'Thương',
    d: '4 nhịp: đâm, đâm đôi, quét ngang, bước tới đâm xuyên. Trúng đầu mũi mạnh hơn',
  },
  quyen: {
    n: 'Huyền Nhạc Trấn Ma Thủ',
    t: 'Quyền',
    d: '5 nhịp: đấm, đấm, móc, húc gối, phát kình được khiên. Trúng liên tục đánh nhanh dần',
  },
  cung: {
    n: 'Trục Nguyệt Xuyên Tiêu Cung',
    t: 'Cung',
    d: '3 nhịp: hai mũi đơn, ba mũi tỏa. Bắn từ xa mạnh hơn',
  },
  truong: {
    n: 'Cửu Khúc Linh Khu Trượng',
    t: 'Trượng',
    d: '3 nhịp: linh cầu, song cầu, dộng trượng nổ vùng. Địch áp sát thì quét trượng',
  },
};

/** Hộ thể (T45, docs/50): mỗi đòn phải chịu nhân với số này, theo món đang cầm. Kiếm, đao, thương đứng sát trùm mà không có gì đỡ
 * nên chịu nhẹ hơn; quyền có khiên phát kình, cung và trượng đứng xa nên đòn nào trúng thì đau hơn. Tính chung sáu món
 * thì độ khó cả game không đổi. Đổi số ở đây phải chạy lại can-bang/sau-vu-khi. */
export const HO_THE: Record<HeldId, number> = {
  tay: 1,
  kiem: 0.68,
  dao: 0.77,
  thuong: 0.7,
  quyen: 1.36,
  cung: 1.12,
  truong: 1.12,
};

/** Nhịp phát kình của quyền trúng đích thì được khiên bằng chừng này của sinh lực đầy (T45, trước là 2,5%) */
export const KHIEN_KINH = { phan: 0.014 };

/** Tinh ấn của cung: quái có dấu nhận thêm chừng này, mỗi dấu chồng lên cùng con đó thêm một chút (T45, trước là 6% mỗi dấu, nhân dồn tới 42%) */
export const TINH_AN = { dau: 0.06, chong: 0.01 };

export const WEAPON_TITLE = {
  kiem: 'Kiếm Ảnh',
  dao: 'Đoạn Nhạc',
  thuong: 'Phá Trận',
  quyen: 'Kình Khí',
  cung: 'Truy Tinh',
  truong: 'Linh Trận',
};

export const FINISHER_TEXT = {
  kim: {
    kiem: 'Kiếm khí tách thành quạt phi kiếm, phá giáp.',
    dao: 'Nhát bổ bắn lưỡi vàng tỏa ra trước mặt.',
    thuong: 'Ba mũi thương quang phóng tiếp, xuyên cả hàng.',
    quyen: 'Kình vỡ thành mảnh vàng, nổ giáp tại chỗ.',
    cung: 'Tên trúng tách mảnh, bắn sang quái sau.',
    truong: 'Vòng kim châm bung ra bốn phía.',
  },
  moc: {
    kiem: 'Gai mọc theo vòng kiếm, trói chân.',
    dao: 'Bụi gai trồi lên trước mặt, làm chậm quái đi qua.',
    thuong: 'Dây leo quấn theo mũi thương, giật quái về gần.',
    quyen: 'Mỗi kình rút sinh lực về mình.',
    cung: 'Tên nảy mầm, trói quái quanh chỗ trúng.',
    truong: 'Vùng cây trói quái và hồi sinh lực khi đứng trong.',
  },
  thuy: {
    kiem: 'Lưỡi kiếm thành một con sóng lớn đẩy quái lùi.',
    dao: 'Ba con sóng tỏa ra, dồn quái ra xa.',
    thuong: 'Cuối đường đâm mở xoáy nước hút quái vào.',
    quyen: 'Kình nước đẩy bật rất xa.',
    cung: 'Tên trúng bắn ra sóng nhỏ, đẩy cụm quái.',
    truong: 'Xoáy nước tại chỗ nổ, gom quái vào giữa.',
  },
  hoa: {
    kiem: 'Vòng lửa cháy lại trên đất, nổ hết ấn Hỏa.',
    dao: 'Đất trước mặt bốc cháy, ấn Hỏa nổ dây chuyền.',
    thuong: 'Đường đâm để lại rãnh lửa.',
    quyen: 'Cột lửa bùng ngay chỗ đấm.',
    cung: 'Mỗi mũi cắm xuống thành đám cháy.',
    truong: 'Vòng lửa vây quanh quái.',
  },
  tho: {
    kiem: 'Đá trồi theo vòng kiếm, tạo khiên cho mình.',
    dao: 'Ba đường nứt đất chạy tới, làm choáng.',
    thuong: 'Cột đá trồi dọc đường đâm.',
    quyen: 'Một tảng đá đội quái lên, choáng.',
    cung: 'Tên nặng, trúng là trồi đá.',
    truong: 'Vòng đá vây lại, chấn choáng.',
  },
  bang: {
    kiem: 'Băng mọc theo vòng kiếm. Đủ 3 ấn thì đóng băng.',
    dao: 'Băng trồi trước mặt, bổ vào quái đang đóng băng thì vỡ nổ.',
    thuong: 'Hàng băng nhọn chạy dọc đường đâm.',
    quyen: 'Đóng băng rồi đấm vỡ.',
    cung: 'Tên vỡ thành chùm băng chỗ trúng.',
    truong: 'Vòng băng khóa quái bên trong.',
  },
  phong: {
    kiem: 'Ba lưỡi gió bay nhanh, xuyên quái.',
    dao: 'Lốc xoáy trước mặt hút quái lại.',
    thuong: 'Lốc chạy theo hướng đâm, kéo quái đi cùng.',
    quyen: 'Gió giật, mình chạy nhanh hơn và lướt lại được ngay.',
    cung: 'Tên trúng nổi lốc nhỏ.',
    truong: 'Lốc tự tìm quái.',
  },
  loi: {
    kiem: 'Sét nảy từ quái này sang quái khác.',
    dao: 'Sét giáng lên từng con trúng đòn.',
    thuong: 'Tia sét phóng dọc đường đâm, xa gấp đôi.',
    quyen: 'Kình điện làm tê, sét nảy sang bên.',
    cung: 'Mũi tên gọi sét, các chỗ trúng nối tia với nhau.',
    truong: 'Sét rơi quanh vòng trận.',
  },
};

export const HEAVY_TEXT = {
  kiem: ['Kiếm khí', 'Tụ rồi phóng một vầng kiếm khí lớn xuyên hàng quái.'],
  dao: ['Xoay đao', 'Xoay người chém quanh trong khi đi. Tụ lâu thì xoay lâu.'],
  thuong: ['Hồi mã phi thương', 'Tụ ngắn: xoay thương một vòng. Tụ đầy: phóng thương đi rồi bay về.'],
  quyen: ['Xung quyền', 'Lao tới đấm, không bị thương khi lao.'],
  cung: ['Xuyên vân tiễn', 'Kéo căng, bắn một mũi xuyên hết hàng quái.'],
  truong: ['Ấn trận', 'Vẽ trận dưới chân mục tiêu rồi cho nổ.'],
};

export const SEAL_INFO = {
  kiem: {
    n: 'Phi kiếm',
    ic: 'fly',
    d: 'Kiếm bay quanh thân, tự đâm quái gần. Kiếm càng nhiều, chiêu sau càng nhiều lưỡi.',
  },
  dao: {
    n: 'Vết nứt',
    ic: 'daoh',
    d: 'Khe nứt nằm lại trên đất, làm chậm quái. Các chiêu sau phun trào từ chính những khe này.',
  },
  thuong: {
    n: 'Thương cắm',
    ic: 'spr',
    d: 'Thương cắm lại trên sân làm mốc để nối trận, lướt tới, xích quái.',
  },
  quyen: {
    n: 'Quyền cương',
    ic: 'i/bracer',
    d: 'Cương khí tích trên người, mỗi tầng thêm 3% sát thương và làm chiêu sau to hơn.',
  },
  cung: {
    n: 'Tinh ấn',
    ic: 'i/compass',
    d: 'Quái dính dấu sao nhận thêm 6% sát thương, mỗi dấu chồng lên thêm 1%. Quái chết thì ấn nhảy sang con khác.',
  },
  truong: {
    n: 'Trận nhãn',
    ic: 'i/pearl',
    d: 'Mắt trận đặt trên đất, nối nhau thành trận. Chiêu sau phát ra từ từng mắt trận.',
  },
};
