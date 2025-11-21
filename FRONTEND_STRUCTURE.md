# Cấu Trúc Frontend - Roadmap Application

Tài liệu này mô tả vị trí và tác dụng của các file trong frontend application.

## 📁 Cấu Trúc Thư Mục

```
src/
├── app/                    # Root component và routing
├── components/             # Components dùng chung (nếu có)
├── entities/               # Business entities
├── features/               # Feature modules (theo FSD architecture)
├── pages/                  # Page components (nếu có)
├── providers/              # Context providers
├── services/               # API services
├── shared/                 # Shared utilities, components, constants
├── tests/                  # Test files
├── widgets/                # Widget components
└── main.tsx               # Entry point
```

---

## 🚀 Entry Point

### `src/main.tsx`
**Vị trí:** `src/main.tsx`  
**Tác dụng:**
- Điểm khởi đầu của ứng dụng React
- Khởi tạo React root và render App component
- Import các styles cần thiết (Ant Design, global CSS)
- Sử dụng StrictMode để phát hiện các vấn đề tiềm ẩn trong development

---

## 🎯 Root Component & Routing

### `src/app/App.tsx`
**Vị trí:** `src/app/App.tsx`  
**Tác dụng:**
- Root component của ứng dụng
- Thiết lập React Router với BrowserRouter
- Định nghĩa tất cả các routes (public và protected)
- Xử lý logout event từ UserLayout để xóa dữ liệu authentication
- Routes được chia thành:
  - **Public routes:** Login, Register, Forgot Password (không cần authentication)
  - **Protected routes:** Dashboard, Profile, Resources, Support (cần authentication)

---

## 🔌 API Services

### `src/services/api.ts`
**Vị trí:** `src/services/api.ts`  
**Tác dụng:**
- Service API cơ bản, cung cấp các hàm HTTP để giao tiếp với backend
- Các hàm chính:
  - `get()`: GET request với query parameters
  - `post()`: POST request với body data
  - `put()`: PUT request với body data
  - `del()`: DELETE request
- Tự động thêm Authorization header nếu có token
- Xử lý lỗi và trả về error có cấu trúc
- Tự động xóa token khi nhận 401 Unauthorized

### `src/services/index.ts`
**Vị trí:** `src/services/index.ts`  
**Tác dụng:**
- Export tất cả các services để dễ dàng import

---

## 🔐 Authentication Service

### `src/features/auth/services/authService.ts`
**Vị trí:** `src/features/auth/services/authService.ts`  
**Tác dụng:**
- Service xác thực người dùng, xử lý tất cả API liên quan đến authentication
- Các hàm chính:
  - `login()`: Đăng nhập với email/password
  - `register()`: Đăng ký tài khoản mới
  - `loginWithGoogle()`: Đăng nhập với Google OAuth
  - `logout()`: Đăng xuất và xóa tokens
  - `forgotPassword()`: Gửi email reset password
  - `getProfile()`: Lấy thông tin profile từ server
  - `getCurrentUser()`: Lấy thông tin user từ localStorage
  - `changePassword()`: Đổi mật khẩu
- Tự động lưu/xóa tokens và user info vào localStorage

### `src/features/auth/services/index.ts`
**Vị trí:** `src/features/auth/services/index.ts`  
**Tác dụng:**
- Export tất cả các hàm và types từ authService

---

## 🛠️ HTTP Utilities

### `src/shared/utils/http.ts`
**Vị trí:** `src/shared/utils/http.ts`  
**Tác dụng:**
- Các hàm tiện ích hỗ trợ HTTP
- Các hàm chính:
  - `parseJSON()`: Parse JSON từ response, xử lý lỗi
  - `isSuccessResponse()`: Kiểm tra response có thành công không
  - `handleApiError()`: Xử lý lỗi từ API response
  - `joinURL()`: Kết hợp base URL và path thành URL đầy đủ
  - `unwrapApiResponse()`: Unwrap ApiResponse wrapper để lấy data
- Interface `ApiResponse<T>`: Định nghĩa cấu trúc response từ API

### `src/shared/utils/index.ts`
**Vị trí:** `src/shared/utils/index.ts`  
**Tác dụng:**
- Các hàm tiện ích dùng chung
- Bao gồm:
  - `formatDate()`: Format ngày tháng
  - `setStorageItem()`: Lưu dữ liệu vào localStorage
  - `getStorageItem()`: Lấy dữ liệu từ localStorage
  - `removeStorageItem()`: Xóa dữ liệu khỏi localStorage

---

## 🎨 Shared Components

### `src/shared/components/ProtectedRoute.tsx`
**Vị trí:** `src/shared/components/ProtectedRoute.tsx`  
**Tác dụng:**
- Component bảo vệ các routes cần authentication
- Kiểm tra xem user đã đăng nhập chưa (kiểm tra token trong localStorage)
- Nếu chưa đăng nhập: Redirect đến `/login` và lưu location hiện tại để redirect lại sau khi đăng nhập
- Nếu đã đăng nhập: Render children component

### `src/shared/components/UserLayout.tsx`
**Vị trí:** `src/shared/components/UserLayout.tsx`  
**Tác dụng:**
- Layout chung cho các trang sau khi đăng nhập
- Bao gồm:
  - Header với logo và navigation menu (Roadmaps, Resources, Support)
  - User dropdown menu (Profile, Logout)
  - Content area cho children components
- Xử lý logout: Gọi API logout và dispatch event để App component xóa dữ liệu

### `src/shared/components/index.ts`
**Vị trí:** `src/shared/components/index.ts`  
**Tác dụng:**
- Export tất cả các shared components

---

## 📋 Constants

### `src/shared/constants/index.ts`
**Vị trí:** `src/shared/constants/index.ts`  
**Tác dụng:**
- Chứa tất cả các constants của ứng dụng
- Bao gồm:
  - `API_ENDPOINTS`: Các endpoint API (BASE_URL, AUTH endpoints)
  - `ROUTES`: Các đường dẫn route (HOME, LOGIN, REGISTER, USER routes)
  - `STORAGE_KEYS`: Các key cho localStorage (ACCESS_TOKEN, REFRESH_TOKEN, USER, etc.)
  - `HTTP_STATUS`: Các mã trạng thái HTTP (OK, CREATED, UNAUTHORIZED, etc.)
  - `PAGINATION`: Các constants cho phân trang

---

## 🎭 Feature Modules

### Authentication Feature
**Vị trí:** `src/features/auth/`

#### Components:
- `src/features/auth/components/AuthPage.tsx`: Trang authentication chính, quản lý các mode (login, register, forgot password)
- `src/features/auth/components/LoginForm.tsx`: Form đăng nhập
- `src/features/auth/components/RegisterForm.tsx`: Form đăng ký
- `src/features/auth/components/ForgotPasswordForm.tsx`: Form quên mật khẩu

#### Services:
- `src/features/auth/services/authService.ts`: Service xác thực (đã mô tả ở trên)

#### Types:
- `src/features/auth/types.ts`: Type definitions cho authentication

#### Constants:
- `src/features/auth/constants/validation.ts`: Validation rules cho forms
- `src/features/auth/constants/index.ts`: Export constants

#### Utils:
- `src/features/auth/utils/errorHandler.ts`: Xử lý lỗi authentication
- `src/features/auth/utils/index.ts`: Export utils

---

### Dashboard Feature
**Vị trí:** `src/features/dashboard/`

#### Components:
- `src/features/dashboard/components/Dashboard.tsx`: Trang dashboard, hiển thị danh sách roadmaps
- `src/features/dashboard/components/Dashboard.css`: Styles cho dashboard

#### Types:
- `src/features/dashboard/types.ts`: Type definitions cho dashboard

---

### Profile Feature
**Vị trí:** `src/features/profile/`

#### Components:
- `src/features/profile/components/Profile.tsx`: Trang profile, hiển thị thông tin user và cho phép đổi mật khẩu
- `src/features/profile/components/ChangePassword.tsx`: Form đổi mật khẩu
- `src/features/profile/components/Profile.css`: Styles cho profile
- `src/features/profile/components/ChangePassword.css`: Styles cho change password

#### Types:
- `src/features/profile/types.ts`: Type definitions cho profile

---

### Roadmap Feature
**Vị trí:** `src/features/roadmap/`

#### Components:
- `src/features/roadmap/components/RoadmapList.tsx`: Component hiển thị danh sách roadmaps với search và filter
- `src/features/roadmap/components/RoadmapList.css`: Styles cho roadmap list

#### Types:
- `src/features/roadmap/types.ts`: Type definitions cho roadmap

---

### Resources Feature
**Vị trí:** `src/features/resources/`

#### Components:
- `src/features/resources/components/Resources.tsx`: Trang resources (Coming soon)
- `src/features/resources/components/Resources.css`: Styles cho resources

---

### Support Feature
**Vị trí:** `src/features/support/`

#### Components:
- `src/features/support/components/Support.tsx`: Trang support (Coming soon)
- `src/features/support/components/Support.css`: Styles cho support

---

## 🧪 Tests

### `src/tests/`
**Vị trí:** `src/tests/`  
**Tác dụng:**
- Chứa các file test
- `src/tests/setup.ts`: Setup cho tests
- `src/tests/unit/`: Unit tests cho các components
- `src/tests/e2e/`: End-to-end tests

---

## 📝 Styles

### `src/shared/styles/`
**Vị trí:** `src/shared/styles/`  
**Tác dụng:**
- `src/shared/styles/index.css`: Global styles
- `src/shared/styles/App.css`: Styles cho App component

---

## 🔄 Luồng Dữ Liệu

### Authentication Flow:
1. User đăng nhập → `LoginForm.tsx` gọi `login()` từ `authService.ts`
2. `authService.ts` gọi `post()` từ `api.ts`
3. `api.ts` thực hiện HTTP request với `fetch()`
4. Response được parse bởi `http.ts` utilities
5. Tokens và user info được lưu vào localStorage bởi `persistAuth()`
6. User được redirect đến dashboard

### Protected Route Flow:
1. User truy cập protected route → `ProtectedRoute.tsx` kiểm tra token
2. Nếu có token → Render children
3. Nếu không có token → Redirect đến `/login` với state để redirect lại sau

### Logout Flow:
1. User click logout → `UserLayout.tsx` gọi `logout()` từ `authService.ts`
2. `authService.ts` gọi API logout và xóa localStorage
3. `UserLayout.tsx` dispatch event 'logout'
4. `App.tsx` lắng nghe event và xóa dữ liệu authentication
5. User được redirect đến `/login`

---

## 📚 Tài Liệu Tham Khảo

- **Base API Service:** `src/services/api.ts`
- **Authentication Service:** `src/features/auth/services/authService.ts`
- **HTTP Utilities:** `src/shared/utils/http.ts`
- **Constants:** `src/shared/constants/index.ts`
- **Protected Route:** `src/shared/components/ProtectedRoute.tsx`
- **User Layout:** `src/shared/components/UserLayout.tsx`

---

## 🎯 Tóm Tắt

| Loại File | Vị trí | Tác dụng chính |
|-----------|--------|----------------|
| **Entry Point** | `src/main.tsx` | Khởi tạo ứng dụng React |
| **Root Component** | `src/app/App.tsx` | Routing và quản lý routes |
| **Base API** | `src/services/api.ts` | HTTP methods (get, post, put, delete) |
| **Auth Service** | `src/features/auth/services/authService.ts` | Authentication APIs |
| **HTTP Utils** | `src/shared/utils/http.ts` | HTTP utilities (parse, error handling) |
| **Storage Utils** | `src/shared/utils/index.ts` | localStorage helpers |
| **Protected Route** | `src/shared/components/ProtectedRoute.tsx` | Route protection |
| **User Layout** | `src/shared/components/UserLayout.tsx` | Layout cho authenticated pages |
| **Constants** | `src/shared/constants/index.ts` | App constants |

---

*Tài liệu này được tạo tự động và cập nhật theo cấu trúc hiện tại của dự án.*

