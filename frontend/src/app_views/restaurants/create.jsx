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
    restaurant_type: 'veg',
    logo: null,
  })
  const [logoPreview, setLogoPreview] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLogoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        logo: file
      }))
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Create FormData for file upload
      const submitData = new FormData()
      submitData.append('name', formData.name)
      submitData.append('restaurant_type', formData.restaurant_type)
      if (formData.logo) {
        submitData.append('logo', formData.logo)
      }

      const newRestaurant = await createRestaurant(submitData)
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

                  <Col lg={12}>
                    <FormGroup>
                      <FormLabel>Restaurant Logo</FormLabel>
                      <FormControl
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        disabled={loading}
                      />
                      <Form.Text className="text-muted">
                        Upload restaurant logo (optional)
                      </Form.Text>
                      {logoPreview && (
                        <div className="mt-3">
                          <img
                            src={logoPreview}
                            alt="Logo preview"
                            style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }}
                            className="border rounded p-2"
                          />
                        </div>
                      )}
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
