// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Button } from 'antd'
import type { ButtonProps } from 'antd'

// 3. Types
export interface SubmitButtonProps extends Omit<ButtonProps, 'htmlType' | 'type'> {
  loading?: boolean
  children: React.ReactNode
  block?: boolean
}

/**
 * SubmitButton Component
 * Button submit với loading state và styling thống nhất
 * 
 * @example
 * <SubmitButton 
 *   loading={loading}
 *   block
 * >
 *   Sign In
 * </SubmitButton>
 */
function SubmitButton({
  loading = false,
  children,
  block = true,
  className = '',
  ...buttonProps
}: SubmitButtonProps): React.ReactElement {
  return (
    <Button
      type="primary"
      htmlType="submit"
      loading={loading}
      block={block}
      className={className}
      {...buttonProps}
    >
      {children}
    </Button>
  )
}

export default SubmitButton


