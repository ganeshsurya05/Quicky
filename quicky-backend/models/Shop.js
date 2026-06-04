// ============================================
// QUICKY - Shop Model
// ============================================

const mongoose = require('mongoose');

const ShopSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
      address: String,
    },
    products: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        price: Number,          // shop-specific price
        available: { type: Boolean, default: true },
        stock: { type: Number, default: 100 },
      },
    ],
    operatingHours: {
      open: { type: String, default: '06:00' },
      close: { type: String, default: '23:00' },
    },
    isOpen: { type: Boolean, default: true },
    rating: { type: Number, default: 4.5 },
    imageUrl: { type: String, default: '' },
    totalOrders: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ShopSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Shop', ShopSchema);
