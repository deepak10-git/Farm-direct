import React from 'react';
import { currentMandiPrices } from '../../data/mandiPrices';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MandiTicker() {
  return (
    <div className="bg-[#14261B] text-white border-y border-emerald-950/40 py-2.5 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
        
        {/* Fixed Title Tag */}
        <div className="flex items-center gap-1.5 shrink-0 bg-primary-800 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-secondary pulse-green"></span>
          <span>APMC MANDI FEED</span>
          <span className="hidden sm:inline text-[9px] font-medium bg-emerald-950/60 px-1 py-0.5 rounded text-emerald-200">
            DEMO
          </span>
        </div>

        {/* Scrolling or Flex Ticker */}
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap text-xs text-gray-200 flex-1">
          {currentMandiPrices.map((item) => {
            const isUp = item.trend === 'up';
            const isDown = item.trend === 'down';

            return (
              <div
                key={item.id}
                className="flex items-center gap-2 hover:bg-white/5 px-2 py-0.5 rounded cursor-pointer transition-colors"
              >
                <span className="font-bold text-white">{item.crop}</span>
                <span className="text-gray-400">({item.marketName.replace('APMC', '').trim()})</span>
                <span className="font-extrabold text-amber-300">₹{item.modalPrice}/{item.unit}</span>

                {isUp && (
                  <span className="text-emerald-400 text-[11px] font-semibold flex items-center">
                    <TrendingUp className="w-3 h-3 mr-0.5" />
                    +{Math.abs(item.changePercent)}%
                  </span>
                )}
                {isDown && (
                  <span className="text-red-400 text-[11px] font-semibold flex items-center">
                    <TrendingDown className="w-3 h-3 mr-0.5" />
                    -{Math.abs(item.changePercent)}%
                  </span>
                )}
                {!isUp && !isDown && (
                  <span className="text-gray-400 text-[11px] flex items-center">
                    <Minus className="w-3 h-3 mr-0.5" />
                    0%
                  </span>
                )}
                <span className="text-gray-600 text-[10px]">|</span>
              </div>
            );
          })}
        </div>

        {/* Link to full mandi page */}
        <Link
          to="/mandi"
          className="shrink-0 text-[11px] font-semibold text-secondary hover:text-white underline underline-offset-2 hidden md:block"
        >
          View All Mandis →
        </Link>
      </div>
    </div>
  );
}
