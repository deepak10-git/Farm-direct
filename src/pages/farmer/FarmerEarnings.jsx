import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import {
  TrendingUp,
  Wallet,
  ArrowDownLeft,
  Building2,
  CheckCircle,
  Clock,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FarmerEarnings() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const farmerId = user?.id || 'farmer-1';

  useEffect(() => {
    async function load() {
      try {
        const data = await orderService.getOrders({ farmerId });
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [farmerId]);

  const totalSales = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const completedPayouts = orders
    .filter((o) => o.orderStatus === 'Completed' || o.orderStatus === 'Delivered')
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  const pendingEscrow = totalSales - completedPayouts;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          Earnings & Direct Payouts
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Simulated escrow settlements and direct bank transfers from buyer trade orders.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-6 rounded-3xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-farm-muted block">
            Total Trade Invoiced
          </span>
          <div className="text-3xl font-black text-farm-dark mt-2">
            ₹{totalSales.toLocaleString()}
          </div>
          <span className="text-[11px] text-farm-muted mt-1 block">Across {orders.length} buyer transactions</span>
        </div>

        <div className="bg-emerald-900 text-white p-6 rounded-3xl shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-emerald-300 block">
            Settled / Payout Completed
          </span>
          <div className="text-3xl font-black text-white mt-2">
            ₹{completedPayouts.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-200 mt-1 block">Transferred to registered bank account</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-amber-700 block">
            Held in Escrow Protection
          </span>
          <div className="text-3xl font-black text-amber-800 mt-2">
            ₹{pendingEscrow.toLocaleString()}
          </div>
          <span className="text-[11px] text-amber-800 font-semibold mt-1 block">Released upon delivery confirmation</span>
        </div>

      </div>

      {/* Bank Settlement Info */}
      <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-farm-border">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary-800" />
            <h3 className="font-extrabold text-base text-farm-dark">Registered Settlement Account (Demo)</h3>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> APMC KYC Verified
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-farm-muted block">Account Holder:</span>
            <strong className="text-farm-dark text-sm">{user?.name || 'Ramesh Gowda'}</strong>
          </div>
          <div>
            <span className="text-farm-muted block">Bank & Branch:</span>
            <strong className="text-farm-dark text-sm">State Bank of India (Mandya Main Branch)</strong>
          </div>
          <div>
            <span className="text-farm-muted block">Direct UPI ID:</span>
            <strong className="text-farm-dark text-sm">ramesh.gowda@sbi (Demo)</strong>
          </div>
        </div>
      </div>

      {/* Settlement History Table */}
      <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
        <h3 className="font-extrabold text-base text-farm-dark">Order Payout Records</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-farm-border text-farm-muted uppercase text-[11px] font-bold">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Produce Harvest</th>
                <th className="pb-3">Buyer Company</th>
                <th className="pb-3 text-right">Amount (₹)</th>
                <th className="pb-3">Payment Channel</th>
                <th className="pb-3 text-right">Payout Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-farm-bg/60">
                  <td className="py-3 font-bold text-farm-dark">{o.id}</td>
                  <td className="py-3 font-medium text-farm-dark">{o.cropTitle}</td>
                  <td className="py-3 text-farm-muted">{o.buyerCompany}</td>
                  <td className="py-3 text-right font-black text-primary-900">₹{o.totalAmount.toLocaleString()}</td>
                  <td className="py-3 text-farm-muted">{o.paymentMethod}</td>
                  <td className="py-3 text-right">
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        o.paymentStatus === 'completed'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {o.paymentStatus.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
