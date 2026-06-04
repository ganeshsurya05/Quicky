// ============================================
// QUICKY - Product Controller
// ============================================

const Product = require('../models/Product');

/**
 * @desc    Add a new product (admin)
 * @route   POST /api/products
 * @access  Private (admin)
 */
const addProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, message: 'Product added.', data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all products with optional category filter
 * @route   GET /api/products?category=Dairy&page=1&limit=20
 * @access  Public
 */
const getAllProducts = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 20, available } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (available !== undefined) filter.availability = available === 'true';

    const products = await Product.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.json({ success: true, count: products.length, total, data: products });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search products by name, brand, or description
 * @route   GET /api/products/search?q=milk
 * @access  Public
 */
const searchProducts = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query is required.' });

    const products = await Product.find(
      { $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } });

    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update product (admin)
 * @route   PUT /api/products/:id
 * @access  Private (admin)
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete product (admin)
 * @route   DELETE /api/products/:id
 * @access  Private (admin)
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get product categories
 * @route   GET /api/products/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addProduct,
  getAllProducts,
  getProductById,
  searchProducts,
  updateProduct,
  deleteProduct,
  getCategories,
};
