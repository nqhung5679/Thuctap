// 1. React imports
// (Không có React imports trong component này)

// 2. Third-party libraries
import { Typography } from 'antd'

// 3. Internal imports
import { RoadmapList } from '@/features/roadmap'
import { FilterProviderWithData } from '@/shared/contexts'

// 4. Styles
import './Dashboard.css'

const { Title, Paragraph } = Typography

/**
 * Dashboard Component
 * Trang dashboard với danh sách roadmap
 * Wrapped with FilterProviderWithData to enable shared filter state and cached data (lifting state up)
 */
function Dashboard(): React.ReactElement {
  return (
    <FilterProviderWithData>
      <div style={{ padding: '24px' }}>
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <Title level={2}>Roadmaps</Title>
          <Paragraph>Khám phá các lộ trình học tập của bạn</Paragraph>
        </div>
        <RoadmapList />
      </div>
    </FilterProviderWithData>
  )
}

export default Dashboard
