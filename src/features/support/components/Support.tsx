// 1. React imports
// (Không có React imports trong component này)

// 2. Third-party libraries
import { Typography } from 'antd'

// 3. Styles
import './Support.css'

const { Title, Paragraph } = Typography

/**
 * Support Component
 * Trang support - Coming soon
 */
function Support(): React.ReactElement {
  return (
    <div style={{ padding: '24px', textAlign: 'center' }}>
      <Title level={2}>Support</Title>
      <Paragraph>Coming soon...</Paragraph>
    </div>
  )
}

export default Support



