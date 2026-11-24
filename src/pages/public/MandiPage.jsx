import React, { useState, useEffect } from 'react';
import {
  Scale,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Search,
  Info,
  Building2,
  MapPin,
  RefreshCw,
  BarChart2,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { mandiService } from '../../services/mandiService';
import { useTranslation } from 'react-i18next';

export default function MandiPage() {
  const { t } = useTranslation();

  const [prices, setPrices] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [selectedState, setSelectedState] = useState('all');
  const [selectedMarket, setSelectedMarket] = useState('all');
  const [timeRangeDays, setTimeRangeDays] = useState(7); // 7 or 30 days
  const [trendData, setTrendData] = useState([]);
  const [search, setSearch] = useState('');

  // Fetch prices & markets
  useEffect(() => {
    async function loadMandiData() {
      setLoading(true);
      try {
        const [priceList, marketList] = await Promise.all([
          mandiService.getMandiPrices({
            crop: selectedCrop,
            state: selectedState,
            marketId: selectedMarket,
            search
          }),
          mandiService.getMarkets()
        ]);
        setPrices(priceList);
        setMarkets(marketList);
      } catch (err) {
        console.error('Error loading mandi data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadMandiData();
  }, [selectedCrop, selectedState, selectedMarket, search]);

  // Fetch trend historical data
  useEffect(() => {
    async function loadTrend() {
      try {
        const history = await mandiService.getPriceTrends(selectedCrop, timeRangeDays);
        setTrendData(history);
      } catch (err) {
        console.error('Error fetching trend:', err);
      }
    }
    loadTrend();
  }, [selectedCrop, timeRangeDays]);

  // Find active commodity details
  const activePriceObj = prices.find((p) => p.crop.toLowerCase() === selectedCrop.toLowerCase()) || prices[0] || {
    crop: selectedCrop,
    modalPrice: 28,
    minPrice: 22,
    maxPrice: 34,
    unit: 'kg',
    arrivalsTonnes: 180,
    marketName: 'Mandya APMC Market',
    date: '2026-10-27',
    changePercent: +5.4
  };

  const cropOptions = ['Tomato', 'Onion', 'Potato', 'Capsicum', 'Rice', 'Wheat', 'Turmeric'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold">
          <Scale className="w-3.5 h-3.5 text-amber-700" />
          <span>APMC Reference Price Engine</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-farm-dark tracking-tight">
          {t('mandi.title', 'Mandi Market Benchmark & Price Trends')}
        </h1>
        <p className="text-sm text-farm-muted max-w-3xl leading-relaxed">
          {t(
            'mandi.subtitle',
            'Compare farm listing prices with daily modal and range benchmarks from local APMC mandis.'
          )}
        </p>

        {/* Clear Sample Data Disclaimer Notice */}
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-3 shadow-farm-sm">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-bold block">Sample APMC Benchmark Simulation:</strong>
            {t(
              'mandi.demoDisclaimer',
              'The figures shown below are realistic demo reference benchmarks for agricultural markets and not a live government APMC feed. Date of sample benchmark: 2026-10-27. Future API service architecture is configured to connect to live government Agmarknet / APMC integrations.'
            )}
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white rounded-3xl border border-farm-border p-5 shadow-farm-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Crop Selector */}
          <div>
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide block mb-1.5">
              {t('mandi.selectCrop', 'Select Commodity')}
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            >
              {cropOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* State Selector */}
          <div>
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide block mb-1.5">
              {t('mandi.selectState', 'State')}
            </label>
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setSelectedMarket('all');
              }}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            >
              <option value="all">All States</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
            </select>
          </div>

          {/* Market Selector */}
          <div>
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide block mb-1.5">
              {t('mandi.selectMarket', 'Select APMC Market')}
            </label>
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-bold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
            >
              <option value="all">All Mandis in Region</option>
              {markets
                .filter((m) => selectedState === 'all' || m.state === selectedState)
                .map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
            </select>
          </div>

          {/* Search bar */}
          <div>
            <label className="text-xs font-bold text-farm-dark uppercase tracking-wide block mb-1.5">
              Search by Market Name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. Yeshwanthpur or Lasalgaon"
                className="w-full pl-9 pr-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
              />
            </div>
          </div>

        </div>
      </div>

      {/* BENCHMARK KPI METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Modal Price */}
        <div className="bg-white rounded-3xl border border-primary-200 p-5 shadow-farm-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-farm-muted">
            <span className="font-bold uppercase tracking-wider text-primary-800">Modal Benchmark</span>
            <span className="text-[10px] bg-primary-100 text-primary-900 font-bold px-2 py-0.5 rounded">
              Today
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl sm:text-4xl font-black text-primary-900">
              ₹{activePriceObj.modalPrice}
            </span>
            <span className="text-xs font-semibold text-farm-muted">/ {activePriceObj.unit || 'kg'}</span>
          </div>
          <p className="text-[11px] text-farm-muted mt-1 truncate">
            Most frequent trading benchmark in APMC
          </p>
        </div>

        {/* Min Price */}
        <div className="bg-white rounded-3xl border border-farm-border p-5 shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Min Traded Rate</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-800">
              ₹{activePriceObj.minPrice}
            </span>
            <span className="text-xs font-semibold text-farm-muted">/ {activePriceObj.unit || 'kg'}</span>
          </div>
          <p className="text-[11px] text-farm-muted mt-1">
            Base commercial floor grade
          </p>
        </div>

        {/* Max Price */}
        <div className="bg-white rounded-3xl border border-farm-border p-5 shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Max Traded Rate</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl sm:text-4xl font-extrabold text-amber-800">
              ₹{activePriceObj.maxPrice}
            </span>
            <span className="text-xs font-semibold text-farm-muted">/ {activePriceObj.unit || 'kg'}</span>
          </div>
          <p className="text-[11px] text-farm-muted mt-1">
            Premium export / Grade A+ rate
          </p>
        </div>

        {/* Daily Arrival Volume */}
        <div className="bg-white rounded-3xl border border-farm-border p-5 shadow-farm-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Market Arrivals</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl sm:text-4xl font-extrabold text-emerald-800">
              {activePriceObj.arrivalsTonnes || 140}
            </span>
            <span className="text-xs font-semibold text-farm-muted">Tonnes</span>
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
            Healthy market inflow volume
          </p>
        </div>

      </div>

      {/* PRICE TREND CHART (RECHARTS) */}
      <div className="bg-white rounded-3xl border border-farm-border p-6 sm:p-8 shadow-farm-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary-800" />
              <h3 className="text-lg sm:text-xl font-extrabold text-farm-dark">
                {selectedCrop} Modal Price Trend Benchmark
              </h3>
            </div>
            <p className="text-xs text-farm-muted mt-1">
              Historical APMC benchmark vs FarmDirect average farm-gate pricing
            </p>
          </div>

          {/* 7-day and 30-day filters */}
          <div className="flex items-center gap-1 bg-farm-bg border border-farm-border p-1 rounded-xl">
            <button
              onClick={() => setTimeRangeDays(7)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeRangeDays === 7
                  ? 'bg-primary-800 text-white shadow-sm'
                  : 'text-farm-muted hover:text-farm-dark'
              }`}
            >
              {t('mandi.last7Days', '7 Days')}
            </button>
            <button
              onClick={() => setTimeRangeDays(30)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeRangeDays === 30
                  ? 'bg-primary-800 text-white shadow-sm'
                  : 'text-farm-muted hover:text-farm-dark'
              }`}
            >
              {t('mandi.last30Days', '30 Days')}
            </button>
          </div>
        </div>

        {/* Chart View */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorModal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDirect" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#166534" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#166534" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8DE" />
              <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: '#526658' }} />
              <YAxis tick={{ fontSize: 11, fill: '#526658' }} domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #E2E8DE',
                  boxShadow: '0 4px 12px rgba(23,35,27,0.08)',
                  fontSize: '12px'
                }}
                formatter={(value, name) => [
                  `₹${value} / kg`,
                  name === 'modalPrice' ? 'APMC Mandi Modal' : 'FarmDirect Direct Avg'
                ]}
              />
              <Area
                type="monotone"
                dataKey="modalPrice"
                stroke="#EAB308"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorModal)"
                name="modalPrice"
              />
              <Area
                type="monotone"
                dataKey="farmDirectAvg"
                stroke="#166534"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorDirect)"
                name="farmDirectAvg"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 border-t border-farm-border text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span className="text-farm-dark font-medium">APMC Mandi Modal Benchmark</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary-800"></span>
            <span className="text-farm-dark font-bold">FarmDirect Farmer Average (Direct)</span>
          </div>
        </div>
      </div>

      {/* APMC MANDI COMPARISON TABLE */}
      <div className="bg-white rounded-3xl border border-farm-border overflow-hidden shadow-farm-sm space-y-4 p-6 sm:p-8">
        <div>
          <h3 className="text-lg font-extrabold text-farm-dark">
            {t('mandi.marketComparison', 'APMC Mandi Comparison Table')}
          </h3>
          <p className="text-xs text-farm-muted mt-1">
            Compare commodity prices across multiple regulated wholesale mandis.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-farm-border text-farm-muted uppercase text-[11px] font-bold">
                <th className="pb-3">{t('mandi.market', 'Market / Mandi')}</th>
                <th className="pb-3">{t('mandi.crop', 'Commodity')}</th>
                <th className="pb-3 text-right">{t('mandi.minPrice', 'Min Price')}</th>
                <th className="pb-3 text-right font-black text-primary-900">{t('mandi.modalPrice', 'Modal Price')}</th>
                <th className="pb-3 text-right">{t('mandi.maxPrice', 'Max Price')}</th>
                <th className="pb-3 text-right">{t('mandi.arrivalVolume', 'Arrivals')}</th>
                <th className="pb-3 text-center">{t('mandi.trend', 'Trend')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {prices.map((item) => (
                <tr key={item.id} className="hover:bg-farm-bg/70 transition-colors">
                  <td className="py-3.5 font-bold text-farm-dark">
                    <div>{item.marketName}</div>
                    <span className="text-[11px] font-medium text-farm-muted">
                      {item.district}, {item.state}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span className="font-semibold text-farm-dark">{item.crop}</span>
                    <span className="text-[11px] text-farm-muted block">{item.variety}</span>
                  </td>
                  <td className="py-3.5 text-right text-gray-500">₹{item.minPrice}</td>
                  <td className="py-3.5 text-right font-extrabold text-primary-900">₹{item.modalPrice} /{item.unit}</td>
                  <td className="py-3.5 text-right text-amber-800 font-semibold">₹{item.maxPrice}</td>
                  <td className="py-3.5 text-right text-emerald-800 font-medium">{item.arrivalsTonnes} T</td>
                  <td className="py-3.5 text-center">
                    {item.trend === 'up' && (
                      <span className="inline-flex items-center text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full">
                        <TrendingUp className="w-3 h-3 mr-0.5" /> +{item.changePercent}%
                      </span>
                    )}
                    {item.trend === 'down' && (
                      <span className="inline-flex items-center text-red-600 font-bold text-[11px] bg-red-50 px-2 py-0.5 rounded-full">
                        <TrendingDown className="w-3 h-3 mr-0.5" /> {item.changePercent}%
                      </span>
                    )}
                    {item.trend === 'stable' && (
                      <span className="text-gray-500 text-[11px] bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                        Stable
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
