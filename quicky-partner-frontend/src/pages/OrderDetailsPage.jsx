import { useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '../services/api'
import './OrderDetailsPage.module.css'

export default function OrderDetailsPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrderDetails()
  }, [id])

  const fetchOrderDetails = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/orders/${id}`)
      setOrder(response.data.data)
    } catch (error) {
      console.error('Failed to fetch order:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading order details...</div>

  return (
    <div className="order-details-page">
      <h1>Order Details</h1>
      <div className="card">
        <p>Order ID: {order?._id}</p>
        <p>Status: {order?.status}</p>
        <p>Total: ₹{order?.totalPrice}</p>
      </div>
    </div>
  )
}
