// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Form, Input, Button, Card, Typography, message, Space, Checkbox } from 'antd'
import type { FormProps } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'

// 3. Internal imports - Services
import { register } from '../services/authService'

// 4. Types (với import type)
import type { RegisterFormProps, RegisterData } from '../types'

// 5. Styles (cuối cùng)
import './Login.css'

const { Title, Text } = Typography

interface RegisterFormValues extends RegisterData {
  confirmPassword: string
  agreement: boolean
}

/**
 * Register Form Component
 * Xử lý đăng ký user mới
 * 
 * @param onSuccess - Callback khi đăng ký thành công
 * @param onError - Callback khi đăng ký thất bại
 * @param onSwitchToLogin - Callback để chuyển sang form đăng nhập
 */
function RegisterForm({
  onSuccess,
  onError,
  onSwitchToLogin,
}: RegisterFormProps): React.ReactElement {
  const [form] = Form.useForm<RegisterFormValues>()
  const [loading, setLoading] = useState<boolean>(false)

  const handleSubmit: FormProps<RegisterFormValues>['onFinish'] = async (values) => {
    setLoading(true)
    try {
      // Remove confirmPassword and agreement from values before sending to API
      const { confirmPassword, agreement, ...registerData } = values

      // Trim string fields before submission
      const trimmedData: RegisterData = {
        ...registerData,
        email: registerData.email?.trim() ?? '',
        firstName: registerData.firstName?.trim() ?? '',
        lastName: registerData.lastName?.trim() ?? '',
      }

      const response = await register(trimmedData)
      message.success('Registration successful!')

      if (onSuccess) {
        onSuccess(response)
      }
    } catch (error) {
      const errorMessage =
        (error as { data?: { message?: string }; message?: string })?.data?.message ||
        (error as { message?: string })?.message ||
        'Registration failed. Please try again!'
      message.error(errorMessage)

      if (onError) {
        onError(error)
      }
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

