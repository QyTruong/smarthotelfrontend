# Skill: Implement OAuth2 Login Flow for React

## Trigger
Khi yêu cầu "Tạo chức năng đăng nhập", "Tích hợp Google Login", "Setup Axios cho OAuth2".

## Luồng thực thi (Steps)
1. **Cấu hình Axios Interceptor:** Tạo file `src/lib/axios.ts`. Viết interceptor gắn `Authorization: Bearer <token>` vào request. Viết response interceptor để bắt lỗi `401` và thực hiện luồng gọi `/api/auth/refresh`.
2. **Xây dựng Auth Hook:** Tạo `useAuth.ts` chứa các hàm: `login()`, `logout()`, `handleSocialCallback()`.
3. **Tạo trang Callback:** Tạo component `OAuthCallback.tsx` để hứng tham số `?code=xxx` từ Google/Facebook trả về trên URL, sau đó gửi `code` này xuống Backend.
4. **Bảo vệ Route:** Tạo component `ProtectedRoute.tsx` kiểm tra xem user có token không và role có khớp với `allowedRoles` truyền vào qua props không.

## Yêu cầu đầu ra
Code phải có xử lý loading state (hiển thị spinner khi đang gọi API trao đổi code lấy token) và xử lý lỗi (hiển thị toast message nếu đăng nhập xịt).