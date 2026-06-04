// =============================================
// QUICKY — Cart Page
// =============================================
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import styles from './CartPage.module.css'

export default function CartPage() {
  const navigate = useNavigate()
  const { items, addItem, removeItem, clearCart, total, count, delivery, grandTotal } = useCartStore()
  const { isAuthenticated } = useAuthStore()
  const savings = items.reduce((s,i) => s + ((i.mrp||i.price) - i.price) * i.quantity, 0)

  if (items.length === 0) return (
    <div className={styles.empty}>
      <div className={styles.emptyIllustration}>🛒</div>
      <h2>Your cart is empty!</h2>
      <p>Add some items to get started</p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>
        Start Shopping →
      </button>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
        <h1 className={styles.title}>My Cart</h1>
        <button className={styles.clearBtn} onClick={clearCart}>Clear all</button>
      </div>

      {/* Savings banner */}
      {savings > 0 && (
        <div className={styles.savingsBanner}>
          🏷️ You're saving <strong>₹{savings}</strong> on this order!
        </div>
      )}

      {/* Delivery info */}
      <div className={styles.deliveryInfo}>
        {delivery === 0
          ? <span className={styles.freeTag}>✅ Free delivery on this order!</span>
          : <span>Add <strong>₹{199 - total}</strong> more for free delivery</span>
        }
        <div className={styles.freeBar}>
          <div className={styles.freeBarFill} style={{ width: `${Math.min((total/199)*100,100)}%` }} />
        </div>
      </div>

      {/* Items */}
      <div className={styles.itemsList}>
        {items.map(item => (
          <div key={item.productId} className={styles.itemRow}>
            <div className={styles.itemEmoji}>{item.emoji}</div>
            <div className={styles.itemInfo}>
              <p className={styles.itemName}>{item.name}</p>
              <p className={styles.itemUnit}>{item.unit}</p>
              <p className={styles.itemPrice}>₹{item.price} × {item.quantity}</p>
            </div>
            <div className={styles.itemRight}>
              <div className={styles.qtyCtrl}>
                <button className={styles.minus} onClick={() => removeItem(item.productId)}>−</button>
                <span className={styles.qty}>{item.quantity}</span>
                <button className={styles.plus} onClick={() => addItem({ _id: item.productId, ...item })}>+</button>
              </div>
              <span className={styles.itemTotal}>₹{item.price * item.quantity}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Bill details */}
      <div className={styles.billCard}>
        <h3 className={styles.billTitle}>Bill Details</h3>
        <div className={styles.billRow}>
          <span>Item total ({count} items)</span>
          <span>₹{total}</span>
        </div>
        {savings > 0 && (
          <div className={`${styles.billRow} ${styles.green}`}>
            <span>Item discount</span>
            <span>− ₹{savings}</span>
          </div>
        )}
        <div className={styles.billRow}>
          <span>Delivery fee</span>
          <span className={delivery === 0 ? styles.green : ''}>
            {delivery === 0 ? 'FREE' : `₹${delivery}`}
          </span>
        </div>
        <div className={styles.billDivider} />
        <div className={`${styles.billRow} ${styles.billTotal}`}>
          <span>To Pay</span>
          <span>₹{grandTotal}</span>
        </div>
      </div>

      {/* Promo code */}
      <div className={styles.promoCard}>
        <span className={styles.promoIcon}>🏷️</span>
        <input placeholder="Enter promo code (try QUICKY10)" className={styles.promoInput} />
        <button className={styles.promoApply}>Apply</button>
      </div>

      {/* CTA */}
      <div className={styles.ctaWrap}>
        <div className={styles.ctaSummary}>
          <span>{count} item{count>1?'s':''}</span>
          <span className={styles.ctaTotal}>₹{grandTotal}</span>
        </div>
        <button className="btn btn-primary" style={{ flex:1, fontSize:15 }}
          onClick={() => navigate('/checkout')}>
          Proceed to Checkout →
        </button>
      </div>
    </div>
  )
}
