import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../contexts/FavoritesContext';
import { productService } from '../../services/productService';
import CropCard from '../../components/marketplace/CropCard';
import { Heart, Store, ArrowRight } from 'lucide-react';

export default function BuyerFavorites() {
  const { favorites } = useFavorites();
  const [favoriteCrops, setFavoriteCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavCrops() {
      setLoading(true);
      try {
        const all = await productService.getProducts();
        const filtered = all.filter((c) => favorites.includes(c.id));
        setFavoriteCrops(filtered);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadFavCrops();
  }, [favorites]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
            Saved Produce ({favorites.length})
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            Quickly monitor price benchmarks and reorder your preferred farm harvests.
          </p>
        </div>

        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl hover:bg-primary-900 shadow-sm"
        >
          <Store className="w-4 h-4 text-secondary" />
          <span>Browse Marketplace</span>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 bg-white rounded-2xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : favoriteCrops.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-farm-dark">No saved produce yet</h3>
          <p className="text-xs text-farm-muted max-w-sm mx-auto">
            Tap the heart icon on any crop card while browsing to save it to your wishlist.
          </p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-800 text-white font-bold rounded-xl text-xs hover:bg-primary-900"
          >
            <span>Explore Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteCrops.map((crop) => (
            <CropCard key={crop.id} crop={crop} />
          ))}
        </div>
      )}

    </div>
  );
}
