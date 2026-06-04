// =============================================
// QUICKY — ProductCard Component
// =============================================
import React from 'react'
import { useCartStore } from '../../store/cartStore'
import styles from './ProductCard.module.css'

export default function ProductCard({ product }) {
  const { addItem, removeItem, getQuantity } = useCartStore()
  const qty = getQuantity(product._id)

  return (
    <div className={styles.card}>
      {product.tags?.includes('bestseller') && (
        <span className={`badge badge-amber ${styles.offerBadge}`}>⭐ Bestseller</span>
      )}
      {product.mrp > product.price && (
        <span className={`badge badge-green ${styles.discBadge}`}>
          {Math.round((1 - product.price / product.mrp) * 100)}% OFF
        </span>
      )}

      <div className={styles.imgWrap}>
        <span className={styles.emoji}>{product.emoji || '📦'}</span>
      </div>

      <div className={styles.body}>
        <p className={styles.name}>{product.name}</p>
        <p className={styles.unit}>{product.unit}</p>

        <div className={styles.footer}>
          <div className={styles.priceGroup}>
            <span className={styles.price}>₹{product.price}</span>
            {product.mrp > product.price && (
              <span className={styles.mrp}>₹{product.mrp}</span>
            )}
          </div>

          {qty === 0 ? (
            <button className={styles.addBtn} onClick={() => addItem(product)}>
              + Add
            </button>
          ) : (
            <div className={styles.qtyCtrl}>
              <button className={styles.minus} onClick={() => removeItem(product._id)}>−</button>
              <span className={styles.qty}>{qty}</span>
              <button className={styles.plus}  onClick={() => addItem(product)}>+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
