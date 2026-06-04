// ============================================
// QUICKY - Input Validation Rules
// ============================================

const { body, validationResult } = require('express-validator');

// Middleware to check validation results
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// Auth validation rules
const registerUserRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').matches(/^\d{10}$/).withMessage('Phone must be 10 digits'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

// Partner registration validation rules
const registerPartnerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').matches(/^\d{10}$/).withMessage('Phone must be 10 digits'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('vehicleType')
    .isIn(['bike', 'scooter', 'bicycle', 'foot'])
    .withMessage('Vehicle type must be bike, scooter, bicycle, or foot'),
  body('licenseNumber').trim().notEmpty().withMessage('License number is required'),
  body('vehicleRegistration').trim().optional(),
  body('vehicleNumber').trim().optional(),
];

const loginRules = [
  body('phone').matches(/^\d{10}$/).withMessage('Phone must be 10 digits'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Order validation rules
const createOrderRules = [
  body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.productId').notEmpty().withMessage('Each item must have a productId'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('deliveryAddress.address').notEmpty().withMessage('Delivery address is required'),
  body('deliveryAddress.coordinates').isArray({ min: 2, max: 2 }).withMessage('Coordinates [lng, lat] required'),
  body('paymentMethod').isIn(['cod', 'upi', 'card', 'wallet']).withMessage('Invalid payment method'),
];

// Delivery status update validation
const updateDeliveryStatusRules = [
  body('status')
    .isIn(['picked', 'on_the_way', 'delivered'])
    .withMessage('Status must be picked, on_the_way, or delivered'),
  body('note').trim().optional(),
];

// Update partner location validation
const updateLocationRules = [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
];

module.exports = {
  validate,
  registerUserRules,
  registerPartnerRules,
  loginRules,
  createOrderRules,
  updateDeliveryStatusRules,
  updateLocationRules,
};
