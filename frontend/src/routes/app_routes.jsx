/**
 * Application Routes
 * Routes for Restaurant Menu Admin System
 */

import { lazy } from 'react'
import { Navigate } from 'react-router'
import MainLayout from '@/layouts/MainLayout'
import ProtectedRoute from '@/components/ProtectedRoute'

// Auth
const Login = lazy(() => import('@/app_views/auth/sign-in'))

// Public
const PublicMenu = lazy(() => import('@/app_views/public/menu'))

// Admin - Restaurants
const RestaurantsList = lazy(() => import('@/app_views/restaurants/index'))
const RestaurantCreate = lazy(() => import('@/app_views/restaurants/create'))
const RestaurantEdit = lazy(() => import('@/app_views/restaurants/edit'))

// Admin - Categories
const CategoriesList = lazy(() => import('@/app_views/categories/index'))
const CategoryCreate = lazy(() => import('@/app_views/categories/create'))
const CategoryEdit = lazy(() => import('@/app_views/categories/edit'))

// Admin - Users
const UsersList = lazy(() => import('@/app_views/users/index'))
const UserCreate = lazy(() => import('@/app_views/users/create'))
const UserEdit = lazy(() => import('@/app_views/users/edit'))

// Dashboard
const Dashboard = lazy(() => import('@/views/dashboards/dashboard'))
const RestaurantDashboard = lazy(() => import('@/app_views/dashboard/RestaurantDashboard'))

/**
 * Public routes (no authentication required)
 */
const publicRoutes = [
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/auth/sign-in',
    element: <Login />,
  },
  {
    path: '/:restaurantName/:restaurantId/menu',
    element: <PublicMenu />,
  },
]

/**
 * Protected routes (authentication required)
 */
const protectedRoutes = [
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: 'admin',
        children: [
          {
            path: 'dashboard',
            element: <Dashboard />,
          },
          {
            path: 'restaurants',
            children: [
              {
                index: true,
                element: <RestaurantsList />,
              },
              {
                path: 'create',
                element: <RestaurantCreate />,
              },
              {
                path: ':id/edit',
                element: <RestaurantEdit />,
              },
            ],
          },
          {
            path: 'restaurant/:restaurantId/dashboard',
            element: <RestaurantDashboard />,
          },
          {
            path: 'restaurant/:restaurantId/categories',
            children: [
              {
                index: true,
                element: <CategoriesList />,
              },
              {
                path: 'create',
                element: <CategoryCreate />,
              },
              {
                path: ':categoryId/edit',
                element: <CategoryEdit />,
              },
            ],
          },
          {
            path: 'users',
            children: [
              {
                index: true,
                element: <UsersList />,
              },
              {
                path: 'create',
                element: <UserCreate />,
              },
              {
                path: ':id/edit',
                element: <UserEdit />,
              },
            ],
          },
        ],
      },
    ],
  },
]

/**
 * All routes combined
 */
export const appRoutes = [...publicRoutes, ...protectedRoutes]

export default appRoutes
