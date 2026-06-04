import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import './AvailableOrdersPage.module.css'

export default function AvailableOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchAvailableOrders()
  }, [])

  const fetchAvailableOrders = async () => {
    try {
      setLoading(true)
      const response = await api.get('/orders/available')
      setOrders(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptOrder = async (orderId) => {
    try {
      await api.post(`/orders/${orderId}/accept`)
      toast.success('Order accepted!')
      fetchAvailableOrders()
      navigate(`/active-deliveries`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept order')
    }
  }

  if (loading) {
    return (
      <div className="available-orders-page">
        <div className="loading">Loading available orders...</div>
      </div>
    )
  }

  return (
    <div className="available-orders-page">
      <h1>📦 Available Orders</h1>

      {orders.length === 0 ? (
        <div className="empty-state card">
          <p>No orders available right now. Check back soon!</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card card">
              <div className="order-header">
                <h3>Order #{order._id?.slice(-6)}</h3>
                <span className="badge badge-primary">₹{order.totalPrice}</span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Pickup:</strong> {order.shopId?.name}
                </p>
                <p>
                  <strong>Delivery:</strong> {order.deliveryAddress?.address}
                </p>
                <p>
                  <strong>Items:</strong> {order.items?.length || 0}
                </p>
                <p>
                  <strong>Payment:</strong> {order.paymentMethod?.toUpperCase() || 'COD'}
                </p>
              </div>

              <div className="order-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => handleAcceptOrder(order._id)}
                >
                  Accept Order
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/orders/${order._id}`)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
