/**
 * Manage Admins Component
 * Component to manage restaurant admin users within restaurant edit page
 */

import { useState, useEffect } from 'react'
import { Card, CardBody, Table, Button, Form, FormControl, FormGroup, FormLabel, Alert, Spinner, Badge, Modal } from 'react-bootstrap'
import { TbPlus, TbX, TbUserPlus } from 'react-icons/tb'
import { getRestaurantUsers, assignUserToRestaurant, removeUserFromRestaurant, getUsers, createUser } from '@/services/userService'
import { handleApiError } from '@/services/apiClient'

const ManageAdmins = ({ restaurantId }) => {
  const [assignedUsers, setAssignedUsers] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [showAssignSection, setShowAssignSection] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Create user form state
  const [createFormData, setCreateFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')

  // Fetch assigned users and all users
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch users assigned to this restaurant
      const assigned = await getRestaurantUsers(restaurantId)
      setAssignedUsers(assigned || [])

      // Fetch all users
      const allUsersData = await getUsers({ skip: 0, limit: 100 })
      setAllUsers(allUsersData.items || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (restaurantId) {
      fetchData()
    }
  }, [restaurantId])

  // Get users not assigned to this restaurant
  const getUnassignedUsers = () => {
    const assignedIds = assignedUsers.map(u => u.id)
    return allUsers.filter(u => !assignedIds.includes(u.id))
  }

  // Handle assign existing user
  const handleAssignUser = async () => {
    if (!selectedUserId) {
      alert('Please select a user')
      return
    }

    try {
      await assignUserToRestaurant(restaurantId, selectedUserId)
      setSelectedUserId('')
      setShowAssignSection(false)
      fetchData() // Refresh the list
      alert('User assigned successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle remove user
  const handleRemoveUser = async (userId, userEmail) => {
    if (!window.confirm(`Remove "${userEmail}" from this restaurant?`)) {
      return
    }

    try {
      await removeUserFromRestaurant(restaurantId, userId)
      fetchData() // Refresh the list
      alert('User removed successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle create new user
  const handleCreateUser = async (e) => {
    e.preventDefault()
    setCreateError('')

    // Validate password match
    if (createFormData.password !== createFormData.confirmPassword) {
      setCreateError('Passwords do not match')
      return
    }

    // Validate password length
    if (createFormData.password.length < 8) {
      setCreateError('Password must be at least 8 characters')
      return
    }

    setCreateLoading(true)

    try {
      // Create user and assign to this restaurant
      await createUser({
        email: createFormData.email,
        password: createFormData.password,
        restaurant_ids: [restaurantId],
      })

      // Reset form
      setCreateFormData({
        email: '',
        password: '',
        confirmPassword: '',
      })
      setShowCreateModal(false)
      fetchData() // Refresh the list
      alert('User created and assigned successfully')
    } catch (err) {
      setCreateError(handleApiError(err))
    } finally {
      setCreateLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-2 text-muted">Loading admins...</p>
          </div>
        </CardBody>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardBody className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h4 className="mb-1">Manage Admins</h4>
              <p className="text-muted mb-0">Assign users to manage this restaurant</p>
            </div>
            <div className="d-flex gap-2">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => setShowAssignSection(!showAssignSection)}
              >
                <TbPlus className="me-1" />
                Assign Existing User
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowCreateModal(true)}
              >
                <TbUserPlus className="me-1" />
                Create New User
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Assign Existing User Section */}
          {showAssignSection && (
            <Card className="mb-3 border-primary">
              <CardBody>
                <h6 className="mb-3">Assign Existing User</h6>
                <Form.Select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="mb-3"
                >
                  <option value="">Select a user...</option>
                  {getUnassignedUsers().length === 0 ? (
                    <option disabled>No unassigned users available</option>
                  ) : (
                    getUnassignedUsers().map(user => (
                      <option key={user.id} value={user.id}>
                        {user.email}
                      </option>
                    ))
                  )}
                </Form.Select>
                <div className="d-flex gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={handleAssignUser}
                    disabled={!selectedUserId}
                  >
                    Assign User
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowAssignSection(false)
                      setSelectedUserId('')
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Current Admins Table */}
          <h6 className="mb-3">Current Admins ({assignedUsers.length})</h6>
          {assignedUsers.length === 0 ? (
            <Alert variant="info">
              No admins assigned to this restaurant yet. Assign a user or create a new one.
            </Alert>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Assigned Date</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignedUsers.map(user => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.email}</strong>
                      {user.restaurants && user.restaurants.length > 1 && (
                        <div>
                          <small className="text-muted">
                            Manages {user.restaurants.length} restaurants
                          </small>
                        </div>
                      )}
                    </td>
                    <td>{formatDate(user.created_at)}</td>
                    <td className="text-center">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveUser(user.id, user.email)}
                      >
                        <TbX className="me-1" />
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>

      {/* Create New User Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Admin User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {createError && (
            <Alert variant="danger" dismissible onClose={() => setCreateError('')}>
              {createError}
            </Alert>
          )}

          <Form onSubmit={handleCreateUser}>
            <FormGroup className="mb-3">
              <FormLabel>
                Email Address <span className="text-danger">*</span>
              </FormLabel>
              <FormControl
                type="email"
                placeholder="Enter email address"
                value={createFormData.email}
                onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
                required
                disabled={createLoading}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <FormLabel>
                Password <span className="text-danger">*</span>
              </FormLabel>
              <FormControl
                type="password"
                placeholder="Enter password"
                value={createFormData.password}
                onChange={(e) => setCreateFormData({ ...createFormData, password: e.target.value })}
                required
                minLength={8}
                disabled={createLoading}
              />
              <Form.Text className="text-muted">Minimum 8 characters</Form.Text>
            </FormGroup>

            <FormGroup className="mb-3">
              <FormLabel>
                Confirm Password <span className="text-danger">*</span>
              </FormLabel>
              <FormControl
                type="password"
                placeholder="Confirm password"
                value={createFormData.confirmPassword}
                onChange={(e) => setCreateFormData({ ...createFormData, confirmPassword: e.target.value })}
                required
                minLength={8}
                disabled={createLoading}
              />
            </FormGroup>

            <Alert variant="info">
              User will be automatically assigned to this restaurant after creation.
            </Alert>

            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={createLoading}>
                {createLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowCreateModal(false)
                  setCreateFormData({ email: '', password: '', confirmPassword: '' })
                  setCreateError('')
                }}
                disabled={createLoading}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default ManageAdmins
