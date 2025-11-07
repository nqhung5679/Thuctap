# 🧭 Coding Convention — Frontend (React + TypeScript + Vite)

## 1. Cấu trúc dự án (Project Structure)

```
src/
│
├── app/              # Entry points theo route
│   └── App.tsx
│
├── features/         # Module theo domain (auth, user, roadmap, ...)
│   └── auth/
│       ├── components/    # Components riêng của feature
│       │   ├── AuthPage.tsx
│       │   ├── LoginForm.tsx
│       │   └── index.ts       # Export barrel
│       ├── services/      # API calls, business logic
│       │   ├── authService.ts
│       │   └── index.ts
│       ├── types.ts       # Type definitions cho feature
│       └── index.ts       # Export barrel cho feature
│
├── shared/           # Code dùng chung
│   ├── assets/      # Hình ảnh, icon, font, static files
│   ├── components/  # Components dùng lại
│   ├── constants/   # Biến cố định, enum, message, color...
│   ├── hooks/       # Custom hooks dùng chung
│   ├── styles/      # Global styles, CSS files
│   ├── types/       # Global type definitions
│   ├── utils/       # Helper functions
│   └── index.ts     # Export barrel
│
├── services/        # API services, HTTP client
│   ├── api.ts
│   └── index.ts
│
└── main.tsx         # Entry file
```

## 2. Quy tắc code

### 2.1. Ngôn ngữ

- **Viết code, tên biến, hàm bằng Tiếng Anh**
- **Comment có thể dùng Tiếng Việt** nếu cần giải thích ngữ cảnh kỹ thuật nội bộ

### 2.2. Đặt tên (Naming)

| Loại | Quy Tắc | Ví Dụ |
|------|---------|-------|
| **Component** | PascalCase | `LoginForm`, `UserCard`, `AuthPage` |
| **Function / Hook** | camelCase | `getUserInfo`, `useAuth`, `handleSubmit` |
| **Biến** | camelCase | `userList`, `isLoading`, `formData` |
| **Hằng số** | UPPER_SNAKE_CASE | `API_BASE_URL`, `MAX_RETRY_COUNT` |
| **File** | PascalCase cho components, camelCase cho utilities | `LoginForm.tsx`, `authService.ts` |
| **Type / Interface** | PascalCase + hậu tố rõ ràng | `UserResponse`, `AuthPayload`, `LoginFormProps` |
| **CSS Class** | kebab-case | `login-page`, `user-card` |

### 2.3. Cấu trúc Component

```tsx
import { useState, useEffect } from 'react'
import { Button, Form, Input } from 'antd'
import { UserOutlined } from '@ant-design/icons'

import { getUser } from '@/features/user/services'
import { formatDate } from '@/shared/utils'
import type { User } from '@/features/user/types'

import './UserCard.css'

interface UserCardProps {
  user: User | null
  onEdit?: (user: User) => void
}

/**
 * UserCard Component
 * Displays user information card
 */
function UserCard({ user, onEdit }: UserCardProps) {
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    // Side effects here
  }, [])

  const handleClick = (): void => {
    if (user && onEdit) {
      onEdit(user)
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      <Button type="primary" onClick={handleClick}>
        Edit
      </Button>
    </div>
  )
}

export default UserCard
```

**Nguyên tắc:**

1. **Import theo thứ tự:**
   - React hooks và core
   - Third-party libraries (antd, icons)
   - Internal services/utilities
   - Components
   - Types (với `import type`)
   - Styles (CSS files)

2. **Component structure:**
   - Function declaration: `function ComponentName() {}`
   - Props interface định nghĩa riêng: `interface ComponentNameProps {}`
   - Props destructuring với type annotation
   - Hooks ở đầu component với type annotations
   - Event handlers: prefix `handle` (camelCase) với return type `void`
   - Early returns cho loading/error states
   - Export default ở cuối

3. **Tách logic:**
   - Nếu component > 150 dòng → tách logic ra custom hook
   - API calls → đưa vào services
   - Complex calculations → đưa vào utils

### 2.4. TypeScript Best Practices

#### 2.4.1. Type Definitions

1. **Interface vs Type:**
   - Dùng `interface` cho object shapes có thể mở rộng
   - Dùng `type` cho unions, intersections, aliases

   ```tsx
   // Interface - cho object shapes
   interface User {
     id: string
     name: string
     email: string
   }

   // Type - cho unions, intersections
   type UserRole = 'admin' | 'user' | 'guest'
   type UserWithRole = User & { role: UserRole }
   ```

2. **Props Types:**
   ```tsx
   interface LoginFormProps {
     onSuccess?: (response: AuthResponse) => void
     onError?: (error: Error) => void
     onSwitchToRegister?: () => void
   }
   ```

3. **Function Types:**
   ```tsx
   type EventHandler = (event: React.MouseEvent<HTMLButtonElement>) => void
   type AsyncFunction<T> = () => Promise<T>
   ```

#### 2.4.2. Strict Mode Rules

1. **Bắt buộc bật strict mode** trong `tsconfig.json`:
   ```json
   {
     "compilerOptions": {
       "strict": true,
       "noUnusedLocals": true,
       "noUnusedParameters": true,
       "noFallthroughCasesInSwitch": true
     }
   }
   ```

2. **Không dùng `any`:**
   - Dùng `unknown` khi không biết type
   - Tạo type cụ thể thay vì `any`
   - Dùng type assertion cẩn thận: `as Type`

3. **Null/Undefined handling:**
   ```tsx
   // ✅ Good
   const user: User | null = null
   if (user) {
     console.log(user.name)
   }

   // ✅ Good - Optional chaining
   const name = user?.name ?? 'Unknown'

   // ❌ Bad
   const user: any = null
   console.log(user.name) // Runtime error
   ```

#### 2.4.3. Generic Types

```tsx
// Generic function
function getItem<T>(key: string): T | null {
  const item = localStorage.getItem(key)
  return item ? JSON.parse(item) : null
}

// Generic component props
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
}
```

#### 2.4.4. Utility Types

```tsx
// Partial - tất cả properties optional
type PartialUser = Partial<User>

// Pick - chọn một số properties
type UserBasic = Pick<User, 'id' | 'name'>

// Omit - bỏ một số properties
type UserWithoutId = Omit<User, 'id'>

// Required - tất cả properties required
type RequiredUser = Required<PartialUser>
```

### 2.5. Style & UI

1. **UI Library:** Ant Design (antd) làm UI library chính

2. **Styling:**
   - CSS files riêng cho mỗi component (nếu cần)
   - CSS modules hoặc styled-components (tùy chọn)
   - Inline styles chỉ khi cần dynamic values
   - Class names: kebab-case

3. **Responsive:**
   - Sử dụng Ant Design Grid system
   - Media queries trong CSS files
   - Mobile-first approach

4. **Ví dụ CSS:**
   ```css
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
   ```

## 3. Quy tắc Format & Lint

### 3.1. TypeScript Config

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
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 3.2. ESLint

File: `eslint.config.js` (Flat config - ESLint 9+)

```js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from '@typescript-eslint/eslint-plugin'
import tsparser from '@typescript-eslint/parser'

export default [
  {
    ignores: ['dist', 'node_modules'],
  },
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
]
```

### 3.3. Prettier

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

### 3.4. EditorConfig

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

## 4. Quy tắc Git & Branch

### 4.1. Tên nhánh

Format: `<type>/<mô-tả-ngắn>`

- `feature/<tên-tính-năng>` - Tính năng mới
  - Ví dụ: `feature/ui-login`, `feature/user-profile`
- `fix/<mô-tả-ngắn>` - Sửa lỗi
  - Ví dụ: `fix/login-validation`, `fix/avatar-display`
- `hotfix/<mô-tả-ngắn>` - Sửa lỗi khẩn cấp
  - Ví dụ: `hotfix/auth-token-expiry`
- `refactor/<mô-tả-ngắn>` - Refactor code
  - Ví dụ: `refactor/auth-service`
- `chore/<mô-tả-ngắn>` - Cập nhật config, dependencies
  - Ví dụ: `chore/update-dependencies`

### 4.2. Commit Message

Format: `<type>(<scope>): <subject>`

**Types:**
- `feat`: Tính năng mới
- `fix`: Sửa lỗi
- `docs`: Cập nhật documentation
- `style`: Formatting, CSS changes
- `refactor`: Refactor code
- `test`: Thêm/sửa tests
- `chore`: Cập nhật build, dependencies
- `types`: Thêm/sửa type definitions

**Ví dụ:**
```
feat(auth): add Google login functionality
fix(ui): fix password validation error message
refactor(auth): extract validation logic to utils
style(login): improve responsive design for mobile
types(auth): add AuthResponse type definition
chore: update antd to version 5.28.0
```

### 4.3. Pull Request

1. **Title:** Theo format commit message
2. **Description:**
   - Mô tả thay đổi
   - Screenshots (nếu có UI changes)
   - Related issues/tickets
3. **Checklist:**
   - [ ] Code đã được review
   - [ ] Pass ESLint và TypeScript compiler
   - [ ] Đã test trên local
   - [ ] Không có console.log/debugger
   - [ ] Không có `any` types

## 5. Best Practices

### 5.1. Component Organization

1. **Feature-based structure:**
   - Mỗi feature có folder riêng trong `features/`
   - Components, services, hooks, types của feature nằm trong feature folder

2. **Barrel exports:**
   - Dùng `index.ts` để export components/services/types
   - Giúp import gọn hơn: `import { LoginForm } from '@/features/auth'`

3. **File organization:**
   - Mỗi component một file
   - CSS file cùng tên với component (nếu cần)
   - Types file: `types.ts` trong feature folder
   - Related components có thể cùng folder

### 5.2. Type Definitions

1. **Feature types:**
   - Mỗi feature có `types.ts` riêng
   - Export types từ `index.ts` của feature

2. **Global types:**
   - Types dùng chung đặt trong `shared/types/`
   - Tạo file riêng cho từng domain: `user.types.ts`, `api.types.ts`

3. **Example:**
   ```tsx
   // features/auth/types.ts
   export interface LoginCredentials {
     email: string
     password: string
   }

   export interface AuthResponse {
     accessToken: string
     refreshToken: string
     user: User
   }

   // features/auth/index.ts
   export * from './types'
   export { default as LoginForm } from './components/LoginForm'
   ```

### 5.3. State Management

1. **Local state:** `useState<T>` với type annotation
   ```tsx
   const [user, setUser] = useState<User | null>(null)
   const [loading, setLoading] = useState<boolean>(false)
   ```

2. **Shared state:** Context API với TypeScript
   ```tsx
   interface AuthContextType {
     user: User | null
     login: (credentials: LoginCredentials) => Promise<void>
     logout: () => void
   }

   const AuthContext = createContext<AuthContextType | undefined>(undefined)
   ```

3. **Server state:** Custom hooks với type annotations
   ```tsx
   function useUser(userId: string): { user: User | null; loading: boolean } {
     const [user, setUser] = useState<User | null>(null)
     const [loading, setLoading] = useState<boolean>(true)
     // ...
     return { user, loading }
   }
   ```

### 5.4. API & Services

1. **Service layer với types:**
   ```tsx
   // features/auth/services/authService.ts
   import { post } from '@/services/api'
   import { API_ENDPOINTS } from '@/shared/constants'
   import type { LoginCredentials, AuthResponse } from '../types'

   export const login = async (
     credentials: LoginCredentials
   ): Promise<AuthResponse> => {
     try {
       const response = await post<AuthResponse>(
         API_ENDPOINTS.AUTH.LOGIN,
         credentials
       )
       return response
     } catch (error) {
       console.error('Login error:', error)
       throw error
     }
   }
   ```

2. **API client với generics:**
   ```tsx
   // services/api.ts
   export async function get<T>(url: string): Promise<T> {
     const response = await fetch(url)
     return response.json()
   }

   export async function post<T>(url: string, data: unknown): Promise<T> {
     const response = await fetch(url, {
       method: 'POST',
       body: JSON.stringify(data),
     })
     return response.json()
   }
   ```

### 5.5. Error Handling

1. **API errors với types:**
   ```tsx
   interface ApiError {
     message: string
     code: string
     status: number
   }

   try {
     const result = await apiCall()
   } catch (error) {
     const apiError = error as ApiError
     console.error('Error:', apiError)
     message.error(apiError.message || 'Something went wrong')
   }
   ```

2. **Component errors:** Error boundaries với TypeScript
3. **User feedback:** Sử dụng Ant Design `message` component
4. **Logging:** `console.error` cho errors, `console.warn` cho warnings

### 5.6. Performance

1. **React.memo với types:**
   ```tsx
   interface UserCardProps {
     user: User
   }

   export default React.memo<UserCardProps>(function UserCard({ user }) {
     // ...
   })
   ```

2. **useMemo/useCallback với types:**
   ```tsx
   const memoizedValue = useMemo<ExpensiveResult>(() => {
     return expensiveCalculation(data)
   }, [data])

   const memoizedCallback = useCallback<(id: string) => void>((id) => {
     handleClick(id)
   }, [])
   ```

3. **Code splitting:** Lazy load routes/components lớn
4. **Image optimization:** Sử dụng proper formats và sizes

## 6. Checklist trước khi merge

- [ ] Code pass ESLint (`npm run lint`)
- [ ] TypeScript compile không có lỗi (`tsc --noEmit`)
- [ ] Không có `console.log` (trừ `console.error`, `console.warn`)
- [ ] Không có `debugger`
- [ ] Không có `any` types (trừ khi thực sự cần thiết)
- [ ] Đã test trên local
- [ ] Component có JSDoc comments (nếu phức tạp)
- [ ] Props có type definitions đầy đủ
- [ ] Error handling đầy đủ với proper types
- [ ] Responsive design đã test
- [ ] Commit message đúng format

## 7. Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Ant Design](https://ant.design/)
- [Vite Documentation](https://vitejs.dev/)
- [ESLint TypeScript Rules](https://typescript-eslint.io/rules/)

---

**Lưu ý:** Convention này có thể được cập nhật theo thời gian. Mọi thay đổi sẽ được thông báo và cập nhật trong file này.
