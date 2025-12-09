import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space, Checkbox, Alert } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { register, AuthResponse } from '../services/authService'
import { ROUTES } from '@/shared/constants'
import { EMAIL_PATTERN, PASSWORD_PATTERN, NAME_PATTERN, VALIDATION_LIMITS } from '../constants'
import { getErrorMessage } from '../utils'
import './RegisterForm.css'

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
  agreement?: boolean
}

function RegisterForm({ onSuccess, onError, onSwitchToLogin }: Props) {
  const [form] = Form.useForm<RegisterFields>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const navigate = useNavigate()

  const handleSubmit = async (values: RegisterFields) => {
    setLoading(true)
    setError('')
    
    try {
      const res = await register({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      })
      message.success('Account created successfully')
      onSuccess?.(res)

      navigate(ROUTES.USER.DASHBOARD, { replace: true })
    } catch (err: any) {
      console.log('Full Error Object:', err);

      const status = err.response?.status;
      const rawMessage = err?.error?.message || err?.message || '';

      console.log('Raw Message:', rawMessage);

      const isDuplicateEmail = 
        status === 409 || 
        rawMessage.includes('email_taken') || 
        rawMessage.includes('HTTP 400') || 
        /exist|duplicate/i.test(rawMessage);

      if (isDuplicateEmail) {
        setError('Email already in use. Did you forget your password?');
      } else {
        const displayMessage = (rawMessage && !rawMessage.includes('HTTP')) 
          ? rawMessage 
          : getErrorMessage(err, 'Sign up failed. Please try again.');
        setError(displayMessage);
      }

      onError?.(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="register-form-card">
      <Space direction="vertical" size="large" className="register-form-space">
        <div className="register-form-header">
          <Title level={2}>Sign Up</Title>
          <Text type="secondary">Create a new account to get started</Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            closable
            onClose={() => setError('')}
            className="register-error-alert"
            style={{ marginBottom: '10px' }}
          />
        )}

        <Form
          form={form}
          name="register"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          autoComplete="off"
          // Tự động xóa lỗi khi người dùng bắt đầu nhập lại
          onValuesChange={() => { if(error) setError('') }}
        >
          <Form.Item
            name="firstName"
            label="First Name"
            normalize={(value) => value?.trim()}
            rules={[
              { required: true, message: 'Please enter your first name!' },
              { min: VALIDATION_LIMITS.NAME_MIN_LENGTH, message: 'First name must be at least 2 characters!' },
              { max: VALIDATION_LIMITS.NAME_MAX_LENGTH, message: 'First name must not exceed 50 characters!' },
              {
                pattern: NAME_PATTERN,
                message: 'First name can only contain letters, spaces, hyphens, and apostrophes!',
              },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Enter your first name" />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Last Name"
            normalize={(value) => value?.trim()}
            rules={[
              { required: true, message: 'Please enter your last name!' },
              { min: VALIDATION_LIMITS.NAME_MIN_LENGTH, message: 'Last name must be at least 2 characters!' },
              { max: VALIDATION_LIMITS.NAME_MAX_LENGTH, message: 'Last name must not exceed 50 characters!' },
              {
                pattern: NAME_PATTERN,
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
                pattern: EMAIL_PATTERN,
                message: 'Invalid email format!',
              },
              { max: VALIDATION_LIMITS.EMAIL_MAX_LENGTH, message: 'Email must not exceed 255 characters!' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter your password!' },
              { min: VALIDATION_LIMITS.PASSWORD_MIN_LENGTH_REGISTER, message: 'Password must be at least 8 characters!' },
              { max: VALIDATION_LIMITS.PASSWORD_MAX_LENGTH, message: 'Password must not exceed 100 characters!' },
              {
                pattern: PASSWORD_PATTERN,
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

                  if (passwordErrors && passwordErrors.length > 0) {
                    return Promise.reject(new Error('Password must be valid first!'))
                  }

                  if (password) {
                    const minLength = password.length >= VALIDATION_LIMITS.PASSWORD_MIN_LENGTH_REGISTER
                    const hasPattern = PASSWORD_PATTERN.test(password)

                    if (!minLength || !hasPattern) {
                      return Promise.reject(new Error('Password must be valid first!'))
                    }
                  }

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
              className="register-form-submit-button"
            >
              Sign Up
            </Button>
          </Form.Item>
        </Form>

        <div className="register-form-footer">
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