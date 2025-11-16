// 1. React imports
import { useState } from 'react'

// 2. Third-party libraries
import { Avatar, Typography, Menu, Tag } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, EditOutlined, SafetyOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'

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

type MenuItem = Required<MenuProps>['items'][number]

/**
 * Profile Component
 * Trang profile hiển thị thông tin user và cho phép đổi mật khẩu
 */
function Profile(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<string>('info')
  const [user] = useState<User | null>(() => {
    return getStorageItem<User>(STORAGE_KEYS.USER)
  })

  const menuItems: MenuItem[] = [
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

  const handleMenuClick = ({ key }: { key: string }): void => {
    setActiveTab(key)
  }

  return (
    <div className="profile">
      <div className="profile-body">
        <div className="profile-sidebar">
          <div className="profile-header">
            <Title level={2} className="profile-title">
              Profile Settings
            </Title>
          </div>
          <Menu
            mode="vertical"
            selectedKeys={[activeTab]}
            items={menuItems}
            onClick={handleMenuClick}
            className="profile-menu"
          />
        </div>
        <div className="profile-main">
          {activeTab === 'info' && (
            <div className="profile-info-content">
              <div className="profile-avatar-section">
                <Avatar size={120} icon={<UserOutlined />} src={user?.avatar} className="profile-avatar" />
              </div>
              <div className="profile-details">
                <div className="profile-details-grid">
                  <div className="profile-field">
                    <div className="profile-field-label">
                      <MailOutlined className="field-icon" />
                      <span>Email</span>
                      <span className="required-asterisk">*</span>
                    </div>
                    <div className="profile-field-value">{user?.email || '-'}</div>
                  </div>
                  <div className="profile-field">
                    <div className="profile-field-label">
                      <SafetyOutlined className="field-icon" />
                      <span>User Role</span>
                    </div>
                    <div className="profile-field-value">
                      {user?.roleNames && user.roleNames.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {user.roleNames.map((role, index) => (
                            <Tag key={index} color="blue">
                              {role}
                            </Tag>
                          ))}
                        </div>
                      ) : (
                        '-'
                      )}
                    </div>
                  </div>
                  <div className="profile-field">
                    <div className="profile-field-label">
                      <IdcardOutlined className="field-icon" />
                      <span>First Name</span>
                    </div>
                    <div className="profile-field-value">{user?.firstName || '-'}</div>
                  </div>
                  <div className="profile-field">
                    <div className="profile-field-label">
                      <IdcardOutlined className="field-icon" />
                      <span>Last Name</span>
                    </div>
                    <div className="profile-field-value">{user?.lastName || '-'}</div>
                  </div>
                  <div className="profile-field profile-field-full">
                    <div className="profile-field-label">
                      <EditOutlined className="field-icon" />
                      <span>Bio</span>
                    </div>
                    <div className="profile-field-value">{user?.bio || '-'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'password' && <ChangePassword />}
        </div>
      </div>
    </div>
  )
}

export default Profile

