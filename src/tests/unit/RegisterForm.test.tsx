import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { message } from 'antd'
import RegisterForm from '@/features/auth/components/RegisterForm'
import * as authService from '@/features/auth/services/authService'
import type { AuthResponse } from '@/features/auth/types'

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

describe('RegisterForm', () => {
  const mockOnSuccess = vi.fn()
  const mockOnError = vi.fn()
  const mockOnSwitchToLogin = vi.fn()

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

  // Wrapper để render component với Router context
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>)
  }

  const fillValidForm = async (user: any, email = 'john.doe@example.com') => {
    await user.type(screen.getByLabelText(/first name/i), 'John')
    await user.type(screen.getByLabelText(/last name/i), 'Doe')
    await user.type(screen.getByLabelText(/email/i), email)
    await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!')
    await user.type(screen.getByLabelText(/confirm password/i), 'ValidPass123!')
    await user.click(screen.getByRole('checkbox'))
  }

  const clickSubmit = async (user: any) => {
    await user.click(screen.getByRole('button', { name: /sign up/i }))
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Rendering', () => {
    it('should render all form fields', () => {
      renderWithRouter(<RegisterForm />)
      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument()
    })

    it('should render title and description', () => {
      renderWithRouter(<RegisterForm />)
      expect(screen.getAllByText('Sign Up')[0]).toBeInTheDocument()
      expect(screen.getByText('Create a new account to get started')).toBeInTheDocument()
    })

    it('should render switch to login link', () => {
      renderWithRouter(<RegisterForm onSwitchToLogin={mockOnSwitchToLogin} />)
      expect(screen.getByText(/already have an account/i)).toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    it('should show error when firstName is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your first name/i)).toBeInTheDocument()
      })
    })

    it('should show error when firstName is too short', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/first name/i), 'A')
      await user.tab()
      await waitFor(() => {
        expect(screen.getByText(/first name must be at least 2 characters/i)).toBeInTheDocument()
      })
    })

    it('should show error when firstName contains invalid characters', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/first name/i), 'John123')
      await user.tab()
      await waitFor(() => {
        expect(
          screen.getByText(/first name can only contain letters, spaces, hyphens, and apostrophes/i)
        ).toBeInTheDocument()
      })
    })

    it('should show error when lastName is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your last name/i)).toBeInTheDocument()
      })
    })

    it('should show error when email is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your email/i)).toBeInTheDocument()
      })
    })

    it('should show error when email format is invalid', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/email/i), 'invalid-email')
      await user.tab()
      await waitFor(() => {
        expect(screen.getByText(/invalid email format/i)).toBeInTheDocument()
      })
    })

    it('should show error when password is empty', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/please enter your password/i)).toBeInTheDocument()
      })
    })

    it('should show error when password is too short', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/^password$/i), 'Short1!')
      await user.tab()
      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      })
    })

    it('should show error when password does not meet complexity requirements', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/^password$/i), 'simplepassword')
      await user.tab()
      await waitFor(() => {
        expect(
          screen.getByText(
            /password must contain uppercase, lowercase, number and special character/i
          )
        ).toBeInTheDocument()
      })
    })

    it('should show error when confirmPassword does not match', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!')
      await user.type(screen.getByLabelText(/confirm password/i), 'DifferentPass123!')
      await user.tab()
      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })
    })

    it('should show error when agreement is not checked', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await clickSubmit(user)
      await waitFor(() => {
        expect(screen.getByText(/you must agree to the terms/i)).toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    it('should submit form with valid data', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockResolvedValue(mockAuthResponse)

      renderWithRouter(<RegisterForm onSuccess={mockOnSuccess} />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(authService.register).toHaveBeenCalledWith({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          password: 'ValidPass123!',
        })
      })

      await waitFor(() => {
        expect(message.success).toHaveBeenCalledWith('Account created successfully')
        expect(mockOnSuccess).toHaveBeenCalledWith(mockAuthResponse)
      })
    })

    it('should trim string fields before submission', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockResolvedValue(mockAuthResponse)
      renderWithRouter(<RegisterForm />)

      // Manual input to test whitespace trimming
      await user.type(screen.getByLabelText(/first name/i), '  John  ')
      await user.type(screen.getByLabelText(/last name/i), '  Doe  ')
      await user.type(screen.getByLabelText(/email/i), 'john.doe@example.com')
      await user.type(screen.getByLabelText(/^password$/i), 'ValidPass123!')
      await user.type(screen.getByLabelText(/confirm password/i), 'ValidPass123!')
      await user.click(screen.getByRole('checkbox'))

      await clickSubmit(user)

      await waitFor(
        () => {
          expect(authService.register).toHaveBeenCalledWith({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            password: 'ValidPass123!',
          })
        },
        { timeout: 5000 }
      )
    }, 20000)

    it('should handle registration error', async () => {
      const user = userEvent.setup()
      const mockError = {
        data: { message: 'Email already exists' },
        message: 'Registration failed',
      }
      vi.mocked(authService.register).mockRejectedValue(mockError)
      renderWithRouter(<RegisterForm onError={mockOnError} />)

      await fillValidForm(user, 'existing@example.com')
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Email already exists')
        expect(mockOnError).toHaveBeenCalledWith(mockError)
      })
    })

    it('should handle registration error without data.message', async () => {
      const user = userEvent.setup()
      const mockError = { message: 'Network error' }
      vi.mocked(authService.register).mockRejectedValue(mockError)
      renderWithRouter(<RegisterForm />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Network error')
      })
    })

    it('should show default error message when error has no message', async () => {
      const user = userEvent.setup()
      vi.mocked(authService.register).mockRejectedValue({})
      renderWithRouter(<RegisterForm />)

      await fillValidForm(user)
      await clickSubmit(user)

      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Sign up failed')
      })
    })

    it(
      'should show loading state during submission',
      async () => {
        const user = userEvent.setup()
        let resolveRegister!: (value: AuthResponse) => void
        let registerPromise!: Promise<AuthResponse>

        // Use mockImplementation to control promise resolution timing
        vi.mocked(authService.register).mockImplementation(() => {
          registerPromise = new Promise((resolve) => {
            resolveRegister = resolve
          })
          return registerPromise
        })

        renderWithRouter(<RegisterForm onSuccess={mockOnSuccess} />)

        await fillValidForm(user)
        
        const submitButton = screen.getByRole('button', { name: /sign up/i })
        await user.click(submitButton)

        expect(await screen.findByLabelText('loading')).toBeInTheDocument()

        // Await promise resolution within act to flush React state updates (setLoading)
        await act(async () => {
          resolveRegister(mockAuthResponse)
          await registerPromise
        })

        await waitFor(() => {
          expect(mockOnSuccess).toHaveBeenCalledWith(mockAuthResponse)
        })

        await waitFor(
          () => {
            const button = screen.getByRole('button', { name: /sign up/i })
            expect(button).not.toHaveClass('ant-btn-loading')
            expect(button).not.toBeDisabled()
          },
          { timeout: 5000, interval: 50 }
        )
      },
      20000
    )
  })

  describe('Callbacks', () => {
    it('should call onSwitchToLogin when clicking sign in link', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm onSwitchToLogin={mockOnSwitchToLogin} />)
      await user.click(screen.getByText(/sign in now/i))
      expect(mockOnSwitchToLogin).toHaveBeenCalledTimes(1)
    })

    it('should not call onSwitchToLogin if not provided', async () => {
      const user = userEvent.setup()
      renderWithRouter(<RegisterForm />)
      await user.click(screen.getByText(/sign in now/i))
      expect(mockOnSwitchToLogin).not.toHaveBeenCalled()
    })
  })
})