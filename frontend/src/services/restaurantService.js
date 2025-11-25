/**
 * Restaurant Service
 * API functions for restaurant management
 */

import apiClient from './apiClient'

/**
 * Get all restaurants with pagination and filters
 * @param {Object} params - Query parameters (page, limit, search, status, restaurant_type)
 */
export const getRestaurants = async (params = {}) => {
  const { page = 1, limit = 10, search = '', status = '', restaurant_type = '' } = params

  const queryParams = new URLSearchParams({
    skip: (page - 1) * limit,
    limit: limit.toString(),
  })

  if (search) queryParams.append('search', search)
  if (status) queryParams.append('is_active', status === 'active')
  if (restaurant_type) queryParams.append('restaurant_type', restaurant_type)

  const response = await apiClient.get(`/restaurants?${queryParams}`)
  return response.data
}

/**
 * Get single restaurant by ID
 * @param {string} restaurantId - Restaurant ID
 */
export const getRestaurantById = async (restaurantId) => {
  const response = await apiClient.get(`/restaurants/${restaurantId}`)
  return response.data
}

/**
 * Create new restaurant (Super admin only)
 * @param {FormData} data - Restaurant form data with file upload
 */
export const createRestaurant = async (data) => {
  const response = await apiClient.post('/restaurants', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

/**
 * Update restaurant details
 * @param {string} restaurantId - Restaurant ID
 * @param {FormData} data - Updated restaurant form data with file upload
 */
export const updateRestaurant = async (restaurantId, data) => {
  const response = await apiClient.put(`/restaurants/${restaurantId}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

/**
 * Delete restaurant (Super admin only)
 * @param {string} restaurantId - Restaurant ID
 */
export const deleteRestaurant = async (restaurantId) => {
  const response = await apiClient.delete(`/restaurants/${restaurantId}`)
  return response.data
}

/**
 * Regenerate QR code for restaurant
 * @param {string} restaurantId - Restaurant ID
 */
export const regenerateQRCode = async (restaurantId) => {
  const response = await apiClient.post(`/restaurants/${restaurantId}/regenerate-qr`)
  return response.data
}

/**
 * Get restaurant statistics
 * @param {string} restaurantId - Restaurant ID
 */
export const getRestaurantStats = async (restaurantId) => {
  const response = await apiClient.get(`/restaurants/${restaurantId}/stats`)
  return response.data
}

/**
 * Get super admin dashboard statistics
 * @returns {Promise<{total_restaurants: number, active_restaurants: number, total_admins: number}>}
 */
export const getSuperAdminStats = async () => {
  const response = await apiClient.get('/restaurants/stats/super-admin')
  return response.data
}

export default {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  regenerateQRCode,
  getRestaurantStats,
  getSuperAdminStats,
}
