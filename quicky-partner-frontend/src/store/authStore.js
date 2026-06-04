import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'
import toast from 'react-hot-toast'

export const useAuthStore = create(
  persist(
    (set) => ({
      // State
      partner: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      // Register
      register: async (data) => {
        set({ loading: true })
        try {
          const response = await api.post('/auth/register', data)
          const { token, partner } = response.data

          set({
            partner,
            token,
            isAuthenticated: true,
            loading: false,
          })

          localStorage.setItem('token', token)
          toast.success('Registration successful!')
          return response.data
        } catch (error) {
          set({ loading: false })
          const message = error.response?.data?.message || 'Registration failed'
          toast.error(message)
          throw error
        }
      },

      // Login
      login: async (phone, password) => {
        set({ loading: true })
        try {
          const response = await api.post('/auth/login', { phone, password })
          const { token, partner } = response.data

          set({
            partner,
            token,
            isAuthenticated: true,
            loading: false,
          })

          localStorage.setItem('token', token)
          toast.success('Login successful!')
          return response.data
        } catch (error) {
          set({ loading: false })
          const message = error.response?.data?.message || 'Login failed'
          toast.error(message)
          throw error
        }
      },

      // Logout
      logout: () => {
        set({
          partner: null,
          token: null,
          isAuthenticated: false,
        })
        localStorage.removeItem('token')
        toast.success('Logged out successfully')
      },

      // Get Profile
      getProfile: async () => {
        try {
          const response = await api.get('/auth/profile')
          set({ partner: response.data.data })
          return response.data.data
        } catch (error) {
          console.error('Failed to fetch profile:', error)
          throw error
        }
      },

      // Update Profile
      updateProfile: async (data) => {
        try {
          const response = await api.put('/auth/profile', data)
          set({ partner: response.data.data })
          toast.success('Profile updated successfully!')
          return response.data.data
        } catch (error) {
          const message = error.response?.data?.message || 'Update failed'
          toast.error(message)
          throw error
        }
      },

      // Change Password
      changePassword: async (currentPassword, newPassword) => {
        try {
          await api.put('/auth/change-password', {
            currentPassword,
            newPassword,
          })
          toast.success('Password changed successfully!')
        } catch (error) {
          const message = error.response?.data?.message || 'Password change failed'
          toast.error(message)
          throw error
        }
      },

      // Initialize from localStorage
      initialize: async () => {
        const token = localStorage.getItem('token')
        if (token) {
          set({ token, isAuthenticated: true })
          try {
            const response = await api.get('/auth/profile')
            set({ partner: response.data.data })
          } catch (error) {
            localStorage.removeItem('token')
            set({ token: null, isAuthenticated: false })
          }
        }
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ token: state.token }),
    }
  )
)
