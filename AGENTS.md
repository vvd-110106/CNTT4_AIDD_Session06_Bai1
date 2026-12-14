# Quy ước dự án — Đặt phòng họp

Đọc kèm hai ảnh bố cục tham khảo trong `docs/design/rooms.png` và `docs/design/my-bookings.png` trước khi dựng giao diện.

## 11 quyết định bắt buộc

1. **Màu chủ đạo `#b3121b`:** Tên ứng dụng (`Đặt phòng họp`), mục điều hướng đang chọn (chữ và gạch dưới), và nút hành động chính (`Đặt phòng`, `Đặt phòng này`) dùng màu đỏ `#b3121b` (chữ trắng trên nút chính). Nút `Hủy lịch` dùng nền trắng, chữ và viền `#b3121b`.
2. **Thanh điều hướng 3 mục:** Thanh đầu trang gồm tên `Đặt phòng họp` và 3 mục: `Đặt phòng` (giữ nguyên màn đặt phòng đã có), `Phòng họp`, `Lịch của tôi`.
3. **Định dạng ngày `DD/MM/YYYY`:** Mọi ngày hiển thị cho người dùng dùng dạng `ngày/tháng/năm` (ví dụ `14/12/2026`, không kèm thứ). Dữ liệu gửi API và lưu trong SQLite giữ dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
4. **Danh sách dạng thẻ (card):** Danh sách phòng trên màn `Phòng họp` và danh sách lịch trên màn `Lịch của tôi` đều hiển thị bằng lưới thẻ (card) đáp ứng tốt trên màn hình điện thoại; không dùng `<table>`.
5. **Màn `Phòng họp` theo bố cục `docs/design/rooms.png`:** Có bộ chọn ngày ở phía trên (mặc định hiển thị ngày có dữ liệu gần nhất hoặc ngày đang chọn); mỗi thẻ phòng hiện tên phòng, `Sức chứa: X người`, các khung giờ đã đặt (chưa hủy) trong ngày đó theo dạng `HH:MM–HH:MM đã đặt` (hoặc `Còn trống cả ngày`), và nút `Đặt phòng này` để chuyển sang màn `Đặt phòng` với phòng và ngày được điền sẵn.
6. **Hủy lịch bằng đổi trạng thái, không xóa dòng:** Khi hủy lịch, giữ nguyên bản ghi trong CSDL và đổi trạng thái thành đã hủy (không dùng `DELETE`). Trên màn `Lịch của tôi` (theo bố cục `docs/design/my-bookings.png`), lịch đang hoạt động hiện nhãn `Đã đặt` (nền xanh nhạt) kèm nút `Hủy lịch`; lịch đã hủy vẫn hiển thị với nhãn `Đã hủy` (nền xám nhạt) và ẩn nút `Hủy lịch`. Khung giờ của lịch đã hủy không còn tính là trùng lịch khi đặt mới và không hiện là đã đặt trên màn `Phòng họp`.
7. **Hỏi xác nhận trước khi hủy:** Bấm `Hủy lịch` chưa hủy ngay mà phải hỏi xác nhận trước; chỉ đổi trạng thái sang `Đã hủy` khi người dùng xác nhận đồng ý.
8. **Thông báo và giao diện tiếng Việt:** Toàn bộ nhãn, nút, trạng thái (`Đã đặt`, `Đã hủy`), câu hỏi xác nhận và thông báo thành công/lỗi hiển thị cho người dùng phải bằng tiếng Việt.
9. **Không thêm, sửa, xóa phòng họp:** Danh sách phòng do hành chính quản lý; ứng dụng không có nút, biểu mẫu hay API để thêm, sửa hoặc xóa phòng.
10. **Một người dùng `Nam`, không đăng nhập, không chép dữ liệu mockup:** Không tạo màn hình đăng nhập hay chọn tài khoản; mặc định người dùng hiện tại là `Nam` và màn `Lịch của tôi` chỉ hiển thị lịch của `Nam` từ CSDL. Không chép dữ liệu minh họa trong ảnh thiết kế (như lịch `Ôn tập sprint`) vào mã nguồn hay dữ liệu khởi tạo.
11. **Giữ nguyên màn hiện tại khi tải lại trang:** Đồng bộ mục điều hướng đang chọn với URL hash (`#booking`, `#rooms`, `#my-bookings`) để khi tải lại trang (F5) không bị nhảy về màn mặc định.
