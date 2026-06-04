// ============================================
// QUICKY - Database Seeder
// Run: node utils/seeder.js
// ============================================

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Partner = require('../models/Partner');
const Shop = require('../models/Shop');
const Product = require('../models/Product');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');
};

const products = [
  { name: 'Farm Fresh Milk', description: 'Full cream toned milk', category: 'Dairy', price: 29, mrp: 32, unit: '500ml', emoji: '🥛', brand: 'Amul', tags: ['bestseller', 'daily'] },
  { name: 'Brown Eggs', description: 'Farm fresh desi eggs', category: 'Dairy', price: 54, mrp: 60, unit: '6 pcs', emoji: '🥚', brand: 'Desi Farm', tags: ['fresh'] },
  { name: 'Amul Butter', description: 'Salted table butter', category: 'Dairy', price: 56, mrp: 60, unit: '100g', emoji: '🧈', brand: 'Amul', tags: ['bestseller'] },
  { name: 'Tomatoes', description: 'Farm fresh ripe tomatoes', category: 'Vegetables', price: 22, mrp: 25, unit: '500g', emoji: '🍅', tags: ['fresh', 'organic'] },
  { name: 'Onions', description: 'Red onions, freshly harvested', category: 'Vegetables', price: 35, mrp: 40, unit: '1kg', emoji: '🧅', tags: ['daily'] },
  { name: 'Spinach', description: 'Organic baby spinach', category: 'Vegetables', price: 18, mrp: 20, unit: '250g', emoji: '🥬', tags: ['organic', 'fresh'] },
  { name: 'Potatoes', description: 'Fresh potatoes', category: 'Vegetables', price: 28, mrp: 30, unit: '1kg', emoji: '🥔', tags: ['daily'] },
  { name: 'Lays Classic', description: 'American style salted chips', category: 'Snacks', price: 20, mrp: 20, unit: '55g', emoji: '🥔', brand: 'Lays', tags: ['snack'] },
  { name: 'Maggi Noodles', description: '2-minute instant noodles', category: 'Snacks', price: 14, mrp: 14, unit: '70g', emoji: '🍜', brand: 'Maggi', tags: ['bestseller', 'snack'] },
  { name: 'Parle-G Biscuits', description: 'Glucose biscuits', category: 'Snacks', price: 10, mrp: 10, unit: '80g', emoji: '🍪', brand: 'Parle', tags: ['snack'] },
  { name: 'Real Apple Juice', description: '100% fruit juice', category: 'Drinks', price: 35, mrp: 40, unit: '200ml', emoji: '🍎', brand: 'Real', tags: ['drink'] },
  { name: 'Mineral Water', description: 'Packaged drinking water', category: 'Drinks', price: 20, mrp: 20, unit: '1 litre', emoji: '💧', brand: 'Bisleri', tags: ['daily'] },
  { name: 'Bread', description: 'Whole wheat sandwich bread', category: 'Bakery', price: 35, mrp: 40, unit: '400g', emoji: '🍞', brand: 'Britannia', tags: ['daily', 'bestseller'] },
  { name: 'Rice', description: 'Basmati long grain rice', category: 'Staples', price: 85, mrp: 95, unit: '1kg', emoji: '🍚', brand: 'India Gate', tags: ['staple'] },
  { name: 'Toor Dal', description: 'Split pigeon peas', category: 'Staples', price: 95, mrp: 110, unit: '500g', emoji: '🫘', brand: 'Local', tags: ['staple'] },
];

const shops = [
  {
    name: 'SuperMart Express',
    description: 'Your neighbourhood quick store',
    location: { type: 'Point', coordinates: [80.2707, 13.0827], address: 'Anna Nagar, Chennai' },
    isOpen: true, rating: 4.6,
  },
  {
    name: 'FreshCart Store',
    description: 'Farm fresh produce daily',
    location: { type: 'Point', coordinates: [80.2500, 13.0700], address: 'T Nagar, Chennai' },
    isOpen: true, rating: 4.4,
  },
  {
    name: 'Daily Needs Hub',
    description: 'Everything you need, nearby',
    location: { type: 'Point', coordinates: [80.2900, 13.0950], address: 'Perambur, Chennai' },
    isOpen: true, rating: 4.2,
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Product.deleteMany();
    await Shop.deleteMany();
    console.log('Cleared existing products and shops.');

    // Insert products
    const insertedProducts = await Product.insertMany(products);
    console.log(`✅ Seeded ${insertedProducts.length} products.`);

    // Assign products to shops with slight price variations
    for (const shopData of shops) {
      const shopProducts = insertedProducts.slice(0, 12).map((p) => ({
        productId: p._id,
        name: p.name,
        price: Math.round(p.price * (0.95 + Math.random() * 0.15)), // ±10% price variation
        available: Math.random() > 0.1, // 90% chance available
        stock: Math.floor(Math.random() * 50) + 10,
      }));
      shopData.products = shopProducts;
      await Shop.create(shopData);
    }
    console.log(`✅ Seeded ${shops.length} shops with products.`);

    // Seed a demo user
    const existingUser = await User.findOne({ phone: '9999000001' });
    if (!existingUser) {
      await User.create({
        name: 'Priya Sharma',
        phone: '9999000001',
        email: 'priya@quicky.app',
        password: 'Test@1234',
        location: { type: 'Point', coordinates: [80.2707, 13.0827], address: 'Anna Nagar, Chennai' },
      });
      console.log('✅ Demo user created: phone=9999000001 password=Test@1234');
    }

    // Seed a demo partner
    const existingPartner = await Partner.findOne({ phone: '9999000002' });
    if (!existingPartner) {
      await Partner.create({
        name: 'Rajan Kumar',
        phone: '9999000002',
        email: 'rajan@quicky.app',
        password: 'Test@1234',
        vehicleType: 'bike',
        onlineStatus: true,
        location: { type: 'Point', coordinates: [80.2600, 13.0800] },
      });
      console.log('✅ Demo partner created: phone=9999000002 password=Test@1234');
    }

    console.log('\n🚀 Database seeded successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seed();
