import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import styles from './AuthPage.module.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [form, setForm] = useState({ name: '', phone: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.password) return toast.error('Fill all fields')
    if (form.phone.length !== 10) return toast.error('Phone must be 10 digits')
    if (form.password.length < 6) return toast.error('Password min 6 characters')
    setLoading(true)
    try {
      const { data } = await authAPI.register(form)
      login(data.user, data.token)
      toast.success(`Account created! Welcome ${data.user.name} 🎉`)
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoRow}>
          <span className={styles.logoIcon}>⚡</span>
          <h1 className={styles.logoText}>QUICKY</h1>
        </div>
        <p className={styles.tagline}>Fast. Smart. Nearby.</p>
        <h2 className={styles.title}>Create account</h2>
        <p className={styles.sub}>Get started with instant delivery</p>
        <form onSubmit={submit} className={styles.form}>
          <div className={styles.field}>
            <label>Full Name</label>
            <input name="name" placeholder="Your full name" value={form.name} onChange={handle} />
          </div>
          <div className={styles.field}>
            <label>Phone Number</label>
            <input name="phone" type="tel" maxLength={10} placeholder="10-digit number" value={form.phone} onChange={handle} />
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <input name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handle} />
          </div>
          <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>
        <p className={styles.switchText}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}
