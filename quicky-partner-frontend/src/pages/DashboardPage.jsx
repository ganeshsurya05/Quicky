import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import './DashboardPage.module.css'

export default function DashboardPage() {
  const { partner } = useAuthStore()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAvailable, setIsAvailable] = useState(partner?.isAvailable || false)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const response = await api.get('/dashboard')
      setDashboard(response.data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleAvailability = async () => {
    try {
      const newStatus = !isAvailable
      await api.put('/dashboard/availability', { isAvailable: newStatus })
      setIsAvailable(newStatus)
      fetchDashboard()
    } catch (error) {
      console.error('Failed to toggle availability:', error)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      {/* Status Bar */}
      <div className="status-bar card">
        <div className="status-info">
          <div>
            <h2>Welcome, {dashboard?.personalInfo?.name}!</h2>
            <p className="status-text">
              Status: <span className={isAvailable ? 'online' : 'offline'}>
                {isAvailable ? '🟢 Online' : '🔴 Offline'}
              </span>
            </p>
          </div>
          <button
            className={`btn btn-availability ${isAvailable ? 'online' : 'offline'}`}
            onClick={toggleAvailability}
          >
            {isAvailable ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card card">
          <h3>Today's Deliveries</h3>
          <div className="stat-value">{dashboard?.todayStats?.todayDeliveries || 0}</div>
          <p className="stat-label">orders completed</p>
        </div>

        <div className="stat-card card">
          <h3>Today's Earnings</h3>
          <div className="stat-value">₹{dashboard?.todayStats?.todayEarnings || 0}</div>
          <p className="stat-label">today's total</p>
        </div>

        <div className="stat-card card">
          <h3>Rating</h3>
          <div className="stat-value">⭐ {dashboard?.personalInfo?.rating || 5.0}</div>
          <p className="stat-label">customer rating</p>
        </div>

        <div className="stat-card card">
          <h3>Success Rate</h3>
          <div className="stat-value">{dashboard?.stats?.successRate || 0}%</div>
          <p className="stat-label">completion rate</p>
        </div>
      </div>

      {/* Performance & Earnings */}
      <div className="main-grid">
        {/* Performance */}
        <div className="card">
          <h3>Performance</h3>
          <div className="stat-row">
            <span>Total Deliveries</span>
            <strong>{dashboard?.stats?.totalDeliveries || 0}</strong>
          </div>
          <div className="stat-row">
            <span>Completed</span>
            <strong className="text-success">{dashboard?.stats?.completedDeliveries || 0}</strong>
          </div>
          <div className="stat-row">
            <span>Cancelled</span>
            <strong className="text-danger">{dashboard?.stats?.cancelledDeliveries || 0}</strong>
          </div>
          <div className="stat-row">
            <span>Active</span>
            <strong className="text-warning">{dashboard?.stats?.activeDeliveries || 0}</strong>
          </div>
        </div>

        {/* Earnings Summary */}
        <div className="card">
          <h3>Earnings</h3>
          <div className="stat-row">
            <span>Today</span>
            <strong>₹{dashboard?.earnings?.todayEarnings || 0}</strong>
          </div>
          <div className="stat-row">
            <span>This Week</span>
            <strong>₹{dashboard?.earnings?.weeklyEarnings || 0}</strong>
          </div>
          <div className="stat-row">
            <span>This Month</span>
            <strong>₹{dashboard?.earnings?.monthlyEarnings || 0}</strong>
          </div>
          <div className="stat-row">
            <span>Total</span>
            <strong>₹{dashboard?.earnings?.totalEarnings || 0}</strong>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions card">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/orders/available" className="btn btn-primary">
            📦 Find Orders
          </Link>
          <Link to="/active-deliveries" className="btn btn-secondary">
            🚴 Active Deliveries
          </Link>
          <Link to="/earnings" className="btn btn-secondary">
            💰 View Earnings
          </Link>
          <Link to="/profile" className="btn btn-secondary">
            👤 My Profile
          </Link>
        </div>
      </div>
    </div>
  )
}
