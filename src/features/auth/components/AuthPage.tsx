import { useState } from 'react'
import { ConfigProvider } from 'antd'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import ForgotPasswordForm from './ForgotPasswordForm'
import type { AuthPageProps, AuthMode, AuthResponse } from '../types'

import './Login.css'

/**
 * Auth Page Component
 * Main authentication page with Login, Register and Forgot Password forms
 */
function AuthPage({ onLoginSuccess }: AuthPageProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('login')

  const handleLoginSuccess = (response: AuthResponse): void => {
    if (onLoginSuccess) {
      onLoginSuccess(response)
    }
  }

  const handleRegisterSuccess = (response: AuthResponse): void => {
    // After successful registration, switch to login or auto-login
    if (response.accessToken) {
      // Auto-login if registration returns token
      handleLoginSuccess(response)
    } else {
      // Switch to login form if manual login required
      setAuthMode('login')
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
              onSwitchToLogin={() => setAuthMode('login')}
            />
          ) : authMode === 'forgotPassword' ? (
            <ForgotPasswordForm
              onSuccess={handleForgotPasswordSuccess}
              onSwitchToLogin={() => setAuthMode('login')}
            />
          ) : (
            <LoginForm
              onSuccess={handleLoginSuccess}
              onSwitchToRegister={() => setAuthMode('register')}
              onForgotPassword={() => setAuthMode('forgotPassword')}
            />
          )}
        </div>
      </div>
    </ConfigProvider>
  )
}

export default AuthPage

