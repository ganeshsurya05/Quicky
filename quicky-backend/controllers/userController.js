// ============================================
// QUICKY - User Controller
// ============================================

const User = require('../models/User');
const Order = require('../models/Order');

/**
 * @desc    Get user profile
 * @route   GET /api/users/profile
 * @access  Private (user)
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private (user)
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user live location
 * @route   PUT /api/users/location
 * @access  Private (user)
 */
const updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude, address } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'latitude and longitude are required.' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        location: {
          type: 'Point',
          coordinates: [longitude, latitude], // MongoDB uses [lng, lat]
          address: address || '',
        },
      },
      { new: true }
    );

    res.json({ success: true, message: 'Location updated.', data: user.location });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add delivery address
 * @route   POST /api/users/addresses
 * @access  Private (user)
 */
const addAddress = async (req, res, next) => {
  try {
    const { label, address, latitude, longitude } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          addresses: {
            label,
            address,
            coordinates: [longitude, latitude],
          },
        },
      },
      { new: true }
    );
    res.json({ success: true, data: user.addresses });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's order history
 * @route   GET /api/users/orders
 * @access  Private (user)
 */
const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('shopId', 'name location')
      .populate('partnerId', 'name phone rating')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (admin only)
 * @route   GET /api/users
 * @access  Private (admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const users = await User.find()
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    const total = await User.countDocuments();
    res.json({ success: true, count: users.length, total, data: users });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, updateLocation, addAddress, getUserOrders, getAllUsers };
