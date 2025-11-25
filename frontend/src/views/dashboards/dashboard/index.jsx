/**
 * Super Admin Dashboard
 * Shows stats and quick actions for super admin
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap'
import { TbBuilding, TbBuildingStore, TbUsers, TbPlus, TbUserPlus } from 'react-icons/tb'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { getSuperAdminStats } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'
import { useAuth } from '@/contexts/AuthContext'

const SuperAdminDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const data = await getSuperAdminStats()
        setStats(data)
      } catch (err) {
        setError(handleApiError(err))
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Dashboard" subtitle="Super Admin" />
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading dashboard...</p>
        </div>
      </Container>
    )
  }

  if (error) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Dashboard" subtitle="Super Admin" />
        <Alert variant="danger">{error}</Alert>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Dashboard" subtitle="Super Admin" />

      {/* Welcome Message */}
      <Row className="mb-4">
        <Col>
          <h2 className="mb-1">Welcome, {user?.email}!</h2>
          <p className="text-muted">Manage all restaurants and administrators from this dashboard</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="g-3 mb-4">
        {/* Total Restaurants */}
        <Col md={6} lg={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div
                    className="bg-primary bg-opacity-10 rounded-3 p-3"
                    style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <TbBuilding size={32} className="text-primary" />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Total Restaurants</h6>
                  <h2 className="mb-0 fw-bold">{stats?.total_restaurants || 0}</h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Active Restaurants */}
        <Col md={6} lg={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div
                    className="bg-success bg-opacity-10 rounded-3 p-3"
                    style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <TbBuildingStore size={32} className="text-success" />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Active Restaurants</h6>
                  <h2 className="mb-0 fw-bold">{stats?.active_restaurants || 0}</h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Total Admins */}
        <Col md={6} lg={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div
                    className="bg-info bg-opacity-10 rounded-3 p-3"
                    style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <TbUsers size={32} className="text-info" />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Restaurant Admins</h6>
                  <h2 className="mb-0 fw-bold">{stats?.total_admins || 0}</h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row>
        <Col>
          <h4 className="mb-3">Quick Actions</h4>
        </Col>
      </Row>

      <Row className="g-3">
        {/* Create Restaurant */}
        <Col md={6} lg={4}>
          <Link to="/admin/restaurants/create" className="text-decoration-none">
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body>
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0">
                    <div
                      className="bg-primary bg-opacity-10 rounded-3 p-3"
                      style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <TbPlus size={24} className="text-primary" />
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6 className="mb-1">Create Restaurant</h6>
                    <p className="text-muted mb-0 small">Add a new restaurant</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Link>
        </Col>

        {/* Create Admin */}
        <Col md={6} lg={4}>
          <Link to="/admin/users/create" className="text-decoration-none">
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body>
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0">
                    <div
                      className="bg-info bg-opacity-10 rounded-3 p-3"
                      style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <TbUserPlus size={24} className="text-info" />
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6 className="mb-1">Create Admin</h6>
                    <p className="text-muted mb-0 small">Add a restaurant admin</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Link>
        </Col>

        {/* View All Restaurants */}
        <Col md={6} lg={4}>
          <Link to="/admin/restaurants" className="text-decoration-none">
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body>
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0">
                    <div
                      className="bg-success bg-opacity-10 rounded-3 p-3"
                      style={{ width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <TbBuilding size={24} className="text-success" />
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6 className="mb-1">View Restaurants</h6>
                    <p className="text-muted mb-0 small">Manage all restaurants</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Link>
        </Col>
      </Row>

      <style>{`
        .hover-shadow {
          transition: box-shadow 0.3s ease-in-out;
        }
        .hover-shadow:hover {
          box-shadow: 0 .5rem 1rem rgba(0,0,0,.15) !important;
        }
      `}</style>
    </Container>
  )
}

export default SuperAdminDashboard
