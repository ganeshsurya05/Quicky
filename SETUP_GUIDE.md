# 🚀 QUICKY Complete Setup Guide

## Project Structure (Consolidated)

```
C:\Users\ganes\Quicky\
├── quicky-backend/              ← Main API Server (Port 5000)
│   ├── /api/delivery/*          ← Delivery Partner Routes
│   ├── /api/auth/*              ← Auth Routes
│   ├── /api/orders/*            ← Orders Routes
│   ├── /models/
│   │   ├── DeliveryPartner.js
│   │   ├── Order.js
│   │   ├── User.js
│   │   └── ...
│   └── /middleware/
│
├── quicky-customer/             ← Customer App (Port 5174)
│   └── Connects to backend
│
└── quicky-partner-frontend/     ← Delivery Partner App (Port 5173)
    └── Connects to backend/api/delivery
```

---

## 📋 Getting Started

### Step 1: Backend Setup

```bash
cd quicky-backend
npm install
npm run dev
```

**Backend runs on:** `http://localhost:5000`

### Step 2: Customer Frontend (Optional)

```bash
cd quicky-customer
npm install
npm run dev
```

**Customer App runs on:** `http://localhost:5174`

### Step 3: Partner Frontend

```bash
cd quicky-partner-frontend
npm install
npm run dev
```

**Partner App runs on:** `http://localhost:5173`

---

## 🔌 API Endpoints

### Delivery Partner Routes
Base URL: `http://localhost:5000/api/delivery`

#### Authentication
```
POST   /auth/register          - Register new partner
POST   /auth/login             - Login partner
GET    /auth/profile           - Get partner profile
PUT    /auth/profile           - Update profile
PUT    /auth/change-password   - Change password
```

#### Orders
```
GET    /orders/available       - Get available orders
POST   /orders/:id/accept      - Accept order
POST   /orders/:id/reject      - Reject order
GET    /orders                 - Get partner's orders
GET    /orders/:id             - Get order details
PUT    /orders/:id/status      - Update delivery status
```

#### Dashboard
```
GET    /dashboard              - Get dashboard data
GET    /dashboard/earnings     - Get earnings data
GET    /dashboard/analytics    - Get analytics data
PUT    /dashboard/availability - Toggle availability
PUT    /dashboard/location     - Update location
```

---

## 🧪 Testing the Delivery Partner System

### 1. Register a Delivery Partner

**URL:** `http://localhost:5173/register`

Fill in:
- Name: "John Rider"
- Phone: "9876543210"
- Email: "john@example.com"
- Password: "test123"
- Vehicle Type: "Bike"
- License Number: "DL-2024-001"

### 2. Login

**URL:** `http://localhost:5173/login`

- Phone: "9876543210"
- Password: "test123"

### 3. Dashboard

View:
- Real-time stats
- Toggle online/offline status
- Quick action buttons

### 4. Available Orders

Browse available orders (if any are placed by customers)

### 5. Active Deliveries

Track ongoing deliveries

### 6. Earnings

View income by period

---

## 🔐 Authentication Flow

```
1. Partner registers on frontend
   ↓
2. Frontend sends POST /api/delivery/auth/register
   ↓
3. Backend creates DeliveryPartner record + sends JWT
   ↓
4. Frontend stores token in localStorage
   ↓
5. All subsequent requests include: Authorization: Bearer {token}
   ↓
6. Backend middleware verifies token
   ↓
7. Authenticated routes accessible
```

---

## 📊 Database Collections

### DeliveryPartner
```javascript
{
  name: String,
  phone: String (unique),
  email: String (unique),
  password: String (hashed),
  vehicleType: 'bike' | 'scooter' | 'bicycle' | 'foot',
  licenseNumber: String (unique),
  isAvailable: Boolean,
  isOnline: Boolean,
  rating: Number (1-5),
  totalDeliveries: Number,
  completedDeliveries: Number,
  todayEarnings: Number,
  totalEarnings: Number,
  currentLocation: GeoJSON,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔌 Real-time Features (Socket.IO)

### Events (Client → Server)
```
goOnline            - Partner comes online
goOffline           - Partner goes offline
locationUpdate      - Send current location
orderAccepted       - Notify order acceptance
orderStatusUpdate   - Update delivery status
```

### Events (Server → Client)
```
connected           - Connection confirmed
partnerOnline       - Partner came online
partnerOffline      - Partner went offline
partnerLocationUpdated - Location changed
deliveryStatusUpdated  - Order status changed
newOrderAvailable   - New order available
```

---

## 📝 Environment Variables

### Backend (quicky-backend/.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quicky
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### Frontend (quicky-partner-frontend/.env)
```
VITE_API_URL=http://localhost:5000/api/delivery
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🛠️ Troubleshooting

### Port Already in Use
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process
taskkill /PID {PID} /F
```

### MongoDB Connection Error
```bash
# Ensure MongoDB is running
# Windows: Services > MongoDB Server
# Or: mongod command in terminal
```

### CORS Error
- Frontend and Backend must have matching URLs
- Check API_URL in frontend .env

### Token Expired
- Clear localStorage and login again
- Token expires after 7 days by default

---

## ✅ Verification Checklist

- [ ] Backend running on port 5000
- [ ] Partner frontend running on port 5173
- [ ] MongoDB connected
- [ ] Can register new partner
- [ ] Can login with credentials
- [ ] Dashboard loads with stats
- [ ] Can toggle availability status
- [ ] Can view available orders
- [ ] Can accept orders
- [ ] Can view earnings

---

## 📞 Support

For issues:
1. Check console logs (browser DevTools)
2. Check backend terminal output
3. Verify MongoDB connection
4. Ensure correct port numbers
5. Clear browser cache and localStorage

---

**Last Updated:** June 2024
**System:** Fully Functional ✅
