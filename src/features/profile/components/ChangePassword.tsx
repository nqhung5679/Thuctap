// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Form, Input, Button, Card, message, ConfigProvider } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import type { FormProps } from 'antd'

// 3. Internal imports - Services/Utils
import { changePassword } from '@/features/auth/services'

// 4. Types
import type { ChangePasswordData } from '../types'

// 5. Styles
import './ChangePassword.css'

/**
 * ChangePassword Component
 * Form to change user password
 */
function ChangePassword(): React.ReactElement {
  const [form] = Form.useForm<ChangePasswordData>()
  const [loading, setLoading] = useState<boolean>(false)
  const [success, setSuccess] = useState<boolean>(false)

  const onFinish: FormProps<ChangePasswordData>['onFinish'] = async (values) => {
    setLoading(true)
    try {
      // Call API to change password
      // Backend only needs oldPassword and newPassword (confirmNewPassword is for frontend validation only)
      await changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      })

      // Show success message with longer duration
      message.success({
        content: 'Password changed successfully! You can now use your new password to log in.',
        duration: 5,
      })
      
      // Reset form fields (this also clears validation states)
      form.resetFields()
      setSuccess(true)
      
      // Reset success state after a short delay to allow visual feedback
      setTimeout(() => {
        setSuccess(false)
      }, 2000)
    } catch (error) {
      console.error('Change password error:', error)
      
      // Handle error from ApiResponse wrapper
      const errorData = (error as any)?.data
      let errorMessage = 'Failed to change password. Please check your old password and try again!'
      
      if (errorData) {
        // Handle ApiResponse error format
        if (errorData.error?.message) {
          errorMessage = errorData.error.message
        } else if (errorData.message) {
          errorMessage = errorData.message
        }
      } else if ((error as any)?.message) {
        errorMessage = (error as any).message
      }
      
      message.error({
        content: errorMessage,
        duration: 5,
      })
    } finally {
      setLoading(false)
    }
  }

  // Validate old password - basic validation, backend will verify actual password
  const validateOldPassword = async (_rule: unknown, value: string): Promise<void> => {
    if (!value) {
      return Promise.reject(new Error('Please enter old password!'))
    }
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

