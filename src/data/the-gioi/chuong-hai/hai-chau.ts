// Chương hai ở Hải Châu (T35, docs/42): Trấn Hải Thành, Vạn San Quần Đảo, Lôi Minh Hải Nhai. Bốn việc chính. Chỉ dữ liệu.
import type { Quest, QuestPlaces } from '../../../types';

export const HAI_CHAU_QUESTS_2: Quest[] = [
  {
    id: 'hc7',
    ten: 'Con cá của thành chủ',
    loai: 'chinh',
    vung: 'dao',
    giao: 'hailaotu',
    tra: 'trieuthienlan',
    sau: ['hc6'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 2, stage: 1 },
      {
        t: 'talk',
        npc: 'trieuthienlan',
        thoai: [
          ['trieuthienlan', 'Cá của ông Tứ? Đưa ta. Năm nào ông ấy cũng gửi, năm nào cũng nói con này to nhất đời ông ấy.'],
          ['toi', 'Ông bảo thành chủ đang cần người.'],
          [
            'trieuthienlan',
            'Cần. Mười một thuyền buôn đi Vạn San Quần Đảo, về được sáu. Năm chiếc kia bị sét đánh, giữa trời quang.',
          ],
        ],
      },
    ],
    thuong: { exp: 320, coin: 220 },
    thoai: {
      giao: [
        ['hailaotu', '{Goi} ơi, mang giùm lão con cá này lên Trấn Hải Thành. To nhất đời lão đấy! Năm nay thật!'],
        ['toi', 'Cho ai hả ông?'],
        ['hailaotu', 'Triều Thiên Lan, thành chủ. Hồi mười tuổi nó trốn nhà lên thuyền lão, đòi học lái. Lái giỏi hơn lão luôn!'],
        ['hailaotu', 'Nó nhắn đang cần người gan. Mà {goi} lên Trúc Cơ đã nhé, biển ngoài ấy không giống biển nhà mình.'],
      ],
      dang: [['hailaotu', 'Đường lên thành ở góc đông bắc thôn. Cá lão ướp muối kỹ rồi, {goi} cứ đột phá xong hẵng đi!']],
      tra: [
        ['trieuthienlan', 'Con cá dài hơn gang tay một chút. Ông Tứ khỏe là ta yên tâm rồi.'],
        ['trieuthienlan', 'Trong thành có lò rèn, sách, hàng quán, {goi} cứ dùng. Thuyền thì chưa có chiếc nào dám ra.'],
      ],
    },
    tom: 'Hải Lão Tứ nhờ mang cá lên Trấn Hải Thành. Thành chủ đang cần người gan. Phải lên Trúc Cơ đã.',
    ket: 'Năm thuyền buôn bị sét đánh giữa trời quang trên đường qua Vạn San Quần Đảo.',
  },
  {
    id: 'hc8',
    ten: 'Sét giữa trời quang',
    loai: 'chinh',
    vung: 'dao',
    giao: 'trieuthienlan',
    sau: ['hc7'],
    goals: [
      { t: 'kill', la: 'trieu_lang', n: 12 },
      {
        t: 'reach',
        spot: 'dao_giua',
        chu: 'Tới thủy đình trên hòn đảo giữa Vạn San Quần Đảo',
        canh: [
          ['ke', 'Trên trần thủy đình có người vẽ một vòng máu, cháy sém một nửa. Dưới sàn rơi đầy vảy bạc như gương vỡ.'],
          ['toi', 'Sét không đánh thuyền. Sét đánh vào thứ này, thuyền chỉ đi ngang qua.'],
          ['ke', 'Nửa vòng máu còn lại khuyết một góc, chỉ về vách đá phía đông, nơi mây đen không bao giờ tan.'],
        ],
      },
    ],
    thuong: { exp: 420, coin: 240, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['trieuthienlan', 'Ra khỏi cổng đông là cầu gỗ nối bảy hòn đảo. Trước kia trẻ con chạy qua chạy lại được.'],
        ['trieuthienlan', 'Giờ sói nước lên bờ, đi thành bầy, theo đúng lịch nước lên. Thú mà biết xem lịch thì đáng ngờ.'],
        ['toi', 'Có kẻ xua chúng lên?'],
        [
          'trieuthienlan',
          'Ta nghĩ thế. {Goi} dẹp bớt mười hai con, rồi tới thủy đình ở đảo giữa. Năm chiếc thuyền đều chìm gần đó.',
        ],
      ],
      dang: [['trieuthienlan', 'Thủy đình ở hòn đảo chính giữa, qua hai cây cầu dài. Nước rút hãy qua cầu cho chắc.']],
      tra: [
        ['toi', 'Trận máu vẽ trên trần thủy đình, đã bị sét đánh cháy một nửa. Nó chỉ về Lôi Minh Hải Nhai.'],
        ['trieuthienlan', 'Vậy là có thứ gì ở Hải Nhai đang ném sét để phá trận?'],
        ['toi', 'Hoặc ném bừa. Ta phải ra đó mới biết.'],
        ['trieuthienlan', 'Muốn ra Hải Nhai mà không cháy thuyền thì hỏi Thuyền lão đại, ở bến phía nam.'],
      ],
    },
    tom: 'Năm chiếc thuyền chìm gần thủy đình giữa quần đảo. Sói nước lên bờ thành bầy.',
    ket: 'Sét nhắm vào trận máu trong thủy đình. Góc khuyết của trận chỉ về Lôi Minh Hải Nhai.',
  },
  {
    id: 'hc9',
    ten: 'Keo san hô',
    loai: 'chinh',
    vung: 'dao',
    giao: 'thuyenlaodai',
    sau: ['hc8'],
    goals: [{ t: 'drop', la: 'san_ho_yeu', item: 'keo_san', n: 8 }],
    thuong: { exp: 560, coin: 260, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['thuyenlaodai', 'Hải Nhai hả? Ba đời nhà ta đi biển, ba đời đi vòng.'],
        ['toi', 'Lần này không vòng được.'],
        ['thuyenlaodai', 'Vậy thì phải trét keo. Keo San Hô Thụ Yêu, trét kín mạn thuyền, sét trượt đi như nước trên lá môn.'],
        ['thuyenlaodai', 'Tám cục. Cây san hô nào biết đi thì chặt, cây nào đứng yên thì để cho cá nó ở.'],
      ],
      dang: [['thuyenlaodai', 'San Hô Thụ Yêu ở mấy hòn đảo ngoài rìa Vạn San. {Goi} nhớ, cây biết đi thôi.']],
      tra: [
        ['thuyenlaodai', 'Keo tốt. Dính tay ta ba ngày chưa ra, tức là tốt.'],
        ['thuyenlaodai', 'Ta trét cho {goi} một lớp lên ủng luôn. Miễn phí. Cả đời ta chưa nói hai chữ đó mấy lần đâu.'],
        ['toi', 'Lão đại từng thấy thứ gì ở Hải Nhai chưa?'],
        [
          'thuyenlaodai',
          'Một con chương to bằng ba thuyền, ôm cột thu lôi mà ngủ. Người ta bảo nó thích sét. Ta thì thấy nó đau.',
        ],
      ],
    },
    tom: 'Thuyền muốn ra Lôi Minh Hải Nhai phải trét keo của San Hô Thụ Yêu cho sét trượt đi.',
    ket: 'Có keo trét ủng và trét thuyền. Ở Hải Nhai có một con chương lớn ôm cột sét mà ngủ.',
  },
  {
    id: 'hc10',
    ten: 'Kẻ hứng sét',
    loai: 'chinh',
    vung: 'dao',
    giao: 'trieuthienlan',
    sau: ['hc9'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'loi_chuong',
        n: 1,
        canh: [
          ['ke', 'Con chương buông cột đá, trượt dần xuống nước. Chỗ nó ôm có một vòng máu lớn, vết cháy chằng chịt.'],
          ['ke', 'Nó hứng sét vào mình rồi quật xuống trận, ngày này qua ngày khác. Những tia trượt đi thì trúng thuyền.'],
          ['toi', 'Để ta làm nốt phần còn lại.'],
          ['ke', 'Vòng máu vỡ. Lần đầu tiên sau nhiều tháng, trên Hải Nhai nghe được tiếng sóng.'],
        ],
      },
      {
        t: 'talk',
        npc: 'aotim',
        thoai: [
          ['aotim', 'Yên thật. Ta quên mất biển ở đây kêu thế nào.'],
          ['toi', 'Các hạ hứa trả lời ta khi ta lên Trúc Cơ.'],
          ['aotim', 'Trận này là một phần tư của một cái cửa. Bốn đại lục, bốn trận. Đủ bốn thì có thứ từ ngoài kia bước vào.'],
          [
            'aotim',
            'Cả bốn cùng hướng về Hiểm Địa Tứ Lục, vùng hoang ở phía bắc biển này. Bao giờ có đường vào, {goi} sẽ gặp ta.',
          ],
        ],
      },
    ],
    thuong: { exp: 760, coin: 400, lenh: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['trieuthienlan', 'Đêm qua sét đánh liền ba trăm lẻ hai lần, ta đếm. Rồi im một lúc, như có thứ gì mệt.'],
        ['trieuthienlan', 'Nếu nó đang phá trận mà gục trước thì trận sẽ khép lại. {Goi} ra ngay trong hôm nay được không?'],
        ['toi', 'Được. Ủng ta trét keo rồi.'],
        ['trieuthienlan', 'Ông Tứ từng dạy ta: ra khơi thì đừng hứa ngày về, hứa sẽ về thôi. {Goi} hứa đi.'],
      ],
      dang: [['trieuthienlan', 'Lôi Minh Hải Nhai ở sau Vạn San Quần Đảo. Đất sáng lên dưới chân là sét sắp xuống, bước ngay.']],
      tra: [
        ['toi', 'Trận vỡ rồi. Con chương hứng sét để phá trận, thuyền bị trúng là do sét trượt.'],
        ['trieuthienlan', 'Ta đã treo thưởng cho ai giết được nó. Giờ ta phải đi gỡ từng tờ một.'],
        ['trieuthienlan', 'Mai ta cho thuyền ra thả cá ở Hải Nhai. Cá to, đúng nghĩa to, không phải cỡ của ông Tứ.'],
      ],
    },
    tom: 'Ra Lôi Minh Hải Nhai, tìm thứ đang ném sét xuống trận máu trước khi nó gục.',
    ket: 'Trận máu ở Hải Châu đã vỡ, đường biển qua Vạn San Quần Đảo yên trở lại.',
  },
];

export const HAI_CHAU_PLACES_2: QuestPlaces = {
  hc_san: { spots: [{ id: 'dao_giua', x: 700, y: 560, r: 44 }] },
  hc_loi: { npcs: [{ id: 'aotim', x: 760, y: 560, need: { luc: ['hc10', 1, 1] } }] },
};
