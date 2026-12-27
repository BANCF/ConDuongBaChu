// Nhân vật phụ Tinh Không Cổ Chiến Trường (T97, docs/104): tám người ở Tàn Tinh Trạm và rải trong các khu. Sẽ gộp vào NPCS ở nguoi.ts.
import type { NpcProfile } from '../nguoi';

/** Mở rộng NpcProfile thêm câu tính cách để đối chiếu với docs/104 và giữ đúng kiểu NPCS khi gộp. */
export interface TinhKhongNpc extends NpcProfile {
  tinhCach: string;
}

export const NGUOI_TINH_KHONG: TinhKhongNpc[] = [
  {
    id: 'cohoaichu',
    name: 'Cố Hoài Chu',
    role: 'Hạm trưởng đời thứ bảy của Tàn Tinh Trạm',
    tinhCach: 'Điềm tĩnh, giữ kỷ luật tàu đắm như tàu còn chạy, hay gõ vách sắt nghe độ rung.',
    art: 'n/0',
    zone: 'ct_tram',
    call: 'đạo hữu',
    hello: 'Bước khẽ thôi, {goi}. Khoang này gãy nửa rồi nhưng vẫn có nội quy của tàu.',
    xong: 'Quả lắc đứng thẳng lại rồi. Bảy đời nhà ta lần đầu ngủ mà không phải kẹp chân vào giường.',
  },
  {
    id: 'bangchuson',
    name: 'Bàng Chú Sơn',
    role: 'Thợ rèn vỏ hạm',
    tinhCach: 'Cục tính mà kỹ tay, ghét tiếng gió lùa qua vách tàu hơn ghét yêu thú.',
    art: 'n/1',
    zone: 'ct_tram',
    viec: 'ren',
    call: 'tiểu tử/cô nương',
    hello: 'Đưa đồ cần rèn đây, nói ít thôi. Ta còn phải vá ba cái lỗ thủng ở mạn trái.',
    xong: 'Chốt cửa trời do lò ta đúc ra đấy! Mai này có ai hỏi, {goi} nhớ nói rõ tên lò nhé.',
    tay: 'Lên tới tận tinh không mà hai tay trắng trơn. Làm cho ra một việc đã rồi lão tính.',
  },
  {
    id: 'thamdieu',
    name: 'Thẩm Diệu Ngôn',
    role: 'Giữ sổ hạm, trông Tàng Kinh Các',
    tinhCach: 'Tỉ mỉ, nhớ từng ngày không có gì xảy ra suốt ba trăm năm ghi sổ.',
    art: 'n/4',
    zone: 'ct_tram',
    viec: 'sach',
    call: 'tiểu hữu',
    hello: 'Ba trăm năm nay ta chép một câu: hôm nay yên. Tới hôm {goi} lên đây mới được viết câu khác.',
    xong: 'Trang cuối của sổ hạm đã có tên {ten}. Lần này ta viết bằng mực đen, không viết nháp nữa.',
  },
  {
    id: 'tavanloi',
    name: 'Tạ Vạn Lợi',
    role: 'Chưởng quầy Đa Bảo Các',
    tinhCach: 'Lên mở chi nhánh rồi hỏng tàu kẹt lại, vẫn giữ nụ cười buôn bán trước mọi chuyện.',
    art: 'n/11',
    zone: 'ct_tram',
    viec: 'bao',
    call: 'khách quý',
    hello: 'Chi nhánh cao nhất của Đa Bảo Các kính chào {goi}! Thật ra là tàu ta hỏng nên mở luôn.',
    xong: 'Chiến trường đứng yên rồi, khách lên đông hẳn! Ta đang tính mở thêm quầy trà ngắm sao.',
  },
  {
    id: 'chutieu',
    name: 'Chu Tiểu Tinh',
    role: 'Thợ sửa đèn hiệu',
    tinhCach: 'Nhanh nhảu, mê ánh sáng, lúc nào cũng trèo lên chỗ cao nhất khoang tàu.',
    art: 'n/8',
    zone: 'ct_tram',
    call: 'sư huynh/sư tỷ',
    hello: '{Goi} có thấy ngọn đèn trên đỉnh cột buồm không? Em lau cả sáng, đứng dưới mây cũng thấy!',
    xong: 'Hải đăng mới sáng tận Đoạn Tinh Nhai! Em vẫy đèn ba cái, bên dưới có người vẫy lại thật đấy!',
  },
  {
    id: 'khauthatkiem',
    name: 'Khâu Thất Kiếm',
    role: 'Kiếm khách nhặt mảnh kiếm',
    tinhCach: 'Lập dị, nói chuyện với kiếm gãy nhiều hơn nói với người sống.',
    art: 'n/15',
    zone: 'ct_giap',
    call: 'anh bạn/cô bạn',
    hello: 'Đừng giẫm lên thanh đó, nó giận đấy. Mười thanh kiếm gãy ở đây thì chín thanh nhớ chủ cũ.',
    xong: 'Đồng bằng yên ắng hẳn. Sáng nay ta nhặt được một chuôi kiếm còn ấm, coi như hết giận rồi.',
  },
  {
    id: 'nghiemtu',
    name: 'Nghiêm Tố Phong',
    role: 'Thợ lặn sương sao',
    tinhCach: 'Lạnh giọng nhưng tốt bụng, đi đâu cũng kéo theo sợi dây đo độ dày của sương.',
    art: 'n/3',
    zone: 'ct_ham',
    call: 'bằng hữu',
    hello: 'Sương ở đây không ướt áo, nhưng nuốt mất đường về. Đừng bước ra khỏi ánh đèn hiệu.',
    xong: 'Sương loãng đi hai phần rồi. Dây đo của ta lần đầu chạm tới boong con soái hạm cũ.',
  },
  {
    id: 'phothanhcot',
    name: 'Phó Thanh Cốt',
    role: 'Y tu nghiên cứu xương cổ',
    tinhCach: 'Điềm đạm, nhìn dãy núi xương khổng lồ như nhìn một người bệnh già.',
    art: 'n/12',
    zone: 'ct_cot',
    call: 'đạo hữu',
    hello: '{Goi} nghe kỹ đi. Đá núi không có mạch đập, nhưng xương ở đây vẫn còn giữ một nhịp chậm.',
    xong: 'Nhịp rung dưới dãy xương dứt hẳn rồi. Như người già nghe tin nhà yên ổn rồi mới chịu chợp mắt.',
  },
];

/** Bảng tra nhanh tám nhân vật theo mã để gộp thẳng vào NPCS ở nguoi.ts mà không dùng hàm trong data/. */
export const NGUOI_TINH_KHONG_MAP: Record<string, NpcProfile> = {
  cohoaichu: NGUOI_TINH_KHONG[0],
  bangchuson: NGUOI_TINH_KHONG[1],
  thamdieu: NGUOI_TINH_KHONG[2],
  tavanloi: NGUOI_TINH_KHONG[3],
  chutieu: NGUOI_TINH_KHONG[4],
  khauthatkiem: NGUOI_TINH_KHONG[5],
  nghiemtu: NGUOI_TINH_KHONG[6],
  phothanhcot: NGUOI_TINH_KHONG[7],
};
