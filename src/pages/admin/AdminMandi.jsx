import React, { useState, useEffect } from 'react';
import { mandiService } from '../../services/mandiService';
import {
  Scale,
  RefreshCw,
  Building2,
  TrendingUp,
  TrendingDown,
  Info,
  CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminMandi() {
  const [prices, setPrices] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [p, m] = await Promise.all([
          mandiService.getMandiPrices(),
          mandiService.getMarkets()
        ]);
        setPrices(p);
        setMarkets(m);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSimulateSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast.success('Simulated APMC Agmarknet daily price feed refreshed successfully!');
    }, 800);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            APMC Mandi Reference Benchmarks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configured wholesale market benchmarks used to calculate marketplace price differentials.
          </p>
        </div>

        <button
          onClick={handleSimulateSync}
          disabled={syncing}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing...' : 'Simulate Feed Sync'}</span>
        </button>
      </div>

      {/* Info card */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block font-bold">API Service Architecture:</strong>
          In this frontend phase, benchmark rates are provided by the local repository layer. When connected to the Express backend, this service is wired to consume live daily Agmarknet government API feeds.
        </div>
      </div>

      {/* Mandi Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold bg-slate-50/70">
                <th className="py-3.5 px-6">Market Name</th>
                <th className="py-3.5 px-4">Commodity</th>
                <th className="py-3.5 px-4 text-right">Min Rate</th>
                <th className="py-3.5 px-4 text-right">Modal Benchmark</th>
                <th className="py-3.5 px-4 text-right">Max Rate</th>
                <th className="py-3.5 px-4 text-right">Daily Arrivals</th>
                <th className="py-3.5 px-6 text-right">Data Engine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prices.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6 font-bold text-slate-900">
                    <div>{p.marketName}</div>
                    <span className="text-[11px] text-slate-500 font-normal">{p.district}, {p.state}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800">{p.crop}</span>
                    <span className="text-[11px] text-slate-500 block">{p.variety}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-600">₹{p.minPrice}</td>
                  <td className="py-3.5 px-4 text-right font-black text-slate-900">₹{p.modalPrice} /{p.unit}</td>
                  <td className="py-3.5 px-4 text-right text-slate-600">₹{p.maxPrice}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-emerald-800">{p.arrivalsTonnes} T</td>
                  <td className="py-3.5 px-6 text-right text-[11px] font-mono text-slate-500">
                    {p.source}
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
