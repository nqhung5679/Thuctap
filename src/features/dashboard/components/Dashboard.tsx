// 1. React imports
// (Không có React imports trong component này)

// 2. Third-party libraries
import { Typography } from 'antd'

// 3. Styles
import './Dashboard.css'

const { Title, Paragraph } = Typography

/**
 * Dashboard Component
 * Trang dashboard - Coming soon
 */
function Dashboard(): React.ReactElement {
  return (
    <div style={{ padding: '24px', textAlign: 'center' }}>
      <Title level={2}>Roadmaps</Title>
      <Paragraph>Coming soon...</Paragraph>
    </div>
  )
}

export default Dashboard

