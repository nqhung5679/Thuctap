// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import type { ButtonProps } from 'antd'

// 3. Types
export interface BackButtonProps extends Omit<ButtonProps, 'type' | 'icon'> {
  text?: string
  onClick: () => void
}

/**
 * BackButton Component
 * Button quay lại với icon
 * 
 * @example
 * <BackButton 
 *   onClick={onSwitchToLogin}
 *   text="Back to sign in"
 * />
 */
function BackButton({
  text = 'Back',
  onClick,
  ...buttonProps
}: BackButtonProps): React.ReactElement {
  return (
    <Button
      type="link"
      icon={<ArrowLeftOutlined />}
      onClick={onClick}
      {...buttonProps}
    >
      {text}
    </Button>
  )
}

export default BackButton


