import { useState } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import './Layout.module.css'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { partner, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            🚲 QUICKY Partner
          </Link>

          <nav className={`nav ${menuOpen ? 'open' : ''}`}>
            <Link to="/" onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
            <Link to="/orders/available" onClick={() => setMenuOpen(false)}>
              Available Orders
            </Link>
            <Link to="/active-deliveries" onClick={() => setMenuOpen(false)}>
              Active
            </Link>
            <Link to="/earnings" onClick={() => setMenuOpen(false)}>
              Earnings
            </Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>
              Profile
            </Link>
            <Link to="/settings" onClick={() => setMenuOpen(false)}>
              Settings
            </Link>
          </nav>

          <div className="header-right">
            <div className="partner-info">
              <span className="partner-name">{partner?.name}</span>
              <div className="rating">⭐ {partner?.rating || 5.0}</div>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2024 QUICKY Partner App. All rights reserved.</p>
      </footer>
    </div>
  )
}
