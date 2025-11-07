import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space, Checkbox, Divider } from 'antd'
import type { FormProps } from 'antd'
import { UserOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons'

import { login, loginWithGoogle } from '../services/authService'
import type { LoginFormProps, LoginCredentials } from '../types'

import './Login.css'

const { Title, Text } = Typography

interface LoginFormValues {
  email: string
  password: string
  remember?: boolean
}

/**
 * Login Form Component
 * Handles user authentication
 */
function LoginForm({ onSuccess, onError, onSwitchToRegister, onForgotPassword }: LoginFormProps) {
  const [form] = Form.useForm<LoginFormValues>()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleSubmit: FormProps<LoginFormValues>['onFinish'] = async (values) => {
    setLoading(true)
    try {
      // Trim email before submission
      const trimmedValues: LoginCredentials = {
        ...values,
        email: values.email?.trim() ?? '',
        remember: values.remember,
      }
      const response = await login(trimmedValues)
      message.success('Login successful!')

      // Call success callback if provided
      if (onSuccess) {
        onSuccess(response)
      }
    } catch (error) {
      const errorMessage =
        (error as { data?: { message?: string }; message?: string })?.data?.message ||
        (error as { message?: string })?.message ||
        'Login failed. Please try again!'
      message.error(errorMessage)

      // Call error callback if provided
      if (onError) {
        onError(error)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async (): Promise<void> => {
    setGoogleLoading(true)
    try {
      // Note: In production, you would use Google OAuth library
      // This is a placeholder for the Google OAuth flow
      // You need to implement Google OAuth client-side first, then send token to backend

      // Example: Using Google Identity Services (gsi)
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
          callback: async (response: { credential: string }) => {
            try {
              const result = await loginWithGoogle(response.credential)
              message.success('Google login successful!')
              if (onSuccess) {
                onSuccess(result)
              }
            } catch (error) {
              message.error('Google login failed!')
              if (onError) {
                onError(error)
              }
            } finally {
              setGoogleLoading(false)
            }
          },
        })

        window.google.accounts.id.prompt()
      } else {
        // Fallback: Redirect to backend Google OAuth endpoint
        // Note: This will cause a full page redirect, so loading state won't be cleared
        const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
        window.location.href = `${apiBaseUrl}/auth/google`
      }
    } catch (error) {
      console.error('Google login error:', error)
      message.error('Unable to login with Google. Please try again!')
      setGoogleLoading(false)
    }
  }

  return (
    <Card
      style={{
        width: '100%',
        margin: '0 auto',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      }}
    >
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center' }}>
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
          <Form.Item<LoginFormValues>
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email!' },
              {
                pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message: 'Invalid email format!',
              },
              { max: 255, message: 'Email must not exceed 255 characters!' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item<LoginFormValues>
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter your password!' },
              { min: 6, message: 'Password must be at least 6 characters!' },
              { max: 100, message: 'Password must not exceed 100 characters!' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Form.Item<LoginFormValues> name="remember" valuePropName="checked" noStyle>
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
              style={{ marginTop: 8 }}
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
          style={{
            marginBottom: 16,
            borderColor: '#db4437',
            color: '#db4437',
          }}
        >
          Sign in with Google
        </Button>

        <div style={{ textAlign: 'center' }}>
          <Text>
            Don't have an account?{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                onSwitchToRegister?.()
              }}
            >
              Sign up now
            </a>
          </Text>
        </div>
      </Space>
    </Card>
  )
}

export default LoginForm

