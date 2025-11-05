import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Space } from 'antd'
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { forgotPassword } from '../services/authService'

const { Title, Text } = Typography

/**
 * Forgot Password Form Component
 * Handles password reset request
 */
function ForgotPasswordForm({ onSuccess, onError, onSwitchToLogin }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      await forgotPassword(values.email)
      setEmailSent(true)
      message.success('Email khôi phục mật khẩu đã được gửi! Vui lòng kiểm tra hộp thư của bạn.')
      
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      const errorMessage = error?.data?.message || error?.message || 'Gửi email thất bại. Vui lòng thử lại!'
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
            <Title level={2}>Kiểm tra email của bạn</Title>
            <Text type="secondary">
              Chúng tôi đã gửi link khôi phục mật khẩu đến email của bạn.
              <br />
              Vui lòng kiểm tra hộp thư và làm theo hướng dẫn.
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
            Quay lại đăng nhập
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
          <Title level={2}>Quên mật khẩu</Title>
          <Text type="secondary">
            Nhập email của bạn để nhận link khôi phục mật khẩu
          </Text>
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
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Nhập email của bạn"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ marginTop: 16 }}
            >
              Gửi email khôi phục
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
            Quay lại đăng nhập
          </Button>
        </div>
      </Space>
    </Card>
  )
}

export default ForgotPasswordForm

