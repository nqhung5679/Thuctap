import { useState } from 'react'
import { AuthPage } from '@/features/auth'
import { STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import type { AuthResponse } from '@/features/auth/types'

import '@/shared/styles/App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    // Check if user is already logged in
    const token = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    return !!token
  })

  const handleLoginSuccess = (response: AuthResponse): void => {
    setIsAuthenticated(true)
    console.log('User logged in successfully:', response)
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />
  }

  // Main app content (you can replace this with your dashboard/home)
  return (
    <div style={{ padding: '20px' }}>
      <h1>Welcome to Dashboard</h1>
      <p>You are logged in!</p>
    </div>
  )
}

export default App

