// =============================================
// QUICKY Customer — Socket.io Service
// =============================================
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

let socket = null

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, { transports: ['websocket'], autoConnect: false })
  }
  return socket
}

export const connectSocket = (userId) => {
  const s = getSocket()
  if (!s.connected) s.connect()
  s.emit('userJoin', { userId })
  return s
}

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect()
}

export const trackOrder = (orderId, userId) => {
  const s = getSocket()
  s.emit('trackOrder', { orderId, userId })
}
