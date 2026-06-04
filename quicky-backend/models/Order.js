// ============================================
// QUICKY - Order Model
// ============================================

const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner',
      default: null,
    },
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      default: null,
    },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        price: Number,
        quantity: Number,
        emoji: String,
        subtotal: Number,
      },
    ],
    estimatedPrice: {
      type: Number,
      required: true,
    },
    finalPrice: {
      type: Number,
      default: null,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    deliveryFee: {
      type: Number,
      default: 20,
    },
    status: {
      type: String,
      enum: ['placed', 'accepted', 'shop_selected', 'picking', 'on_the_way', 'delivered', 'cancelled'],
      default: 'placed',
    },
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
    deliveryAddress: {
      address: String,
      coordinates: [Number], // [lng, lat]
    },
    paymentMethod: {
      type: String,
      enum: ['cod', 'upi', 'card', 'wallet'],
      default: 'cod',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending',
    },
    // Price difference handling
    priceDifference: {
      type: Number,
      default: 0, // positive = user pays more, negative = refund
    },
    unavailableItems: [
      {
        name: String,
        quantity: Number,
        reason: String,
      },
    ],
    estimatedDeliveryTime: {
      type: Number, // in minutes
      default: 15,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    cancelReason: {
      type: String,
      default: null,
    },
    // Partner's real-time location snapshot at key moments
    partnerLocationAtPickup: [Number],
    partnerLocationAtDelivery: [Number],
  },
  { timestamps: true }
);

// Auto-generate orderId before saving
OrderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderId = `QK${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', OrderSchema);
