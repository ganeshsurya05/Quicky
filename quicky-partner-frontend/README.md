# QUICKY Delivery Partner Frontend

A modern React + Vite application for delivery partners in the QUICKY hyperlocal commerce platform.

**Backend:** Uses `quicky-backend/api/delivery/*` endpoints
**API URL:** `http://localhost:5000/api/delivery`

## 🚀 Features

- ✅ Partner Authentication (Login/Register)
- ✅ Real-time Dashboard with Stats
- ✅ Available Orders Browsing
- ✅ Active Deliveries Tracking
- ✅ Earnings Dashboard
- ✅ Profile Management
- ✅ Real-time Updates via Socket.IO
- ✅ Responsive Design (Mobile-friendly)

## 📁 Architecture

```
QUICKY Platform
├── quicky-backend/
│   ├── /api/delivery/*          ← Partner API Routes
│   ├── /models/DeliveryPartner  ← Partner Schema
│   ├── /controllers/
│   └── /middleware/
│
├── quicky-customer/             ← Customer App
│
└── quicky-partner-frontend/     ← This App ← Delivery Partner App
    └── Connects to quicky-backend/api/delivery
```

## 📁 Project Structure

```
quicky-partner-frontend/
├── src/
│   ├── pages/              # Page components
│   ├── components/         # Reusable components
│   ├── store/              # Zustand stores
│   ├── services/           # API & Socket services
│   ├── utils/              # Utility functions
│   ├── App.jsx             # Router setup
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── index.html
├── package.json
├── vite.config.js
└── .env.example
```

## 🧪 Setup & Running

### Prerequisites
- Node.js (v14+)
- npm or yarn
- **Backend running:** `quicky-backend` on port 5000

### 1. Start Backend First
```bash
cd quicky-backend
npm install  # If not done
npm run dev
```

Backend will run on: `http://localhost:5000`

### 2. Setup Frontend

In a new terminal:

```bash
cd quicky-partner-frontend
npm install
```

Configure environment:
```bash
cp .env.example .env
```

The `.env` is already pre-configured with correct backend URL.

### 3. Run Frontend

```bash
npm run dev
```

Frontend will run on: **http://localhost:5173**

### 4. Access the App

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **WebSocket:** http://localhost:5000

## 📦 Build for Production

```bash
npm run build
npm run preview
```

## 🔗 Backend Integration

This frontend connects to **`quicky-backend`** delivery partner API:

**Base URL:** `http://localhost:5000/api/delivery`

### API Endpoints Used

- **Auth:** `/auth/register`, `/auth/login`, `/auth/profile`
- **Orders:** `/orders/available`, `/orders`, `/orders/:id`, `/orders/:id/accept`, `/orders/:id/status`
- **Dashboard:** `/dashboard`, `/dashboard/earnings`, `/dashboard/analytics`, `/dashboard/availability`, `/dashboard/location`

### Ensure Backend is Running

```bash
cd quicky-backend
npm install
npm run dev  # Runs on port 5000
```

## 📱 Pages

1. **Login** - Partner authentication
2. **Register** - New partner registration
3. **Dashboard** - Overview and statistics
4. **Available Orders** - Browse and accept orders
5. **Active Deliveries** - Track ongoing deliveries
6. **Earnings** - View income details
7. **Profile** - Manage partner information

## 🔐 Authentication

- JWT-based authentication
- Tokens stored in localStorage
- Auto-login on page refresh
- Protected routes

## 🎨 Styling

- CSS Modules for component styles
- Global styles in `index.css`
- Responsive grid/flex layouts
- Mobile-first approach

## 🔌 Real-time Features

Socket.IO integration for:
- Live location tracking
- Order notifications
- Status updates
- Partner availability changes

## 📝 Environment Variables

```env
VITE_API_URL         # Backend API URL
VITE_SOCKET_URL      # WebSocket server URL
```

## 🚀 Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Zustand** - State management
- **Axios** - HTTP client
- **Socket.IO** - Real-time communication
- **React Hot Toast** - Notifications

## 📄 License

QUICKY © 2024 - All Rights Reserved

---

**Last Updated:** June 2024
**Version:** 1.0.0
