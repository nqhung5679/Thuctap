# Shared UI Components

Thư mục này chứa các UI components dùng chung trong toàn bộ ứng dụng.

## 📁 Cấu Trúc Thư Mục

```
src/shared/ui/
├── forms/          # Form components (EmailInput, PasswordInput, etc.)
├── navigation/     # Navigation components (BackButton, etc.)
└── index.ts        # Export tất cả components
```

## 📦 Components Đã Triển Khai

### Form Components (`forms/`)

#### 1. EmailInput
Input field cho email với validation rules và icon.

```tsx
import { EmailInput } from '@/shared/ui'

<EmailInput 
  name="email"
  label="Email"
  placeholder="Enter your email"
  icon="mail" // hoặc "user"
  required
/>
```

**Props:**
- `name?: string` - Tên field (default: "email")
- `label?: string` - Label (default: "Email")
- `placeholder?: string` - Placeholder text
- `required?: boolean` - Required field (default: true)
- `icon?: 'user' | 'mail'` - Icon type (default: "mail")
- `normalize?: (value: string) => string` - Normalize function

---

#### 2. PasswordInput
Password input với validation rules và icon.

```tsx
import { PasswordInput } from '@/shared/ui'

<PasswordInput 
  name="password"
  label="Password"
  minLength={8}
  showPatternValidation={true}
  hasFeedback={true}
/>
```

**Props:**
- `name?: string` - Tên field (default: "password")
- `label?: string` - Label (default: "Password")
- `minLength?: number` - Min length (default: 6)
- `maxLength?: number` - Max length (default: 100)
- `showPatternValidation?: boolean` - Enable pattern validation (default: false)
- `hasFeedback?: boolean` - Show feedback (default: false)

---

#### 3. ConfirmPasswordInput
Confirm password input với validation so khớp password.

```tsx
import { ConfirmPasswordInput } from '@/shared/ui'

<ConfirmPasswordInput 
  name="confirmPassword"
  passwordFieldName="password"
  label="Confirm Password"
  minLength={8}
  showPatternValidation={true}
/>
```

**Props:**
- `name?: string` - Tên field (default: "confirmPassword")
- `passwordFieldName?: string` - Tên field password để so khớp (default: "password")
- `label?: string` - Label
- `minLength?: number` - Min length
- `showPatternValidation?: boolean` - Enable pattern validation

---

#### 4. NameInput
Input cho first name và last name với validation.

```tsx
import { NameInput } from '@/shared/ui'

<NameInput 
  name="firstName"
  label="First Name"
  placeholder="Enter your first name"
/>
```

**Props:**
- `name: string` - Tên field (required)
- `label: string` - Label (required)
- `placeholder?: string` - Placeholder text
- `required?: boolean` - Required field (default: true)

---

#### 5. SubmitButton
Button submit với loading state và styling thống nhất.

```tsx
import { SubmitButton } from '@/shared/ui'

<SubmitButton 
  loading={loading}
  block
>
  Sign In
</SubmitButton>
```

**Props:**
- `loading?: boolean` - Loading state
- `block?: boolean` - Block button (default: true)
- `children: React.ReactNode` - Button text

---

#### 6. FormCard
Wrapper Card chung cho các form authentication.

```tsx
import { FormCard } from '@/shared/ui'

<FormCard 
  title="Sign In"
  subtitle="Please enter your login credentials"
  footer={<SwitchFormLink />}
>
  {/* Form content */}
</FormCard>
```

**Props:**
- `title?: string` - Title
- `subtitle?: React.ReactNode` - Subtitle (có thể là string hoặc JSX)
- `footer?: React.ReactNode` - Footer content
- `children: React.ReactNode` - Form content

---

### Navigation Components (`navigation/`)

#### 1. BackButton
Button quay lại với icon.

```tsx
import { BackButton } from '@/shared/ui'

<BackButton 
  text="Back to sign in"
  onClick={handleBack}
/>
```

**Props:**
- `text?: string` - Button text (default: "Back")
- `onClick: () => void` - Click handler (required)

---

## 🎣 Hooks

### useFormError
Hook để xử lý error và success messages thống nhất.

```tsx
import { useFormError } from '@/shared/hooks'

const { handleError, showSuccess, showError } = useFormError()

try {
  await submitForm()
  showSuccess('Success message')
} catch (error) {
  handleError(error, 'Default error message')
}
```

**Returns:**
- `handleError(error: unknown, defaultMessage: string)` - Xử lý error và hiển thị message
- `showSuccess(content: string, duration?: number)` - Hiển thị success message
- `showError(content: string, duration?: number)` - Hiển thị error message

---

## 📝 Usage Examples

### Login Form
```tsx
import { EmailInput, PasswordInput, SubmitButton, FormCard } from '@/shared/ui'
import { useFormError } from '@/shared/hooks'

function LoginForm() {
  const { handleError, showSuccess } = useFormError()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      await login(values)
      showSuccess('Signed in successfully')
    } catch (error) {
      handleError(error, 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormCard title="Sign In" subtitle="Please enter your login credentials">
      <Form onFinish={handleSubmit}>
        <EmailInput name="email" icon="user" />
        <PasswordInput name="password" minLength={6} />
        <Form.Item>
          <SubmitButton loading={loading}>Sign In</SubmitButton>
        </Form.Item>
      </Form>
    </FormCard>
  )
}
```

---

## ✅ Components Đã Refactor

Các components sau đã được refactor để sử dụng shared components:

1. ✅ `LoginForm` - Sử dụng EmailInput, PasswordInput, SubmitButton, FormCard, useFormError
2. ✅ `RegisterForm` - Sử dụng NameInput, EmailInput, PasswordInput, ConfirmPasswordInput, SubmitButton, FormCard, useFormError
3. ✅ `ForgotPasswordForm` - Sử dụng EmailInput, SubmitButton, FormCard, BackButton, useFormError
4. ✅ `ChangePassword` - Sử dụng PasswordInput, ConfirmPasswordInput, SubmitButton, useFormError

---

## 🚀 Lợi Ích

1. **Giảm Code Duplication**: Giảm ~300+ dòng code trùng lặp
2. **Thống Nhất UI/UX**: Tất cả forms có cùng look & feel
3. **Dễ Maintain**: Chỉ cần update một nơi, tất cả forms sẽ được update
4. **Type Safety**: TypeScript types đầy đủ cho tất cả props
5. **Consistent Validation**: Validation rules được centralize

---

## 📚 Tài Liệu Tham Khảo

- Xem file `DANH_SACH_COMPONENT_DUNG_CHUNG.md` ở root để biết danh sách đầy đủ các components có thể tạo
- Xem file `SHARED_COMPONENTS_LIST.md` (English version)

---

**Ngày tạo:** 2024
**Phiên bản:** 1.0.0


