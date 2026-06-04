// ============================================
// QUICKY - Partner Controller
// ============================================

const Partner = require('../models/Partner');
const Order = require('../models/Order');
const logger = require('../utils/logger');

/**
 * @desc    Get partner profile
 * @route   GET /api/partners/profile
 * @access  Private (partner)
 */
const getProfile = async (req, res, next) => {
  try {
    const partner = await Partner.findById(req.user._id);
    res.json({ success: true, data: partner });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle online/offline status
 * @route   PUT /api/partners/toggle-status
 * @access  Private (partner)
 */
const toggleOnlineStatus = async (req, res, next) => {
  try {
    const partner = await Partner.findById(req.user._id);
    partner.onlineStatus = !partner.onlineStatus;
    await partner.save();

    // Emit status change via socket if io is available
    if (req.io) {
      req.io.emit('partnerStatusChanged', {
        partnerId: partner._id,
        onlineStatus: partner.onlineStatus,
      });
    }

    logger.info(`Partner ${partner.name} is now ${partner.onlineStatus ? 'ONLINE' : 'OFFLINE'}`);
    res.json({
      success: true,
      message: `You are now ${partner.onlineStatus ? 'online' : 'offline'}.`,
      onlineStatus: partner.onlineStatus,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update partner real-time location
 * @route   PUT /api/partners/location
 * @access  Private (partner)
 */
const updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'latitude and longitude are required.' });
    }

    const partner = await Partner.findByIdAndUpdate(
      req.user._id,
      {
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
      },
      { new: true }
    );

    // Broadcast location to relevant users (those with active orders)
    if (req.io) {
      const activeOrder = await Order.findOne({
        partnerId: partner._id,
        status: { $in: ['accepted', 'shop_selected', 'picking', 'on_the_way'] },
      });

      if (activeOrder) {
        req.io.to(`order_${activeOrder._id}`).emit('locationUpdate', {
          partnerId: partner._id,
          latitude,
          longitude,
          orderId: activeOrder._id,
        });
      }
    }

    res.json({ success: true, message: 'Location updated.', data: { latitude, longitude } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders assigned to this partner
 * @route   GET /api/partners/orders
 * @access  Private (partner)
 */
const getPartnerOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { partnerId: req.user._id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('userId', 'name phone')
      .populate('shopId', 'name location')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get partner earnings summary
 * @route   GET /api/partners/earnings
 * @access  Private (partner)
 */
const getEarnings = async (req, res, next) => {
  try {
    const partner = await Partner.findById(req.user._id);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await Order.countDocuments({
      partnerId: req.user._id,
      status: 'delivered',
      deliveredAt: { $gte: today },
    });

    res.json({
      success: true,
      data: {
        totalEarnings: partner.totalEarnings,
        todayEarnings: partner.todayEarnings,
        totalDeliveries: partner.totalDeliveries,
        todayDeliveries: todayOrders,
        rating: partner.rating,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all partners (admin)
 * @route   GET /api/partners
 * @access  Private (admin)
 */
const getAllPartners = async (req, res, next) => {
  try {
    const { online } = req.query;
    const filter = {};
    if (online !== undefined) filter.onlineStatus = online === 'true';

    const partners = await Partner.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: partners.length, data: partners });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  toggleOnlineStatus,
  updateLocation,
  getPartnerOrders,
  getEarnings,
  getAllPartners,
};
