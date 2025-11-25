/**
 * Company Onboarding Page
 * Create new company with admin user (Superadmin only)
 * Password is auto-generated, logo and website will be added by admin later
 */

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, Row, Col, Button, Form, Alert, Container, Spinner, InputGroup } from 'react-bootstrap'
import { TbBuilding, TbMail, TbUser, TbArrowLeft, TbCheck, TbCopy, TbEye, TbEyeOff, TbInfoCircle } from 'react-icons/tb'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { createCompany } from '@/services/companyService'
import { handleApiError } from '@/services/apiClient'

const CompanyOnboard = () => {
  const navigate = useNavigate()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    admin_email: '',
    admin_full_name: '',
  })

  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [validated, setValidated] = useState(false)
  const [createdCompany, setCreatedCompany] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState(false)

  // Copy password to clipboard
  const copyPassword = () => {
    if (createdCompany?.admin_password) {
      navigator.clipboard.writeText(createdCompany.admin_password)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Validate form
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Company name is required')
      return false
    }

    if (!formData.admin_email.trim()) {
      setError('Admin email is required')
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.admin_email)) {
      setError('Please enter a valid email address')
      return false
    }

    if (!formData.admin_full_name.trim()) {
      setError('Admin full name is required')
      return false
    }

    return true
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setValidated(true)

    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)

      const payload = {
        name: formData.name.trim(),
        admin_email: formData.admin_email.trim(),
        admin_full_name: formData.admin_full_name.trim(),
      }

      const response = await createCompany(payload)
      setCreatedCompany(response)
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  // Handle cancel
  const handleCancel = () => {
    if (confirm('Are you sure you want to cancel? All entered data will be lost.')) {
      navigate('/companies')
    }
  }

  // If company was successfully created, show success screen
  if (createdCompany) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Company Onboarded" subtitle="Companies" />

        <Row className="justify-content-center">
          <Col xxl={8} xl={10}>
            <Card className="border-success">
              <Card.Body className="p-4">
                <div className="text-center mb-4">
                  <div className="avatar-lg bg-success-subtle text-success rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center">
                    <TbCheck size={48} />
                  </div>
                  <h3 className="text-success mb-2">Company Successfully Onboarded!</h3>
                  <p className="text-muted">
                    {createdCompany.name} has been created with Company ID: <strong>{createdCompany.unique_id}</strong>
                  </p>
                </div>

                <Alert variant="warning" className="mb-4">
                  <div className="d-flex">
                    <TbInfoCircle size={24} className="me-2 flex-shrink-0" />
                    <div>
                      <strong>Important:</strong> Save the admin credentials below. The admin will need to change their
                      password on first login. The company admin can add logo and website URL from their account settings.
                    </div>
                  </div>
                </Alert>

                <Card className="bg-light mb-4">
                  <Card.Body>
                    <h5 className="mb-3">Admin Credentials</h5>

                    <Row className="g-3">
                      <Col md={12}>
                        <Form.Label className="fw-semibold">Admin Email</Form.Label>
                        <InputGroup>
                          <Form.Control value={createdCompany.admin_email} readOnly />
                          <Button
                            variant="outline-secondary"
                            onClick={() => navigator.clipboard.writeText(createdCompany.admin_email)}
                          >
                            <TbCopy />
                          </Button>
                        </InputGroup>
                      </Col>

                      <Col md={12}>
                        <Form.Label className="fw-semibold">Temporary Password</Form.Label>
                        <InputGroup>
                          <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            value={createdCompany.admin_password}
                            readOnly
                          />
                          <Button variant="outline-secondary" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <TbEyeOff /> : <TbEye />}
                          </Button>
                          <Button variant="outline-secondary" onClick={copyPassword}>
                            <TbCopy />
                          </Button>
                        </InputGroup>
                        {copied && <small className="text-success">Copied to clipboard!</small>}
                      </Col>
                    </Row>

                    <Alert variant="info" className="mt-3 mb-0">
                      <small>
                        <strong>Note:</strong> The admin must change this password on first login for security.
                      </small>
                    </Alert>
                  </Card.Body>
                </Card>

                <div className="d-flex justify-content-center gap-2">
                  <Button variant="outline-primary" onClick={() => setCreatedCompany(null)}>
                    Onboard Another Company
                  </Button>
                  <Button variant="primary" onClick={() => navigate('/companies')}>
                    Go to Companies List
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    )
  }

  // Show onboarding form
  return (
    <Container fluid>
      <PageBreadcrumb title="Onboard Company" subtitle="Companies" />

      <Row className="justify-content-center">
        <Col xxl={8} xl={10}>
          <div className="mb-4">
            <Button variant="link" className="text-muted p-0 mb-2" onClick={() => navigate('/companies')}>
              <TbArrowLeft className="me-1" />
              Back to Companies
            </Button>
            <h4 className="mb-1">Onboard New Company</h4>
            <p className="text-muted mb-0">Create a new company account with an admin user</p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            <Card className="mb-3">
              <Card.Body>
                <h5 className="card-title mb-3">
                  <TbBuilding className="me-2" />
                  Company Information
                </h5>

                <Row className="g-3">
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>
                        Company Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        placeholder="Enter company name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        isInvalid={validated && !formData.name.trim()}
                      />
                      <Form.Control.Feedback type="invalid">Company name is required</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Alert variant="info" className="mt-3 mb-0">
                  <small>
                    <TbInfoCircle className="me-1" />
                    <strong>Note:</strong> Logo and website URL will be added by the company admin from their account
                    settings after they log in.
                  </small>
                </Alert>
              </Card.Body>
            </Card>

            <Card className="mb-3">
              <Card.Body>
                <h5 className="card-title mb-3">
                  <TbUser className="me-2" />
                  Admin User Details
                </h5>

                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>
                        Admin Full Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="admin_full_name"
                        placeholder="Enter admin full name"
                        value={formData.admin_full_name}
                        onChange={handleChange}
                        required
                        isInvalid={validated && !formData.admin_full_name.trim()}
                      />
                      <Form.Control.Feedback type="invalid">Admin full name is required</Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>
                        <TbMail className="me-1" />
                        Admin Email <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="email"
                        name="admin_email"
                        placeholder="admin@example.com"
                        value={formData.admin_email}
                        onChange={handleChange}
                        required
                        isInvalid={validated && !formData.admin_email.trim()}
                      />
                      <Form.Control.Feedback type="invalid">Valid admin email is required</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Alert variant="info" className="mt-3 mb-0">
                  <small>
                    <TbInfoCircle className="me-1" />
                    <strong>Automatic Password:</strong> A secure password will be generated automatically and displayed
                    after company creation. The admin must change it on first login.
                  </small>
                </Alert>
              </Card.Body>
            </Card>

            <Card>
              <Card.Body>
                <div className="d-flex justify-content-end gap-2">
                  <Button variant="light" onClick={handleCancel} disabled={loading}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" className="me-2" />
                        Creating Company...
                      </>
                    ) : (
                      <>
                        <TbCheck className="me-1" />
                        Create Company
                      </>
                    )}
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Form>
        </Col>
      </Row>
    </Container>
  )
}

export default CompanyOnboard
