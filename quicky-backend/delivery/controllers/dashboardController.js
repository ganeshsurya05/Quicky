// ============================================
// QUICKY - Delivery Partner Dashboard Controller
// ============================================

const DeliveryPartner = require('../models/DeliveryPartner');
const Order = require('../../models/Order');
const logger = require('../../utils/logger');

/**
 * @desc    Toggle availability status (online/offline)
 * @route   PUT /api/delivery/availability
 * @access  Private (delivery_partner)
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const partnerId = req.user._id;
    const { isAvailable } = req.body;

    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    const previousStatus = partner.isAvailable;
    partner.isAvailable = isAvailable;
    partner.isOnline = isAvailable;
    partner.lastActiveAt = new Date();

    if (isAvailable) {
      logger.info(`Delivery partner ${partner.name} is now AVAILABLE`);
    } else {
      logger.info(`Delivery partner ${partner.name} is now UNAVAILABLE`);
    }

    await partner.save();

    // Emit via socket if io is available
    if (req.io) {
      req.io.emit('partnerAvailabilityChanged', {
        partnerId: partner._id,
        isAvailable: partner.isAvailable,
        isOnline: partner.isOnline,
      });
    }

    res.json({
      success: true,
      message: `You are now ${isAvailable ? 'available' : 'unavailable'} for deliveries.`,
      isAvailable: partner.isAvailable,
      isOnline: partner.isOnline,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update real-time location
 * @route   PUT /api/delivery/location
 * @access  Private (delivery_partner)
 */
const updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required.',
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates provided.',
      });
    }

    const partner = await DeliveryPartner.findByIdAndUpdate(
      req.user._id,
      {
        currentLocation: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        lastActiveAt: new Date(),
      },
      { new: true }
    );

    // Broadcast location to relevant order socket rooms
    if (req.io) {
      const activeOrder = await Order.findOne({
        partnerId: partner._id,
        status: { $in: ['accepted', 'picking', 'on_the_way'] },
      });

      if (activeOrder) {
        req.io.to(`order_${activeOrder._id}`).emit('partnerLocationUpdated', {
          partnerId: partner._id,
          latitude,
          longitude,
          timestamp: new Date(),
        });
      }
    }

    res.json({
      success: true,
      message: 'Location updated successfully.',
      data: {
        latitude,
        longitude,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/delivery/dashboard
 * @access  Private (delivery_partner)
 */
const getDashboard = async (req, res, next) => {
  try {
    const partnerId = req.user._id;

    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    // Get today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await Order.countDocuments({
      partnerId: partnerId,
      status: 'delivered',
      deliveredAt: { $gte: today },
    });

    // Get active deliveries
    const activeDeliveries = await Order.find({
      partnerId: partnerId,
      status: { $in: ['accepted', 'picking', 'on_the_way'] },
    }).populate('userId', 'name phone').populate('shopId', 'name');

    // Get this week's earnings
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weekEarnings = await Order.aggregate([
      {
        $match: {
          partnerId: partnerId,
          status: 'delivered',
          deliveredAt: { $gte: weekAgo },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$deliveryFee' },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        personalInfo: {
          name: partner.name,
          phone: partner.phone,
          email: partner.email,
          vehicleType: partner.vehicleType,
          rating: partner.rating,
        },
        status: {
          isAvailable: partner.isAvailable,
          isOnline: partner.isOnline,
          isVerified: partner.isVerified,
          isBanned: partner.isBanned,
        },
        stats: {
          totalDeliveries: partner.totalDeliveries,
          completedDeliveries: partner.completedDeliveries,
          cancelledDeliveries: partner.cancelledDeliveries,
          activeDeliveries: partner.activeDeliveries,
          successRate: partner.getSuccessRate(),
        },
        todayStats: {
          todayDeliveries: todayOrders,
          todayEarnings: partner.todayEarnings,
          activeOrders: activeDeliveries.length,
        },
        earnings: {
          todayEarnings: partner.todayEarnings,
          weeklyEarnings: weekEarnings[0]?.total || 0,
          monthlyEarnings: partner.monthlyEarnings,
          totalEarnings: partner.totalEarnings,
        },
        activeOrders: activeDeliveries,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get earnings summary
 * @route   GET /api/delivery/earnings
 * @access  Private (delivery_partner)
 */
const getEarnings = async (req, res, next) => {
  try {
    const { period = 'today' } = req.query;
    const partnerId = req.user._id;

    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    let dateFilter = new Date();

    if (period === 'today') {
      dateFilter.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      dateFilter.setDate(dateFilter.getDate() - 7);
    } else if (period === 'month') {
      dateFilter.setMonth(dateFilter.getMonth() - 1);
    }

    const orders = await Order.find({
      partnerId: partnerId,
      status: 'delivered',
      deliveredAt: { $gte: dateFilter },
    }).sort({ deliveredAt: -1 });

    const totalEarnings = orders.reduce((sum, order) => sum + (order.deliveryFee || 50), 0);

    res.json({
      success: true,
      data: {
        period,
        totalDeliveries: orders.length,
        totalEarnings,
        averagePerDelivery: orders.length > 0 ? (totalEarnings / orders.length).toFixed(2) : 0,
        orders: orders.map((order) => ({
          orderId: order._id,
          earnings: order.deliveryFee || 50,
          deliveredAt: order.deliveredAt,
          totalPrice: order.totalPrice,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get delivery partner performance/analytics
 * @route   GET /api/delivery/analytics
 * @access  Private (delivery_partner)
 */
const getAnalytics = async (req, res, next) => {
  try {
    const partnerId = req.user._id;

    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Delivery partner not found.',
      });
    }

    // Get all orders
    const allOrders = await Order.find({ partnerId: partnerId });

    // Calculate metrics
    const completedCount = allOrders.filter((o) => o.status === 'delivered').length;
    const cancelledCount = allOrders.filter((o) => o.status === 'cancelled').length;
    const successRate = partner.getSuccessRate();

    // Get average delivery time
    const avgDeliveryTime =
      completedCount > 0
        ? allOrders
            .filter((o) => o.status === 'delivered' && o.deliveredAt)
            .reduce((sum, o) => {
              const deliveryTime = new Date(o.deliveredAt) - new Date(o.createdAt);
              return sum + deliveryTime;
            }, 0) / completedCount / (1000 * 60) // Convert to minutes
        : 0;

    res.json({
      success: true,
      data: {
        rating: partner.rating,
        successRate: parseFloat(successRate),
        totalOrders: allOrders.length,
        completedOrders: completedCount,
        cancelledOrders: cancelledCount,
        averageDeliveryTimeMinutes: Math.round(avgDeliveryTime),
        totalEarnings: partner.totalEarnings,
        activeDeliveries: partner.activeDeliveries,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  toggleAvailability,
  updateLocation,
  getDashboard,
  getEarnings,
  getAnalytics,
};
