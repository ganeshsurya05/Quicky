// =============================================
// QUICKY — Orders History Page
// =============================================
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderAPI } from '../services/api'
import styles from './OrdersPage.module.css'

const STATUS_CONFIG = {
  placed:       { label:'Placed',       color:'blue',  icon:'📋' },
  accepted:     { label:'Accepted',     color:'blue',  icon:'🛵' },
  shop_selected:{ label:'Shop Picked',  color:'amber', icon:'🏪' },
  picking:      { label:'Picking',      color:'amber', icon:'🛍️' },
  on_the_way:   { label:'On the Way',   color:'amber', icon:'🚗' },
  delivered:    { label:'Delivered',    color:'green', icon:'✅' },
  cancelled:    { label:'Cancelled',    color:'red',   icon:'❌' },
}

const MOCK_ORDERS = [
  { _id:'1', orderId:'QK1835', status:'on_the_way',
    items:[{name:'Farm Fresh Milk',emoji:'🥛'},{name:'Eggs',emoji:'🥚'},{name:'Bread',emoji:'🍞'}],
    totalPrice:134, deliveryFee:20, createdAt: new Date(Date.now()-600000).toISOString() },
  { _id:'2', orderId:'QK1834', status:'delivered',
    items:[{name:'Tomatoes',emoji:'🍅'},{name:'Onions',emoji:'🧅'}],
    totalPrice:57, deliveryFee:20, createdAt: new Date(Date.now()-86400000*2).toISOString() },
  { _id:'3', orderId:'QK1821', status:'delivered',
    items:[{name:'Lays',emoji:'🥔'},{name:'Maggi',emoji:'🍜'},{name:'Juice',emoji:'🍎'}],
    totalPrice:69, deliveryFee:20, createdAt: new Date(Date.now()-86400000*5).toISOString() },
  { _id:'4', orderId:'QK1800', status:'cancelled',
    items:[{name:'Butter',emoji:'🧈'},{name:'Milk',emoji:'🥛'}],
    totalPrice:85, deliveryFee:20, createdAt: new Date(Date.now()-86400000*8).toISOString() },
]

export default function OrdersPage() {
  const navigate = useNavigate()
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('all')

  useEffect(() => { fetchOrders() }, [])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data } = await orderAPI.getMyOrders()
      setOrders(data.data || [])
    } catch {
      setOrders(MOCK_ORDERS)
    } finally { setLoading(false) }
  }

  const filtered = tab === 'all' ? orders
    : tab === 'active'    ? orders.filter(o => !['delivered','cancelled'].includes(o.status))
    : orders.filter(o => o.status === tab)

  const formatDate = iso => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Orders</h1>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {[['all','All'],['active','Active'],['delivered','Delivered'],['cancelled','Cancelled']].map(([k,l]) => (
          <button key={k} className={`${styles.tab} ${tab===k?styles.tabActive:''}`}
            onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {loading ? (
        <div className={styles.loadList}>
          {[1,2,3].map(i => (
            <div key={i} className={styles.skeletonCard}>
              <div className="skeleton" style={{height:16,width:'40%',marginBottom:12}} />
              <div className="skeleton" style={{height:14,width:'60%',marginBottom:8}} />
              <div className="skeleton" style={{height:14,width:'30%'}} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <span>📦</span>
          <p>No orders here yet!</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Start Shopping →
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.placed
            const isActive = !['delivered','cancelled'].includes(order.status)
            const previewItems = order.items.slice(0,3).map(i => `${i.emoji} ${i.name}`).join(' · ')
            const more = order.items.length > 3 ? ` +${order.items.length - 3} more` : ''
            return (
              <div key={order._id} className={styles.orderCard}
                onClick={() => isActive ? navigate(`/track/${order._id}`) : null}
                style={{ cursor: isActive ? 'pointer' : 'default' }}>
                <div className={styles.cardHeader}>
                  <div>
                    <span className={styles.orderId}>#{order.orderId}</span>
                    <span className={`badge badge-${cfg.color}`} style={{marginLeft:8}}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                  <span className={styles.orderDate}>{formatDate(order.createdAt)}</span>
                </div>

                <p className={styles.itemsPreview}>{previewItems}{more}</p>

                <div className={styles.cardFooter}>
                  <div>
                    <span className={styles.orderTotal}>₹{(order.totalPrice||0) + (order.deliveryFee||20)}</span>
                    <span className={styles.itemCount}> · {order.items.length} item{order.items.length>1?'s':''}</span>
                  </div>
                  <div className={styles.cardActions}>
                    {isActive && (
                      <button className={styles.trackBtn}
                        onClick={e => { e.stopPropagation(); navigate(`/track/${order._id}`) }}>
                        Track →
                      </button>
                    )}
                    <button className={styles.reorderBtn}
                      onClick={e => { e.stopPropagation(); navigate('/') }}>
                      🔄 Reorder
                    </button>
                  </div>
                </div>

                {isActive && (
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill}
                      style={{ width: `${(['placed','accepted','shop_selected','picking','on_the_way'].indexOf(order.status)+1)*20}%` }} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
