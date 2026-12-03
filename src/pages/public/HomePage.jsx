import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Scale,
  Users,
  CheckCircle2,
  ChevronRight,
  Store,
  Sparkles,
  MapPin,
  Truck,
  DollarSign,
  HeartHandshake,
  Award
} from 'lucide-react';
import MandiTicker from '../../components/mandi/MandiTicker';
import CropCard from '../../components/marketplace/CropCard';
import SearchBar from '../../components/common/SearchBar';
import { productService } from '../../services/productService';
import { useAuth } from '../../contexts/AuthContext';

export default function HomePage() {
  const { t } = useTranslation();
  const { user, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const [featuredCrops, setFeaturedCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const crops = await productService.getProducts();
        // Pick first 6 active crops
        setFeaturedCrops(crops.slice(0, 6));
      } catch (err) {
        console.error('Failed to load featured crops:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const categories = [
    {
      id: 'vegetables',
      name: 'Fresh Vegetables',
      kannada: 'ತರಕಾರಿಗಳು',
      count: '24+ Varieties',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fruits',
      name: 'Seasonal Fruits',
      kannada: 'ಹಣ್ಣುಗಳು',
      count: '18+ Varieties',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'grains',
      name: 'Grains & Cereals',
      kannada: 'ಧಾನ್ಯಗಳು',
      count: '15+ Varieties',
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'pulses',
      name: 'Pulses & Millets',
      kannada: 'ಬೇಳೆಕಾಳುಗಳು',
      count: '12+ Varieties',
      image: 'https://images.pexels.com/photos/34940646/pexels-photo-34940646/free-photo-of-vibrant-orange-lentils-spread-in-abundance.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
      id: 'spices',
      name: 'Spices & Herbs',
      kannada: 'ಮಸಾಲೆಗಳು',
      count: '16+ Varieties',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'other',
      name: 'Plantation & Other',
      kannada: 'ಇತರ ಉತ್ಪನ್ನಗಳು',
      count: '10+ Varieties',
      image: 'https://images.unsplash.com/photo-1535525794206-1fe1ad97ab4e?auto=format&fit=crop&w=400&q=80',
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      
      {/* Mandi Live Ticker */}
      <MandiTicker />

      {/* HERO SECTION */}
      <section className="relative overflow-visible pt-4 pb-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6 relative z-20">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-100/80 border border-primary-200 text-primary-900 text-xs sm:text-sm font-bold">
                <Sprout className="w-4 h-4 text-primary-700" />
                <span>{t('hero.badge', "🌱 India's Transparent Agri-Marketplace")}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-farm-dark tracking-tight leading-[1.12]">
                {t('hero.title', 'Fresh from Farms.')}{' '}
                <span className="text-primary-800 underline decoration-secondary decoration-4 underline-offset-4">
                  Fair for Everyone.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-farm-muted max-w-2xl leading-relaxed">
                {t(
                  'hero.subtitle',
                  'Connect directly with farmers, discover fresh produce, and compare listing prices with local mandi market references.'
                )}
              </p>

              {/* Hero Search Icon Bar */}
              <SearchBar variant="hero" showQuickTags className="max-w-2xl pt-1" />

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                <Link
                  to="/marketplace"
                  className="px-6 py-3.5 bg-primary-800 hover:bg-primary-900 text-white font-bold text-sm sm:text-base rounded-xl shadow-farm-md hover:shadow-farm-lg transition-all flex items-center gap-2"
                >
                  <Store className="w-5 h-5 text-secondary" />
                  <span>{t('hero.exploreCrops', 'Explore Crops')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/farmer/add-crop"
                  className="px-6 py-3.5 bg-white hover:bg-gray-50 border-2 border-primary-800 text-primary-900 font-bold text-sm sm:text-base rounded-xl shadow-farm-sm transition-all flex items-center gap-2"
                >
                  <Sprout className="w-5 h-5 text-primary-700" />
                  <span>{t('hero.sellProduce', 'Sell Your Produce')}</span>
                </Link>
              </div>

              {/* Trust & Key Stats */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-farm-border/80">
                <div className="p-3 bg-white rounded-xl border border-farm-border shadow-farm-sm">
                  <span className="text-xl sm:text-2xl font-black text-primary-900">1,200+</span>
                  <p className="text-xs text-farm-muted mt-0.5">Direct Farmers</p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-farm-border shadow-farm-sm">
                  <span className="text-xl sm:text-2xl font-black text-primary-900">45+ Mandis</span>
                  <p className="text-xs text-farm-muted mt-0.5">Benchmark Feeds</p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-farm-border shadow-farm-sm">
                  <span className="text-xl sm:text-2xl font-black text-emerald-700">20-30%</span>
                  <p className="text-xs text-farm-muted mt-0.5">Better Farmer Margin</p>
                </div>
              </div>
            </div>

            {/* Right Hero Graphic Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-farm-lg border-4 border-white">
                <img
                  src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1000&q=80"
                  alt="Indian farmer in agricultural field"
                  className="w-full h-[380px] sm:h-[460px] object-cover"
                />
                
                {/* Overlay floating card: Mandi benchmark indicator */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-farm-lg border border-white/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-800">
                        <Scale className="w-5 h-5 text-primary-800" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-farm-dark">Direct Trading Engine</div>
                        <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> APMC Benchmark Verified
                        </div>
                      </div>
                    </div>
                    <Link
                      to="/mandi"
                      className="text-xs font-bold text-primary-800 bg-primary-50 px-2.5 py-1.5 rounded-lg hover:bg-primary-100"
                    >
                      Compare →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PRODUCE CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-800 bg-primary-100/60 px-2.5 py-1 rounded">
              Crop Directory
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-farm-dark mt-2">
              Browse Produce by Category
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-sm font-bold text-primary-800 hover:text-primary-900 flex items-center gap-1"
          >
            <span>View All Produce</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/marketplace?category=${cat.id}`}
              className="group bg-white rounded-2xl border border-farm-border overflow-hidden shadow-farm-sm hover:shadow-farm-md hover:border-primary-300 transition-all text-center flex flex-col"
            >
              <div className="h-28 overflow-hidden bg-gray-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-3">
                <h3 className="font-bold text-sm text-farm-dark group-hover:text-primary-800 transition-colors">
                  {cat.name}
                </h3>
                <span className="text-[11px] text-farm-muted block mt-0.5">{cat.count}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED CROPS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fresh Harvests</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
              Featured Produce with Mandi Price Compare
            </h2>
            <p className="text-sm text-farm-muted mt-1">
              Direct farm listings displaying transparent comparison against daily APMC market reference prices.
            </p>
          </div>

          <Link
            to="/marketplace"
            className="text-sm font-bold text-primary-800 hover:text-primary-900 flex items-center gap-1 shrink-0"
          >
            <span>All 12+ Marketplace Crops</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 bg-white rounded-2xl border border-farm-border animate-pulse p-4"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCrops.map((crop) => (
              <CropCard key={crop.id} crop={crop} />
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white border-y border-farm-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-800 bg-primary-50 px-2.5 py-1 rounded">
              Streamlined Flow
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-farm-dark mt-2">
              How FarmDirect Works
            </h2>
            <p className="text-sm sm:text-base text-farm-muted mt-2">
              Connecting rural farmers directly with wholesale, retail, and household buyers across India in 4 simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-farm-bg border border-farm-border shadow-farm-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-primary-800 text-white font-extrabold text-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
                1
              </div>
              <h3 className="font-bold text-base text-farm-dark">Farmers List Produce</h3>
              <p className="text-xs sm:text-sm text-farm-muted mt-2 leading-relaxed">
                Farmers set crop variety, available quantity, quality grade, and desired farm price in seconds.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-farm-bg border border-farm-border shadow-farm-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-primary-800 text-white font-extrabold text-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
                2
              </div>
              <h3 className="font-bold text-base text-farm-dark">Compare Mandi Rates</h3>
              <p className="text-xs sm:text-sm text-farm-muted mt-2 leading-relaxed">
                Buyers discover crops with transparent benchmarks against daily local APMC market prices.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-farm-bg border border-farm-border shadow-farm-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-primary-800 text-white font-extrabold text-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
                3
              </div>
              <h3 className="font-bold text-base text-farm-dark">Simulated Negotiation</h3>
              <p className="text-xs sm:text-sm text-farm-muted mt-2 leading-relaxed">
                Buyers can accept listed prices or submit counter-offers directly to farmers with custom terms.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative p-6 rounded-2xl bg-farm-bg border border-farm-border shadow-farm-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-secondary text-primary-950 font-extrabold text-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
                4
              </div>
              <h3 className="font-bold text-base text-farm-dark">Order & Fulfilled</h3>
              <p className="text-xs sm:text-sm text-farm-muted mt-2 leading-relaxed">
                Direct dispatch from the farm with milestone tracking: Packed, Dispatched, In Transit, Delivered.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* BENEFITS SECTION: FARMERS & BUYERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* For Farmers */}
          <div className="p-8 rounded-3xl bg-emerald-900 text-white relative overflow-hidden shadow-farm-md">
            <div className="relative z-10 space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 bg-white/20 text-white rounded-full">
                For Farmers & Co-operatives
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                Get Fair Prices with Zero Broker Cartels
              </h3>
              <ul className="space-y-3 pt-2 text-sm text-emerald-100">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <span>Set your own price based on quality grade rather than accepting forced distress sales.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <span>Access buyers across major cities: restaurants, supermarkets, and wholesale processing hubs.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <span>Multilingual interface designed specifically for easy touch usage on rural mobile devices.</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-secondary hover:bg-secondary/90 text-primary-950 font-bold rounded-xl text-sm transition-all shadow-sm"
                >
                  Join as a Farmer
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* For Buyers */}
          <div className="p-8 rounded-3xl bg-white border border-farm-border text-farm-dark relative overflow-hidden shadow-farm-md">
            <div className="relative z-10 space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 bg-primary-100 text-primary-900 rounded-full">
                For Retailers, Restaurants & Consumers
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
                Source Farm-Fresh Produce at Direct Wholesale Rates
              </h3>
              <ul className="space-y-3 pt-2 text-sm text-farm-muted">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Harvest-fresh produce delivered in fewer transit hops for longer shelf life and better flavor.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Check prices against daily APMC market feeds so you never overpay for produce.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Transparent quality grades (Grade A+, Grade A) with verified farmer credentials.</span>
                </li>
              </ul>
              <div className="pt-4">
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold rounded-xl text-sm transition-all shadow-sm"
                >
                  Explore Produce Market
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* QUICK DEMO ACCOUNTS CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="font-bold text-amber-950 text-base">Quick Demo Experience</h4>
            <p className="text-xs sm:text-sm text-amber-900">
              Try FarmDirect immediately using preloaded demo accounts for Farmer, Buyer, or APMC Admin.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => {
                quickDemoLogin('farmer');
                navigate('/farmer/dashboard');
              }}
              className="px-4 py-2 bg-primary-800 hover:bg-primary-900 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
            >
              Demo Farmer (Ramesh)
            </button>
            <button
              onClick={() => {
                quickDemoLogin('buyer');
                navigate('/buyer/dashboard');
              }}
              className="px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
            >
              Demo Buyer (Priya)
            </button>
            <button
              onClick={() => {
                quickDemoLogin('admin');
                navigate('/admin/dashboard');
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
            >
              Demo Admin Desk
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
