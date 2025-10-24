import axios from 'axios'
import type { UserProfile, ProfileUpdate, ProfileCompletion } from '../types/profile'
import { authService } from './authService'

const API_BASE_URL = 'http://localhost:8000/api'

/**
 * Profile Service
 * Handles all profile-related API calls
 */
class ProfileService {
  /**
   * Get the current user's profile
   * Auto-creates an empty profile if it doesn't exist
   */
  async getProfile(): Promise<UserProfile> {
    try {
      const token = authService.getAccessToken()
      if (!token) {
        throw new Error('Not authenticated. Please log in first.')
      }

      const response = await axios.get<UserProfile>(
        `${API_BASE_URL}/profile/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Failed to fetch profile. Please try again.')
    }
  }

  /**
   * Update the current user's profile
   * Supports partial updates - only provided fields will be updated
   *
   * @param profileData - Partial profile data to update
   */
  async updateProfile(profileData: ProfileUpdate): Promise<UserProfile> {
    try {
      const token = authService.getAccessToken()
      if (!token) {
        throw new Error('Not authenticated. Please log in first.')
      }

      const response = await axios.put<UserProfile>(
        `${API_BASE_URL}/profile/`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.status === 422) {
        // Validation error
        const detail = error.response?.data?.detail
        if (Array.isArray(detail)) {
          const errors = detail.map((err: any) =>
            `${err.loc?.join(' → ')}: ${err.msg}`
          ).join(', ')
          throw new Error(`Validation error: ${errors}`)
        }
        throw new Error(error.response.data.detail || 'Validation error')
      }
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Failed to update profile. Please try again.')
    }
  }

  /**
   * Get detailed profile completion status
   * Returns completion percentage and lists of missing fields
   */
  async getProfileCompletion(): Promise<ProfileCompletion> {
    try {
      const token = authService.getAccessToken()
      if (!token) {
        throw new Error('Not authenticated. Please log in first.')
      }

      const response = await axios.get<ProfileCompletion>(
        `${API_BASE_URL}/profile/completion`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Failed to fetch profile completion. Please try again.')
    }
  }

  /**
   * Delete the current user's profile
   * Note: This does not delete the user account, only the profile data
   */
  async deleteProfile(): Promise<void> {
    try {
      const token = authService.getAccessToken()
      if (!token) {
        throw new Error('Not authenticated. Please log in first.')
      }

      await axios.delete(
        `${API_BASE_URL}/profile/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Failed to delete profile. Please try again.')
    }
  }

  /**
   * Helper: Update a specific section of the profile
   * Useful for multi-step forms
   *
   * @param section - The section name (e.g., 'basic_info', 'education')
   * @param data - The section data to update
   */
  async updateProfileSection(section: string, data: Partial<ProfileUpdate>): Promise<UserProfile> {
    return this.updateProfile(data)
  }

  /**
   * Helper: Check if a profile field is filled
   */
  isFieldFilled(value: any): boolean {
    if (value === null || value === undefined) {
      return false
    }
    if (Array.isArray(value) && value.length === 0) {
      return false
    }
    if (typeof value === 'string' && value.trim() === '') {
      return false
    }
    return true
  }

  /**
   * Helper: Calculate local completion percentage
   * (Can be used for client-side validation before sending to server)
   */
  calculateLocalCompletion(profile: UserProfile): number {
    // This is a simplified version - the server has the authoritative calculation
    const requiredFields = [
      'date_of_birth',
      'current_city',
      'current_country',
      'ug_degree',
      'ug_specialization',
      'ug_university',
      'ug_year_of_completion',
      'ug_gpa',
      'target_countries',
      'target_degree_level'
    ]

    const hasEnglishTest =
      this.isFieldFilled(profile.ielts_overall) ||
      this.isFieldFilled(profile.toefl_total) ||
      this.isFieldFilled(profile.pte_overall)

    const filledRequired = requiredFields.filter(field =>
      this.isFieldFilled((profile as any)[field])
    ).length + (hasEnglishTest ? 1 : 0)

    const requiredTotal = requiredFields.length + 1 // +1 for English test
    const requiredPercentage = (filledRequired / requiredTotal) * 40

    // Simplified optional calculation (just count non-null fields)
    const allFields = Object.keys(profile).filter(key =>
      !['id', 'user_id', 'profile_completion_percentage', 'created_at', 'updated_at'].includes(key) &&
      !requiredFields.includes(key)
    )

    const filledOptional = allFields.filter(key =>
      this.isFieldFilled((profile as any)[key])
    ).length

    const optionalPercentage = (filledOptional / allFields.length) * 60

    return Math.round(requiredPercentage + optionalPercentage)
  }
}

export const profileService = new ProfileService()
