// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Form, Input } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import type { FormItemProps } from 'antd'

// 3. Internal imports - Constants
import { PASSWORD_PATTERN, VALIDATION_LIMITS } from '@/features/auth/constants'

// 4. Types
export interface PasswordInputProps extends Omit<FormItemProps, 'name' | 'label'> {
  name?: string
  label?: string
  placeholder?: string
  required?: boolean
  minLength?: number
  maxLength?: number
  showPatternValidation?: boolean
  hasFeedback?: boolean
}

/**
 * PasswordInput Component
 * Password input với validation rules và icon
 * 
 * @example
 * <PasswordInput 
 *   name="password"
 *   label="Password"
 *   minLength={8}
 *   showPatternValidation={true}
 * />
 */
function PasswordInput({
  name = 'password',
  label = 'Password',
  placeholder = 'Enter your password',
  required = true,
  minLength = VALIDATION_LIMITS.PASSWORD_MIN_LENGTH,
  maxLength = VALIDATION_LIMITS.PASSWORD_MAX_LENGTH,
  showPatternValidation = false,
  hasFeedback = false,
  ...formItemProps
}: PasswordInputProps): React.ReactElement {
  const rules: FormItemProps['rules'] = [
    { required, message: `Please enter your ${label.toLowerCase()}!` },
    {
      min: minLength,
      message: `Password must be at least ${minLength} characters!`,
    },
    {
      max: maxLength,
      message: `Password must not exceed ${maxLength} characters!`,
    },
  ]

  if (showPatternValidation) {
    rules.push({
      pattern: PASSWORD_PATTERN,
      message: 'Password must contain uppercase, lowercase, number and special character!',
    })
  }

  return (
    <Form.Item
      name={name}
      label={label}
      rules={rules}
      hasFeedback={hasFeedback}
      {...formItemProps}
    >
      <Input.Password prefix={<LockOutlined />} placeholder={placeholder} />
    </Form.Item>
  )
}

export default PasswordInput


