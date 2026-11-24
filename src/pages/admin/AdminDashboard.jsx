import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import {
  Users,
  Package,
  ShoppingBag,
  Scale,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  BarChart3
} from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalListings: 0,
    activeListings: 0,
    totalFarmers: 0,
    verifiedFarmers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalOffers: 0,
    totalTradeValue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await adminService.getMetrics();
        setMetrics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-md">
            Market Authority Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            APMC & Agri-Market Oversight Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Regional agricultural monitoring, producer KYC verifications, and trade surveillance.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500">Supervisory Jurisdiction</span>
          <div className="text-sm font-bold text-slate-800">Karnataka & Maharashtra APMC Mandis</div>
        </div>
      </div>

      {/* OVERVIEW METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 block">Farmers Registered</span>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {metrics.totalFarmers}
          </div>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
            {metrics.verifiedFarmers} Verified Producers
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 block">Total Harvest Listings</span>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {metrics.totalListings}
          </div>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
            {metrics.activeListings} Active in Market
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 block">Platform Orders</span>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {metrics.totalOrders}
          </div>
          <span className="text-[11px] text-amber-600 font-bold mt-1 block">
            {metrics.pendingOrders} Active in Fulfillment
          </span>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-sm">
          <span className="text-xs font-bold uppercase text-amber-400 block">Gross Trade Value</span>
          <div className="text-3xl font-black text-white mt-2">
            ₹{metrics.totalTradeValue.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Direct-to-farmer transactions</span>
        </div>

      </div>

      {/* QUICK ACCESS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <Link
          to="/admin/farmers"
          className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-amber-400 shadow-sm transition-all group space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Farmer Verification Desk</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Review land records, APMC credentials, and grant verified producer badges.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 pt-1">
            <span>Manage Farmers</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/admin/products"
          className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-amber-400 shadow-sm transition-all group space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Produce Moderation</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Monitor crop listings for realistic price bands against mandi benchmarks and toggle visibility.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 pt-1">
            <span>Review Produce</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          to="/admin/orders"
          className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-amber-400 shadow-sm transition-all group space-y-3"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Trade & Order Surveillance</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Track all buyer-farmer transactions, dispute escalations, and fulfillment milestones.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 pt-1">
            <span>Inspect Orders</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </Link>

      </div>

    </div>
  );
}
