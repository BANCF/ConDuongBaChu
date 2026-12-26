# 96. T88: Bắc Minh Băng Côn, tọa kỵ bay đầu tiên

Thầy giao ngày 26/12/2026 sau khi xem một con cá voi băng ở game khác: làm một con đẹp như thế, học cả cách nó chuyển động. Con này tự nghĩ, tự vẽ; không lấy hình, tên hay lời của game kia.

## Con côn

- Cá côn biển Bắc Minh trong điển tích, sắp hóa đại bằng nên vây đã mọc lông vũ. Lưng lam phủ đốm sương, bụng ngà có rãnh họng, đôi sừng băng phân nhánh, bờm lông dọc sống lưng, vây và đuôi kết từ từng chiếc lông vũ, yên da trên tấm gấm tím viền vàng rủ tua.
- Thần phẩm, chạy nhanh hơn 50% (mức trần), không thêm sức đánh. `nap: true`: không gom duyên, không đổi Duyên Ngọc; trang Thú ghi "Độc quyền nạp", nút "Cửa nạp chưa mở". Nhân vật thử có sẵn.

## Hình và chuyển động

- Bản đầu vẽ bằng công thức Python, thầy chê "nhựa nhựa", dặn từ nay vẽ bằng Blender. Bản này dựng khối trong Blender 5.3 (`cong-cu/blender/bang_con.py`): thân, vây, đuôi, sừng, yên đều là khối thật, chất lì, đèn ấm phía trước, viền lạnh phía sau; `hau.py` đi nét theo từng mảnh, gom màu thành mảng cọ rồi thu nhỏ. Thầy xem ảnh và duyệt ngày 26/12/2026.
- Chạy lại: `blender -b -P cong-cu/blender/bang_con.py -- <thư mục> 0,1,2,3,4,5,6,7,8,9,10,11 4` (khoảng 5 phút), rồi `python cong-cu/blender/dong_con.py <thư mục>`.
- Một hướng nhìn ngang (lật trái, phải) như tám con đã có, 12 nhịp nối vòng, 320×256 một ô, cả tấm rộng 3840 nên lọt giới hạn 4096 của điện thoại. Bản đầu có thêm hướng trước và sau, thầy chê xấu nên bỏ ngay trong ngày; vẽ lại được thì đưa thầy xem ảnh trước. Đứng yên cũng bơi, chậm hơn lúc chạy.
- Điều học được khi quay chậm: vây phải quạt rất rộng (từ dưới bụng lên quá vai người cưỡi), đuôi quẫy trễ hơn vây, có bóng mờ của nhịp trước, có dải sáng đổi màu kéo sau.
- `src/render/thu-bay.ts`: dải cực quang lục, lam, tím mọc từ chót đuôi, bóng mờ hai nhịp trước, vệt sáng dưới bụng. Hạt lấp lánh nay dùng chung với mọi thú và cánh ([98](98-viec-T90-hao-quang.md)). Dải là chuỗi quầng mềm chồng nhau; vẽ bằng tấm có mép thì nhìn như cái gậy, còn chỉ cộng sáng thì mất hút trên nền tuyết.
- `src/combat/thu-bay.ts`: lên lưng thì ấn băng mở, rèm sáng dựng quanh; xuống thì tan thành dải bay lên. Chọn giảm chuyển động thì bỏ bóng mờ, sao và cảnh dài.

Thêm con bay khác: vẽ tấm cùng khuôn, thêm mã vào `src/data/thu-bay.ts`.

## Kiểm

Luật: không có đường lấy nào ngoài cửa nạp; nhịp cuối nối nhịp đầu không giật. Hình: `thu-cuoi.spec.ts` cưỡi đủ bảy con, trang Thú hai cỡ màn.
