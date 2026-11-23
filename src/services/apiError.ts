import axios from 'axios'

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Dữ liệu gửi lên không hợp lệ.',
  401: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
  403: 'Bạn không có quyền thực hiện thao tác này.',
  404: 'Không tìm thấy dữ liệu yêu cầu.',
  500: 'Máy chủ gặp lỗi. Vui lòng thử lại sau.',
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.',
): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data

    if (typeof data === 'string' && data.trim()) {
      return data
    }

    if (data && typeof data === 'object') {
      const detail = (data as Record<string, unknown>).detail
      if (typeof detail === 'string') {
        return detail
      }

      for (const value of Object.values(data as Record<string, unknown>)) {
        if (typeof value === 'string' && value.trim()) {
          return value
        }
        if (Array.isArray(value) && typeof value[0] === 'string') {
          return value[0]
        }
      }
    }

    if (!error.response) {
      return 'Không thể kết nối tới máy chủ. Kiểm tra backend đang chạy và thử lại.'
    }

    return (
      STATUS_MESSAGES[error.response.status] ??
      `Máy chủ trả về lỗi ${error.response.status}.`
    )
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
