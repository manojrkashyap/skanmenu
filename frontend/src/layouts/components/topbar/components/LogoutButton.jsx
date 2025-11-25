/**
 * Simple Logout Link
 * No profile, no dropdown, just logout functionality
 */

import { useNavigate } from 'react-router'
import { useAuth } from '@/contexts/AuthContext'

const LogoutButton = () => {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = (e) => {
    e.preventDefault()
    logout()
    navigate('/login')
  }

  return (
    <div className="topbar-item">
      <a
        href="#"
        onClick={handleLogout}
        className="topbar-link"
        style={{ textDecoration: 'none' }}
      >
        Logout
      </a>
    </div>
  )
}

export default LogoutButton
