import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin, ShieldCheck, HeartHandshake, Scale, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#111A14] text-gray-300 pt-16 pb-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-gray-800">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03]">
            <div className="p-3 rounded-lg bg-primary-900/50 text-secondary">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base">APMC Mandi Transparency</h4>
              <p className="text-sm text-gray-400 mt-1">
                Real-time price comparisons with local APMC market benchmarks ensure fair rates for both sides.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03]">
            <div className="p-3 rounded-lg bg-primary-900/50 text-secondary">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base">Zero Middleman Commission</h4>
              <p className="text-sm text-gray-400 mt-1">
                Farmers keep up to 98% of crop value. Buyers source fresher produce at lower commercial wholesale prices.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.03]">
            <div className="p-3 rounded-lg bg-primary-900/50 text-secondary">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base">Escrow-Protected Trading</h4>
              <p className="text-sm text-gray-400 mt-1">
                Simulated trade protection where funds are secured until produce delivery and quality inspection.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 py-12">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-800 flex items-center justify-center text-white">
                <Sprout className="w-5 h-5 text-secondary" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                Farm<span className="text-secondary">Direct</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              Empowering India's agricultural ecosystem through direct farmer-to-buyer connectivity, mandi benchmarking, and fair agricultural digital trade.
            </p>
            <div className="pt-2 text-xs text-gray-400 space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-secondary" />
                <span>Regional Agri Tech Hub, Yeshwanthpur APMC Yard, Bengaluru 560022</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-secondary" />
                <span>Farmer Toll-Free Helpline: 1800-FARM-DIRECT (Demo)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-secondary" />
                <span>support@farmdirect-demo.in</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Marketplace</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">Browse All Produce</Link>
              </li>
              <li>
                <Link to="/marketplace?category=vegetables" className="hover:text-white transition-colors">Fresh Vegetables</Link>
              </li>
              <li>
                <Link to="/marketplace?category=fruits" className="hover:text-white transition-colors">Seasonal Fruits</Link>
              </li>
              <li>
                <Link to="/marketplace?category=grains" className="hover:text-white transition-colors">Grains & Millets</Link>
              </li>
              <li>
                <Link to="/marketplace?category=spices" className="hover:text-white transition-colors">Spices & Plantation</Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Portals & Tools</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/mandi" className="hover:text-white transition-colors">Mandi Price Dashboard</Link>
              </li>
              <li>
                <Link to="/farmer/dashboard" className="hover:text-white transition-colors">Farmer Hub</Link>
              </li>
              <li>
                <Link to="/buyer/dashboard" className="hover:text-white transition-colors">Buyer Portal</Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white transition-colors">APMC Admin Desk</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">Our Mission</Link>
              </li>
            </ul>
          </div>

          {/* Legal & Demo Disclaimer */}
          <div>
            <h5 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Demo Notice</h5>
            <div className="p-3 rounded-lg bg-white/[0.04] text-xs text-gray-400 space-y-2 leading-relaxed">
              <p>
                <strong className="text-amber-400">Sample Application:</strong> FarmDirect is currently running as a prototype frontend.
              </p>
              <p>
                APMC mandi figures and listings are seeded benchmarks, not official government live feeds. Simulated payments and orders do not execute real money transactions.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 mt-8 border-t border-gray-800 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 FarmDirect Technologies. Built for Indian Farmers & Buyers.</p>
          <div className="flex gap-6">
            <span className="hover:text-gray-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-gray-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-400 cursor-pointer">Farmer Protection Charter</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
