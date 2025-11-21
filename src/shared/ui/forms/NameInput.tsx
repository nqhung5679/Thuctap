// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Form, Input } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import type { FormItemProps } from 'antd'

// 3. Internal imports - Constants
import { NAME_PATTERN, VALIDATION_LIMITS } from '@/features/auth/constants'

// 4. Types
export interface NameInputProps extends Omit<FormItemProps, 'name' | 'label'> {
  name: string
  label: string
  placeholder?: string
  required?: boolean
  normalize?: (value: string) => string
}

/**
 * NameInput Component
 * Input cho first name và last name với validation
 * 
 * @example
 * <NameInput 
 *   name="firstName"
 *   label="First Name"
 *   placeholder="Enter your first name"
 * />
 */
function NameInput({
  name,
  label,
  placeholder,
  required = true,
  normalize = (value) => value?.trim(),
  ...formItemProps
}: NameInputProps): React.ReactElement {
  return (
    <Form.Item
      name={name}
      label={label}
      normalize={normalize}
      rules={[
        { required, message: `Please enter your ${label.toLowerCase()}!` },
        {
          min: VALIDATION_LIMITS.NAME_MIN_LENGTH,
          message: `${label} must be at least ${VALIDATION_LIMITS.NAME_MIN_LENGTH} characters!`,
        },
        {
          max: VALIDATION_LIMITS.NAME_MAX_LENGTH,
          message: `${label} must not exceed ${VALIDATION_LIMITS.NAME_MAX_LENGTH} characters!`,
        },
        {
          pattern: NAME_PATTERN,
          message: `${label} can only contain letters, spaces, hyphens, and apostrophes!`,
        },
      ]}
      {...formItemProps}
    >
      <Input prefix={<UserOutlined />} placeholder={placeholder || `Enter your ${label.toLowerCase()}`} />
    </Form.Item>
  )
}

export default NameInput


