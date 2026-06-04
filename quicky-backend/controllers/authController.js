// ============================================
// QUICKY - Auth Controller
// ============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Partner = require('../models/Partner');
const logger = require('../utils/logger');

/**
 * Generate JWT token
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register/user
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, phone, email, password } = req.body;

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Phone number already registered.' });
    }

    const user = await User.create({ name, phone, email, password });
    const token = generateToken(user._id, user.role);

    logger.info(`New user registered: ${phone}`);
    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Register a new delivery partner
 * @route   POST /api/auth/register/partner
 * @access  Public
 */
const registerPartner = async (req, res, next) => {
  try {
    const { name, phone, email, password, vehicleType } = req.body;

    const existingPartner = await Partner.findOne({ phone });
    if (existingPartner) {
      return res.status(400).json({ success: false, message: 'Phone number already registered.' });
    }

    const partner = await Partner.create({ name, phone, email, password, vehicleType });
    const token = generateToken(partner._id, 'partner');

    logger.info(`New partner registered: ${phone}`);
    res.status(201).json({
      success: true,
      message: 'Partner registered successfully.',
      token,
      partner: {
        id: partner._id,
        name: partner.name,
        phone: partner.phone,
        role: 'partner',
        vehicleType: partner.vehicleType,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login/user
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Password mismatch.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const token = generateToken(user._id, user.role);

    logger.info(`User logged in: ${phone}`);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login delivery partner
 * @route   POST /api/auth/login/partner
 * @access  Public
 */
const loginPartner = async (req, res, next) => {
  try {
    const { phone, password } = req.body;

    const partner = await Partner.findOne({ phone }).select('+password');
    if (!partner) {
      return res.status(401).json({ success: false, message: 'Partner not found.' });
    }

    const isMatch = await partner.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Password mismatch.' });
    }

    if (!partner.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const token = generateToken(partner._id, 'partner');

    logger.info(`Partner logged in: ${phone}`);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      partner: {
        id: partner._id,
        name: partner.name,
        phone: partner.phone,
        role: 'partner',
        onlineStatus: partner.onlineStatus,
        vehicleType: partner.vehicleType,
        rating: partner.rating,
        totalDeliveries: partner.totalDeliveries,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged-in profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

module.exports = { registerUser, registerPartner, loginUser, loginPartner, getMe };
