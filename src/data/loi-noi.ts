// Câu nói có sẵn giữa người chơi với nhau (O07A, docs/55). Không có ô gõ chữ tự do vì chat phải có người quản lý nội dung.
// Trên mạng chỉ gửi số thứ tự, nên chỉ được thêm vào cuối, không đổi chỗ, không xóa. Chỉ dữ liệu.

export const LOI_NOI: readonly string[] = [
  'Chào đạo hữu!',
  'Tới đây với ta',
  'Đợi ta một chút',
  'Cẩn thận!',
  'Cùng săn không?',
  'Đa tạ!',
  'Đánh hay lắm!',
  'Ta đi trước nhé',
];

/** Nói xong phải nghỉ bấy nhiêu giây mới nói tiếp */
export const NOI_NGHI = 2;
