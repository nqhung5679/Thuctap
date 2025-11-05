import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space, Checkbox, Divider } from 'antd'
import { UserOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons'
import { login, loginWithGoogle } from '../services/authService'

const { Title, Text } = Typography

/**
 * Login Form Component
 * Handles user authentication
 */
function LoginForm({ onSuccess, onError, onSwitchToRegister, onForgotPassword }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      const response = await login(values)
      message.success('Đăng nhập thành công!')
      
      // Call success callback if provided
      if (onSuccess) {
        onSuccess(response)
      }
    } catch (error) {
      const errorMessage = error?.data?.message || error?.message || 'Đăng nhập thất bại. Vui lòng thử lại!'
      message.error(errorMessage)
      
      // Call error callback if provided
      if (onError) {
        onError(error)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      // Note: In production, you would use Google OAuth library
      // This is a placeholder for the Google OAuth flow
      // You need to implement Google OAuth client-side first, then send token to backend
      
      // Example: Using Google Identity Services (gsi)
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
          callback: async (response) => {
            try {
              const result = await loginWithGoogle(response.credential)
              message.success('Đăng nhập với Google thành công!')
              if (onSuccess) {
                onSuccess(result)
              }
            } catch (error) {
              message.error('Đăng nhập với Google thất bại!')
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
      message.error('Không thể đăng nhập với Google. Vui lòng thử lại!')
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
          <Title level={2}>Đăng nhập</Title>
          <Text type="secondary">Vui lòng nhập thông tin đăng nhập của bạn</Text>
        </div>

        <Form
          form={form}
          name="login"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          autoComplete="off"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nhập email của bạn"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu!' },
              { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu của bạn"
            />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Duy trì đăng nhập</Checkbox>
              </Form.Item>
              <a href="#" onClick={(e) => { e.preventDefault(); onForgotPassword?.() }}>
                Quên mật khẩu?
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
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <Divider>Hoặc</Divider>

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
          Đăng nhập với Google
        </Button>

        <div style={{ textAlign: 'center' }}>
          <Text>
            Chưa có tài khoản?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); onSwitchToRegister?.() }}>
              Đăng ký ngay
            </a>
          </Text>
        </div>
      </Space>
    </Card>
  )
}

export default LoginForm

