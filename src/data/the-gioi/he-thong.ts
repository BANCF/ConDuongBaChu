// Ba việc của Hệ Thống, dùng chung bốn đại lục, và lúc Hệ Thống thức tỉnh (docs/09). Giọng: ngắn, lạnh, hơi châm chọc.
import type { Cau, Quest } from '../../types';

/** Nối vào cuối lời trả việc số 2 của mỗi đại lục */
export const HE_THONG_TINH: Cau[] = [
  ['he_thong', 'Ting. Hệ Thống khởi động. Đã thấy ký chủ hạ địch bằng hai bàn tay trắng.'],
  ['toi', 'Ai? Ai đang nói trong đầu ta?'],
  ['he_thong', 'Hệ Thống. Ký chủ yếu nên Hệ Thống mới phải tới. Đừng vội cảm động.'],
  ['he_thong', 'Quà tân thủ: thợ rèn sẽ cho ký chủ một món vũ khí. Chọn cho kỹ, chỉ có một lần.'],
];

export const HE_THONG_QUESTS: Quest[] = [
  {
    id: 'ht1',
    ten: 'Ký chủ quá chậm',
    loai: 'he_thong',
    sau: ['*2'],
    goals: [{ t: 'feat', feat: 'ne_don', n: 5 }],
    thuong: { exp: 70, diem: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['he_thong', 'Quan sát xong. Kết luận: ký chủ đứng yên cho quái đánh. Rất dũng cảm, rất dại.'],
        ['he_thong', 'Nhiệm vụ: lướt né xuyên qua đòn của yêu thú 5 lần. Không làm được thì đừng khoe với ai.'],
      ],
      dang: [],
      tra: [['he_thong', 'Đã né đủ 5 đòn. Tạm coi như ký chủ có chân.']],
    },
    tom: 'Lướt né xuyên qua đòn của yêu thú, đúng lúc đòn chạm người.',
    ket: 'Hệ Thống thừa nhận ký chủ biết né.',
  },
  {
    id: 'ht2',
    ten: 'Đa căn đa phúc',
    loai: 'he_thong',
    sau: ['*3', 'ht1'],
    goals: [{ t: 'feat', feat: 'phan_ung', n: 5 }],
    thuong: { exp: 70, diem: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['he_thong', 'Linh căn của ký chủ đang nằm không. Lãng phí.'],
        ['he_thong', 'Nhiệm vụ: đánh cho linh căn phát huy hết sức, 5 lần. Cách làm ghi ở trang Nhiệm vụ.'],
      ],
      dang: [],
      tra: [['he_thong', 'Đủ 5 lần. Linh căn không tệ, người dùng thì còn phải xem.']],
    },
    tom: 'Hai linh căn khác nhau chạm vào một con thì gây phản ứng. Đơn linh căn thì đánh trọn chuỗi đòn thường.',
    ket: 'Linh căn đã biết nghe lời.',
  },
  {
    id: 'ht3',
    ten: 'Không một vết xước',
    loai: 'he_thong',
    sau: ['*4', 'ht2'],
    goals: [{ t: 'feat', feat: 'chuoi_sach', n: 10 }],
    thuong: { exp: 70, diem: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['he_thong', 'Ký chủ tốn quá nhiều thuốc. Hệ Thống thấy xót.'],
        ['he_thong', 'Nhiệm vụ: hạ 10 yêu thú liền mà không mất giọt máu nào. Trúng đòn thì đếm lại từ đầu.'],
      ],
      dang: [],
      tra: [['he_thong', 'Mười con, không một vết xước. Hệ Thống xin rút lại một nửa lời chê.']],
    },
    tom: 'Hạ 10 yêu thú liền không mất sinh lực. Khiên đỡ hết thì không tính là trúng đòn.',
    ket: 'Một nửa lời chê đã được rút lại.',
  },
];
