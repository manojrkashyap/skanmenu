/**
 * Menu Item Service
 * API functions for menu item management
 */

import apiClient from './apiClient'

/**
 * Get all menu items for a category
 * @param {string} categoryId - Category ID
 */
export const getMenuItems = async (categoryId) => {
  const response = await apiClient.get(`/categories/${categoryId}/items`)
  return response.data
}

/**
 * Get single menu item by ID
 * @param {string} itemId - Menu item ID
 */
export const getMenuItemById = async (itemId) => {
  const response = await apiClient.get(`/items/${itemId}`)
  return response.data
}

/**
 * Create new menu item
 * @param {string} categoryId - Category ID
 * @param {Object} data - Menu item data
 */
export const createMenuItem = async (categoryId, data) => {
  const response = await apiClient.post(`/categories/${categoryId}/items`, data)
  return response.data
}

/**
 * Update menu item
 * @param {string} itemId - Menu item ID
 * @param {Object} data - Updated menu item data
 */
export const updateMenuItem = async (itemId, data) => {
  const response = await apiClient.put(`/items/${itemId}`, data)
  return response.data
}

/**
 * Delete menu item
 * @param {string} itemId - Menu item ID
 */
export const deleteMenuItem = async (itemId) => {
  const response = await apiClient.delete(`/items/${itemId}`)
  return response.data
}

/**
 * Toggle menu item availability
 * @param {string} itemId - Menu item ID
 * @param {boolean} isAvailable - Availability status
 */
export const toggleItemAvailability = async (itemId, isAvailable) => {
  const response = await apiClient.patch(`/items/${itemId}/availability`, {
    is_available: isAvailable
  })
  return response.data
}

/**
 * Upload menu item image
 * @param {string} itemId - Menu item ID
 * @param {File} file - Image file
 */
export const uploadItemImage = async (itemId, file) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post(`/items/${itemId}/upload-image`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

/**
 * Reorder menu items
 * @param {string} categoryId - Category ID
 * @param {Array} itemOrders - Array of {id, display_order} objects
 */
export const reorderMenuItems = async (categoryId, itemOrders) => {
  const response = await apiClient.put(`/categories/${categoryId}/items/reorder`, {
    item_orders: itemOrders
  })
  return response.data
}

export default {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleItemAvailability,
  uploadItemImage,
  reorderMenuItems,
}
