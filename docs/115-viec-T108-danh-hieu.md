# T108: Danh hiệu có khung

Thầy khen phần danh hiệu của game kia và chốt làm (26/12/2026). Trước đây danh hiệu chỉ là một dòng chữ có màu.

## Đã làm

- **Năm khung biển vẽ tay** theo độ quý: thẻ tre, ngọc xanh, mây bạc, đầu rồng vàng, cánh phượng lửa. Khúc giữa giãn theo bề dài chữ, hai đầu giữ nguyên. Hiện trên đầu nhân vật, trên người chơi khác đứng gần, và trong tủ ngoại trang.
- **Mười bốn danh hiệu mới**, tự trao khi chạm mốc, không phải bấm nhận. Nhân vật cũ mở lên là có ngay những cái đã đủ mốc.

| Danh hiệu | Độ quý | Mốc |
|---|---|---|
| Trúc Cơ Tu Sĩ | Hạ | vào Trúc Cơ |
| Kim Đan Chân Nhân | Trung | vào Kim Đan |
| Nguyên Anh Lão Quái | Thượng | vào Nguyên Anh |
| Hóa Thần Đại Năng | Thượng | vào Hóa Thần |
| Luyện Hư Tôn Chủ | Cực | vào Luyện Hư |
| Hợp Thể Cự Phách | Cực | vào Hợp Thể |
| Kiếp Lôi Hành Giả | Thần | vào Độ Kiếp |
| Chủ Nhân Thần Binh | Thần | một món cường hóa tới +15 |
| Vạn Pháp Quy Tâm | Cực | mười vũ kỹ đạt Viên mãn |
| Bách Mạch Câu Thông | Cực | ba mạch cộng lại một trăm tầng |
| Kẻ Đứng Trên Tháp | Cực | qua tầng 30 Vấn Tâm Tháp |
| Vạn Yêu Khiếp Đảm | Cực | hạ hai vạn yêu thú |
| Ngự Thú Sư | Thượng | ký khế ước bốn linh thú |
| Phú Giáp Một Phương | Thượng | có 500.000 linh thạch trong túi |

Tổng cộng 33 danh hiệu. Bản lưu không đổi.

**Danh hiệu chỉ để khoe, không cộng sức** (thầy chốt 28/12/2026). Đừng thêm chỉ số vào danh hiệu; muốn đổi phải hỏi thầy.

## Chờ thầy quyết

Danh hiệu **vẫn không thêm sức**, đúng luật ở docs/88. Có sẵn một bản danh hiệu có sức (đeo thì thêm 1 tới 10% tùy độ quý, cất trong tủ góp một phần mười) ở nhánh `viec/T108-hieu-suc`, chưa gộp vì trái luật ấy. Thầy muốn thì gộp thêm.

## Trong mã

`src/data/danh-hieu.ts` bảng danh hiệu và khổ khung, `src/core/danh-hieu.ts` tự trao, `src/render/khung-hieu.ts` vẽ trên màn chơi, `src/ui/the-hieu.ts` biển trong tủ. Tranh ở `public/assets/hinh/hieu/`. Thiếu tranh thì chỉ còn dòng chữ như cũ.

## Kiểm

`luat/danh-hieu`, `luat/ngoai-trang`, `luat/cong-tich`, `hinh/danh-hieu`.
