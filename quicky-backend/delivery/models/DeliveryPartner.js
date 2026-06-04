// ============================================
// QUICKY - Delivery Partner Model
// ============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DeliveryPartnerSchema = new mongoose.Schema(
  {
    // Personal Information
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      unique: true,
      match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number'],
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password in queries
    },

    // Vehicle Information
    vehicleType: {
      type: String,
      enum: ['bike', 'scooter', 'bicycle', 'foot'],
      required: [true, 'Vehicle type is required'],
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
    },
    vehicleRegistration: {
      type: String,
      sparse: true,
      trim: true,
    },
    vehicleNumber: {
      type: String,
      sparse: true,
      trim: true,
    },

    // Document Verification
    documentsVerified: {
      type: Boolean,
      default: false,
    },
    verificationDocuments: [
      {
        type: {
          type: String,
          enum: ['license', 'registration', 'id_proof', 'vehicle_document'],
        },
        url: String,
        uploadedAt: { type: Date, default: Date.now },
        verifiedAt: Date,
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'pending',
        },
      },
    ],

    // Status & Availability
    role: {
      type: String,
      default: 'delivery_partner',
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    banReason: {
      type: String,
      default: null,
    },

    // Location
    currentLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
    address: {
      type: String,
      default: '',
    },

    // Performance Metrics
    rating: {
      type: Number,
      default: 5.0,
      min: [1, 'Rating cannot be less than 1'],
      max: [5, 'Rating cannot be more than 5'],
    },
    totalDeliveries: {
      type: Number,
      default: 0,
    },
    completedDeliveries: {
      type: Number,
      default: 0,
    },
    cancelledDeliveries: {
      type: Number,
      default: 0,
    },
    activeDeliveries: {
      type: Number,
      default: 0,
    },
    todayDeliveries: {
      type: Number,
      default: 0,
    },
    completedToday: {
      type: Number,
      default: 0,
    },

    // Earnings
    totalEarnings: {
      type: Number,
      default: 0,
    },
    todayEarnings: {
      type: Number,
      default: 0,
    },
    weeklyEarnings: {
      type: Number,
      default: 0,
    },
    monthlyEarnings: {
      type: Number,
      default: 0,
    },

    // Session Info
    socketId: {
      type: String,
      default: null,
    },
    lastActiveAt: {
      type: Date,
      default: null,
    },
    lastSeenAt: {
      type: Date,
      default: null,
    },

    // Additional Info
    bankDetails: {
      accountHolder: String,
      accountNumber: String,
      ifscCode: String,
      bankName: String,
      verified: { type: Boolean, default: false },
    },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
  },
  { timestamps: true }
);

// Create 2dsphere index for geospatial queries
DeliveryPartnerSchema.index({ currentLocation: '2dsphere' });
DeliveryPartnerSchema.index({ phone: 1 });
DeliveryPartnerSchema.index({ email: 1 });
DeliveryPartnerSchema.index({ isAvailable: 1, isOnline: 1 });

// Hash password before saving
DeliveryPartnerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
DeliveryPartnerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate success rate
DeliveryPartnerSchema.methods.getSuccessRate = function () {
  if (this.totalDeliveries === 0) return 0;
  return ((this.completedDeliveries / this.totalDeliveries) * 100).toFixed(2);
};

module.exports = mongoose.model('DeliveryPartner', DeliveryPartnerSchema);
