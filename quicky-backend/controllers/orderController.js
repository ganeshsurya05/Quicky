// ============================================
// QUICKY - Order Controller
// ============================================

const Order = require('../models/Order');
const Partner = require('../models/Partner');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const shopSelectionService = require('../services/shopSelectionService');
const logger = require('../utils/logger');

/**
 * @desc    Create a new order (user places order)
 * @route   POST /api/orders
 * @access  Private (user)
 */
const createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, paymentMethod } = req.body;

    // Enrich items with current product data and compute totals
    let totalPrice = 0;
    const enrichedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found.` });
      }
      if (!product.availability) {
        return res.status(400).json({ success: false, message: `Product "${product.name}" is currently unavailable.` });
      }
      const subtotal = product.price * item.quantity;
      totalPrice += subtotal;
      enrichedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        emoji: product.emoji,
        subtotal,
      });
    }

    const deliveryFee = totalPrice > 199 ? 0 : 20;
    const estimatedPrice = totalPrice + deliveryFee;

    // Create the order
    const order = await Order.create({
      userId: req.user._id,
      items: enrichedItems,
      totalPrice,
      estimatedPrice,
      deliveryFee,
      deliveryAddress,
      paymentMethod,
      statusHistory: [{ status: 'placed', note: 'Order placed by customer' }],
    });

    // Create a pending payment record
    await Payment.create({
      orderId: order._id,
      userId: req.user._id,
      method: paymentMethod,
      amount: estimatedPrice,
      status: 'pending',
    });

    // Broadcast to nearby online partners via Socket.io
    const nearbyPartners = await Partner.find({
      onlineStatus: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: deliveryAddress.coordinates,
          },
          $maxDistance: (process.env.ORDER_BROADCAST_RADIUS_KM || 5) * 1000,
        },
      },
    });

    if (req.io) {
      nearbyPartners.forEach((partner) => {
        if (partner.socketId) {
          req.io.to(partner.socketId).emit('newOrder', {
            orderId: order._id,
            orderNumber: order.orderId,
            items: enrichedItems,
            totalPrice,
            estimatedPrice,
            deliveryAddress,
            paymentMethod,
            createdAt: order.createdAt,
          });
        }
      });
      logger.info(`Order ${order.orderId} broadcast to ${nearbyPartners.length} nearby partners`);
    }

    // Get ranked shop suggestions
    const rankedShops = await shopSelectionService.getRankedShops(
      { latitude: deliveryAddress.coordinates[1], longitude: deliveryAddress.coordinates[0] },
      enrichedItems,
      5
    );

    logger.info(`New order created: ${order.orderId} by user ${req.user._id}`);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: { order, rankedShops },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Partner accepts an order
 * @route   PUT /api/orders/:id/accept
 * @access  Private (partner)
 */
const acceptOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.status !== 'placed') {
      return res.status(400).json({ success: false, message: 'Order is no longer available.' });
    }

    order.partnerId = req.user._id;
    order.status = 'accepted';
    order.statusHistory.push({ status: 'accepted', note: `Accepted by partner ${req.user.name}` });
    await order.save();

    // Notify the user that their order was accepted
    if (req.io) {
      req.io.to(`user_${order.userId}`).emit('orderAccepted', {
        orderId: order._id,
        orderNumber: order.orderId,
        partnerId: req.user._id,
        partnerName: req.user.name,
      });

      // Notify other partners that order is taken
      req.io.emit('orderTaken', { orderId: order._id });
    }

    // Return ranked shops for the partner to select
    const rankedShops = await shopSelectionService.getRankedShops(
      {
        latitude: order.deliveryAddress.coordinates[1],
        longitude: order.deliveryAddress.coordinates[0],
      },
      order.items,
      5
    );

    logger.info(`Order ${order.orderId} accepted by partner ${req.user._id}`);
    res.json({ success: true, message: 'Order accepted!', data: { order, rankedShops } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Partner rejects an order
 * @route   PUT /api/orders/:id/reject
 * @access  Private (partner)
 */
const rejectOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Just log the rejection — order stays 'placed' for other partners
    logger.info(`Order ${order.orderId} rejected by partner ${req.user._id}. Reason: ${reason}`);
    res.json({ success: true, message: 'Order rejected.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Partner selects a shop
 * @route   PUT /api/orders/:id/select-shop
 * @access  Private (partner)
 */
const selectShop = async (req, res, next) => {
  try {
    const { shopId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (String(order.partnerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your order.' });
    }

    order.shopId = shopId;
    order.status = 'shop_selected';
    order.statusHistory.push({ status: 'shop_selected', note: `Shop selected: ${shopId}` });
    await order.save();

    if (req.io) {
      req.io.to(`user_${order.userId}`).emit('orderStatusUpdated', {
        orderId: order._id,
        status: 'shop_selected',
        message: 'Partner has selected a shop and is heading there.',
      });
    }

    res.json({ success: true, message: 'Shop selected.', data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status (partner updates step by step)
 * @route   PUT /api/orders/:id/status
 * @access  Private (partner)
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, finalPrice, unavailableItems } = req.body;

    const validTransitions = {
      shop_selected: 'picking',
      picking: 'on_the_way',
      on_the_way: 'delivered',
    };

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (String(order.partnerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your order.' });
    }

    const allowedNext = validTransitions[order.status];
    if (allowedNext !== status) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from '${order.status}' to '${status}'. Expected: '${allowedNext}'.`,
      });
    }

    order.status = status;
    order.statusHistory.push({ status, note: note || '' });

    // Handle price adjustment when partner reports final price
    if (finalPrice !== undefined && status === 'on_the_way') {
      order.finalPrice = finalPrice;
      order.priceDifference = finalPrice - order.estimatedPrice;

      // Trigger refund/payment logic via payment service
      const payment = await Payment.findOne({ orderId: order._id });
      if (payment) {
        if (order.priceDifference < 0) {
          // Final price lower → refund the difference
          payment.refundAmount = Math.abs(order.priceDifference);
          payment.notes = `Refund of ₹${Math.abs(order.priceDifference)} due to lower final price.`;
        } else if (order.priceDifference > 0) {
          // Final price higher → flag for confirmation
          payment.notes = `Price increase of ₹${order.priceDifference} — awaiting user confirmation.`;
        }
        payment.amount = finalPrice;
        await payment.save();
      }
    }

    // Handle unavailable items
    if (unavailableItems && unavailableItems.length > 0) {
      order.unavailableItems = unavailableItems;
    }

    // If delivered, update partner earnings and timestamp
    if (status === 'delivered') {
      order.deliveredAt = new Date();

      const deliveryEarning = 40; // base delivery earning per order
      await Partner.findByIdAndUpdate(req.user._id, {
        $inc: {
          totalDeliveries: 1,
          totalEarnings: deliveryEarning,
          todayEarnings: deliveryEarning,
        },
      });

      // Mark payment as completed (for COD)
      if (order.paymentMethod === 'cod') {
        await Payment.findOneAndUpdate({ orderId: order._id }, { status: 'completed', paidAt: new Date() });
      }
    }

    await order.save();

    // Broadcast status update to the user
    if (req.io) {
      const statusMessages = {
        picking: '🛒 Partner is picking your items at the shop.',
        on_the_way: '🛵 Partner is on the way to your location!',
        delivered: '✅ Your order has been delivered. Enjoy!',
      };

      req.io.to(`user_${order.userId}`).emit('orderStatusUpdated', {
        orderId: order._id,
        orderNumber: order.orderId,
        status,
        message: statusMessages[status] || `Order status: ${status}`,
        finalPrice: order.finalPrice,
        priceDifference: order.priceDifference,
      });
    }

    logger.info(`Order ${order.orderId} status updated to: ${status}`);
    res.json({ success: true, message: `Order status updated to '${status}'.`, data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private (user or admin)
 */
const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const cancellableStatuses = ['placed', 'accepted'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled at status: '${order.status}'.`,
      });
    }

    order.status = 'cancelled';
    order.cancelReason = reason || 'Cancelled by user';
    order.statusHistory.push({ status: 'cancelled', note: reason });
    await order.save();

    // Refund if payment was made
    await Payment.findOneAndUpdate({ orderId: order._id }, { status: 'refunded', refundedAt: new Date() });

    if (req.io) {
      req.io.to(`user_${order.userId}`).emit('orderStatusUpdated', {
        orderId: order._id,
        status: 'cancelled',
        message: 'Your order has been cancelled.',
      });
    }

    res.json({ success: true, message: 'Order cancelled.', data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single order details
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name phone')
      .populate('partnerId', 'name phone rating location')
      .populate('shopId', 'name location');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders (admin)
 * @route   GET /api/orders
 * @access  Private (admin)
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('userId', 'name phone')
      .populate('partnerId', 'name phone')
      .populate('shopId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);
    res.json({ success: true, count: orders.length, total, data: orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin analytics
 * @route   GET /api/orders/analytics
 * @access  Private (admin)
 */
const getAnalytics = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalOrders, todayOrders, deliveredOrders, cancelledOrders, revenueResult] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
      Order.aggregate([
        { $match: { status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    // Avg delivery time
    const deliveryTimes = await Order.aggregate([
      { $match: { status: 'delivered', deliveredAt: { $ne: null } } },
      {
        $project: {
          durationMinutes: {
            $divide: [{ $subtract: ['$deliveredAt', '$createdAt'] }, 60000],
          },
        },
      },
      { $group: { _id: null, avgTime: { $avg: '$durationMinutes' } } },
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        todayOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue,
        avgDeliveryTimeMinutes: Math.round(deliveryTimes[0]?.avgTime || 0),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  acceptOrder,
  rejectOrder,
  selectShop,
  updateOrderStatus,
  cancelOrder,
  getOrderById,
  getAllOrders,
  getAnalytics,
};
