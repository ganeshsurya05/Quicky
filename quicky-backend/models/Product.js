// ============================================
// QUICKY - Product Model
// ============================================

const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['Dairy', 'Vegetables', 'Fruits', 'Snacks', 'Drinks', 'Bakery', 'Staples', 'Personal Care', 'Other'],
      default: 'Other',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    mrp: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String,
      default: '1 pc', // e.g., "500g", "1 litre", "6 pcs"
    },
    imageUrl: {
      type: String,
      default: '',
    },
    emoji: {
      type: String,
      default: '📦',
    },
    availability: {
      type: Boolean,
      default: true,
    },
    brand: {
      type: String,
      default: '',
    },
    tags: [String], // e.g. ["bestseller", "fresh", "organic"]
  },
  { timestamps: true }
);

// Text index for search
ProductSchema.index({ name: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Product', ProductSchema);
