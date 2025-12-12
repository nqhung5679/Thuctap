// 1. React imports
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// 2. Third-party libraries
// (Không có third-party imports)

// 3. Internal imports - Pages
import { AuthPage } from '@/features/auth'
import { Dashboard } from '@/features/dashboard'
import { Profile } from '@/features/profile'
import { Resources } from '@/features/resources'
import { Support } from '@/features/support'
import { RoadmapViewPage, AssessmentPage, AssessmentResultPage } from '@/features/roadmap'
import { TagList } from '@/features/tag'

// 4. Internal imports - Components
import { ProtectedRoute, UserLayout, AuthRedirect } from '@/shared/components'

// 5. Internal imports - Constants
import { ROUTES, STORAGE_KEYS } from '@/shared/constants'

// 6. Internal imports - Utils
import { removeStorageItem } from '@/shared/utils'

// 7. Styles
import '@/shared/styles/App.css'

/**
 * App Component
 * Root component với React Router setup
 */
export default function App(): React.ReactElement {
  // Listen for logout events from UserLayout
  useEffect(() => {
    const handleLogout = (): void => {
      removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
      removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
      removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
      removeStorageItem(STORAGE_KEYS.USER)
    }

    window.addEventListener('logout', handleLogout)
    return () => {
      window.removeEventListener('logout', handleLogout)
    }
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path={ROUTES.LOGIN} element={<AuthPage />} />
        <Route path={ROUTES.REGISTER} element={<AuthPage />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<AuthPage />} />

        {/* Protected routes */}
        <Route
          path={ROUTES.USER.DASHBOARD}
          element={
            <ProtectedRoute>
              <UserLayout>
                <Dashboard />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.PROFILE}
          element={
            <ProtectedRoute>
              <UserLayout>
                <Profile />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.RESOURCES}
          element={
            <ProtectedRoute>
              <UserLayout>
                <Resources />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.SUPPORT}
          element={
            <ProtectedRoute>
              <UserLayout>
                <Support />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.ROADMAP_VIEW}
          element={
            <ProtectedRoute>
              <UserLayout>
                <RoadmapViewPage />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.TAGS}
          element={
            <ProtectedRoute>
              <UserLayout>
                <TagList />
              </UserLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.ASSESSMENT_PAGE}
          element={
            <ProtectedRoute>
              <AssessmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.USER.ASSESSMENT_RESULT}
          element={
            <ProtectedRoute>
              <AssessmentResultPage />
            </ProtectedRoute>
          }
        />

        {/* Default redirects */}
        <Route path={ROUTES.HOME} element={<AuthRedirect />} />
        <Route path="*" element={<AuthRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}
