import React, { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';
import {
  ShoppingBag,
  TrendingUp,
  MapPin,
  Truck,
  CheckCircle,
  Clock,
  Search,
  Filter
} from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await orderService.getOrders();
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.orderStatus.toLowerCase() === filter.toLowerCase();
  });

  const totalValue = orders.reduce((sum, curr) => sum + (curr.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Platform Trade & Order Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Surveillance of all direct farmer-to-buyer transactions, logistics milestones, and payments.
          </p>
        </div>

        <div className="bg-slate-900 text-white px-4 py-2 rounded-2xl text-right">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Volume</span>
          <span className="text-lg font-black text-amber-400">₹{totalValue.toLocaleString()}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm max-w-lg">
        {['all', 'Placed', 'Dispatched', 'Completed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl capitalize transition-all ${
              filter === s ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold bg-slate-50/70">
                  <th className="py-3.5 px-6">Order ID & Date</th>
                  <th className="py-3.5 px-4">Produce</th>
                  <th className="py-3.5 px-4">Farmer</th>
                  <th className="py-3.5 px-4">Buyer Entity</th>
                  <th className="py-3.5 px-4 text-right">Order Value</th>
                  <th className="py-3.5 px-4 text-center">Fulfillment Status</th>
                  <th className="py-3.5 px-6 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      <div>{order.id}</div>
                      <span className="text-[10px] text-slate-500 font-sans font-normal">
                        {order.trackingId}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-bold text-slate-800">
                      <div>{order.cropTitle}</div>
                      <span className="text-[11px] text-emerald-700 font-semibold">
                        {order.quantity} {order.unit}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-slate-700">
                      <span className="font-semibold block">{order.farmerName}</span>
                      <span className="text-[11px] text-slate-500">{order.farmerLocation}</span>
                    </td>

                    <td className="py-4 px-4 text-slate-700">
                      <span className="font-semibold block">{order.buyerName}</span>
                      <span className="text-[11px] text-slate-500">{order.buyerCompany}</span>
                    </td>

                    <td className="py-4 px-4 text-right font-black text-slate-900">
                      ₹{order.totalAmount.toLocaleString()}
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span
                        className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                          order.orderStatus === 'Completed' || order.orderStatus === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.orderStatus === 'Placed'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right text-[11px] text-slate-600 font-medium">
                      {order.paymentMethod.replace(' (Simulated)', '')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
