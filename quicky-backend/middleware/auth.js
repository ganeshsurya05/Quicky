// ============================================
// QUICKY - Auth Middleware (JWT Verification)
// ============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Partner = require('../models/Partner');

/**
 * Protect routes — verifies JWT token from Authorization header
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user or partner based on role in token
    if (decoded.role === 'partner') {
      req.user = await Partner.findById(decoded.id);
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Partner not found.' });
      }
    } else {
      req.user = await User.findById(decoded.id);
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found.' });
      }
    }

    req.user.role = decoded.role;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

/**
 * Authorize specific roles
 * Usage: authorize('admin') or authorize('admin', 'partner')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
