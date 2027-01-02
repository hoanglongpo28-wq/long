# Dot Ads cho Safari

[Tải IPA chưa ký](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/DotAds/DotAds-unsigned.ipa) · [Tải dự án Xcode](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/DotAds/DotAds-Xcode.zip)

Bản dựng [GitHub Actions](https://github.com/hoanglongpo28-wq/long/actions/runs/53310966674) gồm ứng dụng và tiện ích Safari. Cần ký cả hai với hồ sơ phù hợp, giữ lại tệp `.appex`. Đã xác nhận cấu trúc gói và bản dựng ARM64. Chưa thử trên iPhone thật.

## Chạy độc lập trên iPhone

Thư mục [Safari](./Safari) chứa **Safari Web Extension** cho các trang HTTP và HTTPS được cấp quyền. Bản này không cần wBlock hoặc JinSB khi chạy. [DotAds-Safari.zip](./DotAds-Safari.zip) là gói web extension dành cho trình đóng gói của Apple. iOS cần ứng dụng chứa tiện ích đã ký để cài trên máy.

1. Trên máy Mac, giải nén `DotAds-Xcode.zip` và mở `Project/DotAds/DotAds.xcodeproj`. Để tự tạo lại dự án từ mã nguồn, chạy `PROJECT_ONLY=1 bash ios/build.sh` trong thư mục `DotAds`.
2. Trong **Signing & Capabilities**, chọn Team cho ứng dụng và tiện ích. Chọn các Bundle ID thuộc tài khoản của bạn, giữ ID tiện ích bắt đầu bằng ID của ứng dụng và dấu chấm. Chọn iPhone và nhấn **Run**.
3. Trên iPhone, mở **Cài đặt → Ứng dụng → Safari → Tiện ích mở rộng → Dot Ads**. Bật và cho phép trên các trang muốn lọc. Tải lại tab.
4. Chạm chấm màu để bật tắt, nhấn giữ để chỉnh quy tắc. Nút trong menu tiện ích Safari tạm ngừng toàn bộ Dot Ads sau khi tải lại trang.

Chạy `bash ios/build.sh` để xuất dự án Xcode và tệp **DotAds-unsigned.ipa** trong thư mục **build**. Bản IPA chưa ký cần chữ ký và hồ sơ cấp phép hợp lệ cho cả ứng dụng và tiện ích. [Apple hướng dẫn cài tiện ích trên iOS](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension).

**Phạm vi bản độc lập** · Bản chuyển đổi giữ phần lọc theo phần tử, từ khóa, liên kết, bảng điều khiển và bộ chọn phần tử. Quy tắc lưu trong bộ nhớ cục bộ của tiện ích. Bản này dùng phông chữ hệ thống và không sửa mã của trang hoặc tự bấm bỏ qua video. Một số popup do mã trang tự mở có thể vẫn xuất hiện. Để tránh hai chấm và lọc trùng, chỉ dùng một trong hai cách cài.

**Tái tạo bản Safari** · Chạy `python3 ios/prepare.py` rồi `node --test ios/safari.test.js`. Bộ chuyển đổi đối chiếu SHA-256 bản gốc 3.0 trước khi tạo `Safari/content.js`.

## Bản gốc 3.0 qua wBlock

[Thêm nguồn JinSB chung](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/ChatBubbles/repo.json) · [Nguồn chỉ có Dot Ads](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/DotAds/repo.json) · [Tệp cho wBlock](https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/DotAds/dot-ads.user.js)

Chỉ cần dùng một trong hai nguồn JinSB. Cả hai có cùng gói **Dot Ads · Safari**. Nếu đã có nguồn Chat Bubbles VN, kéo xuống làm mới trong **Nguồn**.

### Cài qua JinSB

1. Cài [wBlock](https://apps.apple.com/vn/app/wblock/id6746388723) và hoàn tất thiết lập. Nếu chỉ thấy **Extras**, vào **Settings → General** và bật **Show All Lists**.
2. Trong JinSB, vào **Nguồn** và cài **Dot Ads · Safari**. Vào **Ứng dụng → wBlock**, bật gói rồi nhấn **Inject**.
3. Mở lại wBlock. Chọn **Chép URL và mở bảng thêm**, dán vào ô **URL**, kiểm tra tên **Dot Ads** rồi chọn **Add**. Nếu bảng không tự mở, vào **Userscripts → + → Userscript**.
4. Bật Dot Ads trong **Userscripts**. Áp dụng thay đổi nếu wBlock hiện **Apply** hoặc **Reload**.
5. Vào **Cài đặt → Ứng dụng → Safari → Tiện ích mở rộng**. Bật **wBlock Scripts** trên các trang muốn lọc. Tải lại trang trong Safari để kiểm tra chấm Dot Ads.

**Nếu không tải được URL**, dùng **Chép mã để dán vào Text** trên bảng Dot Ads của JinSB trong wBlock. Chọn thẻ **Text**, dán, xem lại rồi xác nhận. Cách này dùng bản 3.0 có sẵn trong gói. Chỉ thêm một bản. Để mở lại bảng đã đóng, tắt rồi bật lại gói hỗ trợ trong JinSB và nhấn **Inject** nếu cần.

### Dùng trực tiếp trong wBlock

Sao chép dòng sau vào **Userscripts → + → Userscript → URL**. Sau đó thực hiện bước 4 và 5 ở trên.

```text
https://raw.githubusercontent.com/hoanglongpo28-wq/long/main/DotAds/dot-ads.user.js
```

JinSB hiển thị bảng hỗ trợ trong wBlock. Bảng chỉ ghi URL hoặc mã vào bộ nhớ tạm sau khi chạm nút. Việc thêm, cấp quyền chạy cho trang và bật tắt userscript do wBlock và Safari quản lý. Có thể tắt gói hỗ trợ JinSB sau khi cài. Muốn ngừng lọc, tắt **Dot Ads** trong wBlock.

## Sử dụng và phiên bản

Chạm chấm trên trang để bật hoặc tắt lọc. Giữ chấm để mở bảng điều khiển. Nếu trang không hiển thị đúng, thử tắt bộ lọc trên trang đó. Bản URL trỏ đến tệp trong repo này. Bản nhập qua Text không tự theo dõi bản mới của tác giả.

Tệp [dot-ads.user.js](./dot-ads.user.js) giữ nguyên nội dung [bản v3.0 của traanbinh02](https://github.com/traanbinh02/DOT-ADS/releases/tag/v3.0). [Hướng dẫn gốc](https://github.com/traanbinh02/DOT-ADS) · [Giấy phép MIT](./LICENSE) · © 2026 traanbinh02.

SHA-256 của userscript là `e2bcca11d6da78c60669395556f284f6fc868f66154fd43ebd4578f0b87395b6`.
