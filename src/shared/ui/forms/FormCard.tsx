// 1. React imports
import React from 'react'

// 2. Third-party libraries
import { Card, Space, Typography } from 'antd'
import type { CardProps } from 'antd'

// 3. Types
const { Title, Text } = Typography

export interface FormCardProps extends CardProps {
  title?: string
  subtitle?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
}

/**
 * FormCard Component
 * Wrapper Card chung cho các form authentication
 * 
 * @example
 * <FormCard 
 *   title="Sign In"
 *   subtitle="Please enter your login credentials"
 *   footer={<SwitchFormLink />}
 * >
 *   {/* Form content *\/}
 * </FormCard>
 */
function FormCard({
  title,
  subtitle,
  footer,
  children,
  className = '',
  ...cardProps
}: FormCardProps): React.ReactElement {
  return (
    <Card className={className} {...cardProps}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {title && (
          <div style={{ textAlign: 'center' }}>
            <Title level={2}>{title}</Title>
            {subtitle && <Text type="secondary">{subtitle}</Text>}
          </div>
        )}

        {children}

        {footer && <div style={{ textAlign: 'center' }}>{footer}</div>}
      </Space>
    </Card>
  )
}

export default FormCard

