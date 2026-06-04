import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import toast from 'react-hot-toast'
import './ProfilePage.module.css'

export default function ProfilePage() {
  const { partner, updateProfile } = useAuthStore()
  const [formData, setFormData] = useState(partner || {})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateProfile(formData)
      toast.success('Profile updated!')
    } catch (error) {
      console.error('Update failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="profile-page">
      <h1>👤 My Profile</h1>
      <div className="profile-container">
        <form onSubmit={handleSubmit} className="profile-form card">
          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              disabled
            />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label>Vehicle Type</label>
            <input
              type="text"
              value={formData.vehicleType || ''}
              disabled
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="profile-stats card">
          <h3>Statistics</h3>
          <p>Total Deliveries: {partner?.totalDeliveries}</p>
          <p>Completed: {partner?.completedDeliveries}</p>
          <p>Rating: ⭐ {partner?.rating}</p>
          <p>Total Earnings: ₹{partner?.totalEarnings}</p>
        </div>
      </div>
    </div>
  )
}
