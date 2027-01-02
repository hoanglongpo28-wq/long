# BVN cho JinSB

[Nguồn cài đặt trong JinSB](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/BVN/repo.json) · [Tra cứu 1.035 gói BVN](./catalog.csv)

Bản cộng đồng gồm **30 tweak SpringBoard**. 4 gói của bản đầu giữ nguyên ID, phiên bản và mã. 26 gói mới được viết lại bằng JavaScript. Tất cả chạy độc lập và có thể bật riêng.

## Cài đặt

1. Trong JinSB, mở **Nguồn → +**. Dán liên kết bên dưới. Nếu đã thêm BVN thì kéo để làm mới danh sách nguồn.
2. Chọn gói cần dùng. Bật trong **Tweak**, nhấn **Inject** rồi mở màn hình liên quan.
3. Đổi tùy chọn hoặc tắt gói để hoàn tác. Tùy gói, việc cập nhật giao diện có thể mất 1–8 giây. Tránh bật hai tùy chỉnh đối nghịch, chẳng hạn ẩn pin và hiện phần trăm pin.

```text
https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/BVN/repo.json
```

## Phạm vi

Nguồn [BVN](https://bvnrepo.xyz/) được đối chiếu qua bản chỉ mục gồm 1.035 mã gói Debian, với 541 gói iphoneos-arm và 494 gói iphoneos-arm64. SHA-256 của Packages.bz2 là `228f767cb0c71253990349a8bfa31e9e463b882e4fd855bbece33ed51b6aea46`.

- 94 mục có chức năng gần với một hoặc nhiều tùy chọn trong bản này, tính cả các biến thể Rootless. Liên hệ dựa trên tên và mô tả. Ví dụ, NovaBar chỉ được đối chiếu phần màu và cỡ thanh Home. Các chức năng cử chỉ và thao tác hệ thống chưa có.
- 941 mục còn lại chỉ có trong danh mục. Dùng ô tìm kiếm trong bảng CSV để tra theo tên hoặc mã gói. Hai cột cuối cho biết gói JinSB liên quan, nếu có.
- Đây là bản viết lại độc lập. Chưa dịch ngược nhị phân của các gói gốc. Không kèm tệp Debian, đường dẫn tải gói gốc hay cơ chế cài phần mềm ngoài JinSB.

## Tính năng

| Tên trong JinSB | Phạm vi thực hiện | Tham khảo trong danh mục |
| --- | --- | --- |
| Màn hình gọn | Ẩn cụm chấm trang và nút Tìm kiếm, chỉnh độ rõ của tên ứng dụng. | GhostBoard |
| Dock tùy chỉnh | Ẩn nền kính, bóng hoặc toàn bộ Dock. | Ẩn Thanh Dock, Docky, GhostBoard |
| Biểu tượng tùy chỉnh | Chỉnh cỡ phần ảnh của biểu tượng, tùy chọn lật ngẫu nhiên theo kiểu Random Icon Flip. | Random Icon Flip |
| Huy hiệu động | Tạo nhịp phồng nhẹ cho huy hiệu thông báo. | animemybadges, Badge Breathing |
| Thanh Home | Đổi màu, chiều dài và độ dày của thanh Home đang hiện. Giữ nguyên vùng vuốt của iOS. | ChromaHomeBarX, ColorBar, HomeBarSizer, NovaBar |
| Tiêu đề thư mục | Đổi màu, độ rõ và cỡ chữ khi mở thư mục. Giữ nguyên tên đã đặt. | FolderPlus, MyFoldersTitles |
| Thanh trạng thái gọn | Ẩn riêng cột sóng, biểu tượng Wi-Fi hoặc pin trong SpringBoard. | Hide Statusbar Items X(Rootless) |
| Nền tiện ích | Bỏ hoặc giảm độ đục của lớp nền widget mà SpringBoard cung cấp riêng. | Remove Widget Background |
| Màu công tắc | Chọn màu công tắc đang bật và đổi màu nút gạt theo giao diện sáng hoặc tối. | Betteruiswitch, SwitchTheme, Day-Night Switch, Spectrum, DayNightSwitch |
| Ô điều khiển | Bo góc và làm mờ nền từng ô trong Trung tâm điều khiển. | BetterCC VN, BetterCCXI, BetterCC, CC26, CustomizeCC, Jade, Miumin UI Pro |
| Thẻ thông báo | Bo góc, chỉnh độ rõ và màu nền của thẻ thông báo. Không đọc nội dung tin. | Destra, Floaty, Velvet 2, Liddell |
| Màu huy hiệu | Đổi tông màu của huy hiệu thông báo. Giữ nguyên số và cho phép dùng chung với Huy hiệu động. | Tinge |
| Chữ đồng hồ khóa | Chỉnh phông giờ, màu chữ và kiểu số trên màn hình khóa dùng nhãn hệ thống. | ClockFonts, ClockFont, AIM Pro, AIM |
| Lịch âm, giờ phụ và tốc độ mạng | Hiện thêm một dòng bên dưới giờ. Chọn ngày âm tại Việt Nam, giờ UTC tùy chỉnh hoặc tốc độ mạng. | Runaway, DualClock 2, LunarTime, NtSpeed, Lunartime Pro, NtSpeed16, LunarTime Plus, WeaatherLS |
| Phần trăm pin | Hiện phần trăm bên trong pin bằng tùy chọn iOS khi có. Hỗ trợ kiểu tròn và màu theo mức sạc. | BatteryPercent iOS16, Bazzi, Bazzi 2 (iOS 11-14), Ampere, BatteryCircle, Hiển Thị % Pin |
| Phần trăm thanh trượt | Ghi số phần trăm trên thanh độ sáng và âm lượng trong Trung tâm điều khiển. | SugarCane 15/16 |
| Thời gian hoạt động | Thêm thời gian hoạt động của hệ thống vào đầu Trung tâm điều khiển. | Uptime |
| Thẻ phát nhạc | Giảm độ đục nền thẻ phát nhạc, bo góc ảnh bìa và tùy chọn xoay ảnh. | Hide player background, CC Music, Vinyl |
| Đồng hồ kim | Thêm mặt đồng hồ kim nhỏ bên cạnh giờ màn hình khóa, có kim giờ, phút và bốn vạch mốc. | Analog |
| Tiến độ tải ứng dụng | Hiển thị phần trăm tải và thanh tiến độ ngay trên biểu tượng ứng dụng đang cài. | DownloadBar14 |
| Số thông báo trong nhóm | Gắn số lượng vào từng nhóm thông báo thu gọn, chỉ dùng bộ đếm sẵn có của iOS. | NotificationsGroupCount |
| Viền màn hình chính | Tạo viền mảnh dọc mép màn hình chính với màu cố định hoặc đổi màu luân phiên. | Edge 2, Edge 3 |
| Hiệu ứng đa nhiệm | Thêm nhịp chuyển khi thẻ đa nhiệm xuất hiện. Tùy chỉnh độ phóng và góc bo. | Icarus, Sakura |
| Vạch pin trên cùng | Biểu diễn mức pin bằng hai vạch ngắn sát mép trên, chừa khoảng trống ở giữa cho cụm camera. | BatteryNotch |
| Báo pin nhỏ | Hiện thẻ tạm thời khi pin xuống ngưỡng đã chọn, khi cắm hoặc rút sạc trên màn hình chính. | BatteryFlow Reborn, Electrode, MagSafe, MagSafe Enabler |
| Chuyển trang biểu tượng | Hiệu ứng xoay, thu phóng hoặc trượt nhẹ khi trang biểu tượng được gắn vào màn hình chính. | Cylinder Reborn, AnimPlus |
| Nền thanh bàn phím | Chỉnh màu dải dưới bàn phím trong SpringBoard, hỗ trợ nền đen OLED và nền màu. | Key+, ProKeys, Laetus, OledKeyboard |
| Thông số máy | Dòng thông tin gọn trên màn hình chính, gồm RAM vật lý, số lõi đang hoạt động và mức nhiệt hệ thống. | KeepEye, InfoBattery Panel |
| Ảnh bìa trong nền nhạc | Dùng ảnh bìa đang hiển thị làm nền mờ cho thẻ điều khiển nhạc. | CCMusicArtwork |
| Khoảng cách biểu tượng | Điều chỉnh khoảng cách giữa các biểu tượng và dịch hàng theo chiều dọc. Không lưu thay đổi vào bố cục gốc. | Atria, HomePlus Pro, Griddy, Boxy 4(13/14)VH, IconMove, IconSpacer (iOS 13 - 14) |

## Tương thích và kiểm thử

Các lớp giao diện Apple thay đổi theo bản iOS. Một số thành phần được vẽ trong ứng dụng hoặc tiến trình khác nên không có trong SpringBoard. Khi không tìm thấy lớp, thuộc tính hoặc dữ liệu phù hợp, các gói sẽ bỏ qua phần đó. Đặc biệt, giao diện bàn phím, thanh trạng thái, ảnh bìa, nhóm thông báo và widget tùy phiên bản iOS. Lịch âm tính theo giờ Việt Nam, chữ N chỉ tháng nhuận. Giờ phụ dùng độ lệch UTC cố định.

Đã đối chiếu dữ liệu JSON với trình đóng gói [JinSB](https://github.com/34306/jinsb/tree/7738c9099baee144f2085d197a157bbf2d354da8/source_template). 37 bài kiểm tra Node.js, trong đó 28 tình huống giao diện cũng chạy trên JavaScriptCore. Kiểm tra chuỗi ngày âm trong 18.628 ngày từ 2000 đến 2050 xác nhận thứ tự ngày và tháng nội bộ. Chưa thử trên iPhone thật.

## Dựng lại

Dùng Python 3.10+ và Node 18+. Chỉnh các gói mới trong `modules`, giữ ổn định mã gói trong `modules/spec.json`. Bốn gói đầu được quản lý trực tiếp trong `tweaks`. Trình dựng xuất từng thư mục tương thích JinSB cùng với nguồn gộp `repo.json`.

```bash
python3 build.py
node --test test.js ui.test.js
python3 jsc.py
```

Bước cuối cần libjavascriptcoregtk-4.1 trên Linux. Để tái tạo bảng đối chiếu từ cùng bản chỉ mục, chạy `python3 catalog.py /path/to/Packages.bz2`. Tập lệnh chỉ đọc siêu dữ liệu, kiểm tra mã băm và xuất CSV.

Phần tính lịch dựa trên [vn-lunar-calendar của Felix](https://github.com/FelixTNG/vn-lunar-calendar/tree/0c78c737ff83620a80877f674197d82ef846401c), giấy phép MIT đi kèm ngay trong mã tính lịch và bản cài.
