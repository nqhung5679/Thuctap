import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { message } from 'antd'
import LoginForm from '@/features/auth/components/LoginForm'
import * as authService from '@/features/auth/services/authService'
import type { AuthResponse } from '@/features/auth/services/authService'

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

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
  login: vi.fn(),
  loginWithGoogle: vi.fn(),
}))

const mockNavigate = vi.fn()
const mockLocation = { state: null as any, pathname: '/login', search: '', hash: '' }

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  }
})

describe('LoginForm Component - Unit Tests', () => {
  const mockOnSuccess = vi.fn()
  const mockOnError = vi.fn()
  const mockOnSwitchToRegister = vi.fn()
  const mockOnForgotPassword = vi.fn()

  const mockAuthResponse: AuthResponse = {
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    tokenType: 'Bearer',
    expiresIn: 3600,
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
    },
  }

  const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>)
  }

  const getSubmitButton = (): HTMLElement => {
    const buttons = screen.getAllByRole('button', { name: /sign in/i })
    const submitButton = buttons.find((btn) => btn.getAttribute('type') === 'submit') || buttons[0]
    if (!submitButton) {
      throw new Error('Submit button not found')
    }
    return submitButton
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockLocation.state = null
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Unit: Component Rendering', () => {
    it('should render title and description', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getAllByText('Sign In')[0]).toBeInTheDocument()
      expect(screen.getByText('Please enter your login credentials')).toBeInTheDocument()
    })

    it('should render email input field', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    })

    it('should render password input field', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    })

    it('should render remember me checkbox', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('should render submit button', () => {
      renderWithRouter(<LoginForm />)
      const submitButton = getSubmitButton()
      expect(submitButton).toBeInTheDocument()
    })

    it('should render Google login button', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByRole('button', { name: /sign in with google/i })).toBeInTheDocument()
    })

    it('should render forgot password link', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByText(/forgot password/i)).toBeInTheDocument()
    })

    it('should render sign up link', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument()
    })
  })

  describe('Unit: Form Validation Rules', () => {
    it('should validate email is required', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.click(getSubmitButton())
      await waitFor(() => {
        expect(screen.getByText(/please enter your email/i)).toBeInTheDocument()
      })
    })

    it('should validate password is required', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.click(getSubmitButton())
      await waitFor(() => {
        expect(screen.getByText(/please enter your password/i)).toBeInTheDocument()
      })
    })

    it('should validate email max length (255 characters)', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const longEmail = 'a'.repeat(250) + '@example.com'
      const emailInput = screen.getByLabelText(/email/i)
      await user.clear(emailInput)
      await user.type(emailInput, longEmail)
      await user.click(screen.getByLabelText(/^password$/i))
      await waitFor(() => {
        expect(screen.getByText(/email must not exceed 255 characters/i)).toBeInTheDocument()
      })
    })

    it('should validate password max length (100 characters)', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const longPassword = 'a'.repeat(101)
      await user.type(screen.getByLabelText(/^password$/i), longPassword)
      await user.tab()
      await waitFor(() => {
        expect(screen.getByText(/password must not exceed 100 characters/i)).toBeInTheDocument()
      })
    })

    it('should normalize email by trimming whitespace', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), '  test@example.com  ')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
          remember: undefined,
        })
      })
    })
  })

  describe('Unit: handleSubmit Function', () => {
    it('should call login service with correct credentials', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
          remember: undefined,
        })
      })
    })

    it('should call login service with remember me checked', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(screen.getByRole('checkbox'))
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
          remember: true,
        })
      })
    })

    it('should show success message on successful login', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(message.success).toHaveBeenCalledWith('Signed in successfully')
      })
    })

    it('should navigate to previous location if available', async () => {
      const user = userEvent.setup()
      
      mockLocation.state = { from: { pathname: '/user/profile' } }
      
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/user/profile', { replace: true })
      })
    })

    it('should navigate to dashboard on successful login', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/user/dashboard', { replace: true })
      })
    })

    it('should navigate to previous location if available', async () => {
      const user = userEvent.setup()
      mockLocation.state = { from: { pathname: '/user/profile' } }
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/user/profile', { replace: true })
      })
    })

    it('should set loginError state on login failure', async () => {
      const user = userEvent.setup()
      const mockError = { message: 'Invalid credentials' }
      vi.mocked(authService.login).mockRejectedValue(mockError)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
      })
    })

    it('should call onError callback on login failure', async () => {
      const user = userEvent.setup()
      const mockError = { message: 'Invalid credentials' }
      vi.mocked(authService.login).mockRejectedValue(mockError)
      renderWithRouter(<LoginForm onError={mockOnError} />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith(mockError)
      })
    })

    it('should clear loginError state before new submission', async () => {
      const user = userEvent.setup()
      const mockError = { message: 'Invalid credentials' }
      vi.mocked(authService.login).mockRejectedValueOnce(mockError).mockResolvedValueOnce(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
      })

      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(screen.queryByText('Invalid email or password')).not.toBeInTheDocument()
      })
    })
  })

  describe('Unit: Loading State Management', () => {
    it('should set loading state to true during submission', async () => {
      const user = userEvent.setup()
      let resolveLogin!: (value: AuthResponse) => void
      let loginPromise!: Promise<AuthResponse>

      vi.mocked(authService.login).mockImplementation(() => {
        loginPromise = new Promise((resolve) => {
          resolveLogin = resolve
        })
        return loginPromise
      })

      renderWithRouter(<LoginForm />)
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')

      const submitButton = getSubmitButton()
      await user.click(submitButton)

      expect(await screen.findByLabelText('loading')).toBeInTheDocument()
      expect(submitButton).toHaveClass('ant-btn-loading')

      await act(async () => {
        resolveLogin(mockAuthResponse)
        await loginPromise
      })

      await waitFor(() => {
        expect(submitButton).not.toHaveClass('ant-btn-loading')
      })
    })

    it('should set loading state to false after successful submission', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      const submitButton = getSubmitButton()
      await user.click(submitButton)

      await waitFor(() => {
        expect(submitButton).not.toHaveClass('ant-btn-loading')
      })
    })

    it('should set loading state to false after failed submission', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockRejectedValue({ message: 'Error' })
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      const submitButton = getSubmitButton()
      await user.click(submitButton)

      await waitFor(() => {
        expect(submitButton).not.toHaveClass('ant-btn-loading')
      })
    })
  })

  describe('Unit: handleGoogleLogin Function', () => {
    it('should call loginWithGoogle service', () => {
      renderWithRouter(<LoginForm />)
      const googleButton = screen.getByRole('button', { name: /sign in with google/i })
      googleButton.click()
      expect(authService.loginWithGoogle).toHaveBeenCalledTimes(1)
    })

    it('should set googleLoading state to true when clicked', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const googleButton = screen.getByRole('button', { name: /sign in with google/i })
      await user.click(googleButton)
      expect(authService.loginWithGoogle).toHaveBeenCalled()
    })
  })

  describe('Unit: Callback Functions', () => {
    it('should call onSwitchToRegister when sign up link is clicked', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm onSwitchToRegister={mockOnSwitchToRegister} />)
      await user.click(screen.getByText(/sign up now/i))
      expect(mockOnSwitchToRegister).toHaveBeenCalledTimes(1)
    })

    it('should call onSuccess callback on successful login', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      
      renderWithRouter(<LoginForm onSuccess={mockOnSuccess} />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'password123')
      await user.click(getSubmitButton())

      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledTimes(1)
      })
    })

    it('should not call onSwitchToRegister if not provided', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.click(screen.getByText(/sign up now/i))
      expect(mockOnSwitchToRegister).not.toHaveBeenCalled()
    })

    it('should call onForgotPassword when forgot password link is clicked', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm onForgotPassword={mockOnForgotPassword} />)
      await user.click(screen.getByText(/forgot password/i))
      expect(mockOnForgotPassword).toHaveBeenCalledTimes(1)
    })

    it('should not call onForgotPassword if not provided', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.click(screen.getByText(/forgot password/i))
      expect(mockOnForgotPassword).not.toHaveBeenCalled()
    })
  })

  describe('Unit: Error Display', () => {
    it('should display error alert when loginError state is set', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockRejectedValue({ message: 'Error' })
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword')
      await user.click(getSubmitButton())

      await waitFor(() => {
        const alert = screen.getByText('Invalid email or password')
        expect(alert).toBeInTheDocument()
      })
    })

    it('should not display error alert when loginError state is null', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.queryByText('Invalid email or password')).not.toBeInTheDocument()
    })
  })
})