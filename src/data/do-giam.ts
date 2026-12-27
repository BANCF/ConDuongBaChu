// Đồ giám yêu thú (T25, docs/33 mục 5): lời ghi chép của Văn Tử Kính. Mỗi loài ba dòng, mở dần khi hạ đủ số con.
// Mã là `loai` trong quai.ts, hoặc `đại lục.kiểu quái` với quái thường của vùng.

import { NOTES_HAU_KY } from './do-giam-hau-ky';
import { NOTES_HOA_THAN } from './do-giam-hoa-than';
import { NOTES_KIM_DAN } from './do-giam-kim-dan';
import { NOTES_NGUYEN_ANH } from './do-giam-nguyen-anh';

/** Hạ đủ chừng này con thì mở dòng tập tính, dòng cách đánh, dòng chuyện kể */
export const BOOK_STEPS = [10, 50, 200] as const;
/** Trùm lớn hiếm gặp nên mốc thấp hơn */
export const BOOK_STEPS_BOSS = [1, 3, 10] as const;

export const BEAST_NOTES: Record<string, readonly [string, string, string]> = {
  'tuyet.da': [
    'Đi ba bốn con một đàn, con gầy đi trước dò đường, con béo đi sau ăn trước.',
    'Trước khi vồ nó hạ thấp vai một nhịp. Bước sang ngang đúng nhịp đó là nó hụt.',
    'Trẻ con Tuyết Khê Thôn nhặt nanh sói rụng xâu thành vòng, đeo cho bớt sợ đêm.',
  ],
  'tuyet.truc': [
    'Đá núi ngấm linh khí lâu ngày thì đứng dậy. Nó không ăn, chỉ canh chỗ nó từng nằm.',
    'Tay nặng nên giậm rất chậm. Đợi nó giậm xong rồi vào đánh, đừng tham thêm một nhát.',
    'Có con khôi đứng im trên đồi mười năm, chim làm tổ trên vai. Ta đi vòng, không nỡ gọi dậy.',
  ],
  tuyet_vien: [
    'Lông dày, tính nóng, thích ném băng hơn thích ăn. Con đầu đàn luôn đứng chỗ cao nhất.',
    'Nó đấm hai nhịp, nhịp sau xa hơn nhịp trước. Lùi một lần chưa đủ đâu.',
    'Người săn kể có con vượn trả lại cái nỏ rơi, đặt ngay ngắn trước lều rồi mới bỏ đi.',
  ],
  u_hon: [
    'Hồn người lạc trong bão tuyết, cứ trôi theo hướng gió, gặp người sống thì tưởng là đường về.',
    'Bóng nó bắn từ xa, thân lại mỏng. Áp sát thật nhanh thì nó tan trước khi kịp quay mặt.',
    'Nhà cuối thôn treo đèn trước cửa mỗi đêm bão. Từ ngày có đèn, u hồn không tới gần nữa.',
  ],
  soi_dau_dan: [
    'Sói thường nghe tiếng nó tru là xúm lại. Nó hạ được một con mồi thì để cả đàn ăn trước.',
    'Đừng đánh con vua khi đàn còn đông. Dọn đàn trước, nó sẽ tự bước ra.',
    'Vết sẹo trên mắt nó do Bạch Hổ để lại. Nó là con sói duy nhất dám lên nhai rồi về được.',
  ],
  'tuyet.den': [
    'Gương băng trong động soi mãi một mình nên sinh ý, bắt chước mặt người đứng trước nó.',
    'Nó bắn tia thẳng theo mặt gương. Đi vòng quanh, đừng đi lùi.',
    'Ta soi thử một lần. Trong gương ta trẻ hơn mười tuổi, và trông có vẻ không tin ta lắm.',
  ],
  thach_su: [
    'Sư tử đá giữ cửa động. Ban ngày ngồi im, có hơi người mới chớp mắt.',
    'Nó lao rất thẳng và không biết rẽ. Để nó húc vào vách rồi hãy vào đánh.',
    'Dưới chân nó có khắc tên người thợ. Thợ mất ba trăm năm rồi, nó vẫn canh cửa đợi ông.',
  ],
  ngo_cong: [
    'Sống trong khe băng, trăm chân mà chạy không một tiếng động. Thấy một con là có cả ổ.',
    'Nó yếu nhưng nhanh. Đừng đuổi theo, đứng yên cho nó tự chạy vào lưỡi kiếm.',
    'Vỏ nó phơi khô nghiền ra trị được tê cóng. Người đầu tiên dám thử chắc phải lạnh lắm.',
  ],
  bach_ho: [
    'Linh thú giữ phương tây bắc đại lục. Nó gầm một tiếng, tuyết trên nhai lở suốt nửa canh giờ.',
    'Trước khi vồ, vạch sáng hiện dưới đất. Tin cái vạch, đừng tin con mắt.',
    'Nó chưa từng xuống núi hại người. Phải có chuyện gì khiến nó sợ, nó mới giận như thế.',
  ],
  vu_ho: [
    'Cáo trong sương, có ba cái bóng mà chỉ một cái thật. Cái thật là cái không nhìn ngươi.',
    'Nó hiện ra là lao ngay. Nghe tiếng chuông sương thì chuẩn bị lướt.',
    'Nó tha đi của ta một cây bút, ba hôm sau trả lại một cành mai. Coi như huề.',
  ],
  tung_yeu: [
    'Cây tùng già đủ trăm tuổi, rễ nhấc khỏi tuyết mà đi. Đi chậm, nhưng không quên đường.',
    'Rễ nó quật thành vòng quanh gốc. Đứng ngoài vòng, đợi nó cắm rễ lại.',
    'Đốt nó thì thơm mùi nhựa cả khu rừng. Ta vẫn mong không ai phải đốt nó.',
  ],
  'truc.da': [
    'Bọ ngựa cao ngang vai người, đứng lẫn trong trúc cả ngày để đợi một nhịp gió.',
    'Hai lưỡi hái chém chéo nhau. Chui vào giữa thì chết, bước ra bên sườn thì sống.',
    'Con cái ăn con đực, sách nào cũng chép vậy. Ta ngồi xem ba ngày, thấy chúng chỉ ăn châu chấu.',
  ],
  'truc.truc': [
    'Cụm trúc già kết thành hình người. Đứng gần nghe tiếng lóng trúc gõ vào nhau như nói chuyện.',
    'Nó giậm cho măng trồi lên quanh mình. Thấy đất nứt thì bước ra, đừng nhảy qua.',
    'Sổ ghi: từ đầu mùa, trúc tinh đều dời về một hướng, tránh xa đầm nước. Chưa rõ vì sao.',
  ],
  thanh_ho: [
    'Cáo lông xanh, chạy trong trúc thì chỉ thấy lá động. Rất thích gà của bác thợ săn.',
    'Nó cắn rồi chạy ngay. Đánh lúc nó quay lưng, đừng đánh lúc nó nhe răng.',
    'Đêm rằm chúng ngồi thành vòng nhìn trăng, không con nào kêu. Ta cũng ngồi, cũng không nói gì.',
  ],
  duong_lang_vuong: [
    'Bọ ngựa sống qua mười lần lột vỏ. Vỏ cũ của nó còn cứng hơn giáp của ta.',
    'Nó chém liền ba nhát rồi mới nghỉ. Đếm đủ ba hãy vào.',
    'Có người đo vết chém nó để lại trên đá, sâu đúng một tấc, trăm vết như một.',
  ],
  'truc.den': [
    'Đèn lồng cũ của nhà hoang, lửa bên trong tự cháy, mặt giấy tự nhăn thành mặt quỷ.',
    'Lửa nó bay chậm nhưng dai. Đi ngang, đừng chạy thẳng về phía trước nó.',
    'Ta thổi tắt được một cái. Bên trong có mẩu giấy trẻ con viết: xin cho cha về sớm.',
  ],
  bich_ngo: [
    'Rết xanh ăn nấm độc mà lớn, vảy sáng như ngọc. Sáng càng đẹp thì càng độc.',
    'Nó bò theo đường cong. Đứng yên chờ nó tới sát rồi đánh, trúng cả thân.',
    'Liễu Thư Hiên ở Tàng Kinh Các xin mười cái vảy làm mực. Mực ấy đêm tối vẫn đọc được.',
  ],
  co_moc_yeu: [
    'Cổ thụ trong khư mục ruỗng từ ruột, thứ đang cử động là cái rỗng bên trong.',
    'Đòn nặng, tay chậm, lại rất sợ lửa. Có Hỏa linh căn thì coi như gặp may.',
    'Đếm vòng thân cây được một ngàn hai trăm năm. Nó đã thấy cả thời khư này còn là thành.',
  ],
  thuong_long: [
    'Rồng xanh nằm dưới đầm, thở một hơi là sương phủ mười dặm. Vảy nó mọc rêu.',
    'Khi nó lặn, bóng nước hiện trước, thân lên sau. Nhìn nước, đừng nhìn trời.',
    'Người xưa cúng nó cầu mưa. Giờ không ai cúng, nó vẫn cho mưa, chắc là quen rồi.',
  ],
  chieu_hon: [
    'Hồn trong chiểu cầm đèn lân tinh dẫn người đi lạc xuống bùn. Đừng đi theo đèn nào cả.',
    'Chờ nó bắn hết loạt rồi áp sát. Chân trong bùn thì đừng cố né, bước ra đất cứng trước.',
    'Có người theo đèn mà ra được khỏi chiểu. Vậy là trong chúng cũng có kẻ dẫn đúng đường.',
  ],
  dam_vien: [
    'Vượn lội bùn, bùn khô trên lông thành giáp. Càng già càng dày, càng dày càng lười.',
    'Đánh cho bùn rơi trước, rơi hết bùn thì nó đau như ai. Đòn nặng làm việc đó rất nhanh.',
    'Nó xoa bùn lên vết thương của con non. Ta học theo, thấy công hiệu thật.',
  ],
  'viem.da': [
    'Bọ cạp uống dung nham, đuôi lúc nào cũng nhỏ lửa. Nằm dưới cát chỉ thò mỗi hai mắt.',
    'Nó đâm đuôi xa hơn ngươi tưởng nửa bước. Vậy nên hãy lùi nhiều hơn ngươi tưởng nửa bước.',
    'Dân trấn nướng bánh trên vỏ bọ cạp vừa chết. Ta ăn thử, hơi cay.',
  ],
  'viem.truc': [
    'Mặt đỏ, nanh trắng, đi một mình giữa trưa. Kẻ nào đứng bóng được với nó là kẻ khỏe.',
    'Trước khi đập nó hít vào thật sâu. Nghe tiếng hít thì lướt.',
    'Nó không đánh người đang quỳ. Các lữ khách truyền tai nhau mẹo ấy, nhưng không ai thử hai lần.',
  ],
  xich_lang: [
    'Sói sa mạc chạy suốt ngày không uống. Chúng theo đoàn buôn không vì đói, mà vì bóng râm.',
    'Đông và nhanh, hay đánh từ sau lưng. Tựa vào vách đá thì bớt được một nửa số răng.',
    'Mã Tam Lộ chừa nước cho chúng ở giếng thứ ba. Từ đó đoàn xe ấy ít mất lạc đà nhất.',
  ],
  hat_vuong: [
    'Bọ cạp chúa, giáp đỏ như đồng nung. Hang của nó ấm nên cả bầy kéo tới ngủ nhờ.',
    'Hai càng khép lại rồi đuôi mới đâm. Đứng sát hông nó, chỗ ấy cả càng lẫn đuôi đều không tới.',
    'Vỏ nó rèn giáp thì tốt, nhưng thợ rèn nào cũng kêu: cứng đến mức hỏng ba cái búa.',
  ],
  'viem.den': [
    'Lồng đèn của thành cổ, lửa cháy từ ngày thành bị cát chôn, tới nay chưa tắt.',
    'Ba đốm lửa bay ra hình quạt. Đứng giữa hai đốm là an toàn nhất.',
    'Đi theo hàng đèn này sẽ tới được chợ cũ. Quầy hàng còn nguyên, chỉ thiếu người.',
  ],
  sa_thi: [
    'Lính của thành cổ, cát lấp mà vẫn đứng đúng hàng. Hiệu lệnh cuối cùng chắc là: giữ.',
    'Giáo nó đâm thẳng và rất dài. Đi chéo vào, đừng lùi thẳng ra.',
    'Ta đọc được tên trên thẻ bài một người. Đọc to lên, hắn hạ giáo xuống một lúc.',
  ],
  thach_ve: [
    'Tượng canh cổng thành, mỗi con chỉ quay được một hướng. Thợ xưa tiết kiệm từng khớp đá.',
    'Đánh từ sau lưng thì nó xoay rất lâu. Đừng đứng trước mặt nó mà nói chuyện.',
    'Trong ngực nó có một viên ngọc còn ấm. Lấy ngọc ra thì nó ngủ, ta không lấy.',
  ],
  chu_tuoc: [
    'Chim lửa trên đài cao, lông rơi xuống cát thì cát thành lưu ly. Trấn dân nhặt lưu ly mà bán.',
    'Nó lượn một vòng trước khi bổ xuống. Dùng vòng lượn ấy mà uống thuốc.',
    'Cứ trăm năm nó tự đốt mình một lần. Lần này lửa tới sớm, có kẻ đã chọc vào tổ.',
  ],
  sa_yeu: [
    'Gió mài đá lâu ngày thành hình, cát là thịt, gió là xương. Lặng gió thì nó nằm xuống.',
    'Nó xoay cát làm mờ mắt rồi mới bắn. Đứng sau cột đá mà đợi nó xoay xong.',
    'Nghe kỹ thấy trong gió có tiếng sáo. Người thổi sáo mất rồi, gió còn nhớ bài.',
  ],
  'dao.da': [
    'Lợn rừng ăn vỏ hàu, da kết một lớp sắt gỉ. Phá ruộng khoai giỏi hơn đánh nhau.',
    'Nó cào đất ba cái rồi mới húc. Cào tới cái thứ ba thì tránh.',
    'Ngư dân bảo nó biết bơi. Ta thấy tận mắt, dáng bơi rất đàng hoàng.',
  ],
  'dao.den': [
    'Bạch tuộc tím lên bờ kiếm ăn lúc nước rút, tám vòi mỗi vòi nghĩ một chuyện.',
    'Mực phun chậm mà rộng. Tới sát thân nó thì mực không phun tới.',
    'Hà Vân Cửu nuôi một con nhỏ trong chum. Nó mở nắp chum ra chơi rồi tự về ngủ.',
  ],
  chuong_vuong: [
    'Chương yêu dưới đáy sâu, chỉ lên khi biển động. Mắt to bằng cái nón.',
    'Nó gọi đàn con rồi núp phía sau. Bỏ đàn con đó, đánh thẳng vào nó.',
    'Vòi nó có một vết buộc dây cũ. Hồi nhỏ chắc từng là bạn của ai đó trên thuyền.',
  ],
  'dao.truc': [
    'Người chết đuối ngâm trong nước lạnh trăm năm. Cứng đơ, đi bằng cách nhảy.',
    'Nhảy tới là vồ, vồ xong thì đứng im một nhịp dài. Nhịp ấy là của ngươi.',
    'Trong túi áo hắn còn vé thuyền. Ta gửi trả về Trầm Chu Loan, đặt lên mũi con tàu cũ.',
  ],
  thuy_kinh: [
    'Mặt nước yên quá lâu thì có thứ nhìn lại. Nó mượn mặt người soi nước lần cuối.',
    'Tia nước của nó bật vào vách rồi quay lại. Đứng chỗ trống mà đánh.',
    'Các cô gái trong thôn kiêng soi nước lúc chạng vạng. Kiêng như vậy là đúng.',
  ],
  huyen_vu: [
    'Rùa lớn như hòn đảo, rắn quấn trên lưng. Thủy triều của vùng này lên xuống theo nhịp nó thở.',
    'Rắn đánh nhanh, rùa đánh nặng. Nghe tiếng nước rút thì rời khỏi chỗ trũng.',
    'Lưng nó có khắc hải đồ, vẽ cả những bờ biển chưa ai tới. Ta chép được một góc.',
  ],
  dung_nham: [
    'Dung nham nguội ngoài vỏ, trong ruột vẫn chảy. Trời mưa là quanh nó mù mịt hơi nước.',
    'Vỏ nứt sáng lên là sắp nổ. Lùi ra, đợi vỏ sẫm lại.',
    'Dân đảo đặt nồi cơm lên lưng một con đang ngủ. Cơm chín thì nó vẫn chưa dậy.',
  ],
  hoa_ho: [
    'Cáo ở gần miệng lưu huỳnh, đuôi cháy như đuốc. Cáo con mới sinh thì đuôi chỉ bốc khói.',
    'Nó chạy để lại vệt lửa. Đừng chạy theo sau, đón đầu.',
    'Đêm đông chúng nằm quanh nhà người già không có củi. Không ai đuổi chúng cả.',
  ],
  bang_tinh_thu_ve: [
    'Băng trong quật đọng đủ ngàn năm thì có hồn. Nó coi mọi bước chân là kẻ trộm.',
    'Trên sàn trơn, lướt một cái là trôi xa. Dùng cái trôi ấy mà vòng ra sau lưng nó.',
    'Giữa ngực nó đóng băng một bông hoa mùa hạ. Người đặt hoa ở đó hẳn đã đi rất xa mới có.',
  ],
  kiem_hon: [
    'Kiếm gãy mà ý kiếm chưa tan. Nó đánh đúng bộ chiêu của người chủ cũ, không thêm không bớt.',
    'Nó đâm thẳng ba bước rồi thu. Đánh đúng lúc thu thì nó không đỡ kịp.',
    'Ta cúi chào trước khi vào trủng. Hôm ấy chỉ có hai thanh bay ra, chắc là chúng nhận lễ.',
  ],
  kiem_hon_co: [
    'Hồn của thanh kiếm đầu tiên cắm xuống trủng. Các kiếm sau đều nghiêng mũi về phía nó.',
    'Kiếm rơi theo hàng, giữa hai hàng luôn có chỗ đứng. Tìm chỗ đứng trước, tìm đường đánh sau.',
    'Trên chuôi còn hai chữ đọc được: chờ người. Không ghi chờ ai.',
  ],
  dang_yeu: [
    'Dây leo vạn năm ăn hết ba tòa miếu. Quả nó ngọt, chim ăn xong ngủ một mùa.',
    'Rễ báo trước bằng vạch đất nứt. Hái quả lúc nó cuốn vòng, đừng hái lúc nó duỗi thẳng.',
    'Chặt một nhánh thì nó khóc bằng nhựa. Nhựa ấy chữa bỏng rất tốt, lòng ta hơi áy náy.',
  ],
  huyet_lang: [
    'Sói thường nhìn trăng máu quá lâu. Trăng lặn, có con quên hết và quay về đàn.',
    'Càng về khuya chúng càng nhanh. Giữ sức cho phút cuối.',
    'Ta thấy một con ngoan ngoãn chờ trăng qua, đầu gục vào gốc cây. Nó cũng không muốn thế.',
  ],
  huyet_hon: [
    'Oán hồn chỉ hiện dưới trăng đỏ. Không có mặt, chỉ có tiếng gọi tên người khác.',
    'Đứng gần cột đá, đạn hồn vướng cột thì tan. Áp sát là nó rối ngay.',
    'Nó gọi một cái tên suốt đêm. Ta tra sổ, đó là tên con gái nó, thọ chín mươi, con cháu đầy nhà.',
  ],
  thi_vuong: [
    'Vua của thành cổ, tự xuống mộ trước khi thành sụp. Cửa mộ khóa từ bên trong.',
    'Hố cát là của ông ta, phiến đá là của ngươi. Giẫm phiến đá trước rồi hãy tính chuyện đánh.',
    'Trên quan tài khắc: ai vào được tới đây, xin báo cho dân ta biết cát đã ngừng chưa.',
  ],
  hoa_linh: [
    'Lửa dưới lòng đất kết thành linh thể. Nó không ác, nó chỉ nóng.',
    'Khe đất sáng lên rồi mới phun. Đứng trên chỗ đất tối màu.',
    'Có người xin được một đốm lửa của nó, giữ lò rèn cháy ba đời chưa phải nhóm lại.',
  ],
  ngoc_ve: [
    'Lính ngọc canh cung điện không có thật. Đánh vỡ thì ra vỏ sò và nước mặn.',
    'Khiên nó dày phía trước. Vòng ra sau, hoặc đợi nó giơ kích.',
    'Chúng đổi gác đúng giờ dù trong cung chẳng còn ai. Ta đứng xem hết một phiên.',
  ],
  anh_long: [
    'Con trai lớn thở ra ảo ảnh hình rồng. Rồng là giả, răng rồng thì không.',
    'Trong mấy cái bóng, cái có gợn nước dưới chân là cái thật.',
    'Thuyền viên lạc biển đều kể thấy cung điện sáng đèn. Ai tỉnh dậy cũng thấy mình đã ở gần bờ.',
  ],
  cot_binh: [
    'Xương cá và xương người lẫn lộn, ghép vội thành lính. Có con đi bằng ba chân.',
    'Đánh rời ra là được, đừng đánh tan. Nó tự ghép lại rất chậm.',
    'Chúng xếp thành hai hàng dọc lòng động, giống như đang rước cá voi đi đâu đó.',
  ],
  cot_kinh: [
    'Cá voi chết trong động đã lâu, hồn vẫn bơi qua bơi lại trong bộ xương của chính mình.',
    'Nó lao hết chiều dài động rồi choáng một lúc ở vách. Đợi ở đó.',
    'Lúc nó hát, thuyền ngoài khơi đều dừng. Người ta bảo đó là bài gọi con.',
  ],
  // Vùng Trúc Cơ (T35)
  bang_tru: [
    'Lợn rừng nanh băng, húc đổ được cây thông ba người ôm. Nó ủi tuyết tìm rễ, lưng lúc nào cũng trắng.',
    'Nó lao thẳng và không biết rẽ. Đứng trước gốc thông, tránh sang bên, rồi đánh lúc nó còn choáng.',
    'Nanh nó tan chậm tới mức thợ săn dùng thay kim cương mà rạch kính. Tan hết thì phải đi săn con khác.',
  ],
  tuyet_nhan: [
    'Cao gấp rưỡi người, ở trần giữa tuyết mà không rùng mình. Bước chậm, để lại dấu chân sâu như giếng.',
    'Tay nó dài, đứng gần hay xa vừa đều ăn đòn. Hoặc bắn từ thật xa, hoặc áp sát hẳn vào bụng.',
    'Nó xếp đá thành từng chồng trên đỉnh lĩnh. Không ai biết để làm gì, chồng nào cũng quay về mặt trăng.',
  ],
  bang_thi: [
    'Lính giữ hồ từ ba đời trước, chết đứng rồi đông luôn trong giáp. Nghe tiếng băng nứt là chúng tỉnh.',
    'Hỏa làm khớp nó mềm ra, đánh đau hơn hẳn. Đừng để cả toán vây, chúng nhảy tới cùng một nhịp.',
    'Trên giáp còn khắc tên từng người. Hàn Nguyệt Thành giữ một cuốn sổ, mỗi năm gạch đi vài dòng.',
  ],
  ho_vuong: [
    'Hồ ly trắng ngồi giữa hồ, canh cái bệ đá nơi chủ cũ nó từng thiền. Nó nhớ mùi từng người bước lên băng.',
    'Nhanh và khôn. Chừa một lần lướt cho lúc nó vồ, đừng dùng hết vào việc chạy theo nó.',
    'Có người để lại con cá trên bệ, sáng ra thấy một nhánh linh thảo đặt đúng chỗ ấy.',
  ],
  co_hat: [
    'Bọ cạp ăn bào tử nấm nên lưng phát sáng. Thấy một chấm xanh biết bò thì đừng cúi xuống nhìn.',
    'Nó sáng nên dễ nhắm, nhưng bầy nó đông. Đánh ở chỗ trống, xa mấy vũng độc.',
    'Trẻ con Dạ Lan Thành nhặt vỏ lột của nó làm đèn chơi. Mỗi cái sáng được đúng một mùa trăng.',
  ],
  lam_tru: [
    'Lợn rừng lưng mọc rêu, nằm im thì như tảng đá. Nó ăn nấm độc quen rồi, hơi thở cũng có độc.',
    'Đừng ngồi nghỉ lên tảng đá nào có hai cái tai. Nó húc thẳng, bước ngang một bước là thoát.',
    'Nó đi tới đâu nấm mọc theo tới đó. Cả thung lũng này có lẽ do tổ tiên nó gieo.',
  ],
  thach_tang: [
    'Tượng La Hán của chùa cũ, bị bỏ quên trăm năm nên tự đứng dậy quét sân. Ai làm bẩn sân thì nó đánh.',
    'Đá cứng nhưng xoay chậm. Vòng ra sau lưng, đánh vào vết nứt chỗ tay cầm chổi.',
    'Nghe tiếng chuông nó sẽ dừng một nhịp. Chuông mất rồi, có người gõ nồi thay, cũng được việc.',
  ],
  quy_vuong: [
    'Quỷ vương ngồi giữa chính điện, đợi trăng tròn. Nó tự xưng là trụ trì, và quét chùa rất chăm.',
    'Đòn của nó nặng nhưng báo trước lâu. Dọn đám thạch tăng quanh sân rồi hãy bước lên bậc đá.',
    'Trong điện có hai bát trà, một bát luôn đầy. Nó đang chờ ai đó về uống.',
  ],
  sa_ngo: [
    'Rết sống dưới cát, nghe bước chân mà tìm mồi. Đất khẽ rung là nó đang ở ngay bên dưới.',
    'Nhanh nhưng mỏng. Đừng đứng yên một chỗ quá lâu, và nhớ xem sau lưng có hố cát lún không.',
    'Nó làm tổ trong hốc mắt bộ xương rồng. Người dẫn đường nói con rồng khóc ra rết.',
  ],
  sa_tru: [
    'Lợn rừng nanh sắt, liếm quặng nên nanh đổi màu. Nó đào hang tránh nắng, trưa mới chui lên.',
    'Dụ nó húc vào cột đá, tiếng keng một cái là có ba nhịp thở để đánh.',
    'Đà Lạc nuôi một con từ nhỏ. Nó chở được hàng như lạc đà, chỉ phải tội không chịu đứng xếp hàng.',
  ],
  hoa_lang: [
    'Bọ ngựa đỏ, cánh bật ra là có tia lửa. Nó múa trước khi đánh, và không bao giờ múa hai lần giống nhau.',
    'Lúc cánh nó xòe là sắp chém. Lùi nửa bước rồi vào ngay, nó thu càng rất chậm.',
    'Thợ rèn Kim Ô Thành nhìn nó mà nghĩ ra cách tôi lưỡi mỏng.',
  ],
  viem_nhan_vuong: [
    'Cự nhân giữ lò trời, tay cầm búa còn đỏ. Dung nham dâng tới đâu nó xúc đi tới đó, mấy trăm năm rồi.',
    'Búa nện xuống thì đất quanh nó cũng nóng. Đánh hai ba nhịp rồi lùi, đừng tham.',
    'Nếu nó ngừng tay một tháng, Kim Ô Thành sẽ ngập trong lửa. Đánh nó xong nhớ để nó đứng dậy.',
  ],
  san_ho_yeu: [
    'San hô bén rễ trên cạn, thành cây biết đi. Mỗi nhánh một màu, nhánh nào cũng có gai.',
    'Nó chậm, cứ đứng xa mà đánh. Gai gãy ra còn nhúc nhích một lúc, đừng giẫm lên.',
    'Tới mùa nó bung hoa, cả quần đảo thơm mùi muối và mùi đào.',
  ],
  trieu_lang: [
    'Sói sống theo con nước, nước lên thì bơi, nước rút thì săn. Lông nó không bao giờ khô.',
    'Chúng vây từ hai phía mép nước. Đứng trên cầu ván thì chỉ phải đối mặt một phía.',
    'Đêm trăng tròn chúng tru theo nhịp sóng. Dân chài nghe mà biết giờ ra khơi.',
  ],
  loi_kinh: [
    'Mảnh gương trôi dạt, bị sét đánh trúng quá nhiều lần nên có hồn. Nhìn vào thấy mình của một nhịp trước.',
    'Nó đứng xa mà bắn. Chạy ngang chứ đừng chạy lùi, tới gần rồi thì nó rất yếu.',
    'Lỗ Hải treo một mảnh trước cửa lò. Trời sắp giông thì trong gương thấy mưa trước.',
  ],
  loi_chuong: [
    'Chương vương quấn quanh trụ dẫn lôi cho khỏi bị sóng cuốn, lâu dần quen luôn mùi sét.',
    'Nó cuộn tua vào là sắp phóng điện. Ra khỏi vòng tay nó, chờ lóe xong rồi vào.',
    'Có tám tua, mỗi tua giữ một cái neo của tàu đắm. Nó xếp ngay ngắn, theo cỡ.',
  ],
  ...NOTES_HAU_KY,
  ...NOTES_KIM_DAN,
  ...NOTES_NGUYEN_ANH,
  ...NOTES_HOA_THAN,
};
