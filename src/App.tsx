import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { RequireAuth, RequireRole } from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import { AccessPage } from './pages/AccessPages'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import OAuthCallbackPage from './pages/OAuthCallbackPage'
import { roleLabels } from './utils/accessControl'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="auth/callback" element={<OAuthCallbackPage />} />

            <Route element={<RequireAuth />}>
              <Route element={<RequireRole roles={['GUEST']} />}>
                <Route
                  path="bookings/new"
                  element={
                    <AccessPage
                      title="Đặt phòng"
                      description="Tạo booking mới và chọn dịch vụ đi kèm."
                      roleName={roleLabels.GUEST}
                    />
                  }
                />
                <Route
                  path="bookings"
                  element={
                    <AccessPage
                      title="Booking của tôi"
                      description="Xem booking và lịch sử của tài khoản hiện tại."
                      roleName={roleLabels.GUEST}
                    />
                  }
                />
              </Route>

              <Route element={<RequireRole roles={['RECEPTIONIST']} />}>
                <Route
                  path="reception/bookings"
                  element={
                    <AccessPage
                      title="Quản lý booking"
                      description="Check-in, check-out, gán phòng và xem lịch sử booking."
                      roleName={roleLabels.RECEPTIONIST}
                    />
                  }
                />
              </Route>

              <Route element={<RequireRole roles={['HOUSEKEEPING']} />}>
                <Route
                  path="housekeeping/rooms"
                  element={
                    <AccessPage
                      title="Phòng cần dọn"
                      description="Theo dõi danh sách phòng và cập nhật trạng thái dọn phòng."
                      roleName={roleLabels.HOUSEKEEPING}
                    />
                  }
                />
              </Route>

              <Route element={<RequireRole roles={['ACCOUNTING']} />}>
                <Route
                  path="accounting/reports"
                  element={
                    <AccessPage
                      title="Báo cáo doanh thu"
                      description="Khu vực chỉ xem báo cáo dành cho bộ phận kế toán."
                      roleName={roleLabels.ACCOUNTING}
                    />
                  }
                />
                <Route
                  path="accounting/invoices"
                  element={
                    <AccessPage
                      title="Hóa đơn"
                      description="Tra cứu hóa đơn ở chế độ chỉ đọc."
                      roleName={roleLabels.ACCOUNTING}
                    />
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
