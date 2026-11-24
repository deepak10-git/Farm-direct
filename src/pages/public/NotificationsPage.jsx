import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { notificationService } from '../../services/notificationService';
import {
  Bell,
  CheckCircle,
  Clock,
  HandCoins,
  ShoppingBag,
  Scale,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await notificationService.getNotifications(user?.role, user?.id);
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
      toast.success('Marked notification as read.');
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    if (type === 'order') return <ShoppingBag className="w-5 h-5 text-primary-800" />;
    if (type === 'offer') return <HandCoins className="w-5 h-5 text-amber-600" />;
    if (type === 'mandi') return <Scale className="w-5 h-5 text-blue-600" />;
    return <Sparkles className="w-5 h-5 text-emerald-600" />;
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
            Notifications & Trade Alerts
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            Real-time updates regarding orders, counter-offers, and APMC benchmark shifts.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-3">
          <Bell className="w-10 h-10 text-farm-muted mx-auto" />
          <h3 className="font-bold text-base text-farm-dark">No notifications yet</h3>
          <p className="text-xs text-farm-muted">You are all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                n.read
                  ? 'bg-white border-farm-border'
                  : 'bg-primary-50/50 border-primary-200 shadow-farm-sm'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white border border-farm-border shrink-0 mt-0.5 shadow-sm">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-farm-dark truncate">{n.title}</h4>
                  <span className="text-[10px] text-farm-muted shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {n.time}
                  </span>
                </div>
                <p className="text-xs text-farm-muted leading-relaxed">{n.message}</p>

                <div className="flex items-center gap-3 pt-1">
                  {n.link && (
                    <Link
                      to={n.link}
                      className="text-xs font-bold text-primary-800 hover:underline flex items-center gap-1"
                    >
                      <span>View details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}

                  {!n.read && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="text-[11px] font-semibold text-gray-500 hover:text-farm-dark"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
