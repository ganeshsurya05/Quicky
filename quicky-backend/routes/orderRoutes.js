// ============================================
// QUICKY - Order Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  createOrder,
  acceptOrder,
  rejectOrder,
  selectShop,
  updateOrderStatus,
  cancelOrder,
  getOrderById,
  getAllOrders,
  getAnalytics,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const { createOrderRules, validate } = require('../middleware/validate');

router.use(protect);

// GET  /api/orders/analytics  — admin
router.get('/analytics', authorize('admin'), getAnalytics);

// GET  /api/orders             — admin: all orders
router.get('/', authorize('admin'), getAllOrders);

// POST /api/orders             — user: place order
router.post('/', authorize('user'), createOrderRules, validate, createOrder);

// GET  /api/orders/:id
router.get('/:id', getOrderById);

// PUT  /api/orders/:id/accept  — partner
router.put('/:id/accept', authorize('partner'), acceptOrder);

// PUT  /api/orders/:id/reject  — partner
router.put('/:id/reject', authorize('partner'), rejectOrder);

// PUT  /api/orders/:id/select-shop — partner
router.put('/:id/select-shop', authorize('partner'), selectShop);

// PUT  /api/orders/:id/status  — partner updates status
router.put('/:id/status', authorize('partner'), updateOrderStatus);

// PUT  /api/orders/:id/cancel  — user or admin
router.put('/:id/cancel', cancelOrder);

module.exports = router;
