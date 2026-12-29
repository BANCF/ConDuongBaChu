// Chương năm ở Tinh Không Cổ Chiến Trường (T97, docs/104): chiến trường cổ tưởng quê nhà gọi về nên nghiêng xuống Việt Long Tinh. Tám việc chính, bốn việc phụ. Chỉ dữ liệu.
// Xong chương bốn ở Thượng Không Phù Châu và lên Hóa Thần là nhận được. {goi} là cách người nói gọi người chơi, {ten} là đạo hiệu. Mỗi câu tối đa 140 ký tự.
import type { Quest, QuestItem, QuestPlaces, RegionId } from '../../../types';

/** Mã vùng Tinh Không Cổ Chiến Trường. */
const VUNG_SAO: RegionId = 'sao';

export const TINH_KHONG_QUESTS: Quest[] = [
  {
    id: 'ct1',
    ten: 'Con tàu đang nghiêng',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'cohoaichu',
    sau: ['tk6'],
    lanLuot: true,
    goals: [
      {
        t: 'reach',
        spot: 'con_lac',
        chu: 'Xem quả lắc cân bằng treo giữa khoang Tàn Tinh Trạm',
        canh: [
          ['ke', 'Quả lắc đồng nặng cả trăm cân đang đứng lệch hẳn ba tấc về hướng tinh cầu bên dưới.'],
          ['ke', 'Sợi xích treo căng cứng, cứ cách mười nhịp thở lại kêu rít lên một tiếng rất trầm.'],
          ['toi', 'Cả mảnh chiến trường này đang chậm rãi trượt xuống Việt Long Tinh.'],
        ],
      },
      {
        t: 'talk',
        npc: 'thamdieu',
        thoai: [
          ['thamdieu', 'Sổ hạm chép ba nghìn năm nay quả lắc chưa từng lệch quá nửa phân, {goi} xem này.'],
          ['toi', 'Nó bắt đầu lệch từ hôm nào?'],
          ['thamdieu', 'Đúng đêm trời dưới vang một tiếng như dây đàn bật, rồi có đàn bướm sáng bay lên ngoài mây.'],
          ['toi', 'Tiếng dây đàn đó... là đường khâu trời của ta.'],
        ],
      },
      {
        t: 'reach',
        spot: 'bia_kiem',
        chu: 'Xem thanh cự kiếm cắm ở cửa Táng Giáp Nguyên',
        canh: [
          ['ke', 'Lưỡi kiếm gỉ cắm sâu vào đồng bằng như ngọn núi dẹt, trên sườn khắc hàng chữ mờ.'],
          ['ke', 'Đọc kỹ mới ra sáu chữ quân lệnh cũ: giữ neo, đừng quay đầu.'],
          ['toi', 'Cả nơi này vốn là một cái cọc neo. Giờ cọc neo lại đang nhổ rễ.'],
        ],
      },
    ],
    thuong: { exp: 5200, coin: 1800 },
    thoai: {
      giao: [
        ['cohoaichu', 'Lên được tới đây mà không trôi mất dép là khá lắm. Tiếc là {goi} chọn đúng lúc tàu ta nghiêng.'],
        ['toi', 'Tàu gãy đôi thế này vẫn nghiêng được sao?'],
        ['cohoaichu', 'Cả mảnh chiến trường này đang nghiêng về phía tinh cầu kia kìa. Ra giữa khoang xem quả lắc đi.'],
        ['cohoaichu', 'Xem xong thì hỏi bà Thẩm giữ sổ, rồi bước ra Táng Giáp Nguyên ngó thanh cự kiếm đầu đồng bằng.'],
      ],
      dang: [['cohoaichu', 'Quả lắc ở giữa khoang, bà Thẩm ngồi bên kệ sổ, còn thanh cự kiếm ở ngay cửa Táng Giáp Nguyên.']],
      tra: [
        ['cohoaichu', 'Vậy ra đêm đó ở dưới có người bật dây khâu trời, thả cả đàn bướm sáng ra ngoài mây.'],
        ['toi', 'Ta làm cả hai việc đó. Không ngờ làm xong lại kéo cả bãi chiến trường xuống đầu mình.'],
        ['cohoaichu', 'Đừng vội nhận lỗi. Nếu dây neo ngoài đồng bằng đứt thật, thì có người đang đứng giữ đầu dây kia.'],
        ['cohoaichu', 'Ra Táng Giáp Nguyên tìm lão Khâu Thất Kiếm đi. Lão thuộc tính từng mảnh sắt ở ngoài đó.'],
      ],
    },
    tom: 'Mảnh chiến trường cổ bắt đầu nghiêng về phía Việt Long Tinh đúng đêm đường khâu trời bật căng.',
    ket: 'Trên thanh cự kiếm ở Táng Giáp Nguyên khắc quân lệnh giữ neo. Cả nơi này vốn không trôi lạc.',
  },
  {
    id: 'ct2',
    ten: 'Người quên buông kiếm',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'khauthatkiem',
    tra: 'cohoaichu',
    sau: ['ct1'],
    goals: [
      { t: 'drop', la: 'toai_giap', item: 'manh_neo', n: 8 },
      {
        t: 'kill',
        la: 'kiem_chu',
        n: 1,
        canh: [
          ['ke', 'Kiếm Chủ cắm nửa cự kiếm xuống đất làm trụ. Vòng kiếm khí trên cổ khẽ nghiêng như gật đầu.'],
          ['ke', 'Từ thắt lưng giáp đen trượt xuống một sợi xích neo bạc còn nguyên vẹn, mát lạnh trong tay {ten}.'],
          ['toi', 'Ngài không định đánh xuống dưới. Ngài chỉ đang chờ lệnh thu quân.'],
        ],
      },
    ],
    thuong: { exp: 6800, coin: 2100, dan: { thanh_linh: 2, hoi_hon: 2 } },
    thoai: {
      giao: [
        ['khauthatkiem', 'Ông Cố sai {goi} ra hỏi dây neo à? Dây neo không đứt vì gỉ đâu, nó bị tháo ra đấy.'],
        ['toi', 'Ai lại tháo dây neo giữa tinh không?'],
        ['khauthatkiem', 'Đám giáp vỡ kia. Mấy hôm nay chúng lục tung đồng bằng tìm mảnh xích, như sắp nhổ neo chạy tàu.'],
        ['khauthatkiem', 'Lấy tám mảnh xích từ bọn Toái Giáp Khôi, rồi qua mặt vị Kiếm Chủ không đầu ở giữa đồng bằng.'],
      ],
      dang: [['khauthatkiem', 'Tám mảnh dây neo ở bọn Toái Giáp Khôi, còn sợi xích cái nằm ở chỗ Đoạn Nhẫn Kiếm Chủ.']],
      tra: [
        ['cohoaichu', 'Sợi xích neo sao còn sáng thế này mà vẫn không giữ nổi chiến trường. Lạ thật.'],
        ['toi', 'Đám giáp cổ không đánh vì hung dữ. Lão Khâu nói chúng tưởng sắp được nhổ neo.'],
        ['cohoaichu', 'Nhổ neo đi đâu? Tàu này gãy làm đôi cả vạn năm rồi, còn biển nào mà đi nữa.'],
        ['cohoaichu', 'Muốn biết mũi tàu đang quay về đâu thì phải sang Trầm Hạm Hải tìm tinh bàn của soái hạm cũ.'],
      ],
    },
    tom: 'Khâu Thất Kiếm thấy đám giáp cổ đang gom mảnh xích như chuẩn bị nhổ neo. Cần thu hồi Dây Neo Sao.',
    ket: 'Đã lấy được Dây Neo Sao từ Đoạn Nhẫn Kiếm Chủ. Dây neo không đứt mà có thứ khác đang kéo mũi tàu.',
  },
  {
    id: 'ct3',
    ten: 'Đèn hiệu giữa sương sao',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'cohoaichu',
    tra: 'nghiemtu',
    sau: ['ct2'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 6, stage: 1 },
      {
        t: 'talk',
        npc: 'nghiemtu',
        thoai: [
          ['nghiemtu', 'Lên Luyện Hư rồi à? Tốt, sương ở đây nuốt người Hóa Thần chỉ trong ba nhịp thở.'],
          ['toi', 'Ta cần tìm đài lái của con soái hạm đắm.'],
          ['nghiemtu', 'Muốn thấy đường thì phải gom lại ống kính đèn hiệu và tắt bớt mấy cái đèn loạn quanh đây đã.'],
        ],
      },
      { t: 'collect', item: 'den_ham', n: 4, chu: 'Nhặt ống kính đèn hiệu trôi ở Trầm Hạm Hải' },
      { t: 'kill', la: 'ham_dang', n: 10 },
    ],
    thuong: { exp: 11000, coin: 2600, dan: { hoi_xuan: 3 } },
    thoai: {
      giao: [
        ['cohoaichu', 'Sau Táng Giáp Nguyên là Trầm Hạm Hải. Sương sao dày như cháo, tàu đắm treo lơ lửng khắp trời.'],
        ['cohoaichu', 'Chưa tới Luyện Hư thì đừng bước vào, sương ép vỡ cả hộ thân linh khí đấy.'],
        ['cohoaichu', 'Nghiêm Tố Phong đang cắm chốt ở mép sương. {Goi} tới đó hỏi hắn đường vào xác soái hạm.'],
      ],
      dang: [['cohoaichu', 'Lên Luyện Hư Sơ kỳ rồi sang mép Trầm Hạm Hải tìm Nghiêm Tố Phong. Hắn hay cầm dây đo sương.']],
      tra: [
        ['nghiemtu', 'Bốn ống kính còn nguyên. Lắp vào đèn dẫn đường là sương tự rẽ ra một lối nhỏ.'],
        ['toi', 'Mấy cái đèn hiệu ở đây cứ chớp ba ngắn một dài mãi.'],
        ['nghiemtu', 'Tín hiệu hỏi tên tàu đấy. Xác soái hạm ở ngay phía trước rồi, mà hồn tàu vẫn đứng trên đài lái.'],
      ],
    },
    tom: 'Vào Trầm Hạm Hải tìm Nghiêm Tố Phong, gom ống kính đèn hiệu để mở lối tới xác soái hạm.',
    ket: 'Đèn dẫn đường đã sáng lại giữa biển sương sao, lộ ra mũi con soái hạm cổ phía trước.',
  },
  {
    id: 'ct4',
    ten: 'Tinh bàn nhớ nhà',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'nghiemtu',
    tra: 'thamdieu',
    sau: ['ct3'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'ham_linh',
        n: 1,
        canh: [
          ['ke', 'Bánh lái khổng lồ sau lưng Hạm Linh ngừng xoay. Thân tàu mục khẽ rên như gỗ già giãn ra.'],
          ['ke', 'Hộp đồng giữa đài lái bật nắp, để lộ một đĩa ngọc khắc tinh đồ vẫn ấm hơi tay.'],
          ['toi', 'Con tàu này chưa từng quên đường. Nó chỉ quên là mình đã chìm.'],
        ],
      },
      {
        t: 'reach',
        spot: 'dai_lai',
        chu: 'Xem bảng hải đồ khắc trên đài lái soái hạm cũ',
        canh: [
          ['ke', 'Mũi tên đồng trên mặt bàn không chỉ ra tinh không xa xôi. Nó quay ngược xuống đốm sáng xanh lam bên dưới.'],
          ['ke', 'Cạnh mũi tên khắc hai chữ nhỏ: hồi hương.'],
          ['toi', 'Không phải hỏng neo. Cả hạm đội đang tưởng quê nhà gọi về!'],
        ],
      },
    ],
    thuong: { exp: 14500, coin: 3100, dan: { tu_linh: 1, tat_phong: 2 } },
    thoai: {
      giao: [
        ['nghiemtu', 'Soái hạm nằm ngay cuối cầu xích. Trầm Uyên Hạm Linh giữ bánh lái từ ngày tàu gãy tới giờ.'],
        ['toi', 'Nó không cho ai đọc tinh bàn à?'],
        [
          'nghiemtu',
          'Ai bước lên boong mà không phải thuyền viên cũ là nó coi như cướp tàu. Lấy lõi tinh bàn về cho bà Thẩm xem.',
        ],
      ],
      dang: [['nghiemtu', 'Hạ Trầm Uyên Hạm Linh ở xác soái hạm, rồi xem kỹ bảng hải đồ khắc ngay trên đài lái.']],
      tra: [
        ['thamdieu', 'Hồi hương... Trời ơi, ta đọc sổ ba trăm năm mà không ghép hai chuyện lại với nhau!'],
        ['toi', 'Họ nghe tiếng dây khâu trời bật vang, lại thấy đàn bướm sao ấm hơi người bay lên...'],
        ['thamdieu', 'Nên cả mảnh chiến trường tưởng tinh cầu bên dưới đã thắng trận, thắp đèn gọi quân về nhà!'],
        ['thamdieu', 'Nhưng họ quên mất thân xác mình giờ là núi xương và sắt vụn. Về tới nhà là đè nát cả nhà.'],
        ['thamdieu', 'Cầm lấy Lõi Tinh Bàn này. Còn thứ đang kéo cả bãi tàu đi tới mỗi lúc một gần thì ở tận Cự Cốt Lĩnh.'],
      ],
    },
    tom: 'Vượt qua Trầm Uyên Hạm Linh trên xác soái hạm để lấy Lõi Tinh Bàn và xem hải đồ cổ.',
    ket: 'Sự thật lộ rõ: chiến trường cổ tưởng quê nhà gọi về nên tự nghiêng xuống, vô tình đe dọa Việt Long Tinh.',
  },
  {
    id: 'ct5',
    ten: 'Nhịp đập dưới lồng ngực đá',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'thamdieu',
    tra: 'phothanhcot',
    sau: ['ct4'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 7, stage: 1 },
      {
        t: 'talk',
        npc: 'phothanhcot',
        thoai: [
          ['phothanhcot', 'Lên Hợp Thể rồi mới chịu được uy áp ở dãy xương này. {Goi} tới vì nhịp rung phải không?'],
          ['toi', 'Đúng. Bà Thẩm nói thứ kéo cả chiến trường đi nằm ở đây.'],
          ['phothanhcot', 'Gom tám giọt tủy tinh để giữ ấm kinh mạch, rồi đặt tay lên xương ức trên dốc kia mà nghe.'],
        ],
      },
      { t: 'drop', la: 'tuy_hoa', item: 'tuy_tinh', n: 8 },
      {
        t: 'reach',
        spot: 'nguc_cot',
        chu: 'Nghe nhịp rung ở xương ức Cự Cốt Lĩnh',
        canh: [
          ['ke', 'Dưới lớp xương hóa thạch lạnh buốt có tiếng thình thịch rất chậm, nặng như tiếng chuông chìm đáy nước.'],
          ['ke', 'Mỗi lần tiếng ấy vang lên, cả dãy núi lại nhích về phía ánh sáng xanh của Việt Long Tinh thêm nửa tấc.'],
          ['toi', 'Người khổng lồ này... đang cố đứng dậy để đi về nhà.'],
        ],
      },
    ],
    thuong: { exp: 24000, coin: 3800, dan: { thach_phu: 2, thanh_linh: 2 } },
    thoai: {
      giao: [
        ['thamdieu', 'Tàu gãy không tự chạy được. Thứ đẩy cả chiến trường đi là dãy núi xương ở Cự Cốt Lĩnh.'],
        ['toi', 'Bộ xương người khổng lồ đó vẫn còn sống sao?'],
        [
          'thamdieu',
          'Chưa tới Hợp Thể thì đứng ngoài rìa cũng bị cốt uy đè khuỵu gối. Lên bậc rồi tìm Phó Thanh Cốt ở chân lĩnh.',
        ],
      ],
      dang: [
        ['thamdieu', 'Lên Hợp Thể Sơ kỳ, sang Cự Cốt Lĩnh gặp Phó Thanh Cốt. Bà ấy nghe mạch xương giỏi hơn nghe mạch người.'],
      ],
      tra: [
        ['phothanhcot', '{Goi} nghe thấy rồi chứ? Không phải tà khí, cũng không phải oán hận.'],
        ['phothanhcot', 'Đó là chấp niệm cuối cùng trước lúc ngã xuống: muốn nhìn xem tinh cầu sau lưng mình còn nguyên không.'],
        ['toi', 'Vậy đánh không xong, mà để ông ấy đứng dậy thì bên dưới tan tành.'],
        ['phothanhcot', 'Nên {goi} phải gặp tàn ý trong lồng ngực kia. Tàn ý đó không nghe lời người yếu đâu.'],
      ],
    },
    tom: 'Lên Hợp Thể, tới Cự Cốt Lĩnh cùng Phó Thanh Cốt tìm nguồn gốc nhịp rung kéo cả chiến trường.',
    ket: 'Nhịp đập trong lồng ngực bộ xương khổng lồ là chấp niệm muốn về xem quê nhà còn bình yên không.',
  },
  {
    id: 'ct6',
    ten: 'Báo tin bình yên',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'phothanhcot',
    tra: 'cohoaichu',
    sau: ['ct5'],
    lanLuot: true,
    goals: [
      { t: 'kill', la: 'cot_ve', n: 10 },
      {
        t: 'kill',
        la: 'cot_hon',
        n: 1,
        canh: [
          ['ke', 'Đạo Hồn hạ chiếc tù và xương xuống, đứng im nhìn {ten} rất lâu bằng đôi mắt không còn sắc khí.'],
          ['toi', 'Bên dưới vẫn còn thôn xóm, còn đèn sáng mỗi đêm, còn trẻ con thả diều ngoài mép mây.'],
          ['ke', 'Bóng người khổng lồ khẽ mỉm cười, đặt một miếng Tàn Cốt Ấn còn ấm vào tay {ten}, rồi tan thành sương trắng.'],
          ['ke', 'Dưới chân, nhịp rung của cả dãy núi dừng hẳn. Nhưng từ cuối chân trời bỗng nổ vang một tràng sấm xé tai.'],
        ],
      },
    ],
    thuong: { exp: 32000, coin: 4500, dan: { tu_linh: 2 } },
    thoai: {
      giao: [
        ['phothanhcot', 'Cự Cốt Đạo Hồn đang cầm chiếc tù và xương trên đỉnh xương ức. Đám thạch bộc vây kín lối lên.'],
        ['phothanhcot', 'Đánh cho tàn ý ấy dừng tay đã, rồi {goi} kể cho ông ấy nghe chuyện bên dưới bằng lời thật của mình.'],
        ['toi', 'Người đã chết vạn năm còn tin lời ta sao?'],
        ['phothanhcot', 'Tin chứ. Trên áo {goi} còn dính bụi mây và mùi khói bếp dưới đó, ông ấy ngửi là biết ngay.'],
      ],
      dang: [['phothanhcot', 'Dọn mười con Cự Cốt Thạch Bộc rồi lên đỉnh gặp Cự Cốt Đạo Hồn. Nhớ về báo ông Cố ngay khi xong.']],
      tra: [
        ['cohoaichu', 'Dừng rồi! Quả lắc vừa giật ngược về giữa khoang, làm ta đổ mất cả ấm trà!'],
        ['toi', 'Bộ xương đã yên, còn để lại Tàn Cốt Ấn này. Nhưng tiếng sấm vừa rồi ở đâu ra?'],
        ['cohoaichu', 'Đoạn Thiên Môn ở cuối chiến trường! Dừng tàu gấp quá, cánh cổng vỡ phía sau chịu giật không nổi nữa rồi!'],
        ['cohoaichu', 'Tia sét kiếp ở đó đang dựng cao gấp đôi mọi hôm. Lần này thì thật sự nguy rồi, {goi} à.'],
      ],
    },
    tom: 'Lên đỉnh Cự Cốt Lĩnh qua tay Cự Cốt Đạo Hồn, báo tin quê nhà bình yên để dãy xương thôi kéo chiến trường.',
    ket: 'Cự Cốt Đạo Hồn yên lòng trao Tàn Cốt Ấn, nhưng cú dừng đột ngột làm Đoạn Thiên Môn sắp vỡ chốt.',
  },
  {
    id: 'ct7',
    ten: 'Vết thương không khép',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'cohoaichu',
    tra: 'bangchuson',
    sau: ['ct6'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 8, stage: 1 },
      {
        t: 'reach',
        spot: 'khe_mon',
        chu: 'Xem chốt khóa nứt ở chân Đoạn Thiên Môn',
        canh: [
          ['ke', 'Hai nửa cánh cổng trời đứng sừng sững giữa lưới sét tím. Thanh chốt đồng giữa khe đã nứt thành mạng nhện.'],
          ['ke', 'Sét kiếp không hề nhắm vào Việt Long Tinh. Nó chỉ cuộn xoáy quanh khe cửa vỡ, bị thanh chốt ghìm chặt lấy.'],
          ['toi', 'Hóa ra sét kiếp ở đây là vết thương đóng chưa kín. Mà cái chốt sắp gãy rồi.'],
        ],
      },
      { t: 'drop', la: 'mon_khoi', item: 'da_chot', n: 8 },
    ],
    thuong: { exp: 52000, coin: 5600, dan: { tu_linh: 2, bao_linh: 2 } },
    thoai: {
      giao: [
        ['cohoaichu', 'Đoạn Thiên Môn là nơi sét kiếp không bao giờ tắt. Dưới Độ Kiếp mà bước vào là thành tro ngay ở bậc cửa.'],
        ['toi', 'Chốt cửa đó giữ cái gì?'],
        [
          'cohoaichu',
          'Ta cũng chưa từng dám lại gần quá trăm bước. {Goi} lên Độ Kiếp rồi ra xem tận mắt, tiện nhặt đá cổng về cho lão Bàng.',
        ],
      ],
      dang: [
        ['cohoaichu', 'Lên Độ Kiếp Sơ kỳ rồi vào Đoạn Thiên Môn xem chốt khóa nứt, lấy tám mảnh đá cổng từ Toái Môn Lôi Vệ.'],
      ],
      tra: [
        ['bangchuson', 'Chốt cổng trời rạn tới tận lõi rồi à? Hèn gì mấy đêm nay vách tàu cứ rung bần bật.'],
        ['toi', 'Ta có Dây Neo Sao, Lõi Tinh Bàn, Tàn Cốt Ấn, thêm tám mảnh đá cổng nhiễm sét này.'],
        ['bangchuson', 'Bốn thứ đó ghép lại thì đúc được một thanh Chốt Tinh Không mới! Sắt thường vào đó chảy trong nửa giây.'],
        ['bangchuson', 'Để lò cho ta. Đêm nay ta đốt hết nửa kho than, gõ một món để đời cho {goi} mang đi đóng cửa trời.'],
      ],
    },
    tom: 'Lên Độ Kiếp, vào Đoạn Thiên Môn xem nguyên nhân sét kiếp không tắt và gom mảnh đá cổng cho Bàng Chú Sơn.',
    ket: 'Sét kiếp là vết thương trận cổ bị thanh chốt nứt ghìm lại. Bàng Chú Sơn nhận đúc Chốt Tinh Không mới.',
  },
  {
    id: 'ct8',
    ten: 'Đóng chốt cửa trời',
    loai: 'chinh',
    vung: VUNG_SAO,
    giao: 'bangchuson',
    tra: 'cohoaichu',
    sau: ['ct7'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 8, stage: 3 },
      {
        t: 'kill',
        la: 'mon_tuong',
        n: 1,
        canh: [
          ['ke', 'Môn Tướng không tan biến. Hai nửa cổng đá sau lưng nó hạ chậm xuống, tiếng sấm gầm dịu thành tiếng rì rầm.'],
          ['ke', 'Nó tự tay rút thanh chốt cũ đã nứt vỡ khỏi ngực mình, cúi đầu nhường khoảng trống giữa khe cửa cho {ten}.'],
          ['toi', 'Vạn năm gác cửa một mình, vất vả cho ngài rồi.'],
        ],
      },
      {
        t: 'reach',
        spot: 'chot_mon',
        chu: 'Đóng Chốt Tinh Không vào giữa Đoạn Thiên Môn',
        canh: [
          [
            'ke',
            'Chốt Tinh Không trượt vào khe đá, khớp một tiếng gọn gàng. Sét tím thu lại thành vành sáng lam lặng lẽ quanh cổng.',
          ],
          [
            'ke',
            'Gió sao thổi ngược ra ngoài. Qua khoảng trống phía bên kia cánh cổng, vô số đốm sao xa lạ sáng rõ hơn bao giờ hết.',
          ],
          ['toi', 'Hóa ra ngoài Việt Long Tinh, bầu trời vẫn còn dài lắm.'],
        ],
      },
    ],
    thuong: { exp: 75000, coin: 7500, dan: { tu_linh: 3, bao_linh: 2, hoi_xuan: 4 } },
    thoai: {
      giao: [
        ['bangchuson', 'Chốt Tinh Không xong rồi đây! Gõ sứt mất hai cái búa, nhưng cầm mát tay lắm, {goi} thử đi.'],
        ['toi', 'Chỉ cần cắm vào khe cửa là xong chứ?'],
        [
          'bangchuson',
          'Dễ thế thì ta tự đi rồi. Kẻ gác cổng sinh ra từ kiếp lôi sẽ không giao chốt cho người không chịu nổi sét đâu.',
        ],
        ['bangchuson', 'Phải tới Độ Kiếp Hậu kỳ mới đỡ nổi tay nó. Hạ được Kiếp Lôi Môn Tướng thì đóng chốt ngay giữa cổng.'],
      ],
      dang: [
        [
          'bangchuson',
          'Độ Kiếp Hậu kỳ mới nên vào gặp Kiếp Lôi Môn Tướng. Nó chịu nhường thì đóng Chốt Tinh Không ngay giữa cổng.',
        ],
      ],
      tra: [
        [
          'cohoaichu',
          'Sấm tắt rồi. Quả lắc đứng im phăng phắc như đóng đinh. Bảy đời hạm trưởng, tới đời ta mới được thấy cảnh này.',
        ],
        ['toi', 'Mảnh chiến trường giờ sẽ neo yên ngoài rìa tinh không. Không rơi xuống, cũng không trôi đi mất.'],
        ['cohoaichu', 'Vậy trạm này thành tiền đồn rồi! Chẳng uổng công ông cố ta giữ cái xác tàu gãy này suốt từng ấy năm.'],
        [
          'cohoaichu',
          'Nghe nói qua khe Đoạn Thiên Môn nhìn thấy nhiều sao lạ lắm. Khi nào {ten} định đi xa hơn, nhớ ghé chào ta một câu.',
        ],
        [
          'ke',
          'Đêm ấy, trên nóc Tàn Tinh Trạm, ngọn hải đăng mới sáng lên một chấm lam nhỏ, lặng lẽ soi xuống biển mây bên dưới.',
        ],
      ],
    },
    tom: 'Cầm Chốt Tinh Không lên Đoạn Thiên Môn, vượt qua Kiếp Lôi Môn Tướng và đóng lại chốt cửa trời.',
    ket: 'Chốt cửa trời đã khép, sét kiếp lắng thành vành sáng lam, chiến trường neo vững ngoài rìa trời.',
  },
  {
    id: 'ctp1',
    ten: 'Chuột ăn mất đinh tán',
    loai: 'phu',
    vung: VUNG_SAO,
    giao: 'bangchuson',
    goals: [
      { t: 'drop', la: 'tinh_thu', item: 'rang_thep', n: 8 },
      { t: 'kill', la: 'tan_kiem', n: 8 },
    ],
    thuong: { exp: 4200, coin: 1600, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['bangchuson', 'Đêm qua {goi} có nghe tiếng gió rít ở mạn khoang không? Bọn chuột sao lại mò vào gặm mất đinh tán rồi!'],
        ['toi', 'Chuột mà ăn cả đinh tàu?'],
        [
          'bangchuson',
          'Ăn ngon là đằng khác! Kiếm cho ta tám cái răng thép của chúng về đúc lại đinh, tiện đuổi bớt mấy lưỡi kiếm gãy ngoài cửa.',
        ],
      ],
      dang: [
        ['bangchuson', 'Ngoài Táng Giáp Nguyên đầy Thực Thiết Tinh Thử và Tàn Kiếm Phi Hồn. Đủ tám răng, dọn tám kiếm là xong.'],
      ],
      tra: [
        ['bangchuson', 'Răng cứng hơn cả thép lò ta luyện! Bọn chuột này ăn tạp mà biết chọn hàng thật.'],
        ['bangchuson', 'Đóng xong hàng đinh này rồi ta bịt luôn ống thông gió. Đêm nay cả trạm hết nghe gió hú.'],
      ],
    },
    tom: 'Chuột ăn thép mò vào gặm đinh tán của Tàn Tinh Trạm. Bàng Chú Sơn cần răng thép đúc lại đinh.',
    ket: 'Hàng đinh mới đóng bằng răng chuột sao chắc nịch, khoang tàu hết gió lùa.',
  },
  {
    id: 'ctp2',
    ten: 'Kiện hàng lạc giữa sương',
    loai: 'phu',
    vung: VUNG_SAO,
    giao: 'tavanloi',
    goals: [
      { t: 'collect', item: 'hom_sao', n: 4, chu: 'Nhặt hòm hàng lạc trôi ở Trầm Hạm Hải' },
      { t: 'kill', la: 'tinh_ngu', n: 10 },
    ],
    thuong: { exp: 9000, coin: 2400, dan: { tat_phong: 2 } },
    thoai: {
      giao: [
        ['tavanloi', 'Nói nhỏ thôi nhé {goi}: tàu ta bị đàn cá sao húc thủng mạn, bốn hòm hàng trôi tuột vào Trầm Hạm Hải rồi.'],
        ['toi', 'Trong hòm có linh bảo quý gì không?'],
        ['tavanloi', 'Quý lắm! Sổ nợ của tổng bộ, bàn tính gỗ trầm và hai chục cân trà khô. Mất sổ nợ thì ta khỏi dám về luôn.'],
      ],
      dang: [
        [
          'tavanloi',
          'Bốn hòm hàng trôi quanh xác tàu ở Trầm Hạm Hải. Đuổi hộ ta mười con Vụ Hải Tinh Ngư, chúng thích cạ vào hòm lắm.',
        ],
      ],
      tra: [
        ['tavanloi', 'Đủ cả bốn! Trà còn khô nguyên, còn sổ nợ... hơi nhòe vài trang. Mà nhòe mấy trang nợ của ta, cũng đỡ.'],
        ['tavanloi', 'Đa tạ {goi}! Lần sau qua quầy nhớ nhắc tên {ten}, ta pha trà mời không tính tiền nước sôi.'],
      ],
    },
    tom: 'Bốn hòm sổ sách và trà khô của Tạ Vạn Lợi rơi xuống Trầm Hạm Hải sau khi tàu bị cá sao húc.',
    ket: 'Bốn hòm hàng đã về quầy Đa Bảo Các, trà còn thơm và vài trang sổ nợ đã kịp nhòe.',
  },
  {
    id: 'ctp3',
    ten: 'Chén thuốc giữa đống xương',
    loai: 'phu',
    vung: VUNG_SAO,
    giao: 'phothanhcot',
    goals: [
      { t: 'drop', la: 'cot_ung', item: 'long_cot', n: 8 },
      { t: 'collect', item: 'thao_cot', n: 4, chu: 'Hái cỏ xương trắng trong khe đá Cự Cốt Lĩnh' },
    ],
    thuong: { exp: 19000, coin: 3400, dan: { thach_phu: 2 } },
    thoai: {
      giao: [
        ['phothanhcot', 'Người sống lâu ở Tàn Tinh Trạm hay bị lạnh tới tận xương. Ta đang nấu một mẻ thuốc trừ hàn cho họ.'],
        ['toi', 'Trên núi xương này cũng có cỏ thuốc sao?'],
        [
          'phothanhcot',
          'Chỗ nào từng có người ngã xuống vì bảo vệ kẻ khác thì cỏ vẫn mọc được. {Goi} hái giúp ta bốn khóm, kèm tám lông cốt ưng.',
        ],
      ],
      dang: [
        [
          'phothanhcot',
          'Cỏ xương trắng mọc trong khe sườn ở Cự Cốt Lĩnh, còn lông lấy từ Thực Tủy Cốt Ưng. Nhẹ tay kẻo gãy rễ nhé.',
        ],
      ],
      tra: [
        ['phothanhcot', 'Cỏ tươi lắm, rễ còn nguyên đất trắng. Lông ưng này lót áo cho ông Cố thì mùa lạnh khỏi ho.'],
        ['phothanhcot', 'Đa tạ {goi}. Nhờ {goi} mà nồi thuốc đêm nay ở trạm có mùi cỏ chứ không chỉ có mùi sắt gỉ.'],
      ],
    },
    tom: 'Phó Thanh Cốt cần cỏ xương trắng và lông cốt ưng ở Cự Cốt Lĩnh để nấu thuốc trừ hàn cho trạm.',
    ket: 'Thuốc trừ hàn đã nấu xong, cả khoang Tàn Tinh Trạm tối ấy thoang thoảng mùi cỏ núi.',
  },
  {
    id: 'ctp4',
    ten: 'Ngọn đèn chỉ đường về',
    loai: 'phu',
    vung: VUNG_SAO,
    giao: 'chutieu',
    goals: [
      { t: 'drop', la: 'kiep_diep', item: 'phan_loi', n: 8 },
      { t: 'kill', la: 'thien_khao', n: 8 },
    ],
    thuong: { exp: 42000, coin: 4800, dan: { bao_linh: 2 } },
    thoai: {
      giao: [
        ['chutieu', '{Goi} ơi, em sửa xong ngọn hải đăng trên nóc trạm rồi, chỉ thiếu bột sáng để thắp suốt trăm năm thôi!'],
        ['toi', 'Thứ bột sáng đó tìm ở đâu?'],
        [
          'chutieu',
          'Phấn cánh của Kiếp Hỏa Tinh Điệp bên Đoạn Thiên Môn ấy. Mà bọn Lôi Khuyển ở đó ghét đèn lắm, thấy ai cầm hộp sáng là lao vào!',
        ],
      ],
      dang: [
        ['chutieu', 'Tám nắm phấn cánh từ Kiếp Hỏa Tinh Điệp và dọn tám con Đoạn Môn Lôi Khuyển bên Đoạn Thiên Môn nha {goi}!'],
      ],
      tra: [
        ['chutieu', 'Oa, sáng quá! Bỏ vào chụp kính là từ Đoạn Tinh Nhai nhìn lên thấy rõ như ngôi sao xanh luôn!'],
        ['chutieu', 'Từ nay ai lên tinh không cũng thấy đường về trạm. Em khắc tên {ten} ngay dưới chân đèn rồi đấy!'],
      ],
    },
    tom: 'Chu Tiểu Tinh cần phấn cánh Kiếp Hỏa Tinh Điệp ở Đoạn Thiên Môn để thắp ngọn hải đăng trên nóc trạm.',
    ket: 'Ngọn hải đăng trên Tàn Tinh Trạm sáng rực ánh lam, soi rõ lối về cho mọi tu sĩ từ Đoạn Tinh Nhai.',
  },
];

/** Món nhiệm vụ riêng của chương năm; sẽ gộp vào QUEST_ITEMS ở src/data/nhiem-vu.ts. */
export const TINH_KHONG_ITEMS: Record<string, QuestItem> = {
  manh_neo: { n: 'mảnh dây neo sao', c: '#d8c898', ic: 'i/seal', s: 0.65 },
  den_ham: { n: 'ống kính đèn hiệu', c: '#8ce0ff', ic: 'i/pearl', s: 0.72 },
  tuy_tinh: { n: 'giọt tủy tinh', c: '#9af4c8', ic: 'i/crystal', s: 0.68 },
  da_chot: { n: 'mảnh đá cổng', c: '#b8a8ff', ic: 'i/salt', s: 0.72 },
  rang_thep: { n: 'răng thép chuột sao', c: '#c8d4e0', ic: 'i/fang', s: 0.65 },
  hom_sao: { n: 'hòm hàng lạc', c: '#e8c488', ic: 'p/vbasket', s: 0.95 },
  long_cot: { n: 'lông cốt ưng', c: '#ede4d0', ic: 'i/feather', s: 0.75 },
  thao_cot: { n: 'cỏ xương trắng', c: '#d8f4e4', ic: 'p/orchid', s: 0.95 },
  phan_loi: { n: 'phấn cánh kiếp lôi', c: '#c89cff', ic: 'i/trophies15', s: 0.7 },
};

/** Chỗ phải tới và món nhặt của chương năm, khớp tọa độ đất khô trong cong-cu/hinh/khu_tinh_khong.py. */
export const TINH_KHONG_PLACES: QuestPlaces = {
  ct_tram: {
    spots: [{ id: 'con_lac', x: 600, y: 480, r: 46 }],
  },
  ct_giap: {
    spots: [{ id: 'bia_kiem', x: 370, y: 265, r: 52 }],
  },
  ct_ham: {
    spots: [{ id: 'dai_lai', x: 1125, y: 345, r: 54 }],
    pickups: [
      { item: 'den_ham', x: 250, y: 225, every: 8 },
      { item: 'den_ham', x: 635, y: 485, every: 8 },
      { item: 'den_ham', x: 1005, y: 765, every: 8 },
      { item: 'den_ham', x: 965, y: 385, every: 8 },
      { item: 'hom_sao', x: 215, y: 650, every: 8 },
      { item: 'hom_sao', x: 555, y: 575, every: 8 },
      { item: 'hom_sao', x: 1080, y: 825, every: 8 },
      { item: 'hom_sao', x: 1150, y: 485, every: 8 },
    ],
  },
  ct_cot: {
    spots: [{ id: 'nguc_cot', x: 665, y: 465, r: 52 }],
    pickups: [
      { item: 'thao_cot', x: 210, y: 320, every: 8 },
      { item: 'thao_cot', x: 220, y: 740, every: 8 },
      { item: 'thao_cot', x: 840, y: 895, every: 8 },
      { item: 'thao_cot', x: 1060, y: 460, every: 8 },
    ],
  },
  ct_mon: {
    spots: [
      { id: 'khe_mon', x: 600, y: 355, r: 48 },
      { id: 'chot_mon', x: 600, y: 200, r: 48 },
    ],
    doi: { viec: 'ct8', buoc: 3, f: 'p/khe_troi', thanh: 'p/khe_troi_khau' },
  },
};
