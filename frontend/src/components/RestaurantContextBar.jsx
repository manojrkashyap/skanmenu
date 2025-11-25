/**
 * Restaurant Context Bar
 * Shows when super admin is managing a specific restaurant
 * Displays restaurant name and "Exit to Super Admin" button
 */

import { useNavigate, useLocation } from 'react-router'
import { Container, Button, Alert } from 'react-bootstrap'
import { TbArrowLeft } from 'react-icons/tb'
import { useAuth } from '@/contexts/AuthContext'

const RestaurantContextBar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, currentRestaurant, switchRestaurant } = useAuth()

  // Only show for super admins
  if (!user || user.role !== 'super_admin') {
    return null
  }

  // Only show when in restaurant context (URL contains /admin/restaurant/)
  if (!location.pathname.includes('/admin/restaurant/')) {
    return null
  }

  // Only show if there's a current restaurant set
  if (!currentRestaurant) {
    return null
  }

  const handleExit = () => {
    // Clear restaurant context
    switchRestaurant(null)

    // Navigate back to super admin dashboard
    navigate('/admin/dashboard')
  }

  return (
    <Alert variant="info" className="mb-0 rounded-0 border-0 border-bottom">
      <Container fluid>
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <strong>Managing:</strong>
            <span>{currentRestaurant.name}</span>
            {currentRestaurant.restaurant_type && (
              <span className={`badge ${currentRestaurant.restaurant_type === 'veg' ? 'bg-success' : 'bg-danger'}`}>
                {currentRestaurant.restaurant_type}
              </span>
            )}
          </div>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={handleExit}
            className="d-flex align-items-center gap-1"
          >
            <TbArrowLeft size={16} />
            Exit to Super Admin
          </Button>
        </div>
      </Container>
    </Alert>
  )
}

export default RestaurantContextBar
