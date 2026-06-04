// =============================================
// QUICKY — Order Success Page
// =============================================
import React, { useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import styles from './OrderSuccess.module.css'

export default function OrderSuccess() {
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => {}, 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className={styles.page}>
      {/* Confetti dots */}
      <div className={styles.confettiWrap}>
        {[...Array(18)].map((_,i) => (
          <div key={i} className={styles.confetti}
            style={{
              left:`${Math.random()*100}%`,
              background: ['#2563EB','#60A5FA','#10B981','#F59E0B','#EF4444'][i%5],
              animationDelay:`${Math.random()*0.8}s`,
              width: `${6 + Math.random()*6}px`,
              height:`${6 + Math.random()*6}px`,
            }} />
        ))}
      </div>

      <div className={styles.card}>
        <div className={styles.checkCircle}>
          <span>✓</span>
        </div>
        <h1 className={styles.title}>Order Placed!</h1>
        <p className={styles.sub}>Your order is confirmed and a delivery partner will be assigned shortly.</p>

        <div className={styles.orderIdBox}>
          <span className={styles.orderIdLabel}>Order ID</span>
          <span className={styles.orderId}>#{id !== 'demo' ? id.slice(-6).toUpperCase() : 'DEMO01'}</span>
        </div>

        <div className={styles.etaCard}>
          <div className={styles.etaItem}>
            <span className={styles.etaIcon}>⚡</span>
            <div>
              <p className={styles.etaVal}>10–15 min</p>
              <p className={styles.etaLbl}>Estimated delivery</p>
            </div>
          </div>
          <div className={styles.etaDivider} />
          <div className={styles.etaItem}>
            <span className={styles.etaIcon}>📍</span>
            <div>
              <p className={styles.etaVal}>Anna Nagar</p>
              <p className={styles.etaLbl}>Delivery address</p>
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className={styles.steps}>
          {[
            { icon:'✅', label:'Order Placed',     done:true  },
            { icon:'🛵', label:'Partner Assigned',  done:false, active:true },
            { icon:'🛍️', label:'Picking Items',    done:false },
            { icon:'🚗', label:'On the Way',        done:false },
            { icon:'🏠', label:'Delivered',         done:false },
          ].map((s,i) => (
            <div key={i} className={`${styles.step} ${s.done?styles.done:''} ${s.active?styles.active:''}`}>
              <div className={styles.stepDot}>{s.icon}</div>
              <span className={styles.stepLabel}>{s.label}</span>
              {i < 4 && <div className={styles.stepLine} />}
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          {id !== 'demo' && (
            <Link to={`/track/${id}`} className="btn btn-primary" style={{ flex:1 }}>
              Track Order →
            </Link>
          )}
          <Link to="/" className="btn btn-ghost" style={{ flex:1 }}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
