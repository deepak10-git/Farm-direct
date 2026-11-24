import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  ShieldAlert,
  Users,
  Package,
  ShoppingBag,
  Scale,
  LogOut,
  Sprout,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import DemoBanner from '../components/common/DemoBanner';
import OfflineNotice from '../components/common/OfflineNotice';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Oversight Metrics', path: '/admin/dashboard', icon: BarChart3 },
    { name: 'Farmer Verification', path: '/admin/farmers', icon: Users },
    { name: 'Produce Moderation', path: '/admin/products', icon: Package },
    { name: 'Trade & Order Monitor', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Mandi APMC Benchmarks', path: '/admin/mandi', icon: Scale },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <OfflineNotice />
      <DemoBanner />

      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-5 h-5 text-secondary" />
              <span>APMC Admin Desk</span>
            </div>
          </div>
        </header>

        {/* Sidebar */}
        <aside
          className={`fixed md:sticky top-0 h-screen z-40 w-72 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          {/* Logo Brand */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-primary-700 flex items-center justify-center text-white">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-white">
                  Farm<span className="text-secondary">Direct</span>
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  APMC Oversight Desk
                </span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 rounded-lg text-slate-400 hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin User Pill */}
          <div className="p-3.5 mx-3 my-3 bg-slate-800/80 border border-slate-700 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-white truncate">{user?.name || 'Dr. Arvind Rao'}</h4>
              <p className="text-[11px] text-slate-400 truncate">APMC Market Oversight</p>
              <span className="text-[10px] font-semibold text-emerald-400">Demo Authorized</span>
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
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-slate-800 space-y-2">
            <Link
              to="/marketplace"
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <span>Public Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-950/40 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Admin</span>
            </button>
          </div>
        </aside>

        {/* Overlay backdrop for mobile */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-xs"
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
