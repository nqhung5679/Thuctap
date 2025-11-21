# Danh Sách Component Dùng Chung

## 📌 Tổng Quan

Tài liệu này liệt kê các mẫu UI và khối logic lặp lại trong codebase có thể được đóng gói thành các component dùng chung để:
- Giảm code duplication
- Thống nhất UI/UX
- Dễ dàng maintain và update
- Tăng tính tái sử dụng

---

## 🔍 Phân Tích Chi Tiết

### 1. **Form Components** (Ưu tiên cao)

#### 1.1. EmailInput
**Vị trí xuất hiện:**
- `LoginForm.tsx` (lines 77-91)
- `RegisterForm.tsx` (lines 106-120)
- `ForgotPasswordForm.tsx` (lines 99-111)

**Pattern lặp lại:**
- Input với icon `MailOutlined` hoặc `UserOutlined`
- Validation rules: required, email pattern, max length
- Normalize: trim value

**Component đề xuất:**
```tsx
<EmailInput 
  name="email"
  label="Email"
  placeholder="Enter your email"
  required
/>
```

---

#### 1.2. PasswordInput
**Vị trí xuất hiện:**
- `LoginForm.tsx` (lines 93-103)
- `RegisterForm.tsx` (lines 122-137)
- `ChangePassword.tsx` (lines 109-119, 121-137, 139-159)

**Pattern lặp lại:**
- Input.Password với icon `LockOutlined`
- Validation: required, min/max length, pattern (cho register)
- hasFeedback cho confirm password

**Component đề xuất:**
```tsx
<PasswordInput 
  name="password"
  label="Password"
  minLength={8}
  showPatternValidation={true}
/>
```

---

#### 1.3. ConfirmPasswordInput
**Vị trí xuất hiện:**
- `RegisterForm.tsx` (lines 139-176)
- `ChangePassword.tsx` (lines 139-159)

**Pattern lặp lại:**
- Logic validation phức tạp để so khớp password
- Dependencies với password field
- Custom validator function

**Component đề xuất:**
```tsx
<ConfirmPasswordInput 
  name="confirmPassword"
  passwordFieldName="password"
  label="Confirm Password"
/>
```

---

#### 1.4. FormCard
**Vị trí xuất hiện:**
- `LoginForm.tsx` - Card với className "login-form-card"
- `RegisterForm.tsx` - Card với className "register-form-card"
- `ForgotPasswordForm.tsx` - Card với inline styles
- `ChangePassword.tsx` - Card wrapper

**Pattern lặp lại:**
- Card wrapper với styling tương tự
- Space direction="vertical" size="large"
- Header section với Title và Text

**Component đề xuất:**
```tsx
<FormCard 
  title="Sign In"
  subtitle="Please enter your login credentials"
  footer={<SwitchFormLink />}
>
  {/* Form content */}
</FormCard>
```

---

#### 1.5. SubmitButton
**Vị trí xuất hiện:**
- Tất cả form components

**Pattern lặp lại:**
- Button type="primary"
- htmlType="submit"
- loading state
- block prop
- Styling tương tự

**Component đề xuất:**
```tsx
<SubmitButton 
  loading={loading}
  block
>
  Sign In
</SubmitButton>
```

---

### 2. **Layout Components**

#### 2.1. PageHeader
**Vị trí xuất hiện:**
- `Dashboard.tsx` (lines 22-25)
- `Resources.tsx` (lines 18-20)
- `Support.tsx` (lines 18-20)
- `Profile.tsx` (line 122)

**Pattern lặp lại:**
- Title level 2
- Paragraph với text mô tả
- Có thể centered

**Component đề xuất:**
```tsx
<PageHeader 
  title="Roadmaps"
  subtitle="Khám phá các lộ trình học tập của bạn"
  centered
/>
```

---

#### 2.2. PageContainer
**Vị trí xuất hiện:**
- `Dashboard.tsx` (line 21)
- `Resources.tsx` (line 18)
- `Support.tsx` (line 18)
- `Profile.tsx` (line 120)

**Pattern lặp lại:**
- Padding: 24px
- Wrapper cho page content

**Component đề xuất:**
```tsx
<PageContainer>
  {/* Page content */}
</PageContainer>
```

---

### 3. **UI Pattern Components**

#### 3.1. LoadingState
**Vị trí xuất hiện:**
- `Profile.tsx` (lines 60-63)

**Pattern lặp lại:**
- Spin component với size="large"
- Centered layout
- Padding

**Component đề xuất:**
```tsx
<LoadingState 
  message="Loading profile..."
  size="large"
/>
```

---

#### 3.2. ErrorState
**Vị trí xuất hiện:**
- `Profile.tsx` (lines 64-75)

**Pattern lặp lại:**
- Alert component với type="error"
- Retry button với icon
- Error message và description

**Component đề xuất:**
```tsx
<ErrorState 
  message="Error loading profile"
  description={error}
  onRetry={loadProfile}
/>
```

---

#### 3.3. EmptyState
**Vị trí xuất hiện:**
- `RoadmapList.tsx` (lines 241-245)

**Pattern lặp lại:**
- Empty component từ antd
- Description text
- Có thể có action button

**Component đề xuất:**
```tsx
<EmptyState 
  description="No roadmaps found"
  action={<Button>Create Roadmap</Button>}
/>
```

---

#### 3.4. SearchBar
**Vị trí xuất hiện:**
- `RoadmapList.tsx` (lines 204-213)

**Pattern lặp lại:**
- Input.Search với SearchOutlined icon
- allowClear
- size="large"
- onSearch và onChange handlers

**Component đề xuất:**
```tsx
<SearchBar 
  placeholder="Search roadmaps..."
  onSearch={handleSearch}
  value={searchText}
  onChange={setSearchText}
/>
```

---

#### 3.5. FilterSelect
**Vị trí xuất hiện:**
- `RoadmapList.tsx` (lines 188-201)

**Pattern lặp lại:**
- Select với FilterOutlined icon
- Options từ array
- size="large"

**Component đề xuất:**
```tsx
<FilterSelect 
  placeholder="Category"
  options={categories}
  value={selectedCategory}
  onChange={handleCategoryChange}
/>
```

---

### 4. **Navigation Components**

#### 4.1. SwitchFormLink
**Vị trí xuất hiện:**
- `LoginForm.tsx` (lines 148-160)
- `RegisterForm.tsx` (lines 209-221)
- `ForgotPasswordForm.tsx` (lines 127-136)

**Pattern lặp lại:**
- Text với Typography.Link
- onClick handler
- Prevent default behavior

**Component đề xuất:**
```tsx
<SwitchFormLink 
  text="Don't have an account?"
  linkText="Sign up now"
  onClick={onSwitchToRegister}
/>
```

---

#### 4.2. BackButton
**Vị trí xuất hiện:**
- `ForgotPasswordForm.tsx` (lines 60-70, 127-136)

**Pattern lặp lại:**
- Button type="link"
- ArrowLeftOutlined icon
- onClick handler

**Component đề xuất:**
```tsx
<BackButton 
  onClick={onSwitchToLogin}
  text="Back to sign in"
/>
```

---

### 5. **Data Display Components**

#### 5.1. UserAvatar
**Vị trí xuất hiện:**
- `UserLayout.tsx` (line 118)
- `Profile.tsx` (line 79)

**Pattern lặp lại:**
- Avatar với UserOutlined icon
- src từ user.avatarUrl
- Size khác nhau

**Component đề xuất:**
```tsx
<UserAvatar 
  src={user?.avatarUrl}
  size={120}
  icon={<UserOutlined />}
/>
```

---

#### 5.2. RoadmapCard
**Vị trí xuất hiện:**
- `RoadmapList.tsx` (lines 159-180)

**Pattern lặp lại:**
- Card với hoverable
- Visual section với placeholder
- Footer với title
- onClick handler

**Component đề xuất:**
```tsx
<RoadmapCard 
  roadmap={roadmap}
  onClick={handleRoadmapClick}
/>
```

---

### 6. **Utility Components & Hooks**

#### 6.1. useFormError Hook
**Vị trí xuất hiện:**
- Tất cả form components có error handling khác nhau

**Pattern lặp lại:**
- Extract error message từ API response
- Hiển thị message.error
- Logic xử lý không thống nhất

**Hook đề xuất:**
```tsx
const { handleError, showSuccess } = useFormError()

try {
  await submitForm()
  showSuccess('Success message')
} catch (error) {
  handleError(error, 'Default error message')
}
```

---

#### 6.2. FormValidationRules Hook
**Vị trí xuất hiện:**
- Validation rules lặp lại ở nhiều form

**Pattern lặp lại:**
- Email validation pattern
- Password validation pattern
- Name validation pattern
- Validation limits constants

**Hook đề xuất:**
```tsx
const { emailRules, passwordRules, nameRules } = useFormValidation()

<Form.Item name="email" rules={emailRules}>
  <Input />
</Form.Item>
```

---

#### 6.3. SocialLoginButton
**Vị trí xuất hiện:**
- `LoginForm.tsx` (lines 137-146)

**Pattern lặp lại:**
- Button với icon
- Loading state riêng
- Block layout

**Component đề xuất:**
```tsx
<SocialLoginButton 
  provider="google"
  icon={<GoogleOutlined />}
  onClick={handleGoogleLogin}
  loading={googleLoading}
/>
```

---

## 📊 Bảng Tổng Hợp

| Component | Số lần xuất hiện | Độ phức tạp | Ưu tiên |
|-----------|------------------|-------------|---------|
| EmailInput | 3+ | Thấp | ⭐⭐⭐ |
| PasswordInput | 4+ | Trung bình | ⭐⭐⭐ |
| ConfirmPasswordInput | 2 | Cao | ⭐⭐⭐ |
| FormCard | 4+ | Thấp | ⭐⭐⭐ |
| SubmitButton | 5+ | Thấp | ⭐⭐⭐ |
| FormErrorHandler | 5+ | Trung bình | ⭐⭐⭐ |
| PageHeader | 4+ | Thấp | ⭐⭐ |
| PageContainer | 4+ | Thấp | ⭐⭐ |
| LoadingState | 1 | Thấp | ⭐⭐ |
| ErrorState | 1 | Trung bình | ⭐⭐ |
| SearchBar | 1 | Thấp | ⭐ |
| FilterSelect | 1 | Thấp | ⭐ |
| SwitchFormLink | 3+ | Thấp | ⭐⭐ |
| UserAvatar | 2 | Thấp | ⭐ |
| RoadmapCard | 1 | Trung bình | ⭐ |

---

## 🎯 Kế Hoạch Triển Khai Đề Xuất

### Phase 1: Form Components (Tuần 1-2)
**Mục tiêu:** Tạo các component form cơ bản để giảm code duplication

1. ✅ EmailInput
2. ✅ PasswordInput  
3. ✅ ConfirmPasswordInput
4. ✅ SubmitButton
5. ✅ FormCard
6. ✅ useFormError hook

**Kết quả mong đợi:**
- Giảm ~200+ dòng code
- Thống nhất validation
- Dễ maintain hơn

---

### Phase 2: Layout & UI Patterns (Tuần 3)
**Mục tiêu:** Tạo layout components và UI patterns

1. ✅ PageHeader
2. ✅ PageContainer
3. ✅ LoadingState
4. ✅ ErrorState
5. ✅ EmptyState

**Kết quả mong đợi:**
- UI/UX thống nhất
- Dễ tạo trang mới

---

### Phase 3: Advanced Components (Tuần 4)
**Mục tiêu:** Tạo các component phức tạp hơn

1. ✅ SearchBar
2. ✅ FilterSelect
3. ✅ FilterBar (composite)
4. ✅ RoadmapCard
5. ✅ UserInfoCard

**Kết quả mong đợi:**
- Component tái sử dụng cao
- Dễ mở rộng

---

### Phase 4: Utility & Polish (Tuần 5)
**Mục tiêu:** Hoàn thiện và tối ưu

1. ✅ SwitchFormLink
2. ✅ BackButton
3. ✅ SocialLoginButton
4. ✅ ComingSoonPage
5. ✅ FormValidationRules hook

**Kết quả mong đợi:**
- Codebase sạch hơn
- Developer experience tốt hơn

---

## 📁 Cấu Trúc Thư Mục Đề Xuất

```
src/shared/ui/
├── forms/
│   ├── EmailInput.tsx
│   ├── PasswordInput.tsx
│   ├── ConfirmPasswordInput.tsx
│   ├── SubmitButton.tsx
│   ├── FormCard.tsx
│   └── index.ts
├── layout/
│   ├── PageHeader.tsx
│   ├── PageContainer.tsx
│   └── index.ts
├── feedback/
│   ├── LoadingState.tsx
│   ├── ErrorState.tsx
│   ├── EmptyState.tsx
│   └── index.ts
├── navigation/
│   ├── SwitchFormLink.tsx
│   ├── BackButton.tsx
│   └── index.ts
├── data-display/
│   ├── UserAvatar.tsx
│   ├── RoadmapCard.tsx
│   ├── UserInfoCard.tsx
│   └── index.ts
├── filters/
│   ├── SearchBar.tsx
│   ├── FilterSelect.tsx
│   ├── FilterBar.tsx
│   └── index.ts
├── hooks/
│   ├── useFormError.ts
│   ├── useFormValidation.ts
│   └── index.ts
└── index.ts
```

---

## ✅ Checklist Triển Khai

### Mỗi Component cần có:
- [ ] TypeScript types/interfaces
- [ ] Props interface rõ ràng
- [ ] Default props nếu cần
- [ ] JSDoc comments
- [ ] Export từ index.ts
- [ ] Unit tests (cho components quan trọng)
- [ ] Storybook story (optional nhưng recommended)

### Best Practices:
- [ ] Sử dụng forwardRef nếu cần
- [ ] Memoization nếu component nặng
- [ ] Accessibility (a11y) support
- [ ] Responsive design
- [ ] Consistent naming convention

---

## 📝 Ghi Chú

1. **Migration Strategy:** 
   - Tạo components mới song song với code cũ
   - Refactor từng feature một
   - Test kỹ trước khi xóa code cũ

2. **Breaking Changes:**
   - Cố gắng giữ backward compatibility
   - Version components nếu cần
   - Document migration guide

3. **Performance:**
   - Sử dụng React.memo cho components không thay đổi thường xuyên
   - Lazy load nếu component lớn
   - Optimize re-renders

---

**Ngày tạo:** 2024
**Người tạo:** Code Review Analysis
**Phiên bản:** 1.0.0

