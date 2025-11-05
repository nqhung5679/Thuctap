import { useState } from 'react'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import ForgotPasswordForm from './ForgotPasswordForm'
import './Login.css'

/**
 * Auth Page Component
 * Main authentication page with Login, Register and Forgot Password forms
 */
function AuthPage({ onLoginSuccess }) {
  const [authMode, setAuthMode] = useState('login') // 'login' | 'register' | 'forgotPassword'

  const handleLoginSuccess = (response) => {
    if (onLoginSuccess) {
      onLoginSuccess(response)
    }
  }

  const handleRegisterSuccess = (response) => {
    // After successful registration, switch to login or auto-login
    if (response.accessToken) {
      // Auto-login if registration returns token
      handleLoginSuccess(response)
    } else {
      // Switch to login form if manual login required
      setAuthMode('login')
    }
  }

  const handleForgotPasswordSuccess = () => {
    // After sending email, user can go back to login
    // The form itself handles the success state
  }

  return (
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
  )
}

export default AuthPage

