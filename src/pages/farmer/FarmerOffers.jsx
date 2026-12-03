import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { offerService } from '../../services/offerService';
import { PRODUCT_PLACEHOLDER_IMAGE, handleProductImageError } from '../../utils/productImage';
import {
  HandCoins,
  Check,
  X,
  MessageSquare,
  ArrowRight,
  Send,
  Scale,
  Calendar,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FarmerOffers() {
  const { user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Counter offer modal
  const [activeOffer, setActiveOffer] = useState(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterMessage, setCounterMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const farmerId = user?.id || 'farmer-1';

  const loadOffers = async () => {
    setLoading(true);
    try {
      const data = await offerService.getOffers({ farmerId });
      setOffers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, [farmerId]);

  const handleAccept = async (offerId) => {
    try {
      await offerService.respondToOffer(offerId, { status: 'accepted' });
      toast.success('Offer accepted! The buyer will be notified to confirm payment.');
      loadOffers();
    } catch (err) {
      toast.error('Failed to accept offer.');
    }
  };

  const handleReject = async (offerId) => {
    if (window.confirm('Are you sure you want to decline this price offer?')) {
      try {
        await offerService.respondToOffer(offerId, { status: 'rejected' });
        toast.info('Offer rejected.');
        loadOffers();
      } catch (err) {
        toast.error('Failed to reject offer.');
      }
    }
  };

  const handleCounterSubmit = async (e) => {
    e.preventDefault();
    if (!counterPrice || Number(counterPrice) <= 0) {
      toast.error('Please enter a valid counter price.');
      return;
    }

    setSubmitting(true);
    try {
      await offerService.respondToOffer(activeOffer.id, {
        status: 'countered',
        counterPrice: Number(counterPrice),
        counterMessage: counterMessage || 'We can offer this rate for standard grade bulk loading.'
      });
      toast.success(`Counter-offer of ₹${counterPrice}/${activeOffer.unit} sent to ${activeOffer.buyerName}!`);
      setActiveOffer(null);
      setCounterPrice('');
      setCounterMessage('');
      loadOffers();
    } catch (err) {
      toast.error('Failed to send counter offer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          Price Offers & Negotiation Desk
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Review incoming bulk purchase offers from wholesale buyers and submit counter-proposals.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 bg-white rounded-3xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-3">
          <HandCoins className="w-10 h-10 text-farm-muted mx-auto" />
          <h3 className="font-bold text-base text-farm-dark">No price offers received yet</h3>
          <p className="text-xs text-farm-muted">When buyers request custom rates for bulk orders, they will show up here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-farm-border">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-farm-dark">{offer.id}</span>
                  <span className="text-xs text-farm-muted">
                    Received on {new Date(offer.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider text-[10px] ${
                    offer.status === 'pending'
                      ? 'bg-amber-100 text-amber-900'
                      : offer.status === 'accepted'
                      ? 'bg-emerald-100 text-emerald-900'
                      : offer.status === 'countered'
                      ? 'bg-blue-100 text-blue-900'
                      : 'bg-red-100 text-red-900'
                  }`}
                >
                  Status: {offer.status}
                </span>
              </div>

              {/* Offer Details */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Produce & Buyer (7 cols) */}
                <div className="md:col-span-7 flex items-start gap-4">
                  <img
                    src={offer.cropImage || PRODUCT_PLACEHOLDER_IMAGE}
                    onError={handleProductImageError}
                    alt={offer.cropTitle}
                    className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-farm-border"
                  />
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-farm-dark">{offer.cropTitle}</h3>
                    <p className="text-xs text-farm-muted">
                      Buyer: <strong className="text-farm-dark">{offer.buyerName}</strong> ({offer.buyerCompany})
                    </p>
                    {offer.message && (
                      <p className="text-xs bg-farm-bg p-2.5 rounded-xl border border-farm-border text-farm-dark italic">
                        "{offer.message}"
                      </p>
                    )}
                    {offer.counterPrice && (
                      <p className="text-xs text-blue-800 font-semibold pt-1">
                        Your Counter-Offer: ₹{offer.counterPrice}/{offer.unit}
                        {offer.counterMessage && ` ("${offer.counterMessage}")`}
                      </p>
                    )}
                  </div>
                </div>

                {/* Price Numbers & Actions (5 cols) */}
                <div className="md:col-span-5 md:text-right space-y-3">
                  <div>
                    <div className="text-xs text-farm-muted">
                      Listed: <span className="line-through text-gray-400">₹{offer.originalPrice}</span> → Offered:
                    </div>
                    <div className="text-2xl font-black text-amber-900">
                      ₹{offer.offeredPrice}
                      <span className="text-xs font-semibold text-farm-muted ml-1">/ {offer.unit}</span>
                    </div>
                    <div className="text-xs font-bold text-emerald-800">
                      Quantity: {offer.quantity.toLocaleString()} {offer.unit} (Total: ₹{offer.totalOfferedAmount.toLocaleString()})
                    </div>
                  </div>

                  {/* Actions (if pending or countered) */}
                  {offer.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => handleReject(offer.id)}
                        className="px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => {
                          setActiveOffer(offer);
                          setCounterPrice(String(Math.round((offer.originalPrice + offer.offeredPrice) / 2)));
                        }}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-xl transition-colors"
                      >
                        Counter-Offer
                      </button>
                      <button
                        onClick={() => handleAccept(offer.id)}
                        className="px-4 py-1.5 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold rounded-xl transition-colors"
                      >
                        Accept Offer
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* COUNTER-OFFER MODAL */}
      {activeOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-farm-lg border border-farm-border space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-farm-border">
              <h3 className="font-bold text-sm text-farm-dark">Counter-Offer to {activeOffer.buyerName}</h3>
              <button onClick={() => setActiveOffer(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCounterSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Your Proposed Counter Price per {activeOffer.unit} (₹)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold text-primary-900 outline-none focus:ring-2 focus:ring-primary-700"
                  required
                />
                <span className="text-[10px] text-farm-muted">
                  Buyer offered ₹{activeOffer.offeredPrice} • Original ₹{activeOffer.originalPrice}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Note to Buyer (Optional)
                </label>
                <textarea
                  rows="3"
                  value={counterMessage}
                  onChange={(e) => setCounterMessage(e.target.value)}
                  placeholder="e.g. We can do ₹22.5/kg because we use customized plastic crates for transport..."
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark outline-none focus:ring-2 focus:ring-primary-700"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveOffer(null)}
                  className="flex-1 py-2 text-xs font-bold border border-farm-border rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 text-xs font-bold bg-primary-800 text-white rounded-xl hover:bg-primary-900"
                >
                  {submitting ? 'Sending...' : 'Send Counter-Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
