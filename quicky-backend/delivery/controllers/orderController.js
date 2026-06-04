// ============================================
// QUICKY - Delivery Partner Order Controller
// ============================================

const Order = require('../../models/Order');
const DeliveryPartner = require('../models/DeliveryPartner');
const logger = require('../../utils/logger');

/**
 * @desc    Get available orders for delivery partner
 * @route   GET /api/delivery/orders/available
 * @access  Private (delivery_partner)
 */
const getAvailableOrders = async (req, res, next) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;

    const filter = {
      status: 'placed', // Orders waiting for delivery assignment
      partnerId: null, // Not yet assigned to any partner
    };

    // Optional: filter by status if provided
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const orders = await Order.find(filter)
      .populate('userId', 'name phone address')
      .populate('shopId', 'name location address')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      count: orders.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept an order as delivery partner
 * @route   POST /api/delivery/orders/:orderId/accept
 * @access  Private (delivery_partner)
 */
const acceptOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const partnerId = req.user._id;

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Check if order is available
    if (order.partnerId) {
      return res.status(400).json({
        success: false,
        message: 'Order already assigned to another partner.',
      });
    }

    if (order.status !== 'placed') {
      return res.status(400).json({
        success: false,
        message: `Order status is ${order.status}. Cannot accept this order.`,
      });
    }

    // Check if partner is verified
    const partner = await DeliveryPartner.findById(partnerId);
    if (!partner.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Only verified delivery partners can accept orders.',
      });
    }

    if (!partner.isAvailable) {
      return res.status(403).json({
        success: false,
        message: 'You are not available. Please turn on availability.',
      });
    }

    // Assign order to partner
    order.partnerId = partnerId;
    order.status = 'accepted';
    order.statusHistory.push({
      status: 'accepted',
      timestamp: new Date(),
      note: `Accepted by partner ${partner.name}`,
    });
    await order.save();

    // Update partner stats
    partner.activeDeliveries += 1;
    partner.totalDeliveries += 1;
    await partner.save();

    logger.info(`Order ${orderId} accepted by partner ${partner.name}`);

    // Emit via socket if available
    if (req.io) {
      req.io.to(`order_${orderId}`).emit('orderAccepted', {
        orderId: order._id,
        partnerId: partner._id,
        partnerName: partner.name,
        partnerPhone: partner.phone,
        vehicleType: partner.vehicleType,
      });
    }

    res.json({
      success: true,
      message: 'Order accepted successfully.',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject an order
 * @route   POST /api/delivery/orders/:orderId/reject
 * @access  Private (delivery_partner)
 */
const rejectOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.status !== 'placed') {
      return res.status(400).json({
        success: false,
        message: 'Can only reject orders in placed status.',
      });
    }

    logger.info(`Order ${orderId} rejected by partner. Reason: ${reason}`);

    res.json({
      success: true,
      message: 'Order rejected.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders assigned to this delivery partner
 * @route   GET /api/delivery/orders
 * @access  Private (delivery_partner)
 */
const getPartnerOrders = async (req, res, next) => {
  try {
    const { status, limit = 20, page = 1 } = req.query;
    const partnerId = req.user._id;

    const filter = { partnerId };
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const orders = await Order.find(filter)
      .populate('userId', 'name phone')
      .populate('shopId', 'name address location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      count: orders.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update delivery status (picked, on_the_way, delivered)
 * @route   PUT /api/delivery/orders/:orderId/status
 * @access  Private (delivery_partner)
 */
const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status, note, otp } = req.body;
    const partnerId = req.user._id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Verify partner is assigned to this order
    if (order.partnerId.toString() !== partnerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this order.',
      });
    }

    // Validate status transitions
    const validTransitions = {
      accepted: ['shop_selected', 'picking'],
      shop_selected: ['picking'],
      picking: ['on_the_way'],
      on_the_way: ['delivered'],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from ${order.status} to ${status}.`,
      });
    }

    // Update order status
    const previousStatus = order.status;
    order.status = status;
    order.statusHistory.push({
      status: status,
      timestamp: new Date(),
      note: note || `Status updated to ${status}`,
    });

    if (status === 'delivered') {
      order.deliveredAt = new Date();
      
      // Update partner stats
      const partner = await DeliveryPartner.findById(partnerId);
      partner.activeDeliveries = Math.max(0, partner.activeDeliveries - 1);
      partner.completedDeliveries += 1;
      partner.completedToday += 1;
      partner.todayDeliveries += 1;
      
      // Calculate earnings (default 50 per delivery)
      const earnings = order.deliveryFee || 50;
      partner.totalEarnings += earnings;
      partner.todayEarnings += earnings;
      await partner.save();

      logger.info(`Order ${orderId} delivered by partner. Earnings: ₹${earnings}`);
    }

    await order.save();

    logger.info(`Order ${orderId} status updated from ${previousStatus} to ${status}`);

    // Emit via socket
    if (req.io) {
      req.io.to(`order_${orderId}`).emit('deliveryStatusUpdated', {
        orderId: order._id,
        status: status,
        timestamp: new Date(),
      });
    }

    res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get order details
 * @route   GET /api/delivery/orders/:orderId
 * @access  Private (delivery_partner)
 */
const getOrderDetails = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const partnerId = req.user._id;

    const order = await Order.findById(orderId)
      .populate('userId', 'name phone address')
      .populate('shopId', 'name address location')
      .populate('items.productId', 'name emoji');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Verify authorization
    if (order.partnerId && order.partnerId.toString() !== partnerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order.',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableOrders,
  acceptOrder,
  rejectOrder,
  getPartnerOrders,
  updateDeliveryStatus,
  getOrderDetails,
};
