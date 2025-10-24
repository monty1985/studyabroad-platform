import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  name: string
  phone?: string
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  token_type: string
  user: {
    id: string
    email: string
    name: string
    is_active: boolean
    is_verified: boolean
  }
}

export interface User {
  id: string
  email: string
  name: string
  is_active: boolean
  is_verified: boolean
}

class AuthService {
  private accessToken: string | null = null
  private refreshToken: string | null = null

  constructor() {
    // Load tokens from localStorage on initialization
    this.accessToken = localStorage.getItem('access_token')
    this.refreshToken = localStorage.getItem('refresh_token')
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await axios.post<AuthResponse>(
        `${API_BASE_URL}/auth/login`,
        credentials
      )

      const { access_token, refresh_token } = response.data

      // Store tokens
      this.accessToken = access_token
      this.refreshToken = refresh_token
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token)

      return response.data
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Login failed. Please check your credentials.')
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      // First register the user
      await axios.post(`${API_BASE_URL}/auth/register`, data)

      // Then automatically log them in
      return await this.login({
        email: data.email,
        password: data.password
      })
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail)
      }
      throw new Error('Registration failed. Please try again.')
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await axios.get<User>(
        `${API_BASE_URL}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`
          }
        }
      )
      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.logout()
        throw new Error('Session expired. Please log in again.')
      }
      throw new Error('Failed to fetch user data.')
    }
  }

  logout(): void {
    this.accessToken = null
    this.refreshToken = null
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  isAuthenticated(): boolean {
    return this.accessToken !== null
  }

  getAccessToken(): string | null {
    return this.accessToken
  }
}

export const authService = new AuthService()
