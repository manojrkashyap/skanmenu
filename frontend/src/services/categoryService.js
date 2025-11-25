/**
 * Category Service
 * API functions for category management
 */

import apiClient from './apiClient'

/**
 * Get all categories for a restaurant
 * @param {string} restaurantId - Restaurant ID
 */
export const getCategories = async (restaurantId) => {
  const response = await apiClient.get(`/restaurants/${restaurantId}/categories`)
  return response.data
}

/**
 * Get single category by ID
 * @param {string} restaurantId - Restaurant ID
 * @param {string} categoryId - Category ID
 */
export const getCategoryById = async (restaurantId, categoryId) => {
  const response = await apiClient.get(`/restaurants/${restaurantId}/categories/${categoryId}`)
  return response.data
}

/**
 * Create new category
 * @param {string} restaurantId - Restaurant ID
 * @param {Object} data - Category data (name, description)
 */
export const createCategory = async (restaurantId, data) => {
  const response = await apiClient.post(`/restaurants/${restaurantId}/categories`, data)
  return response.data
}

/**
 * Update category
 * @param {string} restaurantId - Restaurant ID
 * @param {string} categoryId - Category ID
 * @param {Object} data - Updated category data
 */
export const updateCategory = async (restaurantId, categoryId, data) => {
  const response = await apiClient.put(`/restaurants/${restaurantId}/categories/${categoryId}`, data)
  return response.data
}

/**
 * Delete category
 * @param {string} restaurantId - Restaurant ID
 * @param {string} categoryId - Category ID
 */
export const deleteCategory = async (restaurantId, categoryId) => {
  const response = await apiClient.delete(`/restaurants/${restaurantId}/categories/${categoryId}`)
  return response.data
}

/**
 * Reorder categories
 * @param {string} restaurantId - Restaurant ID
 * @param {Array} categoryOrders - Array of {id, display_order} objects
 */
export const reorderCategories = async (restaurantId, categoryOrders) => {
  const response = await apiClient.put(`/restaurants/${restaurantId}/categories/reorder`, {
    category_orders: categoryOrders
  })
  return response.data
}

export default {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
}
