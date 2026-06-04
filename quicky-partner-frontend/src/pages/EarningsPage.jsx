import { useState, useEffect } from 'react'
import api from '../services/api'
import './EarningsPage.module.css'

export default function EarningsPage() {
  const [earnings, setEarnings] = useState(null)
  const [period, setPeriod] = useState('today')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEarnings()
  }, [period])

  const fetchEarnings = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/dashboard/earnings?period=${period}`)
      setEarnings(response.data.data)
    } catch (error) {
      console.error('Failed to fetch earnings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading earnings...</div>

  return (
    <div className="earnings-page">
      <h1>💰 Earnings</h1>
      <div className="period-tabs">
        {['today', 'week', 'month', 'all'].map((p) => (
          <button
            key={p}
            className={`tab ${period === p ? 'active' : ''}`}
            onClick={() => setPeriod(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
      <div className="earnings-card card">
        <h2>₹{earnings?.earnings || 0}</h2>
        <p>Deliveries: {earnings?.totalDeliveries || 0}</p>
        <p>Average: ₹{earnings?.averagePerDelivery || 0}</p>
      </div>
    </div>
  )
}
