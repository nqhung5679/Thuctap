import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { message } from 'antd'
import RegisterForm from '@/features/auth/components/RegisterForm'
import * as authService from '@/features/auth/services/authService'
import type { AuthResponse } from '@/features/auth/services/authService'

vi.mock('antd', async () => {
  const actual = await vi.importActual('antd')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
    },
  }
})

vi.mock('@/features/auth/services/authService', () => ({
  register: vi.fn(),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('RegisterForm Component - Unit Tests', () => {
  const mockOnSuccess = vi.fn()
  const mockOnError = vi.fn()
  const mockOnSwitchToLogin = vi.fn()

  const mockAuthResponse: AuthResponse = {
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    user: {
      id: 'user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
    },
  }

  const renderWithRouter = (component: React.ReactElement) => render(<MemoryRouter>{component}</MemoryRouter>)

  const getSubmitButton = (): HTMLElement => screen.getByRole('button', { name: /sign up/i })

  const fillValidForm = async (user: UserEvent, overrides?: Partial<Record<string, string>>) => {
    const values = {
      firstName: overrides?.firstName ?? 'John',
      lastName: overrides?.lastName ?? 'Doe',
      email: overrides?.email ?? 'john.doe@example.com',
      password: overrides?.password ?? 'ValidPass123!',
      confirmPassword: overrides?.confirmPassword ?? 'ValidPass123!',
    }

    await user.type(screen.getByLabelText(/first name/i), values.firstName)
    await user.type(screen.getByLabelText(/last name/i), values.lastName)
    await user.type(screen.getByLabelText(/email/i), values.email)
    await user.type(screen.getByLabelText(/^password$/i), values.password)
    await user.type(screen.getByLabelText(/confirm password/i), values.confirmPassword)
    await user.click(screen.getByRole('checkbox'))
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Unit: Component Rendering', () => {
    it('renders all required form controls', () => {
      renderWithRouter(<RegisterForm />)
      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
      expect(getSubmitButton()).toBeInTheDocument()
    })

    it('renders heading and supporting text', () => {
      renderWithRouter(<RegisterForm />)
      expect(screen.getAllByText('Sign Up')[0]).toBeInTheDocument()
      expect(screen.getByText('Create a new account to get started')).toBeInTheDocument()
    })

    it('renders switch-to-login footer text', () => {
      renderWithRouter(<RegisterForm />)
      expect(screen.getByText(/already have an account/i)).toBeInTheDocument()
    })
  })

  describe('Unit: Validation Rules', () => {
    it('validates first name requirements', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await getSubmitButton().click()
      await waitFor(() => expect(screen.getByText(/please enter your first name/i)).toBeInTheDocument())

      const firstNameInput = screen.getByLabelText(/first name/i)
      await user.type(firstNameInput, 'A')
      await user.tab()
      await waitFor(() =>
        expect(screen.getByText(/first name must be at least 2 characters/i)).toBeInTheDocument()
      )

      await user.clear(firstNameInput)
      await user.type(firstNameInput, 'John123')
      await user.tab()
      await waitFor(() =>
        expect(
          screen.getByText(/first name can only contain letters, spaces, hyphens, and apostrophes/i)
        ).toBeInTheDocument()
      )
    })

    it('validates last name requirements', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await getSubmitButton().click()
      await waitFor(() => expect(screen.getByText(/please enter your last name/i)).toBeInTheDocument())

      const lastNameInput = screen.getByLabelText(/last name/i)
      await user.type(lastNameInput, 'B')
      await user.tab()
      await waitFor(() =>
        expect(screen.getByText(/last name must be at least 2 characters/i)).toBeInTheDocument()
      )

      await user.clear(lastNameInput)
      await user.type(lastNameInput, 'Doe123')
      await user.tab()
      await waitFor(() =>
        expect(
          screen.getByText(/last name can only contain letters, spaces, hyphens, and apostrophes/i)
        ).toBeInTheDocument()
      )
    })

    it('validates email rules (required, format, max length)', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)

      await getSubmitButton().click()
      await waitFor(() => expect(screen.getByText(/please enter your email/i)).toBeInTheDocument())

      const emailInput = screen.getByLabelText(/email/i)
      await user.type(emailInput, 'invalid-email')
      await user.tab()
      await waitFor(() => expect(screen.getByText(/invalid email format/i)).toBeInTheDocument())

      const longEmail = `${'a'.repeat(250)}@example.com`
      await user.clear(emailInput)
      await user.paste(longEmail)
      await user.tab()
      
      await waitFor(() =>
        expect(screen.getByText(/email must not exceed 255 characters/i)).toBeInTheDocument()
      )
    })

    it('validates password rules (required, length, complexity)', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)

      await getSubmitButton().click()
      await waitFor(() => expect(screen.getByText(/please enter your password/i)).toBeInTheDocument())

      const passwordInput = screen.getByLabelText(/^password$/i)
      await user.type(passwordInput, 'Short1!')
      await user.tab()
      await waitFor(() =>
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      )

      await user.clear(passwordInput)
      await user.type(passwordInput, 'simplepassword')
      await user.tab()
      
      await waitFor(() =>
        expect(
          screen.getByText(/password must contain uppercase, lowercase/i)
        ).toBeInTheDocument()
      )
    })

    it('validates confirm password and forced dependencies', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)

      await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!')
      await user.type(screen.getByLabelText(/confirm password/i), 'OtherPass123!')
      await user.tab()
      await waitFor(() => expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument())
    })

    it('requires agreement checkbox to be checked', async () => {
      renderWithRouter(<RegisterForm />)
      await getSubmitButton().click()
      await waitFor(() => expect(screen.getByText(/you must agree to the terms/i)).toBeInTheDocument())
    })
  })

  describe('Unit: handleSubmit Function', () => {
    it('calls register API with trimmed payload', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<RegisterForm />)

      await fillValidForm(user, { firstName: '  John  ', lastName: '  Doe  ' })
      await getSubmitButton().click()

      await waitFor(() =>
        expect(authService.register).toHaveBeenCalledWith({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          password: 'ValidPass123!',
        })
      )
    })

    it('shows success message, invokes callbacks and navigates on success', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<RegisterForm onSuccess={mockOnSuccess} />)

      await fillValidForm(user)
      await getSubmitButton().click()

      await waitFor(() => {
        expect(message.success).toHaveBeenCalledWith('Account created successfully')
        expect(mockOnSuccess).toHaveBeenCalledWith(mockAuthResponse)
        expect(mockNavigate).toHaveBeenCalledWith('/user/dashboard', { replace: true })
      })
    })

    it('handles API errors with custom message', async () => {
      const user = userEvent.setup()
      const apiError = { data: { message: 'Email already exists' }, message: 'Registration failed' }
      vi.mocked(authService.register).mockRejectedValue(apiError)
      renderWithRouter(<RegisterForm onError={mockOnError} />)

      await fillValidForm(user, { email: 'exists@example.com' })
      await getSubmitButton().click()

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Email already exists')
        expect(mockOnError).toHaveBeenCalledWith(apiError)
      })
    })

    it('falls back to error.message when data.message is missing', async () => {
      const user = userEvent.setup()
      const apiError = { message: 'Network issue' }
      vi.mocked(authService.register).mockRejectedValue(apiError)
      renderWithRouter(<RegisterForm />)

      await fillValidForm(user)
      await getSubmitButton().click()

      await waitFor(() => expect(message.error).toHaveBeenCalledWith('Network issue'))
    })

    it('shows default error message when error has no message', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockRejectedValue({})
      renderWithRouter(<RegisterForm />)

      await fillValidForm(user)
      await getSubmitButton().click()

      await waitFor(() => expect(message.error).toHaveBeenCalledWith('Sign up failed'))
    })
  })

  describe('Unit: Loading State Management', () => {
    it('sets loading state during async submission and resets after resolve', async () => {
      const user = userEvent.setup()
      let resolveRegister!: (value: AuthResponse) => void
      const registerPromise = new Promise<AuthResponse>((resolve) => {
        resolveRegister = resolve
      })
      vi.mocked(authService.register).mockReturnValue(registerPromise)

      renderWithRouter(<RegisterForm />)
      await fillValidForm(user)

      const submitButton = getSubmitButton()
      await user.click(submitButton)

      expect(await screen.findByLabelText('loading')).toBeInTheDocument()
      expect(submitButton).toHaveClass('ant-btn-loading')

      await act(async () => {
        resolveRegister(mockAuthResponse)
        await registerPromise
      })

      await waitFor(() => expect(submitButton).not.toHaveClass('ant-btn-loading'))
    })
  })

  describe('Unit: Callback Functions', () => {
    it('calls onSwitchToLogin when clicking link', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm onSwitchToLogin={mockOnSwitchToLogin} />)
      await user.click(screen.getByText(/sign in now/i))
      expect(mockOnSwitchToLogin).toHaveBeenCalledTimes(1)
    })

    it('does nothing when onSwitchToLogin is not provided', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.click(screen.getByText(/sign in now/i))
      expect(mockOnSwitchToLogin).not.toHaveBeenCalled()
    })
  })
})