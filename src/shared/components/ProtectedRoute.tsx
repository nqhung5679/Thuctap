// 1. React imports
import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

// 2. Internal imports - Constants
import { ROUTES, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'

// 3. Types
interface ProtectedRouteProps {
  children: ReactNode
}

/**
 * ProtectedRoute Component
 * Bảo vệ các routes cần authentication
 * Redirect đến /login nếu chưa đăng nhập
 * Bypass authentication trong development mode
 */
function ProtectedRoute({ children }: ProtectedRouteProps): React.ReactElement {
  const location = useLocation()
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  
  // Bypass authentication trong development mode để dễ dàng test UI
  const isDev = import.meta.env.DEV

  if (!token && !isDev) {
    // Lưu location hiện tại để redirect lại sau khi đăng nhập
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute