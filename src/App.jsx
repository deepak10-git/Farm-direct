import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { NetworkStatusProvider } from './contexts/NetworkStatusContext';

// Route Guards
import ProtectedRoute from './routes/ProtectedRoute';

// Layouts
import MainLayout from './layouts/MainLayout';
import FarmerLayout from './layouts/FarmerLayout';
import BuyerLayout from './layouts/BuyerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import MarketplacePage from './pages/public/MarketplacePage';
import CropDetailsPage from './pages/public/CropDetailsPage';
import MandiPage from './pages/public/MandiPage';
import AboutPage from './pages/public/AboutPage';
import CheckoutPage from './pages/public/CheckoutPage';
import UpiPaymentPage from './pages/public/UpiPaymentPage';
import NotificationsPage from './pages/public/NotificationsPage';
import ProfilePage from './pages/public/ProfilePage';
import NotFoundPage from './pages/public/NotFoundPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmerListings from './pages/farmer/FarmerListings';
import AddCropPage from './pages/farmer/AddCropPage';
import FarmerOrders from './pages/farmer/FarmerOrders';
import FarmerOffers from './pages/farmer/FarmerOffers';
import FarmerEarnings from './pages/farmer/FarmerEarnings';
import FarmerProfile from './pages/farmer/FarmerProfile';

// Buyer Pages
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BuyerOrders from './pages/buyer/BuyerOrders';
import BuyerOffers from './pages/buyer/BuyerOffers';
import BuyerFavorites from './pages/buyer/BuyerFavorites';
import BuyerProfile from './pages/buyer/BuyerProfile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminFarmers from './pages/admin/AdminFarmers';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminMandi from './pages/admin/AdminMandi';

export default function App() {
  return (
    <NetworkStatusProvider>
      <LanguageProvider>
        <AuthProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3500,
                  style: {
                    background: '#FFFFFF',
                    color: '#17231B',
                    border: '1px solid #E2E8DE',
                    borderRadius: '16px',
                    fontSize: '13px',
                    fontWeight: 600,
                    boxShadow: '0 10px 25px -5px rgba(23, 35, 27, 0.1)'
                  }
                }}
              />

              <Routes>
                {/* Public & Shared Routes (with Main Navbar & Footer) */}
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/crops/:id" element={<CropDetailsPage />} />
                  <Route path="/mandi" element={<MandiPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/checkout/:id" element={<CheckoutPage />} />
                  <Route path="/upi-payment" element={<UpiPaymentPage />} />
                  <Route path="/upi-payment/:orderId" element={<UpiPaymentPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>

                {/* Farmer Protected Routes */}
                <Route
                  path="/farmer"
                  element={
                    <ProtectedRoute allowedRoles={['farmer']}>
                      <FarmerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/farmer/dashboard" replace />} />
                  <Route path="dashboard" element={<FarmerDashboard />} />
                  <Route path="listings" element={<FarmerListings />} />
                  <Route path="add-crop" element={<AddCropPage />} />
                  <Route path="orders" element={<FarmerOrders />} />
                  <Route path="offers" element={<FarmerOffers />} />
                  <Route path="earnings" element={<FarmerEarnings />} />
                  <Route path="profile" element={<FarmerProfile />} />
                </Route>

                {/* Buyer Protected Routes */}
                <Route
                  path="/buyer"
                  element={
                    <ProtectedRoute allowedRoles={['buyer']}>
                      <BuyerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/buyer/dashboard" replace />} />
                  <Route path="dashboard" element={<BuyerDashboard />} />
                  <Route path="orders" element={<BuyerOrders />} />
                  <Route path="offers" element={<BuyerOffers />} />
                  <Route path="favorites" element={<BuyerFavorites />} />
                  <Route path="profile" element={<BuyerProfile />} />
                </Route>

                {/* Admin Protected Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="farmers" element={<AdminFarmers />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="mandi" element={<AdminMandi />} />
                </Route>

                {/* Catch-all 404 Route */}
                <Route element={<MainLayout />}>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </FavoritesProvider>
        </AuthProvider>
      </LanguageProvider>
    </NetworkStatusProvider>
  );
}
