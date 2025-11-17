// 1. React imports
import { useState, useEffect } from 'react'

// 2. Third-party libraries
import { Card, Tabs, Descriptions, Avatar, Space, Typography, Spin, Alert, Button } from 'antd'
import { UserOutlined, LockOutlined, ReloadOutlined } from '@ant-design/icons'
import type { TabsProps } from 'antd'

// 3. Internal imports - Components
import ChangePassword from './ChangePassword'

// 4. Internal imports - Services/Utils
import { getProfile, type UserProfileResponse } from '@/features/auth/services'

// 5. Styles
import './Profile.css'
import './ChangePassword.css'

const { Title } = Typography

/**
 * Profile Component
 * Trang profile hiển thị thông tin user và cho phép đổi mật khẩu
 */
function Profile(): React.ReactElement {
  const [user, setUser] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadProfile = async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const profileData = await getProfile()
      setUser(profileData)
    } catch (err) {
      console.error('Failed to load profile:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to load profile'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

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
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" />
            </div>
          ) : error ? (
            <Alert
              message="Error loading profile"
              description={error}
              type="error"
              showIcon
              action={
                <Button size="small" icon={<ReloadOutlined />} onClick={loadProfile}>
                  Retry
                </Button>
              }
            />
          ) : user ? (
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div style={{ textAlign: 'center' }}>
                <Avatar size={120} icon={<UserOutlined />} src={user?.avatarUrl} />
              </div>
              <Descriptions bordered column={1}>
                <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
                <Descriptions.Item label="First Name">{user.firstName || '-'}</Descriptions.Item>
                <Descriptions.Item label="Last Name">{user.lastName || '-'}</Descriptions.Item>
                <Descriptions.Item label="Bio">{user.bio || '-'}</Descriptions.Item>
                {user.roleNames && user.roleNames.length > 0 && (
                  <Descriptions.Item label="Roles">
                    {user.roleNames.join(', ')}
                  </Descriptions.Item>
                )}
                <Descriptions.Item label="Status">
                  <Typography.Text type={user.active ? 'success' : 'danger'}>
                    {user.active ? 'Active' : 'Inactive'}
                  </Typography.Text>
                </Descriptions.Item>
              </Descriptions>
              <div style={{ textAlign: 'center' }}>
                <Button icon={<ReloadOutlined />} onClick={loadProfile}>
                  Refresh Profile
                </Button>
              </div>
            </Space>
          ) : null}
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

