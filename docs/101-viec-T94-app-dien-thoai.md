# 101. T94: bản cài thử trên điện thoại

Thầy nói ngày 27/12/2026: "Xem có đưa thành app trên điện thoại để tải test thử", rồi "làm cả 2".

## Hai đường

| Đường | Máy | Giữ nhân vật theo tài khoản | Cách cài |
| --- | --- | --- | --- |
| Thêm vào màn hình chính | Android (Chrome), iPhone (Safari) | Có | Mở trang game, nút Cài app ở màn đăng nhập chỉ từng bước |
| File APK | Android | Có (từ T116) | Trang chủ, nút Tải app cho Android, bật "cho phép cài từ nguồn này" |

## App chạy ra sao (T116)

- App là vỏ nhẹ mở `https://conduongbachu.io.vn`. Đưa bản mới lên trang là app có bản mới, không phải cài lại. Cần mạng để chơi.
- Google chặn đăng nhập trong khung web của app. Vì vậy bấm đăng nhập thì app mở trình duyệt của máy, đăng nhập xong trình duyệt về `vao-app.html`, trang này gọi app qua `conduongbachu://dang-nhap` kèm mã dùng một lần.
- Mã chỉ đổi được phiên trong đúng app đã bấm đăng nhập. App bỏ qua mã tới lúc nó không chờ.
- Nhân vật chơi thử nằm trong máy; bỏ app là mất. Nhân vật theo tài khoản thì còn.
- Đổi tên miền thì sửa `GOC` trong `cong-cu/app/ManGame.java` rồi dựng lại app.

## Dựng APK

```
node cong-cu/app/dung-apk.mjs <thư mục 4 gói> <thư mục khóa> <file ra.apk>
```

File ra đặt vào `public/tai/con-duong-ba-chu.apk` để trang chủ có nút tải. Chỉ dựng lại khi sửa `cong-cu/app/`. Bốn gói mã nguồn mở tải một lần từ kho Maven của Google và Maven Central, để ngoài kho:
- `aapt2-9.5.3-16666295-windows.jar`
- `android-all-14-robolectric-10818077.jar`
- `apksig-9.5.3.jar`
- `r8-9.6.3.jar`

- Không cần Android Studio, không thêm thư viện vào `package.json`.
- Khóa ký nằm **ngoài kho**, thư mục `khoa-app/` cạnh kho. Mất khóa thì bản sau không cài đè lên bản trước được. Không đưa khóa hay mật khẩu lên GitHub.
- Tên gói `vn.conduongbachu.thu`. Chữ "thu" để sau này bản chính thức là một app khác, không đè.

## Chưa làm

- Chưa cài lên máy thật. Cần thầy thử: vào game, đăng nhập Google rồi tự quay lại app, xoay ngang, thoát ra vào lại còn phiên, tiếng, nút Back, tắt mạng rồi mở.
- Chưa đưa lên cửa hàng nào.
