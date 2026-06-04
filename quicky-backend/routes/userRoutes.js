// ============================================
// QUICKY - User Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updateLocation,
  addAddress,
  getUserOrders,
  getAllUsers,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// All routes below require authentication
router.use(protect);

// GET  /api/users/profile
router.get('/profile', getProfile);

// PUT  /api/users/profile
router.put('/profile', updateProfile);

// PUT  /api/users/location
router.put('/location', updateLocation);

// POST /api/users/addresses
router.post('/addresses', addAddress);

// GET  /api/users/orders
router.get('/orders', getUserOrders);

// GET  /api/users  — admin only
router.get('/', authorize('admin'), getAllUsers);

module.exports = router;
