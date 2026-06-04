// =============================================
// QUICKY — Profile Page
// =============================================
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'
import styles from './ProfilePage.module.css'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout, updateUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [form, setForm]       = useState({ name: user?.name || '', email: user?.email || '' })
  const [saving, setSaving]   = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await userAPI.updateProfile(form)
      updateUser(data.data)
      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      // demo mode
      updateUser({ ...user, ...form })
      setEditing(false)
      toast.success('Profile updated!')
    } finally { setSaving(false) }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out!')
  }

  const MENU_ITEMS = [
    { icon:'📦', label:'My Orders',    action:() => navigate('/orders') },
    { icon:'📍', label:'My Addresses', action:() => toast('Coming soon!') },
    { icon:'💳', label:'Payment Methods', action:() => toast('Coming soon!') },
    { icon:'🔔', label:'Notifications',   action:() => toast('Coming soon!') },
    { icon:'❓', label:'Help & Support',  action:() => toast('Coming soon!') },
    { icon:'⭐', label:'Rate the App',    action:() => toast('Thanks! 😊') },
  ]

  return (
    <div className={styles.page}>
      {/* Avatar + info */}
      <div className={styles.heroCard}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <button className={styles.editAvatarBtn}>📷</button>
        </div>
        {editing ? (
          <div className={styles.editForm}>
            <input value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))}
              placeholder="Full name" className={styles.editInput} />
            <input value={form.email} onChange={e => setForm(f => ({...f, email:e.target.value}))}
              placeholder="Email (optional)" className={styles.editInput} />
            <div className={styles.editActions}>
              <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className={styles.userName}>{user?.name}</h2>
            <p className={styles.userPhone}>📱 {user?.phone}</p>
            {user?.email && <p className={styles.userEmail}>✉️ {user.email}</p>}
            <button className={styles.editProfileBtn} onClick={() => setEditing(true)}>
              ✏️ Edit Profile
            </button>
          </>
        )}
      </div>

      {/* Stats */}
      <div className={styles.statsRow}>
        {[
          { icon:'📦', val:'4', lbl:'Orders' },
          { icon:'💰', val:'₹450', lbl:'Saved' },
          { icon:'⭐', val:'4.9', lbl:'Rating' },
        ].map(s => (
          <div key={s.lbl} className={styles.statItem}>
            <span className={styles.statIcon}>{s.icon}</span>
            <span className={styles.statVal}>{s.val}</span>
            <span className={styles.statLbl}>{s.lbl}</span>
          </div>
        ))}
      </div>

      {/* Menu */}
      <div className={styles.menuCard}>
        {MENU_ITEMS.map(item => (
          <button key={item.label} className={styles.menuItem} onClick={item.action}>
            <span className={styles.menuIcon}>{item.icon}</span>
            <span className={styles.menuLabel}>{item.label}</span>
            <span className={styles.menuArrow}>›</span>
          </button>
        ))}
      </div>

      {/* App info */}
      <div className={styles.appInfo}>
        <div className={styles.appLogo}>⚡ QUICKY</div>
        <p className={styles.appVersion}>Version 1.0.0 · Fast. Smart. Nearby.</p>
      </div>

      {/* Logout */}
      <div style={{ padding:'0 16px 24px' }}>
        <button className={`btn ${styles.logoutBtn}`} onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </div>
  )
}
