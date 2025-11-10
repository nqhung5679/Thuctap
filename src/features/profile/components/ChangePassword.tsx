// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Form, Input, Button, Card, message, ConfigProvider } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import type { FormProps } from 'antd'

// 3. Internal imports - Services/Utils
import { STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'

// 4. Types
import type { ChangePasswordData } from '../types'
import type { User } from '@/features/auth/types'

// 5. Styles
import './ChangePassword.css'

/**
 * ChangePassword Component
 * Form to change user password
 */
function ChangePassword(): React.ReactElement {
  const [form] = Form.useForm<ChangePasswordData>()
  const [loading, setLoading] = useState<boolean>(false)

  // Get current user email to verify old password (for demo account)
  const currentUser = getStorageItem<User>(STORAGE_KEYS.USER_INFO)
  const currentUserEmail = currentUser?.email || ''

  const onFinish: FormProps<ChangePasswordData>['onFinish'] = async (_values) => {
    setLoading(true)
    try {
      // TODO: Gọi API đổi mật khẩu
      // API sẽ nhận: { oldPassword, newPassword, confirmNewPassword }
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
      
      message.success('Password changed successfully!')
      form.resetFields()
    } catch (error) {
      console.error('Change password error:', error)
      message.error('Failed to change password. Please try again!')
    } finally {
      setLoading(false)
    }
  }

  // Validate old password - for demo account, check against demo password
  const validateOldPassword = async (_rule: unknown, value: string): Promise<void> => {
    if (!value) {
      return Promise.reject(new Error('Please enter old password!'))
    }

    // For demo account, verify against demo password
    if (currentUserEmail === 'demo@roadmap.com') {
      const DEMO_PASSWORD = 'Demo123!@#'
      if (value !== DEMO_PASSWORD) {
        return Promise.reject(new Error('Old password is incorrect!'))
      }
    }

    // TODO: For real accounts, call API to verify old password
    // const isValid = await verifyOldPassword(value)
    // if (!isValid) {
    //   return Promise.reject(new Error('Old password is incorrect!'))
    // }

    return Promise.resolve()
  }

  return (
    <div className="change-password">
      <Card>
        <ConfigProvider
          form={{
            requiredMark: (label, { required }) =>
              required ? (
                <>
                  {label} <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                </>
              ) : (
                label
              ),
          }}
        >
          <Form
            form={form}
            name="changePassword"
            onFinish={onFinish}
            layout="vertical"
            autoComplete="off"
            size="large"
          >
            <Form.Item
              label="Old Password"
              name="oldPassword"
              required
              rules={[{ validator: validateOldPassword }]}
            >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter old password"
            />
          </Form.Item>

          <Form.Item
            label="New Password"
            name="newPassword"
            rules={[
              { required: true, message: 'Please enter new password!' },
              { min: 8, message: 'Password must be at least 8 characters!' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/,
                message: 'Password must contain uppercase, lowercase, number and special character!',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter new password"
            />
          </Form.Item>

          <Form.Item
            label="Confirm New Password"
            name="confirmNewPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Please confirm new password!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('Passwords do not match!'))
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirm new password"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Change Password
            </Button>
          </Form.Item>
        </Form>
        </ConfigProvider>
      </Card>
    </div>
  )
}

export default ChangePassword

