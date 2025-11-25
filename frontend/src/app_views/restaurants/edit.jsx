/**
 * Edit Restaurant Page
 */

import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, FormSelect, FormCheck, Row, Alert, Spinner } from 'react-bootstrap'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { getRestaurantById, updateRestaurant } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'
import ManageAdmins from './components/ManageAdmins'

const EditRestaurant = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    restaurant_type: 'veg',
    is_active: true,
    logo: null,
  })
  const [currentLogo, setCurrentLogo] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)

  // Fetch restaurant data
  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        setLoading(true)
        const restaurant = await getRestaurantById(id)
        setFormData({
          name: restaurant.name,
          restaurant_type: restaurant.restaurant_type,
          is_active: restaurant.is_active,
          logo: null,
        })
        setCurrentLogo(restaurant.logo)
      } catch (err) {
        setError(handleApiError(err))
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurant()
  }, [id])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
    setSaving(true)

    try {
      // Create FormData for file upload
      const submitData = new FormData()
      submitData.append('name', formData.name)
      submitData.append('restaurant_type', formData.restaurant_type)
      submitData.append('is_active', formData.is_active)
      if (formData.logo) {
        submitData.append('logo', formData.logo)
      }

      await updateRestaurant(id, submitData)
      navigate('/admin/restaurants')
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Container fluid>
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading restaurant...</p>
        </div>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Edit Restaurant" subtitle="Restaurants" />

      <Row className="justify-content-center">
        <Col xxl={8} lg={10}>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Card className="mb-3">
            <CardBody className="p-4">
              <h4 className="mb-4">Restaurant Information</h4>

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
                        disabled={saving}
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
                        disabled={saving}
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
                      {currentLogo && !logoPreview && (
                        <div className="mb-3">
                          <p className="text-muted small mb-2">Current Logo:</p>
                          <img
                            src={currentLogo}
                            alt="Current logo"
                            style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }}
                            className="border rounded p-2"
                          />
                        </div>
                      )}
                      <FormControl
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        disabled={saving}
                      />
                      <Form.Text className="text-muted">
                        Upload new logo to replace current one (optional)
                      </Form.Text>
                      {logoPreview && (
                        <div className="mt-3">
                          <p className="text-muted small mb-2">New Logo Preview:</p>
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

                  <Col lg={12}>
                    <FormGroup>
                      <FormCheck
                        type="checkbox"
                        id="is_active"
                        name="is_active"
                        label="Active (restaurant visible to customers)"
                        checked={formData.is_active}
                        onChange={handleChange}
                        disabled={saving}
                      />
                    </FormGroup>
                  </Col>

                  <Col lg={12} className="mt-4">
                    <div className="d-flex gap-2">
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Saving...
                          </>
                        ) : (
                          'Save Changes'
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => navigate('/admin/restaurants')}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Form>
            </CardBody>
          </Card>

          {/* Manage Admins Section */}
          <ManageAdmins restaurantId={id} />
        </Col>
      </Row>
    </Container>
  )
}

export default EditRestaurant
