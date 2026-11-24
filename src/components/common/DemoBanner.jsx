import React, { useState } from 'react';
import { Info, RefreshCw, X, ShieldCheck } from 'lucide-react';
import { demoRepository } from '../../repositories/demoRepository';
import toast from 'react-hot-toast';

export default function DemoBanner() {
  const [dismissed, setDismissed] = useState(false);

  const handleResetData = () => {
    if (window.confirm('Reset all demo crops, orders, and offers back to original seeded state?')) {
      demoRepository.resetDemoData();
      toast.success('Demo data restored to defaults. Reloading...');
      setTimeout(() => window.location.reload(), 400);
    }
  };

  if (dismissed) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs px-4 py-2 transition-all">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="font-semibold uppercase tracking-wider text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
            Frontend Simulation
          </span>
          <span className="text-amber-800 hidden sm:inline">
            Demonstration mode: Agricultural listings, APMC mandi reference benchmarks, and order lifecycles are simulated locally.
          </span>
          <span className="text-amber-800 sm:hidden">
            Demo mode: Sample APMC benchmarks & simulated trade.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleResetData}
            className="inline-flex items-center gap-1 font-medium text-amber-900 hover:text-amber-950 underline underline-offset-2 hover:bg-amber-100 px-2 py-0.5 rounded transition-colors"
            title="Reset demo data stored in browser localStorage"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Demo Data
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
            className="text-amber-700 hover:text-amber-950 p-0.5 rounded hover:bg-amber-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
