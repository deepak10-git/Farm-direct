import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import { PRODUCT_PLACEHOLDER_IMAGE, handleProductImageError } from '../../utils/productImage';
import {
  ShoppingBag,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  FileText,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BuyerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const buyerId = user?.id || 'buyer-1';

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders({ buyerId });
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [buyerId]);

  const handleConfirmReceived = async (orderId) => {
    try {
      await orderService.updateOrderStatus(orderId, 'Completed');
      toast.success(`Delivery confirmed for Order ${orderId}! Escrow funds released to farmer.`);
      loadOrders();
    } catch (err) {
      toast.error('Failed to confirm delivery.');
    }
  };

  const steps = ['Placed', 'Accepted', 'Packed', 'Dispatched', 'In Transit', 'Delivered', 'Completed'];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          My Produce Orders & Tracking
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Real-time harvest dispatch tracking, transport details, and simulated escrow release.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-52 bg-white rounded-3xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-3">
          <ShoppingBag className="w-10 h-10 text-farm-muted mx-auto" />
          <h3 className="font-bold text-base text-farm-dark">No orders placed yet</h3>
          <p className="text-xs text-farm-muted">Explore the marketplace to discover quality produce from verified farmers.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStepIdx = steps.indexOf(order.orderStatus);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6"
              >
                {/* Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-farm-border">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-base text-farm-dark">{order.id}</span>
                    <span className="text-xs text-farm-muted">
                      Ordered on {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="text-xs font-bold text-primary-900 bg-primary-100/70 px-2.5 py-0.5 rounded-md">
                      Tracking: {order.trackingId}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-black px-3.5 py-1 rounded-full ${
                      order.orderStatus === 'Completed' || order.orderStatus === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-900'
                        : order.orderStatus === 'Cancelled'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-primary-100 text-primary-900'
                    }`}
                  >
                    ● {order.orderStatus}
                  </span>
                </div>

                {/* Milestone Progress Bar */}
                {order.orderStatus !== 'Cancelled' && (
                  <div className="py-2">
                    <div className="overflow-x-auto pb-2">
                      <div className="min-w-[500px] flex items-center justify-between relative">
                        <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0" />
                        <div
                          className="absolute top-1/2 left-0 h-1 bg-primary-700 -translate-y-1/2 z-0 transition-all duration-500"
                          style={{
                            width: `${(Math.max(0, currentStepIdx) / (steps.length - 1)) * 100}%`
                          }}
                        />

                        {steps.map((st, idx) => {
                          const isPassed = idx <= currentStepIdx;
                          const isCurrent = idx === currentStepIdx;

                          return (
                            <div key={st} className="relative z-10 flex flex-col items-center">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                                  isPassed
                                    ? 'bg-primary-800 text-white shadow-sm ring-4 ring-white'
                                    : 'bg-gray-200 text-gray-500 ring-4 ring-white'
                                } ${isCurrent ? 'ring-primary-200 scale-110' : ''}`}
                              >
                                {idx + 1}
                              </div>
                              <span
                                className={`text-[10px] font-bold mt-1.5 whitespace-nowrap ${
                                  isPassed ? 'text-primary-900' : 'text-gray-400'
                                }`}
                              >
                                {st}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
                  
                  {/* Produce (5 cols) */}
                  <div className="md:col-span-5 flex items-start gap-3.5">
                    <img
                      src={order.cropImage || PRODUCT_PLACEHOLDER_IMAGE}
                      onError={handleProductImageError}
                      alt={order.cropTitle}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-farm-border"
                    />
                    <div>
                      <h4 className="font-extrabold text-sm text-farm-dark">{order.cropTitle}</h4>
                      <p className="text-xs text-farm-muted mt-0.5">
                        Farmer: <strong className="text-farm-dark">{order.farmerName}</strong> ({order.farmerLocation})
                      </p>
                      <p className="text-xs font-bold text-emerald-800 mt-1">
                        Quantity: {order.quantity} {order.unit} @ ₹{order.pricePerUnit}/{order.unit}
                      </p>
                    </div>
                  </div>

                  {/* Delivery Info (4 cols) */}
                  <div className="md:col-span-4 space-y-1 text-xs">
                    <span className="font-bold text-farm-muted uppercase text-[10px] tracking-wider block">
                      Delivery Destination
                    </span>
                    <p className="text-farm-dark font-medium leading-relaxed">
                      {order.deliveryAddress}
                    </p>
                    {order.transportVehicle && (
                      <p className="text-farm-muted flex items-center gap-1 pt-1">
                        <Truck className="w-3.5 h-3.5 text-primary-800" />
                        <span>Transport: {order.transportVehicle}</span>
                      </p>
                    )}
                  </div>

                  {/* Pricing Breakdown (3 cols) */}
                  <div className="md:col-span-3 bg-farm-bg p-3.5 rounded-2xl border border-farm-border space-y-1.5 text-xs">
                    <div className="flex justify-between text-farm-muted">
                      <span>Subtotal:</span>
                      <span>₹{order.subtotal?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-farm-muted">
                      <span>Delivery Fee:</span>
                      <span>₹{order.deliveryFee || 0}</span>
                    </div>
                    <div className="flex justify-between font-black text-sm text-primary-900 pt-1 border-t border-gray-200">
                      <span>Total Paid:</span>
                      <span>₹{order.totalAmount.toLocaleString()}</span>
                    </div>
                    <span className="text-[10px] text-emerald-700 block text-right font-semibold">
                      {order.paymentMethod}
                    </span>
                  </div>

                </div>

                {/* Bottom Action */}
                <div className="pt-3 border-t border-farm-border flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-farm-muted flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-primary-800" />
                    <span>Demo Digital Tax Invoice Generated</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.orderStatus === 'In Transit' || order.orderStatus === 'Delivered' ? (
                      <button
                        onClick={() => handleConfirmReceived(order.id)}
                        className="px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                      >
                        Confirm Receipt & Release Escrow
                      </button>
                    ) : null}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
