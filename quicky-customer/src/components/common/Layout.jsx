// =============================================
// QUICKY — Layout (Navbar + CartBar)
// =============================================
import React, { useState } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import styles from './Layout.module.css'

export default function Layout() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { user, logout } = useAuthStore()
  const cart      = useCartStore()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }
  const path = location.pathname

  return (
    <div className={styles.shell}>
      {/* ── Navbar ── */}
      <header className={styles.navbar}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>QUICKY</span>
          <span className={styles.logoTagline}>Fast. Smart. Nearby.</span>
        </Link>

        <nav className={styles.navLinks}>
          <Link to="/"        className={`${styles.navLink} ${path==='/'?styles.active:''}`}>Home</Link>
          <Link to="/products"className={`${styles.navLink} ${path==='/products'?styles.active:''}`}>Shop</Link>
          <Link to="/orders"  className={`${styles.navLink} ${path==='/orders'?styles.active:''}`}>Orders</Link>
        </nav>

        <div className={styles.navRight}>
          <button className={styles.cartBtn} onClick={() => navigate('/cart')}>
            🛒
            {cart.count > 0 && <span className={styles.cartBadge}>{cart.count}</span>}
          </button>
          <div className={styles.userMenu}>
            <button className={styles.avatarBtn} onClick={() => setMenuOpen(o => !o)}>
              <span className={styles.avatarInner}>{user?.name?.[0]?.toUpperCase() || 'U'}</span>
            </button>
            {menuOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropUser}>
                  <strong>{user?.name}</strong>
                  <span>{user?.phone}</span>
                </div>
                <Link to="/profile" className={styles.dropItem} onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                <Link to="/orders"  className={styles.dropItem} onClick={() => setMenuOpen(false)}>📦 My Orders</Link>
                <button className={styles.dropLogout} onClick={handleLogout}>🚪 Logout</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <main className={styles.main}>
        <Outlet />
      </main>

      {/* ── Sticky Cart Bar ── */}
      {cart.count > 0 && path !== '/cart' && path !== '/checkout' && (
        <div className={styles.cartBar} onClick={() => navigate('/cart')}>
          <div className={styles.cartBarLeft}>
            <span className={styles.cartBarCount}>{cart.count} item{cart.count>1?'s':''}</span>
            <span className={styles.cartBarLabel}>View Cart</span>
          </div>
          <div className={styles.cartBarRight}>
            <span className={styles.cartBarTotal}>₹{cart.grandTotal}</span>
            <span className={styles.cartBarArrow}>→</span>
          </div>
        </div>
      )}

      {/* ── Bottom nav (mobile) ── */}
      <nav className={styles.bottomNav}>
        <Link to="/"        className={`${styles.bnItem} ${path==='/'?styles.bnActive:''}`}><span>🏠</span><span>Home</span></Link>
        <Link to="/products"className={`${styles.bnItem} ${path==='/products'?styles.bnActive:''}`}><span>🛍️</span><span>Shop</span></Link>
        <Link to="/cart"    className={`${styles.bnItem} ${path==='/cart'?styles.bnActive:''}`}>
          <span style={{position:'relative'}}>🛒{cart.count>0&&<b className={styles.bnBadge}>{cart.count}</b>}</span>
          <span>Cart</span>
        </Link>
        <Link to="/orders"  className={`${styles.bnItem} ${path==='/orders'?styles.bnActive:''}`}><span>📦</span><span>Orders</span></Link>
        <Link to="/profile" className={`${styles.bnItem} ${path==='/profile'?styles.bnActive:''}`}><span>👤</span><span>Profile</span></Link>
      </nav>
    </div>
  )
}
