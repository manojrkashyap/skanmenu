/**
 * Company Details Page
 * Superadmin view to see company information (read-only for now)
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Spinner,
  Alert,
  Table,
  ProgressBar,
} from 'react-bootstrap'
import {
  TbArrowLeft,
  TbEdit,
  TbTrash,
  TbUsers,
  TbPower,
  TbBuilding,
  TbWorld,
  TbMail,
  TbMailCheck,
  TbMailX,
  TbCalendar,
  TbUser,
  TbShieldCheck,
} from 'react-icons/tb'
import { getCompanyById, getCompanyStats, deleteCompany, toggleCompanyStatus } from '@/services/companyService'
import { handleApiError } from '@/services/apiClient'
import PageBreadcrumb from '@/components/PageBreadcrumb'

const CompanyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [company, setCompany] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [emailConfigured, setEmailConfigured] = useState(false)

  // Fetch company details
  const fetchCompanyDetails = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch company details
      const companyData = await getCompanyById(id)
      setCompany(companyData)

      // Fetch company stats
      const statsData = await getCompanyStats(id)
      setStats(statsData)

      // Check if company has email settings configured
      // Note: We can't directly call the email-settings endpoint as superadmin
      // But we can infer from company data or add a flag in the future
      setEmailConfigured(false) // TODO: Add endpoint to check this for superadmin
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanyDetails()
  }, [id])

  // Delete company
  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${company.name}"? This action cannot be undone and will delete all users.`)) {
      return
    }

    try {
      await deleteCompany(id)
      navigate('/companies')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Toggle company status
  const handleToggleStatus = async () => {
    if (!confirm(`Are you sure you want to ${company.is_active ? 'deactivate' : 'activate'} this company?`)) {
      return
    }

    try {
      await toggleCompanyStatus(id, !company.is_active)
      fetchCompanyDetails()
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Company Details" subtitle="Accounts" />
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading company details...</p>
        </div>
      </Container>
    )
  }

  if (error) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Company Details" subtitle="Accounts" />
        <Alert variant="danger">
          {error}
          <div className="mt-3">
            <Button variant="outline-danger" size="sm" onClick={() => navigate('/companies')}>
              <TbArrowLeft className="me-1" />
              Back to Companies
            </Button>
          </div>
        </Alert>
      </Container>
    )
  }

  if (!company) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Company Details" subtitle="Accounts" />
        <Alert variant="warning">Company not found</Alert>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Company Details" subtitle="Accounts" />

      <Row className="justify-content-center">
        <Col xxl={12}>
          {/* Page Header */}
          <Row className="mb-3 align-items-center">
            <Col>
              <Button variant="outline-secondary" size="sm" onClick={() => navigate('/companies')}>
                <TbArrowLeft className="me-1" />
                Back to Companies
              </Button>
            </Col>
            <Col xs="auto">
              <div className="d-flex gap-2">
                <Button variant="outline-primary" size="sm" onClick={() => navigate(`/companies/${id}/users`)}>
                  <TbUsers className="me-1" />
                  Manage Users
                </Button>
                <Button
                  variant={company.is_active ? 'outline-warning' : 'outline-success'}
                  size="sm"
                  onClick={handleToggleStatus}
                >
                  <TbPower className="me-1" />
                  {company.is_active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button variant="outline-danger" size="sm" onClick={handleDelete}>
                  <TbTrash className="me-1" />
                  Delete
                </Button>
              </div>
            </Col>
          </Row>

          {/* Company Information Card */}
          <Card className="mb-3">
            <Card.Header>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <TbBuilding className="fs-4 me-2" />
                  <h5 className="mb-0">Company Information</h5>
                </div>
                <Badge bg={company.is_active ? 'success' : 'danger'}>
                  {company.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <Table borderless size="sm">
                    <tbody>
                      <tr>
                        <td className="text-muted" style={{ width: '40%' }}>
                          <strong>Company Name:</strong>
                        </td>
                        <td>{company.name}</td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Company ID:</strong>
                        </td>
                        <td>
                          <code>{company.unique_id}</code>
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Website URL:</strong>
                        </td>
                        <td>
                          {company.website_url ? (
                            <a href={company.website_url} target="_blank" rel="noopener noreferrer">
                              <TbWorld className="me-1" />
                              {company.website_url}
                            </a>
                          ) : (
                            <span className="text-muted">Not configured</span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Logo:</strong>
                        </td>
                        <td>
                          {company.logo ? (
                            <img
                              src={company.logo}
                              alt={company.name}
                              style={{ maxHeight: '50px', maxWidth: '150px' }}
                              className="img-thumbnail"
                            />
                          ) : (
                            <span className="text-muted">Not uploaded</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </Col>
                <Col md={6}>
                  <Table borderless size="sm">
                    <tbody>
                      <tr>
                        <td className="text-muted" style={{ width: '40%' }}>
                          <strong>Total Users:</strong>
                        </td>
                        <td>
                          <Badge bg="primary" pill>
                            {company.user_count || 0}
                          </Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Email Configured:</strong>
                        </td>
                        <td>
                          {emailConfigured ? (
                            <span className="text-success">
                              <TbMailCheck className="me-1" />
                              Configured
                            </span>
                          ) : (
                            <span className="text-warning">
                              <TbMailX className="me-1" />
                              Not Configured
                            </span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Created Date:</strong>
                        </td>
                        <td>
                          <TbCalendar className="me-1" />
                          {formatDate(company.created_at)}
                        </td>
                      </tr>
                      <tr>
                        <td className="text-muted">
                          <strong>Last Updated:</strong>
                        </td>
                        <td>
                          <TbCalendar className="me-1" />
                          {formatDate(company.updated_at)}
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Statistics Card */}
          {stats && (
            <Card className="mb-3">
              <Card.Header>
                <div className="d-flex align-items-center">
                  <TbUsers className="fs-4 me-2" />
                  <h5 className="mb-0">User Statistics</h5>
                </div>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={3}>
                    <div className="text-center p-3 border rounded">
                      <h3 className="mb-1 text-primary">{stats.total_users}</h3>
                      <p className="text-muted mb-0 small">Total Users</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 border rounded">
                      <h3 className="mb-1 text-success">{stats.active_users}</h3>
                      <p className="text-muted mb-0 small">Active Users</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 border rounded">
                      <h3 className="mb-1 text-danger">{stats.inactive_users}</h3>
                      <p className="text-muted mb-0 small">Inactive Users</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 border rounded">
                      <h3 className="mb-1 text-info">{stats.admin_users}</h3>
                      <p className="text-muted mb-0 small">Admin Users</p>
                    </div>
                  </Col>
                </Row>

                <Row className="mt-4">
                  <Col md={6}>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted small">Active vs Inactive</span>
                        <span className="small">
                          {stats.total_users > 0
                            ? Math.round((stats.active_users / stats.total_users) * 100)
                            : 0}
                          % Active
                        </span>
                      </div>
                      <ProgressBar>
                        <ProgressBar
                          variant="success"
                          now={stats.total_users > 0 ? (stats.active_users / stats.total_users) * 100 : 0}
                          label={`${stats.active_users}`}
                        />
                        <ProgressBar
                          variant="danger"
                          now={stats.total_users > 0 ? (stats.inactive_users / stats.total_users) * 100 : 0}
                          label={`${stats.inactive_users}`}
                        />
                      </ProgressBar>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted small">Admin vs Regular</span>
                        <span className="small">
                          {stats.total_users > 0
                            ? Math.round((stats.admin_users / stats.total_users) * 100)
                            : 0}
                          % Admins
                        </span>
                      </div>
                      <ProgressBar>
                        <ProgressBar
                          variant="info"
                          now={stats.total_users > 0 ? (stats.admin_users / stats.total_users) * 100 : 0}
                          label={`${stats.admin_users}`}
                        />
                        <ProgressBar
                          variant="secondary"
                          now={stats.total_users > 0 ? (stats.regular_users / stats.total_users) * 100 : 0}
                          label={`${stats.regular_users}`}
                        />
                      </ProgressBar>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}

          {/* Users List Preview */}
          {company.users && company.users.length > 0 && (
            <Card>
              <Card.Header>
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <TbUser className="fs-4 me-2" />
                    <h5 className="mb-0">Company Users</h5>
                  </div>
                  <Link to={`/companies/${id}/users`}>
                    <Button variant="outline-primary" size="sm">
                      View All Users
                    </Button>
                  </Link>
                </div>
              </Card.Header>
              <Card.Body>
                <Table striped hover responsive>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {company.users.slice(0, 5).map((user) => (
                      <tr key={user.uid}>
                        <td>
                          <div className="d-flex align-items-center">
                            {user.is_staff && <TbShieldCheck className="text-info me-2" title="Admin" />}
                            {user.full_name}
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <Badge bg={user.is_staff ? 'info' : 'secondary'}>
                            {user.is_staff ? 'Admin' : 'Regular'}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={user.is_active ? 'success' : 'danger'}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>{new Date(user.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {company.users.length > 5 && (
                  <div className="text-center mt-3">
                    <Link to={`/companies/${id}/users`}>
                      <Button variant="outline-primary" size="sm">
                        View All {company.users.length} Users
                      </Button>
                    </Link>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  )
}

export default CompanyDetails
