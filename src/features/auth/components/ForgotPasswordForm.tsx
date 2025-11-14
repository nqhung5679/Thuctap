import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space } from 'antd'
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { forgotPassword } from '../services/authService'

const { Title, Text } = Typography

type Props = {
  onSuccess?: (res: unknown) => void
  onError?: (err: unknown) => void
  onSwitchToLogin?: () => void
}

type ForgotFields = {
  email: string
}

function ForgotPasswordForm({ onSuccess, onError, onSwitchToLogin }: Props) {
  const [form] = Form.useForm<ForgotFields>()
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleSubmit = async (values: ForgotFields) => {
    setLoading(true)
    try {
      const res = await forgotPassword({ email: values.email })
      setEmailSent(true)
      message.success('If that email exists, we sent a reset link.')
      onSuccess?.(res)
    } catch (err) {
      console.error('Forgot password error:', err)
      const e = err as any
      message.error(e?.data?.message || e?.message || 'Request failed')
      onError?.(err)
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

