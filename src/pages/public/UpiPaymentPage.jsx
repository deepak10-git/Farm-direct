import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Info,
  MapPin,
  Package,
  Phone,
  QrCode,
  ShieldAlert,
  Smartphone,
  User
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../../services/orderService';
import { handleProductImageError } from '../../utils/productImage';
import {
  UPI_PAYEE_ID,
  UPI_PAYEE_NAME,
  UPI_PAYMENT_METHOD_TITLE,
  buildUpiPaymentUri,
  clearCheckoutDraft,
  getStoredUpiOrder,
  savePendingUpiOrder
} from '../../utils/upiPayment';

function copyTextWithFallback(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }

  return new Promise((resolve, reject) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (ok) resolve();
      else reject(new Error('Copy command failed'));
    } catch (err) {
      reject(err);
    }
  });
}

export default function UpiPaymentPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialOrder =
    (location.state?.order && (!orderId || location.state.order.id === orderId)
      ? location.state.order
      : null) || getStoredUpiOrder(orderId);

  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder && Boolean(orderId));
  const [copied, setCopied] = useState(false);
  const [demoContinued, setDemoContinued] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateOrder() {
      const stateOrder =
        location.state?.order && (!orderId || location.state.order.id === orderId)
          ? location.state.order
          : null;

      if (stateOrder) {
        savePendingUpiOrder(stateOrder);
        if (active) {
          setOrder(stateOrder);
          setLoading(false);
        }
        return;
      }

      const cached = getStoredUpiOrder(orderId);
      if (cached) {
        if (active) {
          setOrder(cached);
          setLoading(false);
        }
        return;
      }

      if (!orderId) {
        if (active) {
          setOrder(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const fetched = await orderService.getOrderById(orderId);
        if (fetched) {
          savePendingUpiOrder(fetched);
        }
        if (active) {
          setOrder(fetched || null);
        }
      } catch (err) {
        console.error('Failed to restore UPI order details:', err);
        if (active) {
          setOrder(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    hydrateOrder();
    return () => {
      active = false;
    };
  }, [orderId, location.state]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="w-10 h-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-xs font-semibold text-farm-muted">
          Loading UPI payment details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-3xl border border-farm-border p-8 shadow-farm-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <QrCode className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-farm-dark">
            Complete Your Payment
          </h1>
          <p className="text-sm text-farm-muted">
            No active checkout order was found for UPI payment. Please select a produce item and begin checkout again.
          </p>
          <div className="pt-2">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-3 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold rounded-2xl shadow-farm-sm transition-all"
            >
              <span>Browse Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const checkoutReturnPath =
    location.state?.checkoutPath ||
    (order.cropId ? `/checkout/${order.cropId}` : '/marketplace');

  const upiUri = buildUpiPaymentUri({
    upiId: UPI_PAYEE_ID,
    payeeName: UPI_PAYEE_NAME,
    amount: order.totalAmount,
    orderId: order.id
  });

  const handleCopyUpiId = async () => {
    try {
      await copyTextWithFallback(UPI_PAYEE_ID);
      setCopied(true);
      toast.success(`UPI ID copied: ${UPI_PAYEE_ID}`);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Unable to copy UPI ID automatically. Please copy it manually.');
    }
  };

  const handleReturnToCheckout = () => {
    navigate(checkoutReturnPath);
  };

  const handleContinueDemoFlow = () => {
    if (order.cropId) {
      clearCheckoutDraft(order.cropId);
    }
    setDemoContinued(true);
    toast('Demo flow recorded. Payment remains Pending (no gateway verification).', {
      icon: 'ℹ️'
    });
  };

  if (demoContinued) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <Clock className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
              Prototype Demo • Payment Pending Verification
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
              Order Recorded (Demo Flow)
            </h1>
            <p className="text-xs sm:text-sm text-farm-muted">
              Order ID: <strong className="text-farm-dark">{order.id}</strong>
              {order.trackingId && (
                <>
                  {' '}• Tracking ID: <strong className="text-primary-800">{order.trackingId}</strong>
                </>
              )}
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-left text-xs text-amber-950 flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Payment Not Verified or Marked as Paid</p>
              <p className="leading-relaxed">
                This college project prototype has no live UPI payment gateway integration.
                Scanning the QR code or continuing this flow does <strong>not</strong> verify payment,
                and your order remains marked as <strong>Payment Pending</strong>.
              </p>
            </div>
          </div>

          <div className="bg-farm-bg p-5 rounded-2xl border border-farm-border text-left space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-farm-border pb-2">
              <span className="font-bold text-farm-dark">{order.cropTitle}</span>
              <span className="font-black text-primary-900">
                ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Order ID:</span>
              <strong className="text-farm-dark">{order.id}</strong>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Payment Method:</span>
              <strong className="text-farm-dark">{UPI_PAYMENT_METHOD_TITLE}</strong>
            </div>
            <div className="flex justify-between text-farm-muted">
              <span>Payment Status:</span>
              <span className="font-bold text-amber-800">
                Pending Verification (Demo Prototype)
              </span>
            </div>
            <div className="flex justify-between text-farm-muted gap-4">
              <span className="shrink-0">Delivery Address:</span>
              <span className="text-farm-dark text-right">{order.deliveryAddress}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/buyer/orders"
              className="flex-1 py-3 px-4 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs rounded-2xl shadow-sm transition-all"
            >
              Track in Order History
            </Link>
            <Link
              to="/marketplace"
              className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-farm-dark font-bold text-xs rounded-2xl transition-all"
            >
              Continue Shopping
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setDemoContinued(false)}
            className="text-xs font-bold text-primary-800 hover:underline"
          >
            View UPI QR Code Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Back Action & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={handleReturnToCheckout}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-muted hover:text-primary-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Checkout</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-1">
            Complete Your Payment
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            Scan the dynamic UPI QR code using a UPI app or copy the prototype UPI ID below.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>Prototype Demo • Unverified Flow</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: UPI QR Code & Instructions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6">
            {/* Prototype / Real UPI Safety Warning */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold text-amber-950">
                  College Project Prototype — No Verified Payment Gateway
                </p>
                <p className="leading-relaxed text-amber-900">
                  <strong>Important:</strong> This QR code uses a real UPI URI and{' '}
                  <strong>can initiate a real payment</strong> if scanned in a UPI app.
                  There is no backend payment verification connected; scanning the QR code does{' '}
                  <strong>not</strong> act as proof of payment and will <strong>not</strong> mark your order as paid.
                </p>
              </div>
            </div>

            {/* Order ID & Amount Highlight Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-farm-bg border border-farm-border">
                <span className="text-[11px] font-bold uppercase tracking-wider text-farm-muted block">
                  Order ID
                </span>
                <span
                  data-testid="upi-order-id"
                  className="text-lg font-black text-farm-dark mt-0.5 block"
                >
                  {order.id}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-primary-50/70 border border-primary-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800 block">
                  Total Order Amount
                </span>
                <span
                  data-testid="upi-total-amount"
                  className="text-2xl font-black text-primary-900 mt-0.5 block"
                >
                  ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center py-4 px-4 rounded-3xl bg-farm-bg border border-farm-border space-y-4">
              <div
                data-testid="upi-qr-wrapper"
                data-upi-uri={upiUri}
                className="p-4 sm:p-5 bg-white rounded-3xl border-2 border-primary-200 shadow-farm-md"
              >
                <QRCodeSVG
                  value={upiUri}
                  size={220}
                  level="M"
                  marginSize={2}
                  bgColor="#FFFFFF"
                  fgColor="#14532D"
                  title={`UPI QR Code for Order ${order.id} (${UPI_PAYEE_ID})`}
                />
              </div>

              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-900 bg-primary-100/80 px-3 py-1 rounded-full">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Scan with any UPI App</span>
                </span>
                <p className="text-[11px] text-farm-muted max-w-sm">
                  QR code encodes payee <strong>{UPI_PAYEE_ID}</strong> and amount{' '}
                  <strong>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong>.
                </p>
              </div>
            </div>

            {/* Fixed UPI ID + Copy Button */}
            <div className="p-4 rounded-2xl bg-white border border-farm-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-farm-muted block">
                  Payee UPI ID
                </span>
                <span
                  data-testid="upi-payee-id"
                  className="text-base font-mono font-extrabold text-farm-dark tracking-tight"
                >
                  {UPI_PAYEE_ID}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyUpiId}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  copied
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-primary-800 hover:bg-primary-900 text-white shadow-sm'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied UPI ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy UPI ID</span>
                  </>
                )}
              </button>
            </div>

            {/* Scan Instructions */}
            <div className="p-5 rounded-2xl bg-farm-bg border border-farm-border space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-primary-900 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                <span>How to Scan & Complete the Demo Flow</span>
              </h2>
              <ol className="space-y-2 text-xs text-farm-dark list-decimal list-inside leading-relaxed">
                <li>
                  Open a UPI app on your phone such as <strong>Google Pay</strong>,{' '}
                  <strong>PhonePe</strong>, <strong>Paytm</strong>, or <strong>BHIM</strong>.
                </li>
                <li>
                  Select <strong>Scan any QR</strong> and point your camera at the QR code shown above
                  (or copy UPI ID <strong>{UPI_PAYEE_ID}</strong>).
                </li>
                <li>
                  Verify that the receiver is <strong>{UPI_PAYEE_ID}</strong> and the payable amount is{' '}
                  <strong>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong>.
                </li>
                <li>
                  Remember this is a prototype demo without payment verification — click{' '}
                  <strong>Continue (Demo Flow)</strong> below once you have reviewed the QR flow, or{' '}
                  <strong>Return to Checkout</strong> to modify your order.
                </li>
              </ol>
            </div>

            {/* Security Assurance */}
            <div className="p-3.5 rounded-2xl bg-primary-50/50 border border-primary-100 text-[11px] text-farm-muted flex items-start gap-2">
              <Info className="w-4 h-4 text-primary-800 shrink-0 mt-0.5" />
              <span>
                FarmDirect never requests or stores your UPI PIN, OTPs, or banking credentials.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleReturnToCheckout}
                className="flex-1 py-3.5 px-5 bg-gray-100 hover:bg-gray-200 text-farm-dark font-bold text-xs sm:text-sm rounded-2xl transition-all flex items-center justify-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Return to Checkout</span>
              </button>

              <button
                type="button"
                onClick={handleContinueDemoFlow}
                className="flex-1 py-3.5 px-5 bg-primary-800 hover:bg-primary-900 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-farm-md transition-all flex items-center justify-center gap-2"
              >
                <span>Continue (Demo Flow)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Preserved Order & Delivery Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-farm-border">
              <h2 className="font-extrabold text-base text-farm-dark">
                Preserved Order Details
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
                Payment Pending (Demo)
              </span>
            </div>

            {/* Produce item */}
            <div className="flex items-center gap-3.5">
              {order.cropImage ? (
                <img
                  src={order.cropImage}
                  onError={handleProductImageError}
                  alt={order.cropTitle}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-farm-border"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0 text-primary-800">
                  <Package className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0 space-y-0.5">
                <h3 className="font-bold text-sm text-farm-dark truncate">
                  {order.cropTitle}
                </h3>
                <p className="text-xs text-farm-muted">
                  Farmer: <strong className="text-farm-dark">{order.farmerName}</strong>
                  {order.farmerLocation ? ` • ${order.farmerLocation}` : ''}
                </p>
                <p className="text-xs font-bold text-primary-900">
                  {order.quantity} {order.unit} @ ₹{order.pricePerUnit}/{order.unit}
                </p>
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="bg-farm-bg p-4 rounded-2xl border border-farm-border space-y-2 text-xs">
              <div className="flex justify-between text-farm-muted">
                <span>Order ID:</span>
                <strong className="text-farm-dark">{order.id}</strong>
              </div>
              {order.trackingId && (
                <div className="flex justify-between text-farm-muted">
                  <span>Tracking ID:</span>
                  <strong className="text-primary-800">{order.trackingId}</strong>
                </div>
              )}
              <div className="flex justify-between text-farm-muted">
                <span>Produce Subtotal:</span>
                <span className="font-bold text-farm-dark">
                  ₹{Number(order.subtotal ?? order.totalAmount ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-farm-muted">
                <span>Delivery & Loading Fee:</span>
                <span className="font-bold text-farm-dark">
                  ₹{Number(order.deliveryFee ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-farm-muted">
                <span>Payment Option:</span>
                <span className="font-bold text-primary-900">{UPI_PAYMENT_METHOD_TITLE}</span>
              </div>
              <div className="pt-2 border-t border-farm-border flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-farm-dark">Total Payable:</span>
                <span className="text-xl font-black text-primary-900">
                  ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="space-y-2.5 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary-900 pb-1 border-b border-farm-border">
                Delivery Details
              </h3>

              <div className="flex items-start gap-2 text-farm-dark">
                <User className="w-4 h-4 text-primary-800 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">{order.buyerName}</span>
                  {order.buyerCompany && (
                    <span className="text-[11px] text-farm-muted">{order.buyerCompany}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-farm-dark">
                <Phone className="w-4 h-4 text-primary-800 shrink-0" />
                <span>{order.buyerPhone}</span>
              </div>

              <div className="flex items-start gap-2 text-farm-dark">
                <MapPin className="w-4 h-4 text-primary-800 shrink-0 mt-0.5" />
                <span className="leading-relaxed" data-testid="upi-delivery-address">
                  {order.deliveryAddress}
                </span>
              </div>

              {order.notes && (
                <div className="p-3 rounded-xl bg-farm-bg border border-farm-border text-[11px] text-farm-muted">
                  <strong className="text-farm-dark">Logistics Note:</strong> {order.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
