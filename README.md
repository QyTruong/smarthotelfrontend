# SmartHotel Frontend

Khung ứng dụng React + TypeScript + Vite cho dự án SmartHotel.

## Bắt đầu

```bash
npm install
npm run dev
```

Các lệnh khác:

- `npm run build`: kiểm tra TypeScript và tạo bản build trong `dist/`.
- `npm run preview`: chạy thử bản build.
- `npm run lint`: kiểm tra mã nguồn bằng Oxlint.

## Authentication & RBAC

- Đăng nhập và endpoint auth đang dùng mock data trong môi trường development; không gửi HTTP request.
- Ở trang `/login`, nhập email và mật khẩu bất kỳ, sau đó chọn role mô phỏng để kiểm tra các route RBAC.
- Các nút Google/Facebook chỉ được bật khi client ID được cấu hình trong `.env.local`; callback vẫn dùng mock service trong development.
- Access token chỉ được giữ trong bộ nhớ. PKCE verifier/state được lưu tạm trong `sessionStorage` cho một giao dịch OAuth và bị xóa tại callback.
- Production build không cho phép đăng nhập bằng mock. Cần tích hợp backend trước khi phát hành.
- `apiClient` đã cấu hình Axios interceptors cho access token và refresh/retry `401`, đồng thời dùng offline adapter để chặn mọi HTTP request thật trong giai đoạn mock.

## Cấu trúc thư mục

```text
public/             Tài nguyên tĩnh được phục vụ trực tiếp
src/
  assets/           Hình ảnh, font và tài nguyên import trong mã nguồn
  components/       Các component giao diện dùng chung
  contexts/         React Context, auth store và providers
  hooks/            Custom hooks
  layouts/          Bố cục dùng chung cho các trang
  pages/            Trang đăng nhập, callback, landing và route placeholder
  services/         Mock auth, OAuth PKCE và Axios client
  styles/           Styles dùng chung
  types/            Kiểu dữ liệu TypeScript dùng chung
  utils/            Ma trận điều hướng và kiểm tra quyền
```
