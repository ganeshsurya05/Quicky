# ⚡ QUICKY — Customer App

> React + Vite frontend for the QUICKY quick-commerce customer experience.

## 🚀 Quick Start

```bash
npm install
npm run dev        # runs at http://localhost:3000
```

## 📁 Structure
```
src/
├── pages/
│   ├── LoginPage.jsx        # Login with JWT
│   ├── RegisterPage.jsx     # Register new user
│   ├── HomePage.jsx         # Hero, categories, product grid
│   ├── ProductsPage.jsx     # Full shop with search + sort + filter
│   ├── CartPage.jsx         # Cart with bill details
│   ├── CheckoutPage.jsx     # Address + payment + place order
│   ├── OrderSuccess.jsx     # Confetti success screen
│   ├── TrackingPage.jsx     # Live order tracking + socket
│   ├── OrdersPage.jsx       # Order history
│   └── ProfilePage.jsx      # User profile + settings
├── components/
│   ├── common/Layout.jsx    # Navbar + CartBar + BottomNav
│   └── product/ProductCard.jsx
├── store/
│   ├── authStore.js         # Zustand auth (JWT persisted)
│   └── cartStore.js         # Zustand cart
├── services/
│   ├── api.js               # Axios with interceptors
│   └── socket.js            # Socket.io client
└── index.css                # Global Blizzard Blue design system
```

## 🎨 Design
- **Font**: Sora (headings) + DM Sans (body)
- **Palette**: Blizzard Blue (`#2563EB` primary)
- **Theme**: Light, clean, card-based

## 🔌 Connect to Backend
Edit `.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 👤 Demo Credentials
```
Phone:    9999000001
Password: Test@1234
```

## 🌐 Deploy to Vercel
```bash
npm run build
# Upload dist/ folder to Vercel or run: npx vercel
```
