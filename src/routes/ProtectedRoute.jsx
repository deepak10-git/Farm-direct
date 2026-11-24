import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';

/**
 * Frontend Role-Based Route Guard
 * NOTE: This is client-side UX navigation protection for the demo interface.
 * Real production authorization and data security MUST be enforced by the Express/MongoDB backend via JWT verification.
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, role, loading, quickDemoLogin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-medium text-farm-muted">Checking authentication session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="min-h-[70vh] max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-farm-dark">Role Access Notice</h2>
        <p className="mt-2 text-farm-muted">
          This portal requires the <span className="font-semibold capitalize text-primary-800">{allowedRoles.join(' or ')}</span> role.
          You are currently signed in with the <span className="font-semibold capitalize">{role}</span> profile ({user.name}).
        </p>

        <div className="mt-8 p-4 bg-white rounded-xl border border-farm-border text-left shadow-farm-sm">
          <p className="text-xs uppercase font-semibold text-farm-muted tracking-wide mb-3">Quick Demo Role Switch</p>
          <div className="flex flex-wrap gap-2">
            {allowedRoles.map((r) => (
              <button
                key={r}
                onClick={() => quickDemoLogin(r)}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary-800 text-white rounded-lg text-sm font-medium hover:bg-primary-900 transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                Switch to Demo {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
            <Link
              to="/"
              className="flex items-center gap-1.5 px-4 py-2 border border-farm-border rounded-lg text-sm font-medium text-farm-dark hover:bg-gray-50 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
