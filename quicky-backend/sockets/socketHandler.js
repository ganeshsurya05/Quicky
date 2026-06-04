// ============================================
// QUICKY - Socket.io Real-Time Handler
// ============================================

const Partner = require('../models/Partner');
const logger = require('../utils/logger');

const initSocket = (server) => {
  const { Server } = require('socket.io');

  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60000,
  });

  // Track connected sockets
  const connectedUsers = new Map();     // userId -> socketId
  const connectedPartners = new Map();  // partnerId -> socketId

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // ── User joins their personal room ──────────────────────
    socket.on('userJoin', ({ userId }) => {
      socket.join(`user_${userId}`);
      connectedUsers.set(userId, socket.id);
      logger.info(`User ${userId} joined room user_${userId}`);
    });

    // ── Partner comes online and registers socket ────────────
    socket.on('partnerJoin', async ({ partnerId }) => {
      socket.join(`partner_${partnerId}`);
      connectedPartners.set(partnerId, socket.id);

      // Save socketId to DB for targeted emissions
      try {
        await Partner.findByIdAndUpdate(partnerId, { socketId: socket.id });
      } catch (err) {
        logger.error(`Failed to save socketId for partner ${partnerId}: ${err.message}`);
      }

      logger.info(`Partner ${partnerId} joined with socket ${socket.id}`);
    });

    // ── Partner joins a specific order room ─────────────────
    socket.on('joinOrderRoom', ({ orderId }) => {
      socket.join(`order_${orderId}`);
      logger.info(`Socket ${socket.id} joined order room: order_${orderId}`);
    });

    // ── User joins order room to receive live tracking ───────
    socket.on('trackOrder', ({ orderId, userId }) => {
      socket.join(`order_${orderId}`);
      logger.info(`User ${userId} is tracking order ${orderId}`);
    });

    // ── Partner broadcasts real-time location ────────────────
    socket.on('partnerLocation', ({ partnerId, latitude, longitude, orderId }) => {
      if (orderId) {
        // Broadcast to everyone tracking this order
        io.to(`order_${orderId}`).emit('locationUpdate', {
          partnerId,
          latitude,
          longitude,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // ── Partner updates order status via socket ──────────────
    socket.on('updateOrderStatus', ({ orderId, status, userId }) => {
      io.to(`user_${userId}`).emit('orderStatusUpdated', {
        orderId,
        status,
        timestamp: new Date().toISOString(),
      });
      logger.info(`Order ${orderId} status updated to ${status} via socket`);
    });

    // ── Admin room for dashboard monitoring ──────────────────
    socket.on('adminJoin', () => {
      socket.join('admin_room');
      logger.info(`Admin joined monitoring room`);
    });

    // ── Broadcast new order to admin dashboard ───────────────
    socket.on('broadcastToAdmin', (data) => {
      io.to('admin_room').emit('adminNewOrder', data);
    });

    // ── Partner goes offline ─────────────────────────────────
    socket.on('partnerOffline', async ({ partnerId }) => {
      connectedPartners.delete(partnerId);
      try {
        await Partner.findByIdAndUpdate(partnerId, {
          onlineStatus: false,
          socketId: null,
        });
      } catch (err) {
        logger.error(`Failed to update partner offline: ${err.message}`);
      }
      io.emit('partnerStatusChanged', { partnerId, onlineStatus: false });
      logger.info(`Partner ${partnerId} went offline`);
    });

    // ── Handle disconnection ─────────────────────────────────
    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${socket.id}`);

      // Find if a partner disconnected and mark them offline
      for (const [partnerId, socketId] of connectedPartners.entries()) {
        if (socketId === socket.id) {
          connectedPartners.delete(partnerId);
          try {
            await Partner.findByIdAndUpdate(partnerId, {
              onlineStatus: false,
              socketId: null,
            });
            io.emit('partnerStatusChanged', { partnerId, onlineStatus: false });
            logger.info(`Partner ${partnerId} marked offline after disconnect`);
          } catch (err) {
            logger.error(`Disconnect cleanup error: ${err.message}`);
          }
          break;
        }
      }

      // Clean up user map
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
    });
  });

  // Attach helper to emit to a specific user from controllers
  io.emitToUser = (userId, event, data) => {
    io.to(`user_${userId}`).emit(event, data);
  };

  io.emitToPartner = (partnerId, event, data) => {
    io.to(`partner_${partnerId}`).emit(event, data);
  };

  io.emitToOrder = (orderId, event, data) => {
    io.to(`order_${orderId}`).emit(event, data);
  };

  logger.info('⚡ Socket.io initialized');
  return io;
};

module.exports = initSocket;
