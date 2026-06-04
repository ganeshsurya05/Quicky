// ============================================
// QUICKY - Smart Shop Selection Service
// ============================================
// Ranks nearby shops using:
//   score = (distanceScore * 0.4) + (priceScore * 0.3) + (availabilityScore * 0.3)
// Lower score = better ranking
// ============================================

const Shop = require('../models/Shop');
const logger = require('../utils/logger');

/**
 * Haversine formula — calculates distance between two lat/lng points in km
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

/**
 * Calculate availability score for a shop based on ordered items
 * Returns a value between 0 (none available) and 1 (all available)
 */
const calculateAvailability = (shopProducts, orderItems) => {
  if (!shopProducts || shopProducts.length === 0) return 0.5; // neutral score for empty shops

  let availableCount = 0;

  for (const item of orderItems) {
    const found = shopProducts.find(
      (sp) =>
        sp.productId &&
        (String(sp.productId) === String(item.productId) || sp.name === item.name) &&
        sp.available &&
        sp.stock >= item.quantity
    );
    if (found) availableCount++;
  }

  return orderItems.length > 0 ? availableCount / orderItems.length : 0.5;
};

/**
 * Calculate estimated price for order items at a specific shop
 */
const calculateEstimatedPrice = (shopProducts, orderItems) => {
  let total = 0;

  for (const item of orderItems) {
    const shopProduct = shopProducts.find(
      (sp) => String(sp.productId) === String(item.productId) || sp.name === item.name
    );

    if (shopProduct) {
      total += shopProduct.price * item.quantity;
    } else {
      // Use original price if not found in shop
      total += (item.price || 0) * item.quantity;
    }
  }

  return total;
};

/**
 * Normalize a value to 0–1 range given min and max
 */
const normalize = (value, min, max) => {
  if (max === min) return 0.5;
  return (value - min) / (max - min);
};

/**
 * @desc    Fetch and rank nearby shops for a given order
 * @param   {Object} partnerLocation - { latitude, longitude }
 * @param   {Array}  orderItems      - order items array
 * @param   {Number} radiusKm        - search radius in km
 * @returns {Array}  sorted shop list with scores
 */
const getRankedShops = async (partnerLocation, orderItems, radiusKm = 5) => {
  try {
    const { latitude, longitude } = partnerLocation;

    // Fetch nearby shops using MongoDB geospatial query
    const shops = await Shop.find({
      isOpen: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: radiusKm * 1000,
        },
      },
    });

    if (shops.length === 0) {
      logger.warn('No nearby shops found within radius.');
      return [];
    }

    // Calculate raw metrics for each shop
    const shopMetrics = shops.map((shop) => {
      const [shopLng, shopLat] = shop.location.coordinates;
      const distance = haversineDistance(latitude, longitude, shopLat, shopLng);
      const availability = calculateAvailability(shop.products, orderItems);
      const estimatedPrice = calculateEstimatedPrice(shop.products, orderItems);

      return {
        shop,
        distance,         // km
        availability,     // 0 to 1
        estimatedPrice,   // ₹
      };
    });

    // Normalize each metric across all shops (for fair comparison)
    const distances = shopMetrics.map((m) => m.distance);
    const prices = shopMetrics.map((m) => m.estimatedPrice);
    const availabilities = shopMetrics.map((m) => m.availability);

    const minDist = Math.min(...distances), maxDist = Math.max(...distances);
    const minPrice = Math.min(...prices), maxPrice = Math.max(...prices);
    const minAvail = Math.min(...availabilities), maxAvail = Math.max(...availabilities);

    const rankedShops = shopMetrics.map(({ shop, distance, availability, estimatedPrice }) => {
      const distScore = normalize(distance, minDist, maxDist);          // lower dist → lower score = better
      const priceScore = normalize(estimatedPrice, minPrice, maxPrice); // lower price → lower score = better
      const availScore = 1 - normalize(availability, minAvail, maxAvail); // higher avail → lower score = better

      // Composite score — lower is better
      const compositeScore = distScore * 0.4 + priceScore * 0.3 + availScore * 0.3;

      // Invert to a 0–100 "recommendation score" where higher is better
      const recommendationScore = Math.round((1 - compositeScore) * 100);

      return {
        shopId: shop._id,
        name: shop.name,
        address: shop.location.address,
        coordinates: shop.location.coordinates,
        distance: parseFloat(distance.toFixed(2)),
        estimatedPrice,
        deliveryFee: estimatedPrice > 199 ? 0 : 20,
        availability: parseFloat((availability * 100).toFixed(0)), // as percentage
        availabilityLabel: availability >= 0.9 ? 'Full Stock' : availability >= 0.6 ? 'Partial Stock' : 'Low Stock',
        rating: shop.rating,
        compositeScore: parseFloat(compositeScore.toFixed(4)),
        recommendationScore, // 0–100, higher is better
        isBestChoice: false, // will be set for top shop
      };
    });

    // Sort by compositeScore ascending (lower = better)
    rankedShops.sort((a, b) => a.compositeScore - b.compositeScore);

    // Mark the top recommendation
    if (rankedShops.length > 0) {
      rankedShops[0].isBestChoice = true;
    }

    logger.info(`Ranked ${rankedShops.length} shops for order`);
    return rankedShops;
  } catch (error) {
    logger.error(`Shop ranking error: ${error.message}`);
    throw error;
  }
};

module.exports = { getRankedShops, haversineDistance, calculateAvailability };
