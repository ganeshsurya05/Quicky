// =============================================
// QUICKY — Products Page (Full Shop)
// =============================================
import React, { useState, useEffect } from 'react'
import { productAPI } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import styles from './ProductsPage.module.css'

const CATEGORIES = ['All','Dairy','Vegetables','Fruits','Snacks','Drinks','Bakery','Staples','Personal Care']

function getMockProducts() {
  return [
    { _id:'1',  name:'Farm Fresh Milk', unit:'500ml', price:29, mrp:32, emoji:'🥛', category:'Dairy',      tags:['bestseller','daily'] },
    { _id:'2',  name:'Brown Eggs',      unit:'6 pcs', price:54, mrp:60, emoji:'🥚', category:'Dairy',      tags:['fresh'] },
    { _id:'3',  name:'Amul Butter',     unit:'100g',  price:56, mrp:60, emoji:'🧈', category:'Dairy',      tags:['bestseller'] },
    { _id:'4',  name:'Paneer',          unit:'200g',  price:72, mrp:80, emoji:'🧀', category:'Dairy',      tags:['fresh'] },
    { _id:'5',  name:'Tomatoes',        unit:'500g',  price:22, mrp:25, emoji:'🍅', category:'Vegetables', tags:['fresh'] },
    { _id:'6',  name:'Onions',          unit:'1kg',   price:35, mrp:40, emoji:'🧅', category:'Vegetables', tags:['daily'] },
    { _id:'7',  name:'Spinach',         unit:'250g',  price:18, mrp:20, emoji:'🥬', category:'Vegetables', tags:['organic'] },
    { _id:'8',  name:'Potatoes',        unit:'1kg',   price:28, mrp:30, emoji:'🥔', category:'Vegetables', tags:['daily'] },
    { _id:'9',  name:'Lays Classic',    unit:'55g',   price:20, mrp:20, emoji:'🥔', category:'Snacks',     tags:['snack'] },
    { _id:'10', name:'Maggi Noodles',   unit:'70g',   price:14, mrp:14, emoji:'🍜', category:'Snacks',     tags:['bestseller'] },
    { _id:'11', name:'Parle-G',         unit:'80g',   price:10, mrp:10, emoji:'🍪', category:'Snacks',     tags:['snack'] },
    { _id:'12', name:'Kurkure',         unit:'60g',   price:20, mrp:20, emoji:'🌽', category:'Snacks',     tags:['snack'] },
    { _id:'13', name:'Apple Juice',     unit:'200ml', price:35, mrp:40, emoji:'🍎', category:'Drinks',     tags:['drink'] },
    { _id:'14', name:'Mineral Water',   unit:'1L',    price:20, mrp:20, emoji:'💧', category:'Drinks',     tags:['daily'] },
    { _id:'15', name:'Bread',           unit:'400g',  price:35, mrp:40, emoji:'🍞', category:'Bakery',     tags:['daily','bestseller'] },
    { _id:'16', name:'Rice',            unit:'1kg',   price:85, mrp:95, emoji:'🍚', category:'Staples',    tags:['staple'] },
    { _id:'17', name:'Toor Dal',        unit:'500g',  price:95, mrp:110,emoji:'🫘', category:'Staples',    tags:['staple'] },
    { _id:'18', name:'Bananas',         unit:'6 pcs', price:30, mrp:35, emoji:'🍌', category:'Fruits',     tags:['fresh'] },
    { _id:'19', name:'Apples',          unit:'4 pcs', price:80, mrp:90, emoji:'🍎', category:'Fruits',     tags:['fresh'] },
    { _id:'20', name:'Coconut Oil',     unit:'500ml', price:120,mrp:130,emoji:'🥥', category:'Staples',    tags:['staple'] },
    { _id:'21', name:'Curd',            unit:'500ml', price:40, mrp:45, emoji:'🥛', category:'Dairy',      tags:['fresh','bestseller'] },
    { _id:'22', name:'Cheese Slice',    unit:'200g',  price:95, mrp:110,emoji:'🧀', category:'Dairy',      tags:['bestseller'] },
    { _id:'23', name:'Broccoli',        unit:'250g',  price:35, mrp:40, emoji:'🥦', category:'Vegetables', tags:['fresh','organic'] },
    { _id:'24', name:'Carrots',         unit:'500g',  price:25, mrp:30, emoji:'🥕', category:'Vegetables', tags:['daily'] },
    { _id:'25', name:'Cabbage',         unit:'500g',  price:20, mrp:25, emoji:'🥬', category:'Vegetables', tags:['daily','fresh'] },
    { _id:'26', name:'Cucumber',        unit:'500g',  price:18, mrp:20, emoji:'🥒', category:'Vegetables', tags:['fresh'] },
    { _id:'27', name:'Bell Peppers',    unit:'250g',  price:32, mrp:40, emoji:'🫑', category:'Vegetables', tags:['fresh','bestseller'] },
    { _id:'28', name:'Oranges',         unit:'1kg',   price:60, mrp:70, emoji:'🍊', category:'Fruits',     tags:['fresh','bestseller'] },
    { _id:'29', name:'Grapes',          unit:'500g',  price:75, mrp:85, emoji:'🍇', category:'Fruits',     tags:['fresh'] },
    { _id:'30', name:'Watermelon',      unit:'1 pc',  price:120,mrp:150,emoji:'🍉', category:'Fruits',     tags:['seasonal'] },
    { _id:'31', name:'Biscuits Mix',    unit:'200g',  price:45, mrp:50, emoji:'🍪', category:'Snacks',     tags:['bestseller'] },
    { _id:'32', name:'Doritos',         unit:'60g',   price:25, mrp:30, emoji:'🌽', category:'Snacks',     tags:['snack'] },
    { _id:'33', name:'Lays Spicy',      unit:'55g',   price:22, mrp:25, emoji:'🔥', category:'Snacks',     tags:['bestseller'] },
    { _id:'34', name:'Mixer Snacks',    unit:'100g',  price:18, mrp:20, emoji:'🍿', category:'Snacks',     tags:['snack'] },
    { _id:'35', name:'Sprite',          unit:'500ml', price:45, mrp:50, emoji:'🥤', category:'Drinks',     tags:['drink'] },
    { _id:'36', name:'Coca Cola',       unit:'500ml', price:45, mrp:50, emoji:'🥤', category:'Drinks',     tags:['bestseller'] },
    { _id:'37', name:'Orange Juice',    unit:'200ml', price:38, mrp:45, emoji:'🍊', category:'Drinks',     tags:['drink'] },
    { _id:'38', name:'Tea',             unit:'500g',  price:85, mrp:95, emoji:'🍵', category:'Staples',    tags:['staple','bestseller'] },
    { _id:'39', name:'Coffee',          unit:'100g',  price:120,mrp:140,emoji:'☕', category:'Staples',    tags:['bestseller'] },
    { _id:'40', name:'Sugar',           unit:'1kg',   price:42, mrp:50, emoji:'🍯', category:'Staples',    tags:['daily','staple'] },
  ]
}

const SORT_OPTIONS = [
  { label: 'Relevance',    value: 'default' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Discount',    value: 'discount' },
]

export default function ProductsPage() {
  const [all, setAll]         = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [search, setSearch]   = useState('')
  const [sort, setSort]       = useState('default')
  const [showSort, setShowSort] = useState(false)

  useEffect(() => { loadProducts() }, [])
  useEffect(() => { applyFilters() }, [all, category, search, sort])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const { data } = await productAPI.getAll({ limit: 50 })
      setAll(data.data || [])
    } catch {
      setAll(getMockProducts())
    } finally { setLoading(false) }
  }

  const applyFilters = () => {
    let list = [...all]
    if (category !== 'All') list = list.filter(p => p.category === category)
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    if (sort === 'price_asc')  list.sort((a,b) => a.price - b.price)
    if (sort === 'price_desc') list.sort((a,b) => b.price - a.price)
    if (sort === 'discount')   list.sort((a,b) => (b.mrp-b.price) - (a.mrp-a.price))
    setFiltered(list)
  }

  const handleSearch = async (e) => {
    const q = e.target.value
    setSearch(q)
    if (q.length > 1) {
      try {
        const { data } = await productAPI.search(q)
        setAll(data.data || [])
        setCategory('All')
      } catch {}
    } else if (q === '') { loadProducts() }
  }

  return (
    <div className={styles.page}>
      {/* ── Top bar ── */}
      <div className={styles.topBar}>
        <div className={styles.searchBox}>
          <span>🔍</span>
          <input
            placeholder="Search products…"
            value={search}
            onChange={handleSearch}
          />
          {search && <button onClick={() => { setSearch(''); loadProducts() }}>✕</button>}
        </div>
        <div className={styles.sortWrap}>
          <button className={styles.sortBtn} onClick={() => setShowSort(s => !s)}>
            ⇅ {SORT_OPTIONS.find(s => s.value === sort)?.label || 'Sort'}
          </button>
          {showSort && (
            <div className={styles.sortDropdown}>
              {SORT_OPTIONS.map(o => (
                <button key={o.value}
                  className={`${styles.sortOpt} ${sort === o.value ? styles.sortActive : ''}`}
                  onClick={() => { setSort(o.value); setShowSort(false) }}>
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Category chips ── */}
      <div className={styles.catScroll}>
        {CATEGORIES.map(c => (
          <button key={c}
            className={`${styles.catPill} ${category === c ? styles.catActive : ''}`}
            onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* ── Results header ── */}
      <div className={styles.resultsBar}>
        <span className={styles.resultCount}>
          {loading ? 'Loading…' : `${filtered.length} product${filtered.length !== 1 ? 's' : ''}`}
        </span>
        {category !== 'All' && (
          <button className={styles.clearFilter} onClick={() => setCategory('All')}>
            Clear filter ✕
          </button>
        )}
      </div>

      {/* ── Grid ── */}
      {loading ? (
        <div className={styles.grid}>
          {[...Array(8)].map((_,i) => (
            <div key={i} style={{ borderRadius:20, overflow:'hidden', border:'1px solid var(--border)' }}>
              <div className="skeleton" style={{ height:120 }} />
              <div style={{ padding:12, display:'flex', flexDirection:'column', gap:8 }}>
                <div className="skeleton" style={{ height:14, width:'70%' }} />
                <div className="skeleton" style={{ height:12, width:'40%' }} />
                <div className="skeleton" style={{ height:34, borderRadius:10 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <span>😔</span>
          <p>No products found</p>
          <button className="btn btn-outline" onClick={() => { setSearch(''); setCategory('All') }}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  )
}
