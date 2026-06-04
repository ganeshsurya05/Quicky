// =============================================
// QUICKY Delivery Partner App — Router
// =============================================
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

import Layout from './components/common/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import AvailableOrdersPage from './pages/AvailableOrdersPage'
import OrderDetailsPage from './pages/OrderDetailsPage'
import ActiveDeliveriesPage from './pages/ActiveDeliveriesPage'
import EarningsPage from './pages/EarningsPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected — inside Layout (Navbar) */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="orders/available" element={<AvailableOrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailsPage />} />
        <Route path="active-deliveries" element={<ActiveDeliveriesPage />} />
        <Route path="earnings" element={<EarningsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
