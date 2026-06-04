// =============================================
// QUICKY — Home Page
// =============================================
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import { useAuthStore } from '../store/authStore'
import ProductCard from '../components/product/ProductCard'
import styles from './HomePage.module.css'

const CATEGORIES = [
  { name: 'All',          emoji: '🛒', color: '#EFF6FF' },
  { name: 'Dairy',        emoji: '🥛', color: '#FEF9EE' },
  { name: 'Vegetables',   emoji: '🥦', color: '#ECFDF5' },
  { name: 'Snacks',       emoji: '🍿', color: '#FFF7ED' },
  { name: 'Drinks',       emoji: '🥤', color: '#EFF6FF' },
  { name: 'Bakery',       emoji: '🍞', color: '#FFFBEB' },
  { name: 'Fruits',       emoji: '🍎', color: '#FFF0F0' },
  { name: 'Staples',      emoji: '🌾', color: '#F5F5F5' },
]

const BANNERS = [
  { bg: 'linear-gradient(135deg,#2563EB,#60A5FA)', emoji: '⚡', title: 'Delivery in 10 mins', sub: 'Get daily essentials at your door' },
  { bg: 'linear-gradient(135deg,#10B981,#34D399)', emoji: '🥬', title: 'Fresh Vegetables', sub: 'Farm fresh, delivered today' },
  { bg: 'linear-gradient(135deg,#F59E0B,#FCD34D)', emoji: '🛒', title: 'Free Delivery', sub: 'On orders above ₹199' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [category, setCategory]   = useState('All')
  const [bannerIdx, setBannerIdx] = useState(0)
  const [search, setSearch]       = useState('')

  useEffect(() => {
    loadProducts()
  }, [category])

  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 3500)
    return () => clearInterval(t)
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const params = category !== 'All' ? { category } : {}
      const { data } = await productAPI.getAll(params)
      setProducts(data.data || [])
    } catch {
      // fallback mock data when backend is offline
      setProducts(getMockProducts(category))
    } finally { setLoading(false) }
  }

  const handleSearch = async e => {
    const q = e.target.value
    setSearch(q)
    if (q.length > 1) {
      try {
        const { data } = await productAPI.search(q)
        setProducts(data.data || [])
      } catch { setProducts(getMockProducts('All').filter(p => p.name.toLowerCase().includes(q.toLowerCase()))) }
    } else if (q.length === 0) { loadProducts() }
  }

  const bestsellers = products.filter(p => p.tags?.includes('bestseller') || p.tags?.includes('daily'))
  const trending    = products.slice(0, 6)
  const banner      = BANNERS[bannerIdx]

  return (
    <div className={styles.page}>
      {/* ── Hero Banner ── */}
      <div className={styles.hero} style={{ background: banner.bg }}>
        <div className={styles.heroContent}>
          <div>
            <p className={styles.heroSub}>📍 Anna Nagar, Chennai</p>
            <h1 className={styles.heroTitle}>{banner.title}</h1>
            <p className={styles.heroPara}>{banner.sub}</p>
            <span className={styles.deliveryChip}>⚡ Express — 10 mins</span>
          </div>
          <div className={styles.heroEmoji}>{banner.emoji}</div>
        </div>
        <div className={styles.bannerDots}>
          {BANNERS.map((_, i) => (
            <button key={i} className={`${styles.dot} ${i === bannerIdx ? styles.dotActive : ''}`}
              onClick={() => setBannerIdx(i)} />
          ))}
        </div>
      </div>

      {/* ── Search ── */}
      <div className={styles.searchWrap}>
        <div className={styles.searchBar}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text" placeholder="Search for milk, eggs, snacks…"
            value={search} onChange={handleSearch}
          />
          {search && (
            <button className={styles.clearBtn} onClick={() => { setSearch(''); loadProducts() }}>✕</button>
          )}
        </div>
      </div>

      {/* ── Categories ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Categories</h2>
        <div className={styles.catRow}>
          {CATEGORIES.map(c => (
            <button key={c.name}
              className={`${styles.catChip} ${category === c.name ? styles.catActive : ''}`}
              onClick={() => { setCategory(c.name); setSearch('') }}
            >
              <div className={styles.catIcon} style={{ background: c.color }}>{c.emoji}</div>
              <span className={styles.catLabel}>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Bestsellers ── */}
      {bestsellers.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>🔥 Best Sellers</h2>
            <button className={styles.seeAll} onClick={() => navigate('/products')}>See all →</button>
          </div>
          {loading ? <ProductSkeleton /> : (
            <div className={styles.productsGrid}>
              {bestsellers.slice(0, 6).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      )}

      {/* ── Trending ── */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>✨ {category === 'All' ? 'Trending Now' : category}</h2>
          <button className={styles.seeAll} onClick={() => navigate('/products')}>See all →</button>
        </div>
        {loading ? <ProductSkeleton /> : (
          <div className={styles.productsGrid}>
            {trending.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
        {!loading && trending.length === 0 && (
          <div className={styles.empty}>
            <p>😅 No products found. Try a different category!</p>
          </div>
        )}
      </div>

      {/* ── Promo strip ── */}
      <div className={styles.promoStrip}>
        {['⚡ 10 min delivery', '🌿 100% Fresh', '💳 Secure payment', '🔄 Easy returns'].map(t => (
          <span key={t} className={styles.promoChip}>{t}</span>
        ))}
      </div>

      <div style={{ height: 24 }} />
    </div>
  )
}

function ProductSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div className="skeleton" style={{ height: 120 }} />
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="skeleton" style={{ height: 14, width: '70%' }} />
            <div className="skeleton" style={{ height: 12, width: '40%' }} />
            <div className="skeleton" style={{ height: 34, borderRadius: 10 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// Mock data when backend is offline
function getMockProducts(category) {
  const all = [
    { _id:'1', name:'Farm Fresh Milk', unit:'500ml', price:29, mrp:32, emoji:'🥛', category:'Dairy', tags:['bestseller','daily'] },
    { _id:'2', name:'Brown Eggs',      unit:'6 pcs', price:54, mrp:60, emoji:'🥚', category:'Dairy', tags:['fresh'] },
    { _id:'3', name:'Amul Butter',     unit:'100g',  price:56, mrp:60, emoji:'🧈', category:'Dairy', tags:['bestseller'] },
    { _id:'4', name:'Tomatoes',        unit:'500g',  price:22, mrp:25, emoji:'🍅', category:'Vegetables', tags:['fresh'] },
    { _id:'5', name:'Onions',          unit:'1kg',   price:35, mrp:40, emoji:'🧅', category:'Vegetables', tags:['daily'] },
    { _id:'6', name:'Spinach',         unit:'250g',  price:18, mrp:20, emoji:'🥬', category:'Vegetables', tags:['organic'] },
    { _id:'7', name:'Lays Classic',    unit:'55g',   price:20, mrp:20, emoji:'🥔', category:'Snacks',     tags:['snack'] },
    { _id:'8', name:'Maggi Noodles',   unit:'70g',   price:14, mrp:14, emoji:'🍜', category:'Snacks',     tags:['bestseller'] },
    { _id:'9', name:'Apple Juice',     unit:'200ml', price:35, mrp:40, emoji:'🍎', category:'Drinks',     tags:['drink'] },
    { _id:'10',name:'Bread',           unit:'400g',  price:35, mrp:40, emoji:'🍞', category:'Bakery',     tags:['daily','bestseller'] },
    { _id:'11',name:'Biscuits',        unit:'80g',   price:10, mrp:10, emoji:'🍪', category:'Snacks',     tags:['snack'] },
    { _id:'12',name:'Mineral Water',   unit:'1L',    price:20, mrp:20, emoji:'💧', category:'Drinks',     tags:['daily'] },
  ]
  return category === 'All' ? all : all.filter(p => p.category === category)
}
