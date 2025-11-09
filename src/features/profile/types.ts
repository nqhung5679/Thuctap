/**
 * Profile Types
 * Type definitions for profile feature
 */

export interface ChangePasswordData {
  oldPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface UpdateProfileData {
  firstName: string
  lastName: string
  email: string
}

