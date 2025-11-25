/**
 * Company Service
 * API functions for company management (superadmin)
 */

import apiClient from './apiClient'

/**
 * Get all companies with pagination and filters
 * @param {Object} params - Query parameters (page, limit, search, status)
 */
export const getCompanies = async (params = {}) => {
  const { page = 1, limit = 10, search = '', status = '' } = params

  const queryParams = new URLSearchParams({
    skip: (page - 1) * limit,
    limit: limit.toString(),
  })

  if (search) queryParams.append('search', search)
  if (status) queryParams.append('status', status)

  const response = await apiClient.get(`/companies?${queryParams}`)
  return response.data
}

/**
 * Get single company by ID
 * @param {string} companyId - Company ID
 */
export const getCompanyById = async (companyId) => {
  const response = await apiClient.get(`/companies/${companyId}`)
  return response.data
}

/**
 * Create new company with admin user
 * @param {Object} data - Company and admin data
 */
export const createCompany = async (data) => {
  const response = await apiClient.post('/companies', data)
  return response.data
}

/**
 * Update company details
 * @param {string} companyId - Company ID
 * @param {Object} data - Updated company data
 */
export const updateCompany = async (companyId, data) => {
  const response = await apiClient.put(`/companies/${companyId}`, data)
  return response.data
}

/**
 * Delete company
 * @param {string} companyId - Company ID
 */
export const deleteCompany = async (companyId) => {
  const response = await apiClient.delete(`/companies/${companyId}`)
  return response.data
}

/**
 * Suspend/Activate company
 * @param {string} companyId - Company ID
 * @param {boolean} isActive - Active status
 */
export const toggleCompanyStatus = async (companyId, isActive) => {
  const response = await apiClient.patch(`/companies/${companyId}/status`, {
    is_active: isActive,
  })
  return response.data
}

/**
 * Get users of a company
 * @param {string} companyId - Company ID
 * @param {Object} params - Query parameters
 */
export const getCompanyUsers = async (companyId, params = {}) => {
  const { page = 1, limit = 10 } = params

  const queryParams = new URLSearchParams({
    skip: (page - 1) * limit,
    limit: limit.toString(),
  })

  const response = await apiClient.get(`/companies/${companyId}/users?${queryParams}`)
  return response.data
}

/**
 * Get company statistics
 * @param {string} companyId - Company ID
 */
export const getCompanyStats = async (companyId) => {
  const response = await apiClient.get(`/companies/${companyId}/stats`)
  return response.data
}

export default {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  toggleCompanyStatus,
  getCompanyUsers,
  getCompanyStats,
}
