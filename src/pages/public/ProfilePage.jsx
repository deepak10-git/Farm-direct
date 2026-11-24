import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { User, ShieldCheck, LogOut, ArrowRight } from 'lucide-react';

export default function ProfilePage() {
  const { user, role, logout } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'farmer') {
    return <Navigate to="/farmer/profile" replace />;
  }

  if (role === 'buyer') {
    return <Navigate to="/buyer/profile" replace />;
  }

  // Admin Profile View
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 space-y-6">
      <div className="bg-white rounded-3xl border border-farm-border p-8 shadow-farm-sm space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-farm-border">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&q=80'}
            alt=""
            className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-700"
          />
          <div>
            <h2 className="text-xl font-bold text-farm-dark">{user.name}</h2>
            <p className="text-xs text-farm-muted">{user.department}</p>
            <span className="text-[10px] font-bold uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded mt-1 inline-block">
              APMC Administrator
            </span>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-farm-muted">Role:</span>
            <strong className="text-farm-dark capitalize">{user.role}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-farm-muted">Contact Phone:</span>
            <strong className="text-farm-dark">+91 {user.phone}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-farm-muted">Assigned Jurisdiction:</span>
            <strong className="text-farm-dark">{user.location}</strong>
          </div>
        </div>

        <div className="pt-4 border-t border-farm-border flex items-center justify-between">
          <Link
            to="/admin/dashboard"
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
          >
            Open Admin Dashboard
          </Link>
          <button
            onClick={logout}
            className="text-xs font-bold text-red-600 hover:underline"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
