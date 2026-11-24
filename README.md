# FarmDirect – Farmer-to-Buyer Marketplace (Frontend)

FarmDirect is a modern, responsive, mobile-first agricultural marketplace frontend designed to connect Indian farmers directly with buyers (households, restaurants, retailers, supermarkets, and food processors). The platform features real-time APMC mandi market reference price comparisons, simulated price negotiation, order lifecycle tracking, and multilingual accessibility.

> **Phase 1 Implementation Note:** This codebase implements **ONLY THE FRONTEND** with local demo persistence. No Express backend or MongoDB database has been created yet. The architecture is cleanly decoupled using a repository and API service layer, allowing a MERN backend to be plugged in seamlessly by flipping an environment variable (`VITE_USE_DEMO_DATA=false`).

---

## 🌾 Key Platform Features

1. **Direct Farmer-to-Buyer Trading:** Zero middleman commission, allowing farmers to capture 20–30% higher margins while buyers source harvest-fresh produce at wholesale farm-gate prices.
2. **APMC Mandi Price Feeds & Benchmarks:** Live commodity price comparison indicators displaying whether a farm listing is below, at, or above local APMC mandi modal rates.
3. **Interactive Mandi Price Trends:** Visual 7-day and 30-day commodity price charts powered by Recharts comparing APMC mandi benchmark spreads with FarmDirect averages.
4. **Interactive Crop Marketplace:** Real-time client-side search and multi-facet filtering (by category, state, district, price range, min quantity, quality grade, and sorting).
5. **Simulated Price Negotiation:** Working offer submission, farmer counter-offers, acceptance, and rejection workflows persisted in the browser.
6. **Order Lifecycle & Escrow Checkout:** Simulated escrow payments, vehicle transport tracking, and a 7-stage order status progression:
   $$\text{Placed} \rightarrow \text{Accepted} \rightarrow \text{Packed} \rightarrow \text{Dispatched} \rightarrow \text{In Transit} \rightarrow \text{Delivered} \rightarrow \text{Completed}$$
7. **Multilingual Localization:** Seamless in-browser translation across **5 Indian languages**: English, Hindi (हिन्दी), Kannada (ಕನ್ನಡ), Telugu (తెలుగు), and Tamil (தமிழ்).
8. **Role-Based Portals:** Dedicated layouts and workflows for Farmers, Buyers, and APMC Admin supervisors.
9. **Progressive Web App (PWA):** Offline indicator detection, web app manifest, precache service worker, and mobile-first touch optimization.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | React JS 18 (Functional Components, Hooks) |
| **Build Tool** | Vite 5 |
| **Language** | Modern JavaScript (ES Modules, JSX) |
| **Styling** | Tailwind CSS (Custom Agricultural Design System) |
| **Routing** | React Router DOM v6 (Nested Layouts, Protected Guards) |
| **HTTP Client** | Axios (Centralized API Client ready for Express API) |
| **Icons** | Lucide React |
| **Data Visualization** | Recharts (Responsive Area & Bar Charts) |
| **Notifications** | React Hot Toast |
| **Maps & Geolocation** | Leaflet & React Leaflet |
| **Localization** | i18next & react-i18next (JSON dictionaries) |
| **Persistence** | Browser `localStorage` (Demo Repository Pattern) |
| **PWA** | `vite-plugin-pwa` (Service Worker, Web Manifest) |

---

## 📁 Project Structure

```text
farmdirect/
├── public/
│   ├── favicon.svg             # Leaf agricultural brand favicon
│   └── manifest.json           # PWA web manifest
├── src/
│   ├── assets/                 # Agricultural graphics & media
│   ├── components/
│   │   ├── common/             # DemoBanner, OfflineNotice, FarmLocationMap
│   │   ├── layout/             # Navbar, Footer
│   │   ├── marketplace/        # CropCard, Filters
│   │   └── mandi/              # MandiTicker
│   ├── contexts/
│   │   ├── AuthContext.jsx     # User session, login, role management
│   │   ├── LanguageContext.jsx # Language switching (EN, HI, KN, TE, TA)
│   │   ├── FavoritesContext.jsx# Wishlist & saved produce
│   │   └── NetworkStatusContext.jsx # PWA online/offline detector
│   ├── data/                   # Realistic Indian agricultural seed data
│   │   ├── farmers.js          # Farmer profiles (Mandya, Nashik, Hassan...)
│   │   ├── buyers.js           # Buyer companies (Bengaluru, Pune...)
│   │   ├── crops.js            # 12+ produce items with prices & mandi refs
│   │   ├── mandiMarkets.js     # APMC mandis (Yeshwanthpur, Lasalgaon, etc.)
│   │   ├── mandiPrices.js      # Modal, min, max prices & historical trends
│   │   ├── orders.js           # Demo orders & lifecycle tracking
│   │   ├── offers.js           # Negotiation offers
│   │   ├── reviews.js          # Produce & farmer reviews
│   │   └── notifications.js    # In-app alerts
│   ├── layouts/
│   │   ├── MainLayout.jsx      # Public layout with Navbar & Footer
│   │   ├── FarmerLayout.jsx    # Farmer dashboard sidebar layout
│   │   ├── BuyerLayout.jsx     # Buyer dashboard sidebar layout
│   │   └── AdminLayout.jsx     # APMC Admin oversight layout
│   ├── locales/                # Multi-language translations
│   │   ├── en.json             # English
│   │   ├── hi.json             # Hindi (हिन्दी)
│   │   ├── kn.json             # Kannada (ಕನ್ನಡ)
│   │   ├── te.json             # Telugu (తెలుగు)
│   │   └── ta.json             # Tamil (தமிழ்)
│   ├── pages/
│   │   ├── public/             # Home, Marketplace, CropDetails, Mandi, About, Checkout
│   │   ├── auth/               # Login, Register
│   │   ├── farmer/             # Dashboard, Listings, AddCrop, Orders, Offers, Earnings, Profile
│   │   ├── buyer/              # Dashboard, Orders, Offers, Favorites, Profile
│   │   └── admin/              # Dashboard, Farmers, Products, Orders, Mandi
│   ├── repositories/
│   │   └── demoRepository.js   # Client-side demo database & localStorage engine
│   ├── routes/
│   │   └── ProtectedRoute.jsx  # Client-side role-based route guard
│   ├── services/               # Centralized API service abstraction layer
│   │   ├── apiClient.js        # Axios instance configured with JWT interceptors
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── mandiService.js
│   │   ├── orderService.js
│   │   ├── offerService.js
│   │   ├── paymentService.js
│   │   ├── reviewService.js
│   │   ├── notificationService.js
│   │   └── adminService.js
│   ├── App.jsx                 # Route declarations & global providers
│   ├── index.css               # Tailwind directives & custom CSS
│   ├── main.jsx                # Application entrypoint
│   └── i18n.js                 # i18next configuration
├── .env                        # Active environment variables
├── .env.example                # Sample environment template
├── index.html                  # HTML5 entry with Google Fonts & Leaflet CSS
├── package.json                # Project dependencies & build scripts
├── postcss.config.js           # PostCSS configuration
├── tailwind.config.js          # Tailwind CSS theme with agricultural green palette
└── vite.config.js              # Vite configuration with chunk splitting & PWA
```

---

## 🚀 Installation & Running the Application

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed on your system.

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Build for Production
```bash
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```

---

## 🔑 Demo Login Accounts

Pre-seeded accounts are provided for instant evaluation. You can sign in using credentials or click the **1-Click Quick Demo Login** buttons on the Login page:

| Role | Name | Phone Number | Password / OTP | Default Landing Page |
|---|---|---|---|---|
| **Farmer** | Ramesh Gowda | `9876543210` | `farmdirect123` / `123456` | `/farmer/dashboard` |
| **Buyer** | Priya Sharma | `9123456780` | `farmdirect123` / `123456` | `/buyer/dashboard` |
| **Admin** | Dr. Arvind Rao | `9999999999` | `farmdirect123` / `123456` | `/admin/dashboard` |

> **OTP Development Flow:** When using the OTP tab on the login screen, enter **`123456`** as the verification code.

---

## ⚠️ Demo Data Limitations & Disclaimers

1. **Frontend-Only Simulation:** In this phase, authentication tokens, crop creation, price negotiations, and orders are stored in the browser's `localStorage`.
2. **Sample APMC Market Rates:** Mandi rates and historical charts reflect realistic sample reference points (e.g., Lasalgaon onion rates, Mandya tomato prices), but are **not live government Agmarknet data**.
3. **Simulated Payments:** No real financial transactions, credit cards, UPI transfers, or bank accounts are debited.
4. **Client-Side Authorization:** Route guards (`ProtectedRoute.jsx`) are designed for frontend user experience only. Real security, role authorization, and data isolation must be enforced by the future backend API.
5. **Resetting Demo Data:** You can click the **"Reset Demo Data"** button in the top banner at any time to restore all crops, orders, and offers to their original seeded state.

---

## ⚙️ Environment Variables

The application reads backend settings from environment variables:

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Base URL for the future Express/MongoDB backend REST API |
| `VITE_USE_DEMO_DATA` | `true` | When `true`, services delegate to the local demo repository. When `false`, Axios calls the real backend |

`.env.example` file:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_DEMO_DATA=true
```

---

## 🔌 Connecting the Future Express/MongoDB Backend

The frontend is specifically architected so an Express + MongoDB backend can be connected without rewriting UI components or pages:

1. **Centralized Services:** Components do not make raw `axios` calls or reference databases directly. They invoke methods on services (e.g., `productService.getProducts()`, `orderService.createOrder()`).
2. **Switching to Real API:**
   In your `.env` file, change:
   ```env
   VITE_USE_DEMO_DATA=false
   VITE_API_BASE_URL=https://your-express-api.com/api
   ```
3. **Backend API Route Contracts:** The Express backend should implement matching REST endpoints:
   - `POST /api/auth/login` & `POST /api/auth/register` (returns JWT `{ token, user }`)
   - `GET /api/products` & `POST /api/products` & `GET /api/products/:id`
   - `GET /api/mandi/prices` & `GET /api/mandi/trends`
   - `GET /api/orders` & `POST /api/orders` & `PATCH /api/orders/:id/status`
   - `GET /api/offers` & `POST /api/offers` & `PATCH /api/offers/:id/respond`
   - `GET /api/reviews` & `POST /api/reviews`
   - `GET /api/admin/metrics` & `PATCH /api/admin/farmers/:id/verify`
4. **Automatic JWT Header:** `apiClient.js` includes an Axios interceptor that automatically attaches `Authorization: Bearer <token>` from `localStorage` to all outgoing requests.
