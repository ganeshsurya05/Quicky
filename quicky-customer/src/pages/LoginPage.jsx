// =============================================
// QUICKY — Login Page
// =============================================
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import styles from './AuthPage.module.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [form, setForm]   = useState({ phone: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.phone || !form.password) return toast.error('Fill all fields')
    setLoading(true)
    try {
      const { data } = await authAPI.login(form)
      login(data.user, data.token)
      toast.success(`Welcome back, ${data.user.name}! 👋`)
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Login failed')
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
        <h2 className={styles.title}>Welcome back</h2>
        <p className={styles.sub}>Login to continue shopping</p>

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.field}>
            <label>Phone Number</label>
            <input name="phone" type="tel" maxLength={10} placeholder="10-digit number"
              value={form.phone} onChange={handle} />
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <input name="password" type="password" placeholder="Enter your password"
              value={form.password} onChange={handle} />
          </div>
          <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
            {loading ? 'Logging in…' : 'Login →'}
          </button>
        </form>

        <div className={styles.demo}>
          <span>Demo credentials:</span>
          <button onClick={() => setForm({ phone: '9999000001', password: 'Test@1234' })}>
            Use demo account
          </button>
        </div>

        <p className={styles.switchText}>
          New to QUICKY? <Link to="/register">Create account</Link>
        </p>
      </div>
    </div>
  )
}
