import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  HandCoins,
  TrendingUp,
  User,
  LogOut,
  Sprout,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  Bell
} from 'lucide-react';
import DemoBanner from '../components/common/DemoBanner';
import OfflineNotice from '../components/common/OfflineNotice';

export default function FarmerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Overview', path: '/farmer/dashboard', icon: LayoutDashboard },
    { name: 'My Produce Listings', path: '/farmer/listings', icon: Package },
    { name: 'List New Crop', path: '/farmer/add-crop', icon: PlusCircle, highlight: true },
    { name: 'Received Orders', path: '/farmer/orders', icon: ShoppingBag },
    { name: 'Price Offers & Negotiation', path: '/farmer/offers', icon: HandCoins },
    { name: 'Earnings & Payouts', path: '/farmer/earnings', icon: TrendingUp },
    { name: 'Farm Profile', path: '/farmer/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-farm-bg flex flex-col">
      <OfflineNotice />
      <DemoBanner />

      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-farm-border px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-farm-muted hover:bg-gray-100"
              aria-label="Open sidebar"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link to="/" className="flex items-center gap-1.5 font-bold text-primary-900">
              <Sprout className="w-5 h-5 text-secondary" />
              <span>FarmDirect</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-primary-800 bg-primary-50 px-2 py-1 rounded">
              Farmer Portal
            </span>
          </div>
        </header>

        {/* Sidebar */}
        <aside
          className={`fixed md:sticky top-0 h-screen z-40 w-72 bg-white border-r border-farm-border flex flex-col transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          {/* Logo Brand */}
          <div className="p-5 border-b border-farm-border flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-primary-800 flex items-center justify-center text-white">
                <Sprout className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-primary-900">
                  Farm<span className="text-secondary">Direct</span>
                </span>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-primary-700">
                  Farmer Hub
                </span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 rounded-lg text-gray-500 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Farmer Farm Profile Pill */}
          <div className="p-4 mx-3 my-3 bg-primary-50/70 border border-primary-100 rounded-2xl flex items-center gap-3">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name}
              className="w-10 h-10 rounded-xl object-cover border border-primary-200"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-farm-dark truncate">{user?.name || 'Ramesh Gowda'}</h4>
              <p className="text-[11px] text-farm-muted truncate">{user?.farmName || 'Gowda Organic Farms'}</p>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 mt-0.5">
                <ShieldCheck className="w-3 h-3" /> APMC Verified
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-primary-800 text-white shadow-sm'
                      : item.highlight
                      ? 'bg-secondary/15 text-primary-900 hover:bg-secondary/25'
                      : 'text-farm-dark hover:bg-gray-100/80 hover:text-primary-800'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-farm-border space-y-2">
            <Link
              to="/marketplace"
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-farm-muted hover:text-primary-800 rounded-lg hover:bg-gray-50"
            >
              <span>View Public Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Overlay backdrop for mobile */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-xs"
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
