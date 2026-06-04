// =============================================
// QUICKY Customer App — Router
// =============================================
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

import Layout        from './components/common/Layout'
import LoginPage     from './pages/LoginPage'
import RegisterPage  from './pages/RegisterPage'
import HomePage      from './pages/HomePage'
import ProductsPage  from './pages/ProductsPage'
import CartPage      from './pages/CartPage'
import CheckoutPage  from './pages/CheckoutPage'
import OrderSuccess  from './pages/OrderSuccess'
import TrackingPage  from './pages/TrackingPage'
import OrdersPage    from './pages/OrdersPage'
import ProfilePage   from './pages/ProfilePage'

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected — inside Layout (Navbar + CartBar) */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index            element={<HomePage />} />
        <Route path="products"  element={<ProductsPage />} />
        <Route path="cart"      element={<CartPage />} />
        <Route path="checkout"  element={<CheckoutPage />} />
        <Route path="orders"    element={<OrdersPage />} />
        <Route path="track/:id" element={<TrackingPage />} />
        <Route path="success/:id" element={<OrderSuccess />} />
        <Route path="profile"   element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
