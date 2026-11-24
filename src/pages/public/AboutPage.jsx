import React from 'react';
import {
  Sprout,
  ShieldCheck,
  Scale,
  Users,
  HeartHandshake,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Hero Mission */}
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-wider text-primary-800 bg-primary-100/70 px-3 py-1 rounded-full">
          Our Agricultural Mission
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-farm-dark tracking-tight leading-tight">
          Democratizing Crop Commerce for Every Indian Farmer
        </h1>
        <p className="text-base sm:text-lg text-farm-muted leading-relaxed">
          FarmDirect was conceived to dismantle multi-tiered broker cartels and build transparent, direct market links between hardworking cultivators and commercial buyers.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-farm-border shadow-farm-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-800 flex items-center justify-center">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-farm-dark">Zero Middleman Exploitation</h3>
          <p className="text-xs sm:text-sm text-farm-muted leading-relaxed">
            Eliminating 3 to 5 layers of commission agents who historically pocket up to 40% of agricultural margins without contributing to production.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-farm-border shadow-farm-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-farm-dark">APMC Mandi Transparency</h3>
          <p className="text-xs sm:text-sm text-farm-muted leading-relaxed">
            By indexing real-time APMC mandi modal rates, both buyers and farmers trade with data parity rather than asymmetrical information.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-farm-border shadow-farm-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-farm-dark">Rural-First Accessibility</h3>
          <p className="text-xs sm:text-sm text-farm-muted leading-relaxed">
            Constructed with high contrast, large touch targets, 5 native languages (Kannada, Hindi, Telugu, Tamil, English), and offline support for low-bandwidth farming villages.
          </p>
        </div>
      </div>

      {/* Story & Background Section */}
      <div className="bg-white rounded-3xl border border-farm-border p-8 sm:p-12 shadow-farm-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-primary-800 uppercase tracking-wider">
              The Agricultural Reality
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-farm-dark">
              From Karnataka to Maharashtra: Grounded in Farm Realities
            </h2>
            <p className="text-sm text-farm-muted leading-relaxed">
              In farming belts like Mandya, Mysuru, Hassan, Pune, and Nashik, produce often loses value within hours of harvest while farmers scramble for buyers.
            </p>
            <p className="text-sm text-farm-muted leading-relaxed">
              FarmDirect allows farmers to announce their harvest days in advance, lock in direct supply contracts with restaurants and supermarkets, and negotiate fair terms before the produce leaves the field.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-primary-900 bg-primary-50 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                <span>Verified Crop Grades</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-primary-900 bg-primary-50 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                <span>Direct Truckload Logistics</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-farm-md border-2 border-farm-border">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80"
              alt="Indian farm field"
              className="w-full h-80 object-cover"
            />
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-[#14261B] rounded-3xl p-8 sm:p-12 text-white text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Join India's Direct Agri Market?</h2>
        <p className="text-sm text-gray-300 max-w-xl mx-auto">
          Start trading today with direct farm listings, price benchmarks, and simulated negotiations.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/register"
            className="px-6 py-3 bg-secondary hover:bg-secondary/90 text-primary-950 font-bold rounded-xl text-sm transition-all shadow-sm"
          >
            Create Your Account
          </Link>
          <Link
            to="/marketplace"
            className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm border border-white/20 transition-all"
          >
            Browse Produce Market
          </Link>
        </div>
      </div>

    </div>
  );
}
