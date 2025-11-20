// 1. React imports
import { useState, useEffect, useMemo } from 'react'

// 2. Third-party libraries
import { Card, Descriptions, Avatar, Typography, Spin, Alert, Button, Menu } from 'antd'
import { UserOutlined, LockOutlined, ReloadOutlined, IdcardOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'

// 3. Internal imports - Components
import ChangePassword from './ChangePassword'

// 4. Internal imports - Services/Utils
import { getProfile, type UserProfileResponse } from '@/features/auth/services'

// 5. Styles
import './Profile.css'
import './ChangePassword.css'

const { Title, Text } = Typography

const NAV_ITEMS: MenuProps['items'] = [
  {
    key: 'info',
    icon: <UserOutlined />,
    label: 'Profile Information',
  },
  {
    key: 'password',
    icon: <LockOutlined />,
    label: 'Change Password',
  },
]

/**
 * Profile Component
 * Trang profile hiển thị thông tin user và cho phép đổi mật khẩu
 */
function Profile(): React.ReactElement {
  const [user, setUser] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<string>('info')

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

  const activeNav = useMemo(
    () => NAV_ITEMS?.find((item) => item && 'key' in item && item.key === activeSection),
    [activeSection],
  )

  const renderProfileInfo = (): React.ReactNode => {
    if (loading) {
      return (
        <div className="profile-loader">
          <Spin size="large" />
          <Text type="secondary">Loading your profile...</Text>
        </div>
      )
    }

    if (error) {
      return (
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
      )
    }

    if (!user) {
      return null
    }

    return (
      <div className="profile-details">
        <div className="profile-avatar-section">
          <Avatar size={120} icon={<UserOutlined />} src={user.avatarUrl} className="profile-avatar" />
          <div className="profile-avatar-meta">
            <Title level={4} className="profile-name">
              {`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email}
            </Title>
            <Text type="secondary">Manage how your basic information shows up</Text>
          </div>
        </div>

        <Descriptions
          column={1}
          bordered
          labelStyle={{ width: '180px', fontWeight: 600 }}
          contentStyle={{ fontSize: 16 }}
          className="profile-descriptions"
        >
          <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
          <Descriptions.Item label="First Name">{user.firstName || '-'}</Descriptions.Item>
          <Descriptions.Item label="Last Name">{user.lastName || '-'}</Descriptions.Item>
          <Descriptions.Item label="Bio">{user.bio || '-'}</Descriptions.Item>
          {user.roleNames && user.roleNames.length > 0 && (
            <Descriptions.Item label="Roles">{user.roleNames.join(', ')}</Descriptions.Item>
          )}
          <Descriptions.Item label="Status">
            <Text type={user.active ? 'success' : 'danger'}>{user.active ? 'Active' : 'Inactive'}</Text>
          </Descriptions.Item>
        </Descriptions>

        <div className="profile-actions">
          <Button icon={<ReloadOutlined />} onClick={loadProfile}>
            Refresh Profile
          </Button>
        </div>
      </div>
    )
  }

  const renderContent = (): React.ReactNode => {
    if (activeSection === 'password') {
      return <ChangePassword />
    }
    return renderProfileInfo()
  }

  return (
    <div className="profile">
      <Card className="profile-card" bodyStyle={{ padding: 32 }}>
        <div className="profile-body">
          <aside className="profile-sidebar">
            <div className="profile-header">
              <IdcardOutlined className="profile-header-icon" />
              <Title level={3} className="profile-title">
                Account
              </Title>
              <Text type="secondary">Manage your account</Text>
            </div>
            <Menu
              mode="inline"
              items={NAV_ITEMS}
              selectedKeys={[activeSection]}
              onClick={({ key }) => setActiveSection(key)}
              className="profile-menu"
            />
          </aside>
          <section className="profile-main">
            <div className="profile-content-header">
              <Title level={3}>{(activeNav && 'label' in activeNav && activeNav.label) || 'Profile'}</Title>
            </div>
            <div className="profile-info-content">{renderContent()}</div>
          </section>
        </div>
      </Card>
    </div>
  )
}

export default Profile

