// =============================================
// QUICKY — Cart Store (Zustand)
// =============================================
import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],   // [{ productId, name, price, emoji, unit, quantity }]

  addItem: (product) => {
    const { items } = get()
    const existing = items.find(i => i.productId === product._id)
    if (existing) {
      set({ items: items.map(i =>
        i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i
      )})
    } else {
      set({ items: [...items, {
        productId: product._id,
        name:      product.name,
        price:     product.price,
        emoji:     product.emoji,
        unit:      product.unit,
        quantity:  1,
      }]})
    }
  },

  removeItem: (productId) => {
    const { items } = get()
    const existing = items.find(i => i.productId === productId)
    if (!existing) return
    if (existing.quantity === 1) {
      set({ items: items.filter(i => i.productId !== productId) })
    } else {
      set({ items: items.map(i =>
        i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
      )})
    }
  },

  clearCart: () => set({ items: [] }),

  getQuantity: (productId) => {
    const item = get().items.find(i => i.productId === productId)
    return item ? item.quantity : 0
  },

  get total()    { return get().items.reduce((s, i) => s + i.price * i.quantity, 0) },
  get count()    { return get().items.reduce((s, i) => s + i.quantity, 0) },
  get delivery() { return get().total > 199 ? 0 : 20 },
  get grandTotal(){ return get().total + get().delivery },
}))
