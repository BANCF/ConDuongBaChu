# T101: Ngồi thiền, trận truyền tống, Vấn Kiếp Đài, Vấn Tâm Tháp

Thầy giao: ba chỗ kia "đang hơi xấu"; ngồi thiền phải "làm rõ hiệu ứng hấp thu linh khí", "nhân vật phải ngồi thiền thật chứ bây giờ đang đứng".

## Ngồi thiền

- **Dáng ngồi**: ba thân có thêm cột 6 trong `hinh/nguoi/` (xếp bằng, mắt nhắm, tay kết ấn), nhuộm tóc, áo như mọi dáng khác. Ngồi thì quay mặt ra, cất binh khí, người nhấc nhẹ theo nhịp thở, cánh và đồ đeo hạ theo vai. Người chơi khác đang thiền cũng ngồi. Lúc ngưng tụ trước thiên kiếp cũng ngồi.
- **Hút linh khí** (`src/render/thien-khi.ts`): dải linh khí từ bốn phía cuộn xoáy vào đan điền, màu lam của trời đất xen màu hai linh căn. Chỗ linh khí càng đậm (`khiHoi`) càng nhiều dải, từ 2 tới 11; chế độ Gọn bớt một nửa. Dưới chỗ ngồi có bát quái, vòng sáng co về người theo nhịp thở 3,2 giây. Đang luyện mạch thì thêm vòng màu của mạch thu dần.
- Lớp nét cao tắt thì vẽ hạt xoáy kiểu cũ, vẫn ngồi.

## Trận truyền tống và cổng qua khu

`src/render/tran-dich.ts`: bệ đá khắc bát quái, xoáy linh khí ở giữa, tinh thạch bốn góc sáng theo nhịp, màn sáng dâng từ miệng xoáy. Trận to hơn cổng. Chưa mở thì bệ xám, xoáy đứng yên. Đứng chờ thì trận pháp sáng dần như trước. Không đổi bán kính, thời gian đứng hay luật nào.

## Vấn Kiếp Đài và Vấn Tâm Tháp

- Nền vẽ tay ghép bằng `cong-cu/hinh/nen_dai_thap.py`, giữ đúng tâm, bán kính và chỗ đứng cũ nên luật né sét, bia tâm không đổi.
- Tháp chín tầng ở bốn thành cao hơn trước; đứng sau thì tháp mờ đi.
- Hình thêm ngoài bộ T72 nằm ở `src/data/khung-ve-them.ts`, chạy lại `dong_ve.py` không mất.

Tranh gốc cất ở `cong-cu-claude/goc-T101/` cạnh kho, ngoài Git.
