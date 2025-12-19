import { useState, useEffect, useMemo, lazy, Suspense, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, Avatar, Typography, Spin, Alert, Button, Menu, message, Form, Input } from 'antd'
import type { MenuProps } from 'antd'
import { UserOutlined, LockOutlined, ReloadOutlined, IdcardOutlined, CameraOutlined, MailOutlined, LockFilled } from '@ant-design/icons'
import { getProfile, type UserProfileResponse } from '@/features/auth/services'
import { normalizeImageUrl } from '@/shared/utils'
import { uploadAvatar, updateProfile } from '../services/userService'
import type { UpdateProfileData } from '../types'
import './Profile.css'

const ChangePassword = lazy(() => import('./ChangePassword'))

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

function Profile(): React.ReactElement {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'info'

  const [user, setUser] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form] = Form.useForm<UpdateProfileData>()

  const loadProfile = async (signal?: AbortSignal): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const profileData = await getProfile()
      if (!signal?.aborted) {
        setUser(profileData)
      }
    } catch (err) {
      if (!signal?.aborted) {
        console.error('Failed to load profile:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to load profile'
        setError(errorMessage)
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    loadProfile(controller.signal)
    return () => controller.abort()
  }, [])

  const activeNavLabel = useMemo(
    () => NAV_ITEMS?.find((item) => item && 'key' in item && item.key === activeTab),
    [activeTab],
  )

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    setSearchParams({ tab: key })
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const response = await uploadAvatar(file)
      // Sau khi upload, reload profile để lấy URL từ backend (nếu có)
      await loadProfile()
      if (!response.success) {
        throw new Error(response.message || 'Upload failed')
      }
      message.success('Avatar uploaded successfully!')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload avatar'
      message.error(errorMessage)
      console.error('Failed to upload avatar:', err)
    } finally {
      setUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleSaveProfile = async (values: UpdateProfileData) => {
    setSaving(true)
    try {
      const updatedProfile = await updateProfile(values)
      setUser(updatedProfile)
      message.success('Profile updated successfully!')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile'
      message.error(errorMessage)
      console.error('Failed to update profile:', err)
    } finally {
      setSaving(false)
    }
  }

  // Update form values when user data loads
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
      })
    }
  }, [user, form])

  const renderProfileContent = () => {
    if (loading) {
      return (
        <div className="profile-loader">
          <Spin size="large" />
          <Text type="secondary" style={{ marginTop: 16 }}>
            Loading your profile...
          </Text>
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
            <Button size="small" icon={<ReloadOutlined />} onClick={() => loadProfile()}>
              Retry
            </Button>
          }
        />
      )
    }

    if (!user) return null

    return (
      <div className="profile-details">
        <div className="profile-avatar-section">
          <div className="profile-avatar-wrapper">
            <Avatar 
              size={100} 
              icon={<UserOutlined />} 
              src={normalizeImageUrl(user.avatarUrl)} 
              className="profile-avatar"
            />
            <button
              type="button"
              className="profile-avatar-upload-btn"
              onClick={handleAvatarClick}
              disabled={uploading}
              title="Upload avatar"
            >
              {uploading ? (
                <Spin size="small" />
              ) : (
                <CameraOutlined />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              className="profile-avatar-input"
              aria-label="Upload avatar image"
              onChange={handleFileChange}
            />
          </div>
          <div className="profile-avatar-meta">
            <Title level={4} className="profile-name">
              {`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email}
            </Title>
            <Text type="secondary" className="profile-subtitle">
              Manage how your basic information shows up
            </Text>
          </div>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveProfile}
          size="large"
          className="profile-form"
        >
          <Form.Item
            label="Email"
            className="profile-form-item"
          >
            <Input
              size="large"
              prefix={<MailOutlined />}
              suffix={<LockFilled style={{ color: '#bfbfbf' }} />}
              value={user.email}
              disabled
              className="profile-input-disabled"
            />
            <Text type="secondary" className="profile-input-hint">
              Email cannot be changed. Please contact admin if you need to update it.
            </Text>
          </Form.Item>

          <div className="profile-form-row">
            <Form.Item
              label="First Name"
              name="firstName"
              className="profile-form-item"
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="Enter your first name"
                className="profile-input"
              />
            </Form.Item>

            <Form.Item
              label="Last Name"
              name="lastName"
              className="profile-form-item"
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="Enter your last name"
                className="profile-input"
              />
            </Form.Item>
          </div>

          <Form.Item
            label="Bio"
            name="bio"
            className="profile-form-item"
          >
            <Input.TextArea
              size="large"
              rows={4}
              placeholder="Tell us about yourself..."
              className="profile-textarea"
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Form.Item className="profile-form-actions">
            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              size="large"
              className="profile-save-btn"
            >
              Save Changes
            </Button>
          </Form.Item>
        </Form>
      </div>
    )
  }

  return (
    <div className="profile">
      <Card className="profile-card" styles={{ body: { padding: 32 } }}>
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
              selectedKeys={[activeTab]}
              onClick={handleMenuClick}
              className="profile-menu"
            />
          </aside>
          <section className="profile-main">
            <div className="profile-content-header">
              <Title level={3}>
                {(activeNavLabel && 'label' in activeNavLabel && activeNavLabel.label) || 'Profile'}
              </Title>
            </div>
            <div className="profile-info-content">
              {activeTab === 'password' ? (
                <Suspense
                  fallback={
                    <div className="profile-loader">
                      <Spin />
                    </div>
                  }
                >
                  <ChangePassword />
                </Suspense>
              ) : (
                renderProfileContent()
              )}
            </div>
          </section>
        </div>
      </Card>
    </div>
  )
}

export default Profile