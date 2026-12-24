// Chương ba ở Hiểm Địa Tứ Lục (T35 bước 3, docs/42): vá cái khe còn lại sau bốn trận máu. Sáu việc chính, ba việc phụ. Chỉ dữ liệu.
// Phá trận ở một trong bốn đại lục là nhận được. {goi} là cách người nói gọi người chơi, {ten} là đạo hiệu. Mỗi câu tối đa 140 ký tự.
import type { Quest, QuestPlaces } from '../../../types';

export const HIEM_DIA_QUESTS: Quest[] = [
  {
    id: 'tl1',
    ten: 'Cửa chưa mở, khe đã hở',
    loai: 'chinh',
    vung: 'giua',
    giao: 'aotim',
    sauMot: ['bt10', 'un10', 'hs10', 'hc10'],
    lanLuot: true,
    goals: [
      {
        t: 'reach',
        spot: 'mang_troi',
        chu: 'Tìm chỗ tơ giăng lên trời trong Vạn Ti Khô Lâm',
        canh: [
          ['ke', 'Tơ nhện giăng từ ngọn cây khô lên cao mãi, căng vào khoảng không. Trên đó không có cành nào cả.'],
          ['ke', 'Chỗ sợi tơ bám vào, trời hở ra một vệt tím mảnh như sợi tóc. Gió lùa qua nghe như có ai thở.'],
          ['toi', 'Đến cả nhện cũng thấy nó trước mình.'],
        ],
      },
      {
        t: 'talk',
        npc: 'khongvotu',
        thoai: [
          ['khongvotu', 'Vệt tím trên trời à? Đợi ta lục. Kệ thứ hai, hàng thứ ba, cuốn bị mọt cắn mất góc.'],
          [
            'khongvotu',
            'Đây. "Trời rách thì vá như vá áo. Cần chỉ không đứt, kim không cong, tay không run." Trang sau mọt ăn rồi.',
          ],
          ['toi', 'Trang sau viết gì?'],
          ['khongvotu', 'Chắc là viết: dễ lắm. Sách nào tới đoạn quan trọng cũng viết vậy.'],
        ],
      },
    ],
    thuong: { exp: 760, coin: 420 },
    thoai: {
      giao: [
        ['aotim', 'Tới rồi. Ta đoán {goi} lên Kim Đan thì sẽ tới, chỉ không đoán được giờ.'],
        ['aotim', 'Bốn trận máu đều vỡ cả. {Goi} phá phần của mình, mấy phần kia cũng có người không chịu ngồi yên.'],
        ['toi', 'Vậy là xong rồi chứ?'],
        ['aotim', 'Cửa chưa kịp mở, nhưng bản lề đã cong, nên còn một cái khe. {Goi} vào rừng phía tây bắc, nhìn lên là thấy.'],
      ],
      dang: [['aotim', 'Vào rừng khô phía tây bắc, tìm chỗ tơ giăng lên trời. Rồi về hỏi ông Khổng giữ sách.']],
      tra: [
        ['toi', 'Trong sách nói vá được. Cần chỉ, cần kim, cần tay không run.'],
        ['aotim', 'Chỉ thì trong rừng đã có kẻ giăng sẵn. Kim thì trên đường cũ có người đang giữ.'],
        ['toi', 'Còn tay không run?'],
        ['aotim', 'Ta đang nói chuyện với nó đây. Nếu nó run thì đợi xong việc hẵng nói cho ta biết.'],
      ],
    },
    tom: 'Khách áo tím chờ ở Đoạn Lộ Dịch Trạm. Bốn trận máu đã vỡ, nhưng trời giữa bốn đại lục còn hở một khe.',
    ket: 'Khe trời có thật, và sách cũ nói vá được: cần chỉ không đứt, kim không cong, tay không run.',
  },
  {
    id: 'tl2',
    ten: 'Chỉ không đứt',
    loai: 'chinh',
    vung: 'giua',
    giao: 'lothietnuong',
    sau: ['tl1'],
    goals: [
      { t: 'drop', la: 'to_thu', item: 'cuon_to', n: 10 },
      {
        t: 'kill',
        la: 'thu_mau',
        n: 1,
        canh: [
          ['ke', 'Nhện mẹ rút lên vòm cây, kéo theo nửa tấm mạng. Dưới gốc còn một bọc tơ to bằng người ngồi.'],
          ['ke', 'Rạch ra, bên trong là một túi thư khô ráo, không thiếu lá nào. Nhện không biết đọc, nhưng biết gói kỹ.'],
          ['toi', 'Ở trạm có người đang bị mắng vì cái túi này đây.'],
        ],
      },
    ],
    thuong: { exp: 900, coin: 460, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['lothietnuong', 'Vá trời hả? Áo của ta rách ba lỗ còn chưa ai vá. Mà thôi, nói nghe thử.'],
        ['toi', 'Trước hết cần chỉ không đứt.'],
        ['lothietnuong', 'Tơ nhện rừng khô. Ta buộc đe bằng thứ đó, ba năm chưa phải thay. Mười cuộn thì bện được một sợi.'],
        ['lothietnuong', 'Nhưng sợi cái phải là tơ của nhện mẹ. Nó nằm ở khoảng đất lát đá giữa rừng, cây to nhất ấy.'],
      ],
      dang: [
        ['lothietnuong', 'Mười cuộn tơ nhện con, rồi tới nhện mẹ. Thấy mạng dưới đất thì đi vòng, giẫm vào là cả bầy biết.'],
      ],
      tra: [
        ['lothietnuong', 'Để ta kéo thử. Ừ. Hai con lừa kéo hai đầu cũng chưa chắc đứt.'],
        ['toi', 'Trong ổ còn túi thư của trạm.'],
        ['lothietnuong', 'Tiết Cửu! Ra ôm thư về! Ta nói nó nằm trong rừng mà ngươi cứ bảo để quên ở quán!'],
        ['lothietnuong', 'Có chỉ rồi. Còn kim thì ta chịu. Sắt nào đưa lại gần khe cũng cong như cọng rau.'],
      ],
    },
    tom: 'Lỗ Thiết Nương cần tơ nhện rừng khô để bện chỉ, sợi cái phải lấy từ nhện mẹ.',
    ket: 'Đã có chỉ. Trong ổ nhện còn cả túi thư thất lạc của trạm, khô ráo, đủ từng lá.',
  },
  {
    id: 'tl3',
    ten: 'Người gác đường chưa hết ca',
    loai: 'chinh',
    vung: 'giua',
    giao: 'khongvotu',
    tra: 'lothietnuong',
    sau: ['tl2'],
    lanLuot: true,
    goals: [
      { t: 'kill', la: 'lo_binh', n: 12 },
      {
        t: 'kill',
        la: 'cot_soai',
        n: 1,
        canh: [
          ['ke', 'Cốt soái chống đao xuống đường, không ngã. Hai hốc mắt nhìn {ten}, rồi nhìn con đường vắng sau lưng.'],
          ['ke', 'Giọng khô như sỏi lăn, hỏi: đoàn cuối cùng đã qua chưa.'],
          ['toi', 'Qua rồi. Qua từ lâu lắm rồi, không thiếu một ai.'],
          ['ke', 'Vị tướng gật đầu, rút một nhánh xương sườn mảnh như que đan, đặt lên đường, rồi mới chịu ngồi xuống nghỉ.'],
        ],
      },
    ],
    thuong: { exp: 1050, coin: 500, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        [
          'khongvotu',
          'Sắt cong, đồng cong, vàng cũng cong. Ta tra ba cuốn, tới cuốn thứ tư mới nói: phải là thứ đã đứng yên rất lâu.',
        ],
        ['toi', 'Đứng yên bao lâu?'],
        [
          'khongvotu',
          'Xưa lắm, có một vị tướng giữ con đường đá cho người chạy loạn. Lệnh là giữ tới khi đoàn cuối cùng đi qua.',
        ],
        ['khongvotu', 'Không ai quay lại báo là đoàn cuối đã qua. Nên người ấy vẫn đứng. Xương ấy thì không cong đâu.'],
      ],
      dang: [['khongvotu', 'Đường đá ở sau rừng khô. Lính cũ của vị ấy còn đứng gác, {goi} phải qua được họ đã.']],
      tra: [
        ['lothietnuong', 'Xương gì mà gõ vào đe thì đe lõm. Ai cho {goi} thứ này?'],
        ['toi', 'Một người gác đường. Người ấy hết ca rồi.'],
        ['lothietnuong', 'Vậy ta phải mài cho tử tế. Đêm nay lò này không nhận việc nào khác.'],
      ],
    },
    tom: 'Kim không cong phải mài từ xương của vị tướng vẫn đứng gác trên Táng Cốt Cổ Đạo.',
    ket: 'Vị tướng hỏi đoàn cuối đã qua chưa. Nghe trả lời xong mới chịu ngồi xuống.',
  },
  {
    id: 'tl4',
    ten: 'Mật rắn đỏ',
    loai: 'chinh',
    vung: 'giua',
    giao: 'doanlaonhi',
    sau: ['tl3'],
    goals: [
      { t: 'drop', la: 'xa_yeu', item: 'tui_mat', n: 8 },
      {
        t: 'kill',
        la: 'xa_hau',
        n: 1,
        canh: [
          ['ke', 'Xà hậu lặn mất, nước đầm rút theo. Đáy đầm lộ ra một rãnh đỏ sẫm, thẳng tắp, chạy về phía tây.'],
          ['toi', 'Nước đầm đỏ không phải vì rắn. Có thứ gì rỉ từ phía đó sang.'],
          ['ke', 'Cuối rãnh có một đài đá nửa chìm trong mây tím. Trên đài có ai đó đứng rất cao, một tay giơ lên trời.'],
        ],
      },
    ],
    thuong: { exp: 1200, coin: 540, dan: { thanh_linh: 2, hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['doanlaonhi', 'Lỗ Thiết Nương nhờ ta nhắn: kim xong, chỉ xong, mà đem chỉ lại gần khe thử thì cháy mất một khúc.'],
        ['doanlaonhi', 'Mép khe nóng mà không có lửa, lạ vậy đó. Phải ngâm chỉ trong mật rắn đỏ thì mới chịu nổi.'],
        ['toi', 'Đa Bảo Các có bán không?'],
        ['doanlaonhi', 'Có chứ! Còn đúng một bình, giá bằng cả cái trạm này. Hoặc {goi} tự đi lấy, ta chỉ đường không lấy tiền.'],
      ],
      dang: [
        [
          'doanlaonhi',
          'Xích Chướng Đại Trạch, cuối con đường đá. Rắn con lấy túi mật nhỏ, rắn chúa lấy túi mật lớn. Sương đỏ thì nín thở.',
        ],
      ],
      tra: [
        ['doanlaonhi', 'Mật tươi! {Goi} có muốn bán lại cho ta không? Ta trả... thôi, ta đùa. Đừng nhìn ta kiểu đó.'],
        ['toi', 'Dưới đáy đầm có rãnh đỏ, chảy từ một cái đài phía tây.'],
        ['doanlaonhi', 'Phùng Thiên Đài. Ta dẫn hàng ngang qua, thấy ông tượng đá giơ tay. Ta tưởng chào, nên ta chào lại.'],
        ['doanlaonhi', 'Giờ nghĩ lại, ai chào mà giơ tay mấy trăm năm không hạ xuống.'],
      ],
    },
    tom: 'Mép khe nóng làm cháy chỉ. Phải ngâm chỉ trong mật rắn đỏ ở Xích Chướng Đại Trạch.',
    ket: 'Chỉ đã ngâm mật. Nước đầm đỏ vì thứ rỉ ra từ Phùng Thiên Đài, nơi có tượng đá giơ tay lên trời.',
  },
  {
    id: 'tl5',
    ten: 'Bốn gói không đề tên',
    loai: 'chinh',
    vung: 'giua',
    giao: 'tietcuu',
    tra: 'aotim',
    sau: ['tl4'],
    goals: [
      {
        t: 'collect',
        item: 'goi_long',
        n: 1,
        chu: 'Tìm gói dính tuyết trong Vạn Ti Khô Lâm',
        canh: [['ke', 'Trong gói là một nhúm lông trắng, buộc bằng cọng cỏ hồ. Cầm vào thấy lạnh, mà lạnh dễ chịu.']],
      },
      {
        t: 'collect',
        item: 'goi_choi',
        n: 1,
        chu: 'Tìm gói có lá chùa trên Táng Cốt Cổ Đạo',
        canh: [['ke', 'Trong gói là mấy cọng chổi, đầu mòn vẹt. Ai đó đã quét một cái sân rất nhiều năm.']],
      },
      {
        t: 'collect',
        item: 'goi_than',
        n: 1,
        chu: 'Tìm gói nóng rẫy dưới Xích Chướng Đại Trạch',
        canh: [['ke', 'Trong gói là một hòn than bọc ba lớp lá. Than còn ấm, như vừa được ai ôm trong lòng.']],
      },
      {
        t: 'collect',
        item: 'goi_giac',
        n: 1,
        chu: 'Tìm gói mặn mùi biển dưới Xích Chướng Đại Trạch',
        canh: [['ke', 'Trong gói là một giác bám to bằng cái bát, cháy sém một góc. Nó bám vào tay áo, gỡ mãi mới ra.']],
      },
    ],
    thuong: { exp: 1350, coin: 580, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['tietcuu', '{Goi} ơi, có bốn gói gửi cho {goi}, mà em làm rơi cả bốn. Rơi bốn chỗ khác nhau, em cũng không hiểu sao.'],
        ['toi', 'Ai gửi?'],
        ['tietcuu', 'Không đề tên. Một gói dính tuyết, một gói có lá chùa, một gói nóng rẫy, một gói mặn mùi biển.'],
        ['tietcuu', 'Em chạy đường này chín năm, lần đầu có hàng tới cùng lúc từ cả bốn đại lục. Chắc là gấp lắm.'],
      ],
      dang: [
        [
          'tietcuu',
          'Một gói phía tây rừng khô, một gói cuối ngõ cụt đường đá, hai gói ven bờ nam đầm đỏ. Em xin lỗi, em chạy nhanh quá.',
        ],
      ],
      tra: [
        ['aotim', 'Hồ ly ở hồ băng. Quỷ quét chùa. Người khổng lồ lửa. Con chương hứng sét. Bốn kẻ từng ngồi trên bốn trận.'],
        ['toi', 'Sao họ biết ta đang cần?'],
        ['aotim', 'Họ giữ bốn góc cửa lâu hơn ai hết, góc nào hở là thấy ngứa. Vá trời thì phải có bốn góc ghim lại.'],
        ['aotim', '{Goi} đi một mình tới đây, mà xem ra không một mình lắm.'],
      ],
    },
    tom: 'Bốn gói hàng từ bốn đại lục cùng gửi tới trạm, và Tiết Cửu làm rơi cả bốn.',
    ket: 'Lông hồ ly, cọng chổi, hòn than, giác bám. Bốn kẻ từng giữ bốn trận gửi tới bốn cái ghim.',
  },
  {
    id: 'tl6',
    ten: 'Vá trời',
    loai: 'chinh',
    vung: 'giua',
    giao: 'aotim',
    sau: ['tl5'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 3, stage: 3 },
      {
        t: 'kill',
        la: 'thach_tuong',
        n: 1,
        canh: [
          ['ke', 'Năm cánh tay đá lần lượt hạ xuống, như người đặt đồ nặng. Cánh tay thứ sáu vẫn giơ cao, kẹp chặt lấy mép khe.'],
          ['toi', 'Hóa ra không phải chào. Tượng đang lấy tay mà giữ trời.'],
          ['ke', 'Tượng đá nhìn cây kim, nhìn sợi chỉ, rồi nhích ngón tay ra một chút, vừa đủ một mũi khâu.'],
        ],
      },
      {
        t: 'reach',
        spot: 'khe',
        chu: 'Tới trước khe trời trên Phùng Thiên Đài',
        canh: [
          ['ke', 'Lông trắng ghim góc bắc, cọng chổi góc tây, hòn than góc đông, giác bám góc nam. Kéo căng sợi chỉ.'],
          ['ke', 'Mũi thứ nhất lệch. Mũi thứ hai bớt lệch. Tới mũi thứ mười chín thì khe trời thôi thở.'],
          ['toi', 'Xấu thật. Nhưng mà chắc.'],
          ['ke', 'Cánh tay thứ sáu từ từ hạ xuống. Trên đài yên lặng tới mức nghe được cả tiếng đá nguội đi.'],
        ],
      },
    ],
    thuong: { exp: 1600, coin: 800, dan: { tu_linh: 2, bao_linh: 1 } },
    thoai: {
      giao: [
        ['aotim', 'Chỉ, kim, mật, bốn cái ghim. Đủ cả. Giờ chỉ còn người đứng chắn trước khe.'],
        ['toi', 'Ông tượng sáu tay. Người ở trạm nói ông ấy giơ tay mấy trăm năm rồi.'],
        ['aotim', 'Người giữ khe đời trước không có kim nên phải dùng tay. Mà lại gần khe thì trước giờ chưa có ai mang ý tốt.'],
        ['aotim', 'Nói thì tượng không nghe. Phải đánh, cho tượng thấy tay {goi} không run.'],
      ],
      dang: [
        ['aotim', 'Phùng Thiên Đài ở phía tây Đại Trạch, Kim Đan Hậu kỳ mới vào nổi. Hạ được tượng rồi thì tới sát khe mà khâu.'],
      ],
      tra: [
        ['toi', 'Khâu xong rồi. Mười chín mũi, mũi nào cũng lệch.'],
        ['aotim', 'Áo vá thì không đẹp, nhưng mặc được. Đường khâu này giữ được lâu, đủ lâu.'],
        ['toi', 'Đủ lâu là tới bao giờ?'],
        ['aotim', 'Tới lượt người khác. Chuyện về sau có người của về sau. Phần của {goi}, {goi} làm trọn rồi.'],
        ['ke', 'Người áo tím quay đi. Gió lật tay áo, lộ ra một tấm thẻ gỗ mòn vẹt, chỉ còn chữ "Cơ" là đọc được.'],
      ],
    },
    tom: 'Lên Phùng Thiên Đài, qua được tượng đá sáu tay, khâu khe trời lại trước khi nó rộng thêm.',
    ket: 'Khe trời đã khâu mười chín mũi, xấu mà chắc. Tượng đá hạ được cánh tay thứ sáu.',
  },
  {
    id: 'tlp1',
    ten: 'Ba cột mốc đổ',
    loai: 'phu',
    vung: 'giua',
    giao: 'tietcuu',
    goals: [
      { t: 'reach', spot: 'moc_lam', chu: 'Dựng lại cột mốc trong Vạn Ti Khô Lâm' },
      { t: 'reach', spot: 'moc_cot', chu: 'Dựng lại cột mốc trên Táng Cốt Cổ Đạo' },
      { t: 'reach', spot: 'moc_dam', chu: 'Dựng lại cột mốc ở Xích Chướng Đại Trạch' },
    ],
    thuong: { exp: 520, coin: 260, dan: { tat_phong: 2 } },
    thoai: {
      giao: [
        ['tietcuu', 'Đường này có cột mốc, mà cột đổ hết rồi. Em chạy thư toàn đếm bước chân, hôm nào hắt hơi là lạc.'],
        ['toi', 'Dựng lại có khó không?'],
        ['tietcuu', 'Dựng thì dễ, tới được chỗ cột mới khó. Một cột trong rừng, một cột trên đường đá, một cột dưới đầm.'],
      ],
      dang: [['tietcuu', 'Rừng khô, đường đá, đầm đỏ, mỗi nơi một cột. {Goi} dựng xong cột nào là em khỏi đếm khúc đó.']],
      tra: [
        ['tietcuu', 'Em vừa chạy thử một vòng. Hắt hơi hai lần mà vẫn về đúng trạm!'],
        ['tietcuu', 'Em khắc tên {ten} lên cột rồi. Khắc nhỏ thôi, sợ {goi} ngại.'],
      ],
    },
    tom: 'Cột mốc trên đường hoang đổ hết, người đưa thư phải đếm bước chân mà chạy.',
    ket: 'Ba cột mốc đã đứng lại, cột nào cũng có tên người dựng, khắc nhỏ.',
  },
  {
    id: 'tlp2',
    ten: 'Bánh ăn với mật',
    loai: 'phu',
    vung: 'giua',
    giao: 'doanlaonhi',
    goals: [{ t: 'drop', la: 'thiet_phong', item: 'mat_sat', n: 8 }],
    thuong: { exp: 520, coin: 320, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['doanlaonhi', '{Goi} ăn bánh với gì? Ở trạm này bánh ăn với bụi. Ta thì muốn ăn bánh với mật.'],
        ['toi', 'Chỗ này lấy đâu ra mật?'],
        ['doanlaonhi', 'Ong cánh sắt trong rừng khô. Mật nó cứng như thỏi đồng, nung mới chảy. Tám thỏi, ta chia {goi} nửa hũ.'],
      ],
      dang: [['doanlaonhi', 'Ong cánh sắt ở Vạn Ti Khô Lâm, bay từng đàn sáu con. Nghe như ai mài dao thì là nó.']],
      tra: [
        ['doanlaonhi', 'Nung xong rồi, {goi} nếm đi. Ngọt chứ? Nuốt rồi thì hơi giống đinh rỉ, nhưng ngọt.'],
        ['doanlaonhi', 'Ta là lão nhị, mà cả đời chưa biết lão đại là ai. Người đó mà cũng thích mật thì chắc dễ tìm.'],
      ],
    },
    tom: 'Đoạn lão nhị thèm bánh chấm mật, mà ở đây chỉ có ong cánh sắt làm mật cứng như đồng.',
    ket: 'Bánh ở Đoạn Lộ Dịch Trạm từ nay ăn với mật, hơi giống đinh rỉ.',
  },
  {
    id: 'tlp3',
    ten: 'Sách không chữ',
    loai: 'phu',
    vung: 'giua',
    giao: 'khongvotu',
    goals: [{ t: 'drop', la: 'phi_yeu', item: 'trang_trang', n: 8 }],
    thuong: { exp: 560, coin: 260, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['khongvotu', 'Ta giữ ba trăm hai mươi cuốn. Cuốn quý nhất không có chữ nào, nên lũ chim xương tha đi lót tổ.'],
        ['toi', 'Không có chữ thì đọc kiểu gì?'],
        ['khongvotu', 'Đọc bằng tay. Trang lật nhiều thì mòn, trang có người khóc thì nhăn. Tám trang, {goi} lấy về giúp ta.'],
      ],
      dang: [['khongvotu', 'Chim cánh xương bay trên Táng Cốt Cổ Đạo. Trang giấy nó cắp trong móng, đừng đốt.']],
      tra: [
        ['khongvotu', 'Đủ tám. Trang này {goi} sờ thử đi. Lõm năm chỗ, là năm đầu ngón tay ai đó từng bấu rất mạnh.'],
        ['khongvotu', 'Có chuyện không viết được thành chữ. Vẫn phải có người giữ chứ.'],
      ],
    },
    tom: 'Lũ chim cánh xương tha mất cuốn sách không có chữ nào của ông Khổng.',
    ket: 'Tám trang trắng đã về lại gáy sách. Ông Khổng đọc chúng bằng đầu ngón tay.',
  },
];

export const HIEM_DIA_PLACES: QuestPlaces = {
  tl_lam: {
    spots: [
      { id: 'mang_troi', x: 520, y: 205, r: 46 },
      { id: 'moc_lam', x: 930, y: 850, r: 40 },
    ],
    pickups: [{ item: 'goi_long', x: 224, y: 640, every: 8 }],
  },
  tl_cot: {
    spots: [{ id: 'moc_cot', x: 776, y: 176, r: 40 }],
    pickups: [{ item: 'goi_choi', x: 172, y: 786, every: 8 }],
  },
  tl_dam: {
    spots: [{ id: 'moc_dam', x: 822, y: 590, r: 40 }],
    pickups: [
      { item: 'goi_than', x: 1090, y: 982, every: 8 },
      { item: 'goi_giac', x: 236, y: 884, every: 8 },
    ],
  },
  tl_dai: {
    spots: [{ id: 'khe', x: 600, y: 268, r: 44 }],
    doi: { viec: 'tl6', buoc: 3, f: 'p/khe_troi', thanh: 'p/khe_troi_khau' },
  },
};
