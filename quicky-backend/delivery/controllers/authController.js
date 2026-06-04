// ============================================
// QUICKY - Delivery Partner Auth Controller
// ============================================

const jwt = require('jsonwebtoken');
const DeliveryPartner = require('../models/DeliveryPartner');
const logger = require('../../utils/logger');

/**
 * Generate JWT token for delivery partner
 */
const generateToken = (id, role = 'delivery_partner') => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * @desc    Register a new delivery partner
 * @route   POST /api/delivery/register
 * @access  Public
 */
const registerDeliveryPartner = async (req, res, next) => {
  try {
    const { name, phone, email, password, vehicleType, licenseNumber, vehicleNumber } = req.body;

    // Check if phone already registered
    let existingPartner = await DeliveryPartner.findOne({ phone });
    if (existingPartner) {
      return res.status(400).json({
        success: false,
        message: 'Phone number already registered as a delivery partner.',
      });
    }

    // Check if email already registered
    if (email) {
      existingPartner = await DeliveryPartner.findOne({ email });
      if (existingPartner) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered as a delivery partner.',
        });
      }
    }

    // Check if license number already registered
    existingPartner = await DeliveryPartner.findOne({ licenseNumber });
    if (existingPartner) {
      return res.status(400).json({
        success: false,
        message: 'License number already registered.',
      });
    }

    // Create new delivery partner
    const partner = await DeliveryPartner.create({
      name,
      phone,
      email,
      password,
      vehicleType,
      licenseNumber,
      vehicleNumber,
      isActive: true,
      isVerified: false, // Admin will verify documents
    });

    // Generate token
    const token = generateToken(partner._id, 'delivery_partner');

    logger.info(`New delivery partner registered: ${phone}`);
    res.status(201).json({
      success: true,
      message: 'Registration successful. Please upload documents for verification.',
      token,
      partner: {
        id: partner._id,
        name: partner.name,
        phone: partner.phone,
        email: partner.email,
        vehicleType: partner.vehicleType,
        role: 'delivery_partner',
        isVerified: partner.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login delivery partner
 * @route   POST /api/delivery/login
 * @access  Public
 */
const loginDeliveryPartner = async (req, res, next) => {
  try {
    const { phone, password } = req.body;

    // Find partner by phone
    const partner = await DeliveryPartner.findOne({ phone }).select('+password');
    if (!partner) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone or password.',
      });
    }

    // Check password
    const isMatch = await partner.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone or password.',
      });
    }

    // Check if banned
    if (partner.isBanned) {
      return res.status(403).json({
        success: false,
        message: `Account is banned. Reason: ${partner.banReason || 'Contact support'}`,
      });
    }

    // Check if active
    if (!partner.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    // Generate token
    const token = generateToken(partner._id, 'delivery_partner');

    // Update last active time
    partner.lastActiveAt = new Date();
    await partner.save();

    logger.info(`Delivery partner logged in: ${phone}`);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      partner: {
        id: partner._id,
        name: partner.name,
        phone: partner.phone,
        email: partner.email,
        vehicleType: partner.vehicleType,
        role: 'delivery_partner',
        isVerified: partner.isVerified,
        isAvailable: partner.isAvailable,
        rating: partner.rating,
        totalDeliveries: partner.totalDeliveries,
        completedDeliveries: partner.completedDeliveries,
        todayDeliveries: partner.todayDeliveries,
        todayEarnings: partner.todayEarnings,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get delivery partner profile
 * @route   GET /api/delivery/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const partner = await DeliveryPartner.findById(req.user._id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    res.json({
      success: true,
      data: {
        id: partner._id,
        name: partner.name,
        phone: partner.phone,
        email: partner.email,
        vehicleType: partner.vehicleType,
        licenseNumber: partner.licenseNumber,
        vehicleNumber: partner.vehicleNumber,
        isVerified: partner.isVerified,
        isAvailable: partner.isAvailable,
        isOnline: partner.isOnline,
        rating: partner.rating,
        totalDeliveries: partner.totalDeliveries,
        completedDeliveries: partner.completedDeliveries,
        cancelledDeliveries: partner.cancelledDeliveries,
        activeDeliveries: partner.activeDeliveries,
        todayDeliveries: partner.todayDeliveries,
        todayEarnings: partner.todayEarnings,
        weeklyEarnings: partner.weeklyEarnings,
        monthlyEarnings: partner.monthlyEarnings,
        successRate: partner.getSuccessRate(),
        currentLocation: partner.currentLocation,
        bankDetails: partner.bankDetails,
        emergencyContact: partner.emergencyContact,
        createdAt: partner.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update delivery partner profile
 * @route   PUT /api/delivery/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, vehicleNumber, bankDetails, emergencyContact } = req.body;

    const partner = await DeliveryPartner.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    // Update allowed fields
    if (name) partner.name = name;
    if (email) partner.email = email;
    if (vehicleNumber) partner.vehicleNumber = vehicleNumber;
    if (bankDetails) partner.bankDetails = { ...partner.bankDetails, ...bankDetails };
    if (emergencyContact) partner.emergencyContact = { ...partner.emergencyContact, ...emergencyContact };

    await partner.save();

    logger.info(`Delivery partner profile updated: ${partner.phone}`);
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/delivery/change-password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const partner = await DeliveryPartner.findById(req.user._id).select('+password');
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    // Verify current password
    const isMatch = await partner.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    // Update password
    partner.password = newPassword;
    await partner.save();

    logger.info(`Password changed for delivery partner: ${partner.phone}`);
    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerDeliveryPartner,
  loginDeliveryPartner,
  getProfile,
  updateProfile,
  changePassword,
};
