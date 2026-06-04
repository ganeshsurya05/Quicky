// ============================================
// QUICKY - Partner (Delivery) Model
// ============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PartnerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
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
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      default: 'partner',
    },
    onlineStatus: {
      type: Boolean,
      default: false, // offline by default
    },
    location: {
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
    vehicleType: {
      type: String,
      enum: ['bike', 'scooter', 'bicycle', 'foot'],
      default: 'bike',
    },
    licenseNumber: {
      type: String,
      unique: true,
      sparse: true,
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
    documentsVerified: {
      type: Boolean,
      default: false,
    },
    verificationDocuments: [
      {
        type: {
          type: String,
          enum: ['license', 'registration', 'id_proof'],
        },
        url: String,
        verifiedAt: Date,
      },
    ],
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5,
    },
    totalDeliveries: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    todayEarnings: {
      type: Number,
      default: 0,
    },
    activeDeliveries: {
      type: Number,
      default: 0,
    },
    completedToday: {
      type: Number,
      default: 0,
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },
    socketId: { type: String, default: null }, // for real-time tracking
    lastActiveAt: { type: Date, default: null },
    banReason: { type: String, default: null },
  },
  { timestamps: true }
);

PartnerSchema.index({ location: '2dsphere' });

PartnerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

PartnerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Partner', PartnerSchema);
