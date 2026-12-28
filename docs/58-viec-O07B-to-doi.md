# O07B: Tổ đội, cùng săn

Trạng thái: chờ duyệt (28/12/2026). Nối tiếp [O07A](55-viec-O07A-thay-nhau.md): đã thấy nhau thì giờ đánh chung. Đi qua kênh Realtime của Supabase nên chưa cần máy chủ riêng (O06).

## Người chơi thấy gì

- Bấm vào một người trong khu, thẻ của họ có nút **Mời vào tổ**. Bên kia hiện lời mời, bấm **Vào tổ** là xong. Một tổ tối đa **4 người**.
- Bên trái màn hình có khung tổ đội, chỉ gồm mặt và thanh sinh lực từng người cho đỡ chữ; tên, cảnh giới, khu đang đứng hiện khi rê chuột hay bấm vào. Bấm vào một người thì **Tới chỗ** (tự đi tới) hoặc xem thẻ. Có nút **Rời tổ**.
- Đồng đội tên màu lục, có thanh sinh lực trên đầu, là hình thoi lục trên bản đồ; ra khỏi màn hình thì có mũi tên ở mép chỉ hướng.
- Đứng cùng khu thì **đánh chung một bầy yêu thú**: thấy cùng một con, cùng máu, cùng chỗ, thủ lĩnh biến dị thì cả tổ cùng thấy biến dị. Người này đóng ấn Hỏa, người kia đánh Lôi thì nổ phản ứng.
- Yêu thú **đuổi ai thì cắn người đó**. Ai gây thù nhiều hơn hẳn thì nó quay sang người đó. Vùng đỏ và đạn thì ai đứng trong đó cũng trúng.
- Con thú gục thì **ai đứng gần cũng có phần**: tu vi, đồ rơi của riêng mình, đếm nhiệm vụ.
- Gục giữa trận thì nằm lại 12 giây, đồng đội đứng cạnh 3 giây là cứu dậy. Không ai cứu, hoặc bấm **Về thôn**, thì tỉnh lại ở thôn như cũ.

Đi một mình thì mọi thứ y như trước.

## Luật và số

Số ở `src/data/to-doi.ts`.

| Thứ | Luật |
| --- | --- |
| Tu vi, thuần thục khi 2, 3, 4 người cùng hạ | mỗi người 80%, 70%, 65% |
| Được chia | đứng cách con thú tối đa 520 đơn vị lúc nó gục |
| Đồ rơi, tín vật, đếm nhiệm vụ | mỗi người một phần riêng, không giảm |
| Yêu thú cao hơn mình quá 4 kỳ | chỉ tính như cao hơn 4 kỳ, để không nhờ người mạnh kéo lên |
| Linh thú, chúa vùng | dai thêm 60% cho mỗi người cùng đánh, tính từ người thứ hai |
| Đổi mục tiêu | khi thù của người khác hơn 25%, hoặc khi người đang bị đuổi bỏ chạy, vào chỗ an toàn, nói chuyện, tạm dừng |
| Thôi đuổi | người bị đuổi chạy xa quá 640 đơn vị |
| Cứu | trong 40 đơn vị đủ 3 giây, bị trúng đòn thì đếm lại; dậy với 35% sinh lực, 1,5 giây không trúng đòn |

## Chạy thế nào

**Ai bị đuổi thì máy người đó giữ con thú.** Máy đó chạy trí khôn của nó như chơi một mình, rồi kèm vào lô tin sẵn có: chỗ đứng, máu, dáng, vùng đỏ vừa hiện, đạn vừa bắn. Máy đồng đội thôi tự chạy con đó mà dựng lại theo tin, trễ một nhịp cùng với người giữ nên người và thú khớp nhau.

- Đánh vào con thú người khác giữ: số hiện ngay trên máy mình, sát thương gửi cho người giữ trừ thật.
- Trúng đòn hay không thì **máy của người bị đánh tự tính theo cái họ thấy**. Né ra khỏi vùng đỏ trên màn hình mình là không trúng, mạng chậm cũng vậy.
- Con thú chưa ai đánh thì máy nào tự cho nó đi dạo trên máy đó, không tốn tin.
- Hai người cùng đánh trúng một con cùng lúc: mã phiên nhỏ hơn được giữ, người kia nhường và gửi bù phần đã đánh.
- Người giữ rời khu, mất mạng, tạm dừng: đồng đội đang đánh nó nhận giữ tiếp; không ai đánh thì nó về bãi.

- Thủ lĩnh biến dị (T96): kiểu biến dị là một số trong tin của con thú, máy theo đổi chỉ số cho khớp và giữ nguyên phần sinh lực. Nổi cuồng, hồi máu chỉ máy giữ tính.

Tổ có kênh riêng. Khi có đồng đội cùng khu, mỗi người gửi khoảng sáu lô mỗi giây, gồm cả đi lại lẫn cùng săn, và không gửi lô đi lại qua kênh khu cho họ nữa. Không ai cùng khu thì chỉ bốn giây một tin báo tình hình.

| Phần | Ở đâu |
| --- | --- |
| Số liệu | `src/data/to-doi.ts` |
| Danh sách tổ, chia phần | `src/core/to-doi.ts` |
| Gục và cứu | `src/core/cuu.ts` |
| Dựng lại vùng đỏ, đạn, vệt lửa của máy giữ | `src/core/dien-lai.ts` |
| Điều kiện cổng, nối lại khu (tách khỏi `packs.ts`) | `src/core/dieu-kien-khu.ts` |
| Giữ, nhường, dựng lại con thú | `src/core/cung-san.ts`, `src/core/roi-thu.ts` |
| Khuôn tin, kênh của tổ | `src/net/tin-to.ts`, `src/net/noi-to.ts` |
| Thanh máu, mũi tên chỉ đồng đội | `src/render/dong-doi.ts` |
| Giao diện | `src/ui/to-doi.ts`, `src/styles/to-doi.css` |

Bí cảnh, Vấn Tâm Tháp, Vấn Kiếp Đài vẫn là chỗ riêng của từng người.

## Chưa chống phá

Mã tổ đi kèm trong lời mời qua kênh chung của khu, và mỗi máy tự báo sát thương của mình. Người cố ý sửa máy có thể chen vào tổ hoặc báo số ảo. Đủ cho thử kín giữa người quen. Mở rộng thì cần máy chủ giữ kết quả (O06, O08). Giới hạn hiện có: tin sai khuôn thì bỏ, sát thương một lô bị kẹp, công của yêu thú lấy theo bảng của máy mình chứ không theo tin.

## Nghiệm thu

- [ ] `luat/to-doi`: hai máy giả chạy hai bản mã riêng nối qua kênh giả có độ trễ: mời, vào, đủ người, rời; cùng một con thú cùng máu; ai đuổi ai; nhường, giành, rời khu, mất mạng, tạm dừng; vùng đỏ và đạn trúng đúng người; chia phần; cứu.
- [ ] Đi một mình: `can-bang` không đổi một số nào.
- [ ] `hinh/to-doi`: hai cửa sổ thật mời nhau, cùng hạ một con; khung tổ, lời mời, thanh cứu không đè, không tràn ở bốn cỡ màn.
- [ ] Số tin mỗi giây không tăng so với O07A.
