// ============================================
// QUICKY - Shop Controller
// ============================================

const Shop = require('../models/Shop');
const shopSelectionService = require('../services/shopSelectionService');

/**
 * @desc    Add a new shop (admin)
 * @route   POST /api/shops
 * @access  Private (admin)
 */
const addShop = async (req, res, next) => {
  try {
    const { name, description, latitude, longitude, address, operatingHours } = req.body;

    const shop = await Shop.create({
      name,
      description,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
        address,
      },
      operatingHours,
    });

    res.status(201).json({ success: true, message: 'Shop added successfully.', data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all shops
 * @route   GET /api/shops
 * @access  Public
 */
const getAllShops = async (req, res, next) => {
  try {
    const shops = await Shop.find({ isOpen: true }).populate('products.productId');
    res.json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single shop by ID
 * @route   GET /api/shops/:id
 * @access  Public
 */
const getShopById = async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('products.productId');
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found.' });
    }
    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get nearby shops using MongoDB geospatial query
 * @route   GET /api/shops/nearby?latitude=x&longitude=y&radius=5
 * @access  Public
 */
const getNearbyShops = async (req, res, next) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'latitude and longitude are required.' });
    }

    const radiusInMeters = parseFloat(radius) * 1000;

    const shops = await Shop.find({
      isOpen: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: radiusInMeters,
        },
      },
    }).populate('products.productId');

    res.json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get ranked shop list for an order (Smart Shop Selection)
 * @route   POST /api/shops/ranked
 * @access  Private (partner)
 */
const getRankedShops = async (req, res, next) => {
  try {
    const { latitude, longitude, items, radius = 5 } = req.body;

    if (!latitude || !longitude || !items) {
      return res.status(400).json({ success: false, message: 'latitude, longitude, and items are required.' });
    }

    const rankedShops = await shopSelectionService.getRankedShops(
      { latitude: parseFloat(latitude), longitude: parseFloat(longitude) },
      items,
      parseFloat(radius)
    );

    res.json({ success: true, count: rankedShops.length, data: rankedShops });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add product to shop inventory
 * @route   POST /api/shops/:id/products
 * @access  Private (admin)
 */
const addProductToShop = async (req, res, next) => {
  try {
    const { productId, name, price, available, stock } = req.body;

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      { $push: { products: { productId, name, price, available, stock } } },
      { new: true }
    );

    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update shop info (admin)
 * @route   PUT /api/shops/:id
 * @access  Private (admin)
 */
const updateShop = async (req, res, next) => {
  try {
    const shop = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });
    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

module.exports = { addShop, getAllShops, getShopById, getNearbyShops, getRankedShops, addProductToShop, updateShop };
