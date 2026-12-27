# 101. T94: bản cài thử trên điện thoại

Thầy nói ngày 27/12/2026: "Xem có đưa thành app trên điện thoại để tải test thử", rồi "làm cả 2".

## Hai đường

| Đường | Máy | Giữ nhân vật theo tài khoản | Cách cài |
| --- | --- | --- | --- |
| Thêm vào màn hình chính | Android (Chrome), iPhone (Safari) | Có | Mở trang game, nút Cài app ở màn đăng nhập chỉ từng bước |
| File APK | Android | Không, chỉ chơi thử, nhân vật nằm trên máy | Chép file, bật "cho phép cài từ nguồn này" |

Google chặn đăng nhập trong khung web nhúng nên file APK không đăng nhập được. Khi trang chính thức mở thì nên dùng đường thứ nhất.

## Dựng APK

```
node cong-cu/app/dung-apk.mjs <thư mục 4 gói> <thư mục khóa> <file ra.apk>
```

Lệnh tự dựng game rồi đóng gói. Bốn gói mã nguồn mở tải một lần từ kho Maven của Google và Maven Central, để ngoài kho:
- `aapt2-9.5.3-16666295-windows.jar`
- `android-all-14-robolectric-10818077.jar`
- `apksig-9.5.3.jar`
- `r8-9.6.3.jar`

- Không cần Android Studio, không thêm thư viện vào `package.json`.
- Khóa ký nằm **ngoài kho**, thư mục `khoa-app/` cạnh kho. Mất khóa thì bản sau không cài đè lên bản trước được. Không đưa khóa hay mật khẩu lên GitHub.
- Tên gói `vn.conduongbachu.thu`. Chữ "thu" để sau này bản chính thức là một app khác, không đè.

## Chưa làm

- Chưa cài lên máy thật. Cần thầy thử: vào game, xoay ngang, thoát ra vào lại còn nhân vật, tiếng, nút Back.
- Chưa đưa lên cửa hàng nào.
