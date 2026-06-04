// =============================================
// QUICKY Customer — API Service
// =============================================
import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 })

// Attach JWT token to every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('quicky_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// Global error handling
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.message || 'Something went wrong'
    // Only redirect on 401 if NOT on login/register routes
    const isAuthRoute = err.config?.url?.includes('/auth/login') || err.config?.url?.includes('/auth/register')
    if (err.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('quicky_token')
      localStorage.removeItem('quicky_user')
      window.location.href = '/login'
    }
    return Promise.reject({ message: msg, status: err.response?.status })
  }
)

// ── Auth ─────────────────────────────────────
export const authAPI = {
  register: data => api.post('/auth/register/user', data),
  login:    data => api.post('/auth/login/user', data),
  me:       ()   => api.get('/auth/me'),
}

// ── Products ──────────────────────────────────
export const productAPI = {
  getAll:      params => api.get('/products', { params }),
  getById:     id     => api.get(`/products/${id}`),
  search:      q      => api.get('/products/search', { params: { q } }),
  getCategories: ()  => api.get('/products/categories'),
}

// ── Orders ────────────────────────────────────
export const orderAPI = {
  create:    data => api.post('/orders', data),
  getById:   id   => api.get(`/orders/${id}`),
  getMyOrders: () => api.get('/users/orders'),
  cancel:    (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
}

// ── Payments ─────────────────────────────────
export const paymentAPI = {
  pay:    data  => api.post('/payments/pay', data),
  getByOrder: id => api.get(`/payments/order/${id}`),
}

// ── User ─────────────────────────────────────
export const userAPI = {
  getProfile:     ()   => api.get('/users/profile'),
  updateProfile:  data => api.put('/users/profile', data),
  updateLocation: data => api.put('/users/location', data),
  addAddress:     data => api.post('/users/addresses', data),
}

export default api
