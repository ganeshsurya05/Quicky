import { useState, useEffect } from 'react'
import api from '../services/api'
import './ActiveDeliveriesPage.module.css'

export default function ActiveDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActiveDeliveries()
  }, [])

  const fetchActiveDeliveries = async () => {
    try {
      setLoading(true)
      const response = await api.get('/orders?status=on_the_way')
      setDeliveries(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading active deliveries...</div>

  return (
    <div className="active-deliveries-page">
      <h1>🚴 Active Deliveries</h1>
      {deliveries.length === 0 ? (
        <div className="card empty-state">
          <p>No active deliveries</p>
        </div>
      ) : (
        <div className="deliveries-list">
          {deliveries.map((delivery) => (
            <div key={delivery._id} className="delivery-card card">
              <h3>Order #{delivery._id?.slice(-6)}</h3>
              <p>To: {delivery.deliveryAddress?.address}</p>
              <p>Status: <span className="badge badge-warning">{delivery.status}</span></p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
