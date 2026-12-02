import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  Grid,
  List,
  RotateCcw,
  SlidersHorizontal,
  Scale,
  Sparkles,
  ChevronDown,
  X
} from 'lucide-react';
import CropCard from '../../components/marketplace/CropCard';
import { productService } from '../../services/productService';
import { useTranslation } from 'react-i18next';

export default function MarketplacePage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [state, setState] = useState(searchParams.get('state') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minQuantity, setMinQuantity] = useState(searchParams.get('minQuantity') || '');
  const [qualityGrade, setQualityGrade] = useState(searchParams.get('grade') || 'all');
  const [sortBy, setSortBy] = useState('newest');

  // Pagination / Load more
  const [visibleCount, setVisibleCount] = useState(9);

  // Sync category and search query from URL params (e.g., Navbar/Hero search or category card)
  useEffect(() => {
    const urlCat = searchParams.get('category');
    const urlSearch = searchParams.get('search');
    setCategory(urlCat || 'all');
    setSearch(urlSearch || '');
    setVisibleCount(9);
  }, [searchParams]);

  // Load products based on filter changes
  useEffect(() => {
    let isCancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const data = await productService.getProducts({
          search,
          category,
          state,
          district,
          minPrice,
          maxPrice,
          minQuantity,
          qualityGrade,
          sortBy
        });
        if (!isCancelled) {
          setCrops(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching marketplace crops:', err);
        if (!isCancelled) {
          setCrops([]);
          setError(
            err?.response?.data?.message ||
              'Unable to load crops from the server. Please make sure the backend API is running and try again.'
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(() => {
      fetchProducts();
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [search, category, state, district, minPrice, maxPrice, minQuantity, qualityGrade, sortBy, retryTick]);

  const clearAllFilters = () => {
    setSearch('');
    setCategory('all');
    setState('');
    setDistrict('');
    setMinPrice('');
    setMaxPrice('');
    setMinQuantity('');
    setQualityGrade('all');
    setSortBy('newest');
    setSearchParams({});
  };

  const hasActiveFilters =
    search ||
    category !== 'all' ||
    state ||
    district ||
    minPrice ||
    maxPrice ||
    minQuantity ||
    qualityGrade !== 'all';

  const visibleCrops = crops.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-farm-dark tracking-tight">
              {t('marketplace.title', 'Agricultural Marketplace')}
            </h1>
            <p className="text-sm text-farm-muted mt-1 max-w-2xl">
              {t(
                'marketplace.subtitle',
                'Discover quality produce directly from verified farmers across Indian agricultural hubs.'
              )}
            </p>
          </div>

          {/* Quick view switch & filter toggle on mobile */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-farm-border text-farm-dark text-xs font-bold shadow-farm-sm"
            >
              <Filter className="w-4 h-4 text-primary-800" />
              <span>Filters {hasActiveFilters ? '(Active)' : ''}</span>
            </button>

            <div className="bg-white border border-farm-border rounded-xl p-1 flex items-center shadow-farm-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary-800 text-white'
                    : 'text-farm-muted hover:text-farm-dark'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary-800 text-white'
                    : 'text-farm-muted hover:text-farm-dark'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="pt-2">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                'marketplace.searchPlaceholder',
                'Search produce by name, crop variety, or farmer...'
              )}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-farm-border rounded-2xl text-sm text-farm-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-700 shadow-farm-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Layout: Filters Sidebar + Crop Listing */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* DESKTOP FILTERS SIDEBAR */}
        <aside className="hidden lg:block bg-white border border-farm-border rounded-2xl p-6 shadow-farm-sm space-y-6 sticky top-24">
          <div className="flex items-center justify-between pb-4 border-b border-farm-border">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-primary-800" />
              <h3 className="font-extrabold text-sm text-farm-dark uppercase tracking-wider">
                Refine Produce
              </h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.category', 'Category')}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:outline-none focus:ring-2 focus:ring-primary-700"
            >
              <option value="all">All Categories</option>
              <option value="crops">Field Crops & Grains</option>
              <option value="vegetables">Vegetables</option>
              <option value="fruits">Fruits</option>
              <option value="grains">Grains & Cereals</option>
              <option value="pulses">Pulses & Millets</option>
              <option value="spices">Spices & Herbs</option>
              <option value="other">Other Plantation</option>
            </select>
          </div>

          {/* State */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.state', 'State')}
            </label>
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setDistrict('');
              }}
              className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:outline-none focus:ring-2 focus:ring-primary-700"
            >
              <option value="">All States</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
            </select>
          </div>

          {/* District */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.district', 'District')}
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:outline-none focus:ring-2 focus:ring-primary-700"
            >
              <option value="">All Districts</option>
              {(!state || state === 'Karnataka') && (
                <>
                  <option value="Mandya">Mandya (Karnataka)</option>
                  <option value="Mysuru">Mysuru (Karnataka)</option>
                  <option value="Hassan">Hassan (Karnataka)</option>
                  <option value="Bengaluru Urban">Bengaluru (Karnataka)</option>
                </>
              )}
              {(!state || state === 'Maharashtra') && (
                <>
                  <option value="Nashik">Nashik (Maharashtra)</option>
                  <option value="Pune">Pune (Maharashtra)</option>
                </>
              )}
            </select>
          </div>

          {/* Price Range */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.priceRange', 'Price Range (₹)')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-1.5 bg-farm-bg border border-farm-border rounded-xl text-xs focus:ring-2 focus:ring-primary-700 outline-none"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-1.5 bg-farm-bg border border-farm-border rounded-xl text-xs focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>
          </div>

          {/* Min Quantity */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.minQuantity', 'Min Available Quantity')}
            </label>
            <input
              type="number"
              placeholder="e.g. 500 kg"
              value={minQuantity}
              onChange={(e) => setMinQuantity(e.target.value)}
              className="w-full px-3 py-1.5 bg-farm-bg border border-farm-border rounded-xl text-xs focus:ring-2 focus:ring-primary-700 outline-none"
            />
          </div>

          {/* Quality Grade */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide">
              {t('marketplace.grade', 'Quality Grade')}
            </label>
            <select
              value={qualityGrade}
              onChange={(e) => setQualityGrade(e.target.value)}
              className="w-full px-3 py-2 bg-farm-bg border border-farm-border rounded-xl text-xs font-medium text-farm-dark focus:outline-none focus:ring-2 focus:ring-primary-700"
            >
              <option value="all">All Grades</option>
              <option value="Grade A+">Grade A+ (Premium)</option>
              <option value="Grade A">Grade A (Standard)</option>
              <option value="Grade B">Grade B (Commercial)</option>
            </select>
          </div>

        </aside>

        {/* MOBILE FILTERS MODAL DRAWER */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <div className="relative ml-auto w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6 shadow-farm-lg">
              <div className="flex items-center justify-between pb-3 border-b border-farm-border">
                <h3 className="font-bold text-base text-farm-dark">Filters</h3>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1 rounded-lg text-gray-500 hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Duplicate controls for mobile */}
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-bold block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 border border-farm-border rounded-lg bg-farm-bg"
                  >
                    <option value="all">All Categories</option>
                    <option value="crops">Field Crops & Grains</option>
                    <option value="vegetables">Vegetables</option>
                    <option value="fruits">Fruits</option>
                    <option value="grains">Grains</option>
                    <option value="pulses">Pulses</option>
                    <option value="spices">Spices</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">State</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full p-2 border border-farm-border rounded-lg bg-farm-bg"
                  >
                    <option value="">All States</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">Price Range (₹)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="p-2 border border-farm-border rounded-lg bg-farm-bg"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="p-2 border border-farm-border rounded-lg bg-farm-bg"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold block mb-1">Quality Grade</label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value)}
                    className="w-full p-2 border border-farm-border rounded-lg bg-farm-bg"
                  >
                    <option value="all">All Grades</option>
                    <option value="Grade A+">Grade A+</option>
                    <option value="Grade A">Grade A</option>
                    <option value="Grade B">Grade B</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-farm-border flex gap-2">
                <button
                  onClick={clearAllFilters}
                  className="flex-1 py-2 text-xs font-bold border border-farm-border rounded-xl text-gray-700"
                >
                  Reset
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-2 text-xs font-bold bg-primary-800 text-white rounded-xl"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CROPS LISTING CONTAINER */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Active Filter Pills & Sort Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-farm-border shadow-farm-sm">
            <div className="text-xs text-farm-muted font-medium">
              {loading ? (
                <span>Loading crops...</span>
              ) : error ? (
                <span className="text-red-600 font-semibold">Failed to load crops</span>
              ) : (
                <span>
                  Showing <strong className="text-farm-dark">{crops.length}</strong> crop{crops.length !== 1 ? 's' : ''} available for trading
                </span>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-farm-muted font-medium shrink-0">
                {t('marketplace.sortBy', 'Sort By')}:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:outline-none focus:ring-2 focus:ring-primary-700"
              >
                <option value="newest">{t('marketplace.sortNewest', 'Newest Harvests First')}</option>
                <option value="price_asc">{t('marketplace.sortPriceLow', 'Price: Low to High')}</option>
                <option value="price_desc">{t('marketplace.sortPriceHigh', 'Price: High to Low')}</option>
                <option value="quantity_desc">{t('marketplace.sortQuantity', 'Largest Quantity')}</option>
              </select>
            </div>
          </div>

          {/* Results Display */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-white rounded-2xl border border-farm-border animate-pulse" />
              ))}
            </div>
          ) : error ? (
            /* Error State */
            <div className="bg-white rounded-3xl border border-red-200 p-12 text-center shadow-farm-sm space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <X className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-farm-dark">
                Could not load marketplace crops
              </h3>
              <p className="text-xs sm:text-sm text-farm-muted max-w-md mx-auto">
                {error}
              </p>
              <button
                onClick={() => setRetryTick((prev) => prev + 1)}
                className="px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl hover:bg-primary-900 shadow-sm transition-colors"
              >
                Retry
              </button>
            </div>
          ) : crops.length === 0 ? (
            /* Empty State */
            <div className="bg-white rounded-3xl border border-farm-border p-12 text-center shadow-farm-sm space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-farm-dark">
                {t('marketplace.noResults', 'No crops found matching your filters.')}
              </h3>
              <p className="text-xs sm:text-sm text-farm-muted max-w-sm mx-auto">
                Try relaxing your price limits or switching to all produce categories to discover available farmer harvests.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-primary-800 text-white text-xs font-bold rounded-xl hover:bg-primary-900 shadow-sm transition-colors"
              >
                {t('marketplace.resetFilters', 'Reset All Filters')}
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'flex flex-col gap-4'
                }
              >
                {visibleCrops.map((crop) => (
                  <CropCard key={crop.id} crop={crop} viewMode={viewMode} />
                ))}
              </div>

              {/* Load More Button */}
              {crops.length > visibleCount && (
                <div className="text-center pt-6">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                    className="px-6 py-2.5 bg-white border border-farm-border hover:bg-gray-50 text-farm-dark font-bold text-xs rounded-xl shadow-farm-sm transition-colors"
                  >
                    Load More Crops ({crops.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}

        </div>

      </div>

    </div>
  );
}
