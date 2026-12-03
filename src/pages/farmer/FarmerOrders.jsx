import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import { PRODUCT_PLACEHOLDER_IMAGE, handleProductImageError } from '../../utils/productImage';
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  Package,
  MapPin,
  Phone,
  AlertCircle,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FarmerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const farmerId = user?.id || 'farmer-1';

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders({ farmerId });
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [farmerId]);

  // Status progression mapping
  const nextStatusMap = {
    Placed: 'Accepted',
    Accepted: 'Packed',
    Packed: 'Dispatched',
    Dispatched: 'In Transit',
    'In Transit': 'Delivered',
    Delivered: 'Completed'
  };

  const handleAdvanceStatus = async (orderId, currentStatus) => {
    const nextStatus = nextStatusMap[currentStatus];
    if (!nextStatus) return;

    try {
      await orderService.updateOrderStatus(orderId, nextStatus);
      toast.success(`Order ${orderId} updated to "${nextStatus}"!`);
      loadOrders();
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm(`Are you sure you want to cancel order ${orderId}?`)) {
      try {
        await orderService.updateOrderStatus(orderId, 'Cancelled');
        toast.success(`Order ${orderId} marked as Cancelled.`);
        loadOrders();
      } catch (err) {
        toast.error('Failed to cancel order.');
      }
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return ['Placed', 'Accepted', 'Packed'].includes(o.orderStatus);
    if (filterStatus === 'transit') return ['Dispatched', 'In Transit'].includes(o.orderStatus);
    if (filterStatus === 'completed') return ['Delivered', 'Completed'].includes(o.orderStatus);
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          Received Orders & Fulfillment
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Manage incoming buyer orders, pack produce, and track dispatch milestones.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-farm-border shadow-farm-sm max-w-md">
        <button
          onClick={() => setFilterStatus('all')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            filterStatus === 'all' ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
          }`}
        >
          All Orders ({orders.length})
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            filterStatus === 'pending' ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
          }`}
        >
          To Dispatch
        </button>
        <button
          onClick={() => setFilterStatus('transit')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            filterStatus === 'transit' ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
          }`}
        >
          In Transit
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            filterStatus === 'completed' ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
          }`}
        >
          Completed
        </button>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 bg-white rounded-3xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-3">
          <ShoppingBag className="w-10 h-10 text-farm-muted mx-auto" />
          <h3 className="font-bold text-base text-farm-dark">No orders found</h3>
          <p className="text-xs text-farm-muted">You do not have any orders matching this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const nextStatus = nextStatusMap[order.orderStatus];

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4"
              >
                {/* Top Row: Order ID, Date, Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-farm-border">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-sm text-farm-dark">{order.id}</span>
                    <span className="text-xs text-farm-muted">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-[11px] font-bold text-primary-900 bg-primary-100/70 px-2 py-0.5 rounded">
                      {order.trackingId}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                      order.orderStatus === 'Placed'
                        ? 'bg-amber-100 text-amber-900'
                        : order.orderStatus === 'Accepted' || order.orderStatus === 'Packed'
                        ? 'bg-blue-100 text-blue-900'
                        : order.orderStatus === 'Dispatched' || order.orderStatus === 'In Transit'
                        ? 'bg-purple-100 text-purple-900'
                        : order.orderStatus === 'Completed' || order.orderStatus === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-red-100 text-red-900'
                    }`}
                  >
                    ● {order.orderStatus}
                  </span>
                </div>

                {/* Middle Info: Crop + Buyer details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Produce summary */}
                  <div className="flex items-start gap-3">
                    <img
                      src={order.cropImage || PRODUCT_PLACEHOLDER_IMAGE}
                      onError={handleProductImageError}
                      alt={order.cropTitle}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-farm-border"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-farm-dark">{order.cropTitle}</h4>
                      <p className="text-xs font-bold text-emerald-800 mt-0.5">
                        {order.quantity} {order.unit} @ ₹{order.pricePerUnit}/{order.unit}
                      </p>
                      <p className="text-xs font-extrabold text-primary-900 mt-1">
                        Total Payout: ₹{order.totalAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Buyer & Destination */}
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-farm-muted uppercase text-[10px] tracking-wider block">
                      Buyer Information
                    </span>
                    <div className="font-bold text-farm-dark">{order.buyerName}</div>
                    <div className="text-farm-muted">{order.buyerCompany}</div>
                    <div className="text-farm-muted flex items-center gap-1">
                      <Phone className="w-3 h-3 text-primary-800" />
                      <span>+91 {order.buyerPhone}</span>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-farm-muted uppercase text-[10px] tracking-wider block">
                      Delivery Destination
                    </span>
                    <div className="flex items-start gap-1.5 text-farm-dark">
                      <MapPin className="w-3.5 h-3.5 text-primary-800 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{order.deliveryAddress}</span>
                    </div>
                    {order.transportVehicle && (
                      <div className="text-[11px] text-farm-muted flex items-center gap-1 mt-1">
                        <Truck className="w-3 h-3" />
                        <span>Vehicle: {order.transportVehicle}</span>
                      </div>
                    )}
                  </div>

                </div>

                {/* Bottom Action: Advance Status */}
                <div className="pt-3 border-t border-farm-border flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-farm-muted">
                    Payment Method: <strong className="text-farm-dark">{order.paymentMethod}</strong> • Status:{' '}
                    <span className="font-bold text-emerald-700 capitalize">{order.paymentStatus.replace(/_/g, ' ')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.orderStatus !== 'Completed' && order.orderStatus !== 'Cancelled' && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl"
                      >
                        Cancel Order
                      </button>
                    )}

                    {nextStatus && (
                      <button
                        onClick={() => handleAdvanceStatus(order.id, order.orderStatus)}
                        className="px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <span>Update to: {nextStatus}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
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
