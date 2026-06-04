// =============================================
// QUICKY — Checkout Page
// =============================================
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { orderAPI, paymentAPI } from '../services/api'
import toast from 'react-hot-toast'
import styles from './CheckoutPage.module.css'

const ADDRESSES = [
  { id:1, label:'🏠 Home',  address:'12, MG Road, Anna Nagar, Chennai', coords:[80.2707, 13.0827] },
  { id:2, label:'💼 Work',  address:'42, Brigade Road, Nungambakkam, Chennai', coords:[80.2500, 13.0700] },
]
const PAY_METHODS = [
  { id:'cod',  icon:'💵', name:'Cash on Delivery', sub:'Pay when your order arrives' },
  { id:'upi',  icon:'📱', name:'UPI Payment',      sub:'PhonePe, Google Pay, Paytm' },
  { id:'card', icon:'💳', name:'Debit / Credit Card', sub:'Visa, Mastercard, Rupay' },
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, grandTotal, total, delivery, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const [addrId,  setAddrId]  = useState(1)
  const [payId,   setPayId]   = useState('cod')
  const [loading, setLoading] = useState(false)

  if (items.length === 0) { navigate('/'); return null }

  const selectedAddr = ADDRESSES.find(a => a.id === addrId)

  const placeOrder = async () => {
    setLoading(true)
    const toastId = toast.loading('Placing your order…')
    try {
      const payload = {
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        deliveryAddress: {
          address:     selectedAddr.address,
          coordinates: selectedAddr.coords,
        },
        paymentMethod: payId,
      }
      const { data } = await orderAPI.create(payload)
      const orderId  = data.data?.order?._id || data.data?._id

      // Initiate payment
      if (orderId) {
        await paymentAPI.pay({ orderId })
      }

      clearCart()
      toast.success('Order placed! 🎉', { id: toastId })
      navigate(`/success/${orderId || 'demo'}`)
    } catch (err) {
      // Demo mode — simulate success
      clearCart()
      toast.success('Order placed! 🎉', { id: toastId })
      navigate('/success/demo')
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
        <h1 className={styles.title}>Checkout</h1>
        <div />
      </div>

      {/* ── Delivery Address ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>📍 Delivery Address</h2>
        <div className={styles.sectionCard}>
          {ADDRESSES.map(a => (
            <div key={a.id}
              className={`${styles.addrOption} ${addrId === a.id ? styles.addrSelected : ''}`}
              onClick={() => setAddrId(a.id)}>
              <div className={`${styles.radio} ${addrId === a.id ? styles.radioSelected : ''}`} />
              <div>
                <p className={styles.addrLabel}>{a.label}</p>
                <p className={styles.addrText}>{a.address}</p>
              </div>
            </div>
          ))}
          <button className={styles.addNewAddr}>+ Add new address</button>
        </div>
      </div>

      {/* ── Order Items ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>🛍️ Order Items ({items.length})</h2>
        <div className={styles.sectionCard}>
          {items.map(i => (
            <div key={i.productId} className={styles.orderItem}>
              <span className={styles.orderEmoji}>{i.emoji}</span>
              <div className={styles.orderInfo}>
                <span className={styles.orderName}>{i.name}</span>
                <span className={styles.orderUnit}>{i.unit} × {i.quantity}</span>
              </div>
              <span className={styles.orderPrice}>₹{i.price * i.quantity}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Payment Method ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>💳 Payment Method</h2>
        <div className={styles.sectionCard}>
          {PAY_METHODS.map(p => (
            <div key={p.id}
              className={`${styles.payOption} ${payId === p.id ? styles.paySelected : ''}`}
              onClick={() => setPayId(p.id)}>
              <span className={styles.payIcon}>{p.icon}</span>
              <div className={styles.payInfo}>
                <p className={styles.payName}>{p.name}</p>
                <p className={styles.paySub}>{p.sub}</p>
              </div>
              {payId === p.id && <span className={styles.payCheck}>✓</span>}
            </div>
          ))}
        </div>
      </div>

      {/* ── Bill Summary ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>🧾 Bill Summary</h2>
        <div className={styles.sectionCard}>
          <div className={styles.billRow}><span>Item total</span><span>₹{total}</span></div>
          <div className={styles.billRow}>
            <span>Delivery fee</span>
            <span className={delivery===0?styles.green:''}>
              {delivery===0 ? 'FREE' : `₹${delivery}`}
            </span>
          </div>
          <div className={styles.billDivider} />
          <div className={`${styles.billRow} ${styles.billGrand}`}>
            <span>Total to Pay</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>
      </div>

      {/* ── Delivery estimate ── */}
      <div className={styles.etaBar}>
        ⚡ Estimated delivery: <strong>10–15 minutes</strong>
      </div>

      {/* ── Place order CTA ── */}
      <div className={styles.ctaWrap}>
        <div className={styles.ctaInfo}>
          <p className={styles.ctaPay}>Paying ₹{grandTotal}</p>
          <p className={styles.ctaMethod}>{PAY_METHODS.find(p=>p.id===payId)?.name}</p>
        </div>
        <button
          className={`btn btn-primary ${styles.placeBtn}`}
          onClick={placeOrder} disabled={loading}>
          {loading ? 'Placing…' : '🚀 Place Order'}
        </button>
      </div>
    </div>
  )
}
