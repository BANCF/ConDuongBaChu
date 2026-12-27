// Tu vi cần để luyện và linh lực phải tốn theo bậc g của thang phẩm cấp (T85, docs/94). Chỉ dữ liệu.
// Theo truyện: chiêu mạnh rút chừng ba phần mười linh lực toàn thân, Địa cấp phải Kim Đan Hậu kỳ mới đủ điều kiện tu luyện,
// tu vi thiếu thì vẫn thi triển được nhưng không ra hết sức và cạn khí rất nhanh.

/** Bậc g cần tới [đại cảnh giới, kỳ] nào mới luyện đúng phép. Dùng chung cho công pháp và vũ kỹ từ sách */
export const TU_VI_CAN: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, 1],
  [1, 2],
  [1, 4],
  [2, 1],
  [2, 2],
  [2, 4],
  [3, 1],
  [3, 3],
  [3, 4],
  [4, 1],
  [4, 3],
  [4, 4],
  [5, 1],
  [5, 3],
  [6, 1],
  [6, 3],
  [7, 1],
  [7, 3],
  [8, 1],
];

/**
 * Cưỡng vận: thiếu bao nhiêu kỳ thì sức nhân `suc` bấy nhiêu lần (đáy `sucDay`), mọi thứ tốn thêm `ton` mỗi kỳ (trần `tonMax`),
 * hồi linh lực chậm đi `hoi` mỗi kỳ (đáy `hoiDay`). Ô phụ tu chỉ gánh `phu` phần.
 */
export const CUONG_VAN = { suc: 0.92, sucDay: 0.22, ton: 0.12, tonMax: 2, hoi: 0.04, hoiDay: 0.5, phu: 0.4 } as const;

/** Vũ khí, pháp bảo vượt cảnh giới: mỗi cấp vượt thì mọi thứ tốn thêm chừng này */
export const TON_DO_VUOT = 0.12;

/** Cưỡng vận mà linh lực tụt dưới `nguong` thì công pháp phản phệ: mất `mau` sinh lực đầy, nghỉ `nghi` giây mới phản phệ lại */
export const PHAN_PHE = { nguong: 0.08, mau: 0.08, nghi: 10 } as const;

/** Thần thông mỗi lần tự vận tốn mấy phần khí hải của người đủ tu vi, theo cấp Hoàng, Huyền, Địa, Thiên, Linh */
export const TON_THAN_THONG = [0.015, 0.03, 0.045, 0.06, 0.08] as const;
/** Nội tại trang bị từ Địa cấp mỗi lần chạy tốn mấy phần khí hải, theo cấp */
export const TON_NOI_TAI = [0, 0, 0.012, 0.018, 0.025] as const;
/** Thần thông chạy dày dưới chừng này giây thì chỉ tốn theo tỉ lệ, đáy `day` */
export const TON_THUA = { giay: 5, day: 0.2 } as const;
/** Khí hải còn dưới phần này thì thần thông, nội tại ngừng tự vận, nhường linh lực cho chiêu */
export const KHI_DU = 0.25;

/** Ngoài thế giới ra chiêu thưa đi một nửa nên mỗi chiêu nặng tay hơn chừng này */
export const SUC_CHIEU = 2.3;

/** Hộ thể: linh lực vận ra chiêu tụ quanh thân thành lá chắn, bằng `phan` lần phần khí hải gốc của chiêu, tính trên sinh lực đầy, giữ `giay` giây */
export const HO_THE = { phan: 0.3, giay: 2.5 } as const;

/** Hai chiêu cách nhau ít nhất chừng này giây; bấm sớm trong `nho` giây cuối thì chiêu tự ra khi tới lượt */
export const NHIP_CHIEU = { nghi: 0.55, nho: 0.35 } as const;

/** Phần khí hải nạp lại ngoài thế giới: mỗi nhát đánh trúng, đòn kết trúng, hạ một con */
export const NAP_KHI = { trung: 0.005, ket: 0.04, ha: 0.05 } as const;
/** Sân tập, đánh đợt giữ nhịp cũ để so vũ khí */
export const NAP_SAN = { trung: 0.012, ket: 0.06, ha: 0.06 } as const;
