# Feature: Smart Booking Engine

## 1. Tìm kiếm và Tra cứu (Search)
- **Input:** Ngày Check-in, Ngày Check-out, Số người (Adults/Children), Hạng phòng (Standard/Deluxe/Suite).
- **Logic Backend cần xử lý:** Loại trừ các phòng đã có trạng thái `BOOKED`, `MAINTENANCE`, hoặc đang bị `HOLD` trong khoảng thời gian được chọn.
- **UI Output:** Hiển thị danh sách phòng khả dụng kèm giá tiền đã tính tổng số đêm lưu trú.

## 2. Luồng Đặt phòng (Booking Flow)
1. **Chọn phòng & Dịch vụ đi kèm:** User chọn phòng và thêm dịch vụ (Spa, Đưa đón sân bay).
2. **Xác nhận giữ chỗ (Hold):** Khi user click "Đặt ngay", gọi API chuyển trạng thái phòng thành `HOLD` với TTL (Time to live) là 15 phút. Khởi động đồng hồ đếm ngược trên UI.
3. **Real-time Sync:** Bắn sự kiện qua WebSocket (ví dụ: `room_status_changed`) để các user khác đang xem hệ thống thấy phòng này tạm thời hết chỗ.
4. **Điền thông tin & Nhu cầu đặc biệt:** Form nhập thông tin cá nhân hoặc tự động điền nếu đã đăng nhập. Có ô textarea cho "Special Requests".
5. **Thanh toán:** Nếu thanh toán online thành công -> Trạng thái thành `CONFIRMED`. Nếu hết 15 phút không thanh toán -> Tự động nhả trạng thái về `AVAILABLE`.