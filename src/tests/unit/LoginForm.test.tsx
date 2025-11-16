import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { message } from 'antd'
import LoginForm from '@/features/auth/components/LoginForm'
import * as authService from '@/features/auth/services/authService'
import type { AuthResponse } from '@/features/auth/types'

// --- 1. FIX QUAN TRỌNG: MOCK MATCHMEDIA CHO ANTD ---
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

// --- MOCKS SETUP ---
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

describe('LoginForm', () => {
  const mockOnSuccess = vi.fn()
  const mockOnError = vi.fn()
  const mockOnSwitchToRegister = vi.fn()
  const mockOnForgotPassword = vi.fn()

  const mockAuthResponse: AuthResponse = {
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
    },
  }

  // --- HELPER FUNCTIONS ---
  // Wrapper để render component với Router context
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>)
  }

  const fillValidForm = async (
    user: any,
    email = 'test@example.com',
    password = 'ValidPass123!'
  ) => {
    await user.type(screen.getByLabelText(/email/i), email)
    await user.type(screen.getByLabelText(/^password$/i), password)
  }

  const clickSubmit = async (user: any) => {
    // Tìm nút chính xác là nút Submit (tránh nhầm với nút Google)
    const buttons = screen.getAllByRole('button', { name: /sign in/i })
    const submitButton = buttons.find((btn) => btn.getAttribute('type') === 'submit') || buttons[0]
    await user.click(submitButton)
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Rendering', () => {
    it('should render all form fields', () => {
      renderWithRouter(<LoginForm />)

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
      
      const buttons = screen.getAllByRole('button', { name: /sign in/i })
      // Kiểm tra có ít nhất 1 nút sign in (nút submit)
      expect(buttons.length).toBeGreaterThan(0)
    })

    it('should render title and description', () => {
      renderWithRouter(<LoginForm />)

      expect(screen.getAllByText('Sign In')[0]).toBeInTheDocument()
      expect(screen.getByText('Please enter your login credentials')).toBeInTheDocument()
    })

    it('should render switch to register link', () => {
      renderWithRouter(<LoginForm onSwitchToRegister={mockOnSwitchToRegister} />)
      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument()
    })

    it('should render forgot password link', () => {
      renderWithRouter(<LoginForm onForgotPassword={mockOnForgotPassword} />)
      expect(screen.getByText(/forgot password/i)).toBeInTheDocument()
    })

    it('should render Google login button', () => {
      renderWithRouter(<LoginForm />)
      expect(screen.getByRole('button', { name: /sign in with google/i })).toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    it('should show error when email is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your email/i)).toBeInTheDocument()
      })
    })

    it('should show error when email format is invalid', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.type(screen.getByLabelText(/email/i), 'invalid-email')
      await user.tab()
      await waitFor(
        () => {
          expect(screen.getByText(/invalid email format/i)).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    it('should show error when email is too long', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const longEmail = 'a'.repeat(250) + '@example.com'
      const emailInput = screen.getByLabelText(/email/i)
      await user.clear(emailInput)
      await user.type(emailInput, longEmail)
      await user.click(screen.getByLabelText(/^password$/i)) // Click to another field to trigger validation
      await waitFor(
        () => {
          expect(screen.getByText(/email must not exceed 255 characters/i)).toBeInTheDocument()
        },
        { timeout: 5000 }
      )
    }, 10000)

    it('should show error when password is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your password/i)).toBeInTheDocument()
      })
    })

    it('should show error when password is too short', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const passwordInput = screen.getByLabelText(/^password$/i)
      await user.type(passwordInput, 'Short')
      await user.click(screen.getByLabelText(/email/i)) // Click to another field to trigger validation
      await waitFor(
        () => {
          expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument()
        },
        { timeout: 5000 }
      )
    }, 10000)

    it('should show error when password is too long', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      const longPassword = 'a'.repeat(101)
      await user.type(screen.getByLabelText(/^password$/i), longPassword)
      await user.tab()
      await waitFor(
        () => {
          expect(screen.getByText(/password must not exceed 100 characters/i)).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })
  })

  describe('Form Submission', () => {
    it('should submit form with valid data', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)

      renderWithRouter(<LoginForm onSuccess={mockOnSuccess} />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'ValidPass123!',
          remember: undefined,
        })
      })

      await waitFor(() => {
        expect(message.success).toHaveBeenCalledWith('Signed in successfully')
        expect(mockOnSuccess).toHaveBeenCalledWith(mockAuthResponse)
      })
    })

    it('should submit form with remember me checked', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm onSuccess={mockOnSuccess} />)

      await fillValidForm(user)
      await user.click(screen.getByRole('checkbox'))
      await clickSubmit(user)

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'ValidPass123!',
          remember: true,
        })
      })
    })

    it('should trim email before submission', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<LoginForm />)

      await user.type(screen.getByLabelText(/email/i), '  test@example.com  ')
      await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!')
      await clickSubmit(user)

      await waitFor(
        () => {
          expect(authService.login).toHaveBeenCalledWith({
            email: 'test@example.com',
            password: 'ValidPass123!',
            remember: undefined,
          })
        },
        { timeout: 5000 }
      )
    }, 15000)

    it('should handle login error', async () => {
      const user = userEvent.setup()
      const mockError = {
        data: { message: 'Invalid credentials' },
        message: 'Login failed',
      }
      vi.mocked(authService.login).mockRejectedValue(mockError)
      renderWithRouter(<LoginForm onError={mockOnError} />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Invalid credentials')
        expect(mockOnError).toHaveBeenCalledWith(mockError)
      })
    })

    it('should handle login error without data.message', async () => {
      const user = userEvent.setup()
      const mockError = { message: 'Network error' }
      vi.mocked(authService.login).mockRejectedValue(mockError)
      renderWithRouter(<LoginForm />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Network error')
      })
    })

    it('should show default error message when error has no message', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.login).mockRejectedValue({})
      renderWithRouter(<LoginForm />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Sign in failed')
      })
    })

    it(
      'should show loading state during submission',
      async () => {
        const user = userEvent.setup()
        let resolveLogin!: (value: AuthResponse) => void
        let loginPromise!: Promise<AuthResponse>

        vi.mocked(authService.login).mockImplementation(() => {
          loginPromise = new Promise((resolve) => {
            resolveLogin = resolve
          })
          return loginPromise
        })

        renderWithRouter(<LoginForm onSuccess={mockOnSuccess} />)
        await fillValidForm(user)

        // Tìm chính xác nút submit để kiểm tra class loading
        const buttons = screen.getAllByRole('button', { name: /sign in/i })
        const submitButton = buttons.find((btn) => btn.getAttribute('type') === 'submit') || buttons[0]
        expect(submitButton).toBeDefined()
        await user.click(submitButton!)

        // 1. Kiểm tra icon loading xuất hiện
        expect(await screen.findByLabelText('loading')).toBeInTheDocument()
        
        // 2. Kiểm tra class loading trên nút bấm
        expect(submitButton).toHaveClass('ant-btn-loading')

        await act(async () => {
          resolveLogin(mockAuthResponse)
          await loginPromise
        })

        await waitFor(() => {
          expect(mockOnSuccess).toHaveBeenCalledWith(mockAuthResponse)
        })

        await waitFor(
          () => {
            // Query lại để đảm bảo nút không còn class loading
            const btns = screen.getAllByRole('button', { name: /sign in/i })
            const btn = btns.find((b) => b.getAttribute('type') === 'submit') || btns[0]
            
            expect(btn).not.toHaveClass('ant-btn-loading')
            // Antd button loading không thêm thuộc tính disabled vào DOM, 
            // chỉ chặn pointer-events, nên expect(btn).not.toBeDisabled() là dư thừa nhưng đúng
          },
          { timeout: 5000, interval: 50 }
        )
      },
      20000
    )
  })

  describe('Callbacks', () => {
    it('should call onSwitchToRegister when clicking sign up link', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm onSwitchToRegister={mockOnSwitchToRegister} />)
      await user.click(screen.getByText(/sign up now/i))
      expect(mockOnSwitchToRegister).toHaveBeenCalledTimes(1)
    })

    it('should not call onSwitchToRegister if not provided', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginForm />)
      await user.click(screen.getByText(/sign up now/i))
      expect(mockOnSwitchToRegister).not.toHaveBeenCalled()
    })

    it('should call onForgotPassword when clicking forgot password link', async () => {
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

  describe('Google Login', () => {
    it('should render Google login button', () => {
      renderWithRouter(<LoginForm />)
      const googleButton = screen.getByRole('button', { name: /sign in with google/i })
      expect(googleButton).toBeInTheDocument()
    })

    it('should handle Google login button click', async () => {
      const user = userEvent.setup()
      // Mock window.google (đảm bảo undefined để trigger fallback logic hoặc chỉ test click)
      Object.defineProperty(window, 'google', {
        value: undefined,
        writable: true,
        configurable: true,
      })

      renderWithRouter(<LoginForm />)
      const googleButton = screen.getByRole('button', { name: /sign in with google/i })
      await user.click(googleButton)
      
      // Vì đây là unit test trong JSDOM, chúng ta chỉ cần đảm bảo không crash khi click
      expect(googleButton).toBeInTheDocument()
    })
  })
})