# Feature: Authentication & Role-Based Access Control (RBAC)

## 1. Mục tiêu và phạm vi

- Cung cấp đăng nhập, đăng xuất và khôi phục phiên cho SPA SmartHotel.
- Hiển thị điều hướng, trang và thao tác theo vai trò của người dùng.
- Hỗ trợ đăng nhập tài khoản và social login qua Google/Facebook.
- Phân quyền ở giao diện chỉ nhằm cải thiện trải nghiệm; backend phải xác thực và kiểm tra quyền trên mọi endpoint nghiệp vụ.
- Trong giai đoạn phát triển frontend, không gửi HTTP request thật. Service dùng mock data theo interface và để TODO có method, endpoint, payload như quy định tại `.agent/rules/ui-ux-standards.md`.

## 2. Vai trò và quyền

| Vai trò | Quyền nghiệp vụ được hiển thị |
|---|---|
| `GUEST` | Tìm phòng công khai; tạo booking khi đã đăng nhập; xem booking và lịch sử của chính mình. |
| `RECEPTIONIST` | Check-in/check-out; gán phòng; xử lý thanh toán tại quầy; xem và quản lý lịch sử booking. |
| `HOUSEKEEPING` | Xem danh sách phòng cần dọn; cập nhật trạng thái phòng theo luồng `DIRTY` → `CLEAN`. |
| `ACCOUNTING` | Chỉ xem báo cáo doanh thu và hóa đơn; không cung cấp thao tác sửa dữ liệu tài chính trong phạm vi này. |

Quy tắc phân quyền:

- Người dùng chỉ có một vai trò hiệu lực trong phiên hiện tại. Nếu backend trả về nhiều vai trò hoặc vai trò không nhận diện, giao diện không tự suy diễn quyền; hiển thị trạng thái không đủ quyền và ghi nhận lỗi để xử lý.
- Không cấp quyền mặc định khi thiếu hoặc không đọc được role.
- Ẩn hoặc vô hiệu hóa mục điều hướng và thao tác không được phép; nếu người dùng truy cập trực tiếp URL không có quyền, hiển thị trang `403` có đường quay lại.
- Không xem route guard hoặc kiểm tra role ở frontend là ranh giới bảo mật. Backend luôn phải xác thực danh tính, kiểm tra quyền và quyền sở hữu dữ liệu.

### Ma trận truy cập màn hình

| Khu vực | Chưa đăng nhập | `GUEST` | `RECEPTIONIST` | `HOUSEKEEPING` | `ACCOUNTING` |
|---|---:|---:|---:|---:|---:|
| Tìm kiếm phòng | Cho phép | Cho phép | Cho phép | Cho phép | Cho phép |
| Đăng nhập | Cho phép | Chuyển về trang trước hoặc trang chủ | Như bên trái | Như bên trái | Như bên trái |
| Tạo booking | Yêu cầu đăng nhập | Cho phép | Không nằm trong phạm vi quyền | Không cho phép | Không cho phép |
| Booking/lịch sử cá nhân | Yêu cầu đăng nhập | Chỉ dữ liệu của mình | Không nằm trong phạm vi quyền | Không cho phép | Không cho phép |
| Check-in/check-out, gán phòng, lịch sử mọi booking | Yêu cầu đăng nhập | Không cho phép | Cho phép | Không cho phép | Không cho phép |
| Danh sách cần dọn và cập nhật trạng thái phòng | Yêu cầu đăng nhập | Không cho phép | Không cho phép | Cho phép | Không cho phép |
| Báo cáo doanh thu và hóa đơn | Yêu cầu đăng nhập | Không cho phép | Không cho phép | Không cho phép | Chỉ đọc |

Danh sách màn hình trong bảng là phạm vi quyền tối thiểu. Các nghiệp vụ khác cần được bổ sung vào đặc tả và ma trận trước khi triển khai.

## 3. Luồng đăng nhập

### 3.1. Đăng nhập bằng tài khoản

1. Người dùng mở `/login`, nhập email và mật khẩu.
2. Client kiểm tra trường bắt buộc và định dạng email cơ bản; lỗi hiển thị cạnh trường tương ứng.
3. Khi gửi, nút submit chuyển sang trạng thái loading và chống gửi lặp.
4. Sau đăng nhập thành công, lưu access token trong bộ nhớ và cập nhật trạng thái người dùng (`id`, `email`, `role`).
5. Điều hướng về URL nội bộ hợp lệ đã yêu cầu trước đó; nếu không có, chuyển tới trang mặc định theo role.
6. Sai thông tin đăng nhập hiển thị thông báo tổng quát, không tiết lộ email có tồn tại hay không. Lỗi mạng/server hiển thị trạng thái có thể thử lại.

### 3.2. Social login (Google/Facebook)

1. Nút đăng nhập chỉ hiển thị cho provider đã được bật cấu hình.
2. Tạo `state` và PKCE `code_verifier`/`code_challenge` cho mỗi lần bắt đầu đăng nhập; không dùng client secret trong SPA.
3. Điều hướng tới luồng OAuth Authorization Code với PKCE. Callback phải kiểm tra `state`, lỗi provider và kết quả trao đổi code.
4. Backend chịu trách nhiệm xác thực code với provider và thiết lập refresh token trong cookie `HttpOnly`, `Secure`, `SameSite` phù hợp.
5. Callback thành công tạo phiên frontend như đăng nhập tài khoản; callback thất bại xóa dữ liệu OAuth tạm thời và hiển thị lỗi có thể thử lại.

Thông tin cấu hình OAuth, redirect URI và domain cookie phải được quản lý theo môi trường; không commit bí mật vào mã nguồn frontend.

## 4. Phiên đăng nhập và token

- Access token chỉ tồn tại trong bộ nhớ ứng dụng (ví dụ state store); không ghi access token hoặc refresh token vào `localStorage`, `sessionStorage`, URL hay log.
- Refresh token chỉ do backend đặt và quản lý qua cookie `HttpOnly`; frontend không đọc cookie này bằng JavaScript.
- Khi khởi động ứng dụng hoặc tải lại trang, giao diện khôi phục phiên bằng thao tác kiểm tra phiên/refresh do backend hỗ trợ. Trong giai đoạn mock, luồng này trả về mock data và không thực hiện HTTP thật.
- Khi token sắp hết hạn, có thể refresh chủ động nếu backend cung cấp thời hạn token; nếu không, xử lý refresh khi nhận `401`.
- Mỗi lần đăng xuất hoặc phiên mất hiệu lực phải xóa access token, thông tin user, role và dữ liệu người dùng khỏi client state/cache nhạy cảm.
- Không dùng dữ liệu user/role đã lưu ở client làm căn cứ phân quyền backend.

## 5. Xử lý `401`, refresh và `403`

1. Khi một thao tác nghiệp vụ nhận `401`, thử refresh phiên một lần thông qua cơ chế dùng cookie của backend.
2. Các request đồng thời trong cùng phiên phải dùng chung một lần refresh; tránh tạo nhiều refresh song song.
3. Nếu refresh thành công, cập nhật access token trong bộ nhớ và chỉ thử lại thao tác ban đầu tối đa một lần.
4. Không lặp refresh hoặc retry vô hạn. Nếu refresh thất bại, cookie/phiên hết hạn hoặc lần retry vẫn nhận `401`: xóa trạng thái phiên và chuyển tới `/login`, lưu đường dẫn nội bộ trước đó để tiếp tục sau đăng nhập.
5. Với endpoint trả `403`, không refresh token. Giữ phiên hiện tại, không thực hiện lại thao tác, thông báo không đủ quyền và hiển thị trang `403` nếu đó là điều hướng trang.
6. Không tự động retry thao tác ghi nếu kết quả lần đầu không xác định, trừ khi backend hỗ trợ idempotency key và hợp đồng API quy định rõ việc retry.
7. Lỗi mạng hoặc lỗi server không được coi là đăng xuất; giữ ngữ cảnh phù hợp, hiển thị thông báo và cung cấp hành động thử lại khi an toàn.

## 6. Đăng xuất

- Khi người dùng chọn đăng xuất, vô hiệu hóa phiên phía backend để xóa refresh cookie, sau đó xóa ngay trạng thái phiên ở frontend và chuyển về `/login` hoặc trang công khai.
- Nếu thao tác kết thúc phiên phía backend lỗi, frontend vẫn phải xóa dữ liệu nhạy cảm tại client; hiển thị lỗi phù hợp và không khẳng định phiên server đã bị thu hồi.
- Trang yêu cầu đăng nhập khi được mở lại sau đăng xuất không được hiển thị dữ liệu riêng tư từ cache.

## 7. Trạng thái giao diện và khả năng tiếp cận

- Trạng thái khởi tạo/khôi phục phiên: hiển thị loading nhất quán, tránh nhấp nháy nội dung không đúng role.
- Trạng thái chưa đăng nhập: trang công khai hoạt động; route riêng tư chuyển tới đăng nhập.
- Trạng thái đang đăng nhập: khóa submit và thông báo tiến trình bằng nội dung dễ hiểu.
- Trạng thái lỗi: thông báo rõ nguyên nhân có thể hành động, giữ lại dữ liệu form không nhạy cảm; không hiển thị token, stack trace hay nội dung phản hồi nội bộ.
- Dùng semantic form, label liên kết với input, hỗ trợ bàn phím và focus rõ ràng; lỗi không chỉ được biểu đạt bằng màu sắc.
- Tôn trọng quy tắc UI/UX và thư viện giao diện đã được dự án quy định.

## 8. Hợp đồng dữ liệu frontend (đề xuất)

```typescript
type UserRole = 'GUEST' | 'RECEPTIONIST' | 'HOUSEKEEPING' | 'ACCOUNTING'

interface AuthUser {
  id: string
  email: string
  role: UserRole
}

interface AuthSession {
  accessToken: string
  user: AuthUser
}
```

Access token chỉ được giữ trong bộ nhớ; không serialize toàn bộ `AuthSession` vào persistent storage. Thời hạn token, tên claim và cấu trúc user thực tế cần thống nhất với backend trước tích hợp.

## 9. Endpoint dự kiến (cần thống nhất với backend)

Các endpoint dưới đây là hợp đồng đề xuất, chưa phải cam kết của backend:

| Method | Endpoint | Mục đích |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Đăng nhập tài khoản; trả access token và user, backend đặt refresh cookie. |
| `POST` | `/api/v1/auth/refresh` | Làm mới phiên qua refresh cookie; trả access token mới. |
| `POST` | `/api/v1/auth/logout` | Thu hồi phiên và xóa refresh cookie. |
| `GET` | `/api/v1/auth/me` | Kiểm tra phiên và lấy user hiện tại khi khôi phục phiên. |
| `GET` | `/api/v1/auth/oauth/{provider}` | Bắt đầu social login, hoặc thay bằng URL authorize được cấp theo cấu hình. |

Khi viết service frontend, không gọi Axios/Fetch thật theo quy tắc dự án. Để TODO theo mẫu `// TODO: [Method] [Endpoint] - Payload: { ... }` và trả dữ liệu mock khớp interface.

## 10. Bảo mật và quyền riêng tư

- Dùng HTTPS trên môi trường triển khai; OAuth dùng Authorization Code + PKCE.
- Cookie refresh phải được backend cấu hình `HttpOnly`, `Secure` trên HTTPS và `SameSite` phù hợp. Nếu refresh dựa trên cookie, backend phải có biện pháp CSRF tương ứng.
- Không lưu mật khẩu, token, mã OAuth hoặc dữ liệu xác thực trong log, analytics, URL hay persistent storage.
- Chỉ dùng JWT claim role để điều khiển UI sau khi token/session được xác thực; không tự giải mã một JWT chưa xác minh để cấp quyền.
- Mọi endpoint nghiệp vụ yêu cầu OAuth2, ngoại trừ tìm kiếm phòng công khai theo `.agent/rules/ui-ux-standards.md`. Backend phải xác thực và kiểm tra quyền sở hữu booking/dữ liệu cá nhân.
- Vai trò `GUEST` không được xem booking của người khác bằng cách thay đổi ID trên URL hoặc payload.
- Thông tin thanh toán của khách không thuộc phạm vi auth; không lưu trực tiếp dữ liệu thẻ tín dụng. Tuân thủ luồng tokenized payment của đặc tả thanh toán.

## 11. Tiêu chí nghiệm thu

- Người chưa đăng nhập tìm kiếm phòng được; truy cập màn hình/nghiệp vụ riêng tư sẽ được chuyển tới đăng nhập.
- Đăng nhập thành công tạo trạng thái phiên trong bộ nhớ và điều hướng đúng URL/landing page theo role.
- Login lỗi, callback OAuth lỗi, lỗi khôi phục phiên và lỗi mạng đều có trạng thái UI rõ ràng; không lộ thông tin nhạy cảm.
- Reload trang không làm lộ route riêng tư trước khi trạng thái phiên được xác định.
- Mỗi role chỉ nhìn thấy route/thao tác được cho phép theo ma trận; truy cập URL trực tiếp không đủ quyền hiển thị `403`.
- `401` chỉ refresh một lần cho một nhóm thao tác đồng thời; refresh thất bại dẫn tới xóa phiên và đăng nhập lại. `403` không kích hoạt refresh.
- Đăng xuất xóa thông tin phiên và không để lại dữ liệu riêng tư trong cache giao diện.
- Không có HTTP request thật trong frontend mock; các service có TODO đúng mẫu và mock data khớp interface.

## 12. Ngoài phạm vi / cần xác nhận

- Đăng ký tài khoản, quên/đặt lại mật khẩu, xác minh email, MFA và quản lý hồ sơ.
- Quyền chi tiết theo từng action ngoài danh sách tối thiểu; hỗ trợ một user nhiều role hoặc permission động.
- Chính sách khóa tài khoản, giới hạn đăng nhập, thời lượng phiên, thời hạn access token và thu hồi toàn bộ thiết bị.
- Hợp đồng OAuth/provider, endpoint backend chính thức, cookie domain/SameSite, CSRF strategy và cấu trúc JWT/user cần backend xác nhận trước khi tích hợp thật.
