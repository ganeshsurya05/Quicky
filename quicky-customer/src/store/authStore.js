// =============================================
// QUICKY — Auth Store (Zustand)
// =============================================
import { create } from 'zustand'

const stored = () => {
  try {
    const u = localStorage.getItem('quicky_user')
    return u ? JSON.parse(u) : null
  } catch { return null }
}

export const useAuthStore = create((set) => ({
  user:  stored(),
  token: localStorage.getItem('quicky_token') || null,
  isAuthenticated: !!localStorage.getItem('quicky_token'),

  login: (user, token) => {
    localStorage.setItem('quicky_token', token)
    localStorage.setItem('quicky_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('quicky_token')
    localStorage.removeItem('quicky_user')
    set({ user: null, token: null, isAuthenticated: false })
  },

  updateUser: (user) => {
    localStorage.setItem('quicky_user', JSON.stringify(user))
    set({ user })
  },
}))
