import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

let socket = null

export const initSocket = (token) => {
  if (socket) return socket

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  })

  socket.on('connected', (data) => {
    console.log('Socket connected:', data)
  })

  socket.on('disconnect', () => {
    console.log('Socket disconnected')
  })

  socket.on('error', (error) => {
    console.error('Socket error:', error)
  })

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

// Event listeners
export const onPartnerOnline = (callback) => {
  if (socket) socket.on('partnerOnline', callback)
}

export const onPartnerOffline = (callback) => {
  if (socket) socket.on('partnerOffline', callback)
}

export const onPartnerLocationUpdated = (callback) => {
  if (socket) socket.on('partnerLocationUpdated', callback)
}

export const onNewOrder = (callback) => {
  if (socket) socket.on('newOrderAvailable', callback)
}

export const onOrderStatusUpdated = (callback) => {
  if (socket) socket.on('deliveryStatusUpdated', callback)
}

// Event emitters
export const emitGoOnline = () => {
  if (socket) socket.emit('goOnline')
}

export const emitGoOffline = () => {
  if (socket) socket.emit('goOffline')
}

export const emitLocationUpdate = (latitude, longitude) => {
  if (socket) socket.emit('locationUpdate', { latitude, longitude })
}

export const emitOrderAccepted = (orderId) => {
  if (socket) socket.emit('orderAccepted', { orderId })
}

export const emitOrderStatusUpdate = (orderId, status) => {
  if (socket) socket.emit('orderStatusUpdate', { orderId, status })
}
