// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Form, Input, Button, Card, Typography, message, Space } from 'antd'
import type { FormProps } from 'antd'
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons'

// 3. Internal imports - Services
import { forgotPassword } from '../services/authService'

// 4. Types (với import type)
import type { ForgotPasswordFormProps } from '../types'

// 5. Styles (cuối cùng)
import './Login.css'

const { Title, Text } = Typography

interface ForgotPasswordFormValues {
  email: string
}

/**
 * Forgot Password Form Component
 * Xử lý yêu cầu reset mật khẩu
 * 
 * @param onSuccess - Callback khi gửi email thành công
 * @param onError - Callback khi gửi email thất bại
 * @param onSwitchToLogin - Callback để chuyển về form đăng nhập
 */
function ForgotPasswordForm({
  onSuccess,
  onError,
  onSwitchToLogin,
}: ForgotPasswordFormProps): React.ReactElement {
  const [form] = Form.useForm<ForgotPasswordFormValues>()
  const [loading, setLoading] = useState<boolean>(false)
  const [emailSent, setEmailSent] = useState<boolean>(false)

  const handleSubmit: FormProps<ForgotPasswordFormValues>['onFinish'] = async (values) => {
    setLoading(true)
    try {
      await forgotPassword(values.email)
      setEmailSent(true)
      message.success('Password reset email has been sent! Please check your inbox.')

      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      const errorMessage =
        (error as { data?: { message?: string }; message?: string })?.data?.message ||
        (error as { message?: string })?.message ||
        'Failed to send email. Please try again!'
      message.error(errorMessage)

      if (onError) {
        onError(error)
      }
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
    return (
      <Card
        style={{
          width: '100%',
          margin: '0 auto',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          borderRadius: '8px',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
          <div>
            <Title level={2}>Check your email</Title>
            <Text type="secondary">
              We have sent a password reset link to your email.
              <br />
              Please check your inbox and follow the instructions.
            </Text>
          </div>

          <Button
            type="link"
            icon={<ArrowLeftOutlined />}
            onClick={() => {
              setEmailSent(false)
              form.resetFields()
              onSwitchToLogin?.()
            }}
          >
            Back to sign in
          </Button>
        </Space>
      </Card>
    )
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
          <Title level={2}>Forgot Password</Title>
          <Text type="secondary">Enter your email to receive a password reset link</Text>
        </div>

        <Form
          form={form}
          name="forgotPassword"
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          autoComplete="off"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email!' },
              {
                pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message: 'Invalid email format!',
              },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ marginTop: 16 }}
            >
              Send Reset Email
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Button
            type="link"
            icon={<ArrowLeftOutlined />}
            onClick={() => {
              form.resetFields()
              onSwitchToLogin?.()
            }}
          >
            Back to sign in
          </Button>
        </div>
      </Space>
    </Card>
  )
}

export default ForgotPasswordForm

