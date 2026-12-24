// Chương hai ở Băng Thiên (T35, docs/42): Hàn Nguyệt Thành, Vạn Tùng Tuyết Lĩnh, Huyền Băng Hồ. Bốn việc chính. Chỉ dữ liệu.
// {goi} là cách người nói gọi người chơi, {ten} là đạo hiệu. Mỗi câu tối đa 140 ký tự.
import type { Quest, QuestPlaces } from '../../../types';

export const BANG_THIEN_QUESTS_2: Quest[] = [
  {
    id: 'bt7',
    ten: 'Thư từ Hàn Nguyệt Thành',
    loai: 'chinh',
    vung: 'tuyet',
    giao: 'hanbatung',
    tra: 'hannguyet',
    sau: ['bt6'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 2, stage: 1 },
      {
        t: 'talk',
        npc: 'hannguyet',
        thoai: [
          ['hannguyet', 'Trưởng thôn Hàn viết chữ xấu lắm, nhưng ta đọc ba lần. {Goi} là người rút Huyết tinh khỏi Bạch Hổ?'],
          ['toi', 'Phải. Có người áo tím nói kẻ gắn nó không thuộc về Việt Long Tinh.'],
          [
            'hannguyet',
            'Vậy là ta không điên. Ba tháng nay lính tuần của ta thấy người lạ trên lĩnh, máu nhỏ xuống tuyết mà không đông.',
          ],
        ],
      },
    ],
    thuong: { exp: 320, coin: 220 },
    thoai: {
      giao: [
        ['hanbatung', 'Có thư từ Hàn Nguyệt Thành. Thành chủ hỏi ai đã lên nhai cứu Bạch Hổ.'],
        ['toi', 'Ông định trả lời sao?'],
        ['hanbatung', 'Ta viết: là người nhà ta. Rồi thôi, vì mực đông mất.'],
        [
          'hanbatung',
          'Đường lên thành ở góc đông bắc thôn. Nhưng {goi} nên đột phá Trúc Cơ đã, trên ấy gió nặng hơn dưới này nhiều.',
        ],
      ],
      dang: [['hanbatung', 'Lên Trúc Cơ, rồi theo cổng góc đông bắc mà đi. Áo ấm ta để sẵn trên ghế.']],
      tra: [
        ['hannguyet', 'Từ nay cửa phủ này mở cho {goi}. Trong thành có lò rèn, có Tàng Kinh Các, cần gì cứ nói tên ta.'],
        ['hannguyet', 'Nghỉ một đêm đi. Mai ta có việc, mà là việc không giao cho lính được.'],
      ],
    },
    tom: 'Thành chủ Hàn Nguyệt Thành muốn gặp người đã cứu Bạch Hổ. Phải lên Trúc Cơ mới đi được đường ấy.',
    ket: 'Hàn Nguyệt Dao kể có người lạ trên lĩnh, máu nhỏ xuống tuyết mà không đông.',
  },
  {
    id: 'bt8',
    ten: 'Máu không đông',
    loai: 'chinh',
    vung: 'tuyet',
    giao: 'hannguyet',
    sau: ['bt7'],
    goals: [
      { t: 'kill', la: 'bang_tru', n: 12 },
      {
        t: 'reach',
        spot: 'mieu_linh',
        chu: 'Tới ngôi miếu trên Vạn Tùng Tuyết Lĩnh',
        canh: [
          ['ke', 'Tượng trong miếu bị xoay mặt vào tường. Dưới bệ có một vòng tròn vẽ bằng thứ đỏ sẫm, còn ướt giữa trời tuyết.'],
          ['toi', 'Không phải máu thú. Nét vẽ này có người dạy.'],
          ['ke', 'Vòng tròn khuyết đúng một góc. Góc ấy chỉ về phía đông, nơi mặt hồ đóng băng quanh năm.'],
        ],
      },
    ],
    thuong: { exp: 420, coin: 240, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        [
          'hannguyet',
          'Vạn Tùng Tuyết Lĩnh ngay ngoài cổng đông. Dã trư ở đó trước giờ sợ người, giờ thì chúng xông vào cả đoàn xe.',
        ],
        ['hannguyet', 'Thú không tự nhiên đổi tính. {Goi} dẹp bớt cho đường thông, rồi lên miếu cũ xem giúp ta.'],
        ['toi', 'Trong miếu có gì?'],
        ['hannguyet', 'Trước đây chỉ có một pho tượng và một ông từ già. Ba hôm rồi ông ấy không đốt đèn.'],
      ],
      dang: [['hannguyet', 'Miếu nằm góc tây bắc của lĩnh, đi vòng qua kẽ vách đá. Nhớ nhìn xuống tuyết, đừng chỉ nhìn thú.']],
      tra: [
        ['toi', 'Có người vẽ trận trong miếu bằng máu. Góc khuyết của trận chỉ về Huyền Băng Hồ.'],
        ['hannguyet', 'Ông từ thì sao?'],
        ['toi', 'Không thấy. Chỉ còn đôi giày, xếp rất ngay.'],
        ['hannguyet', 'Ông ấy đi đâu cũng xếp giày trước cửa. Ta sẽ cho người giữ đôi giày đó lại.'],
      ],
    },
    tom: 'Dã trư trên lĩnh hóa dữ, ông từ giữ miếu ba hôm không đốt đèn.',
    ket: 'Trong miếu có trận pháp vẽ bằng máu, góc khuyết chỉ về Huyền Băng Hồ.',
  },
  {
    id: 'bt9',
    ten: 'Sổ tên lính giữ hồ',
    loai: 'chinh',
    vung: 'tuyet',
    giao: 'lacbattuyet',
    sau: ['bt8'],
    goals: [{ t: 'drop', la: 'bang_thi', item: 'the_ten', n: 8 }],
    thuong: { exp: 560, coin: 260, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['lacbattuyet', 'Khách quan nghe chuyện Huyền Băng Hồ chưa? Ba trăm lính chết đứng giữa hồ, tới giờ còn chưa chịu nằm.'],
        ['toi', 'Ta đang định tới đó.'],
        [
          'lacbattuyet',
          'Vậy bữa này ta mời! Mỗi người lính đeo một thẻ tên. Tìm lại được thẻ thì họ mới biết mình là ai mà nghỉ.',
        ],
        ['lacbattuyet', 'Tám thẻ thôi. Ta kể chuyện họ hai mươi năm, mà chưa gọi đúng tên được người nào.'],
      ],
      dang: [
        ['lacbattuyet', 'Cương thi trên hồ, giáp phủ băng. Thẻ tên thường đeo ở thắt lưng. Đánh xong {goi} nhớ cúi đầu một cái.'],
      ],
      tra: [
        ['lacbattuyet', 'Để ta đọc. Hàn Đại, Hàn Nhị, Tô Lục... khoan, thẻ này mới khắc, là tên ông từ giữ miếu!'],
        ['toi', 'Vậy ông ấy ở dưới hồ.'],
        ['lacbattuyet', 'Có kẻ dùng họ canh thứ gì đó giữa hồ. Chuyện này ta không kể nữa. {Goi} đi báo thành chủ đi.'],
      ],
    },
    tom: 'Người kể chuyện muốn gọi đúng tên những người lính đã chết trên Huyền Băng Hồ.',
    ket: 'Trong tám thẻ có một thẻ mới khắc, mang tên ông từ giữ miếu.',
  },
  {
    id: 'bt10',
    ten: 'Bệ đá giữa hồ',
    loai: 'chinh',
    vung: 'tuyet',
    giao: 'hannguyet',
    sau: ['bt9'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'ho_vuong',
        n: 1,
        canh: [
          ['ke', 'Hồ ly trắng lùi lại, không đánh nữa. Sau lưng nó, bệ đá nứt đôi, vòng máu trên mặt băng nhạt dần rồi tan.'],
          ['ke', 'Nó tha tới một chiếc áo cũ của ông từ, đặt xuống trước mặt {ten}, rồi ngồi canh như trước.'],
          ['toi', 'Vậy ra ngươi giữ trận này lại, không cho nó khép kín.'],
        ],
      },
      {
        t: 'talk',
        npc: 'aotim',
        thoai: [
          ['aotim', 'Trúc Cơ rồi. Nhanh hơn ta tính ba tháng.'],
          ['toi', 'Trận này là gì?'],
          ['aotim', 'Một phần tư của một cái cửa. Bốn đại lục, bốn trận. Đủ cả bốn thì có thứ từ bên ngoài bước vào.'],
          ['aotim', '{Goi} phá được một. Bốn trận cùng hướng về Hiểm Địa Tứ Lục, vùng hoang ở giữa bốn đại lục. Ta sẽ chờ ở đó.'],
        ],
      },
    ],
    thuong: { exp: 760, coin: 400, lenh: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['hannguyet', 'Lạc Bất Tuyết mà không dám kể tiếp thì chuyện lớn thật rồi.'],
        [
          'hannguyet',
          'Giữa hồ có một bệ đá, xưa là chỗ tổ tiên ta ngồi thiền. Giờ một con hồ ly chiếm lấy, ai tới gần cũng bị đuổi.',
        ],
        ['toi', 'Có khi nó đang giữ thứ gì.'],
        ['hannguyet', 'Giữ hay cướp thì {goi} cứ tới mà hỏi nó. Mặt băng trơn, lướt một bước nó trôi thành hai.'],
      ],
      dang: [['hannguyet', 'Hồ ở sau Vạn Tùng Tuyết Lĩnh. Tránh mấy lỗ băng, nước dưới đó không có đáy.']],
      tra: [
        ['toi', 'Trận đã vỡ. Hồ ly không hại ai, nó ngồi trên góc khuyết để trận không khép được.'],
        ['hannguyet', 'Vậy mà ta treo thưởng bắt nó suốt một mùa đông.'],
        ['hannguyet', 'Từ mai ta cho người mang cá ra hồ. Còn {goi}, cả Hàn Nguyệt Thành nợ {goi} một lần.'],
      ],
    },
    tom: 'Tới bệ đá giữa Huyền Băng Hồ, xem hồ ly trắng đang giữ thứ gì.',
    ket: 'Trận máu ở Băng Thiên đã vỡ. Khách áo tím nói đó là một phần tư của một cái cửa.',
  },
];

export const BANG_THIEN_PLACES_2: QuestPlaces = {
  bt_linh: { spots: [{ id: 'mieu_linh', x: 236, y: 226, r: 46 }] },
  bt_ho: { npcs: [{ id: 'aotim', x: 700, y: 596, need: { luc: ['bt10', 1, 1] } }] },
};
