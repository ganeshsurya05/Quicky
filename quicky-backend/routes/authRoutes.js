// ============================================
// QUICKY - Auth Routes
// ============================================

const express = require('express');
const router = express.Router();
const {
  registerUser,
  registerPartner,
  loginUser,
  loginPartner,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerUserRules, loginRules, validate } = require('../middleware/validate');

// POST /api/auth/register/user
router.post('/register/user', registerUserRules, validate, registerUser);

// POST /api/auth/register/partner
router.post('/register/partner', registerUserRules, validate, registerPartner);

// POST /api/auth/login/user
router.post('/login/user', loginRules, validate, loginUser);

// POST /api/auth/login/partner
router.post('/login/partner', loginRules, validate, loginPartner);

// GET /api/auth/me
router.get('/me', protect, getMe);

module.exports = router;
