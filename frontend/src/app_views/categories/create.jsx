/**
 * Create Category Page
 */

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, FormCheck, Row, Alert, Spinner } from 'react-bootstrap'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { createCategory } from '@/services/categoryService'
import { handleApiError } from '@/services/apiClient'

const CreateCategory = () => {
  const navigate = useNavigate()
  const { restaurantId } = useParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_active: true,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await createCategory(restaurantId, formData)
      navigate(`/admin/restaurant/${restaurantId}/categories`)
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Add Category" subtitle="Categories" />

      <Row className="justify-content-center">
        <Col xxl={8} lg={10}>
          <Card>
            <CardBody className="p-4">
              <h4 className="mb-4">Category Information</h4>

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
                        Category Name <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="text"
                        name="name"
                        placeholder="Enter category name (e.g., Appetizers, Main Course)"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />
                    </FormGroup>
                  </Col>

                  <Col lg={12}>
                    <FormGroup>
                      <FormLabel>Description</FormLabel>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="description"
                        placeholder="Enter category description (optional)"
                        value={formData.description}
                        onChange={handleChange}
                        disabled={loading}
                      />
                    </FormGroup>
                  </Col>

                  <Col lg={12}>
                    <FormGroup>
                      <FormCheck
                        type="checkbox"
                        id="is_active"
                        name="is_active"
                        label="Active (category visible in menu)"
                        checked={formData.is_active}
                        onChange={handleChange}
                        disabled={loading}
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
                            Creating...
                          </>
                        ) : (
                          'Add Category'
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => navigate(`/admin/restaurant/${restaurantId}/categories`)}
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

export default CreateCategory
