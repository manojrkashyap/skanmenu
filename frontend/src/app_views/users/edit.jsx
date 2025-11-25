/**
 * Edit User Page
 * Super admin edits restaurant admin users
 */

import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, Row, Alert, Spinner, Badge, Table } from 'react-bootstrap'
import { TbX, TbPlus } from 'react-icons/tb'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { getUserById, updateUser, getUserRestaurants, assignUserToRestaurant, removeUserFromRestaurant } from '@/services/userService'
import { getRestaurants } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'

const EditUser = () => {
  const navigate = useNavigate()
  const { id: userId } = useParams()
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [assignedRestaurants, setAssignedRestaurants] = useState([])
  const [allRestaurants, setAllRestaurants] = useState([])
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedRestaurantToAdd, setSelectedRestaurantToAdd] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    confirmPassword: '',
  })

  // Fetch user data and restaurants
  useEffect(() => {
    const fetchData = async () => {
      try {
        setFetchLoading(true)
        setError('')

        // Fetch user details
        const userData = await getUserById(userId)
        setUser(userData)
        setFormData({
          email: userData.email,
          full_name: userData.full_name || '',
          password: '',
          confirmPassword: '',
        })
        setAssignedRestaurants(userData.restaurants || [])

        // Fetch all restaurants
        const restaurantsData = await getRestaurants({ skip: 0, limit: 100 })
        setAllRestaurants(restaurantsData.items || [])
      } catch (err) {
        setError(handleApiError(err))
      } finally {
        setFetchLoading(false)
      }
    }

    fetchData()
  }, [userId])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validate password match if password is provided
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    // Validate password length if provided
    if (formData.password && formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      const updateData = {
        email: formData.email,
        full_name: formData.full_name || null,
      }

      // Only include password if it's provided
      if (formData.password) {
        updateData.password = formData.password
      }

      await updateUser(userId, updateData)
      navigate('/admin/users')
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveRestaurant = async (restaurantId, restaurantName) => {
    if (!window.confirm(`Remove user from "${restaurantName}"?`)) {
      return
    }

    try {
      await removeUserFromRestaurant(restaurantId, userId)
      // Refresh assigned restaurants
      setAssignedRestaurants(prev => prev.filter(r => r.id !== restaurantId))
      alert('Restaurant assignment removed successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  const handleAddRestaurant = async () => {
    if (!selectedRestaurantToAdd) {
      alert('Please select a restaurant')
      return
    }

    try {
      await assignUserToRestaurant(selectedRestaurantToAdd, userId)

      // Add to assigned list
      const restaurant = allRestaurants.find(r => r.id === selectedRestaurantToAdd)
      if (restaurant) {
        setAssignedRestaurants(prev => [...prev, restaurant])
      }

      setSelectedRestaurantToAdd('')
      setShowAssignModal(false)
      alert('Restaurant assigned successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  const getUnassignedRestaurants = () => {
    const assignedIds = assignedRestaurants.map(r => r.id)
    return allRestaurants.filter(r => !assignedIds.includes(r.id))
  }

  if (fetchLoading) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Edit User" subtitle="Users" />
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading user...</p>
        </div>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Edit User" subtitle="Users" />

      <Row className="justify-content-center">
        <Col xxl={10} lg={12}>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Row className="g-3">
            {/* User Details Card */}
            <Col lg={6}>
              <Card>
                <CardBody className="p-4">
                  <h4 className="mb-4">User Information</h4>

                  <Form onSubmit={handleSubmit}>
                    <Row className="g-3">
                      <Col lg={12}>
                        <FormGroup>
                          <FormLabel>
                            Email Address <span className="text-danger">*</span>
                          </FormLabel>
                          <FormControl
                            type="email"
                            name="email"
                            placeholder="Enter email address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            disabled={loading}
                          />
                        </FormGroup>
                      </Col>

                      <Col lg={12}>
                        <FormGroup>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl
                            type="text"
                            name="full_name"
                            placeholder="Enter full name"
                            value={formData.full_name}
                            onChange={handleChange}
                            disabled={loading}
                          />
                          <Form.Text className="text-muted">
                            Optional: Display name for the user
                          </Form.Text>
                        </FormGroup>
                      </Col>

                      <Col lg={12}>
                        <FormGroup>
                          <FormLabel>New Password (Optional)</FormLabel>
                          <FormControl
                            type="password"
                            name="password"
                            placeholder="Leave empty to keep current password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            disabled={loading}
                          />
                          <Form.Text className="text-muted">
                            Minimum 8 characters. Leave empty to keep current password.
                          </Form.Text>
                        </FormGroup>
                      </Col>

                      <Col lg={12}>
                        <FormGroup>
                          <FormLabel>Confirm New Password</FormLabel>
                          <FormControl
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm new password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            minLength={8}
                            disabled={loading || !formData.password}
                          />
                        </FormGroup>
                      </Col>

                      <Col lg={12} className="mt-4">
                        <div className="d-flex gap-2">
                          <Button
                            variant="primary"
                            type="submit"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                Updating...
                              </>
                            ) : (
                              'Update User'
                            )}
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => navigate('/admin/users')}
                            disabled={loading}
                          >
                            Cancel
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Form>
                </CardBody>
              </Card>
            </Col>

            {/* Assigned Restaurants Card */}
            <Col lg={6}>
              <Card>
                <CardBody className="p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">Assigned Restaurants</h4>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowAssignModal(!showAssignModal)}
                    >
                      <TbPlus className="me-1" />
                      Assign Restaurant
                    </Button>
                  </div>

                  {/* Assign Restaurant Section */}
                  {showAssignModal && (
                    <Card className="mb-3 border-primary">
                      <CardBody>
                        <h6>Assign to Restaurant</h6>
                        <Form.Select
                          value={selectedRestaurantToAdd}
                          onChange={(e) => setSelectedRestaurantToAdd(e.target.value)}
                          className="mb-2"
                        >
                          <option value="">Select a restaurant...</option>
                          {getUnassignedRestaurants().map(restaurant => (
                            <option key={restaurant.id} value={restaurant.id}>
                              {restaurant.name} ({restaurant.restaurant_type})
                            </option>
                          ))}
                        </Form.Select>
                        <div className="d-flex gap-2">
                          <Button
                            variant="success"
                            size="sm"
                            onClick={handleAddRestaurant}
                            disabled={!selectedRestaurantToAdd}
                          >
                            Assign
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setShowAssignModal(false)
                              setSelectedRestaurantToAdd('')
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </CardBody>
                    </Card>
                  )}

                  {/* Assigned Restaurants List */}
                  {assignedRestaurants.length === 0 ? (
                    <Alert variant="info">
                      User is not assigned to any restaurants yet.
                    </Alert>
                  ) : (
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>Restaurant Name</th>
                          <th>Type</th>
                          <th className="text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assignedRestaurants.map(restaurant => (
                          <tr key={restaurant.id}>
                            <td>
                              <strong>{restaurant.name}</strong>
                            </td>
                            <td>
                              <Badge bg={restaurant.restaurant_type === 'veg' ? 'success' : 'danger'}>
                                {restaurant.restaurant_type}
                              </Badge>
                            </td>
                            <td className="text-center">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleRemoveRestaurant(restaurant.id, restaurant.name)}
                              >
                                <TbX />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  )
}

export default EditUser
