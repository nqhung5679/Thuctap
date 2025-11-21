// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Form, Input } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import type { FormItemProps } from 'antd'

// 3. Internal imports - Constants
import { PASSWORD_PATTERN, VALIDATION_LIMITS } from '@/features/auth/constants'

// 4. Types
export interface ConfirmPasswordInputProps extends Omit<FormItemProps, 'name' | 'label'> {
  name?: string
  passwordFieldName?: string
  label?: string
  placeholder?: string
  required?: boolean
  minLength?: number
  showPatternValidation?: boolean
  hasFeedback?: boolean
}

/**
 * ConfirmPasswordInput Component
 * Confirm password input với validation so khớp password
 * 
 * @example
 * <ConfirmPasswordInput 
 *   name="confirmPassword"
 *   passwordFieldName="password"
 *   label="Confirm Password"
 * />
 */
function ConfirmPasswordInput({
  name = 'confirmPassword',
  passwordFieldName = 'password',
  label = 'Confirm Password',
  placeholder = 'Re-enter your password',
  required = true,
  minLength = VALIDATION_LIMITS.PASSWORD_MIN_LENGTH_REGISTER,
  showPatternValidation = false,
  hasFeedback = true,
  ...formItemProps
}: ConfirmPasswordInputProps): React.ReactElement {
  return (
    <Form.Item
      name={name}
      label={label}
      dependencies={[passwordFieldName]}
      rules={[
        { required, message: `Please confirm your password!` },
        ({ getFieldValue, getFieldError }) => ({
          validator(_, value) {
            const password = getFieldValue(passwordFieldName) as string
            const passwordErrors = getFieldError(passwordFieldName)

            // Nếu trường password có lỗi, confirm password cũng nên không hợp lệ
            if (passwordErrors && passwordErrors.length > 0) {
              return Promise.reject(new Error('Password must be valid first!'))
            }

            // Kiểm tra xem password có đáp ứng tất cả yêu cầu không (nếu có pattern validation)
            if (showPatternValidation && password) {
              const minLengthValid = password.length >= minLength
              const hasPattern = PASSWORD_PATTERN.test(password)

              if (!minLengthValid || !hasPattern) {
                return Promise.reject(new Error('Password must be valid first!'))
              }
            }

            // Kiểm tra xem các mật khẩu có khớp không
            if (!value || password === value) {
              return Promise.resolve()
            }
            return Promise.reject(new Error('Passwords do not match!'))
          },
        }),
      ]}
      hasFeedback={hasFeedback}
      {...formItemProps}
    >
      <Input.Password prefix={<LockOutlined />} placeholder={placeholder} />
    </Form.Item>
  )
}

export default ConfirmPasswordInput


