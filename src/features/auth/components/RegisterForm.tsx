import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space, Checkbox } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { register, AuthResponse } from '../services/authService'
import { ROUTES } from '@/shared/constants'

const { Title, Text } = Typography

type Props = {
  onSuccess?: (res: AuthResponse) => void
  onError?: (err: unknown) => void
  onSwitchToLogin?: () => void
}

type RegisterFields = {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  terms?: boolean
}

function RegisterForm({ onSuccess, onError, onSwitchToLogin }: Props) {
  const [form] = Form.useForm<RegisterFields>()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (values: RegisterFields) => {
    setLoading(true)
    try {
      const res = await register({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      })
      message.success('Account created successfully')
      onSuccess?.(res)
      
      // Redirect to dashboard after successful registration
      navigate(ROUTES.USER.DASHBOARD, { replace: true })
    } catch (err) {
      console.error('Register error:', err)
      const e = err as any
      message.error(e?.data?.message || e?.message || 'Sign up failed')
      onError?.(err)
    } finally {
      setLoading(false)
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
          <Title level={2}>Sign Up</Title>
          <Text type="secondary">Create a new account to get started</Text>
        </div>

        <Form
          form={form}
          name="register"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          autoComplete="off"
        >
          <Form.Item
            name="firstName"
            label="First Name"
            rules={[
              { required: true, message: 'Please enter your first name!' },
              { min: 2, message: 'First name must be at least 2 characters!' },
              { max: 50, message: 'First name must not exceed 50 characters!' },
              {
                pattern: /^[a-zA-ZÀ-ỹ\s'-]+$/,
                message: 'First name can only contain letters, spaces, hyphens, and apostrophes!',
              },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your first name" />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Last Name"
            rules={[
              { required: true, message: 'Please enter your last name!' },
              { min: 2, message: 'Last name must be at least 2 characters!' },
              { max: 50, message: 'Last name must not exceed 50 characters!' },
              {
                pattern: /^[a-zA-ZÀ-ỹ\s'-]+$/,
                message: 'Last name can only contain letters, spaces, hyphens, and apostrophes!',
              },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your last name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            normalize={(value) => value?.trim()}
            rules={[
              { required: true, message: 'Please enter your email!' },
              {
                pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message: 'Invalid email format!',
              },
              { max: 255, message: 'Email must not exceed 255 characters!' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter your password!' },
              { min: 8, message: 'Password must be at least 8 characters!' },
              { max: 100, message: 'Password must not exceed 100 characters!' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/,
                message: 'Password must contain uppercase, lowercase, number and special character!',
              },
            ]}
            hasFeedback
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm Password"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm your password!' },
              ({ getFieldValue, getFieldError }) => ({
                validator(_, value) {
                  const password = getFieldValue('password') as string
                  const passwordErrors = getFieldError('password')

                  // If password field has errors, confirm password should also be invalid
                  if (passwordErrors && passwordErrors.length > 0) {
                    return Promise.reject(new Error('Password must be valid first!'))
                  }

                  // Check if password meets all requirements
                  if (password) {
                    const minLength = password.length >= 8
                    const hasPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(password)

                    if (!minLength || !hasPattern) {
                      return Promise.reject(new Error('Password must be valid first!'))
                    }
                  }

                  // Check if passwords match
                  if (!value || password === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('Passwords do not match!'))
                },
              }),
            ]}
            hasFeedback
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Re-enter your password" />
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value
                    ? Promise.resolve()
                    : Promise.reject(new Error('You must agree to the terms!')),
              },
            ]}
          >
            <Checkbox>
              I agree to the <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a>{' '}
              and <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ marginTop: 16 }}
            >
              Sign Up
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Text>
            Already have an account?{' '}
            <Typography.Link
              onClick={(e) => {
                e.preventDefault()
                onSwitchToLogin?.()
              }}
            >
              Sign in now
            </Typography.Link>
          </Text>
        </div>
      </Space>
    </Card>
  )
}

export default RegisterForm

