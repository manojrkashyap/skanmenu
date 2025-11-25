/**
 * Companies List Page
 * Superadmin view to manage all companies
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { Card, Row, Col, Button, Badge, Form, InputGroup, Spinner, Alert, Container } from 'react-bootstrap'
import { TbSearch, TbPlus, TbChevronLeft, TbChevronRight, TbChevronsLeft, TbChevronsRight } from 'react-icons/tb'
import DT from 'datatables.net-bs5'
import DataTable from 'datatables.net-react'
import 'datatables.net-responsive'
import ReactDOMServer from 'react-dom/server'
import { getCompanies } from '@/services/companyService'
import { handleApiError } from '@/services/apiClient'
import PageBreadcrumb from '@/components/PageBreadcrumb'

const CompaniesList = () => {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  DataTable.use(DT)

  // Fetch companies
  const fetchCompanies = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCompanies({
        page: 1,
        limit: 10, // Maximum allowed by backend
        search: searchTerm,
        status: statusFilter,
      })

      setCompanies(data.items || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [searchTerm, statusFilter])

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  // DataTable columns configuration
  const columns = [
    {
      title: 'Company Name',
      data: 'name',
      render: (data, type, row) => {
        if (type === 'display') {
          return `<a href="/companies/${row.uid}" class="text-decoration-none"><strong>${data}</strong></a>`
        }
        return data
      },
    },
    {
      title: 'Company ID',
      data: 'unique_id',
      render: (data) => data || '-',
    },
    {
      title: 'Website',
      data: 'website_url',
      render: (data) => data ? `<a href="${data}" target="_blank" class="text-decoration-none">${data}</a>` : '-',
    },
    {
      title: 'Status',
      data: 'is_active',
      render: (data) => {
        if (data) {
          return '<span class="badge bg-success">Active</span>'
        }
        return '<span class="badge bg-danger">Inactive</span>'
      },
    },
    {
      title: 'Users',
      data: 'user_count',
      render: (data) => data || 0,
    },
    {
      title: 'Created Date',
      data: 'created_at',
      render: (data) => formatDate(data),
    },
  ]

  return (
    <Container fluid>
      <PageBreadcrumb title="Companies" subtitle="Accounts" />

      <Row className="justify-content-center">
        <Col xxl={12}>
          {/* Page Header */}
          <Row className="mb-3">
            <Col>
              <h4 className="mb-0">All Companies</h4>
              <p className="text-muted mb-0">Manage all companies and their accounts</p>
            </Col>
            <Col xs="auto">
              <Link to="/companies/onboard">
                <Button variant="primary">
                  <TbPlus className="me-1" />
                  Onboard Company
                </Button>
              </Link>
            </Col>
          </Row>

          {/* Filters */}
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
                      placeholder="Search by company name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={3}>
                  <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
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

          {/* Companies DataTable */}
          <Card>
            <Card.Body>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2 text-muted">Loading companies...</p>
                </div>
              ) : companies.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted mb-0">No companies found</p>
                </div>
              ) : (
                <DataTable
                  data={companies}
                  columns={columns}
                  options={{
                    responsive: true,
                    pageLength: 10,
                    lengthMenu: [10, 25, 50, 100],
                    order: [[5, 'desc']], // Sort by created date descending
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
                      <th>Company Name</th>
                      <th>Company ID</th>
                      <th>Website</th>
                      <th>Status</th>
                      <th>Users</th>
                      <th>Created Date</th>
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

export default CompaniesList
