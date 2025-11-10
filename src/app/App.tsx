import { useState } from 'react'
import { Button } from 'antd'
import { AuthPage } from '../features/auth'
import { STORAGE_KEYS } from '../shared/constants'
import { getStorageItem, removeStorageItem } from '../shared/utils'
import '../shared/styles/App.css'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    return !!token
  })

  const handleLoginSuccess = () => setIsAuthenticated(true)

  const handleLogout = () => {
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
    removeStorageItem(STORAGE_KEYS.USER)
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) return <AuthPage onLoginSuccess={handleLoginSuccess} />

  return (
    <div style={{ padding: 20 }}>
      <h1>Welcome to Dashboard</h1>
      <p>You are logged in!</p>
      <Button onClick={handleLogout}>Sign out</Button>
    </div>
  )
}
