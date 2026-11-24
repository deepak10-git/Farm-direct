import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  HandCoins,
  Heart,
  User,
  LogOut,
  Sprout,
  Menu,
  X,
  ExternalLink,
  Store
} from 'lucide-react';
import DemoBanner from '../components/common/DemoBanner';
import OfflineNotice from '../components/common/OfflineNotice';

export default function BuyerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard Overview', path: '/buyer/dashboard', icon: LayoutDashboard },
    { name: 'My Orders & Tracking', path: '/buyer/orders', icon: ShoppingBag },
    { name: 'My Price Offers', path: '/buyer/offers', icon: HandCoins },
    { name: 'Saved Produce', path: '/buyer/favorites', icon: Heart },
    { name: 'Buyer Profile', path: '/buyer/profile', icon: User },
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

          <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded">
            Buyer Desk
          </span>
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
                <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Buyer Portal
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

          {/* Buyer Company Profile Pill */}
          <div className="p-4 mx-3 my-3 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name}
              className="w-10 h-10 rounded-xl object-cover border border-blue-200"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-farm-dark truncate">{user?.name || 'Priya Sharma'}</h4>
              <p className="text-[11px] text-farm-muted truncate">{user?.companyName || 'Priya Fresh Foods Ltd'}</p>
              <span className="text-[10px] font-semibold text-blue-700 block truncate">
                {user?.businessType || 'Retail & Processing'}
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
                      : 'text-farm-dark hover:bg-gray-100/80 hover:text-primary-800'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}

            <Link
              to="/marketplace"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 transition-colors mt-3"
            >
              <Store className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Browse Produce Market</span>
            </Link>
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-farm-border space-y-2">
            <Link
              to="/marketplace"
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-farm-muted hover:text-primary-800 rounded-lg hover:bg-gray-50"
            >
              <span>Public Marketplace</span>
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
