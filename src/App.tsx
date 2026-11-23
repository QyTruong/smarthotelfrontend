import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { RequireAuth, RequireRole } from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import AccountingPage from './pages/AccountingPage'
import CreateBookingPage from './pages/CreateBookingPage'
import HomePage from './pages/HomePage'
import HousekeepingRoomsPage from './pages/HousekeepingRoomsPage'
import LoginPage from './pages/LoginPage'
import MyBookingsPage from './pages/MyBookingsPage'
import NotFoundPage from './pages/NotFoundPage'
import ReceptionBookingsPage from './pages/ReceptionBookingsPage'
import RegisterPage from './pages/RegisterPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />

            <Route element={<RequireAuth />}>
              <Route element={<RequireRole roles={['CUSTOMER']} />}>
                <Route path="bookings" element={<MyBookingsPage />} />
                <Route path="bookings/new" element={<CreateBookingPage />} />
              </Route>

              <Route
                element={
                  <RequireRole roles={['RECEPTIONIST', 'MANAGER']} />
                }
              >
                <Route
                  path="reception/bookings"
                  element={<ReceptionBookingsPage />}
                />
              </Route>

              <Route
                element={<RequireRole roles={['HOUSEKEEPER', 'MANAGER']} />}
              >
                <Route
                  path="housekeeping/rooms"
                  element={<HousekeepingRoomsPage />}
                />
              </Route>

              <Route
                element={<RequireRole roles={['ACCOUNTANT', 'MANAGER']} />}
              >
                <Route path="accounting/reports" element={<AccountingPage />} />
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
