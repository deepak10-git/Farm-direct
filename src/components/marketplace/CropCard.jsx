import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, CheckCircle, Scale, ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useTranslation } from 'react-i18next';
import { getProductPrimaryImage, handleProductImageError } from '../../utils/productImage';

export default function CropCard({ crop, viewMode = 'grid' }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const isFav = isFavorite(crop.id);

  // Mandi price differential calculation
  const diff = crop.price - crop.mandiRefPrice;
  const diffPercent = Math.round(Math.abs(diff / crop.mandiRefPrice) * 100);
  const isBelowMandi = diff < 0;
  const isAboveMandi = diff > 0;
  const isAtMandi = diff === 0;

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-2xl border border-farm-border p-4 shadow-farm-sm hover:shadow-farm-md transition-all flex flex-col md:flex-row items-center gap-5">
        {/* Thumbnail */}
        <div className="relative w-full md:w-56 h-48 md:h-36 shrink-0 rounded-xl overflow-hidden bg-gray-100">
          <img
            src={getProductPrimaryImage(crop)}
            onError={handleProductImageError}
            alt={crop.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(crop.id, crop.title);
            }}
            className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-colors ${
              isFav
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-gray-700 hover:text-red-500 hover:bg-white'
            }`}
            aria-label="Add to favorites"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
          {crop.qualityGrade && (
            <span className="absolute bottom-2.5 left-2.5 bg-farm-dark/80 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
              {crop.qualityGrade}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded">
              {crop.category}
            </span>
            {crop.isOrganic && (
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-secondary" /> Organic
              </span>
            )}
            <div className="flex items-center gap-1 text-xs text-farm-muted ml-auto">
              <MapPin className="w-3.5 h-3.5 text-primary-700" />
              <span>{crop.location}</span>
            </div>
          </div>

          <h3 className="text-lg font-bold text-farm-dark hover:text-primary-800 transition-colors">
            <Link to={`/crops/${crop.id}`}>{crop.title}</Link>
          </h3>

          <div className="flex items-center gap-2 text-xs text-farm-muted">
            <span className="font-semibold text-farm-dark">{crop.farmerName}</span>
            {crop.farmerVerified && (
              <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                <CheckCircle className="w-3.5 h-3.5" /> Verified
              </span>
            )}
            <span>•</span>
            <span>Harvest: {crop.harvestDate}</span>
          </div>

          {/* Mandi benchmark info */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <div className="flex items-center gap-1.5 text-farm-muted">
              <Scale className="w-3.5 h-3.5 text-amber-600" />
              <span>Mandi Ref: <strong className="text-farm-dark">₹{crop.mandiRefPrice}/{crop.unit}</strong></span>
            </div>

            {isBelowMandi && (
              <span className="badge-mandi-below text-[11px] font-bold px-2 py-0.5 rounded-full">
                ▼ {diffPercent}% below Mandi rate
              </span>
            )}
            {isAboveMandi && (
              <span className="badge-mandi-above text-[11px] font-bold px-2 py-0.5 rounded-full">
                ▲ {diffPercent}% above Mandi (Premium)
              </span>
            )}
            {isAtMandi && (
              <span className="badge-mandi-equal text-[11px] font-medium px-2 py-0.5 rounded-full">
                Exact APMC rate
              </span>
            )}
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="w-full md:w-auto md:text-right shrink-0 border-t md:border-t-0 pt-3 md:pt-0 flex md:flex-col justify-between items-end gap-3">
          <div>
            <div className="text-xs text-farm-muted font-medium">Farm Direct Price</div>
            <div className="text-2xl font-black text-primary-900">
              ₹{crop.price}
              <span className="text-xs font-semibold text-farm-muted ml-1">/ {crop.unit}</span>
            </div>
            <div className="text-xs text-emerald-700 font-semibold mt-0.5">
              {crop.availableQuantity.toLocaleString()} {crop.unit} available
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/crops/${crop.id}`}
              className="px-3.5 py-2 text-xs font-bold text-farm-dark bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              {t('cropCard.viewDetails', 'Details')}
            </Link>
            <Link
              to={`/checkout/${crop.id}`}
              className="px-4 py-2 text-xs font-bold text-white bg-primary-800 hover:bg-primary-900 rounded-xl shadow-sm transition-all"
            >
              {t('cropCard.buyNow', 'Buy Now')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Grid View (Default)
  return (
    <div className="bg-white rounded-2xl border border-farm-border overflow-hidden shadow-farm-sm hover:shadow-farm-md transition-all flex flex-col group">
      
      {/* Image Thumbnail */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        <img
          src={getProductPrimaryImage(crop)}
          onError={handleProductImageError}
          alt={crop.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Floating Favorite Heart */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(crop.id, crop.title);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors ${
            isFav
              ? 'bg-red-500 text-white'
              : 'bg-white/80 text-gray-700 hover:text-red-500 hover:bg-white'
          }`}
          aria-label="Add to favorites"
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        {/* Quality Grade Tag */}
        {crop.qualityGrade && (
          <span className="absolute top-3 left-3 bg-farm-dark/80 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
            {crop.qualityGrade}
          </span>
        )}

        {/* Organic Tag */}
        {crop.isOrganic && (
          <span className="absolute bottom-3 left-3 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
            <Sparkles className="w-2.5 h-2.5" /> Organic
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        {/* Top Info */}
        <div>
          <div className="flex items-center justify-between text-xs text-farm-muted mb-1.5">
            <span className="font-semibold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded">
              {crop.category}
            </span>
            <div className="flex items-center gap-1 truncate max-w-[140px]">
              <MapPin className="w-3.5 h-3.5 text-primary-700 shrink-0" />
              <span className="truncate">{crop.location}</span>
            </div>
          </div>

          <h3 className="text-base font-bold text-farm-dark line-clamp-1 hover:text-primary-800 transition-colors">
            <Link to={`/crops/${crop.id}`}>{crop.title}</Link>
          </h3>

          <div className="flex items-center gap-1.5 text-xs text-farm-muted mt-1">
            <span className="font-medium text-farm-dark">{crop.farmerName}</span>
            {crop.farmerVerified && (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" title="Verified Producer" />
            )}
          </div>
        </div>

        {/* Mandi Price Comparison Pill */}
        <div className="bg-farm-bg rounded-xl p-2.5 border border-farm-border/80">
          <div className="flex items-center justify-between text-xs">
            <span className="text-farm-muted flex items-center gap-1">
              <Scale className="w-3 h-3 text-amber-600" />
              Mandi Ref:
            </span>
            <span className="font-bold text-farm-dark">₹{crop.mandiRefPrice} / {crop.unit}</span>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-farm-muted">Comparison:</span>
            {isBelowMandi && (
              <span className="font-bold text-emerald-700">
                ▼ {diffPercent}% below mandi
              </span>
            )}
            {isAboveMandi && (
              <span className="font-bold text-amber-800">
                ▲ {diffPercent}% above mandi
              </span>
            )}
            {isAtMandi && (
              <span className="font-medium text-gray-600">
                At mandi price
              </span>
            )}
          </div>
        </div>

        {/* Price & Quantity */}
        <div className="flex items-baseline justify-between pt-1">
          <div>
            <span className="text-[11px] text-farm-muted block">Direct Price</span>
            <div className="text-xl font-extrabold text-primary-900 leading-tight">
              ₹{crop.price}
              <span className="text-xs font-semibold text-farm-muted ml-1">/ {crop.unit}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-farm-muted block">Available</span>
            <span className="text-xs font-bold text-emerald-800">
              {crop.availableQuantity.toLocaleString()} {crop.unit}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
          <Link
            to={`/crops/${crop.id}`}
            className="w-full text-center py-2 px-3 text-xs font-bold text-farm-dark bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            {t('cropCard.viewDetails', 'View Details')}
          </Link>
          <Link
            to={`/checkout/${crop.id}`}
            className="w-full text-center py-2 px-3 text-xs font-bold text-white bg-primary-800 hover:bg-primary-900 rounded-xl shadow-sm transition-all"
          >
            {t('cropCard.buyNow', 'Buy Now')}
          </Link>
        </div>

      </div>
    </div>
  );
}
