import { ApiError, apiRequest } from './apiClient'

export interface AdminUser {
  id: string
  email: string
}

/**
 * Admin session. The API keeps the login token in an httpOnly cookie, so the
 * browser sends it automatically (`credentials: 'include'`) and scripts never see it.
 */
export const authApi = {
  /** Returns the logged-in admin, or null when there is no valid session. */
  async me(): Promise<AdminUser | null> {
    try {
      return await apiRequest<AdminUser>('/auth/me')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },

  login(email: string, password: string): Promise<AdminUser> {
    return apiRequest<AdminUser>('/auth/login', { method: 'POST', body: { email, password } })
  },

  logout(): Promise<void> {
    return apiRequest<void>('/auth/logout', { method: 'POST' })
  },
}
