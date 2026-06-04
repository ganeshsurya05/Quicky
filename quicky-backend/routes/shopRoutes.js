// ============================================
// QUICKY - Shop Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  addShop,
  getAllShops,
  getShopById,
  getNearbyShops,
  getRankedShops,
  addProductToShop,
  updateShop,
} = require('../controllers/shopController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllShops);
router.get('/nearby', getNearbyShops);
router.get('/:id', getShopById);

// Partner route — get ranked shops for an order
router.post('/ranked', protect, authorize('partner'), getRankedShops);

// Admin-only routes
router.post('/', protect, authorize('admin'), addShop);
router.put('/:id', protect, authorize('admin'), updateShop);
router.post('/:id/products', protect, authorize('admin'), addProductToShop);

module.exports = router;
