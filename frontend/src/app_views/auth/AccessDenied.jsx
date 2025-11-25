/**
 * Access Denied Page
 * Shown when user's company is inactive
 */

import { Container, Card, Button } from 'react-bootstrap'
import { TbLock, TbMail } from 'react-icons/tb'
import { useNavigate, useLocation } from 'react-router'

const AccessDenied = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const message = location.state?.message || 'Your company account is inactive. Please contact your administrator.'

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light">
      <Container>
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-5 text-center">
                <div className="mb-4">
                  <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex p-4">
                    <TbLock size={64} className="text-danger" />
                  </div>
                </div>

                <h2 className="mb-3">Access Denied</h2>

                <p className="text-muted mb-4 fs-5">
                  {message}
                </p>

                <div className="d-grid gap-2">
                  <Button
                    variant="primary"
                    onClick={() => navigate('/login')}
                    className="py-2"
                  >
                    Back to Login
                  </Button>

                  <div className="mt-4 pt-4 border-top">
                    <p className="text-muted small mb-2">
                      <TbMail className="me-2" />
                      Need help?
                    </p>
                    <p className="text-muted small mb-0">
                      Contact your system administrator to activate your company account.
                    </p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  )
}

export default AccessDenied
