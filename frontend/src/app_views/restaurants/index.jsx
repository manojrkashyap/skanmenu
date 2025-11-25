/**
 * Restaurants List Page
 * Superadmin view to manage all restaurants
 */

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Card, Row, Col, Button, Badge, Form, InputGroup, Spinner, Alert, Container } from 'react-bootstrap'
import { TbSearch, TbPlus, TbChevronLeft, TbChevronRight, TbChevronsLeft, TbChevronsRight, TbQrcode, TbSettings, TbEdit, TbTrash } from 'react-icons/tb'
import DT from 'datatables.net-bs5'
import DataTable from 'datatables.net-react'
import 'datatables.net-responsive'
import ReactDOMServer from 'react-dom/server'
import { getRestaurants, deleteRestaurant, getRestaurantById } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { useAuth } from '@/contexts/AuthContext'

const RestaurantsList = () => {
  const navigate = useNavigate()
  const { switchRestaurant } = useAuth()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  DataTable.use(DT)

  // Fetch restaurants
  const fetchRestaurants = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getRestaurants({
        page: 1,
        limit: 100,
        search: searchTerm,
        status: statusFilter,
        restaurant_type: typeFilter,
      })

      setRestaurants(data.items || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRestaurants()
  }, [searchTerm, statusFilter, typeFilter])

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  // Handle delete restaurant
  const handleDelete = async (restaurantId, restaurantName) => {
    if (!window.confirm(`Are you sure you want to delete "${restaurantName}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deleteRestaurant(restaurantId)
      fetchRestaurants()
      alert('Restaurant deleted successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle manage restaurant (switch context)
  const handleManage = async (restaurantId) => {
    try {
      // Fetch full restaurant details
      const restaurant = await getRestaurantById(restaurantId)

      // Switch context to this restaurant
      switchRestaurant(restaurant)

      // Navigate to restaurant dashboard
      navigate(`/admin/restaurant/${restaurantId}/dashboard`)
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // DataTable columns configuration
  const columns = [
    {
      title: 'Restaurant Name',
      data: 'name',
      render: (data, type, row) => {
        if (type === 'display') {
          return `<div>
            <strong>${data}</strong>
            ${row.logo_url ? '<br/><span class="text-muted fs-xs">Has logo</span>' : ''}
          </div>`
        }
        return data
      },
    },
    {
      title: 'Slug',
      data: 'slug',
      render: (data) => `<code class="text-primary">${data}</code>`,
    },
    {
      title: 'Type',
      data: 'restaurant_type',
      render: (data) => {
        if (data === 'veg') {
          return '<span class="badge bg-success">Veg</span>'
        }
        return '<span class="badge bg-danger">Non-Veg</span>'
      },
    },
    {
      title: 'Status',
      data: 'is_active',
      render: (data) => {
        if (data) {
          return '<span class="badge bg-success">Active</span>'
        }
        return '<span class="badge bg-secondary">Inactive</span>'
      },
    },
    {
      title: 'Created Date',
      data: 'created_at',
      render: (data) => formatDate(data),
    },
    {
      title: 'Actions',
      data: null,
      orderable: false,
      render: (data, type, row) => {
        if (type === 'display') {
          return `<div class="d-flex gap-2">
            <button class="btn btn-sm btn-primary manage-btn" data-id="${row.id}" title="Manage as Restaurant Admin">
              Manage
            </button>
            <button class="btn btn-sm btn-info edit-btn" data-id="${row.id}" title="Edit Restaurant Details">
              Edit
            </button>
            <button class="btn btn-sm btn-secondary qr-btn" data-id="${row.id}" data-qr="${row.qr_code_url || ''}" title="QR Code">
              QR
            </button>
            <button class="btn btn-sm btn-danger delete-btn" data-id="${row.id}" data-name="${row.name}" title="Delete">
              Delete
            </button>
          </div>`
        }
        return ''
      },
    },
  ]

  // Handle DataTable action buttons
  useEffect(() => {
    const handleActionClick = (e) => {
      const target = e.target.closest('button')
      if (!target) return

      const restaurantId = target.getAttribute('data-id')

      if (target.classList.contains('manage-btn')) {
        // Switch context to act as restaurant admin
        handleManage(restaurantId)
      } else if (target.classList.contains('edit-btn')) {
        // Edit restaurant details (name, logo, admins)
        navigate(`/admin/restaurants/${restaurantId}/edit`)
      } else if (target.classList.contains('qr-btn')) {
        const qrUrl = target.getAttribute('data-qr')
        if (qrUrl) {
          window.open(qrUrl, '_blank')
        } else {
          alert('QR code not available')
        }
      } else if (target.classList.contains('delete-btn')) {
        const restaurantName = target.getAttribute('data-name')
        handleDelete(restaurantId, restaurantName)
      }
    }

    document.addEventListener('click', handleActionClick)
    return () => document.removeEventListener('click', handleActionClick)
  }, [handleManage, navigate])

  return (
    <Container fluid>
      <PageBreadcrumb title="Restaurants" subtitle="Management" />

      <Row className="justify-content-center">
        <Col xxl={12}>
          {/* Page Header */}
          <Row className="mb-3">
            <Col>
              <h4 className="mb-0">All Restaurants</h4>
              <p className="text-muted mb-0">Manage all restaurants and their menus</p>
            </Col>
            <Col xs="auto">
              <Link to="/admin/restaurants/create">
                <Button variant="primary">
                  <TbPlus className="me-1" />
                  Create Restaurant
                </Button>
              </Link>
            </Col>
          </Row>

          {/* Filters */}
          <Card className="mb-3">
            <Card.Body>
              <Row className="g-3">
                <Col md={4}>
                  <InputGroup>
                    <InputGroup.Text>
                      <TbSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search by restaurant name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={3}>
                  <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="">All Types</option>
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                  </Form.Select>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Error Alert */}
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Restaurants DataTable */}
          <Card>
            <Card.Body>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2 text-muted">Loading restaurants...</p>
                </div>
              ) : restaurants.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted mb-0">No restaurants found</p>
                  <Link to="/admin/restaurants/create" className="btn btn-primary mt-3">
                    <TbPlus className="me-1" />
                    Create Your First Restaurant
                  </Link>
                </div>
              ) : (
                <DataTable
                  data={restaurants}
                  columns={columns}
                  options={{
                    responsive: true,
                    pageLength: 10,
                    lengthMenu: [10, 25, 50, 100],
                    order: [[4, 'desc']], // Sort by created date descending
                    language: {
                      paginate: {
                        first: ReactDOMServer.renderToStaticMarkup(<TbChevronsLeft className="fs-lg" />),
                        previous: ReactDOMServer.renderToStaticMarkup(<TbChevronLeft className="fs-lg" />),
                        next: ReactDOMServer.renderToStaticMarkup(<TbChevronRight className="fs-lg" />),
                        last: ReactDOMServer.renderToStaticMarkup(<TbChevronsRight className="fs-lg" />),
                      },
                    },
                  }}
                  className="table table-striped dt-responsive align-middle mb-0"
                >
                  <thead className="thead-sm text-uppercase fs-xxs">
                    <tr>
                      <th>Restaurant Name</th>
                      <th>Slug</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Created Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                </DataTable>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default RestaurantsList
