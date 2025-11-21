# Danh Sách Component Dùng Chung

Tài liệu này liệt kê các mẫu UI và khối logic lặp lại trong codebase có thể được đóng gói thành các component dùng chung.

## 📋 Mục Lục
1. [Form Components](#form-components)
2. [Input Components](#input-components)
3. [Layout Components](#layout-components)
4. [UI Pattern Components](#ui-pattern-components)
5. [Feedback Components](#feedback-components)
6. [Navigation Components](#navigation-components)
7. [Data Display Components](#data-display-components)
8. [Utility Components](#utility-components)

---

## 1. Form Components

### 1.1. `AuthFormCard` / `FormCard`
**Mục đích:** Wrapper Card chung cho các form authentication

**Mẫu lặp lại:**
- `LoginForm.tsx` - Card với className "login-form-card"
- `RegisterForm.tsx` - Card với className "register-form-card"
- `ForgotPasswordForm.tsx` - Card với inline styles
- `ChangePassword.tsx` - Card wrapper

**Có thể đóng gói:**
```tsx
<FormCard 
  title="Sign In"
  subtitle="Please enter your login credentials"
  footer={<SwitchFormLink />}
>
  {/* Form content */}
</FormCard>
```

**Lợi ích:**
- Thống nhất styling
- Giảm code duplication
- Dễ maintain

---

### 1.2. `FormHeader`
**Mục đích:** Header section cho form với Title và Subtitle

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 64-67
- `RegisterForm.tsx` - lines 59-62
- `ForgotPasswordForm.tsx` - lines 86-89

**Có thể đóng gói:**
```tsx
<FormHeader 
  title="Sign In"
  subtitle="Please enter your login credentials"
/>
```

---

### 1.3. `FormFooter`
**Mục đích:** Footer section với link chuyển đổi giữa các form

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 148-160
- `RegisterForm.tsx` - lines 209-221
- `ForgotPasswordForm.tsx` - lines 126-137

**Có thể đóng gói:**
```tsx
<FormFooter 
  text="Don't have an account?"
  linkText="Sign up now"
  onClick={onSwitchToRegister}
/>
```

---

### 1.4. `SubmitButton`
**Mục đích:** Button submit với loading state và styling thống nhất

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 123-131
- `RegisterForm.tsx` - lines 197-205
- `ForgotPasswordForm.tsx` - lines 114-122
- `ChangePassword.tsx` - lines 162-164

**Có thể đóng gói:**
```tsx
<SubmitButton 
  loading={loading}
  block
  children="Sign In"
/>
```

---

## 2. Input Components

### 2.1. `EmailInput`
**Mục đích:** Input field cho email với validation rules và icon

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 77-91
- `RegisterForm.tsx` - lines 106-120
- `ForgotPasswordForm.tsx` - lines 99-111

**Có thể đóng gói:**
```tsx
<EmailInput 
  name="email"
  label="Email"
  placeholder="Enter your email"
  required
/>
```

**Lợi ích:**
- Thống nhất validation rules
- Dễ update pattern email
- Giảm code duplication

---

### 2.2. `PasswordInput`
**Mục đích:** Password input với validation và icon

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 93-103
- `RegisterForm.tsx` - lines 122-137, 139-176
- `ChangePassword.tsx` - lines 109-119, 121-137, 139-159

**Có thể đóng gói:**
```tsx
<PasswordInput 
  name="password"
  label="Password"
  placeholder="Enter your password"
  minLength={8}
  showStrengthIndicator={false}
/>
```

---

### 2.3. `ConfirmPasswordInput`
**Mục đích:** Confirm password với validation so khớp

**Mẫu lặp lại:**
- `RegisterForm.tsx` - lines 139-176
- `ChangePassword.tsx` - lines 139-159

**Có thể đóng gói:**
```tsx
<ConfirmPasswordInput 
  name="confirmPassword"
  passwordFieldName="password"
  label="Confirm Password"
/>
```

---

### 2.4. `NameInput`
**Mục đích:** Input cho first name và last name với validation

**Mẫu lặp lại:**
- `RegisterForm.tsx` - lines 72-87 (firstName), 89-104 (lastName)

**Có thể đóng gói:**
```tsx
<NameInput 
  name="firstName"
  label="First Name"
  placeholder="Enter your first name"
/>
```

---

## 3. Layout Components

### 3.1. `PageHeader`
**Mục đích:** Header section cho các trang với Title và Paragraph

**Mẫu lặp lại:**
- `Dashboard.tsx` - lines 22-25
- `Resources.tsx` - lines 18-20
- `Support.tsx` - lines 18-20
- `Profile.tsx` - line 122

**Có thể đóng gói:**
```tsx
<PageHeader 
  title="Roadmaps"
  subtitle="Khám phá các lộ trình học tập của bạn"
  centered
/>
```

---

### 3.2. `PageContainer`
**Mục đích:** Container wrapper với padding thống nhất

**Mẫu lặp lại:**
- `Dashboard.tsx` - line 21
- `Resources.tsx` - line 18
- `Support.tsx` - line 18
- `Profile.tsx` - line 120

**Có thể đóng gói:**
```tsx
<PageContainer>
  {/* Page content */}
</PageContainer>
```

---

### 3.3. `ComingSoonPage`
**Mục đích:** Placeholder page cho các tính năng chưa hoàn thiện

**Mẫu lặp lại:**
- `Resources.tsx` - lines 16-23
- `Support.tsx` - lines 16-23

**Có thể đóng gói:**
```tsx
<ComingSoonPage 
  title="Resources"
  message="Coming soon..."
/>
```

---

## 4. UI Pattern Components

### 4.1. `LoadingState`
**Mục đích:** Component hiển thị loading spinner với message

**Mẫu lặp lại:**
- `Profile.tsx` - lines 60-63

**Có thể đóng gói:**
```tsx
<LoadingState 
  message="Loading profile..."
  size="large"
/>
```

---

### 4.2. `ErrorState`
**Mục đích:** Component hiển thị error với retry button

**Mẫu lặp lại:**
- `Profile.tsx` - lines 64-75

**Có thể đóng gói:**
```tsx
<ErrorState 
  message="Error loading profile"
  description={error}
  onRetry={loadProfile}
/>
```

---

### 4.3. `EmptyState`
**Mục đích:** Component hiển thị khi không có dữ liệu

**Mẫu lặp lại:**
- `RoadmapList.tsx` - lines 241-245

**Có thể đóng gói:**
```tsx
<EmptyState 
  description="No roadmaps found"
  action={<Button>Create Roadmap</Button>}
/>
```

---

### 4.4. `SearchBar`
**Mục đích:** Search input với icon và clear button

**Mẫu lặp lại:**
- `RoadmapList.tsx` - lines 204-213

**Có thể đóng gói:**
```tsx
<SearchBar 
  placeholder="Search roadmaps..."
  onSearch={handleSearch}
  value={searchText}
  onChange={setSearchText}
/>
```

---

### 4.5. `FilterSelect`
**Mục đích:** Select dropdown cho filtering với icon

**Mẫu lặp lại:**
- `RoadmapList.tsx` - lines 188-201

**Có thể đóng gói:**
```tsx
<FilterSelect 
  placeholder="Category"
  options={categories}
  value={selectedCategory}
  onChange={handleCategoryChange}
/>
```

---

### 4.6. `FilterBar`
**Mục đích:** Container cho search và filter controls

**Mẫu lặp lại:**
- `RoadmapList.tsx` - lines 185-228

**Có thể đóng gói:**
```tsx
<FilterBar>
  <FilterSelect {...selectProps} />
  <SearchBar {...searchProps} />
  <Button icon={<FilterOutlined />}>Filter</Button>
</FilterBar>
```

---

## 5. Feedback Components

### 5.1. `SuccessMessage` / `ErrorMessage`
**Mục đích:** Wrapper cho message.success và message.error với format thống nhất

**Mẫu lặp lại:**
- Tất cả form components sử dụng `message.success()` và `message.error()`
- `ChangePassword.tsx` - lines 38-41, 69-72 (với duration)

**Có thể đóng gói:**
```tsx
// Hook hoặc utility
useMessage().showSuccess('Password changed successfully!')
useMessage().showError('Failed to change password')
```

---

### 5.2. `FormErrorHandler`
**Mục đích:** Utility/hook để xử lý error từ API response

**Mẫu lặp lại:**
- `LoginForm.tsx` - line 45 (getErrorMessage)
- `RegisterForm.tsx` - line 48 (getErrorMessage)
- `ChangePassword.tsx` - lines 51-67 (manual error handling)
- `ForgotPasswordForm.tsx` - lines 32-33 (manual error handling)

**Có thể đóng gói:**
```tsx
const { handleError } = useFormError()
// Tự động extract error message và hiển thị
```

---

## 6. Navigation Components

### 6.1. `SwitchFormLink`
**Mục đích:** Link để chuyển đổi giữa các form (Login/Register/Forgot Password)

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 151-158
- `RegisterForm.tsx` - lines 212-219
- `ForgotPasswordForm.tsx` - lines 127-136

**Có thể đóng gói:**
```tsx
<SwitchFormLink 
  text="Don't have an account?"
  linkText="Sign up now"
  onClick={onSwitchToRegister}
/>
```

---

### 6.2. `BackButton`
**Mục đích:** Button quay lại với icon

**Mẫu lặp lại:**
- `ForgotPasswordForm.tsx` - lines 60-70, 127-136

**Có thể đóng gói:**
```tsx
<BackButton 
  onClick={onSwitchToLogin}
  text="Back to sign in"
/>
```

---

## 7. Data Display Components

### 7.1. `UserAvatar`
**Mục đích:** Avatar component với fallback icon

**Mẫu lặp lại:**
- `UserLayout.tsx` - line 118
- `Profile.tsx` - line 79

**Có thể đóng gói:**
```tsx
<UserAvatar 
  src={user?.avatarUrl}
  size={120}
  icon={<UserOutlined />}
/>
```

---

### 7.2. `UserInfoCard`
**Mục đích:** Card hiển thị thông tin user với Descriptions

**Mẫu lặp lại:**
- `Profile.tsx` - lines 76-103

**Có thể đóng gói:**
```tsx
<UserInfoCard 
  user={user}
  showRoles
  showStatus
/>
```

---

### 7.3. `RoadmapCard`
**Mục đích:** Card component cho roadmap item

**Mẫu lặp lại:**
- `RoadmapList.tsx` - lines 159-180

**Có thể đóng gói:**
```tsx
<RoadmapCard 
  roadmap={roadmap}
  onClick={handleRoadmapClick}
/>
```

---

## 8. Utility Components

### 8.1. `DividerWithText`
**Mục đích:** Divider với text ở giữa

**Mẫu lặp lại:**
- `LoginForm.tsx` - line 135

**Có thể đóng gói:**
```tsx
<DividerWithText text="Or" />
```

---

### 8.2. `SocialLoginButton`
**Mục đích:** Button cho social login (Google, Facebook, etc.)

**Mẫu lặp lại:**
- `LoginForm.tsx` - lines 137-146

**Có thể đóng gói:**
```tsx
<SocialLoginButton 
  provider="google"
  icon={<GoogleOutlined />}
  onClick={handleGoogleLogin}
  loading={googleLoading}
/>
```

---

### 8.3. `FormValidationRules`
**Mục đích:** Shared validation rules object/hook

**Mẫu lặp lại:**
- Email validation pattern xuất hiện ở nhiều nơi
- Password validation pattern lặp lại
- Name validation pattern lặp lại

**Có thể đóng gói:**
```tsx
const { emailRules, passwordRules, nameRules } = useFormValidation()
```

---

## 📊 Tổng Kết

### Ưu tiên cao (High Priority)
1. ✅ **EmailInput** - Xuất hiện ở 3+ components
2. ✅ **PasswordInput** - Xuất hiện ở 4+ components
3. ✅ **ConfirmPasswordInput** - Logic phức tạp, lặp lại
4. ✅ **FormErrorHandler** - Logic xử lý error không thống nhất
5. ✅ **SubmitButton** - Xuất hiện ở tất cả forms
6. ✅ **FormCard** - Wrapper pattern lặp lại nhiều

### Ưu tiên trung bình (Medium Priority)
7. ✅ **PageHeader** - Pattern đơn giản nhưng lặp lại
8. ✅ **PageContainer** - Styling thống nhất
9. ✅ **LoadingState** / **ErrorState** - Pattern tốt cho UX
10. ✅ **SearchBar** / **FilterSelect** - Có thể mở rộng
11. ✅ **SwitchFormLink** - Navigation pattern

### Ưu tiên thấp (Low Priority)
12. ✅ **ComingSoonPage** - Đơn giản, ít sử dụng
13. ✅ **DividerWithText** - Component nhỏ
14. ✅ **SocialLoginButton** - Chỉ 1 nơi sử dụng hiện tại

---

## 🎯 Kế Hoạch Triển Khai

### Phase 1: Form Components (Ưu tiên cao nhất)
- [ ] EmailInput
- [ ] PasswordInput
- [ ] ConfirmPasswordInput
- [ ] SubmitButton
- [ ] FormCard
- [ ] FormErrorHandler hook

### Phase 2: Layout & UI Patterns
- [ ] PageHeader
- [ ] PageContainer
- [ ] LoadingState
- [ ] ErrorState
- [ ] EmptyState

### Phase 3: Advanced Components
- [ ] SearchBar
- [ ] FilterSelect
- [ ] FilterBar
- [ ] RoadmapCard
- [ ] UserInfoCard

### Phase 4: Utility & Polish
- [ ] SwitchFormLink
- [ ] BackButton
- [ ] SocialLoginButton
- [ ] ComingSoonPage
- [ ] FormValidationRules hook

---

## 📝 Ghi Chú

- Tất cả components nên được đặt trong `src/shared/ui/`
- Mỗi component nên có file TypeScript types riêng
- Export từ `src/shared/ui/index.ts`
- Có thể tạo storybook stories cho documentation
- Nên có unit tests cho các components quan trọng

---

**Ngày tạo:** $(date)
**Phiên bản:** 1.0.0

