// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Layout, Menu, Dropdown, Avatar, Space, Typography } from 'antd'
import { UserOutlined, LogoutOutlined, ProfileOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'

// 3. Internal imports - Services/Utils
import { logout } from '@/features/auth/services'
import { ROUTES, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem, removeStorageItem, normalizeImageUrl } from '@/shared/utils'

// 4. Types
import type { User } from '@/features/auth/types'

// 5. Styles
import './UserLayout.css'

const { Header, Content } = Layout
const { Text } = Typography

/**
 * UserLayout Component
 * Layout chung cho các trang sau khi đăng nhập
 *
 * @param children - Nội dung trang
 */
interface UserLayoutProps {
  children: React.ReactNode
}

function UserLayout({ children }: UserLayoutProps): React.ReactElement {
  const navigate = useNavigate()
  const location = useLocation()
  const [user] = useState<User | null>(() => getStorageItem<User>(STORAGE_KEYS.USER))

  const handleLogout = async (): Promise<void> => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Luôn xóa tokens và user info dù API call thành công hay thất bại
      removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
      removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
      removeStorageItem(STORAGE_KEYS.USER)

      // Dispatch custom logout event để App component cập nhật state
      window.dispatchEvent(new Event('logout'))

      // Navigate to login page
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  const handleProfileClick = (): void => {
    navigate(ROUTES.USER.PROFILE)
  }

  const handleLoginClick = (): void => {
    navigate(ROUTES.LOGIN)
  }

  const userMenuItems: MenuProps['items'] = user
    ? [
        {
          key: 'profile',
          label: 'Profile',
          icon: <ProfileOutlined />,
          onClick: handleProfileClick,
        },
        {
          type: 'divider',
        },
        {
          key: 'logout',
          label: 'Logout',
          icon: <LogoutOutlined />,
          onClick: handleLogout,
        },
      ]
    : [
        {
          key: 'login',
          label: 'Login',
          icon: <UserOutlined />,
          onClick: handleLoginClick,
        },
      ]

  const navItems = [
    {
      key: ROUTES.USER.DASHBOARD,
      label: 'Roadmaps',
    },
    {
      key: ROUTES.USER.RESOURCES,
      label: 'Resources',
    },
    {
      key: ROUTES.USER.SUPPORT,
      label: 'Support',
    },
  ]

  const handleNavClick = ({ key }: { key: string }): void => {
    navigate(key)
  }

  return (
    <Layout className="user-layout">
      <Header className="user-layout-header">
        <div className="user-layout-brand">
          <Text className="brand-text" strong>
            ROADMAP
          </Text>
        </div>
        <Menu
          mode="horizontal"
          items={navItems}
          selectedKeys={[location.pathname]}
          onClick={handleNavClick}
          className="user-layout-nav"
        />
        {user ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space className="user-layout-avatar" style={{ cursor: 'pointer' }}>
              <Avatar
                src={normalizeImageUrl(user?.avatarUrl)}
                icon={!user?.avatarUrl ? <UserOutlined /> : undefined}
              >
                {!user?.avatarUrl && user?.firstName
                  ? `${user.firstName[0]}${user.lastName ? user.lastName[0] : ''}`.trim().toUpperCase()
                  : null}
              </Avatar>
            </Space>
          </Dropdown>
        ) : (
          <Space className="user-layout-avatar" style={{ cursor: 'pointer' }} onClick={handleLoginClick}>
            <Text>Login</Text>
          </Space>
        )}
      </Header>
      <Content className="user-layout-content">{children}</Content>
    </Layout>
  )
}

export default UserLayout

