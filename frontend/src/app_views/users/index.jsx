/**
 * Users List Page
 * Super admin view to manage all restaurant admin users
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { Card, Row, Col, Button, Badge, Form, InputGroup, Spinner, Alert, Container } from 'react-bootstrap'
import { TbSearch, TbPlus, TbChevronLeft, TbChevronRight, TbChevronsLeft, TbChevronsRight, TbEdit, TbTrash } from 'react-icons/tb'
import DT from 'datatables.net-bs5'
import DataTable from 'datatables.net-react'
import 'datatables.net-responsive'
import ReactDOMServer from 'react-dom/server'
import { getUsers, deleteUser } from '@/services/userService'
import { handleApiError } from '@/services/apiClient'
import PageBreadcrumb from '@/components/PageBreadcrumb'

const UsersList = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  DataTable.use(DT)

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getUsers({
        skip: 0,
        limit: 100,
        search: searchTerm,
      })

      setUsers(data.items || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [searchTerm])

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  // Handle delete user
  const handleDelete = async (userId, userEmail) => {
    if (!window.confirm(`Are you sure you want to delete user "${userEmail}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deleteUser(userId)
      fetchUsers()
      alert('User deleted successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // DataTable columns configuration
  const columns = [
    {
      title: 'Email',
      data: 'email',
      render: (data) => `<strong>${data}</strong>`,
    },
    {
      title: 'Assigned Restaurants',
      data: 'restaurants',
      render: (data) => {
        if (!data || data.length === 0) {
          return '<span class="badge bg-secondary">Not Assigned</span>'
        }

        const restaurantNames = data.map(r => r.name).join(', ')
        const count = data.length

        return `<div>
          <span class="badge bg-primary">${count} Restaurant${count > 1 ? 's' : ''}</span>
          <br/>
          <small class="text-muted" title="${restaurantNames}">${restaurantNames.length > 40 ? restaurantNames.substring(0, 40) + '...' : restaurantNames}</small>
        </div>`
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
            <button class="btn btn-sm btn-primary edit-btn" data-id="${row.id}" title="Edit">
              Edit
            </button>
            <button class="btn btn-sm btn-danger delete-btn" data-id="${row.id}" data-email="${row.email}" title="Delete">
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

      const userId = target.getAttribute('data-id')

      if (target.classList.contains('edit-btn')) {
        window.location.href = `/admin/users/${userId}/edit`
      } else if (target.classList.contains('delete-btn')) {
        const userEmail = target.getAttribute('data-email')
        handleDelete(userId, userEmail)
      }
    }

    document.addEventListener('click', handleActionClick)
    return () => document.removeEventListener('click', handleActionClick)
  }, [])

  return (
    <Container fluid>
      <PageBreadcrumb title="Users" subtitle="Management" />

      <Row className="justify-content-center">
        <Col xxl={12}>
          {/* Page Header */}
          <Row className="mb-3">
            <Col>
              <h4 className="mb-0">All Users</h4>
              <p className="text-muted mb-0">Manage restaurant admin users</p>
            </Col>
            <Col xs="auto">
              <Link to="/admin/users/create">
                <Button variant="primary">
                  <TbPlus className="me-1" />
                  Create User
                </Button>
              </Link>
            </Col>
          </Row>

          {/* Search Filter */}
          <Card className="mb-3">
            <Card.Body>
              <Row className="g-3">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text>
                      <TbSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search by email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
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

          {/* Users DataTable */}
          <Card>
            <Card.Body>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2 text-muted">Loading users...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted mb-0">No users found</p>
                  <Link to="/admin/users/create" className="btn btn-primary mt-3">
                    <TbPlus className="me-1" />
                    Create Your First User
                  </Link>
                </div>
              ) : (
                <DataTable
                  data={users}
                  columns={columns}
                  options={{
                    responsive: true,
                    pageLength: 10,
                    lengthMenu: [10, 25, 50, 100],
                    order: [[2, 'desc']], // Sort by created date descending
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
                      <th>Email</th>
                      <th>Assigned Restaurants</th>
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

export default UsersList
