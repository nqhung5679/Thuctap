// 1. React imports
// (Không có React imports trong component này)

// 2. Third-party libraries
import { Typography } from 'antd'

// 3. Styles
import './Resources.css'

const { Title, Paragraph } = Typography

/**
 * Resources Component
 * Trang resources - Coming soon
 */
function Resources(): React.ReactElement {
  return (
    <div style={{ padding: '24px', textAlign: 'center' }}>
      <Title level={2}>Resources</Title>
      <Paragraph>Coming soon...</Paragraph>
    </div>
  )
}

export default Resources



