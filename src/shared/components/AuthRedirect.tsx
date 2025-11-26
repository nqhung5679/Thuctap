// 1. React imports
import { Navigate } from 'react-router-dom'

// 2. Internal imports - Constants
import { ROUTES, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'

/**
 * AuthRedirect Component
 * Kiểm tra authentication và redirect:
 * - Nếu có token: Redirect đến Dashboard
 * - Nếu KHÔNG có token: Redirect đến Login
 */
function AuthRedirect(): React.ReactElement {
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)

  // Nếu đã đăng nhập -> Dashboard
  // Nếu chưa đăng nhập -> Login
  return <Navigate to={token ? ROUTES.USER.DASHBOARD : ROUTES.LOGIN} replace />
}

export default AuthRedirect
