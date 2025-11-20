import { useTransition } from 'react'
import { Form, Input, Button, ConfigProvider, notification } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import type { FormProps } from 'antd'
import { changePassword } from '@/features/auth/services'
import { getErrorMessage } from '@/shared/utils/api-error'
import type { ChangePasswordData } from '../types'
import './ChangePassword.css'

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/
const MIN_PASSWORD_LENGTH = 8

const validateConfirmPassword = ({ getFieldValue }: any) => ({
  validator(_: any, value: string) {
    if (!value || getFieldValue('newPassword') === value) {
      return Promise.resolve()
    }
    return Promise.reject(new Error('Passwords do not match!'))
  },
})

function ChangePassword() {
  const [form] = Form.useForm<ChangePasswordData>()
  const [api, contextHolder] = notification.useNotification()
  const [isPending, startTransition] = useTransition()

  const onFinish: FormProps<ChangePasswordData>['onFinish'] = (values) => {
    startTransition(async () => {
      try {
        await changePassword({
          oldPassword: values.oldPassword,
          newPassword: values.newPassword,
        })

        api.success({
          message: 'Password updated',
          description: 'Your password was changed successfully. Please use it next time you log in.',
          placement: 'topRight',
          duration: 4,
        })
        
        form.resetFields()
      } catch (error) {
        api.error({
          message: 'Password update failed',
          description: getErrorMessage(error),
          placement: 'topRight',
          duration: 5,
        })
      }
    })
  }

  const renderRequiredMark = (label: React.ReactNode, { required }: { required: boolean }) => (
    required ? (
      <span>
        {label} <span className="change-password-required-mark">*</span>
      </span>
    ) : (
      label
    )
  )

  return (
    <div className="change-password">
      {contextHolder}
      <ConfigProvider form={{ requiredMark: renderRequiredMark }}>
        <Form
          form={form}
          name="changePassword"
          onFinish={onFinish}
          layout="vertical"
          autoComplete="off"
          size="large"
          className="change-password-form"
        >
          <Form.Item 
            label="Old Password" 
            name="oldPassword" 
            rules={[{ required: true, message: 'Please enter old password!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter old password" />
          </Form.Item>

          <Form.Item
            label="New Password"
            name="newPassword"
            rules={[
              { required: true, message: 'Please enter new password!' },
              { min: MIN_PASSWORD_LENGTH, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters!` },
              { pattern: PASSWORD_REGEX, message: 'Password must contain uppercase, lowercase, number and special character!' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Enter new password" />
          </Form.Item>

          <Form.Item
            label="Confirm New Password"
            name="confirmNewPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Please confirm new password!' },
              validateConfirmPassword,
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Confirm new password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isPending} block>
              Change Password
            </Button>
          </Form.Item>
        </Form>
      </ConfigProvider>
    </div>
  )
}

export default ChangePassword