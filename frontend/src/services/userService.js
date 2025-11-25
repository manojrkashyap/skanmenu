/**
 * User Service
 * API calls for user management (super admin only)
 */

import apiClient from './apiClient'

/**
 * Get list of users with pagination and search
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of records to skip
 * @param {number} params.limit - Maximum number of records
 * @param {string} params.search - Search by email
 * @returns {Promise} User list response
 */
export const getUsers = async (params = {}) => {
  const { skip = 0, limit = 50, search = '' } = params
  const queryParams = new URLSearchParams({
    skip: skip.toString(),
    limit: limit.toString(),
  })

  if (search) {
    queryParams.append('search', search)
  }

  const response = await apiClient.get(`/users?${queryParams}`)
  return response.data
}

/**
 * Get user by ID
 * @param {string} userId - User UUID
 * @returns {Promise} User details
 */
export const getUserById = async (userId) => {
  const response = await apiClient.get(`/users/${userId}`)
  return response.data
}

/**
 * Create new user
 * @param {Object} data - User data
 * @param {string} data.email - User email
 * @param {string} data.password - User password
 * @param {Array<string>} data.restaurant_ids - List of restaurant IDs to assign
 * @returns {Promise} Created user
 */
export const createUser = async (data) => {
  const response = await apiClient.post('/users', {
    email: data.email,
    password: data.password,
    restaurant_ids: data.restaurant_ids || [],
  })
  return response.data
}

/**
 * Update user
 * @param {string} userId - User UUID
 * @param {Object} data - Update data
 * @param {string} data.email - New email (optional)
 * @param {string} data.password - New password (optional)
 * @returns {Promise} Updated user
 */
export const updateUser = async (userId, data) => {
  const updateData = {}

  if (data.email) {
    updateData.email = data.email
  }

  if (data.password) {
    updateData.password = data.password
  }

  const response = await apiClient.put(`/users/${userId}`, updateData)
  return response.data
}

/**
 * Delete user
 * @param {string} userId - User UUID
 * @returns {Promise}
 */
export const deleteUser = async (userId) => {
  const response = await apiClient.delete(`/users/${userId}`)
  return response.data
}

/**
 * Get user's assigned restaurants
 * @param {string} userId - User UUID
 * @returns {Promise} List of restaurants
 */
export const getUserRestaurants = async (userId) => {
  const response = await apiClient.get(`/users/${userId}/restaurants`)
  return response.data
}

/**
 * Assign user to restaurant
 * @param {string} restaurantId - Restaurant UUID
 * @param {string} userId - User UUID
 * @returns {Promise} Success response
 */
export const assignUserToRestaurant = async (restaurantId, userId) => {
  const response = await apiClient.post(`/restaurants/${restaurantId}/users`, {
    user_id: userId,
  })
  return response.data
}

/**
 * Remove user from restaurant
 * @param {string} restaurantId - Restaurant UUID
 * @param {string} userId - User UUID
 * @returns {Promise}
 */
export const removeUserFromRestaurant = async (restaurantId, userId) => {
  const response = await apiClient.delete(`/restaurants/${restaurantId}/users/${userId}`)
  return response.data
}

/**
 * Get restaurant's assigned users
 * @param {string} restaurantId - Restaurant UUID
 * @returns {Promise} List of users
 */
export const getRestaurantUsers = async (restaurantId) => {
  const response = await apiClient.get(`/restaurants/${restaurantId}/users`)
  return response.data
}
