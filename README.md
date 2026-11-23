# SmartHotel Frontend

Ứng dụng React + TypeScript + Vite kết nối trực tiếp tới REST API của SmartHotel (Django REST Framework).

## Bắt đầu

```bash
npm install
npm run dev
```

Vite dev server proxy các request `/api/*` sang backend Django tại `http://localhost:8000` (xem `vite.config.ts`). Backend cần chạy trước:

```bash
cd ../smarthotelapis
python manage.py runserver
```

Các lệnh khác:

- `npm run build`: kiểm tra TypeScript và tạo bản build trong `dist/`.
- `npm run preview`: chạy thử bản build.
- `npm run lint`: kiểm tra mã nguồn bằng Oxlint.

## API đang sử dụng

| Nhóm | Endpoint | Ghi chú |
|---|---|---|
| Xác thực | `POST /auth/login/`, `POST /auth/refresh/`, `POST /register/`, `POST /auth/logout/`, `GET /users/me/` | JWT (SimpleJWT). Đăng nhập bằng `username` + `password`. |
| Phòng | `GET /rooms/`, `GET /rooms/{id}/`, `GET /room-categories/` | Tìm phòng công khai theo ngày, sức chứa, hạng, giá. |
| Trạng thái phòng | `PATCH /rooms/{id}/status/` | Lễ tân / buồng phòng / quản lý. |
| Dịch vụ | `GET /services/` | Danh sách dịch vụ công khai. |
| Booking | `GET/POST /bookings/`, `GET /bookings/{id}/` | Khách chỉ thấy booking của mình; nhân viên thấy tất cả. |
| Nghiệp vụ booking | `PATCH /bookings/{id}/status/`, `POST /bookings/{id}/services/`, `PATCH /booking-rooms/{id}/check-in-out` | Lễ tân / quản lý. |

## Phân quyền giao diện

Vai trò khớp với backend: `CUSTOMER`, `RECEPTIONIST`, `HOUSEKEEPER`, `ACCOUNTANT`, `MANAGER`.

- `CUSTOMER`: tìm phòng, tạo booking, xem booking của mình.
- `RECEPTIONIST` / `MANAGER`: quản lý booking, đổi trạng thái, check-in/check-out.
- `HOUSEKEEPER` / `MANAGER`: cập nhật trạng thái phòng.
- `ACCOUNTANT` / `MANAGER`: xem báo cáo doanh thu và hóa đơn (chỉ đọc).

Phân quyền phía giao diện chỉ phục vụ trải nghiệm; backend vẫn là ranh giới bảo mật.

## Ghi chú phiên đăng nhập

- Access token được đính kèm qua Axios interceptor dạng `Authorization: Bearer`.
- Phiên được lưu trong `sessionStorage` để khôi phục khi tải lại trang trong cùng tab và bị xóa khi đăng xuất hoặc gặp `401`.
- Khi access token hết hạn, client tự động gọi `POST /auth/refresh/` một lần (dùng chung cho các request đồng thời) rồi thử lại request; nếu refresh thất bại, phiên bị xóa và người dùng cần đăng nhập lại.

## Cấu trúc thư mục

```text
public/             Tài nguyên tĩnh được phục vụ trực tiếp
src/
  components/       Component giao diện dùng chung (RoomCard, StatusBadge, ProtectedRoute)
  contexts/         Auth store, context và provider
  hooks/            Custom hooks (useAsyncData)
  layouts/          Bố cục dùng chung
  pages/            Trang tìm phòng, đăng nhập/đăng ký, booking, lễ tân, buồng phòng, kế toán
  services/         Axios client và service gọi API
  types/            Kiểu dữ liệu TypeScript
  utils/            Định dạng, nhãn trạng thái và ma trận quyền
```
