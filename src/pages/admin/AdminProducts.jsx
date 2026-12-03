import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import { getProductPrimaryImage, handleProductImageError } from '../../utils/productImage';
import {
  Package,
  Eye,
  EyeOff,
  Scale,
  MapPin,
  Search,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadCrops = async () => {
    setLoading(true);
    try {
      const data = await productService.getProducts({ includeHidden: true });
      setCrops(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCrops();
  }, []);

  const handleToggleVisibility = async (crop) => {
    try {
      const updated = await adminService.toggleCropVisibility(crop.id);
      toast.success(
        `Listing "${crop.title}" is now ${updated.status === 'active' ? 'Active in Market' : 'Hidden from public'}.`
      );
      loadCrops();
    } catch (err) {
      toast.error('Failed to update listing status.');
    }
  };

  const filteredCrops = crops.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.farmerName.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Produce Moderation & Listing Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitor crop listings for realistic price bands against mandi benchmarks and toggle visibility.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops or farmers..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold bg-slate-50/70">
                  <th className="py-3.5 px-6">Produce Harvest</th>
                  <th className="py-3.5 px-4">Farmer & Origin</th>
                  <th className="py-3.5 px-4">Direct Price</th>
                  <th className="py-3.5 px-4">Mandi Benchmark</th>
                  <th className="py-3.5 px-4">Available Qty</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCrops.map((crop) => (
                  <tr key={crop.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={getProductPrimaryImage(crop)}
                          onError={handleProductImageError}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block truncate max-w-[200px]">
                            {crop.title}
                          </span>
                          <span className="text-[11px] text-slate-500 uppercase font-semibold">
                            {crop.category} • {crop.qualityGrade}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-slate-800 block">{crop.farmerName}</span>
                      <span className="text-[11px] text-slate-500">{crop.location}</span>
                    </td>

                    <td className="py-4 px-4 font-black text-slate-900">
                      ₹{crop.price} / {crop.unit}
                    </td>

                    <td className="py-4 px-4 text-amber-800 font-bold">
                      ₹{crop.mandiRefPrice} / {crop.unit}
                    </td>

                    <td className="py-4 px-4 text-emerald-800 font-bold">
                      {crop.availableQuantity.toLocaleString()} {crop.unit}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          crop.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {crop.status}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleToggleVisibility(crop)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1 ${
                          crop.status === 'active'
                            ? 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                            : 'bg-emerald-800 text-white hover:bg-emerald-900'
                        }`}
                      >
                        {crop.status === 'active' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide Listing</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Make Public</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
