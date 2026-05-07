import React from 'react';
import { Bus, MapPin, TrendingUp, ShieldCheck, Zap, DollarSign, Activity } from 'lucide-react';

export default function RouteIntelligenceCard({ 
    route, 
    distance, 
    time, 
    demandScore, 
    surgeProb, 
    confidence, 
    trend, 
    status, 
    userRole, 
    suggestedPrice, 
    congestionScore 
}) {
    const isUp = trend > 0;

    return (
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rounded-full blur-2xl opacity-20 transition-all group-hover:opacity-40 ${status === 'Normal' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>

            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <Bus size={18} className="text-slate-400" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5 leading-none">
                            {route.split('→').map((city, i) => (
                                <span key={i} className="flex items-center gap-1.5">
                                    {city.trim()}
                                    {i === 0 && <span className="text-slate-500 font-normal">→</span>}
                                </span>
                            ))}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-tighter">
                            {distance} • {time}
                        </p>
                    </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${status === 'Normal' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-amber-500/20 text-amber-400 bg-amber-500/10'}`}>
                    {status}
                </span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-4 border-y border-white/5 mb-4">
                {/* Role-Specific Metric 1: Demand / Price / Traffic */}
                <div className="text-center">
                    {userRole === 'ota' ? (
                        <>
                            <p className="text-[10px] text-emerald-400 font-bold mb-1 uppercase flex items-center justify-center gap-1">
                                <DollarSign size={10} /> Price
                            </p>
                            <p className="text-lg font-bold text-white leading-none">₹{suggestedPrice}</p>
                            <p className="text-[9px] text-slate-400 mt-1">Suggested</p>
                        </>
                    ) : userRole === 'government' ? (
                        <>
                            <p className="text-[10px] text-rose-400 font-bold mb-1 uppercase flex items-center justify-center gap-1">
                                <Activity size={10} /> Surge
                            </p>
                            <p className="text-lg font-bold text-white leading-none">{congestionScore}%</p>
                            <p className="text-[9px] text-slate-400 mt-1">Congestion</p>
                        </>
                    ) : (
                        <>
                            <p className="text-[10px] text-slate-500 font-bold mb-1 uppercase">Demand</p>
                            <p className="text-lg font-bold text-white leading-none">{demandScore}</p>
                            <p className="text-[9px] text-slate-400 mt-1">Score</p>
                        </>
                    )}
                </div>

                <div className="text-center border-x border-white/5 px-2">
                    <p className="text-[10px] text-slate-500 font-bold mb-1 uppercase">Surge</p>
                    <p className="text-lg font-bold text-amber-400 leading-none">{surgeProb}%</p>
                    <p className="text-[9px] text-slate-400 mt-1">Prob.</p>
                </div>
                <div className="text-center">
                    <p className="text-[10px] text-slate-500 font-bold mb-1 uppercase">Confidence</p>
                    <p className="text-lg font-bold text-cyan-400 leading-none">{confidence}%</p>
                    <p className="text-[9px] text-slate-400 mt-1">AI Match</p>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold uppercase">7-day trend</span>
                <div className={`flex items-center gap-1 text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    <TrendingUp size={12} className={!isUp ? 'rotate-180' : ''} />
                    <span>{Math.abs(trend)}%</span>
                </div>
            </div>
        </div>
    );
}
