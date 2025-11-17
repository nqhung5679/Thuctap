# Danh Sách API Chưa Tích Hợp

## 📊 Tổng Quan

**Đã tích hợp**: 4/9 endpoints (44%)  
**Chưa tích hợp**: 5/9 endpoints (56%)

---

## ⚠️ API Backend Có Sẵn - Frontend Chưa Tích Hợp

### 1. **POST /api/v1/users/change-password** 🔴 Ưu tiên cao
- **Backend**: ✅ `ApiAuthController.java` - `changePassword()`
- **Frontend**: ❌ `ChangePassword.tsx` chỉ có TODO comment, chưa gọi API
- **File**: `src/features/profile/components/ChangePassword.tsx` (dòng 35-38)
- **Request Body**:
  ```typescript
  {
    oldPassword: string
    newPassword: string
  }
  ```
- **Response**: `204 No Content` (thành công)
- **Công việc cần làm**:
  - Tạo service `changePassword()` trong `authService.ts`
  - Gọi API trong `ChangePassword.tsx` thay vì simulate
  - Xử lý error cases

---

### 2. **POST /api/v1/users/logout** 🔴 Ưu tiên cao
- **Backend**: ✅ `ApiAuthController.java` - `logout()`
- **Frontend**: ❌ `logout()` chỉ xóa local storage, chưa gọi API
- **File**: `src/features/auth/services/authService.ts` (dòng 77-82)
- **Request Body**:
  ```typescript
  {
    refreshToken?: string  // Optional, có thể dùng cookie
  }
  ```
- **Response**: `204 No Content` (thành công)
- **Công việc cần làm**:
  - Gọi API `POST /api/v1/users/logout` trước khi xóa local storage
  - Gửi refreshToken từ storage hoặc để backend lấy từ cookie
  - Xử lý error (nếu API fail vẫn nên xóa local storage)

---

### 3. **POST /api/v1/users/refresh-login** 🟡 Ưu tiên trung bình
- **Backend**: ✅ `ApiAuthController.java` - `refresh()` (endpoint: `/refresh-login`)
- **Frontend**: ❌ Chưa có service, endpoint không khớp
- **Vấn đề**: 
  - Backend dùng: `/api/v1/users/refresh-login`
  - Frontend định nghĩa: `/api/v1/users/refresh` (không khớp)
- **Request Body**:
  ```typescript
  {
    refreshToken?: string  // Optional, có thể dùng cookie
  }
  ```
- **Response**: `LoginResponse` (giống login, có accessToken và refreshToken mới)
- **Công việc cần làm**:
  - Sửa endpoint trong constants: `REFRESH: '/api/v1/users/refresh-login'`
  - Tạo service `refreshToken()` hoặc `refreshLogin()` trong `authService.ts`
  - Tự động gọi khi access token hết hạn (interceptor)
  - Cập nhật local storage với tokens mới

---

## ❌ API Frontend Định Nghĩa - Backend Chưa Có

### 4. **POST /api/v1/users/forgot-password** 🟡 Ưu tiên trung bình
- **Backend**: ❌ Không có endpoint
- **Frontend**: ✅ Có service `forgotPassword()` nhưng chưa có backend
- **File**: `src/features/auth/services/authService.ts` (dòng 73-75)
- **Request Body**:
  ```typescript
  {
    email: string
  }
  ```
- **Công việc cần làm** (Backend):
  - Tạo endpoint `POST /api/v1/users/forgot-password` trong `ApiAuthController.java`
  - Validate email
  - Tạo reset token và lưu vào database
  - Gửi email với reset link
  - Trả về `200 OK` hoặc `204 No Content`

---

### 5. **POST /api/v1/users/reset-password** 🟡 Ưu tiên trung bình
- **Backend**: ❌ Không có endpoint
- **Frontend**: ❌ Chỉ có endpoint trong constants, chưa có service
- **File**: `src/shared/constants/index.ts` (dòng 14)
- **Request Body** (dự kiến):
  ```typescript
  {
    token: string        // Reset token từ email
    newPassword: string
    confirmPassword: string
  }
  ```
- **Công việc cần làm**:
  - **Backend**: Tạo endpoint `POST /api/v1/users/reset-password`
  - **Backend**: Validate reset token
  - **Backend**: Cập nhật password mới
  - **Frontend**: Tạo service `resetPassword()` trong `authService.ts`
  - **Frontend**: Tạo component ResetPasswordForm (nếu chưa có)

---

## ✅ API Đã Tích Hợp Hoàn Chỉnh

1. ✅ **POST /api/v1/users/login** - Đăng nhập
2. ✅ **POST /api/v1/users/register** - Đăng ký
3. ✅ **GET /api/v1/users/profile** - Lấy thông tin profile (vừa tích hợp)
4. ✅ **GET /oauth2/authorize/google** - Đăng nhập Google

---

## 📋 Thứ Tự Ưu Tiên Tích Hợp

### 🔴 Ưu Tiên Cao (Chức năng cơ bản)
1. **Change Password** - Người dùng cần đổi mật khẩu
2. **Logout** - Đảm bảo refresh token được vô hiệu hóa trên server

### 🟡 Ưu Tiên Trung Bình (Chức năng bổ sung)
3. **Refresh Token** - Tự động làm mới token khi hết hạn
4. **Forgot Password** - Cần backend implement
5. **Reset Password** - Cần backend implement

---

## 🔍 Chi Tiết Endpoints Backend

```java
// ApiAuthController.java
POST   /api/v1/users/login              ✅ Đã tích hợp
POST   /api/v1/users/register           ✅ Đã tích hợp
GET    /api/v1/users/profile            ✅ Đã tích hợp
POST   /api/v1/users/change-password    ❌ Chưa tích hợp
POST   /api/v1/users/logout             ❌ Chưa tích hợp
POST   /api/v1/users/refresh-login      ❌ Chưa tích hợp
```

---

## 📝 Ghi Chú

- **Profile API** đã được tích hợp thành công trong commit gần nhất
- **Change Password** và **Logout** là 2 API quan trọng nhất cần tích hợp tiếp theo
- **Refresh Token** cần được tích hợp vào interceptor để tự động refresh khi token hết hạn
- **Forgot/Reset Password** cần backend team implement trước

---

*Cập nhật: Sau khi tích hợp Profile API*

