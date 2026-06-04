// =============================================
// QUICKY — Live Order Tracking Page
// =============================================
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderAPI } from '../services/api'
import { connectSocket, trackOrder } from '../services/socket'
import { useAuthStore } from '../store/authStore'
import styles from './TrackingPage.module.css'

const STEPS = [
  { key:'placed',     icon:'📋', label:'Order Placed',      desc:'We received your order' },
  { key:'accepted',   icon:'🛵', label:'Partner Assigned',   desc:'A delivery partner is on the way' },
  { key:'picking',    icon:'🛍️', label:'Picking Items',     desc:'Collecting items from the store' },
  { key:'on_the_way', icon:'🚗', label:'On the Way',         desc:'Partner is heading to you' },
  { key:'delivered',  icon:'🏠', label:'Delivered',          desc:'Enjoy your order!' },
]

const STATUS_INDEX = { placed:0, accepted:1, shop_selected:1, picking:2, on_the_way:3, delivered:4 }

// Mock data for demo mode
const MOCK_ORDER = {
  _id:'demo', orderId:'QK1835',
  status:'picking',
  items:[
    { name:'Farm Fresh Milk', emoji:'🥛', quantity:2, price:29 },
    { name:'Brown Eggs',      emoji:'🥚', quantity:1, price:54 },
    { name:'Tomatoes',        emoji:'🍅', quantity:1, price:22 },
  ],
  totalPrice:134, deliveryFee:20, grandTotal:154,
  partner:{ name:'Rajan Kumar', phone:'9999000002', rating:4.8, deliveries:523 },
  deliveryAddress:{ address:'12, MG Road, Anna Nagar, Chennai' },
  estimatedDeliveryTime:10,
}

export default function TrackingPage() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [order,  setOrder]  = useState(id === 'demo' ? MOCK_ORDER : null)
  const [status, setStatus] = useState(MOCK_ORDER.status)
  const [partnerLoc, setPartnerLoc] = useState(null)
  const [demoStep, setDemoStep] = useState(2) // simulate progress

  useEffect(() => {
    if (id !== 'demo') fetchOrder()
    setupSocket()
    // Simulate status progression in demo
    if (id === 'demo') {
      const keys = ['placed','accepted','picking','on_the_way','delivered']
      let idx = 2
      const t = setInterval(() => {
        idx = Math.min(idx + 1, 4)
        setStatus(keys[idx])
        setDemoStep(idx)
        if (idx === 4) clearInterval(t)
      }, 5000)
      return () => clearInterval(t)
    }
  }, [id])

  const fetchOrder = async () => {
    try {
      const { data } = await orderAPI.getById(id)
      setOrder(data.data)
      setStatus(data.data.status)
    } catch { setOrder(MOCK_ORDER) }
  }

  const setupSocket = () => {
    if (!user) return
    const socket = connectSocket(user.id || user._id)
    trackOrder(id, user.id || user._id)
    socket.on('orderStatusUpdated', ({ status: s }) => setStatus(s))
    socket.on('locationUpdate', ({ latitude, longitude }) =>
      setPartnerLoc({ latitude, longitude }))
    return () => {
      socket.off('orderStatusUpdated')
      socket.off('locationUpdate')
    }
  }

  const stepIndex    = STATUS_INDEX[status] ?? 0
  const isDelivered  = status === 'delivered'
  const displayOrder = order || MOCK_ORDER

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/orders')}>← Orders</button>
        <h1 className={styles.title}>Live Tracking</h1>
        <span className={`badge badge-${isDelivered?'green':'blue'}`}>
          {isDelivered ? '✅ Delivered' : '⚡ Live'}
        </span>
      </div>

      {/* ── Map area ── */}
      <div className={styles.mapArea}>
        <div className={styles.mapInner}>
          <div className={styles.mapRoute} />
          <span className={styles.shopPin} title="Shop">🏪</span>
          <span className={styles.destPin} title="Your location">📍</span>
          <div className={styles.bikeWrap}>
            <span className={styles.bikePin}>🛵</span>
          </div>
        </div>
        <div className={styles.etaBadge}>
          🕐 {isDelivered ? 'Delivered!' : `~${Math.max(1, displayOrder.estimatedDeliveryTime - stepIndex * 3)} min`}
        </div>
      </div>

      {/* ── Status steps ── */}
      <div className={styles.stepsCard}>
        <div className={styles.stepsHeader}>
          <span className={styles.orderId}>Order #{displayOrder.orderId}</span>
          <span className={styles.orderDate}>{new Date().toLocaleDateString()}</span>
        </div>
        <div className={styles.stepsList}>
          {STEPS.map((step, i) => {
            const done   = i < stepIndex
            const active = i === stepIndex
            return (
              <div key={step.key} className={styles.stepRow}>
                <div className={styles.stepLeft}>
                  <div className={`${styles.stepDot} ${done?styles.dotDone:active?styles.dotActive:styles.dotPending}`}>
                    {done ? '✓' : step.icon}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`${styles.connector} ${done?styles.connDone:''}`} />
                  )}
                </div>
                <div className={styles.stepText}>
                  <p className={`${styles.stepLabel} ${(done||active)?styles.stepLabelDone:''}`}>
                    {step.label}
                  </p>
                  <p className={styles.stepDesc}>{step.desc}</p>
                </div>
                {active && !isDelivered && (
                  <div className={styles.activePulse} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Partner card ── */}
      {displayOrder.partner && (
        <div className={styles.partnerCard}>
          <div className={styles.partnerAvatar}>
            {displayOrder.partner.name[0]}
          </div>
          <div className={styles.partnerInfo}>
            <p className={styles.partnerName}>{displayOrder.partner.name}</p>
            <p className={styles.partnerMeta}>
              ⭐ {displayOrder.partner.rating} · {displayOrder.partner.deliveries} deliveries
            </p>
          </div>
          <div className={styles.partnerActions}>
            <a href={`tel:${displayOrder.partner.phone}`} className={styles.callBtn}>📞</a>
            <button className={styles.msgBtn}>💬</button>
          </div>
        </div>
      )}

      {/* ── Order summary ── */}
      <div className={styles.orderCard}>
        <h3 className={styles.orderCardTitle}>Your Items</h3>
        {displayOrder.items?.map((item, i) => (
          <div key={i} className={styles.orderItemRow}>
            <span className={styles.orderItemEmoji}>{item.emoji}</span>
            <span className={styles.orderItemName}>{item.name} × {item.quantity}</span>
            <span className={styles.orderItemPrice}>₹{item.price * item.quantity}</span>
          </div>
        ))}
        <div className={styles.orderTotal}>
          <span>Total Paid</span>
          <span>₹{(displayOrder.totalPrice || 0) + (displayOrder.deliveryFee || 20)}</span>
        </div>
      </div>

      {isDelivered && (
        <div className={styles.rateCard}>
          <p className={styles.rateTitle}>Rate your experience</p>
          <div className={styles.stars}>
            {[1,2,3,4,5].map(s => (
              <button key={s} className={styles.star}>⭐</button>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width:'100%', marginTop:12 }}>
            Submit Rating
          </button>
        </div>
      )}

      <div style={{ height:20 }} />
    </div>
  )
}
