import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  MapPin,
  CheckCircle,
  Scale,
  Calendar,
  Sparkles,
  Phone,
  MessageSquare,
  ShieldCheck,
  ChevronLeft,
  ArrowRight,
  TrendingUp,
  Star,
  Clock,
  Package,
  Layers,
  Share2,
  X,
  Send
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { productService } from '../../services/productService';
import { offerService } from '../../services/offerService';
import { reviewService } from '../../services/reviewService';
import { useAuth } from '../../contexts/AuthContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import FarmLocationMap from '../../components/common/FarmLocationMap';
import toast from 'react-hot-toast';
import {
  getProductImages,
  getProductPrimaryImage,
  handleProductImageError
} from '../../utils/productImage';

export default function CropDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [crop, setCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Modals
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // Offer form state
  const [offerQty, setOfferQty] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setActiveImageIndex(0);
    async function loadData() {
      setLoading(true);
      try {
        const item = await productService.getProductById(id);
        setCrop(item);
        if (item) {
          setOfferQty(String(item.minOrderQuantity || 100));
          setOfferPrice(String(Math.round(item.price * 0.92))); // suggest fair initial negotiation
          const revs = await reviewService.getReviews(item.id, item.farmerId);
          setReviews(revs);
        }
      } catch (err) {
        console.error('Failed to load crop details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-farm-muted">Loading crop details and mandi benchmarks...</p>
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <h2 className="text-xl font-bold text-farm-dark">Crop listing not found</h2>
        <p className="text-sm text-farm-muted mt-2">The requested harvest might have been fulfilled or removed.</p>
        <Link
          to="/marketplace"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-primary-800 text-white font-bold rounded-xl text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isFav = isFavorite(crop.id);

  // Mandi comparison numbers
  const diff = crop.price - crop.mandiRefPrice;
  const diffPercent = Math.round(Math.abs(diff / crop.mandiRefPrice) * 100);
  const isBelowMandi = diff < 0;

  // Recharts benchmark comparison data
  const mandiMin = Math.round(crop.mandiRefPrice * 0.85);
  const mandiMax = Math.round(crop.mandiRefPrice * 1.18);

  const priceComparisonData = [
    { name: 'Mandi Min', price: mandiMin, fill: '#94a3b8' },
    { name: 'Mandi Modal', price: crop.mandiRefPrice, fill: '#eab308' },
    { name: 'FarmDirect Price', price: crop.price, fill: '#166534' },
    { name: 'Mandi Max', price: mandiMax, fill: '#f87171' }
  ];

  // Submit Offer Handler
  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    if (!offerQty || Number(offerQty) <= 0) {
      toast.error('Please enter a valid requested quantity.');
      return;
    }
    if (Number(offerQty) < (crop.minOrderQuantity || 1)) {
      toast.error(`Minimum order quantity for this produce is ${crop.minOrderQuantity} ${crop.unit}.`);
      return;
    }
    if (!offerPrice || Number(offerPrice) <= 0) {
      toast.error('Please enter a valid offer price per unit.');
      return;
    }

    setSubmittingOffer(true);
    try {
      await offerService.submitOffer({
        cropId: crop.id,
        cropTitle: crop.title,
        cropImage: getProductPrimaryImage(crop),
        farmerId: crop.farmerId,
        farmerName: crop.farmerName,
        buyerId: user?.id || 'buyer-1',
        buyerName: user?.name || 'Priya Sharma (Demo)',
        buyerCompany: user?.companyName || 'Priya Fresh Foods Ltd',
        originalPrice: crop.price,
        offeredPrice: Number(offerPrice),
        quantity: Number(offerQty),
        unit: crop.unit,
        totalOfferedAmount: Number(offerQty) * Number(offerPrice),
        message: offerMessage || 'Looking forward to directly procuring this harvest.'
      });

      toast.success('Price offer submitted successfully to farmer!');
      setOfferModalOpen(false);
      setOfferMessage('');
    } catch (err) {
      toast.error('Failed to submit offer.');
    } finally {
      setSubmittingOffer(false);
    }
  };

  // Submit Review Handler
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReviewComment.trim()) {
      toast.error('Please write a review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      const added = await reviewService.addReview({
        cropId: crop.id,
        farmerId: crop.farmerId,
        buyerName: user?.name || 'Verified Agro Buyer',
        buyerRole: user?.companyName || 'Wholesale Buyer',
        rating: Number(newReviewRating),
        comment: newReviewComment.trim()
      });

      setReviews([added, ...reviews]);
      setNewReviewComment('');
      toast.success('Thank you for reviewing this farmer produce!');
    } catch (err) {
      toast.error('Failed to post review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Top Breadcrumb & Back */}
      <div className="flex items-center justify-between">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-muted hover:text-primary-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success('Listing link copied to clipboard!');
            }}
            className="p-2 rounded-xl bg-white border border-farm-border text-farm-muted hover:text-farm-dark shadow-farm-sm"
            title="Share Crop Listing"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleFavorite(crop.id, crop.title)}
            className={`p-2 rounded-xl border border-farm-border shadow-farm-sm transition-colors ${
              isFav ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-farm-muted hover:text-red-500'
            }`}
            title="Add to Saved Favorites"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Details Grid: Left Photos + Right Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Image Gallery (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative h-80 sm:h-96 w-full rounded-3xl overflow-hidden bg-gray-100 border border-farm-border shadow-farm-md">
            <img
              src={getProductImages(crop)[activeImageIndex] || getProductPrimaryImage(crop)}
              onError={handleProductImageError}
              alt={crop.title}
              className="w-full h-full object-cover"
            />
            {crop.qualityGrade && (
              <span className="absolute top-4 left-4 bg-farm-dark/85 backdrop-blur-md text-white text-xs font-extrabold px-3 py-1 rounded-lg">
                {crop.qualityGrade}
              </span>
            )}
            {crop.isOrganic && (
              <span className="absolute bottom-4 left-4 bg-emerald-700 text-white text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-secondary" /> 100% Organic Certified
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {getProductImages(crop).length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {getProductImages(crop).map((img, idx) => (
                <button
                  key={`${crop.id}-img-${idx}`}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    activeImageIndex === idx ? 'border-primary-800 scale-95 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} onError={handleProductImageError} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Farm Location Map */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-farm-dark uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary-800" />
              <span>Farm Geolocation & APMC Vicinity</span>
            </h4>
            <FarmLocationMap
              coordinates={crop.coordinates}
              title={crop.farmName || crop.farmerName}
              locationName={crop.location}
            />
          </div>
        </div>

        {/* Right Column: Key Details & Purchasing Actions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Header Title & Badges */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary-800 bg-primary-100/70 px-2.5 py-0.5 rounded-md">
                {crop.category}
              </span>
              <span className="text-xs font-bold text-farm-muted bg-gray-100 px-2.5 py-0.5 rounded-md">
                Variety: {crop.variety}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-farm-dark tracking-tight">
              {crop.title}
            </h1>

            <div className="flex items-center gap-2 text-xs text-farm-muted">
              <MapPin className="w-3.5 h-3.5 text-primary-800" />
              <span className="font-medium text-farm-dark">{crop.location}</span>
              <span>•</span>
              <span>Harvested: {crop.harvestDate}</span>
              <span>•</span>
              <span className="text-emerald-700 font-semibold">{crop.shelfLifeDays} Days Shelf Life</span>
            </div>
          </div>

          {/* Pricing & Mandi Benchmark Comparison Card */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-farm-border">
              <div>
                <span className="text-xs text-farm-muted font-medium">Farmer Listing Price</span>
                <div className="text-3xl sm:text-4xl font-black text-primary-900">
                  ₹{crop.price}
                  <span className="text-sm font-semibold text-farm-muted ml-1.5">/ {crop.unit}</span>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="text-xs text-farm-muted font-medium">Available Quantity</span>
                <div className="text-xl font-bold text-emerald-800">
                  {crop.availableQuantity.toLocaleString()} {crop.unit}
                </div>
                <span className="text-[11px] text-farm-muted block">
                  Min. order: {crop.minOrderQuantity} {crop.unit}
                </span>
              </div>
            </div>

            {/* Mandi Benchmark Box */}
            <div className="bg-farm-bg rounded-2xl p-4 border border-farm-border">
              <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                <span className="font-bold text-farm-dark flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-600" />
                  Mandi Benchmark Rate ({crop.mandiMarketName})
                </span>
                <span className="font-extrabold text-farm-dark">₹{crop.mandiRefPrice} / {crop.unit}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-farm-muted mt-2">
                <span>Price Differential:</span>
                {isBelowMandi ? (
                  <span className="font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">
                    ▼ {diffPercent}% cheaper than local Mandi rate
                  </span>
                ) : (
                  <span className="font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                    ▲ {diffPercent}% above Mandi (Grade A+ selection)
                  </span>
                )}
              </div>
            </div>

            {/* Mandi Price Comparison Visual Bar Chart */}
            <div className="pt-2">
              <span className="text-[11px] font-bold text-farm-muted uppercase tracking-wider block mb-2">
                Price Benchmark vs APMC Mandi Spread (₹/{crop.unit})
              </span>
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priceComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val) => [`₹${val} / ${crop.unit}`, 'Price']}
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Bar dataKey="price" radius={[6, 6, 0, 0]}>
                      {priceComparisonData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                to={`/checkout/${crop.id}`}
                className="py-3.5 px-4 bg-primary-800 hover:bg-primary-900 text-white font-bold text-sm rounded-xl text-center shadow-farm-sm hover:shadow-farm-md transition-all flex items-center justify-center gap-2"
              >
                <span>Buy Now at Listed Price</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={() => setOfferModalOpen(true)}
                className="py-3.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm rounded-xl shadow-farm-sm transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Make an Offer / Negotiate</span>
              </button>
            </div>
          </div>

          {/* Farmer Profile Card */}
          <div className="bg-white rounded-3xl border border-farm-border p-5 shadow-farm-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={crop.farmer?.avatar || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=150&q=80'}
                alt={crop.farmerName}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-primary-200"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-base text-farm-dark">{crop.farmerName}</h3>
                  {crop.farmerVerified && (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" title="Verified Producer" />
                  )}
                </div>
                <p className="text-xs text-farm-muted">{crop.farmName}</p>
                <div className="flex items-center gap-2 text-xs text-amber-600 mt-1">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-bold">{crop.farmer?.rating || 4.8}</span>
                  <span className="text-farm-muted">({crop.farmer?.reviewsCount || 20} reviews)</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setContactModalOpen(true)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-farm-dark text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-primary-800" />
              <span>Contact Farmer</span>
            </button>
          </div>

          {/* Produce Description */}
          <div className="bg-white rounded-3xl border border-farm-border p-6 shadow-farm-sm space-y-3">
            <h3 className="text-sm font-bold text-farm-dark uppercase tracking-wider">
              Harvest Description & Farm Practices
            </h3>
            <p className="text-sm text-farm-muted leading-relaxed">
              {crop.description}
            </p>
          </div>

        </div>

      </div>

      {/* REVIEWS & RATINGS SECTION */}
      <section className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-farm-border">
          <div>
            <h3 className="text-xl font-extrabold text-farm-dark">
              Buyer Reviews & Quality Feedback
            </h3>
            <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
              Verified experiences from supermarkets, processors, and retailers who procured from this farm.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex text-amber-500">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="font-extrabold text-sm text-farm-dark">4.9 / 5.0</span>
          </div>
        </div>

        {/* Existing Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-xs text-farm-muted italic">No reviews yet for this harvest. Be the first to review!</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-farm-bg border border-farm-border space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-farm-dark">{rev.buyerName}</span>
                    <span className="text-[11px] text-farm-muted">({rev.buyerRole})</span>
                  </div>
                  <span className="text-[10px] text-gray-400">{rev.date}</span>
                </div>
                <div className="flex text-amber-500">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-farm-muted">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        {/* Add Review Form */}
        <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-farm-border space-y-3">
          <h4 className="text-xs font-bold text-farm-dark uppercase tracking-wider">Leave a Review</h4>
          <div className="flex items-center gap-3">
            <label className="text-xs text-farm-muted font-medium">Rating:</label>
            <select
              value={newReviewRating}
              onChange={(e) => setNewReviewRating(e.target.value)}
              className="p-1.5 bg-farm-bg border border-farm-border rounded-lg text-xs font-bold"
            >
              <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
              <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
              <option value="3">⭐⭐⭐ 3 - Good</option>
              <option value="2">⭐⭐ 2 - Average</option>
              <option value="1">⭐ 1 - Poor</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newReviewComment}
              onChange={(e) => setNewReviewComment(e.target.value)}
              placeholder="Share details on quality, firmness, packaging, or delivery..."
              className="flex-1 px-4 py-2 text-xs bg-farm-bg border border-farm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-700"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl hover:bg-primary-900 transition-colors"
            >
              {submittingReview ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </section>

      {/* MAKE AN OFFER MODAL */}
      {offerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-farm-lg border border-farm-border relative space-y-6 animate-fadeIn">
            <button
              onClick={() => setOfferModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold uppercase text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded">
                Simulated Price Negotiation
              </span>
              <h3 className="text-xl font-extrabold text-farm-dark mt-2">
                Make an Offer for {crop.title}
              </h3>
              <p className="text-xs text-farm-muted mt-1">
                Listed price is ₹{crop.price}/{crop.unit}. The farmer will review your offer in their dashboard.
              </p>
            </div>

            <form onSubmit={handleOfferSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-farm-dark block mb-1">
                    Requested Quantity ({crop.unit})
                  </label>
                  <input
                    type="number"
                    value={offerQty}
                    onChange={(e) => setOfferQty(e.target.value)}
                    min={crop.minOrderQuantity || 1}
                    max={crop.availableQuantity}
                    className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary-700 outline-none"
                    required
                  />
                  <span className="text-[10px] text-farm-muted">Min: {crop.minOrderQuantity} {crop.unit}</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-farm-dark block mb-1">
                    Offered Price per {crop.unit} (₹)
                  </label>
                  <input
                    type="number"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    step="0.5"
                    className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary-700 outline-none"
                    required
                  />
                  <span className="text-[10px] text-farm-muted">Mandi Ref: ₹{crop.mandiRefPrice}</span>
                </div>
              </div>

              {/* Total Calculation */}
              <div className="p-3 bg-primary-50/70 border border-primary-100 rounded-xl flex items-center justify-between text-xs">
                <span className="font-semibold text-primary-900">Total Proposed Order Value:</span>
                <span className="text-base font-extrabold text-primary-900">
                  ₹{((Number(offerQty) || 0) * (Number(offerPrice) || 0)).toLocaleString()}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Message / Custom Terms (Optional)
                </label>
                <textarea
                  rows="3"
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  placeholder="e.g. Can take 2,000 kg every week if quality matches sample crates..."
                  className="w-full p-3 bg-farm-bg border border-farm-border rounded-xl text-xs focus:ring-2 focus:ring-primary-700 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(false)}
                  className="flex-1 py-2.5 border border-farm-border rounded-xl text-xs font-bold text-farm-dark hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOffer}
                  className="flex-1 py-2.5 bg-primary-800 text-white rounded-xl text-xs font-bold hover:bg-primary-900 transition-colors shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingOffer ? 'Submitting...' : 'Send Counter-Offer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTACT FARMER MODAL */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-farm-lg border border-farm-border relative space-y-5 animate-fadeIn">
            <button
              onClick={() => setContactModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <img
                src={crop.farmer?.avatar || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=150&q=80'}
                alt={crop.farmerName}
                className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-primary-600"
              />
              <h3 className="text-lg font-bold text-farm-dark">{crop.farmerName}</h3>
              <p className="text-xs text-farm-muted">{crop.farmName} • {crop.location}</p>
            </div>

            <div className="bg-farm-bg p-4 rounded-2xl border border-farm-border space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-farm-muted">Direct Mobile:</span>
                <span className="font-extrabold text-primary-900">+91 {crop.farmerPhone || '9876543210'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-farm-muted">Language Support:</span>
                <span className="font-semibold text-farm-dark">Kannada, Hindi, English</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-farm-muted">Harvest Visiting Hours:</span>
                <span className="font-semibold text-farm-dark">7:00 AM – 6:00 PM</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={`tel:${crop.farmerPhone || '9876543210'}`}
                className="w-full py-2.5 bg-primary-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:bg-primary-900 transition-colors shadow-sm"
              >
                <Phone className="w-4 h-4" />
                <span>Call Farmer Directly (Demo)</span>
              </a>
              <button
                onClick={() => {
                  toast.success(`WhatsApp message draft prepared for ${crop.farmerName}!`);
                  setContactModalOpen(false);
                }}
                className="w-full py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat via WhatsApp (Demo)</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
