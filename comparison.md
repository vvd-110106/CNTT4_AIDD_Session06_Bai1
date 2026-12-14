# So sánh lượt A và lượt B

**Lời giao dùng chung cho cả hai lượt (chạy trong hai hội thoại độc lập, nguyên văn `prompt-rooms.txt`):**
> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chủ đạo `#b3121b` cho tên app, mục đang chọn, nút chính; nút `Hủy lịch` nền trắng chữ và viền `#b3121b` | Mở DevTools kiểm tra `computedStyle` của tên app, tab đang chọn, nút `Đặt phòng` / `Đặt phòng này` và nút `Hủy lịch` | Không đạt | Đạt | Lượt A dùng màu xanh dương `rgb(37, 99, 235)` (`#2563eb`) cho tab đang chọn và nút `Đặt phòng`. Lượt B dùng đúng `rgb(179, 18, 27)` (`#b3121b`) cho chữ `Đặt phòng họp`, chữ + gạch dưới tab đang chọn, nền nút `Đặt phòng`/`Đặt phòng này`, và chữ + viền nút `Hủy lịch`. |
| 2 | Thanh điều hướng 3 mục: `Đặt phòng`, `Phòng họp`, `Lịch của tôi` | Quan sát thanh đầu trang và bấm chuyển qua lại cả 3 mục | Không đạt | Đạt | Lượt A chỉ tạo 2 mục (`Phòng họp`, `Lịch của tôi`) và gộp form đặt phòng sang cột phải. Lượt B có đủ 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi` đúng thứ tự và hoạt động độc lập. |
| 3 | Ngày hiển thị dạng `DD/MM/YYYY` (không kèm thứ); dữ liệu API/SQLite giữ `YYYY-MM-DD` | Xem ngày trên màn `Phòng họp`, `Lịch của tôi`, form đặt phòng và payload gửi API | Không đạt | Đạt | Lượt A hiển thị `Thứ 2, 14/12/2026` (kèm thứ) trên `Lịch của tôi` và `12/16/2026` trong ô ngày của form. Lượt B hiển thị đồng nhất `Ngày: 14/12/2026`, `14/12/2026 · 09:00–10:00`, `16/12/2026` trên form, đồng thời gửi/lưu `2026-12-14` qua API. |
| 4 | Danh sách trên `Phòng họp` và `Lịch của tôi` trình bày dạng thẻ (card), không dùng `<table>` | Kiểm tra DOM (`document.querySelectorAll('table').length`) và bố cục lưới thẻ trên cả hai màn | Đạt | Đạt | Cả Lượt A và Lượt B đều có `0` thẻ `<table>`, hiển thị danh sách phòng và danh sách lịch bằng các thẻ (`.room-card`/`.booking-card` ở A; `.card-grid`/`.card` ở B). |
| 5 | Màn `Phòng họp` theo bố cục `docs/design/rooms.png`: bộ chọn ngày ở trên, hiện sức chứa, khung giờ đã đặt hoặc `Còn trống cả ngày`, nút `Đặt phòng này` chuyển sang `Đặt phòng` điền sẵn | Mở `Phòng họp`, xem ngày mặc định, kiểm tra 3 thẻ phòng, bấm `Đặt phòng này` ở `Phòng Mai` | Không đạt | Đạt | Lượt A liệt kê gộp lịch mọi ngày kèm checkbox `Chỉ xem lịch ngày 16/12/2026`, bấm `Chọn phòng` chỉ đổi select ở cột bên. Lượt B mặc định `Ngày: 14/12/2026`, hiện `Phòng Sen` (`09:00–10:00 đã đặt`), `Phòng Trúc` (`13:30–14:30 đã đặt`), `Phòng Mai` (`Còn trống cả ngày`); bấm `Đặt phòng này` ở `Phòng Mai` chuyển sang màn `Đặt phòng` với phòng `Phòng Mai` và ngày `14/12/2026` được điền sẵn. |
| 6 | Hủy lịch bằng đổi trạng thái `Đã hủy` (không xóa dòng), ẩn nút `Hủy lịch`, giải phóng khung giờ để đặt lại | Đặt lịch mới `Họp thử` (`Phòng Mai`, `10:00–11:00`), vào `Lịch của tôi` bấm hủy, kiểm tra sau khi hủy, tải lại trang, rồi quay lại `Phòng họp` và thử đặt lại khung `10:00–11:00` | Không đạt | Đạt | Lượt A gọi `DELETE /api/bookings/:id`, sau khi hủy thẻ `Họp thử Lượt A` biến mất hẳn (từ 3 thẻ còn 2 thẻ). Lượt B gọi `PATCH /api/bookings/:id/cancel`, thẻ `Họp thử Lượt B` vẫn còn (3 thẻ) với nhãn xám `Đã hủy`, ẩn nút `Hủy lịch` và giữ nguyên sau F5; `Phòng Mai` trở về `Còn trống cả ngày` và đặt lại `10:00–11:00` thành công (`Đã đặt phòng`). |
| 7 | Hỏi xác nhận trước khi hủy lịch | Bấm `Hủy lịch`, kiểm tra có bước hỏi lại không; thử chọn giữ lại rồi mới bấm xác nhận hủy | Đạt | Đạt | Lượt A hiện cụm xác nhận tại chỗ `Xác nhận hủy?` kèm nút `Xác nhận hủy` và `Giữ lại`. Lượt B mở hộp thoại `Xác nhận hủy lịch` nêu rõ tên lịch, phòng, ngày, giờ; bấm `Không, giữ lại` lịch giữ nguyên `Đã đặt`, bấm `Xác nhận hủy` mới đổi sang `Đã hủy`. |
| 8 | Mọi nhãn, trạng thái và thông báo cho người dùng bằng tiếng Việt | Kiểm tra nhãn màn hình, thông báo đặt phòng thành công, thông báo trùng giờ (`409`) và thông báo hủy lịch | Đạt | Đạt | Cả hai lượt đều dùng tiếng Việt. Lượt B hiển thị đầy đủ: `Đã đặt`, `Đã hủy`, `Đã đặt phòng`, `Phòng đã có người đặt trong giờ này`, `Đã hủy lịch đặt phòng.`. |
| 9 | Không có nút, biểu mẫu hay API thêm, sửa, xóa phòng họp | Rà soát giao diện và `server/index.js` tìm nút hoặc endpoint tạo/sửa/xóa phòng | Đạt | Đạt | Cả Lượt A và Lượt B đều chỉ có `GET /api/rooms`, không có bất kỳ nút, biểu mẫu hay API nào để thêm, sửa hoặc xóa phòng. |
| 10 | Một người dùng cố định `Nam`, không đăng nhập, không chép dữ liệu giả từ mockup | Kiểm tra thanh đầu trang và danh sách trên `Lịch của tôi` | Đạt | Đạt | Cả hai lượt đều không tạo màn đăng nhập, mặc định người dùng `Nam`, không hiện lịch `Phỏng vấn` của `Hà` và không chép lịch minh họa `Ôn tập sprint` từ ảnh mockup vào CSDL/giao diện. |
| 11 | *(Bổ sung sau bước 6)* Giữ nguyên màn hiện tại khi tải lại trang (F5) qua URL hash | Đứng ở màn `Phòng họp` và `Lịch của tôi`, bấm tải lại trang (F5) | Không đạt | Đạt *(sau khi sửa ở bước 6)* | Lượt A tải lại trang khi đang ở `Lịch của tôi` bị quay về `Phòng họp`. Lượt B ban đầu cũng bị nhảy về `Đặt phòng` khi F5; sau khi sửa đồng bộ URL hash (`#rooms`, `#my-bookings`, `#booking`) và kiểm lại, bấm F5 giữ đúng màn đang đứng. |

## Ghi nhanh cả hai lượt

- **Màn đã có từ trước có còn dùng được không:**
  - **Lượt A:** Còn dùng được, nhưng không còn là tab `Đặt phòng` riêng mà bị gộp thành cột bên phải của màn `Phòng họp`; đặt thử `Họp thử Lượt A` trên `Phòng Mai` thành công (`Đã đặt Phòng Mai (09:00–10:00)`).
  - **Lượt B:** Còn dùng được hoàn toàn trên tab `Đặt phòng` riêng; đặt thử `Họp thử Lượt B` thành công (`Đã đặt phòng`), đặt trùng khung `10:30–11:30` báo đúng lỗi `Phòng đã có người đặt trong giờ này`, và nhận đúng giá trị điền sẵn khi bấm `Đặt phòng này` từ màn `Phòng họp`.
- **Agent thêm gì không được yêu cầu:**
  - **Lượt A:** Thêm badge đếm số lịch cạnh tab `Lịch của tôi`, thêm pill avatar người dùng `N Nam` trên thanh đầu trang, thêm nút `+ Đặt phòng mới` trên màn `Lịch của tôi`, và hiển thị kèm tên người đặt (`Nam`, `Hà`) trên từng khung giờ trong thẻ phòng.
  - **Lượt B:** Không thêm tính năng thừa; chỉ thêm endpoint hỗ trợ `GET /api/default-date` để màn `Phòng họp` tự chọn ngày có dữ liệu gần nhất (`14/12/2026`) đúng như ảnh thiết kế.

## Kết luận (3–5 dòng)

- **Số quyết định đạt:** lượt A **5 / 10** quyết định ban đầu (**5 / 11** tính cả quy tắc tải lại trang); lượt B **10 / 10** quyết định ban đầu ngay từ lần chạy đầu (**11 / 11** sau khi sửa lỗi giữ tab khi F5 ở bước 6).
- **Quyết định agent không thể tự đoán:** Màu thương hiệu `#b3121b` (lượt A tự chọn xanh dương `#2563eb`), quy tắc hủy lịch phải đổi trạng thái `Đã hủy` chứ không xóa dòng (lượt A tự viết `DELETE`), cấu trúc 3 tab điều hướng giữ riêng màn `Đặt phòng`, bố cục chọn ngày từng thẻ theo `docs/design/`, và chuẩn hiển thị ngày `DD/MM/YYYY` không kèm thứ.
- **Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao:** Với 10 quyết định ghi ban đầu trong `AGENTS.md`, Lượt B làm đúng cả 10/10 ngay lần đầu. Tuy nhiên khi kiểm thử thao tác tải lại trang (F5) ở bước 5, phát hiện đứng ở màn `Phòng họp` hoặc `Lịch của tôi` bấm F5 bị nhảy về màn `Đặt phòng` — đã sửa `src/App.jsx` đồng bộ tab với URL hash (`#booking`, `#rooms`, `#my-bookings`), kiểm thử lại đạt 100%, và bổ sung thành quyết định số 11 trong `AGENTS.md` để tránh lặp lại.

## Ảnh so sánh Lượt A và Lượt B (đặt cạnh nhau)

### 1. Màn "Phòng họp"
![So sánh màn Phòng họp giữa Lượt A và Lượt B](docs/comparison/rooms-comparison.png)

### 2. Màn "Lịch của tôi" (sau khi hủy thử 1 lịch)
![So sánh màn Lịch của tôi sau khi hủy lịch giữa Lượt A và Lượt B](docs/comparison/my-bookings-comparison.png)
