import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { offerService } from '../../services/offerService';
import { PRODUCT_PLACEHOLDER_IMAGE, handleProductImageError } from '../../utils/productImage';
import {
  HandCoins,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle,
  MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BuyerOffers() {
  const { user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const buyerId = user?.id || 'buyer-1';

  const loadOffers = async () => {
    setLoading(true);
    try {
      const data = await offerService.getOffers({ buyerId });
      setOffers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, [buyerId]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
          My Price Offers & Negotiations
        </h1>
        <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
          Track responses from farmers for your bulk purchase proposals.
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
          <h3 className="font-bold text-base text-farm-dark">No offers submitted yet</h3>
          <p className="text-xs text-farm-muted">
            You can make bulk price offers directly from any produce details page on the marketplace.
          </p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl"
          >
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-farm-border">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-farm-dark">{offer.id}</span>
                  <span className="text-xs text-farm-muted">
                    Submitted on {new Date(offer.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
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

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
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
                      Farmer: <strong className="text-farm-dark">{offer.farmerName}</strong>
                    </p>
                    {offer.message && (
                      <p className="text-xs text-farm-muted italic">
                        Your Note: "{offer.message}"
                      </p>
                    )}
                    {offer.counterPrice && (
                      <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 mt-2">
                        <strong className="block font-bold">Farmer Counter-Proposal: ₹{offer.counterPrice}/{offer.unit}</strong>
                        {offer.counterMessage && <span className="italic block mt-0.5">"{offer.counterMessage}"</span>}
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 md:text-right space-y-2">
                  <div>
                    <span className="text-xs text-farm-muted">Offered Rate</span>
                    <div className="text-2xl font-black text-amber-900">
                      ₹{offer.offeredPrice}
                      <span className="text-xs font-semibold text-farm-muted ml-1">/ {offer.unit}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-800">
                      Quantity: {offer.quantity.toLocaleString()} {offer.unit} (₹{offer.totalOfferedAmount.toLocaleString()})
                    </span>
                  </div>

                  {(offer.status === 'accepted' || offer.status === 'countered') && (
                    <div className="pt-2">
                      <Link
                        to={`/checkout/${offer.cropId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                      >
                        <span>Proceed to Order</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
