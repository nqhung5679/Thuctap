// 1. React imports
import { useState, useEffect } from 'react'

// 2. Third-party libraries
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Typography } from 'antd'

// 3. Internal imports - Components
import { AuthPage } from '@/features/auth'
import { Dashboard } from '@/features/dashboard'
import { Profile } from '@/features/profile'
import { UserLayout } from '@/shared/components'

// 4. Internal imports - Services/Utils
import { STORAGE_KEYS, ROUTES } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'

// 5. Types (với import type)
import type { AuthResponse } from '@/features/auth/types'

// 6. Styles (cuối cùng)
import '@/shared/styles/App.css'

const { Title, Paragraph } = Typography

/**
 * PrivateRoute Component
 * Bảo vệ route yêu cầu authentication
 * 
 * @param children - React children components
 */
interface PrivateRouteProps {
  children: React.ReactNode
}

function PrivateRoute({ children }: PrivateRouteProps): React.ReactElement {
  const token = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
  
  if (!token) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }
  
  return <>{children}</>
}

/**
 * App Component
 * Root component của ứng dụng, xử lý routing và authentication state
 */
function App(): React.ReactElement {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const token = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    return !!token
  })

  useEffect(() => {
    // Listen for storage changes (for logout from other tabs)
    const handleStorageChange = (): void => {
      const token = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
      setIsAuthenticated(!!token)
    }

    // Listen for custom logout event (from same tab)
    const handleLogout = (): void => {
      setIsAuthenticated(false)
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('logout', handleLogout)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('logout', handleLogout)
    }
  }, [])

  const handleLoginSuccess = (_response: AuthResponse): void => {
    setIsAuthenticated(true)
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path={ROUTES.LOGIN}
          element={
            isAuthenticated ? (
              <Navigate to={ROUTES.DASHBOARD} replace />
            ) : (
              <AuthPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />
        <Route
          path={ROUTES.REGISTER}
          element={
            isAuthenticated ? (
              <Navigate to={ROUTES.DASHBOARD} replace />
            ) : (
              <AuthPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        {/* Protected routes */}
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <PrivateRoute>
              <UserLayout>
                <Dashboard />
              </UserLayout>
            </PrivateRoute>
          }
        />
        <Route
          path={ROUTES.PROFILE}
          element={
            <PrivateRoute>
              <UserLayout>
                <Profile />
              </UserLayout>
            </PrivateRoute>
          }
        />
        <Route
          path={ROUTES.RESOURCES}
          element={
            <PrivateRoute>
              <UserLayout>
                <div style={{ padding: '24px', textAlign: 'center' }}>
                  <Title level={2}>Resources</Title>
                  <Paragraph>Coming soon...</Paragraph>
                </div>
              </UserLayout>
            </PrivateRoute>
          }
        />
        <Route
          path={ROUTES.SUPPORT}
          element={
            <PrivateRoute>
              <UserLayout>
                <div style={{ padding: '24px', textAlign: 'center' }}>
                  <Title level={2}>Support</Title>
                  <Paragraph>Coming soon...</Paragraph>
                </div>
              </UserLayout>
            </PrivateRoute>
          }
        />

        {/* Default redirect */}
        <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
