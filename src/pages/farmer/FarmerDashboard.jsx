import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { offerService } from '../../services/offerService';
import { mandiService } from '../../services/mandiService';
import { PRODUCT_PLACEHOLDER_IMAGE, handleProductImageError } from '../../utils/productImage';
import {
  Package,
  CheckCircle,
  Clock,
  TrendingUp,
  PlusCircle,
  ShoppingBag,
  HandCoins,
  ArrowRight,
  Scale,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function FarmerDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [mandiPrices, setMandiPrices] = useState([]);
  const [loading, setLoading] = useState(true);

  const farmerId = user?.id || 'farmer-1';

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const [cropList, orderList, offerList, prices] = await Promise.all([
          productService.getProducts({ farmerId }),
          orderService.getOrders({ farmerId }),
          offerService.getOffers({ farmerId }),
          mandiService.getMandiPrices()
        ]);
        setCrops(cropList);
        setOrders(orderList);
        setOffers(offerList);
        setMandiPrices(prices.slice(0, 4));
      } catch (err) {
        console.error('Error loading farmer dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [farmerId]);

  // Compute metrics
  const totalListings = crops.length;
  const activeListings = crops.filter((c) => c.status === 'active').length;
  const pendingOrders = orders.filter((o) => o.orderStatus === 'Placed' || o.orderStatus === 'Accepted').length;
  const completedOrders = orders.filter((o) => o.orderStatus === 'Completed' || o.orderStatus === 'Delivered').length;
  const totalSales = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, curr) => sum + (curr.totalAmount || 0), 0);

  return (
    <div className="space-y-8">
      
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-md">
            Farmer Control Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-1">
            Namaskara, {user?.name || 'Ramesh Gowda'}!
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            {user?.farmName || 'Gowda Organic Farms'} • {user?.location || 'Mandya, Karnataka'}
          </p>
        </div>

        <Link
          to="/farmer/add-crop"
          className="inline-flex items-center gap-2 px-5 py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs sm:text-sm rounded-xl shadow-farm-sm transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-secondary" />
          <span>{t('farmer.addCrop', 'Add New Crop')}</span>
        </Link>
      </div>

      {/* DASHBOARD METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Total Listings */}
        <div className="bg-white p-5 rounded-2xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-farm-muted block">
            {t('farmer.totalListings', 'Total Listings')}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-farm-dark mt-2">
            {totalListings}
          </div>
          <span className="text-[11px] text-farm-muted mt-1 block">In farm directory</span>
        </div>

        {/* Active in Market */}
        <div className="bg-white p-5 rounded-2xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
            {t('farmer.activeListings', 'Active in Market')}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-800 mt-2">
            {activeListings}
          </div>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Live for discovery</span>
        </div>

        {/* Pending Orders */}
        <div className="bg-white p-5 rounded-2xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 block">
            {t('farmer.pendingOrders', 'Pending Orders')}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-800 mt-2">
            {pendingOrders}
          </div>
          <span className="text-[11px] text-amber-800 font-semibold mt-1 block">Needs dispatch</span>
        </div>

        {/* Completed Orders */}
        <div className="bg-white p-5 rounded-2xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block">
            {t('farmer.completedOrders', 'Completed')}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-blue-900 mt-2">
            {completedOrders}
          </div>
          <span className="text-[11px] text-blue-700 font-medium mt-1 block">Delivered</span>
        </div>

        {/* Demo Total Sales */}
        <div className="col-span-2 lg:col-span-1 bg-primary-900 text-white p-5 rounded-2xl shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
            {t('farmer.totalSales', 'Demo Total Sales')}
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            ₹{totalSales.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-200 mt-1 block">Escrow & simulated payments</span>
        </div>

      </div>

      {/* RECENT ORDERS & CROP PERFORMANCE (2 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Recent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-farm-border">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary-800" />
              <h3 className="font-extrabold text-base text-farm-dark">Recent Received Orders</h3>
            </div>
            <Link
              to="/farmer/orders"
              className="text-xs font-bold text-primary-800 hover:text-primary-900 flex items-center gap-1"
            >
              <span>View All ({orders.length})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-xs text-farm-muted italic py-4">No orders received yet.</p>
            ) : (
              orders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-farm-bg border border-farm-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={order.cropImage || PRODUCT_PLACEHOLDER_IMAGE}
                      onError={handleProductImageError}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-farm-dark">{order.cropTitle}</div>
                      <div className="text-[11px] text-farm-muted">
                        Buyer: <strong className="text-farm-dark">{order.buyerName}</strong> ({order.buyerCompany})
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-800">
                        {order.quantity} {order.unit} • ₹{order.totalAmount.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        order.orderStatus === 'Placed'
                          ? 'bg-amber-100 text-amber-800'
                          : order.orderStatus === 'Dispatched' || order.orderStatus === 'In Transit'
                          ? 'bg-blue-100 text-blue-800'
                          : order.orderStatus === 'Completed' || order.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                    <Link
                      to="/farmer/orders"
                      className="text-xs font-bold text-primary-800 hover:underline"
                    >
                      Manage →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Offers & Mandi Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Offers Card */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-farm-border">
              <div className="flex items-center gap-2">
                <HandCoins className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-base text-farm-dark">Price Negotiation Offers</h3>
              </div>
              <Link
                to="/farmer/offers"
                className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
              >
                <span>Offers ({offers.length})</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {offers.slice(0, 2).map((off) => (
                <div key={off.id} className="p-3 bg-farm-bg rounded-xl border border-farm-border text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-farm-dark truncate max-w-[160px]">{off.cropTitle}</span>
                    <span className="text-amber-800 font-extrabold">₹{off.offeredPrice}/{off.unit}</span>
                  </div>
                  <div className="text-[11px] text-farm-muted">
                    Offered by: {off.buyerName} for {off.quantity} {off.unit}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                      Status: {off.status}
                    </span>
                    <Link to="/farmer/offers" className="text-[11px] font-bold text-primary-800 hover:underline">
                      Respond
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* APMC Mandi Benchmark Ticker Mini */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary-800">
                <Scale className="w-4 h-4" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-farm-dark">
                  Mandi Benchmarks
                </h4>
              </div>
              <Link to="/mandi" className="text-xs font-semibold text-primary-800 hover:underline">
                Full Feed
              </Link>
            </div>

            <div className="space-y-2 text-xs">
              {mandiPrices.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-1 border-b border-gray-100">
                  <span className="font-semibold text-farm-dark">{item.crop} ({item.marketName.replace('APMC', '').trim()})</span>
                  <span className="font-bold text-primary-900">₹{item.modalPrice}/{item.unit}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
