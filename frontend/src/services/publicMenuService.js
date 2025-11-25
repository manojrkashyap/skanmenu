/**
 * Public Menu Service
 * Handles public menu API calls (no authentication required)
 */

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

// Create axios instance for public endpoints (no auth token)
const publicApi = axios.create({
  baseURL: `${API_BASE_URL}/menu`,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Get public menu for a restaurant by ID
 * @param {string} restaurantId - Restaurant ID
 * @returns {Promise} Restaurant menu data
 */
export const getPublicMenu = async (restaurantId) => {
  const response = await publicApi.get(`/${restaurantId}`)
  return response.data
}

/**
 * Search menu items
 * @param {string} restaurantId - Restaurant ID
 * @param {string} query - Search query
 * @param {string} foodType - Optional food type filter (veg/non-veg/egg)
 * @returns {Promise} Search results
 */
export const searchMenu = async (restaurantId, query, foodType = null) => {
  const params = { q: query }
  if (foodType) {
    params.food_type = foodType
  }
  const response = await publicApi.get(`/${restaurantId}/search`, { params })
  return response.data
}

/**
 * Get items for a specific category
 * @param {string} restaurantId - Restaurant ID
 * @param {string} categoryId - Category ID
 * @returns {Promise} Category with items
 */
export const getCategoryItems = async (restaurantId, categoryId) => {
  const response = await publicApi.get(`/${restaurantId}/category/${categoryId}`)
  return response.data
}
