# 96. T88: Bắc Minh Băng Côn, tọa kỵ bay đầu tiên

Thầy giao ngày 26/12/2026 sau khi xem một con cá voi băng ở game khác: làm một con đẹp như thế, học cả cách nó chuyển động. Con này tự nghĩ, tự vẽ; không lấy hình, tên hay lời của game kia.

## Con côn

- Cá côn biển Bắc Minh trong điển tích, sắp hóa đại bằng nên vây đã mọc lông vũ. Lưng chàm thẫm chảy xuống hông lam ngọc, lấm tấm vảy băng nhỏ (vảy to trông như gạch ghép, đã bỏ), hông in chòm Bắc Đẩu, gai pha lê dọc sống lưng, ngọc trán, hai râu dài, yên gấm chàm viền vàng.
- Thần phẩm, chạy nhanh hơn 50% (mức trần), không thêm sức đánh. `nap: true`: không gom duyên, không đổi Duyên Ngọc; trang Thú ghi "Độc quyền nạp", nút "Cửa nạp chưa mở". Nhân vật thử có sẵn.

## Hình và chuyển động

- `cong-cu/hinh/ve_con.py` vẽ bằng công thức ở cỡ gấp bốn rồi thu LANCZOS. Chạy lại: `python cong-cu/hinh/ve_con.py` (khoảng 4 phút), xem thử: thêm `xem <tệp>`.
- Một hướng nhìn ngang (lật trái, phải) như tám con đã có, 12 nhịp nối vòng, 300×224 một ô, cả tấm rộng 3600 nên lọt giới hạn 4096 của điện thoại. Bản đầu có thêm hướng trước và sau, thầy chê xấu nên bỏ ngay trong ngày; vẽ lại được thì đưa thầy xem ảnh trước. Đứng yên cũng bơi, chậm hơn lúc chạy.
- Điều học được khi quay chậm: vây phải quạt rất rộng (từ dưới bụng lên quá vai người cưỡi), đuôi quẫy trễ hơn vây, có bóng mờ của nhịp trước, có dải sáng đổi màu kéo sau.
- `src/render/thu-bay.ts`: dải cực quang lục, lam, tím mọc từ chót đuôi, bóng mờ hai nhịp trước, vệt sáng dưới bụng, sao bốn cánh. Dải là chuỗi quầng mềm chồng nhau; vẽ bằng tấm có mép thì nhìn như cái gậy, còn chỉ cộng sáng thì mất hút trên nền tuyết.
- `src/combat/thu-bay.ts`: lên lưng thì ấn băng mở, rèm sáng dựng quanh; xuống thì tan thành dải bay lên. Chọn giảm chuyển động thì bỏ bóng mờ, sao và cảnh dài.

Thêm con bay khác: vẽ tấm cùng khuôn, thêm mã vào `src/data/thu-bay.ts`.

## Kiểm

Luật: không có đường lấy nào ngoài cửa nạp; nhịp cuối nối nhịp đầu không giật. Hình: `thu-cuoi.spec.ts` cưỡi đủ bảy con, trang Thú hai cỡ màn.
