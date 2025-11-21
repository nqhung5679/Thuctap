# Mapping Tính Năng và File API

Tài liệu này chỉ ra các file API/service liên quan đến từng tính năng trong ứng dụng.

---

## 📋 Mục Lục

1. [Profile (Thông tin người dùng)](#1-profile-thông-tin-người-dùng)
2. [Đổi Mật Khẩu](#2-đổi-mật-khẩu)
3. [Authentication (Xác thực)](#3-authentication-xác-thực)
4. [Logout (Đăng xuất)](#4-logout-đăng-xuất)
5. [Các Tính Năng Khác](#5-các-tính-năng-khác)

---

## 1. Profile (Thông tin người dùng)

### 📁 File API/Service

#### `src/features/auth/services/authService.ts`
**Hàm liên quan:**
- `getProfile()`: Lấy thông tin profile từ server
- `getCurrentUser()`: Lấy thông tin user từ localStorage (không gọi API)

**Interface:**
- `UserProfileResponse`: Interface cho response từ API get profile
- `AuthUser`: Interface cho thông tin user

**Endpoint API:**
- `GET /api/users/profile` (được định nghĩa trong `API_ENDPOINTS.AUTH.PROFILE`)

### 📁 Component sử dụng

#### `src/features/profile/components/Profile.tsx`
**Tác dụng:**
- Component hiển thị trang profile
- Gọi `getProfile()` từ `authService` để lấy thông tin user
- Hiển thị thông tin: email, firstName, lastName, bio, avatarUrl, roles, status
- Có nút refresh để reload profile

**Import:**
```typescript
import { getProfile, type UserProfileResponse } from '@/features/auth/services'
```

**Cách sử dụng:**
```typescript
const profileData = await getProfile()
```

### 📁 File liên quan

- **Constants:** `src/shared/constants/index.ts` - Chứa `API_ENDPOINTS.AUTH.PROFILE`
- **Base API:** `src/services/api.ts` - Hàm `get()` được sử dụng bởi `getProfile()`
- **HTTP Utils:** `src/shared/utils/http.ts` - Xử lý response và error

---

## 2. Đổi Mật Khẩu

### 📁 File API/Service

#### `src/features/auth/services/authService.ts`
**Hàm liên quan:**
- `changePassword()`: Đổi mật khẩu của user hiện tại

**Interface:**
- `ChangePasswordRequest`: Interface cho request đổi mật khẩu
  ```typescript
  {
    oldPassword: string
    newPassword: string
  }
  ```

**Endpoint API:**
- `POST /api/users/change-password` (được định nghĩa trong `API_ENDPOINTS.AUTH.CHANGE_PASSWORD`)

### 📁 Component sử dụng

#### `src/features/profile/components/ChangePassword.tsx`
**Tác dụng:**
- Component form để đổi mật khẩu
- Gọi `changePassword()` từ `authService` khi submit form
- Validation:
  - Old password: Required
  - New password: Min 8 characters, phải có uppercase, lowercase, number, special character
  - Confirm password: Phải khớp với new password

**Import:**
```typescript
import { changePassword } from '@/features/auth/services'
```

**Cách sử dụng:**
```typescript
await changePassword({
  oldPassword: values.oldPassword,
  newPassword: values.newPassword,
})
```

### 📁 File liên quan

- **Types:** `src/features/profile/types.ts` - Chứa `ChangePasswordData` type
- **Constants:** `src/shared/constants/index.ts` - Chứa `API_ENDPOINTS.AUTH.CHANGE_PASSWORD`
- **Base API:** `src/services/api.ts` - Hàm `post()` được sử dụng bởi `changePassword()`
- **HTTP Utils:** `src/shared/utils/http.ts` - Xử lý response và error

---

## 3. Authentication (Xác thực)

### 3.1. Login (Đăng nhập)

#### 📁 File API/Service

**`src/features/auth/services/authService.ts`**
- `login()`: Đăng nhập với email/password
- `loginWithGoogle()`: Đăng nhập với Google OAuth

**Endpoints:**
- `POST /api/users/login`
- `GET /oauth2/authorize/google` (redirect)

#### 📁 Component sử dụng

**`src/features/auth/components/LoginForm.tsx`**
- Form đăng nhập
- Gọi `login()` hoặc `loginWithGoogle()`

---

### 3.2. Register (Đăng ký)

#### 📁 File API/Service

**`src/features/auth/services/authService.ts`**
- `register()`: Đăng ký tài khoản mới

**Endpoint:**
- `POST /api/users/register`

#### 📁 Component sử dụng

**`src/features/auth/components/RegisterForm.tsx`**
- Form đăng ký
- Gọi `register()`

---

### 3.3. Forgot Password (Quên mật khẩu)

#### 📁 File API/Service

**`src/features/auth/services/authService.ts`**
- `forgotPassword()`: Gửi email reset password

**Endpoint:**
- `POST /api/users/forgot-password`

#### 📁 Component sử dụng

**`src/features/auth/components/ForgotPasswordForm.tsx`**
- Form quên mật khẩu
- Gọi `forgotPassword()`

---

## 4. Logout (Đăng xuất)

### 📁 File API/Service

#### `src/features/auth/services/authService.ts`
**Hàm liên quan:**
- `logout()`: Đăng xuất và xóa tokens

**Endpoint API:**
- `POST /api/users/logout` (để vô hiệu hóa refresh token trên server)

**Quy trình:**
1. Gọi API để vô hiệu hóa refresh token trên server
2. Xóa tất cả dữ liệu authentication khỏi localStorage (ngay cả khi API thất bại)

### 📁 Component sử dụng

#### `src/shared/components/UserLayout.tsx`
**Tác dụng:**
- Layout chung cho các trang sau khi đăng nhập
- Có menu dropdown với option "Logout"
- Gọi `logout()` khi user click logout
- Dispatch event 'logout' để App component xóa dữ liệu

**Import:**
```typescript
import { logout } from '@/features/auth/services'
```

**Cách sử dụng:**
```typescript
await logout()
```

### 📁 File liên quan

- **App Component:** `src/app/App.tsx` - Lắng nghe event 'logout' để xóa dữ liệu
- **Constants:** `src/shared/constants/index.ts` - Chứa `API_ENDPOINTS.AUTH.LOGOUT`
- **Base API:** `src/services/api.ts` - Hàm `post()` được sử dụng bởi `logout()`

---

## 5. Các Tính Năng Khác

### 5.1. Dashboard

**Trạng thái:** Chưa có API (đang dùng mock data)

**File liên quan:**
- `src/features/dashboard/components/Dashboard.tsx` - Component dashboard
- `src/features/roadmap/components/RoadmapList.tsx` - Component hiển thị danh sách roadmaps (mock data)

**Ghi chú:** Cần tạo service cho roadmap API trong tương lai

---

### 5.2. Resources

**Trạng thái:** Chưa có API (Coming soon)

**File liên quan:**
- `src/features/resources/components/Resources.tsx` - Component resources

---

### 5.3. Support

**Trạng thái:** Chưa có API (Coming soon)

**File liên quan:**
- `src/features/support/components/Support.tsx` - Component support

---

## 📊 Bảng Tóm Tắt

| Tính Năng | Service File | Hàm API | Endpoint | Component Sử Dụng |
|-----------|--------------|---------|----------|-------------------|
| **Profile** | `authService.ts` | `getProfile()` | `GET /api/users/profile` | `Profile.tsx` |
| **Đổi Mật Khẩu** | `authService.ts` | `changePassword()` | `POST /api/users/change-password` | `ChangePassword.tsx` |
| **Login** | `authService.ts` | `login()` | `POST /api/users/login` | `LoginForm.tsx` |
| **Login Google** | `authService.ts` | `loginWithGoogle()` | `GET /oauth2/authorize/google` | `LoginForm.tsx` |
| **Register** | `authService.ts` | `register()` | `POST /api/users/register` | `RegisterForm.tsx` |
| **Forgot Password** | `authService.ts` | `forgotPassword()` | `POST /api/users/forgot-password` | `ForgotPasswordForm.tsx` |
| **Logout** | `authService.ts` | `logout()` | `POST /api/users/logout` | `UserLayout.tsx` |
| **Dashboard** | ❌ Chưa có | - | - | `Dashboard.tsx` |
| **Roadmap** | ❌ Chưa có | - | - | `RoadmapList.tsx` (mock data) |
| **Resources** | ❌ Chưa có | - | - | `Resources.tsx` |
| **Support** | ❌ Chưa có | - | - | `Support.tsx` |

---

## 🔗 File Base API

Tất cả các API calls đều đi qua file base API:

### `src/services/api.ts`
**Các hàm HTTP:**
- `get()`: GET request
- `post()`: POST request
- `put()`: PUT request
- `del()`: DELETE request
- `apiRequest()`: Hàm core để thực hiện API request

**Tác dụng:**
- Tự động thêm Authorization header nếu có token
- Xử lý lỗi và trả về error có cấu trúc
- Tự động xóa token khi nhận 401 Unauthorized

---

## 🛠️ HTTP Utilities

### `src/shared/utils/http.ts`
**Các hàm hỗ trợ:**
- `parseJSON()`: Parse JSON từ response
- `isSuccessResponse()`: Kiểm tra response thành công
- `handleApiError()`: Xử lý lỗi từ API
- `joinURL()`: Kết hợp base URL và path
- `unwrapApiResponse()`: Unwrap API response wrapper

**Interface:**
- `ApiResponse<T>`: Interface cho API response wrapper

---

## 📝 Constants

### `src/shared/constants/index.ts`
**Chứa:**
- `API_ENDPOINTS`: Tất cả các endpoint API
  - `API_ENDPOINTS.BASE_URL`: Base URL của API server
  - `API_ENDPOINTS.AUTH.*`: Các endpoint authentication
- `STORAGE_KEYS`: Các key cho localStorage
- `HTTP_STATUS`: Các mã trạng thái HTTP

---

## 🔄 Luồng Dữ Liệu

### Profile Flow:
```
Profile.tsx 
  → getProfile() từ authService.ts 
  → get() từ api.ts 
  → fetch() 
  → parseJSON() từ http.ts 
  → Cập nhật localStorage
```

### Change Password Flow:
```
ChangePassword.tsx 
  → changePassword() từ authService.ts 
  → post() từ api.ts 
  → fetch() 
  → unwrapApiResponse() từ http.ts
```

### Logout Flow:
```
UserLayout.tsx 
  → logout() từ authService.ts 
  → post() từ api.ts (vô hiệu hóa token)
  → Xóa localStorage
  → Dispatch event 'logout'
  → App.tsx lắng nghe và xóa dữ liệu
```

---

## 📚 Tài Liệu Tham Khảo

- **Base API Service:** `src/services/api.ts`
- **Authentication Service:** `src/features/auth/services/authService.ts`
- **HTTP Utilities:** `src/shared/utils/http.ts`
- **Constants:** `src/shared/constants/index.ts`
- **Cấu trúc Frontend:** `FRONTEND_STRUCTURE.md`

---

*Tài liệu này được tạo tự động và cập nhật theo cấu trúc hiện tại của dự án.*

