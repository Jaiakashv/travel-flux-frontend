import React from 'react';
import { TrendingUp, MoveUpRight, Calendar } from 'lucide-react';

export default function FleetRecommendationCard({ route, priority, currentFleet, recommended, trend, date }) {
    const isHigh = priority === 'high';
    const progress = (currentFleet / recommended) * 100;

    return (
        <div className="p-4 rounded-xl hover:bg-white/5 transition-all group">
            <div className="flex items-center justify-between mb-3">
                <div className="flex flex-col gap-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {route}
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${isHigh ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-500/20 text-slate-500'}`}>
                            {priority} priority
                        </span>
                    </h4>
                    {date && (
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                            <Calendar size={10} className="text-slate-600" />
                            {date}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs">
                    <TrendingUp size={14} />
                    +{trend}
                </div>
            </div>

            <p className="text-[11px] text-slate-500 mb-4 leading-relaxed line-clamp-2">
                High demand predicted for festival weekend. Suggesting {recommended - currentFleet} additional vehicles.
            </p>

            <div className="space-y-4">
                <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 uppercase">Current Fleet</span>
                    <span className="text-white">{currentFleet} vehicles</span>
                </div>

                <div className="h-2 bg-white/5 rounded-full overflow-hidden flex">
                    <div
                        className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-all duration-1000"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 uppercase">Recommended</span>
                    <span className="text-emerald-400">{recommended} vehicles</span>
                </div>
            </div>
        </div>
    );
}
