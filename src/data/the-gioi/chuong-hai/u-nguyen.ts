// Chương hai ở U Nguyên (T35, docs/42): Dạ Lan Thành, Linh Cô Cốc, Vong Nguyệt Cổ Tự. Bốn việc chính. Chỉ dữ liệu.
import type { Quest, QuestPlaces } from '../../../types';

export const U_NGUYEN_QUESTS_2: Quest[] = [
  {
    id: 'un7',
    ten: 'Thành không ngủ',
    loai: 'chinh',
    vung: 'truc',
    giao: 'macba',
    tra: 'dalan',
    sau: ['un6'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 2, stage: 1 },
      {
        t: 'talk',
        npc: 'dalan',
        thoai: [
          ['dalan', 'Khoan nói. Để ta đếm nốt. Chín trăm chín mươi bảy... đêm nay thiếu ba ngọn.'],
          ['toi', 'Thành chủ đếm đèn mỗi đêm sao?'],
          ['dalan', 'Bà Mặc dạy ta như vậy, hồi ta còn ở trại. {Goi} là người bà nhắc trong thư, vào đi.'],
        ],
      },
    ],
    thuong: { exp: 320, coin: 220 },
    thoai: {
      giao: [
        ['macba', '{Goi} biết Dạ Lan Thành không? Thành chủ ở đó hồi nhỏ ngủ ngay dưới chân tháp đèn này.'],
        ['macba', 'Nó gửi thư, hỏi ta cách giữ đèn khỏi tắt. Hai mươi năm nay nó chưa hỏi ta câu nào.'],
        ['toi', 'Vậy là có chuyện.'],
        ['macba', 'Lên Trúc Cơ rồi theo đường phía nam trại mà tới. Nói với nó là ta còn khỏe, đừng lo.'],
      ],
      dang: [['macba', 'Đường xuống thành nằm phía nam trại. Đủ sức thì hẵng đi, đường ấy qua rừng sâu.']],
      tra: [
        ['dalan', 'Bà nói bà còn khỏe? Vậy là bà lại thức canh một mình rồi.'],
        [
          'dalan',
          'Thành này có đủ lò rèn, sách, hàng quán. {Goi} cần gì thì lấy, tính vào phủ ta một nửa. Đùa thôi, vẫn phải trả tiền.',
        ],
      ],
    },
    tom: 'Thành chủ Dạ Lan Thành viết thư hỏi Mặc lão bà cách giữ đèn khỏi tắt.',
    ket: 'Dạ Lan từng là đứa trẻ ở Đăng Hỏa Trại. Đêm nào thành cũng thiếu mất vài ngọn đèn.',
  },
  {
    id: 'un8',
    ten: 'Ba ngọn đèn thiếu',
    loai: 'chinh',
    vung: 'truc',
    giao: 'dalan',
    sau: ['un7'],
    goals: [
      { t: 'kill', la: 'co_hat', n: 12 },
      {
        t: 'reach',
        spot: 'dan_nam',
        chu: 'Tới tế đàn góc đông bắc Linh Cô Cốc',
        canh: [
          [
            'ke',
            'Ba ngọn đèn của thành đặt quanh tế đàn, dầu đã cháy cạn. Giữa đàn có một vòng vẽ bằng máu, nấm không dám mọc gần.',
          ],
          ['toi', 'Trộm đèn chỉ để soi cho rõ mà vẽ. Kẻ này không quen bóng tối.'],
          ['ke', 'Vòng máu khuyết một góc, chỉ về phía chùa hoang.'],
        ],
      },
    ],
    thuong: { exp: 420, coin: 240, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['dalan', 'Đèn không tắt. Đèn bị lấy. Mỗi đêm ba ngọn, luôn ở phía đông thành.'],
        [
          'dalan',
          'Ngoài đó là Linh Cô Cốc, nấm to bằng nhà. Bọ cạp phát sáng bò đầy, lính ta không phân nổi đâu là đèn đâu là đuôi.',
        ],
        ['toi', 'Ta đi tìm đèn cho thành chủ.'],
        ['dalan', 'Tìm người lấy đèn thì hơn. Trong cốc có một tế đàn cũ, thử tới đó trước xem.'],
      ],
      dang: [['dalan', 'Đừng hít sâu khi đứng gần mấy vũng tím. Tế đàn ở góc đông bắc cốc.']],
      tra: [
        ['toi', 'Ba ngọn đèn ở tế đàn, dầu cạn rồi. Có người vẽ trận máu, hướng về Vong Nguyệt Cổ Tự.'],
        ['dalan', 'Cổ Tự? Nơi đó trăm năm rồi không có sư.'],
        ['dalan', 'Nhưng dân đốn củi nói sân chùa lúc nào cũng sạch lá. Ta tưởng họ say.'],
      ],
    },
    tom: 'Mỗi đêm Dạ Lan Thành mất ba ngọn đèn ở phía đông, nơi có thung lũng nấm.',
    ket: 'Đèn bị lấy đi để soi mà vẽ trận máu. Góc khuyết của trận chỉ về chùa hoang.',
  },
  {
    id: 'un9',
    ten: 'Dầu từ rêu',
    loai: 'chinh',
    vung: 'truc',
    giao: 'dangda',
    sau: ['un8'],
    goals: [{ t: 'drop', la: 'lam_tru', item: 'reu_sang', n: 8 }],
    thuong: { exp: 560, coin: 260, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['dangda', 'Thành chủ đếm đèn, còn ta đếm người đốt đèn. Tháng này nghỉ mất ba người, vì sợ.'],
        ['dangda', '{Goi} tới Cổ Tự ban đêm mà cầm đèn thường thì tắt ngay từ cổng. Phải là dầu ép từ rêu.'],
        ['toi', 'Rêu gì?'],
        ['dangda', 'Rêu trên lưng Dã Trư trong cốc. Tám mảng. Loại đó cháy cả khi có quỷ thổi.'],
      ],
      dang: [['dangda', 'Dã Trư lưng xanh ở Linh Cô Cốc. Nằm im thì giống tảng đá, tảng nào có tai là nó.']],
      tra: [
        ['dangda', 'Tám mảng, còn tươi. Để ta ép ngay tại đây, {goi} giữ cái phễu.'],
        ['dangda', 'Xong. Đèn này soi thấy cả thứ không muốn bị thấy. Nếu trong chùa có ai mời trà, {goi} cứ nhận, đừng uống.'],
      ],
    },
    tom: 'Muốn vào Vong Nguyệt Cổ Tự phải có đèn không tắt, ép dầu từ rêu lưng Dã Trư.',
    ket: 'Đăng Dạ ép được một ngọn đèn cháy cả khi có quỷ thổi.',
  },
  {
    id: 'un10',
    ten: 'Trụ trì chờ trăng',
    loai: 'chinh',
    vung: 'truc',
    giao: 'dalan',
    sau: ['un9'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'quy_vuong',
        n: 1,
        canh: [
          ['ke', 'Quỷ vương ngồi phịch xuống bậc đá, thở như người vừa quét xong một sân lá rất lớn.'],
          ['ke', 'Dưới chỗ nó ngồi là vòng máu, bị chổi quét mờ hết một góc. Mỗi đêm kẻ lạ vẽ lại, mỗi đêm nó quét đi.'],
          ['toi', 'Ngươi giữ chùa giùm ai?'],
          ['ke', 'Nó chỉ vào bát trà còn đầy, rồi chỉ lên trăng.'],
        ],
      },
      {
        t: 'talk',
        npc: 'aotim',
        thoai: [
          ['aotim', 'Một con quỷ quét chùa trăm năm. Người đời làm được mấy ai.'],
          ['toi', 'Các hạ hứa trả lời ta khi ta lên Trúc Cơ.'],
          ['aotim', 'Trận này là một phần tư của một cái cửa. Bốn đại lục, bốn trận. Đủ bốn thì có thứ từ ngoài kia bước vào.'],
          ['aotim', 'Cả bốn cùng hướng về Hiểm Địa Tứ Lục ở giữa bốn đại lục. Bao giờ có đường vào, {goi} sẽ gặp ta.'],
        ],
      },
    ],
    thuong: { exp: 760, coin: 400, lenh: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['dalan', 'Đăng Dạ đưa đèn cho {goi} rồi à? Cả đời ông ấy mới ép cái thứ hai.'],
        ['dalan', 'Trong chính điện có một con quỷ vương tự xưng trụ trì. Ta sai người tới ba lần, lần nào cũng bị mời ra cổng.'],
        ['toi', 'Mời ra, chứ không giết?'],
        ['dalan', 'Phải, lạ ở chỗ đó. Nhưng trận máu nằm dưới chân nó. {Goi} phải bắt nó đứng dậy.'],
      ],
      dang: [['dalan', 'Vong Nguyệt Cổ Tự ở sau Linh Cô Cốc, sương dày. Theo hàng đèn đá mà vào chính điện.']],
      tra: [
        ['toi', 'Trận vỡ rồi. Quỷ vương không gây họa, đêm nào nó cũng quét trận đi.'],
        ['dalan', 'Vậy là hai người giữ hai thứ, mà không ai biết ai.'],
        ['dalan', 'Ta sẽ treo một ngọn đèn ở cổng chùa. Từ nay thành này đếm tới một nghìn lẻ một.'],
      ],
    },
    tom: 'Vào chính điện Vong Nguyệt Cổ Tự, phá trận máu dưới chân quỷ vương.',
    ket: 'Trận máu ở U Nguyên đã vỡ. Dạ Lan Thành thêm một ngọn đèn cho người quét chùa.',
  },
];

export const U_NGUYEN_PLACES_2: QuestPlaces = {
  un_co: { spots: [{ id: 'dan_nam', x: 1180, y: 176, r: 44 }] },
  un_tu: { npcs: [{ id: 'aotim', x: 710, y: 560, need: { luc: ['un10', 1, 1] } }] },
};
