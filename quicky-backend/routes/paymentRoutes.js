// ============================================
// QUICKY - Payment Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  processPayment,
  processRefund,
  getPaymentByOrder,
  confirmCODCollection,
  getAllPayments,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// POST /api/payments/pay           — user initiates payment
router.post('/pay', authorize('user'), processPayment);

// GET  /api/payments/order/:orderId — get payment details for an order
router.get('/order/:orderId', getPaymentByOrder);

// PUT  /api/payments/cod-collected/:orderId — partner confirms COD collection
router.put('/cod-collected/:orderId', authorize('partner'), confirmCODCollection);

// POST /api/payments/:id/refund    — admin processes refund
router.post('/:id/refund', authorize('admin'), processRefund);

// GET  /api/payments               — admin: all payments
router.get('/', authorize('admin'), getAllPayments);

module.exports = router;
