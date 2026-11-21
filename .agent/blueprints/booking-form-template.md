# Blueprint: Multi-step Booking Form

Cấu trúc chuẩn cho form đặt phòng chia theo từng bước (Wizard) sử dụng React Hook Form và Zod để validate.

```tsx
// Cấu trúc Skeleton mà Agent cần tuân theo khi tạo Form
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const bookingSchema = z.object({
  customerName: z.string().min(2, "Tên quá ngắn"),
  email: z.string().email("Email không hợp lệ"),
  specialRequests: z.string().optional(),
  paymentMethod: z.enum(['CREDIT_CARD', 'E_WALLET', 'PAY_AT_DESK']),
});

export const BookingWizard = () => {
  // 1. Khởi tạo form với schema
  // 2. Quản lý state của các bước (Step 1: Info -> Step 2: Services -> Step 3: Payment)
  // 3. Gọi hook xử lý API đặt phòng
  
  // Render:
  // - Stepper Indicator (Thanh tiến độ)
  // - Step Content (Nội dung từng bước)
  // - Nút Back / Next / Xong
}