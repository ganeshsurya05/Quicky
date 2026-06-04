# ⚡ QUICKY Backend

> **Fast. Smart. Nearby.** — Hyperlocal Quick-Commerce Delivery Platform

A production-ready Node.js + Express + MongoDB + Socket.io backend for the QUICKY instant delivery app.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd quicky-backend
npm install
```

### 2. Configure Environment
Edit `.env` with your values:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/quicky_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

### 3. Seed the Database
```bash
npm run seed
```
This creates:
- 15 products across 6 categories
- 3 shops with product inventories
- Demo user: `phone=9999000001 / password=Test@1234`
- Demo partner: `phone=9999000002 / password=Test@1234`

### 4. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`
Health check: `GET /health`

---

## 📁 Project Structure

```
quicky-backend/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register / Login
│   ├── userController.js      # User profile & location
│   ├── partnerController.js   # Partner management
│   ├── shopController.js      # Shop CRUD + nearby query
│   ├── productController.js   # Product CRUD + search
│   ├── orderController.js     # Full order lifecycle
│   └── paymentController.js   # Payment + refund logic
├── middleware/
│   ├── auth.js                # JWT protect + role authorize
│   ├── errorHandler.js        # Global error handler
│   └── validate.js            # express-validator rules
├── models/
│   ├── User.js
│   ├── Partner.js
│   ├── Shop.js
│   ├── Product.js
│   ├── Order.js
│   └── Payment.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── partnerRoutes.js
│   ├── productRoutes.js
│   ├── shopRoutes.js
│   ├── orderRoutes.js
│   └── paymentRoutes.js
├── services/
│   └── shopSelectionService.js  # Smart shop ranking (Haversine)
├── sockets/
│   └── socketHandler.js         # Socket.io events
├── utils/
│   ├── logger.js               # Winston logger
│   └── seeder.js               # DB seeder script
├── .env
├── package.json
└── server.js                   # Entry point
```

---

## 📡 API Reference

### 🔐 Auth — `/api/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register/user` | Register new customer | Public |
| POST | `/register/partner` | Register delivery partner | Public |
| POST | `/login/user` | User login | Public |
| POST | `/login/partner` | Partner login | Public |
| GET | `/me` | Get current profile | Bearer |

**Register User — Request Body:**
```json
{
  "name": "Priya Sharma",
  "phone": "9876543210",
  "password": "MyPass123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "...", "name": "Priya", "role": "user" }
}
```

---

### 👤 Users — `/api/users`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/profile` | Get profile | user |
| PUT | `/profile` | Update name/email | user |
| PUT | `/location` | Update live location | user |
| POST | `/addresses` | Add delivery address | user |
| GET | `/orders` | Order history | user |
| GET | `/` | All users | admin |

**Update Location:**
```json
{ "latitude": 13.0827, "longitude": 80.2707, "address": "Anna Nagar" }
```

---

### 🛵 Partners — `/api/partners`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/profile` | Partner profile | partner |
| PUT | `/toggle-status` | Go online/offline | partner |
| PUT | `/location` | Update location | partner |
| GET | `/orders` | Assigned orders | partner |
| GET | `/earnings` | Earnings summary | partner |
| GET | `/` | All partners | admin |

---

### 📦 Products — `/api/products`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List all products | Public |
| GET | `/search?q=milk` | Search products | Public |
| GET | `/categories` | All categories | Public |
| GET | `/:id` | Single product | Public |
| POST | `/` | Add product | admin |
| PUT | `/:id` | Update product | admin |
| DELETE | `/:id` | Delete product | admin |

**Query params:** `?category=Dairy&page=1&limit=20&available=true`

---

### 🏪 Shops — `/api/shops`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | All shops | Public |
| GET | `/nearby?latitude=x&longitude=y&radius=5` | Nearby shops | Public |
| GET | `/:id` | Shop details | Public |
| POST | `/ranked` | AI-ranked shops for order | partner |
| POST | `/` | Add shop | admin |
| PUT | `/:id` | Update shop | admin |
| POST | `/:id/products` | Add product to shop | admin |

**Ranked Shops Request:**
```json
{
  "latitude": 13.0827,
  "longitude": 80.2707,
  "radius": 5,
  "items": [
    { "productId": "...", "name": "Milk", "price": 29, "quantity": 2 }
  ]
}
```

**Ranked Shops Response:**
```json
[
  {
    "shopId": "...",
    "name": "SuperMart Express",
    "distance": 0.8,
    "estimatedPrice": 220,
    "availability": 100,
    "availabilityLabel": "Full Stock",
    "recommendationScore": 87,
    "isBestChoice": true
  }
]
```

---

### 🛒 Orders — `/api/orders`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Place order | user |
| GET | `/analytics` | Dashboard stats | admin |
| GET | `/` | All orders | admin |
| GET | `/:id` | Order details | any |
| PUT | `/:id/accept` | Accept order | partner |
| PUT | `/:id/reject` | Reject order | partner |
| PUT | `/:id/select-shop` | Choose shop | partner |
| PUT | `/:id/status` | Update status | partner |
| PUT | `/:id/cancel` | Cancel order | user/admin |

**Place Order:**
```json
{
  "items": [
    { "productId": "...", "quantity": 2 }
  ],
  "deliveryAddress": {
    "address": "12, MG Road, Anna Nagar",
    "coordinates": [80.2707, 13.0827]
  },
  "paymentMethod": "cod"
}
```

**Update Status:**
```json
{
  "status": "on_the_way",
  "finalPrice": 215,
  "unavailableItems": [{ "name": "Spinach", "quantity": 1, "reason": "Out of stock" }]
}
```

**Order Status Flow:**
```
placed → accepted → shop_selected → picking → on_the_way → delivered
```

---

### 💳 Payments — `/api/payments`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/pay` | Process payment | user |
| GET | `/order/:orderId` | Payment by order | any |
| PUT | `/cod-collected/:orderId` | Partner confirms COD | partner |
| POST | `/:id/refund` | Process refund | admin |
| GET | `/` | All payments | admin |

---

## ⚡ Socket.io Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `userJoin` | `{ userId }` | User connects |
| `partnerJoin` | `{ partnerId }` | Partner goes live |
| `joinOrderRoom` | `{ orderId }` | Join order tracking |
| `trackOrder` | `{ orderId, userId }` | User tracks order |
| `partnerLocation` | `{ partnerId, latitude, longitude, orderId }` | Live GPS update |
| `partnerOffline` | `{ partnerId }` | Partner goes offline |
| `adminJoin` | — | Admin dashboard connects |

### Server → Client

| Event | Description |
|-------|-------------|
| `newOrder` | Broadcast to nearby online partners |
| `orderAccepted` | Notify user — partner accepted |
| `orderTaken` | Notify other partners — order gone |
| `orderStatusUpdated` | Status changed (picking / on_the_way / delivered) |
| `locationUpdate` | Partner live GPS coordinates |
| `partnerStatusChanged` | Partner went online/offline |

**Frontend Example (Socket.io client):**
```javascript
const socket = io('http://localhost:5000');

// User connects
socket.emit('userJoin', { userId: '...' });

// Track order
socket.emit('trackOrder', { orderId: '...', userId: '...' });

// Listen for updates
socket.on('orderStatusUpdated', ({ status, message }) => {
  console.log(`Order is now: ${status} — ${message}`);
});

socket.on('locationUpdate', ({ latitude, longitude }) => {
  updateMapMarker(latitude, longitude);
});
```

---

## 🧠 Smart Shop Ranking

Formula used:
```
score = (distanceScore × 0.4) + (priceScore × 0.3) + (availabilityScore × 0.3)
```
All scores are normalized 0–1. Lower composite score = better shop. The `recommendationScore` is the inverse (0–100, higher = better) for display.

---

## 🛡️ Authentication

All protected routes require:
```
Authorization: Bearer <JWT_TOKEN>
```

Roles: `user` · `partner` · `admin`

---

## 📊 Admin Analytics — `GET /api/orders/analytics`

```json
{
  "totalOrders": 1284,
  "todayOrders": 47,
  "deliveredOrders": 1201,
  "cancelledOrders": 12,
  "totalRevenue": 84200,
  "avgDeliveryTimeMinutes": 9
}
```

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Real-Time | Socket.io |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Logging | Winston |
| Geospatial | MongoDB 2dsphere + Haversine |
