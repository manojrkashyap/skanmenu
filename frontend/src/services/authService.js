/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import apiClient from './apiClient'

/**
 * Login with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{user: object, accessToken: string}>}
 */
export const login = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', {
      email,
      password,
    })

    const { access_token, token_type } = response.data

    // Store access token
    localStorage.setItem('accessToken', access_token)

    // Fetch user data using the token
    const userResponse = await apiClient.get('/auth/me')
    const user = userResponse.data

    // Store user data
    localStorage.setItem('user', JSON.stringify(user))

    return {
      user,
      accessToken: access_token,
    }
  } catch (error) {
    console.error('[Auth Service] Login failed:', error)
    throw error
  }
}

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @returns {Promise<{user: object}>}
 */
export const register = async (userData) => {
  try {
    const response = await apiClient.post('/auth/register', userData)
    return response.data
  } catch (error) {
    console.error('[Auth Service] Registration failed:', error)
    throw error
  }
}

/**
 * Logout user - Clear all tokens and user data
 */
export const logout = () => {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('user')
}

/**
 * Get current user from localStorage
 * @returns {object|null}
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      return JSON.parse(userStr)
    } catch (error) {
      console.error('[Auth Service] Failed to parse user data:', error)
      return null
    }
  }
  return null
}

/**
 * Get current access token
 * @returns {string|null}
 */
export const getAccessToken = () => {
  return localStorage.getItem('accessToken')
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return !!getAccessToken()
}

/**
 * Fetch current user profile from API
 * @returns {Promise<{user: object}>}
 */
export const fetchCurrentUser = async () => {
  try {
    const response = await apiClient.get('/auth/me')
    const user = response.data

    // Update stored user data
    localStorage.setItem('user', JSON.stringify(user))

    return user
  } catch (error) {
    console.error('[Auth Service] Failed to fetch current user:', error)
    throw error
  }
}


export default {
  login,
  register,
  logout,
  getCurrentUser,
  getAccessToken,
  isAuthenticated,
  fetchCurrentUser,
}
