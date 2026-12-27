# 112. Việc T106: bản đồ nước nhẹ đi sáu lần

Mỗi nền khu kèm một bản đồ nước: 1 bit cho mỗi ô 8 điểm, để biết chỗ nào không đi được và chỗ nào có sóng. Trước đây lưu thô, 77 tệp nặng 666 KB, phần lớn là những dãy byte giống nhau.

- Tệp mới `public/assets/nen/<khu>.nuoc`: từng cặp [số lần, byte]. Cả bộ còn 112 KB, giải ra giống bản cũ từng byte.
- Game giải ở `src/core/mat-nuoc.ts` lúc nạp khu; bài kiểm đọc qua `cong-cu/test/doc-nuoc.ts`; công cụ vẽ nền ghi và đọc bằng `cong-cu/hinh/tep_nuoc.py`.
- Đổi đuôi tệp (cũ là `.nuoc.bin`) để trình duyệt còn giữ tệp cũ trong bộ nhớ đệm không đem nhầm vào mã mới.
- Kho hình từ 49,88 MB xuống 49,32 MB, trần vẫn 50 MB. Chỗ trống dành cho biểu tượng 90 trang bị mới (T92) và hình yêu thú Tinh Không (T97).

Kiểm: `cong-cu/test/luat/mat-nuoc.test.ts` và các bài thế giới, kẹp nước, đại lục đang có.
