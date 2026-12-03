import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/productService';
import {
  PackagePlus,
  Image as ImageIcon,
  ArrowRight,
  Upload,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  Sparkles,
  Scale
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AddCropPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [cropName, setCropName] = useState('Tomato');
  const [variety, setVariety] = useState('');
  const [category, setCategory] = useState('vegetables');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [availableQuantity, setAvailableQuantity] = useState('');
  const [minOrderQuantity, setMinOrderQuantity] = useState('50');
  const [qualityGrade, setQualityGrade] = useState('Grade A+');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [shelfLifeDays, setShelfLifeDays] = useState('10');
  const [location, setLocation] = useState(user?.location || 'Mandya, Karnataka');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Mandya');
  const [mandiRefPrice, setMandiRefPrice] = useState('28');
  const [mandiMarketName, setMandiMarketName] = useState('Mandya APMC Market');
  const [isOrganic, setIsOrganic] = useState(true);
  const [description, setDescription] = useState('');
  
  // Image handling
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80'
  );
  const [imagePreview, setImagePreview] = useState(imageUrl);
  const [submitting, setSubmitting] = useState(false);

  // Quick preset crop imagery selector
  const sampleImages = [
    { label: 'Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80' },
    { label: 'Red Onions', url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80' },
    { label: 'Capsicum', url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&q=80' },
    { label: 'Potatoes', url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80' },
    { label: 'Grains/Rice', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80' },
    { label: 'Turmeric', url: 'https://images.pexels.com/photos/36075348/pexels-photo-36075348/free-photo-of-fresh-turmeric-root-pile-at-local-market.jpeg?auto=compress&cs=tinysrgb&w=800' }
  ];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setImagePreview(localUrl);
      setImageUrl(localUrl);
      toast.success('Local photo attached to preview!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a listing title.');
      return;
    }
    if (!variety.trim()) {
      toast.error('Please enter the crop variety.');
      return;
    }
    if (!price || Number(price) <= 0) {
      toast.error('Please specify a valid price per unit.');
      return;
    }
    if (!availableQuantity || Number(availableQuantity) <= 0) {
      toast.error('Please enter available harvest quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const newCrop = await productService.createProduct({
        farmerId: user?.id || 'farmer-1',
        farmerName: user?.name || 'Ramesh Gowda',
        farmerPhone: user?.phone || '9876543210',
        farmName: user?.farmName || 'Gowda Organic Farms',
        farmerVerified: user?.verified ?? true,
        title,
        cropName,
        variety,
        category,
        price: Number(price),
        unit,
        availableQuantity: Number(availableQuantity),
        minOrderQuantity: Number(minOrderQuantity) || 50,
        qualityGrade,
        harvestDate,
        shelfLifeDays: Number(shelfLifeDays) || 7,
        location,
        district,
        state,
        coordinates: user?.coordinates || [12.5234, 76.8967],
        mandiRefPrice: Number(mandiRefPrice) || Math.round(Number(price) * 1.08),
        mandiRefDate: new Date().toISOString().split('T')[0],
        mandiMarketName,
        isOrganic,
        images: [imagePreview],
        description: description || `Freshly harvested ${variety} grown using natural compost practices in ${location}. Ready for immediate dispatch.`
      });

      toast.success(`Successfully listed ${title} on FarmDirect!`);
      navigate('/farmer/listings');
    } catch (err) {
      toast.error('Failed to create listing.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/farmer/listings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-muted hover:text-primary-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to My Listings</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-1">
            List New Produce Harvest
          </h1>
          <p className="text-xs sm:text-sm text-farm-muted">
            Add harvest details to make your crop immediately discoverable to regional buyers.
          </p>
        </div>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-8">
        
        {/* Section 1: Basic Identity */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider border-b border-farm-border pb-2 flex items-center gap-2">
            <PackagePlus className="w-4 h-4" />
            <span>Produce Identification</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Listing Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Organic Red Hybrid Tomatoes (Vaishnavi 332)"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Crop Name *
              </label>
              <select
                value={cropName}
                onChange={(e) => {
                  setCropName(e.target.value);
                  if (!title) setTitle(`${e.target.value} Fresh Harvest`);
                }}
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              >
                <option value="Tomato">Tomato</option>
                <option value="Onion">Onion</option>
                <option value="Potato">Potato</option>
                <option value="Capsicum">Capsicum</option>
                <option value="Rice">Rice Paddy</option>
                <option value="Wheat">Wheat</option>
                <option value="Turmeric">Turmeric</option>
                <option value="Grapes">Grapes</option>
                <option value="Jaggery">Jaggery</option>
                <option value="Chilli">Chilli</option>
                <option value="Other">Other Crop</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Variety / Cultivar *
              </label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g. Vaishnavi Hybrid or Nashik Red"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              >
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="grains">Grains & Cereals</option>
                <option value="pulses">Pulses & Millets</option>
                <option value="spices">Spices & Herbs</option>
                <option value="other">Other Plantation</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Quality Grade
              </label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              >
                <option value="Grade A+">Grade A+ (Premium / Export Quality)</option>
                <option value="Grade A">Grade A (Standard Market Grade)</option>
                <option value="Grade B">Grade B (Processing / Commercial)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Pricing & Mandi Reference */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider border-b border-farm-border pb-2 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-600" />
            <span>Pricing & Mandi Benchmark Comparison</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Direct Farm Price (₹) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 25"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-black text-primary-900 focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Unit of Measurement
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              >
                <option value="kg">per Kilogram (kg)</option>
                <option value="quintal">per Quintal (100 kg)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Mandi Benchmark Rate (₹)
              </label>
              <input
                type="number"
                value={mandiRefPrice}
                onChange={(e) => setMandiRefPrice(e.target.value)}
                placeholder="e.g. 28"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-amber-900 focus:ring-2 focus:ring-primary-700 outline-none"
              />
              <span className="text-[10px] text-farm-muted">Used to show fair comparison</span>
            </div>
          </div>
        </div>

        {/* Section 3: Quantity & Harvest Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider border-b border-farm-border pb-2">
            Available Inventory & Logistics
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Available Quantity ({unit}) *
              </label>
              <input
                type="number"
                value={availableQuantity}
                onChange={(e) => setAvailableQuantity(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Minimum Order Quantity ({unit})
              </label>
              <input
                type="number"
                value={minOrderQuantity}
                onChange={(e) => setMinOrderQuantity(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Harvest Date
              </label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Estimated Shelf Life (Days)
              </label>
              <input
                type="number"
                value={shelfLifeDays}
                onChange={(e) => setShelfLifeDays(e.target.value)}
                placeholder="e.g. 10"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Pickup Location / Taluk
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Mandya Taluk, Karnataka"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="isOrganic"
                checked={isOrganic}
                onChange={(e) => setIsOrganic(e.target.checked)}
                className="rounded text-primary-800 focus:ring-primary-700"
              />
              <label htmlFor="isOrganic" className="text-xs font-bold text-emerald-800 cursor-pointer">
                🌿 Natural Compost / Organic Certified
              </label>
            </div>
          </div>
        </div>

        {/* Section 4: Imagery & Description */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider border-b border-farm-border pb-2 flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            <span>Crop Photography & Description</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            
            {/* Image Preview Box */}
            <div className="sm:col-span-5 space-y-3">
              <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-gray-100 border border-farm-border">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 bg-farm-dark/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Live Preview
                </span>
              </div>

              {/* Upload local image */}
              <div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-farm-dark text-xs font-bold rounded-xl transition-colors w-full justify-center">
                  <Upload className="w-4 h-4 text-primary-800" />
                  <span>Upload Farm Photo from Phone</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Sample Photo Presets */}
              <div className="space-y-1">
                <span className="text-[10px] text-farm-muted font-bold uppercase tracking-wider block">
                  Or select sample agricultural photo:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {sampleImages.map((s, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => {
                        setImagePreview(s.url);
                        setImageUrl(s.url);
                      }}
                      className="text-[10px] p-1 rounded-lg border border-farm-border bg-farm-bg hover:bg-primary-50 hover:text-primary-800 truncate"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Description textarea */}
            <div className="sm:col-span-7">
              <label className="text-xs font-bold text-farm-dark block mb-1">
                Detailed Description for Wholesale / Retail Buyers
              </label>
              <textarea
                rows="7"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention farming practices (drip irrigation, organic compost), post-harvest sorting, packaging crates, moisture levels, or bulk loading details..."
                className="w-full p-3 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>

          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-farm-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-farm-muted">
            Produce will immediately be live on the marketplace and stored in your browser session.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-primary-800 hover:bg-primary-900 text-white font-bold text-sm rounded-xl shadow-farm-sm hover:shadow-farm-md transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              <span>Publishing Produce...</span>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 text-secondary" />
                <span>Publish Crop Listing</span>
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
}
