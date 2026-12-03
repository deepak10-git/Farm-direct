import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import { offerService } from '../../services/offerService';
import { productService } from '../../services/productService';
import { useFavorites } from '../../contexts/FavoritesContext';
import { getProductPrimaryImage, handleProductImageError, PRODUCT_PLACEHOLDER_IMAGE } from '../../utils/productImage';
import {
  ShoppingBag,
  HandCoins,
  Heart,
  Truck,
  ArrowRight,
  Search,
  Sparkles,
  ChevronRight,
  Store
} from 'lucide-react';

export default function BuyerDashboard() {
  const { user } = useAuth();
  const { favorites } = useFavorites();

  const [orders, setOrders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  const buyerId = user?.id || 'buyer-1';

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [orderList, offerList, allCrops] = await Promise.all([
          orderService.getOrders({ buyerId }),
          offerService.getOffers({ buyerId }),
          productService.getProducts()
        ]);
        setOrders(orderList);
        setOffers(offerList);
        setRecommended(allCrops.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [buyerId]);

  const activeDeliveries = orders.filter((o) => ['Placed', 'Accepted', 'Packed', 'Dispatched', 'In Transit'].includes(o.orderStatus));
  const completedOrders = orders.filter((o) => ['Delivered', 'Completed'].includes(o.orderStatus));
  const totalSpend = orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-800 bg-blue-100/70 px-2.5 py-0.5 rounded-md">
            Buyer Procurement Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-1">
            Welcome, {user?.name || 'Priya Sharma'}!
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            {user?.companyName || 'Priya Fresh Foods Ltd'} • {user?.location || 'Bengaluru, Karnataka'}
          </p>
        </div>

        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs sm:text-sm rounded-xl shadow-farm-sm transition-all shrink-0"
        >
          <Store className="w-4 h-4 text-secondary" />
          <span>Browse Crop Market</span>
        </Link>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-farm-muted block">Total Orders</span>
          <div className="text-2xl sm:text-3xl font-black text-farm-dark mt-2">
            {orders.length}
          </div>
          <span className="text-[11px] text-farm-muted mt-1 block">In commercial procurement</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-blue-200 shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-blue-800 block">Pending Deliveries</span>
          <div className="text-2xl sm:text-3xl font-black text-blue-900 mt-2">
            {activeDeliveries.length}
          </div>
          <span className="text-[11px] text-blue-700 font-semibold mt-1 block">In packing or transit</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-amber-700 block">Active Price Offers</span>
          <div className="text-2xl sm:text-3xl font-black text-amber-800 mt-2">
            {offers.length}
          </div>
          <span className="text-[11px] text-amber-800 font-medium mt-1 block">Negotiations pending</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-farm-border shadow-farm-sm">
          <span className="text-xs font-bold uppercase text-red-600 block">Saved Produce</span>
          <div className="text-2xl sm:text-3xl font-black text-red-600 mt-2">
            {favorites.length}
          </div>
          <span className="text-[11px] text-farm-muted mt-1 block">Quick re-order items</span>
        </div>

      </div>

      {/* RECENT ORDERS & OFFERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Recent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-farm-border">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary-800" />
              <h3 className="font-extrabold text-base text-farm-dark">Recent Produce Orders</h3>
            </div>
            <Link to="/buyer/orders" className="text-xs font-bold text-primary-800 hover:underline flex items-center gap-1">
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 3).map((o) => (
              <div key={o.id} className="p-4 rounded-2xl bg-farm-bg border border-farm-border flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={o.cropImage || PRODUCT_PLACEHOLDER_IMAGE}
                    onError={handleProductImageError}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-farm-dark">{o.cropTitle}</h4>
                    <p className="text-[11px] text-farm-muted">Farmer: {o.farmerName} • {o.farmerLocation}</p>
                    <p className="text-[11px] font-bold text-primary-900 mt-0.5">
                      {o.quantity} {o.unit} • ₹{o.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-900">
                    {o.orderStatus}
                  </span>
                  <Link to="/buyer/orders" className="text-[11px] font-bold text-primary-800 block hover:underline">
                    Track →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Offers & Recommended (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Offers */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-farm-border">
              <div className="flex items-center gap-2">
                <HandCoins className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-base text-farm-dark">Submitted Offers</h3>
              </div>
              <Link to="/buyer/offers" className="text-xs font-bold text-amber-700 hover:underline">
                All Offers
              </Link>
            </div>

            <div className="space-y-2.5">
              {offers.slice(0, 2).map((off) => (
                <div key={off.id} className="p-3 bg-farm-bg rounded-xl border border-farm-border text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="truncate max-w-[150px]">{off.cropTitle}</span>
                    <span className="text-amber-800 font-extrabold">₹{off.offeredPrice}/{off.unit}</span>
                  </div>
                  <div className="text-[11px] text-farm-muted">
                    To Farmer: {off.farmerName} • Qty: {off.quantity} {off.unit}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary-800 bg-primary-50 px-2 py-0.5 rounded">
                      {off.status}
                    </span>
                    <Link to="/buyer/offers" className="text-[11px] font-semibold text-primary-800 hover:underline">
                      View Counter
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Produce */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-primary-800">
                <Sparkles className="w-4 h-4" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-farm-dark">
                  Recommended Fresh Harvests
                </h4>
              </div>
            </div>

            <div className="space-y-2">
              {recommended.map((c) => (
                <Link
                  key={c.id}
                  to={`/crops/${c.id}`}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-farm-bg transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={getProductPrimaryImage(c)}
                      onError={handleProductImageError}
                      alt=""
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-farm-dark truncate max-w-[140px]">{c.title}</h5>
                      <span className="text-[10px] text-farm-muted">{c.location}</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-primary-900">₹{c.price}/{c.unit}</span>
                </Link>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
