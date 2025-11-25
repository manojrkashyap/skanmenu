/**
 * Restaurant Admin Dashboard
 * Shows key statistics for the restaurant
 */

import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap'
import { TbCategory, TbBowl, TbQrcode, TbDownload } from 'react-icons/tb'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { getRestaurantStats } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'

const RestaurantDashboard = () => {
  const { restaurantId } = useParams()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadingQr, setDownloadingQr] = useState(false)

  const handleDownloadQr = async () => {
    try {
      setDownloadingQr(true)
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
      const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/qr-code`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to download QR code')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${stats?.restaurant_name || 'restaurant'}_menu_qr.png`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Error downloading QR code:', err)
      alert('Failed to download QR code. Please try again.')
    } finally {
      setDownloadingQr(false)
    }
  }

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const data = await getRestaurantStats(restaurantId)
        setStats(data)
      } catch (err) {
        setError(handleApiError(err))
      } finally {
        setLoading(false)
      }
    }

    if (restaurantId) {
      fetchStats()
    }
  }, [restaurantId])

  if (loading) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Dashboard" subtitle={stats?.restaurant_name || 'Restaurant'} />
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading dashboard...</p>
        </div>
      </Container>
    )
  }

  if (error) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Dashboard" subtitle="Restaurant" />
        <Alert variant="danger">{error}</Alert>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Dashboard" subtitle={stats?.restaurant_name || 'Restaurant'} />

      <Row className="g-3">
        {/* Category Count Card */}
        <Col md={6} lg={4}>
          <Link to={`/admin/restaurant/${restaurantId}/categories`} className="text-decoration-none">
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body>
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0">
                    <div
                      className="bg-primary bg-opacity-10 rounded-3 p-3"
                      style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <TbCategory size={32} className="text-primary" />
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6 className="text-muted mb-1">Total Categories</h6>
                    <h2 className="mb-0 fw-bold">{stats?.category_count || 0}</h2>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Link>
        </Col>

        {/* Total Menu Items Card */}
        <Col md={6} lg={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div
                    className="bg-success bg-opacity-10 rounded-3 p-3"
                    style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <TbBowl size={32} className="text-success" />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Total Menu Items</h6>
                  <h2 className="mb-0 fw-bold">{stats?.total_items || 0}</h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Download QR Code Card */}
        <Col md={6} lg={4}>
          <Card
            className="h-100 border-0 shadow-sm hover-shadow cursor-pointer"
            onClick={handleDownloadQr}
            style={{ cursor: downloadingQr ? 'wait' : 'pointer' }}
          >
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div
                    className="bg-info bg-opacity-10 rounded-3 p-3"
                    style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {downloadingQr ? (
                      <Spinner animation="border" size="sm" className="text-info" />
                    ) : (
                      <TbQrcode size={32} className="text-info" />
                    )}
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Menu QR Code</h6>
                  <div className="d-flex align-items-center gap-1">
                    <TbDownload size={20} className="text-info" />
                    <span className="text-info fw-semibold">
                      {downloadingQr ? 'Downloading...' : 'Download'}
                    </span>
                  </div>
                  <small className="text-muted">1024 × 1024 PNG</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <style>{`
        .hover-shadow:hover {
          box-shadow: 0 .5rem 1rem rgba(0,0,0,.15) !important;
          transition: box-shadow 0.3s ease-in-out;
        }
      `}</style>
    </Container>
  )
}

export default RestaurantDashboard
