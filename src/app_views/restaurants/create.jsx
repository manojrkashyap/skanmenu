/**
 * Create Restaurant Page
 */

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, FormSelect, Row, Alert, Spinner } from 'react-bootstrap'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { createRestaurant } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'

const CreateRestaurant = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    restaurant_type: 'veg',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Auto-generate slug from name
    if (name === 'name') {
      const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      setFormData(prev => ({
        ...prev,
        slug
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const newRestaurant = await createRestaurant(formData)
      navigate(`/admin/restaurants`)
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Create Restaurant" subtitle="Restaurants" />

      <Row className="justify-content-center">
        <Col xxl={8} lg={10}>
          <Card>
            <CardBody className="p-4">
              <h4 className="mb-4">Restaurant Information</h4>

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
                        Restaurant Name <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="text"
                        name="name"
                        placeholder="Enter restaurant name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />
                    </FormGroup>
                  </Col>

                  <Col lg={12}>
                    <FormGroup>
                      <FormLabel>
                        Slug <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="text"
                        name="slug"
                        placeholder="restaurant-slug"
                        value={formData.slug}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />
                      <Form.Text className="text-muted">
                        This will be used in the URL: /menu/{formData.slug || 'restaurant-slug'}
                      </Form.Text>
                    </FormGroup>
                  </Col>

                  <Col lg={12}>
                    <FormGroup>
                      <FormLabel>
                        Restaurant Type <span className="text-danger">*</span>
                      </FormLabel>
                      <FormSelect
                        name="restaurant_type"
                        value={formData.restaurant_type}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      >
                        <option value="veg">Veg</option>
                        <option value="non-veg">Non-Veg</option>
                      </FormSelect>
                      <Form.Text className="text-muted">
                        Veg restaurants will show food type filter (Veg/Non-Veg/Egg) on menu
                      </Form.Text>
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
                            Creating...
                          </>
                        ) : (
                          'Create Restaurant'
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => navigate('/admin/restaurants')}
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

export default CreateRestaurant
