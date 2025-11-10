// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Card, Tabs, Descriptions, Avatar, Space, Typography } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import type { TabsProps } from 'antd'

// 3. Internal imports - Components
import ChangePassword from './ChangePassword'

// 4. Internal imports - Services/Utils
import { STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'

// 5. Types
import type { User } from '@/features/auth/types'

// 6. Styles
import './Profile.css'
import './ChangePassword.css'

const { Title } = Typography

/**
 * Profile Component
 * Trang profile hiển thị thông tin user và cho phép đổi mật khẩu
 */
function Profile(): React.ReactElement {
  const [user] = useState<User | null>(() => {
    return getStorageItem<User>(STORAGE_KEYS.USER_INFO)
  })

  const tabItems: TabsProps['items'] = [
    {
      key: 'info',
      label: (
        <Space>
          <UserOutlined />
          <Typography.Text>Profile Information</Typography.Text>
        </Space>
      ),
      children: (
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Avatar size={120} icon={<UserOutlined />} src={user?.avatar} />
            </div>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
              <Descriptions.Item label="First Name">{user?.firstName}</Descriptions.Item>
              <Descriptions.Item label="Last Name">{user?.lastName}</Descriptions.Item>
              <Descriptions.Item label="Bio">{user?.bio || '-'}</Descriptions.Item>
              {user?.createdAt && (
                <Descriptions.Item label="Member Since">
                  {new Date(user.createdAt).toLocaleDateString()}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Space>
        </Card>
      ),
    },
    {
      key: 'password',
      label: (
        <Space>
          <LockOutlined />
          <Typography.Text>Change Password</Typography.Text>
        </Space>
      ),
      children: <ChangePassword />,
    },
  ]

  return (
    <div className="profile">
      <Card>
        <Title level={2}>Profile</Title>
        <Tabs defaultActiveKey="info" items={tabItems} />
      </Card>
    </div>
  )
}

export default Profile

