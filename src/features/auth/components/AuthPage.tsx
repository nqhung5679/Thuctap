import { useEffect, useState } from 'react'
import { ConfigProvider } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import ForgotPasswordForm from './ForgotPasswordForm'
import { ROUTES } from '@/shared/constants'
import './Login.css'
import type { AuthResponse } from '../services/authService'

type Mode = 'login' | 'register' | 'forgotPassword'

type Props = {
  onLoginSuccess?: (res: unknown) => void
}

function AuthPage({ onLoginSuccess }: Props) {
  const location = useLocation()
  const navigate = useNavigate()
  const [authMode, setAuthMode] = useState<Mode>('login')

  // Sync auth mode with URL
  useEffect(() => {
    if (location.pathname === ROUTES.REGISTER) {
      setAuthMode('register')
    } else if (location.pathname === ROUTES.FORGOT_PASSWORD) {
      setAuthMode('forgotPassword')
    } else {
      setAuthMode('login')
    }
  }, [location.pathname])

  const handleLoginSuccess = (response: unknown) => {
    onLoginSuccess?.(response)
  }

  const handleRegisterSuccess = (response: AuthResponse): void => {
    // After successful registration, switch to login or auto-login
    if (response.accessToken) {
      // Auto-login if registration returns token
      handleLoginSuccess(response)
      // Redirect will be handled by RegisterForm
    } else {
      // Switch to login form if manual login required
      setAuthMode('login')
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  const handleForgotPasswordSuccess = (): void => {
    // After sending email, user can go back to login
    // The form itself handles the success state
  }

  return (
    <ConfigProvider
      form={{
        requiredMark: (label, { required }) =>
          required ? (
            <>
              {label} <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
            </>
          ) : (
            label
          ),
      }}
    >
      <div className="login-page">
        <div className="login-container">
          {authMode === 'register' ? (
            <RegisterForm
              onSuccess={handleRegisterSuccess}
              onSwitchToLogin={() => {
                setAuthMode('login')
                navigate(ROUTES.LOGIN, { replace: true })
              }}
            />
          ) : authMode === 'forgotPassword' ? (
            <ForgotPasswordForm
              onSuccess={handleForgotPasswordSuccess}
              onSwitchToLogin={() => {
                setAuthMode('login')
                navigate(ROUTES.LOGIN, { replace: true })
              }}
            />
          ) : (
            <LoginForm
              onSuccess={handleLoginSuccess}
              onSwitchToRegister={() => {
                setAuthMode('register')
                navigate(ROUTES.REGISTER, { replace: true })
              }}
              onForgotPassword={() => {
                setAuthMode('forgotPassword')
                navigate(ROUTES.FORGOT_PASSWORD, { replace: true })
              }}
            />
          )}
        </div>
      </div>
    </ConfigProvider>
  )
}

export default AuthPage
