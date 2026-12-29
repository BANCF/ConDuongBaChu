// Chương bốn ở Thượng Không Phù Châu (T49, docs/54): khâu trời xong thì gió đứng, đảo hạ dần. Sáu việc chính, ba việc phụ. Chỉ dữ liệu.
// Vá xong khe trời, lên Nguyên Anh là nhận được. {goi} là cách người nói gọi người chơi, {ten} là đạo hiệu. Mỗi câu tối đa 140 ký tự.
import type { Quest, QuestPlaces } from '../../../types';

export const PHU_CHAU_QUESTS: Quest[] = [
  {
    id: 'tk1',
    ten: 'Đảo đang chìm',
    loai: 'chinh',
    vung: 'troi',
    giao: 'vetruongkhong',
    sau: ['tl6'],
    lanLuot: true,
    goals: [
      {
        t: 'reach',
        spot: 'cot_moc',
        chu: 'Xem vạch mốc trên cột neo ở mép đông Vân Hải Độ',
        canh: [
          ['ke', 'Cột neo khắc vạch từ trên xuống dưới, mỗi vạch một năm. Suốt mấy trăm năm, vạch nào cũng sát vạch nào.'],
          ['ke', 'Riêng vạch năm nay nằm tụt xuống hẳn một gang. Bên cạnh còn vạch mới, khắc hôm qua, thấp hơn nữa.'],
          ['toi', 'Đảo không trôi đi. Đảo đang hạ xuống.'],
        ],
      },
      {
        t: 'talk',
        npc: 'catbaba',
        thoai: [
          ['catbaba', 'Dây bà bện không đứt đâu, {goi} đừng nhìn dây. Nhìn diều kìa. Diều nào cũng rũ như áo phơi.'],
          ['toi', 'Vì trời không có gió?'],
          ['catbaba', 'Bà bện dây sáu mươi năm, chưa hôm nào phải đợi gió. Giờ đợi nửa tháng rồi, bà đan được cả cái khăn.'],
        ],
      },
    ],
    thuong: { exp: 2100, coin: 900 },
    thoai: {
      giao: [
        ['vetruongkhong', 'Lên bằng thuyền hay bằng chân? Thôi, lên được là giỏi. Ta giữ bến này, và ta đang giữ không nổi.'],
        ['toi', 'Bến có chuyện gì?'],
        ['vetruongkhong', 'Đảo ở đây nổi được là nhờ diều. Gió nâng diều, diều kéo đảo, ông cố ta đã làm vậy rồi.'],
        ['vetruongkhong', 'Mười chín hôm nay gió đứng. {Goi} ra cột neo ở mép đông mà xem, rồi ghé hỏi bà Cát bện dây.'],
      ],
      dang: [['vetruongkhong', 'Cột neo ở mép đông bến, có khắc vạch. Xem xong thì hỏi bà Cát, bà ngồi cạnh đống dây to nhất.']],
      tra: [
        ['vetruongkhong', 'Mười chín hôm, hụt hai gang. Cứ đà này thì sang mùa sau trẻ con dưới Băng Thiên với tay là tới bến.'],
        ['toi', 'Mười chín hôm trước...'],
        ['vetruongkhong', '{Goi} nhớ ra chuyện gì à?'],
        ['toi', 'Mười chín hôm trước ta khâu trời. Mười chín mũi.'],
        ['vetruongkhong', 'Ồ. Vậy là quen nhau từ trước mà chưa chào. Ngồi xuống, uống nước đã, rồi tính cách gỡ.'],
      ],
    },
    tom: 'Bến kéo đảo ở Vân Hải Độ đang hụt dần độ cao. Trưởng bến Vệ Trường Không nhờ xem vì sao.',
    ket: 'Gió trên biển mây đứng đúng từ hôm khe trời được khâu lại. Đảo mất gió nâng nên hạ dần.',
  },
  {
    id: 'tk2',
    ten: 'Diều rơi thành yêu',
    loai: 'chinh',
    vung: 'troi',
    giao: 'hatieuvan',
    tra: 'catbaba',
    sau: ['tk1'],
    goals: [
      { t: 'drop', la: 'phong_dien', item: 'khung_tre', n: 10 },
      {
        t: 'kill',
        la: 'dien_vuong',
        n: 1,
        canh: [
          ['ke', 'Trăm dải đuôi buông xuống cùng một lúc. Con diều vua hạ cánh, nhẹ như người cởi áo khoác sau một ngày dài.'],
          ['ke', 'Trên thân tre có hàng chữ trẻ con viết bằng than: diều của cả bến, thả năm được mùa.'],
          ['toi', 'Nó không đi đâu cả. Nó chờ có người cuộn dây.'],
        ],
      },
    ],
    thuong: { exp: 2400, coin: 960, dan: { thanh_linh: 2, hoi_hon: 2 } },
    thoai: {
      giao: [
        ['hatieuvan', '{Goi} ơi, {goi} có thấy con diều cá chép của em không? Nó đứt dây, bay sang bên Phù Điền rồi.'],
        ['toi', 'Diều rơi thì nhặt về thôi.'],
        ['hatieuvan', 'Em sang nhặt rồi. Nó đuổi em chạy tới tận cầu! Diều nào rơi bên đó cũng vậy, mắt nó mở to lắm.'],
        ['hatieuvan', 'Bà Cát nói diều nhớ gió quá nên hóa dại. {Goi} đem khung tre về, bà dán lại là nó hiền.'],
      ],
      dang: [['hatieuvan', 'Diều dại bay quanh ruộng nước, đủ mười cái khung nhé. Còn con to nhất thì nó ở đảo cao nhất ấy.']],
      tra: [
        ['catbaba', 'Đưa bà xem. Tre còn tốt, chỉ có giấy là rách. Để bà dán, còn con bé kia thôi khóc rồi cuộn dây đi.'],
        ['catbaba', 'Con diều vua này bà bện dây cho nó năm mười bảy tuổi. Nó còn nhớ nút thắt của bà, {goi} coi.'],
        ['toi', 'Dán xong thì thả lên được chưa?'],
        ['catbaba', 'Diều có rồi, gió chưa có. Muốn hỏi gió đi đâu thì hỏi chỗ ghi đường gió, bên Trụy Tinh Cổ Điện.'],
      ],
    },
    tom: 'Diều kéo đảo đứt dây rơi xuống Phi Bộc Phù Điền rồi hóa dại. Hà Tiểu Vân nhờ đem khung tre về.',
    ket: 'Diều đã được dán lại, cả con diều vua của bến. Chỉ còn thiếu gió.',
  },
  {
    id: 'tk3',
    ten: 'Bản đồ gió',
    loai: 'chinh',
    vung: 'troi',
    giao: 'tongtrivan',
    sau: ['tk2'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'ngoc_tuong',
        n: 1,
        canh: [
          ['ke', 'Ngọc tướng quỳ một gối, cắm kích xuống sàn. Vành ngọc sau lưng chậm dần rồi dừng, chỉ về phía sân giữa.'],
          ['ke', 'Tướng không nói. Có điều sàn ngọc quanh đó sạch bong: ai đó vẫn lau nó mỗi ngày, bằng tay áo đá.'],
        ],
      },
      {
        t: 'reach',
        spot: 'do_gio',
        chu: 'Đọc đồ gió khắc trên sân Trụy Tinh Cổ Điện',
        canh: [
          ['ke', 'Trên sàn khắc mấy trăm đường cong bằng bạc, đường nào cũng chạy qua bốn chấm tròn: bốn ngọn đèn.'],
          ['toi', 'Gió không tự tới. Gió đi theo đèn, như người đi đêm.'],
          ['ke', 'Ở mép đồ, chỗ cao nhất, mọi đường gió đều vấp vào một chỗ rồi tản ra. Vết khắc chỗ đó còn trống trơn.'],
        ],
      },
    ],
    thuong: { exp: 2700, coin: 1020, dan: { hoi_xuan: 3 } },
    thoai: {
      giao: [
        ['tongtrivan', 'Sách ở đây bay mất một nửa rồi, {goi} chịu khó. Có một câu ta thuộc: người xưa khắc đường gió lên sàn.'],
        ['toi', 'Sàn ở đâu?'],
        ['tongtrivan', 'Trụy Tinh Cổ Điện. Cung điện vỡ làm nhiều mảnh mà vẫn không rơi, có lẽ vì ngại phiền người bên dưới.'],
        ['tongtrivan', 'Có một vị tướng bằng ngọc còn giữ cửa. Ngài không ác, chỉ là chưa ai báo cho ngài biết chủ đã đi.'],
      ],
      dang: [['tongtrivan', 'Qua Phù Điền rồi đi tiếp. Tướng ngọc ở điện chính, đồ gió ở sân giữa, sàn lát bạc.']],
      tra: [
        ['tongtrivan', 'Bốn ngọn đèn? À, đèn gió. Ta cứ tưởng đó là chuyện kể cho trẻ con dễ ngủ.'],
        ['tongtrivan', 'Đèn thắp thì khí nóng bốc lên, gió theo đó mà chạy thành vòng. Đèn tắt lâu thì gió quên đường.'],
        ['toi', 'Trước giờ đèn vẫn tắt mà gió vẫn thổi.'],
        ['tongtrivan', 'Vì cái khe. Trời thủng thì gió lùa. {Goi} khâu lại rồi, nên giờ phải thắp đèn như ngày xưa thôi.'],
      ],
    },
    tom: 'Tống Tri Vân nhớ rằng người xưa khắc đường gió lên sàn Trụy Tinh Cổ Điện.',
    ket: 'Gió đi theo bốn ngọn đèn. Lâu nay gió lùa qua khe trời, nên chẳng ai nhớ là phải thắp đèn.',
  },
  {
    id: 'tk4',
    ten: 'Lửa mồi',
    loai: 'chinh',
    vung: 'troi',
    giao: 'macquynhan',
    sau: ['tk3'],
    goals: [
      { t: 'drop', la: 'loi_dieu', item: 'long_loi', n: 8 },
      {
        t: 'kill',
        la: 'loi_man',
        n: 1,
        canh: [
          ['ke', 'Con man lặn xuống đáy hồ, để lại một quầng sáng nhỏ nổi trên mặt nước, cháy mà không có khói.'],
          ['ke', 'Lửa bám vào chùm lông chim sét, ngoan như đom đóm trong vỏ trứng.'],
          ['toi', 'Nhẹ thế này mà cả bến đang chờ.'],
        ],
      },
    ],
    thuong: { exp: 3000, coin: 1080, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['macquynhan', 'Đèn gió... Lâu lắm rồi mới có người nhắc. Hồi trẻ ta thắp ngọn thứ ba, đi đi về về, ba mươi năm.'],
        ['toi', 'Sao ông thôi?'],
        ['macquynhan', 'Một hôm ta ngủ quên. Sáng ra gió vẫn thổi như thường. Ta nghĩ, vậy ra lâu nay mình thắp cho vui.'],
        ['macquynhan', 'Giờ mới biết nó thổi vì trời thủng. Lửa mồi ở hồ sét, Lôi Trì. Gói bằng lông chim sét thì khỏi tắt.'],
      ],
      dang: [['macquynhan', 'Tám chùm lông chim sét để gói lửa. Lửa ở giữa hồ, con man nằm trên đó như gà ấp trứng.']],
      tra: [
        ['macquynhan', 'Đúng nó rồi. Mùi như trời sắp mưa. Tay ta run quá, {goi} cầm giúp ta.'],
        ['toi', 'Ông đi cùng ta chứ?'],
        ['macquynhan', 'Chân ta giờ chỉ đi được từ ghế ra bếp. Nhưng ta sẽ ngồi đây đếm. Bốn ngọn, ta thấy đủ từ chỗ này.'],
      ],
    },
    tom: 'Người từng thắp đèn gió, Mạc Quy Nhân, chỉ chỗ lấy lửa mồi: hồ sét ở Lôi Trì Vân Uyên.',
    ket: 'Lửa mồi đã gói trong lông chim sét. Mạc Quy Nhân ngồi ở bến, chờ đếm bốn ngọn đèn.',
  },
  {
    id: 'tk5',
    ten: 'Bốn ngọn đèn gió',
    loai: 'chinh',
    vung: 'troi',
    giao: 'macquynhan',
    tra: 'vetruongkhong',
    sau: ['tk4'],
    goals: [
      {
        t: 'reach',
        spot: 'den_ruong',
        chu: 'Thắp đèn gió ở Phi Bộc Phù Điền',
        canh: [['ke', 'Lửa bén vào đèn. Lúa trên ruộng nước khẽ ngả sang một bên, lần đầu tiên sau mười chín hôm.']],
      },
      {
        t: 'reach',
        spot: 'den_dien',
        chu: 'Thắp đèn gió ở Trụy Tinh Cổ Điện',
        canh: [['ke', 'Đèn sáng, mấy mảnh sàn ngọc trôi lại gần nhau hơn một chút, như người ngồi xích vào bếp lửa.']],
      },
      {
        t: 'reach',
        spot: 'den_loi',
        chu: 'Thắp đèn gió ở Lôi Trì Vân Uyên',
        canh: [
          ['ke', 'Trên cột đèn thứ ba có một chiếc ghế gỗ nhỏ, mòn vẹt một bên tay vịn. Ba mươi năm ngồi mới mòn được vậy.'],
        ],
      },
      {
        t: 'reach',
        spot: 'den_nhai',
        chu: 'Thắp đèn gió trên Đoạn Tinh Nhai',
        canh: [
          ['ke', 'Ngọn thứ tư vừa sáng thì tối sầm lại. Có thứ gì rất lớn, rất nhẹ, vừa sà qua che mất.'],
          ['ke', 'Trên đầu, sợi chỉ khâu trời võng hẳn xuống. Giữa sợi chỉ là một cái tổ to bằng gian nhà.'],
          ['toi', 'Tưởng khâu lệch nên trời chùng. Hóa ra có người treo tổ lên đường khâu của ta.'],
        ],
      },
    ],
    thuong: { exp: 3300, coin: 1140, dan: { tu_linh: 1, thanh_linh: 2 } },
    thoai: {
      giao: [
        ['macquynhan', 'Ruộng một ngọn, điện cổ một ngọn, hồ sét một ngọn. Ngọn cuối ở Đoạn Tinh Nhai, chỗ ấy chưa ai ngủ được.'],
        ['toi', 'Vì lạnh?'],
        ['macquynhan', 'Vì sao rơi. Ta từng nằm đó một đêm, đếm tới bảy trăm thì thôi, dậy đi về.'],
      ],
      dang: [['macquynhan', 'Mới đếm được mấy ngọn thôi. Đi thong thả, ta có chỗ ngồi rồi, không vội.']],
      tra: [
        ['vetruongkhong', 'Ba ngọn sáng, gió nhúc nhích rồi! Diều của con bé Tiểu Vân lên được một sải tay!'],
        ['toi', 'Ngọn thứ tư bị che. Trên đường khâu có một con bướm đêm rất lớn làm tổ.'],
        ['vetruongkhong', 'Nga mẫu? Ông cố ta có kể. Nó đi theo sao, đẻ ở chỗ nào ấm nhất trên trời.'],
        ['toi', 'Chỗ ấm nhất trên trời là đường khâu của ta?'],
        ['vetruongkhong', 'Mười chín mũi, mũi nào cũng có người bấu tay vào. Ta mà là bướm ta cũng chọn chỗ đó.'],
      ],
    },
    tom: 'Đem lửa mồi đi thắp bốn ngọn đèn gió ở ruộng, điện cổ, hồ sét và Đoạn Tinh Nhai.',
    ket: 'Bốn đèn đã thắp, ngọn cuối bị che. Bướm sao làm tổ trên đường khâu nên trời võng xuống.',
  },
  {
    id: 'tk6',
    ten: 'Theo đèn mà đi',
    loai: 'chinh',
    vung: 'troi',
    giao: 'vetruongkhong',
    sau: ['tk5'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 4, stage: 3 },
      {
        t: 'kill',
        la: 'nga_mau',
        n: 1,
        canh: [
          ['ke', 'Nga mẫu đậu xuống mép vách, cánh khép lại. Phấn sao rơi đầy tay áo {ten}, ấm như tro bếp.'],
          ['ke', 'Nó nhìn tổ, nhìn {ten}, rồi nhìn ngọn đèn. Nó chưa từng thấy thứ gì sáng mà không rơi.'],
          ['toi', 'Đèn đó thắp cho gió. Mà cho ngươi mượn đường cũng được.'],
        ],
      },
      {
        t: 'reach',
        spot: 'to_nga',
        chu: 'Tới dưới tổ bướm sao trên Đoạn Tinh Nhai',
        canh: [
          ['ke', 'Kén nứt từng cái một. Bướm con bay ra, mỗi con bé bằng bàn tay, sáng như ai rắc sao.'],
          ['ke', 'Chúng bay theo ngọn đèn thứ tư, rồi thứ ba, thứ hai, rồi ra khơi mây. Nga mẫu đi sau cùng, đếm cho đủ.'],
          ['ke', 'Sợi chỉ nhẹ đi, bật căng một tiếng như dây đàn. Rồi gió tới, từ cả bốn phía.'],
          ['toi', 'Đường khâu vẫn lệch. Nhưng lần này nó hát được.'],
        ],
      },
    ],
    thuong: { exp: 3800, coin: 1500, dan: { tu_linh: 2, bao_linh: 1 } },
    thoai: {
      giao: [
        ['vetruongkhong', 'Đuổi nó thì được thôi, nhưng trứng nó ở trên đó. Mà để nó ngồi thì đảo chìm. Khó cho {goi} quá.'],
        ['toi', 'Nó đi theo sao. Vậy cho nó một thứ sáng để đi theo.'],
        ['vetruongkhong', 'Ngọn đèn thứ tư! Nhưng nó đang giữ tổ, ai tới gần là nó đánh. {Goi} phải chịu trận trước đã.'],
      ],
      dang: [['vetruongkhong', 'Đoạn Tinh Nhai, Nguyên Anh Hậu kỳ mới đứng nổi. Hạ nó xuống đất rồi thì tới sát dưới tổ.']],
      tra: [
        ['vetruongkhong', 'Nghe không? Cối gió quay rồi! Ta đứng dưới cối mà khóc, nói với cả bến là bụi bay vào mắt.'],
        ['vetruongkhong', 'Vạch mới trên cột neo cao hơn vạch hôm qua một ngón tay. Ta khắc tên {ten} cạnh đó.'],
        ['toi', 'Đèn thì phải có người thắp mỗi đêm.'],
        ['vetruongkhong', 'Có rồi. Ông Mạc dạy, con bé Tiểu Vân chạy. Nó nói chân nó đi được xa hơn từ ghế ra bếp nhiều.'],
        ['ke', 'Đêm ấy, ở bốn đại lục bên dưới, nhiều người nhìn lên và cãi nhau xem trên trời vừa có thêm mấy ngôi sao.'],
      ],
    },
    tom: 'Bướm sao làm tổ trên đường khâu trời. Phải khiến nó chịu đi theo ngọn đèn, cả đàn cùng đi.',
    ket: 'Đàn bướm sao theo bốn ngọn đèn ra khơi mây. Đường khâu căng lại, gió về, đảo nổi lên.',
  },
  {
    id: 'tkp1',
    ten: 'Thuyền thiếu buồm',
    loai: 'phu',
    vung: 'troi',
    giao: 'dothienly',
    goals: [{ t: 'drop', la: 'van_sua', item: 'mang_sua', n: 8 }],
    thuong: { exp: 1200, coin: 620, dan: { tat_phong: 2 } },
    thoai: {
      giao: [
        ['dothienly', 'Thuyền ta bay bằng túi khí, mà túi thủng bảy lỗ. Ta vá bằng áo, giờ hết áo rồi. {Goi} thấy đấy.'],
        ['toi', 'Vá bằng gì thì kín?'],
        ['dothienly', 'Màng sứa mây. Mỏng, dai, không thấm khí. Tám tấm là đủ, còn thừa ta may lại cái áo.'],
      ],
      dang: [['dothienly', 'Sứa mây trôi quanh Trụy Tinh Cổ Điện. Tua nó tê tay, {goi} cắt phần chóp thôi.']],
      tra: [
        [
          'dothienly',
          'Kín rồi! Từ giờ {ten} đi thuyền ta không mất tiền. Trước giờ ta cũng chưa lấy của ai, nhưng nghe cho sướng.',
        ],
        ['dothienly', 'Áo mới của ta trong suốt, bà Cát bắt mặc thêm cái nữa bên trong.'],
      ],
    },
    tom: 'Túi khí của thuyền mây thủng bảy lỗ, Đỗ Thiên Lý vá hết cả áo.',
    ket: 'Thuyền mây kín khí, bay êm. Người lái có một cái áo mới hơi trong.',
  },
  {
    id: 'tkp2',
    ten: 'Đơn hàng đi lạc',
    loai: 'phu',
    vung: 'troi',
    giao: 'telaocuu',
    goals: [
      { t: 'collect', item: 'kien_muoi', n: 4, chu: 'Nhặt kiện hàng rơi trên Phi Bộc Phù Điền' },
      { t: 'kill', la: 'van_duong', n: 10 },
    ],
    thuong: { exp: 1200, coin: 760, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['telaocuu', 'Ta là lão cửu. {Goi} đừng hỏi tám người kia, mỗi người giữ một cửa hiệu, gặp nhau toàn nói chuyện nợ.'],
        ['telaocuu', 'Thuyền chở hàng nghiêng một cái, bốn kiện rơi xuống ruộng. Bầy dê mây tưởng cỏ, đứng canh không cho lấy.'],
        ['toi', 'Trong kiện có gì?'],
        ['telaocuu', 'Có muối. Nên ta mới nói, chúng nó không chịu đi đâu.'],
      ],
      dang: [['telaocuu', 'Bốn kiện, rải trên ruộng bậc thang. Linh dương thì phải đuổi bớt mười con mới tới gần được.']],
      tra: [
        ['telaocuu', 'Đủ bốn! Một kiện bị liếm mất góc. Thôi, ta ghi là hàng dùng thử.'],
        ['telaocuu', 'Lần sau ta gói muối riêng, để ngoài cùng, dán chữ: của dê.'],
      ],
    },
    tom: 'Bốn kiện hàng của Đa Bảo Các rơi xuống ruộng, bầy linh dương đứng canh vì trong đó có muối.',
    ket: 'Hàng về đủ, thiếu một góc. Bầy linh dương vẫn hay ra bến ngó thuyền.',
  },
  {
    id: 'tkp3',
    ten: 'Đe trên mây',
    loai: 'phu',
    vung: 'troi',
    giao: 'onlaodau',
    goals: [{ t: 'drop', la: 'loi_nhan', item: 'da_tu', n: 8 }],
    thuong: { exp: 1300, coin: 640, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['onlaodau', 'Rèn trên đảo nổi khổ lắm. Ta nện một búa, đảo lún một phân, cả bến chạy ra mắng.'],
        ['toi', 'Vậy ông rèn kiểu gì?'],
        ['onlaodau', 'Rèn khẽ. Mà rèn khẽ thì mười ngày xong cái đinh. Ta cần đá từ ở hồ sét kê dưới đe, đe sẽ tự nổi.'],
      ],
      dang: [['onlaodau', 'Tám viên đá từ, trên mình bọn thạch nhân ở Lôi Trì. Đừng cầm hai viên một tay, nó kẹp.']],
      tra: [
        ['onlaodau', 'Nghe này. Keng! Đấy, đảo không nhúc nhích. Ba năm nay ta mới được nện một búa cho ra búa.'],
        ['onlaodau', 'Có điều cái đe giờ hay trôi đi chơi. Tối ta phải buộc nó vào chân giường.'],
      ],
    },
    tom: 'Lão Ôn rèn đồ trên đảo nổi, mỗi búa đảo lún một phân. Cần đá từ kê dưới đe.',
    ket: 'Cái đe đã nổi, đảo thôi lún. Tối nào lão Ôn cũng phải buộc đe vào chân giường.',
  },
];

export const PHU_CHAU_PLACES: QuestPlaces = {
  pc_do: { spots: [{ id: 'cot_moc', x: 1010, y: 520, r: 44 }] },
  pc_ruong: {
    spots: [{ id: 'den_ruong', x: 1080, y: 224, r: 44, lua: 'tk5' }],
    pickups: [
      { item: 'kien_muoi', x: 430, y: 330, every: 8 },
      { item: 'kien_muoi', x: 700, y: 180, every: 8 },
      { item: 'kien_muoi', x: 640, y: 880, every: 8 },
      { item: 'kien_muoi', x: 1180, y: 860, every: 8 },
    ],
  },
  pc_dien: {
    spots: [
      { id: 'do_gio', x: 240, y: 715, r: 60 },
      { id: 'den_dien', x: 1090, y: 200, r: 44, lua: 'tk5' },
    ],
  },
  pc_loi: { spots: [{ id: 'den_loi', x: 640, y: 446, r: 44, lua: 'tk5' }] },
  pc_nhai: {
    spots: [
      { id: 'den_nhai', x: 500, y: 374, r: 40, lua: 'tk5' },
      { id: 'to_nga', x: 640, y: 236, r: 44 },
    ],
    doi: { viec: 'tk6', buoc: 3, f: 'p/to_nga', thanh: 'p/to_nga_bay' },
  },
};
