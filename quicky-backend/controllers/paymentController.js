// ============================================
// QUICKY - Payment Controller
// ============================================

const Payment = require('../models/Payment');
const Order = require('../models/Order');
const logger = require('../utils/logger');

/**
 * Simulate a payment gateway call
 */
const simulateGateway = (method, amount) => {
  // Simulate 95% success rate
  const success = Math.random() > 0.05;
  return {
    success,
    transactionId: success ? `TXN${Date.now()}` : null,
    message: success ? 'Payment processed successfully.' : 'Payment failed. Please retry.',
    gatewayResponse: {
      method,
      amount,
      timestamp: new Date().toISOString(),
      status: success ? 'SUCCESS' : 'FAILED',
    },
  };
};

/**
 * @desc    Initiate or process a payment
 * @route   POST /api/payments/pay
 * @access  Private (user)
 */
const processPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const payment = await Payment.findOne({ orderId });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found.' });

    if (payment.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Payment already completed.' });
    }

    // COD — mark as pending (collected on delivery)
    if (payment.method === 'cod') {
      payment.status = 'pending';
      payment.notes = 'COD — to be collected on delivery.';
      await payment.save();
      return res.json({ success: true, message: 'COD order confirmed. Pay on delivery.', data: payment });
    }

    // Simulate online payment
    payment.status = 'processing';
    await payment.save();

    const result = simulateGateway(payment.method, payment.amount);

    if (result.success) {
      payment.status = 'completed';
      payment.transactionId = result.transactionId;
      payment.gatewayResponse = result.gatewayResponse;
      payment.paidAt = new Date();
      order.paymentStatus = 'paid';
      await order.save();
    } else {
      payment.status = 'failed';
      payment.gatewayResponse = result.gatewayResponse;
    }

    await payment.save();

    logger.info(`Payment ${payment.status} for order ${order.orderId}`);
    res.json({
      success: result.success,
      message: result.message,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process refund (admin or system)
 * @route   POST /api/payments/:id/refund
 * @access  Private (admin)
 */
const processRefund = async (req, res, next) => {
  try {
    const { refundAmount, reason } = req.body;
    const payment = await Payment.findById(req.params.id).populate('orderId');

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    if (payment.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Only completed payments can be refunded.' });
    }

    const amount = refundAmount || payment.amount;

    // Simulate refund
    payment.status = 'refunded';
    payment.refundAmount = amount;
    payment.refundedAt = new Date();
    payment.notes = reason || 'Refund processed.';
    await payment.save();

    // Update order payment status
    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'refunded';
      await order.save();
    }

    logger.info(`Refund of ₹${amount} processed for payment ${payment._id}`);
    res.json({ success: true, message: `Refund of ₹${amount} processed.`, data: payment });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payment for an order
 * @route   GET /api/payments/order/:orderId
 * @access  Private
 */
const getPaymentByOrder = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ orderId: req.params.orderId });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    COD collection confirmed by partner
 * @route   PUT /api/payments/cod-collected/:orderId
 * @access  Private (partner)
 */
const confirmCODCollection = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.paymentMethod !== 'cod') {
      return res.status(400).json({ success: false, message: 'Not a COD order.' });
    }

    const payment = await Payment.findOneAndUpdate(
      { orderId: order._id },
      { status: 'completed', paidAt: new Date(), notes: 'COD collected by partner' },
      { new: true }
    );

    order.paymentStatus = 'paid';
    await order.save();

    logger.info(`COD collected for order ${order.orderId}`);
    res.json({ success: true, message: 'COD collected and confirmed.', data: payment });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    All payments (admin)
 * @route   GET /api/payments
 * @access  Private (admin)
 */
const getAllPayments = async (req, res, next) => {
  try {
    const { status, method, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (method) filter.method = method;

    const payments = await Payment.find(filter)
      .populate('orderId', 'orderId totalPrice status')
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(filter);
    res.json({ success: true, count: payments.length, total, data: payments });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  processPayment,
  processRefund,
  getPaymentByOrder,
  confirmCODCollection,
  getAllPayments,
};
