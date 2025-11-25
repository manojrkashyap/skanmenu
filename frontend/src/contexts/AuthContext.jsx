/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 */

import { createContext, useContext, useState, useEffect } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentRestaurant, setCurrentRestaurant] = useState(null)

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const currentUser = authService.getCurrentUser()
        const isAuth = authService.isAuthenticated()

        if (isAuth && currentUser) {
          setUser(currentUser)

          // Set current restaurant for restaurant admins
          if (currentUser.role === 'restaurant_admin' && currentUser.restaurants && currentUser.restaurants.length > 0) {
            // Check if there's a stored current restaurant in localStorage
            const storedRestaurantId = localStorage.getItem('currentRestaurantId')
            const storedRestaurant = currentUser.restaurants.find(r => r.id === storedRestaurantId)

            if (storedRestaurant) {
              setCurrentRestaurant(storedRestaurant)
            } else {
              // Default to first restaurant
              setCurrentRestaurant(currentUser.restaurants[0])
              localStorage.setItem('currentRestaurantId', currentUser.restaurants[0].id)
            }
          }
        }
      } catch (err) {
        console.error('[Auth Context] Initialization error:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  /**
   * Login user
   */
  const login = async (email, password) => {
    try {
      setError(null)
      setLoading(true)

      const { user: userData } = await authService.login(email, password)

      setUser(userData)

      // Set current restaurant for restaurant admins
      if (userData.role === 'restaurant_admin' && userData.restaurants && userData.restaurants.length > 0) {
        setCurrentRestaurant(userData.restaurants[0])
        localStorage.setItem('currentRestaurantId', userData.restaurants[0].id)
      }

      return { success: true, user: userData }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'Login failed'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Register new user
   */
  const register = async (userData) => {
    try {
      setError(null)
      setLoading(true)

      await authService.register(userData)
      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'Registration failed'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Logout user
   */
  const logout = () => {
    authService.logout()
    setUser(null)
    setCurrentRestaurant(null)
    setError(null)
    localStorage.removeItem('currentRestaurantId')
  }

  /**
   * Switch restaurant context (for super admins or multi-restaurant admins)
   */
  const switchRestaurant = (restaurant) => {
    setCurrentRestaurant(restaurant)
    localStorage.setItem('currentRestaurantId', restaurant.id)
  }

  /**
   * Refresh current user data
   */
  const refreshUser = async () => {
    try {
      const userData = await authService.fetchCurrentUser()
      setUser(userData)
      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to refresh user'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const value = {
    user,
    loading,
    error,
    currentRestaurant,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
    switchRestaurant,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
