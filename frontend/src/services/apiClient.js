/**
 * Axios API Client
 * Centralized HTTP client with interceptors
 */

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`)
    }

    return config
  },
  (error) => {
    console.error('[API Request Error]', error)
    return Promise.reject(error)
  }
)

// Response interceptor - Handle errors and token refresh
apiClient.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.url} - ${response.status}`)
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config

    if (import.meta.env.DEV) {
      console.error('[API Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
      })
    }

    // Handle 401 Unauthorized - Clear storage and redirect to login
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      // Clear storage and redirect to login
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

// Helper function to handle API errors
export const handleApiError = (error) => {
  if (axios.isAxiosError(error)) {
    const { response } = error

    if (response) {
      const { data, status } = response

      if (status === 401) {
        return 'Unauthorized. Please login again.'
      }

      if (status === 403) {
        return 'You do not have permission to perform this action.'
      }

      if (status === 404) {
        return 'Resource not found.'
      }

      if (status === 422) {
        // Validation errors
        if (data.detail && Array.isArray(data.detail)) {
          return data.detail.map((err) => err.msg).join(', ')
        }
      }

      if (status >= 500) {
        return 'Server error. Please try again later.'
      }

      return data.detail || data.message || 'An error occurred.'
    }

    // Network error
    if (error.request) {
      return 'Network error. Please check your connection.'
    }
  }

  return error.message || 'An unexpected error occurred.'
}

export default apiClient
