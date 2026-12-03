import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/productService';
import { getProductPrimaryImage, handleProductImageError } from '../../utils/productImage';
import {
  Package,
  PlusCircle,
  Eye,
  EyeOff,
  Trash2,
  Edit,
  ExternalLink,
  Scale,
  Sparkles,
  MapPin,
  CheckCircle2,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function FarmerListings() {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit quick modal
  const [editingCrop, setEditingCrop] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQty, setEditQty] = useState('');

  const farmerId = user?.id || 'farmer-1';

  const loadListings = async () => {
    setLoading(true);
    try {
      const data = await productService.getProducts({ farmerId, includeHidden: true });
      setCrops(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, [farmerId]);

  const handleToggleStatus = async (crop) => {
    const newStatus = crop.status === 'active' ? 'hidden' : 'active';
    try {
      await productService.updateProduct(crop.id, { status: newStatus });
      toast.success(`Crop listing ${newStatus === 'active' ? 'activated' : 'hidden'}.`);
      loadListings();
    } catch (err) {
      toast.error('Failed to update listing status.');
    }
  };

  const handleDelete = async (cropId, title) => {
    if (window.confirm(`Are you sure you want to remove "${title}" from your listings?`)) {
      try {
        await productService.deleteProduct(cropId);
        toast.success('Listing deleted.');
        loadListings();
      } catch (err) {
        toast.error('Failed to delete listing.');
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editPrice || !editQty) return;
    try {
      await productService.updateProduct(editingCrop.id, {
        price: Number(editPrice),
        availableQuantity: Number(editQty)
      });
      toast.success('Updated crop pricing and available quantity!');
      setEditingCrop(null);
      loadListings();
    } catch (err) {
      toast.error('Failed to update listing.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
            My Produce Listings
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted mt-0.5">
            Manage your live market crops, adjust harvest quantities, or pause visibility.
          </p>
        </div>

        <Link
          to="/farmer/add-crop"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs sm:text-sm rounded-xl shadow-farm-sm transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-secondary" />
          <span>Add New Crop</span>
        </Link>
      </div>

      {/* Listings Table / Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-farm-border animate-pulse" />
          ))}
        </div>
      ) : crops.length === 0 ? (
        <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-800 flex items-center justify-center mx-auto">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-farm-dark">No crops listed yet</h3>
          <p className="text-xs text-farm-muted max-w-sm mx-auto">
            List your first harvest to enable direct orders from buyers and restaurants.
          </p>
          <Link
            to="/farmer/add-crop"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Crop Now</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {crops.map((crop) => (
            <div
              key={crop.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-farm-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                crop.status === 'hidden' ? 'border-gray-200 bg-gray-50/70 opacity-80' : 'border-farm-border'
              }`}
            >
              {/* Left Info */}
              <div className="flex items-start gap-4">
                <img
                  src={getProductPrimaryImage(crop)}
                  onError={handleProductImageError}
                  alt={crop.title}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0 border border-farm-border"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800 bg-primary-50 px-2 py-0.5 rounded">
                      {crop.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        crop.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      ● {crop.status === 'active' ? 'Active in Market' : 'Paused / Hidden'}
                    </span>
                    {crop.qualityGrade && (
                      <span className="text-[10px] font-bold text-farm-dark bg-gray-100 px-1.5 py-0.5 rounded">
                        {crop.qualityGrade}
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-base text-farm-dark">
                    <Link to={`/crops/${crop.id}`} className="hover:text-primary-800 transition-colors">
                      {crop.title}
                    </Link>
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-farm-muted">
                    <span>Variety: <strong className="text-farm-dark">{crop.variety}</strong></span>
                    <span>•</span>
                    <span>Available: <strong className="text-emerald-800">{crop.availableQuantity.toLocaleString()} {crop.unit}</strong></span>
                    <span>•</span>
                    <span>Harvest: {crop.harvestDate}</span>
                  </div>
                </div>
              </div>

              {/* Right Pricing & Actions */}
              <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-gray-100">
                <div className="text-left md:text-right">
                  <span className="text-[10px] uppercase font-bold text-farm-muted block">Direct Price</span>
                  <div className="text-xl font-black text-primary-900">
                    ₹{crop.price}
                    <span className="text-xs font-semibold text-farm-muted ml-1">/ {crop.unit}</span>
                  </div>
                  <span className="text-[11px] text-amber-800 font-medium">
                    Mandi Ref: ₹{crop.mandiRefPrice}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditingCrop(crop);
                      setEditPrice(String(crop.price));
                      setEditQty(String(crop.availableQuantity));
                    }}
                    className="p-2 rounded-xl border border-farm-border bg-farm-bg hover:bg-gray-100 text-farm-dark text-xs font-semibold"
                    title="Quick Edit Price & Qty"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleToggleStatus(crop)}
                    className="p-2 rounded-xl border border-farm-border bg-farm-bg hover:bg-gray-100 text-farm-dark text-xs font-semibold"
                    title={crop.status === 'active' ? 'Hide from Marketplace' : 'Activate in Marketplace'}
                  >
                    {crop.status === 'active' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>

                  <Link
                    to={`/crops/${crop.id}`}
                    className="p-2 rounded-xl border border-farm-border bg-farm-bg hover:bg-gray-100 text-farm-dark text-xs font-semibold"
                    title="View Public Crop Page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => handleDelete(crop.id, crop.title)}
                    className="p-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                    title="Delete Listing"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Edit Modal */}
      {editingCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-farm-lg border border-farm-border space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-farm-border">
              <h3 className="font-bold text-sm text-farm-dark">Quick Edit: {editingCrop.cropName}</h3>
              <button onClick={() => setEditingCrop(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Price per {editingCrop.unit} (₹)
                </label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold text-primary-900 outline-none focus:ring-2 focus:ring-primary-700"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  Available Quantity ({editingCrop.unit})
                </label>
                <input
                  type="number"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  className="w-full p-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold text-farm-dark outline-none focus:ring-2 focus:ring-primary-700"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCrop(null)}
                  className="flex-1 py-2 text-xs font-bold border border-farm-border rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold bg-primary-800 text-white rounded-xl hover:bg-primary-900"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
