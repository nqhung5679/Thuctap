# 🧭 Coding Convention — Frontend (React + TypeScript + Vite)

> Tài liệu này định nghĩa các quy tắc và chuẩn mực cho việc phát triển frontend, đảm bảo code nhất quán, dễ đọc, dễ bảo trì và tuân thủ các best practices từ các dự án lớn.

---

## 📋 Mục lục

1. [Cấu trúc dự án](#1-cấu-trúc-dự-án)
2. [Quy tắc đặt tên](#2-quy-tắc-đặt-tên)
3. [Cấu trúc Component](#3-cấu-trúc-component)
4. [TypeScript Best Practices](#4-typescript-best-practices)
5. [Styling & UI](#5-styling--ui)
6. [State Management](#6-state-management)
7. [API & Services](#7-api--services)
8. [Error Handling](#8-error-handling)
9. [Performance Optimization](#9-performance-optimization)
10. [Testing](#10-testing)
11. [Accessibility](#11-accessibility)
12. [Security](#12-security)
13. [Git & Version Control](#13-git--version-control)
14. [Code Review Guidelines](#14-code-review-guidelines)
15. [Environment Variables](#15-environment-variables)
16. [Checklist trước khi merge](#16-checklist-trước-khi-merge)

---

## 1. Cấu trúc dự án

### 1.1. Tổng quan

Dự án sử dụng **Feature-based architecture** (kiến trúc theo tính năng) để tổ chức code. Kiến trúc này giúp:

- ✅ **Dễ tìm kiếm**: Code liên quan được nhóm theo tính năng
- ✅ **Dễ bảo trì**: Mỗi feature độc lập, ít phụ thuộc lẫn nhau
- ✅ **Dễ mở rộng**: Thêm feature mới không ảnh hưởng code cũ
- ✅ **Dễ test**: Test từng feature riêng biệt
- ✅ **Tái sử dụng**: Shared code được tập trung ở `shared/`

### 1.2. Cấu trúc thư mục

#### Cấu trúc tổng quan

```
src/
│
├── app/                           # Entry points và root components
│   └── App.tsx                    # Root component, xử lý routing và global state
│
├── features/                      # Modules theo domain (tính năng)
│   │
│   ├── index.ts                   # Export barrel cho tất cả features
│   │
│   ├── auth/                      # Feature: Authentication (Đăng nhập, Đăng ký)
│   ├── dashboard/                 # Feature: Dashboard (Trang chủ)
│   ├── profile/                   # Feature: Profile (Hồ sơ người dùng)
│   └── ...                        # Các features khác
│
├── shared/                        # Code dùng chung cho nhiều features
│   ├── assets/                    # Static files: hình ảnh, icon, font
│   ├── components/                # Reusable components
│   ├── constants/                 # Biến cố định, enum, message, color
│   ├── hooks/                     # Custom hooks dùng chung
│   ├── styles/                    # Global styles và CSS files
│   ├── types/                     # Global type definitions
│   └── utils/                     # Helper functions và utilities
│
├── services/                     # API services và HTTP client
│   ├── api.ts                    # Base API client: get, post, put, delete
│   └── index.ts                  # Export barrel cho services
│
├── main.tsx                      # Entry file - điểm khởi đầu của ứng dụng
└── vite-env.d.ts                 # Vite environment type definitions
```

#### Cấu trúc chi tiết từng feature

Mỗi feature được tổ chức theo cấu trúc chuẩn, mỗi trang/chức năng được chia ra rõ ràng:

```
features/
│
├── auth/                          # Feature: Authentication
│   │
│   ├── components/                # Components của feature
│   │   │
│   │   ├── AuthPage.tsx           # Trang chính: Container cho Login/Register/ForgotPassword
│   │   │
│   │   ├── LoginForm.tsx          # Trang: Form đăng nhập
│   │   ├── RegisterForm.tsx       # Trang: Form đăng ký
│   │   ├── ForgotPasswordForm.tsx # Trang: Form quên mật khẩu
│   │   │
│   │   ├── Login.css             # Styles cho auth components
│   │   └── index.ts              # Export barrel: export tất cả components
│   │
│   ├── services/                  # API calls và business logic
│   │   ├── authService.ts        # Service: login, register, logout, forgotPassword
│   │   └── index.ts               # Export barrel: export tất cả services
│   │
│   ├── hooks/                     # Custom hooks của feature (nếu có)
│   │   ├── useAuth.ts            # Hook: quản lý auth state
│   │   └── index.ts               # Export barrel cho hooks
│   │
│   ├── types.ts                   # Type definitions cho feature
│   │                              # User, LoginCredentials, RegisterData, AuthResponse
│   │
│   └── index.ts                   # Export barrel cho toàn bộ feature
│                                  # Cho phép: import { LoginForm } from '@/features/auth'
│
├── dashboard/                     # Feature: Dashboard
│   │
│   ├── components/                # Components của feature
│   │   │
│   │   ├── Dashboard.tsx         # Trang: Dashboard chính
│   │   ├── Dashboard.css         # Styles cho Dashboard
│   │   └── index.ts              # Export barrel
│   │
│   ├── services/                  # API calls (nếu có)
│   │   ├── dashboardService.ts   # Service: getDashboardData, ...
│   │   └── index.ts
│   │
│   ├── types.ts                   # Type definitions
│   │                              # DashboardData, RoadmapCard, ...
│   │
│   └── index.ts                   # Export barrel
│
├── profile/                       # Feature: Profile (Hồ sơ người dùng)
│   │
│   ├── components/                # Components của feature
│   │   │
│   │   ├── Profile.tsx           # Trang: Hiển thị thông tin profile
│   │   ├── Profile.css           # Styles cho Profile
│   │   │
│   │   ├── ChangePassword.tsx    # Trang: Form đổi mật khẩu
│   │   ├── ChangePassword.css    # Styles cho ChangePassword
│   │   │
│   │   └── index.ts              # Export barrel
│   │
│   ├── services/                  # API calls
│   │   ├── profileService.ts     # Service: getProfile, updateProfile, changePassword
│   │   └── index.ts
│   │
│   ├── types.ts                   # Type definitions
│   │                              # ChangePasswordData, UpdateProfileData, ...
│   │
│   └── index.ts                   # Export barrel
│
└── roadmap/                       # Feature: Roadmap (Ví dụ feature mới)
    │
    ├── components/
    │   │
    │   ├── RoadmapList.tsx        # Trang: Danh sách roadmap
    │   ├── RoadmapList.css
    │   │
    │   ├── RoadmapDetail.tsx      # Trang: Chi tiết roadmap
    │   ├── RoadmapDetail.css
    │   │
    │   ├── RoadmapCard.tsx        # Component: Card hiển thị roadmap
    │   └── index.ts
    │
    ├── services/
    │   ├── roadmapService.ts
    │   └── index.ts
    │
    ├── types.ts
    └── index.ts
```

#### Cấu trúc shared/

```
shared/
│
├── assets/                        # Static files
│   ├── images/                    # Hình ảnh
│   ├── icons/                     # Icons (nếu không dùng từ antd)
│   └── fonts/                     # Font files
│
├── components/                    # Reusable components
│   │
│   ├── UserLayout.tsx            # Layout: Layout chung cho authenticated users
│   ├── UserLayout.css
│   │
│   ├── PasswordStrengthIndicator.tsx  # Component: Hiển thị độ mạnh mật khẩu
│   ├── PasswordStrengthIndicator.css
│   │
│   └── index.ts                  # Export barrel
│
├── constants/                     # Biến cố định
│   ├── index.ts                  # Export: API_ENDPOINTS, ROUTES, STORAGE_KEYS
│
├── hooks/                        # Custom hooks dùng chung
│   ├── useLocalStorage.ts        # Hook: quản lý localStorage
│   ├── useDebounce.ts            # Hook: debounce value
│   └── index.ts                  # Export barrel
│
├── styles/                       # Global styles
│   ├── index.css                 # Global CSS reset và base styles
│   └── App.css                   # App-specific styles
│
├── types/                        # Global type definitions
│   ├── index.ts                  # Export: Common types dùng chung
│
├── utils/                        # Helper functions
│   ├── http.ts                   # HTTP utilities: parseJSON, handleApiError
│   ├── formatDate.ts             # Format date functions
│   ├── validation.ts             # Validation helpers
│   └── index.ts                  # Export barrel
│
└── index.ts                      # Export barrel cho toàn bộ shared
```

### 1.3. Nguyên tắc tổ chức feature

#### Mỗi feature = Một module độc lập

Mỗi feature đại diện cho một nhóm chức năng liên quan:

| Feature | Mô tả | Các trang/chức năng |
|---------|-------|---------------------|
| `auth` | Xác thực người dùng | Login, Register, Forgot Password |
| `dashboard` | Trang chủ | Dashboard (Roadmaps, Overview) |
| `profile` | Quản lý hồ sơ | Profile Info, Change Password |
| `roadmap` | Quản lý roadmap | Roadmap List, Roadmap Detail, Create/Edit |
| `resources` | Tài nguyên | Resources List, Resource Detail |

#### Cấu trúc chuẩn của mỗi feature

Mỗi feature **bắt buộc** có cấu trúc sau:

```
feature-name/
│
├── components/          # Bắt buộc: Components của feature
│   ├── PageName.tsx    # Mỗi trang = 1 component chính
│   ├── PageName.css    # Styles cho trang (nếu cần)
│   └── index.ts        # Export barrel
│
├── services/           # Tùy chọn: API calls
│   ├── featureService.ts
│   └── index.ts
│
├── hooks/              # Tùy chọn: Custom hooks
│   ├── useFeature.ts
│   └── index.ts
│
├── types.ts            # Bắt buộc: Type definitions
└── index.ts            # Bắt buộc: Export barrel
```

#### Quy tắc đặt tên components

| Loại | Quy tắc | Ví dụ |
|------|---------|-------|
| **Page Component** | PascalCase, tên trùng với route | `Dashboard.tsx`, `Profile.tsx`, `RoadmapList.tsx` |
| **Sub Component** | PascalCase, mô tả rõ chức năng | `RoadmapCard.tsx`, `UserAvatar.tsx`, `PasswordStrengthIndicator.tsx` |
| **Form Component** | PascalCase + Form | `LoginForm.tsx`, `RegisterForm.tsx`, `ChangePassword.tsx` |
| **CSS File** | Trùng tên với component | `Dashboard.css`, `Profile.css`, `LoginForm.css` |

#### Ví dụ: Feature `profile` chi tiết

```
profile/
│
├── components/
│   │
│   ├── Profile.tsx              # Trang chính: Hiển thị thông tin profile
│   │                            # - Tab: Profile Information
│   │                            # - Tab: Change Password
│   │
│   ├── Profile.css              # Styles cho Profile
│   │
│   ├── ChangePassword.tsx        # Trang/Component: Form đổi mật khẩu
│   ├── ChangePassword.css        # Styles cho ChangePassword
│   │
│   └── index.ts                  # Export: Profile, ChangePassword
│
├── services/
│   │
│   ├── profileService.ts         # Service: getProfile, updateProfile
│   ├── passwordService.ts        # Service: changePassword, verifyOldPassword
│   └── index.ts                  # Export: getProfile, updateProfile, changePassword
│
├── types.ts                      # Types:
│                                 # - UpdateProfileData
│                                 # - ChangePasswordData
│                                 # - ProfileResponse
│
└── index.ts                      # Export barrel cho toàn bộ feature
```

### 1.4. Giải thích từng thư mục

#### `app/` - Entry points và root components

- **Mục đích**: Chứa component gốc của ứng dụng
- **Nội dung**: 
  - `App.tsx`: Root component, xử lý routing, global state, providers
- **Nguyên tắc**: 
  - Giữ đơn giản, logic phức tạp đưa vào features
  - Không chứa business logic cụ thể

#### `features/` - Modules theo domain

- **Mục đích**: Mỗi feature là một module độc lập, tự chứa
- **Nội dung**: 
  - Components: UI components của feature
  - Services: API calls và business logic
  - Hooks: Custom hooks của feature
  - Types: Type definitions
- **Nguyên tắc**:
  - Mỗi trang/chức năng = 1 component chính
  - Tên feature: `auth`, `dashboard`, `profile`, `roadmap`, ...
  - Khi nào tạo feature mới?
    - Khi có một nhóm tính năng liên quan với nhau
    - Khi có nhiều components/services cùng domain
    - Khi muốn tách biệt logic business

#### `shared/` - Code dùng chung

- **Mục đích**: Chứa code được sử dụng bởi nhiều features
- **Nội dung**:
  - Components: Reusable components (UserLayout, PasswordStrengthIndicator, ...)
  - Utils: formatDate, debounce, validation, ...
  - Constants: API endpoints, routes, storage keys, ...
  - Hooks: useLocalStorage, useDebounce, ...
- **Nguyên tắc**: 
  - **Chỉ đưa vào `shared/` khi code được dùng bởi ít nhất 2 features**
  - Nếu chỉ dùng trong 1 feature → đặt trong `features/*/`

#### `services/` - API services

- **Mục đích**: Base API client
- **Nội dung**:
  - `api.ts`: Base API client (get, post, put, delete)
  - Xử lý HTTP requests, authentication, error handling
- **Nguyên tắc**:
  - Không chứa business logic cụ thể của từng feature
  - Business logic nằm trong `features/*/services/`

### 1.5. Path Aliases

Dự án sử dụng path aliases để import gọn hơn:

```tsx
// ✅ Đúng - Dùng path aliases
import { LoginForm } from '@/features/auth'
import { Dashboard } from '@/features/dashboard'
import { Profile, ChangePassword } from '@/features/profile'
import { formatDate } from '@/shared/utils'
import { API_ENDPOINTS, ROUTES } from '@/shared/constants'
import { post } from '@/services/api'
import { UserLayout } from '@/shared/components'

// ❌ Sai - Import với relative path dài
import { LoginForm } from '../../../features/auth/components/LoginForm'
import { formatDate } from '../../shared/utils/formatDate'
```

**Các aliases có sẵn:**
- `@/*` → `./src/*`
- `@/features/*` → `./src/features/*`
- `@/shared/*` → `./src/shared/*`
- `@/services/*` → `./src/services/*`
- `@/app/*` → `./src/app/*`

### 1.6. Export Barrel Pattern

Sử dụng `index.ts` để export, giúp import gọn hơn và dễ bảo trì:

#### Ví dụ: Export trong feature

```tsx
// features/auth/components/index.ts
export { default as LoginForm } from './LoginForm'
export { default as RegisterForm } from './RegisterForm'
export { default as ForgotPasswordForm } from './ForgotPasswordForm'
export { default as AuthPage } from './AuthPage'

// features/auth/services/index.ts
export { login, register, logout, loginAsDemo } from './authService'

// features/auth/index.ts
export * from './components'  // Export tất cả components
export * from './services'    // Export tất cả services
export * from './types'       // Export tất cả types

// Sử dụng:
import { LoginForm, RegisterForm, login, type AuthResponse } from '@/features/auth'
// Thay vì:
// import { LoginForm } from '@/features/auth/components/LoginForm'
// import { login } from '@/features/auth/services/authService'
```

#### Ví dụ: Export trong shared

```tsx
// shared/components/index.ts
export { default as UserLayout } from './UserLayout'
export { default as PasswordStrengthIndicator } from './PasswordStrengthIndicator'

// shared/utils/index.ts
export * from './http'
export * from './formatDate'
export * from './validation'

// shared/index.ts
export * from './components'
export * from './utils'
export * from './constants'
export * from './hooks'
export * from './types'

// Sử dụng:
import { UserLayout, formatDate, API_ENDPOINTS } from '@/shared'
```

### 1.7. Nguyên tắc tổ chức

| Nguyên tắc | Mô tả | Ví dụ |
|------------|-------|-------|
| **Feature-based** | Mỗi feature là một module độc lập, tự chứa | `auth/`, `dashboard/`, `profile/` |
| **Barrel exports** | Dùng `index.ts` để export, giúp import gọn hơn | `import { LoginForm } from '@/features/auth'` |
| **Co-location** | Đặt code liên quan gần nhau | `Profile.tsx` + `Profile.css` + `Profile.test.tsx` |
| **Separation of concerns** | Tách biệt components, services, types, utils | `components/`, `services/`, `types.ts` |
| **One page = One component** | Mỗi trang = 1 component chính | `Dashboard.tsx`, `Profile.tsx`, `RoadmapList.tsx` |
| **Shared code rule** | Chỉ đưa vào `shared/` khi dùng bởi ≥ 2 features | `UserLayout` dùng bởi nhiều features |

---

## 2. Quy tắc đặt tên

### 2.1. Tổng quan quy tắc đặt tên

| Loại | Quy tắc | Ví dụ | Ghi chú |
|------|---------|-------|---------|
| **Components** | PascalCase | `LoginForm`, `UserCard`, `AuthPage` | Tên file trùng với tên component |
| **Functions** | camelCase | `getUserInfo()`, `formatDate()` | - |
| **Custom Hooks** | camelCase + prefix `use` | `useAuth()`, `useLocalStorage()` | Bắt đầu bằng `use` |
| **Event Handlers** | camelCase + prefix `handle` | `handleSubmit()`, `handleClick()` | Bắt đầu bằng `handle` |
| **Variables** | camelCase | `userList`, `isLoading` | Boolean: `is`, `has`, `should` |
| **Constants** | UPPER_SNAKE_CASE | `API_BASE_URL`, `MAX_RETRY_COUNT` | Toàn bộ chữ hoa, phân cách bằng `_` |
| **Types/Interfaces** | PascalCase | `User`, `LoginFormProps`, `AuthResponse` | Props: `ComponentNameProps` |
| **Component Files** | PascalCase | `LoginForm.tsx`, `UserCard.tsx` | Trùng với tên component |
| **Utility Files** | camelCase | `authService.ts`, `formatDate.ts` | - |
| **CSS Files** | kebab-case | `login-form.css`, `user-card.css` | - |
| **Folders** | kebab-case hoặc camelCase | `user-profile/`, `authService/` | - |
| **CSS Classes** | kebab-case | `login-page`, `user-card` | - |

### 2.2. Ví dụ chi tiết

#### Components

```tsx
// ✅ Đúng
function LoginForm() {}
export default LoginForm

// ❌ Sai
function loginForm() {}
function login_form() {}
```

#### Functions & Hooks

```tsx
// ✅ Đúng
function getUserInfo() {}
function useAuth() {}
const handleSubmit = () => {}

// ❌ Sai
function GetUserInfo() {}
function use_auth() {}
```

#### Variables

```tsx
// ✅ Đúng
const userList: User[] = []
const isLoading = true
const hasError = false

// ❌ Sai
const user_list = []
const loading = true
```

#### Constants

```tsx
// ✅ Đúng
const API_BASE_URL = 'https://api.example.com'
const MAX_RETRY_COUNT = 3

// ❌ Sai
const apiBaseUrl = 'https://api.example.com'
const maxRetryCount = 3
```

#### Types & Interfaces

```tsx
// ✅ Đúng
interface LoginFormProps {
  onSuccess?: (response: AuthResponse) => void
}
type UserRole = 'admin' | 'user' | 'guest'

// ❌ Sai
interface loginFormProps {}
type userRole = 'admin' | 'user'
```

#### CSS Classes

```css
/* ✅ Đúng */
.login-page {
  min-height: 100vh;
}

.user-card {
  padding: 16px;
}

/* ❌ Sai */
.loginPage {}
.userCard {}
```

---

## 3. Cấu trúc Component

### 3.1. Template chuẩn

```tsx
// 1. React imports
import { useState, useEffect } from 'react'

// 2. Third-party libraries
import { Button, Form, Input, message } from 'antd'
import type { FormProps } from 'antd'
import { UserOutlined } from '@ant-design/icons'

// 3. Internal imports - Services/Utils
import { getUser } from '@/features/user/services'
import { formatDate } from '@/shared/utils'

// 4. Internal imports - Components
import { UserCard } from '@/shared/components'

// 5. Types (với import type)
import type { User, UserCardProps } from '@/features/user/types'

// 6. Styles (cuối cùng)
import './UserCard.css'

// 7. Constants (nếu cần)
const MAX_DISPLAY_ITEMS = 10

// 8. Types/Interfaces
interface UserCardProps {
  userId: string
  onEdit?: (user: User) => void
  onDelete?: (userId: string) => void
}

/**
 * UserCard Component
 * Hiển thị thông tin user trong card
 * 
 * @param userId - ID của user cần hiển thị
 * @param onEdit - Callback khi user click Edit
 * @param onDelete - Callback khi user click Delete
 */
function UserCard({ userId, onEdit, onDelete }: UserCardProps) {
  // 9. Hooks với type annotations
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // 10. Effects
  useEffect(() => {
    loadUser()
  }, [userId])

  // 11. Functions - Event handlers (prefix: handle)
  const handleEdit = (): void => {
    if (user && onEdit) {
      onEdit(user)
    }
  }

  const handleDelete = async (): Promise<void> => {
    if (!user) return
    
    try {
      await deleteUser(user.id)
      if (onDelete) {
        onDelete(user.id)
      }
    } catch (err) {
      message.error('Xóa user thất bại')
    }
  }

  // 12. Functions - Helper functions
  const loadUser = async (): Promise<void> => {
    setLoading(true)
    try {
      const userData = await getUser(userId)
      setUser(userData)
    } catch (err) {
      setError('Không thể tải thông tin user')
    } finally {
      setLoading(false)
    }
  }

  // 13. Early returns cho loading/error states
  if (loading) {
    return <div>Đang tải...</div>
  }

  if (error) {
    return <div className="error-message">{error}</div>
  }

  if (!user) {
    return null
  }

  // 14. Main render
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      <p>Email: {user.email}</p>
      <Button type="primary" onClick={handleEdit}>
        Chỉnh sửa
      </Button>
      <Button danger onClick={handleDelete}>
        Xóa
      </Button>
    </div>
  )
}

// 15. Default export
export default UserCard
```

### 3.2. Nguyên tắc cấu trúc

#### Import Order

| Thứ tự | Loại Import | Ví dụ |
|--------|-------------|-------|
| 1 | React core và hooks | `import { useState, useEffect } from 'react'` |
| 2 | Third-party libraries | `import { Button, Form } from 'antd'`<br>`import { UserOutlined } from '@ant-design/icons'` |
| 3 | Internal services/utilities | `import { getUser } from '@/features/user/services'`<br>`import { formatDate } from '@/shared/utils'` |
| 4 | Internal components | `import { UserCard } from '@/shared/components'` |
| 5 | Types (với `import type`) | `import type { User, AuthResponse } from '@/features/auth/types'` |
| 6 | Styles (CSS files) | `import './UserCard.css'` |

#### Component Structure

| Thứ tự | Phần | Mô tả | Ví dụ |
|--------|------|-------|-------|
| 1 | Function declaration | Khai báo component | `function ComponentName() {}` |
| 2 | Props interface | Định nghĩa trước component | `interface ComponentNameProps {}` |
| 3 | Props destructuring | Với type annotation | `function Component({ prop1, prop2 }: Props) {}` |
| 4 | Hooks | Ở đầu component, có type annotations | `const [state, setState] = useState<Type>(initial)` |
| 5 | Event handlers | Prefix `handle`, return type `void` | `const handleClick = (): void => {}` |
| 6 | Helper functions | Không prefix, có return type | `const loadData = async (): Promise<void> => {}` |
| 7 | Early returns | Cho loading/error states | `if (loading) return <div>Loading...</div>` |
| 8 | Main render | JSX return | `return <div>...</div>` |
| 9 | Export default | Ở cuối file | `export default ComponentName` |

#### Tách Logic

| Điều kiện | Hành động | Ví dụ |
|-----------|-----------|-------|
| Component > 150 dòng | Tách logic ra custom hook | `useUserData()`, `useFormValidation()` |
| API calls | Đưa vào services | `userService.getUser()`, `authService.login()` |
| Complex calculations | Đưa vào utils | `calculateTotal()`, `formatCurrency()` |
| Reusable logic | Tạo custom hook | `useDebounce()`, `useLocalStorage()` |

### 3.3. Component Size

| Kích thước | Mô tả | Hành động |
|------------|-------|-----------|
| **Lý tưởng** | 50-150 dòng | Giữ nguyên |
| **Chấp nhận được** | 150-300 dòng | Cân nhắc tách logic |
| **Quá lớn** | > 300 dòng | **Bắt buộc** tách thành components nhỏ hơn hoặc custom hooks |

---

## 4. TypeScript Best Practices

### 4.1. Type Definitions

#### Interface vs Type

| Tiêu chí | Interface | Type |
|----------|-----------|------|
| **Mục đích** | Object shapes, có thể mở rộng | Unions, intersections, aliases, computed types |
| **Extend** | Có thể extend và merge | Không thể merge |
| **Khi nào dùng** | Object structures, props, API responses | Union types, utility types, computed types |
| **Ví dụ** | `interface User { id: string }` | `type UserRole = 'admin' \| 'user'` |

```tsx
// ✅ Interface - cho object shapes
interface User {
  id: string
  name: string
  email: string
}

// ✅ Type - cho unions, intersections
type UserRole = 'admin' | 'user' | 'guest'
type UserWithRole = User & { role: UserRole }
type Nullable<T> = T | null
```

#### Props Types

```tsx
// ✅ Đúng - Interface riêng, tên rõ ràng
interface LoginFormProps {
  onSuccess?: (response: AuthResponse) => void
  onError?: (error: unknown) => void
  onSwitchToRegister?: () => void
}

function LoginForm({ onSuccess, onError, onSwitchToRegister }: LoginFormProps) {
  // ...
}
```

#### Function Types

```tsx
// ✅ Đúng - Type alias cho function
type EventHandler = (event: React.MouseEvent<HTMLButtonElement>) => void
type AsyncFunction<T> = () => Promise<T>
type Validator<T> = (value: T) => boolean

// Sử dụng
const handleClick: EventHandler = (event) => {
  console.log(event.target)
}
```

### 4.2. Strict Mode

**Bắt buộc bật strict mode** trong `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true
  }
}
```

### 4.3. Không dùng `any`

- ❌ **Không bao giờ dùng `any`**
- ✅ Dùng `unknown` khi không biết type
- ✅ Tạo type cụ thể thay vì `any`
- ✅ Dùng type assertion cẩn thận: `as Type`

```tsx
// ❌ Sai
function processData(data: any) {
  return data.value
}

// ✅ Đúng - Dùng unknown
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as { value: string }).value
  }
  throw new Error('Invalid data')
}

// ✅ Đúng - Tạo type cụ thể
interface DataPayload {
  value: string
}

function processData(data: DataPayload) {
  return data.value
}
```

### 4.4. Null/Undefined Handling

```tsx
// ✅ Đúng - Explicit null
const user: User | null = null
if (user) {
  console.log(user.name)
}

// ✅ Đúng - Optional chaining
const name = user?.name ?? 'Unknown'
const email = user?.profile?.email ?? 'No email'

// ✅ Đúng - Type guards
function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  )
}

// ❌ Sai
const user: any = null
console.log(user.name) // Runtime error
```

### 4.5. Generic Types

```tsx
// ✅ Generic function
function getItem<T>(key: string): T | null {
  const item = localStorage.getItem(key)
  return item ? (JSON.parse(item) as T) : null
}

// Sử dụng
const user = getItem<User>('user')

// ✅ Generic component props
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
  keyExtractor: (item: T) => string
}

function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li key={keyExtractor(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
```

### 4.6. Utility Types

| Utility Type | Mô tả | Ví dụ | Kết quả |
|--------------|-------|-------|---------|
| `Partial<T>` | Tất cả properties optional | `Partial<User>` | `{ id?: string, name?: string }` |
| `Required<T>` | Tất cả properties required | `Required<PartialUser>` | `{ id: string, name: string }` |
| `Pick<T, K>` | Chọn một số properties | `Pick<User, 'id' \| 'name'>` | `{ id: string, name: string }` |
| `Omit<T, K>` | Bỏ một số properties | `Omit<User, 'id'>` | `{ name: string, email: string }` |
| `Record<K, V>` | Object với keys và values cụ thể | `Record<string, User>` | `{ [key: string]: User }` |
| `Readonly<T>` | Tất cả properties readonly | `Readonly<User>` | `{ readonly id: string, ... }` |

```tsx
// Ví dụ sử dụng
type PartialUser = Partial<User>
type UserBasic = Pick<User, 'id' | 'name' | 'email'>
type UserWithoutId = Omit<User, 'id'>
type RequiredUser = Required<PartialUser>
type UserMap = Record<string, User>
type ReadonlyUser = Readonly<User>
```

### 4.7. Import Types

```tsx
// ✅ Đúng - Dùng import type cho types
import type { User, AuthResponse } from '@/features/auth/types'
import type { FormProps } from 'antd'

// ✅ Đúng - Import value và type riêng
import { login } from '@/features/auth/services'
import type { LoginCredentials } from '@/features/auth/types'

// ❌ Sai - Không dùng import type
import { User, AuthResponse } from '@/features/auth/types'
```

---

## 5. Styling & UI

### 5.1. UI Library

- **Ant Design (antd)** là UI library chính
- Sử dụng components từ antd thay vì tự build từ đầu
- Customize theme thông qua `ConfigProvider` nếu cần

### 5.2. Styling Approaches

1. **CSS Files**: Mỗi component có CSS file riêng (nếu cần)
2. **CSS Modules**: Có thể dùng cho scoped styles
3. **Inline styles**: Chỉ khi cần dynamic values
4. **Ant Design styles**: Ưu tiên dùng antd components và styling

```tsx
// ✅ Đúng - CSS file riêng
import './LoginForm.css'

// ✅ Đúng - Inline cho dynamic
<div style={{ width: `${percentage}%` }}>

// ✅ Đúng - Ant Design components
<Button type="primary" size="large">Submit</Button>
```

### 5.3. CSS Naming

- **kebab-case** cho class names
- BEM methodology (tùy chọn): `block__element--modifier`

```css
/* ✅ Đúng */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  width: 100%;
  max-width: 500px;
}

.login-form {
  padding: 24px;
}

.login-form__input {
  margin-bottom: 16px;
}

.login-form__input--error {
  border-color: #ff4d4f;
}
```

### 5.4. Responsive Design

| Breakpoint | Kích thước | Mô tả |
|------------|------------|-------|
| `xs` | < 576px | Mobile (nhỏ) |
| `sm` | ≥ 576px | Mobile (lớn) |
| `md` | ≥ 768px | Tablet |
| `lg` | ≥ 992px | Desktop (nhỏ) |
| `xl` | ≥ 1200px | Desktop (lớn) |
| `xxl` | ≥ 1600px | Desktop (rất lớn) |

**Nguyên tắc:**
- **Mobile-first approach**: Thiết kế cho mobile trước
- Sử dụng Ant Design Grid system (`Row`, `Col`)
- Media queries trong CSS files

```tsx
// ✅ Đúng - Ant Design Grid
<Row gutter={[16, 16]}>
  <Col xs={24} sm={12} md={8} lg={6}>
    <Card>Content</Card>
  </Col>
</Row>
```

---

## 6. State Management

### 6.1. Local State

Dùng `useState<T>` với type annotation rõ ràng:

```tsx
// ✅ Đúng
const [user, setUser] = useState<User | null>(null)
const [loading, setLoading] = useState<boolean>(false)
const [count, setCount] = useState<number>(0)

// ❌ Sai - Không có type
const [user, setUser] = useState(null)
```

### 6.2. Shared State - Context API

```tsx
// ✅ Đúng - Context với TypeScript
interface AuthContextType {
  user: User | null
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = async (credentials: LoginCredentials): Promise<void> => {
    const response = await authService.login(credentials)
    setUser(response.user)
  }

  const logout = (): void => {
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook để sử dụng context
function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

### 6.3. Server State - Custom Hooks

```tsx
// ✅ Đúng - Custom hook với type annotations
interface UseUserResult {
  user: User | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

function useUser(userId: string): UseUserResult {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const userData = await getUser(userId)
      setUser(userData)
    } catch (err) {
      setError('Không thể tải thông tin user')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [userId])

  return { user, loading, error, refetch: fetchUser }
}
```

---

## 7. API & Services

### 7.1. Service Layer

Mỗi feature có service layer riêng để xử lý API calls:

```tsx
// ✅ Đúng - features/auth/services/authService.ts
import { post, get } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { setStorageItem, removeStorageItem } from '@/shared/utils'
import type { LoginCredentials, RegisterData, AuthResponse } from '../types'

/**
 * Đăng nhập user
 */
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  try {
    const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials)

    // Lưu token và user info
    if (response.accessToken) {
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken)
    }
    if (response.refreshToken) {
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken)
    }
    if (response.user) {
      setStorageItem(STORAGE_KEYS.USER_INFO, response.user)
    }

    return response
  } catch (error) {
    console.error('Login error:', error)
    throw error
  }
}

/**
 * Đăng xuất user
 */
export const logout = async (): Promise<void> => {
  try {
    await post(API_ENDPOINTS.AUTH.LOGOUT)
  } catch (error) {
    console.error('Logout error:', error)
  } finally {
    // Luôn xóa token dù API call thành công hay thất bại
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    removeStorageItem(STORAGE_KEYS.USER_INFO)
  }
}
```

### 7.2. API Client với Generics

```tsx
// ✅ Đúng - services/api.ts
export const get = async <T = unknown>(
  endpoint: string,
  params: Record<string, string | number | boolean> = {}
): Promise<T> => {
  const queryString = new URLSearchParams(
    Object.entries(params).reduce(
      (acc, [key, value]) => {
        acc[key] = String(value)
        return acc
      },
      {} as Record<string, string>
    )
  ).toString()
  const url = queryString ? `${endpoint}?${queryString}` : endpoint
  return apiRequest<T>(url, { method: 'GET' })
}

export const post = async <T = unknown>(endpoint: string, data: unknown = {}): Promise<T> => {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
```

### 7.3. API Error Handling

```tsx
// ✅ Đúng - Type-safe error handling
interface ApiError extends Error {
  status?: number
  data?: {
    message?: string
    code?: string
  }
}

try {
  const response = await login(credentials)
  // Handle success
} catch (error) {
  const apiError = error as ApiError
  const errorMessage =
    apiError.data?.message ||
    apiError.message ||
    'Đã xảy ra lỗi. Vui lòng thử lại!'
  
  message.error(errorMessage)
}
```

---

## 8. Error Handling

### 8.1. API Errors

```tsx
// ✅ Đúng - Type-safe error handling
interface ApiError {
  message: string
  code: string
  status: number
}

try {
  const result = await apiCall()
} catch (error) {
  const apiError = error as ApiError
  console.error('API Error:', apiError)
  message.error(apiError.message || 'Đã xảy ra lỗi')
}
```

### 8.2. Component Errors - Error Boundaries

```tsx
// ✅ Đúng - Error Boundary với TypeScript
interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return <div>Đã xảy ra lỗi. Vui lòng thử lại sau.</div>
    }
    return this.props.children
  }
}
```

### 8.3. User Feedback

- Sử dụng Ant Design `message` component cho notifications
- Sử dụng `notification` cho thông báo chi tiết hơn
- Sử dụng `Modal` cho confirmations

```tsx
// ✅ Đúng
import { message, notification } from 'antd'

// Success
message.success('Đăng nhập thành công!')

// Error
message.error('Đăng nhập thất bại!')

// Warning
message.warning('Vui lòng kiểm tra lại thông tin!')

// Info
message.info('Đang xử lý...')

// Notification với details
notification.error({
  message: 'Lỗi đăng nhập',
  description: 'Email hoặc mật khẩu không đúng',
  duration: 4.5,
})
```

### 8.4. Logging

```tsx
// ✅ Đúng
console.error('Error:', error) // Cho errors
console.warn('Warning:', warning) // Cho warnings
// Không dùng console.log trong production code

// ❌ Sai
console.log('Debug info') // Xóa trước khi commit
```

---

## 9. Performance Optimization

### 9.1. React.memo

```tsx
// ✅ Đúng - React.memo với types
interface UserCardProps {
  user: User
  onEdit: (user: User) => void
}

export default React.memo<UserCardProps>(function UserCard({ user, onEdit }) {
  return <div>{user.name}</div>
})
```

### 9.2. useMemo & useCallback

```tsx
// ✅ Đúng - useMemo với types
const memoizedValue = useMemo<ExpensiveResult>(() => {
  return expensiveCalculation(data)
}, [data])

// ✅ Đúng - useCallback với types
const memoizedCallback = useCallback<(id: string) => void>(
  (id) => {
    handleClick(id)
  },
  [handleClick]
)
```

### 9.3. Code Splitting

```tsx
// ✅ Đúng - Lazy load components
import { lazy, Suspense } from 'react'

const Dashboard = lazy(() => import('@/features/dashboard/Dashboard'))

function App() {
  return (
    <Suspense fallback={<div>Đang tải...</div>}>
      <Dashboard />
    </Suspense>
  )
}
```

### 9.4. Image Optimization

- Sử dụng proper formats (WebP, AVIF)
- Lazy loading cho images
- Proper sizing và srcset

---

## 10. Testing

### 10.1. Test Structure

```
src/
├── features/
│   └── auth/
│       ├── components/
│       │   ├── LoginForm.tsx
│       │   └── LoginForm.test.tsx  # Test file cùng folder
│       └── services/
│           ├── authService.ts
│           └── authService.test.ts
```

### 10.2. Test Naming

- Test files: `ComponentName.test.tsx` hoặc `ComponentName.spec.tsx`
- Test cases: Mô tả rõ ràng bằng tiếng Việt hoặc tiếng Anh

```tsx
// ✅ Đúng
describe('LoginForm', () => {
  it('should render email and password inputs', () => {
    // ...
  })

  it('should show error when login fails', () => {
    // ...
  })
})
```

### 10.3. Testing Best Practices

| Nguyên tắc | Mô tả | Ví dụ |
|------------|-------|-------|
| **Test user interactions** | Test hành vi người dùng, không test implementation | Test click button, không test state internal |
| **Test error cases** | Test các trường hợp lỗi và edge cases | Test validation errors, empty states |
| **Mock API calls** | Mock tất cả API calls trong tests | `jest.mock('@/services/api')` |
| **Test accessibility** | Đảm bảo components accessible | Test ARIA attributes, keyboard navigation |

---

## 11. Accessibility

### 11.1. Semantic HTML

```tsx
// ✅ Đúng
<button onClick={handleClick}>Submit</button>
<nav>
  <ul>
    <li><a href="/home">Home</a></li>
  </ul>
</nav>

// ❌ Sai
<div onClick={handleClick}>Submit</div>
```

### 11.2. ARIA Attributes

```tsx
// ✅ Đúng
<button aria-label="Đóng modal" onClick={handleClose}>
  <CloseOutlined />
</button>

<div role="alert" aria-live="polite">
  {errorMessage}
</div>
```

### 11.3. Keyboard Navigation

- Đảm bảo tất cả interactive elements có thể truy cập bằng keyboard
- Focus management cho modals và dropdowns
- Skip links cho navigation

---

## 12. Security

### 12.1. Input Validation

| Quy tắc | Mô tả | Ví dụ |
|---------|-------|-------|
| **Validate inputs** | Validate tất cả user inputs | Email format, password strength |
| **Sanitize data** | Sanitize trước khi gửi lên server | Trim whitespace, escape special chars |
| **Client-side validation** | Không trust, chỉ để UX tốt hơn | Server validation là bắt buộc |

### 12.2. XSS Prevention

| Quy tắc | Mô tả | Ví dụ |
|---------|-------|-------|
| **dangerouslySetInnerHTML** | Tránh dùng, chỉ khi thực sự cần | ❌ `dangerouslySetInnerHTML={{ __html: userInput }}` |
| **Escape inputs** | Escape user inputs trước khi hiển thị | Sử dụng Ant Design components (đã sanitize) |
| **Use safe components** | Ưu tiên components đã được sanitize | Ant Design `Input`, `Typography` |

### 12.3. Authentication

| Quy tắc | Mô tả | Lưu ý |
|---------|-------|-------|
| **Token storage** | localStorage hoặc httpOnly cookies | localStorage dễ bị XSS, cookies an toàn hơn |
| **Sensitive data** | Không expose trong code | Không hardcode API keys, secrets |
| **Logout** | Implement proper logout | Xóa tokens, clear state |

---

## 13. Git & Version Control

### 13.1. Branch Naming

**Format:** `<type>/<mô-tả-ngắn>`

| Type | Mục đích | Ví dụ |
|------|----------|-------|
| `feature/` | Tính năng mới | `feature/ui-login`, `feature/user-profile` |
| `fix/` | Sửa lỗi | `fix/login-validation`, `fix/avatar-display` |
| `hotfix/` | Sửa lỗi khẩn cấp (production) | `hotfix/auth-token-expiry` |
| `refactor/` | Refactor code | `refactor/auth-service` |
| `chore/` | Cập nhật config, dependencies | `chore/update-dependencies` |
| `docs/` | Cập nhật documentation | `docs/update-readme` |

### 13.2. Commit Message

**Format:** `<type>(<scope>): <subject>`

| Type | Mục đích | Ví dụ |
|------|----------|-------|
| `feat` | Tính năng mới | `feat(auth): thêm chức năng đăng nhập bằng Google` |
| `fix` | Sửa lỗi | `fix(ui): sửa lỗi validation password` |
| `docs` | Cập nhật documentation | `docs: cập nhật README.md` |
| `style` | Formatting, CSS changes (không ảnh hưởng logic) | `style(login): cải thiện responsive design` |
| `refactor` | Refactor code (không thêm tính năng, không sửa lỗi) | `refactor(auth): tách validation logic ra utils` |
| `test` | Thêm/sửa tests | `test(auth): thêm unit tests cho LoginForm` |
| `chore` | Cập nhật build, dependencies | `chore: cập nhật antd lên version 5.28.0` |
| `types` | Thêm/sửa type definitions | `types(auth): thêm AuthResponse type definition` |
| `perf` | Cải thiện performance | `perf(api): tối ưu API calls với caching` |

**Ví dụ:**
```
feat(auth): thêm chức năng đăng nhập bằng Google
fix(ui): sửa lỗi validation password
refactor(auth): tách validation logic ra utils
style(login): cải thiện responsive design cho mobile
types(auth): thêm AuthResponse type definition
chore: cập nhật antd lên version 5.28.0
perf(api): tối ưu API calls với caching
```

### 13.3. Pull Request

1. **Title**: Theo format commit message
2. **Description**:
   - Mô tả thay đổi chi tiết
   - Screenshots (nếu có UI changes)
   - Related issues/tickets
   - Breaking changes (nếu có)
3. **Checklist**:
   - [ ] Code đã được review
   - [ ] Pass ESLint và TypeScript compiler
   - [ ] Đã test trên local
   - [ ] Không có console.log/debugger
   - [ ] Không có `any` types
   - [ ] Đã cập nhật documentation (nếu cần)

---

## 14. Code Review Guidelines

### 14.1. Checklist cho Reviewer

- [ ] Code tuân thủ coding convention
- [ ] TypeScript types đầy đủ, không có `any`
- [ ] Error handling đầy đủ
- [ ] Performance considerations (memo, lazy load)
- [ ] Accessibility (ARIA, keyboard navigation)
- [ ] Security (input validation, XSS prevention)
- [ ] Tests (nếu có)
- [ ] Documentation (comments, JSDoc)

### 14.2. Feedback Guidelines

| Nguyên tắc | Mô tả | Ví dụ |
|------------|-------|-------|
| **Constructive** | Xây dựng, không chỉ trích | "Có thể cải thiện bằng cách..." thay vì "Code này sai" |
| **Respectful** | Tôn trọng, lịch sự | Luôn bắt đầu bằng điểm tích cực |
| **Giải thích lý do** | Giải thích tại sao, không chỉ chỉ ra | "Dùng `unknown` thay vì `any` để type-safe hơn" |
| **Đề xuất giải pháp** | Đưa ra giải pháp cụ thể | "Có thể refactor thành custom hook `useAuth()`" |
| **Khen ngợi** | Ghi nhận code tốt | "Cách xử lý error này rất tốt!" |

---

## 15. Environment Variables

### 15.1. Naming

| Quy tắc | Mô tả | Ví dụ |
|---------|-------|-------|
| **Prefix** | Bắt buộc có `VITE_` cho Vite | `VITE_API_BASE_URL` |
| **Format** | UPPER_SNAKE_CASE | `VITE_GOOGLE_CLIENT_ID` |
| **Naming** | Mô tả rõ ràng mục đích | `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID` |

### 15.2. Usage

```tsx
// ✅ Đúng
const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

// Type definition trong vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
}
```

### 15.3. .env Files

| File | Mục đích | Commit vào Git? |
|------|----------|-----------------|
| `.env` | Local development | ❌ Không |
| `.env.example` | Template cho developers | ✅ Có |
| `.env.production` | Production environment | ❌ Không |

---

## 16. Checklist trước khi merge

### 16.1. Code Quality

- [ ] Code pass ESLint (`npm run lint`)
- [ ] TypeScript compile không có lỗi (`tsc --noEmit`)
- [ ] Không có `console.log` (trừ `console.error`, `console.warn`)
- [ ] Không có `debugger`
- [ ] Không có `any` types (trừ khi thực sự cần thiết và có comment giải thích)
- [ ] Không có unused imports/variables

### 16.2. Functionality

- [ ] Đã test trên local
- [ ] Đã test các edge cases
- [ ] Error handling đầy đủ
- [ ] Loading states được xử lý
- [ ] Responsive design đã test trên mobile/tablet/desktop

### 16.3. Code Structure

- [ ] Component có JSDoc comments (nếu phức tạp)
- [ ] Props có type definitions đầy đủ
- [ ] Functions có return types
- [ ] Imports đúng thứ tự
- [ ] Code được format với Prettier

### 16.4. Git

- [ ] Commit message đúng format
- [ ] Không có file không cần thiết trong commit
- [ ] Branch name đúng convention

---

## 17. Tools & Configuration

### 17.1. TypeScript Config

File: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/features/*": ["./src/features/*"],
      "@/shared/*": ["./src/shared/*"],
      "@/services/*": ["./src/services/*"],
      "@/app/*": ["./src/app/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 17.2. ESLint Config

File: `eslint.config.js`

```js
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from '@typescript-eslint/eslint-plugin'
import tsparser from '@typescript-eslint/parser'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsparser,
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: './tsconfig.json',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactRefresh.configs.vite.rules,
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
])
```

### 17.3. Prettier Config

File: `.prettierrc`

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always",
  "endOfLine": "auto"
}
```

### 17.4. EditorConfig

File: `.editorconfig`

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false

[*.{json,yml,yaml}]
indent_size = 2
```

---

## 18. Resources

### 18.1. Documentation

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Ant Design](https://ant.design/)
- [Vite Documentation](https://vitejs.dev/)
- [ESLint TypeScript Rules](https://typescript-eslint.io/rules/)

### 18.2. Best Practices References

- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)
- [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)

---

## 19. Changelog

### Version 2.0.0 (2024)
- Chuyển đổi toàn bộ sang TypeScript
- Cập nhật coding convention với best practices từ các dự án lớn
- Thêm sections: Testing, Accessibility, Security
- Cải thiện documentation và ví dụ
- Viết lại bằng tiếng Việt (trừ thuật ngữ kỹ thuật)

---

**Lưu ý:** Convention này có thể được cập nhật theo thời gian. Mọi thay đổi sẽ được thông báo và cập nhật trong file này. Nếu có câu hỏi hoặc đề xuất, vui lòng tạo issue hoặc liên hệ team lead.
