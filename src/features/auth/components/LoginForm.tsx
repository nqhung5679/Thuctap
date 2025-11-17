import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space, Checkbox, Divider } from 'antd'
import type { FormProps } from 'antd'
import { UserOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { login, loginWithGoogle, AuthResponse } from '../services/authService'
import { ROUTES } from '@/shared/constants'
import { EMAIL_PATTERN, VALIDATION_LIMITS } from '../constants'
import { getErrorMessage } from '../utils'
import './Login.css'

const { Title, Text } = Typography

type Props = {
  onSuccess?: (res: AuthResponse) => void
  onError?: (err: unknown) => void
  onSwitchToRegister?: () => void
  onForgotPassword?: () => void
}

type LoginFields = {
  email: string
  password: string
  remember?: boolean
}

function LoginForm({ onSuccess, onError, onSwitchToRegister, onForgotPassword }: Props) {
  const [form] = Form.useForm<LoginFields>()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit : FormProps<LoginFields>['onFinish'] = async (values) => {
    setLoading(true)
    try {
      const res = await login({ email: values.email, password: values.password, remember: values.remember })
      message.success('Signed in successfully')
      onSuccess?.(res)
      
      // Redirect to dashboard or previous location
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname
      navigate(from || ROUTES.USER.DASHBOARD, { replace: true })
    } catch (err) {
      const errorMessage = getErrorMessage(err, 'Sign in failed')
      message.error(errorMessage)
      onError?.(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    setGoogleLoading(true)
    try {
      loginWithGoogle()
    } finally {
      setGoogleLoading(false)
    }
  }
  return (
    <Card className="login-form-card">
      <Space direction="vertical" size="large" className="login-form-space">
        <div className="login-form-header">
          <Title level={2}>Sign In</Title>
          <Text type="secondary">Please enter your login credentials</Text>
        </div>

        <Form
          form={form}
          name="login"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          autoComplete="off"
        >
          <Form.Item<LoginFields>
            name="email"
            label="Email"
            normalize={(value) => value?.trim()}
            rules={[
              { required: true, message: 'Please enter your email!' },
              {
                pattern: EMAIL_PATTERN,
                message: 'Invalid email format!',
              },
              { max: VALIDATION_LIMITS.EMAIL_MAX_LENGTH, message: 'Email must not exceed 255 characters!' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item<LoginFields>
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter your password!' },
              { min: VALIDATION_LIMITS.PASSWORD_MIN_LENGTH, message: 'Password must be at least 6 characters!' },
              { max: VALIDATION_LIMITS.PASSWORD_MAX_LENGTH, message: 'Password must not exceed 100 characters!' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" />
          </Form.Item>

          <Form.Item>
            <div className="login-form-remember-container">
              <Form.Item<LoginFields> name="remember" valuePropName="checked" noStyle>
                <Checkbox>Remember me</Checkbox>
              </Form.Item>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  onForgotPassword?.()
                }}
              >
                Forgot password?
              </a>
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="login-form-submit-button"
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <Divider>Or</Divider>

        <Button
          icon={<GoogleOutlined />}
          onClick={handleGoogleLogin}
          loading={googleLoading}
          block
          size="large"
          className="login-form-google-button"
        >
          Sign in with Google
        </Button>

        <div className="login-form-footer">
          <Text>
            Don't have an account?{' '}
            <Typography.Link
              onClick={(e) => {
                e.preventDefault()
                onSwitchToRegister?.()
              }}
            >
              Sign up now
            </Typography.Link>
          </Text>
        </div>
      </Space>
    </Card>
  )
}

export default LoginForm

