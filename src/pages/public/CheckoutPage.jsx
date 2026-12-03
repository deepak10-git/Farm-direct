import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../contexts/AuthContext';
import { getProductPrimaryImage, handleProductImageError } from '../../utils/productImage';
import {
  UPI_PAYMENT_METHOD_ID,
  UPI_PAYMENT_METHOD_TITLE,
  clearCheckoutDraft,
  getCheckoutDraft,
  removeStoredUpiOrder,
  saveCheckoutDraft,
  savePendingUpiOrder
} from '../../utils/upiPayment';
import {
  CreditCard,
  ShieldCheck,
  Truck,
  MapPin,
  CheckCircle,
  ChevronLeft,
  ArrowRight,
  Info,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialDraft = getCheckoutDraft(id);

  const [crop, setCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Form states (restored from session draft on Back navigation / refresh)
  const [quantity, setQuantity] = useState(initialDraft?.quantity ?? 100);
  const [recipientName, setRecipientName] = useState(
    initialDraft?.recipientName ?? (user?.name || 'Priya Sharma')
  );
  const [recipientPhone, setRecipientPhone] = useState(
    initialDraft?.recipientPhone ?? (user?.phone || '9123456780')
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    initialDraft?.deliveryAddress ??
      (user?.deliveryAddress || 'Warehouse 4B, APMC Yard Road, Yeshwanthpur, Bengaluru 560022')
  );
  const [deliveryNotes, setDeliveryNotes] = useState(
    initialDraft?.deliveryNotes ?? 'Standard morning delivery preferred.'
  );
  const [paymentMethod, setPaymentMethod] = useState(
    initialDraft?.paymentMethod ?? 'Escrow Direct Pay (Simulated)'
  );
  const [pendingDraftOrder, setPendingDraftOrder] = useState(
    initialDraft?.pendingDraftOrder ?? null
  );

  // Success state
  const [completedOrder, setCompletedOrder] = useState(null);

  useEffect(() => {
    const savedDraft = getCheckoutDraft(id);
    if (savedDraft) {
      if (savedDraft.quantity !== undefined) setQuantity(savedDraft.quantity);
      if (savedDraft.recipientName !== undefined) setRecipientName(savedDraft.recipientName);
      if (savedDraft.recipientPhone !== undefined) setRecipientPhone(savedDraft.recipientPhone);
      if (savedDraft.deliveryAddress !== undefined) setDeliveryAddress(savedDraft.deliveryAddress);
      if (savedDraft.deliveryNotes !== undefined) setDeliveryNotes(savedDraft.deliveryNotes);
      if (savedDraft.paymentMethod !== undefined) setPaymentMethod(savedDraft.paymentMethod);
      setPendingDraftOrder(savedDraft.pendingDraftOrder ?? null);
    }

    async function loadCrop() {
      setLoading(true);
      try {
        const item = await productService.getProductById(id);
        setCrop(item);
        if (item && !savedDraft?.quantity) {
          setQuantity(item.minOrderQuantity || 100);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCrop();
  }, [id]);

  useEffect(() => {
    if (!user || getCheckoutDraft(id)) return;
    if (user.name) setRecipientName(user.name);
    if (user.phone) setRecipientPhone(user.phone);
    if (user.deliveryAddress) setDeliveryAddress(user.deliveryAddress);
  }, [id, user]);

  useEffect(() => {
    if (!id || !crop || completedOrder) return;
    saveCheckoutDraft(id, {
      quantity,
      recipientName,
      recipientPhone,
      deliveryAddress,
      deliveryNotes,
      paymentMethod,
      pendingDraftOrder
    });
  }, [
    id,
    crop,
    quantity,
    recipientName,
    recipientPhone,
    deliveryAddress,
    deliveryNotes,
    paymentMethod,
    pendingDraftOrder,
    completedOrder
  ]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-farm-muted">Preparing checkout order...</p>
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <h2 className="text-xl font-bold text-farm-dark">Produce item not found</h2>
        <Link to="/marketplace" className="mt-4 inline-block text-xs font-bold text-primary-800 underline">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  const resolvedCropId = crop.id || crop._id;
  const pendingReservedQty =
    pendingDraftOrder &&
    pendingDraftOrder.stockReservedLocally &&
    String(pendingDraftOrder.cropId) === String(resolvedCropId)
      ? Number(pendingDraftOrder.quantity || 0)
      : 0;
  const effectiveAvailableQuantity = crop.availableQuantity + pendingReservedQty;

  // Calculations
  const subtotal = (Number(quantity) || 0) * crop.price;
  const deliveryFee = subtotal > 20000 ? 800 : 450;
  const totalAmount = subtotal + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!quantity || Number(quantity) <= 0) {
      toast.error('Please specify order quantity.');
      return;
    }
    if (Number(quantity) > effectiveAvailableQuantity) {
      toast.error(`Only ${effectiveAvailableQuantity} ${crop.unit} available from this harvest.`);
      return;
    }
    if (Number(quantity) < (crop.minOrderQuantity || 1)) {
      toast.error(`Minimum order quantity is ${crop.minOrderQuantity} ${crop.unit}.`);
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim()) {
      toast.error('Please provide recipient name and contact mobile number.');
      return;
    }
    if (!deliveryAddress.trim()) {
      toast.error('Please provide a complete delivery address.');
      return;
    }

    setProcessing(true);
    try {
      // Replace any previous unconfirmed UPI draft created in this checkout session
      if (pendingDraftOrder?.orderId) {
        await orderService.discardPendingOrder(pendingDraftOrder.orderId);
        removeStoredUpiOrder(pendingDraftOrder.orderId);
        setPendingDraftOrder(null);
      }

      const orderPayload = {
        cropId: resolvedCropId,
        cropTitle: crop.title,
        cropImage: getProductPrimaryImage(crop),
        farmerId: crop.farmerId,
        farmerName: crop.farmerName,
        farmerPhone: crop.farmerPhone,
        farmerLocation: crop.location,
        buyerId: user?.id || 'buyer-1',
        buyerName: recipientName,
        buyerCompany: user?.companyName || 'Priya Fresh Foods Ltd',
        buyerPhone: recipientPhone,
        deliveryAddress,
        quantity: Number(quantity),
        unit: crop.unit,
        pricePerUnit: crop.price,
        subtotal,
        deliveryFee,
        tax: 0,
        totalAmount,
        paymentMethod,
        notes: deliveryNotes,
        transportVehicle: 'Mahindra Bolero Maxi (Pending Dispatch)'
      };

      if (paymentMethod === UPI_PAYMENT_METHOD_ID) {
        // Keep UPI order strictly in pending status (no fake payment verification)
        const newOrder = await orderService.createOrder({
          ...orderPayload,
          paymentStatus: 'pending'
        });

        const draftMeta = {
          orderId: newOrder.id,
          cropId: String(resolvedCropId),
          quantity: Number(quantity),
          stockReservedLocally: Boolean(newOrder.stockReservedLocally)
        };

        savePendingUpiOrder(newOrder);
        setPendingDraftOrder(draftMeta);
        saveCheckoutDraft(id, {
          quantity,
          recipientName,
          recipientPhone,
          deliveryAddress,
          deliveryNotes,
          paymentMethod,
          pendingDraftOrder: draftMeta
        });

        navigate(`/upi-payment/${newOrder.id}`, {
          state: {
            order: newOrder,
            checkoutPath: `/checkout/${id}`
          }
        });
        return;
      }

      // 1. Process simulated payment for non-UPI options
      await paymentService.processSimulatedPayment({
        method: paymentMethod,
        amount: totalAmount
      });

      // 2. Create order in repository (reduces crop available quantity!)
      const newOrder = await orderService.createOrder(orderPayload);

      clearCheckoutDraft(id);
      setCompletedOrder(newOrder);
      toast.success('Demo order confirmed successfully!');
    } catch (err) {
      toast.error('Failed to place order.');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  // If order placed successfully, show Order Confirmation screen
  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-farm-border p-8 shadow-farm-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              Order Confirmed & Placed (Demo)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-2">
              Thank You for Your Order!
            </h1>
            <p className="text-xs sm:text-sm text-farm-muted">
              Order Reference: <strong className="text-farm-dark">{completedOrder.id}</strong> • Tracking ID: <strong className="text-primary-800">{completedOrder.trackingId}</strong>
            </p>
          </div>

          {/* Summary Box */}
          <div className="bg-farm-bg p-5 rounded-2xl border border-farm-border text-left space-y-3 text-xs">
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="font-bold text-farm-dark">{completedOrder.cropTitle}</span>
              <span className="font-black text-primary-900">₹{completedOrder.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Quantity:</span>
              <strong className="text-farm-dark">{completedOrder.quantity} {completedOrder.unit}</strong>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Farmer:</span>
              <strong className="text-farm-dark">{completedOrder.farmerName} ({completedOrder.farmerLocation})</strong>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Delivery To:</span>
              <span className="text-farm-dark truncate max-w-[240px]">{completedOrder.deliveryAddress}</span>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Payment Mode:</span>
              <span className="text-emerald-700 font-bold">{completedOrder.paymentMethod}</span>
            </div>
          </div>

          <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
            Note: This was a simulated checkout transaction. No real payment was charged. The crop's available stock was automatically deducted in the local demo database.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/buyer/orders"
              className="flex-1 py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Track in Order History
            </Link>
            <Link
              to="/marketplace"
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-farm-dark font-bold text-xs rounded-xl transition-all"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Back button */}
      <div>
        <Link
          to={`/crops/${crop.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-muted hover:text-primary-800"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Crop Details</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-1">
          Direct Farm Produce Checkout
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form: Delivery & Quantity (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Produce & Quantity Box */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider pb-2 border-b border-farm-border flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>1. Produce & Quantity Selection</span>
            </h3>

            <div className="flex items-center gap-4">
              <img
                src={getProductPrimaryImage(crop)}
                onError={handleProductImageError}
                alt={crop.title}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border border-farm-border"
              />
              <div className="space-y-1">
                <h4 className="font-extrabold text-base text-farm-dark">{crop.title}</h4>
                <p className="text-xs text-farm-muted">
                  Farmer: <strong className="text-farm-dark">{crop.farmerName}</strong> • {crop.location}
                </p>
                <div className="text-xs font-bold text-primary-900">
                  Direct Price: ₹{crop.price} / {crop.unit}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Procurement Quantity ({crop.unit}) *
                </label>
                <input
                  type="number"
                  min={crop.minOrderQuantity || 1}
                  max={effectiveAvailableQuantity}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-black text-primary-900 outline-none focus:ring-2 focus:ring-primary-700"
                  required
                />
                <span className="text-[10px] text-farm-muted mt-1 block">
                  Available stock: {effectiveAvailableQuantity.toLocaleString()} {crop.unit}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Minimum Order Threshold
                </label>
                <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700">
                  {crop.minOrderQuantity} {crop.unit}
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Destination */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider pb-2 border-b border-farm-border flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>2. Delivery Address & Contact</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Recipient / Receiving Officer Name *
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Contact Mobile Number *
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Full Warehouse / Unloading Dock Address *
                </label>
                <textarea
                  rows="3"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Delivery & Logistics Instructions
                </label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Call 1 hour prior to truck arrival at Gate 2..."
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider pb-2 border-b border-farm-border flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span>3. Simulated Payment Channel</span>
            </h3>

            <div className="space-y-3">
              {[
                {
                  id: 'Escrow Direct Pay (Simulated)',
                  title: 'Escrow Direct Trade Pay (Simulated)',
                  desc: 'Funds held in simulated escrow account until produce arrival & quality check.'
                },
                {
                  id: UPI_PAYMENT_METHOD_ID,
                  title: UPI_PAYMENT_METHOD_TITLE,
                  desc: 'Fast simulated settlement via PhonePe, Google Pay, or Paytm.'
                },
                {
                  id: 'Cash on Delivery / APMC Counter',
                  title: 'Cash on Delivery / APMC Yard Counter',
                  desc: 'Settle directly with driver/farmer upon unloading at destination.'
                }
              ].map((m) => (
                <label
                  key={m.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                    paymentMethod === m.id
                      ? 'border-primary-800 bg-primary-50/70 ring-2 ring-primary-700/20'
                      : 'border-farm-border bg-farm-bg hover:bg-gray-100/70'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 text-primary-800 focus:ring-primary-700"
                  />
                  <div>
                    <span className="font-bold text-xs text-farm-dark block">{m.title}</span>
                    <span className="text-[11px] text-farm-muted mt-0.5 block">{m.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sticky Order Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6 sticky top-24">
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <h3 className="font-extrabold text-base text-farm-dark pb-3 border-b border-farm-border">
              Order Cost Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-farm-muted">
                <span>Produce ({quantity} {crop.unit} @ ₹{crop.price}):</span>
                <span className="font-bold text-farm-dark">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-farm-muted">
                <span>Inter-District Logistics / Loading:</span>
                <span className="font-bold text-farm-dark">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between text-farm-muted">
                <span>Platform Brokerage Fee:</span>
                <span className="font-bold text-emerald-700">₹0 (Zero Middleman)</span>
              </div>

              <div className="pt-3 border-t border-farm-border flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-farm-dark">Total Order Value:</span>
                <div className="text-right">
                  <span className="text-2xl font-black text-primary-900 block">
                    ₹{totalAmount.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-farm-muted">Inclusive of simulated taxes</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>Simulated Prototype Transaction: No real bank deduction will occur.</span>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full py-4 bg-primary-800 hover:bg-primary-900 text-white font-extrabold text-sm rounded-2xl shadow-farm-md transition-all flex items-center justify-center gap-2"
            >
              {processing ? (
                <span>Confirming Order...</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-secondary" />
                  <span>Confirm & Place Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

      </form>

    </div>
  );
}
