/**
 * Create User Page
 * Super admin creates restaurant admin users
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, Row, Alert, Spinner, Badge } from 'react-bootstrap'
import { TbX } from 'react-icons/tb'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { createUser } from '@/services/userService'
import { getRestaurants } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'

const CreateUser = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [restaurants, setRestaurants] = useState([])
  const [loadingRestaurants, setLoadingRestaurants] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    confirmPassword: '',
    restaurant_ids: [],
  })

  // Fetch restaurants for multi-select
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoadingRestaurants(true)
        const data = await getRestaurants({ skip: 0, limit: 100 })
        setRestaurants(data.items || [])
      } catch (err) {
        console.error('Failed to fetch restaurants:', err)
      } finally {
        setLoadingRestaurants(false)
      }
    }

    fetchRestaurants()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleRestaurantToggle = (restaurantId) => {
    setFormData(prev => {
      const isSelected = prev.restaurant_ids.includes(restaurantId)
      return {
        ...prev,
        restaurant_ids: isSelected
          ? prev.restaurant_ids.filter(id => id !== restaurantId)
          : [...prev.restaurant_ids, restaurantId]
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    // Validate password length
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      await createUser({
        email: formData.email,
        full_name: formData.full_name || null,
        password: formData.password,
        restaurant_ids: formData.restaurant_ids,
      })
      navigate('/admin/users')
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  const getSelectedRestaurantNames = () => {
    return restaurants
      .filter(r => formData.restaurant_ids.includes(r.id))
      .map(r => r.name)
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Create User" subtitle="Users" />

      <Row className="justify-content-center">
        <Col xxl={8} lg={10}>
          <Card>
            <CardBody className="p-4">
              <h4 className="mb-4">User Information</h4>

              {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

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
                      <Form.Text className="text-muted">
                        User will use this email to login
                      </Form.Text>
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

                  <Col lg={6}>
                    <FormGroup>
                      <FormLabel>
                        Password <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                        disabled={loading}
                      />
                      <Form.Text className="text-muted">
                        Minimum 8 characters
                      </Form.Text>
                    </FormGroup>
                  </Col>

                  <Col lg={6}>
                    <FormGroup>
                      <FormLabel>
                        Confirm Password <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        minLength={8}
                        disabled={loading}
                      />
                    </FormGroup>
                  </Col>

                  <Col lg={12}>
                    <FormGroup>
                      <FormLabel>Assign to Restaurants (Optional)</FormLabel>

                      {loadingRestaurants ? (
                        <div className="text-center py-3">
                          <Spinner animation="border" size="sm" variant="primary" />
                          <span className="ms-2 text-muted">Loading restaurants...</span>
                        </div>
                      ) : restaurants.length === 0 ? (
                        <Alert variant="info">
                          No restaurants available. Create a restaurant first.
                        </Alert>
                      ) : (
                        <>
                          <div className="border rounded p-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {restaurants.map(restaurant => (
                              <Form.Check
                                key={restaurant.id}
                                type="checkbox"
                                id={`restaurant-${restaurant.id}`}
                                label={
                                  <div>
                                    <strong>{restaurant.name}</strong>
                                    <small className="text-muted ms-2">({restaurant.restaurant_type})</small>
                                  </div>
                                }
                                checked={formData.restaurant_ids.includes(restaurant.id)}
                                onChange={() => handleRestaurantToggle(restaurant.id)}
                                disabled={loading}
                                className="mb-2"
                              />
                            ))}
                          </div>

                          {formData.restaurant_ids.length > 0 && (
                            <div className="mt-2">
                              <small className="text-muted">Selected: </small>
                              <div className="d-flex flex-wrap gap-2 mt-1">
                                {getSelectedRestaurantNames().map(name => (
                                  <Badge key={name} bg="primary" className="d-flex align-items-center gap-1">
                                    {name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <Form.Text className="text-muted">
                            User can be assigned to multiple restaurants. Leave empty to assign later.
                          </Form.Text>
                        </>
                      )}
                    </FormGroup>
                  </Col>

                  <Col lg={12} className="mt-4">
                    <div className="d-flex gap-2">
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={loading || loadingRestaurants}
                      >
                        {loading ? (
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
      </Row>
    </Container>
  )
}

export default CreateUser
