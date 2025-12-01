// Error key to user-friendly message mapping
const ERROR_MESSAGES: Record<string, string> = {
  'error.user.wrong_old_password': 'Old password is incorrect.',
  'error.user.not_found': 'User not found.',
  'error.user.email_taken': 'Email is already taken.',
  'error.user.email_not_found': 'User with this email not found.',
  'error.user.inactive': 'User is inactive.',
  'error.user.role_required': 'Role is required.',
  'error.user.mismatch': 'User ID mismatch.',
  
  // Auth errors
  'error.auth.login.invalid': 'Invalid email or password.',
  'error.auth.change_password.unauthorized': 'Unauthorized. You must be logged in to change the password.',
  
  // Account errors
  'error.account.not_found': 'User not found or password incorrect.',
  'error.account.access_denied_admin': 'Administrator accounts are not allowed access here.',
  'error.account.not_super_admin': 'Your account is not a Super Admin.',
  
  // Common errors
  'error.unexpected': 'An unexpected error occurred.',
  'error.refresh_token.required': 'Refresh token is required.',
  
  // Roadmap errors
  'error.roadmap.not_found': 'Roadmap not found.',
  'error.roadmap.name_taken': 'Roadmap name already exists.',
  
  // Category errors
  'error.category.not_found': 'Category not found.',
  'error.category.name_taken': 'Category name already exists.',
  
  // Tag errors
  'error.tag.not_found': 'Tag not found.',
  'error.tag.duplicate': 'A tag with this name already exists.',
  'error.tag.mismatch': 'Tag ID mismatch.',
  
  // Role errors
  'error.role.not_found': 'Role not found.',
  'error.role.name_taken': 'Role name already exists.',
}

/**
 * Convert error key to user-friendly message
 */
const translateErrorKey = (errorKey: string): string => {
  return ERROR_MESSAGES[errorKey] || errorKey
}

export const getErrorMessage = (error: unknown): string => {
    if (!error) return 'An unknown error occurred.'
  
    let rawMessage: string | undefined
  
    // Check error.response.data structure (from api.ts)
    const responseData = (error as any)?.response?.data
    if (responseData) {
      if (responseData.error?.message) {
        rawMessage = responseData.error.message
      } else if (responseData.message) {
        rawMessage = responseData.message
      }
    }
  
    // Check error.data structure (for backward compatibility)
    if (!rawMessage) {
      const errData = (error as any)?.data
      if (errData) {
        if (errData.error?.message) {
          rawMessage = errData.error.message
        } else if (errData.message) {
          rawMessage = errData.message
        }
      }
    }
  
    // Check error.message (but filter out generic HTTP status messages)
    if (!rawMessage) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : (error as any)?.message
      
      if (errorMessage && !/^HTTP \d{3}$/.test(errorMessage)) {
        rawMessage = errorMessage
      }
    }
  
    // If we have a message, check if it's an error key and translate it
    if (rawMessage) {
      // Check if it's an error key (starts with "error.")
      if (rawMessage.startsWith('error.')) {
        return translateErrorKey(rawMessage)
      }
      // Otherwise return as-is (already a friendly message)
      return rawMessage
    }
  
    return 'Failed to process request. Please try again.'
  }