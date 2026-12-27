// Lời Hệ Thống sau khi người chơi gục (T44, docs/49). Chỉ dữ liệu. Thua không làm kẻ địch yếu đi (T54, docs/61).
// {ten} là kẻ vừa hạ người chơi, {lan} là số lần đã gục trước nó trong lần mở game này.

/** Câu mở đầu lần gục thứ nhất và thứ hai trước cùng một kẻ */
export const GUC_MO = [
  'Ký chủ vừa nằm xuống trước {ten}. Hệ Thống đã ghi lại, không định quên.',
  'Lần thứ hai trước {ten}. Ít ra ký chủ rất kiên trì.',
];
/** Từ lần thứ ba thì xoay vòng các câu này */
export const GUC_MO_LAI = [
  'Lần thứ {lan}. {ten} chắc cũng nhớ mặt ký chủ rồi.',
  'Lần thứ {lan} trước {ten}. Hệ Thống đang cân nhắc tính tiền công ghi chép.',
  'Lần thứ {lan}. Ký chủ chưa thắng được {ten}, nhưng đã thắng được chữ nản.',
  'Lần thứ {lan} trước {ten}. Mỗi lần nằm xuống lại chậm hơn lần trước, đó là tiến bộ.',
];
/** Không rõ vì đâu mà gục: độc, lửa, ngã trong tháp */
export const GUC_MO_TRONG = 'Ký chủ vừa nằm xuống. Nhìn quanh không thấy ai để đổ lỗi.';

/** Hết mẹo riêng thì lấy một câu ở đây, mỗi lần một câu */
export const MEO_CHUNG = [
  'Đợi nó ra đòn xong hãy vào. Lúc nó thở là lúc của mình.',
  'Đánh trọn chuỗi đòn thường thì đòn kết mạnh hơn hẳn.',
  'Hai linh căn khác nhau chạm cùng một con thì gây phản ứng, đau hơn đánh chay.',
  'Ngồi thiền luyện hóa linh khí trước khi đi, lên một kỳ thì sinh lực, linh lực, công, thủ đều lên.',
  'Ký chủ bận thì cứ ngồi thiền rồi rời máy. Lúc quay lại, tu vi vẫn nhích lên được một ít.',
  'Kẻ hơn mình một kỳ đã khó, hơn hai kỳ thì đòn của mình chỉ còn sáu phần. Lên kỳ rồi hãy quay lại.',
];

/** Gục giữa Thiên Kiếp thì nói mẹo né sét, mỗi lần đổi một câu */
export const MEO_KIEP = [
  'Sét nhắm vào chỗ ký chủ đang đứng. Cứ bước đều quanh đài, nó sẽ luôn đánh vào chỗ cũ.',
  'Vòng sét vây quanh bao giờ cũng chừa một lối. Thấy vòng thì chui ra lối đó ngay, đừng đợi.',
  'Tia to cuối đợt báo trước lâu gấp rưỡi. Chạy hẳn ra ngoài, đừng đứng mé vòng.',
  'Sét nặng như nhau với mọi người. Thân dày, giáp cứng thì mất phần nhỏ hơn: mặc đồ tốt, mang đủ bình rồi hãy lên.',
];

/** Thẻ hiện tối đa bấy nhiêu giây rồi tự cất; mỗi lần nhiều nhất bấy nhiêu mẹo */
export const GUC_THE = { giay: 30, meo: 2 } as const;

/** Thẻ mặc nhanh: hơn món đang mặc ít nhất chừng này phần mới mời; ngơi đánh bấy lâu mới hiện */
export const MAC_NHANH = { hon: 0.04, nghi: 1.5 } as const;
