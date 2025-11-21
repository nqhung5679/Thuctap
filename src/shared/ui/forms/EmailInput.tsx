// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Form, Input } from 'antd'
import { UserOutlined, MailOutlined } from '@ant-design/icons'
import type { FormItemProps } from 'antd'

// 3. Internal imports - Constants
import { EMAIL_PATTERN, VALIDATION_LIMITS } from '@/features/auth/constants'

// 4. Types
export interface EmailInputProps extends Omit<FormItemProps, 'name' | 'label'> {
  name?: string
  label?: string
  placeholder?: string
  required?: boolean
  icon?: 'user' | 'mail'
  normalize?: (value: string) => string
}

/**
 * EmailInput Component
 * Input field cho email với validation rules và icon
 * 
 * @example
 * <EmailInput 
 *   name="email"
 *   label="Email"
 *   placeholder="Enter your email"
 *   required
 * />
 */
function EmailInput({
  name = 'email',
  label = 'Email',
  placeholder = 'Enter your email',
  required = true,
  icon = 'mail',
  normalize = (value) => value?.trim(),
  ...formItemProps
}: EmailInputProps): React.ReactElement {
  const IconComponent = icon === 'user' ? UserOutlined : MailOutlined

  return (
    <Form.Item
      name={name}
      label={label}
      normalize={normalize}
      rules={[
        { required, message: `Please enter your ${label.toLowerCase()}!` },
        {
          pattern: EMAIL_PATTERN,
          message: 'Invalid email format!',
        },
        {
          max: VALIDATION_LIMITS.EMAIL_MAX_LENGTH,
          message: `Email must not exceed ${VALIDATION_LIMITS.EMAIL_MAX_LENGTH} characters!`,
        },
      ]}
      {...formItemProps}
    >
      <Input prefix={<IconComponent />} placeholder={placeholder} />
    </Form.Item>
  )
}

export default EmailInput


