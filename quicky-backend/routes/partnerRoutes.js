// ============================================
// QUICKY - Partner Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  getProfile,
  toggleOnlineStatus,
  updateLocation,
  getPartnerOrders,
  getEarnings,
  getAllPartners,
} = require('../controllers/partnerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// GET  /api/partners/profile
router.get('/profile', authorize('partner'), getProfile);

// PUT  /api/partners/toggle-status
router.put('/toggle-status', authorize('partner'), toggleOnlineStatus);

// PUT  /api/partners/location
router.put('/location', authorize('partner'), updateLocation);

// GET  /api/partners/orders
router.get('/orders', authorize('partner'), getPartnerOrders);

// GET  /api/partners/earnings
router.get('/earnings', authorize('partner'), getEarnings);

// GET  /api/partners  — admin only
router.get('/', authorize('admin'), getAllPartners);

module.exports = router;
