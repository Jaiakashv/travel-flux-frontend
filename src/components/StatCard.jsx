import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, subtext, icon: Icon, trend, trendValue }) {
    const isPositive = trend === 'up';

    return (
        <div className="glass-card p-6 rounded-2xl flex flex-col gap-4 min-w-0">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <p className="text-slate-400 text-sm font-medium">{title}</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">{subtext}</p>
                </div>
                <div className={`p-3 rounded-xl ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'} border border-white/5`}>
                    <Icon size={24} />
                </div>
            </div>

            <div className="flex items-center gap-1.5 mt-auto">
                <div className={`flex items-center gap-0.5 text-xs font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    <span>{trendValue}%</span>
                </div>
            </div>
        </div>
    );
}
