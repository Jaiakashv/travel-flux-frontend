import React from 'react';
import { ArrowRight, Tag, CheckCircle, TrendingUp } from 'lucide-react';

export default function PriceAlertItem({ level, route, currentPrice, suggestedPrice, message, timeRange, isApplied, onApply }) {
    const isCritical = level === 'CRITICAL';
    const priceChange = suggestedPrice - currentPrice;
    const isIncrease = priceChange > 0;

    return (
        <div className={`p-5 rounded-2xl border transition-all duration-300 mb-4 last:mb-0 ${isCritical
            ? 'bg-rose-500/10 border-rose-500/20 shadow-lg shadow-rose-500/5'
            : 'bg-emerald-500/10 border-emerald-500/20 shadow-lg shadow-emerald-500/5'
            }`}>
            {/* Top Header Section */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${isCritical ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                            }`}>
                            {level} DEMAND
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-white text-sm">
                            <span>{route.cityName}</span>
                            <ArrowRight size={14} className="text-slate-500" />
                            <span>{route.destName}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-tight">
                        <span>{timeRange}</span>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-0.5">Price Impact</p>
                    <p className={`text-sm font-black ${isIncrease ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isIncrease ? '+' : ''}{Math.round((priceChange / currentPrice) * 100)}%
                    </p>
                </div>
            </div>

            {/* Price Comparison */}
            <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Current Price</p>
                    <p className="text-lg font-black text-white">₹{currentPrice}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-[9px] text-emerald-500 font-bold uppercase mb-1">Suggested Price</p>
                    <p className="text-lg font-black text-emerald-400">₹{suggestedPrice}</p>
                </div>
            </div>

            {/* AI Recommendation Message */}
            <div className={`p-4 rounded-xl border mb-5 ${isCritical ? 'bg-rose-500/5 border-rose-500/10' : 'bg-emerald-500/5 border-emerald-500/10'}`}>
                <div className="flex items-center gap-2 mb-2">
                    <TrendingUp size={14} className={isCritical ? 'text-rose-400' : 'text-emerald-400'} />
                    <p className={`text-[10px] font-black uppercase tracking-widest ${isCritical ? 'text-rose-400' : 'text-emerald-400'}`}>
                        Revenue Optimization Insight
                    </p>
                </div>
                <p className="text-white text-xs font-semibold leading-relaxed">
                    {message}
                </p>
            </div>

            {/* Action Button */}
            <button
                onClick={onApply}
                disabled={isApplied}
                className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl transition-all group ${isApplied
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20'
                    }`}
            >
                {isApplied ? (
                    <>
                        <CheckCircle size={16} />
                        <span className="text-xs font-black tracking-widest uppercase">Pricing Implemented</span>
                    </>
                ) : (
                    <>
                        <Tag size={16} />
                        <span className="text-xs font-black tracking-widest uppercase">Apply New Pricing</span>
                    </>
                )}
            </button>
        </div>
    );
}
