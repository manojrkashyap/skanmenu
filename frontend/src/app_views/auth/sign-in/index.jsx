import { useState } from 'react';
import AppLogo from '@/components/AppLogo';
import { author, currentYear } from '@/helpers';
import { Link, useNavigate } from 'react-router';
import { Button, Card, Col, Container, Form, FormControl, FormLabel, Row, Alert } from 'react-bootstrap';
import PageMetaData from '@/components/PageMetaData';
import { useAuth } from '@/contexts/AuthContext';

const Page = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password');
      return;
    }

    // Attempt login
    const result = await login(formData.email, formData.password);

    if (result.success) {
      // Get user data from result
      const userData = result.user;

      // Determine redirect based on user role and restaurants
      if (userData.role === 'super_admin') {
        // Super admins go to dashboard
        navigate('/admin/dashboard');
      } else if (userData.role === 'restaurant_admin') {
        // Restaurant admins - check if they have assigned restaurants
        if (userData.restaurants && userData.restaurants.length > 0) {
          // Redirect to first restaurant's categories page
          const firstRestaurant = userData.restaurants[0];
          navigate(`/admin/restaurant/${firstRestaurant.id}/categories`);
        } else {
          // No restaurants assigned - show access denied
          navigate('/access-denied', {
            state: {
              message: 'You have not been assigned to any restaurants. Please contact your administrator.'
            }
          });
        }
      } else {
        // Unknown role - default to dashboard
        navigate('/admin/dashboard');
      }
    } else {
      // Check if error is about inactive company
      const errorMessage = result.error || 'Login failed. Please check your credentials.';

      if (errorMessage.toLowerCase().includes('company') && errorMessage.toLowerCase().includes('inactive')) {
        // Redirect to access denied page with the message
        navigate('/access-denied', {
          state: { message: errorMessage }
        });
      } else {
        // Show error in the login form
        setError(errorMessage);
      }
    }
  };

  return <>
      <PageMetaData title="Sign In" />
      <div className="auth-box overflow-hidden align-items-center d-flex" style={{
      minHeight: '100vh'
    }}>
        <Container>
          <Row className="justify-content-center">
            <Col xxl={4} md={6} sm={8}>
              <div className="auth-brand text-center mb-4">
                <AppLogo />
                <h4 className="fw-bold mt-3">Restaurant Menu Admin</h4>
                <p className="text-muted w-lg-75 mx-auto">Sign in to manage your restaurants and menus.</p>
              </div>

              <Card className="p-4 rounded-4">
                {error && (
                  <Alert variant="danger" dismissible onClose={() => setError('')}>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <div className="mb-3 form-group">
                    <FormLabel>
                      Email address <span className="text-danger">*</span>
                    </FormLabel>
                    <FormControl
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3 form-group">
                    <FormLabel>
                      Password <span className="text-danger">*</span>
                    </FormLabel>
                    <FormControl
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input form-check-input-light fs-14"
                        type="checkbox"
                        id="rememberMe"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="rememberMe">
                        Keep me signed in
                      </label>
                    </div>
                  </div>

                  <div className="d-grid">
                    <Button
                      type="submit"
                      className="btn-primary fw-semibold py-2"
                      disabled={loading}
                    >
                      {loading ? 'Signing in...' : 'Sign In'}
                    </Button>
                  </div>
                </Form>

              </Card>

              <p className="text-center text-muted mt-4 mb-0">
                © {currentYear} SkanMenu — The Menu, Sorted
              </p>
            </Col>
          </Row>
        </Container>
      </div>
    </>;
};
export default Page;