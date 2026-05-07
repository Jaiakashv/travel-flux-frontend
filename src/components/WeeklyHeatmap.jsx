import React from 'react';
import { Activity } from 'lucide-react';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const times = ['6:00', '8:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

const LevelIndicator = ({ type, label }) => {
    const themes = {
        low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        normal: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
        high: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };
    return (
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-black uppercase tracking-tighter ${themes[type]}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${type === 'critical' ? 'bg-rose-500' : type === 'high' ? 'bg-amber-500' : type === 'normal' ? 'bg-cyan-500' : 'bg-emerald-500'}`}></div>
            {label}
        </div>
    );
}

export default function WeeklyHeatmap({ data = [] }) {
    const getIntensity = (dayIdx, timeIdx) => {
        if (!data || data.length === 0) return 'low';

        const targetDay = days[dayIdx].toLowerCase();
        const targetHour = parseInt(times[timeIdx]);

        const matchingInsights = data.filter(item => {
            const date = new Date(item.travel_date);
            if (isNaN(date.getTime())) return false;

            const itemDayStr = date.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
            const itemHour = date.getHours();

            const dayMatches = itemDayStr === targetDay;
            let hourMatches = Math.abs(itemHour - targetHour) <= 1;

            if (itemHour === 0 && (targetHour === 10 || targetHour === 12 || targetHour === 14)) {
                hourMatches = true;
            }

            return dayMatches && hourMatches;
        });

        if (matchingInsights.length === 0) return 'low';

        const levels = matchingInsights.map(m => m.demand_level);
        if (levels.includes('CRITICAL')) return 'critical';
        if (levels.includes('HIGH')) return 'high';
        if (levels.includes('MEDIUM')) return 'normal';
        return 'low';
    };

    return (
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] -mr-32 -mt-32 pointer-events-none group-hover:bg-emerald-500/10 transition-all duration-500"></div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                        <Activity size={20} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="text-lg font-bold text-white leading-none">Live Network Intensity</h3>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest leading-none">Live</span>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 font-medium tracking-tight">Active corridor demand analytics across all corridors</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/5">
                    <LevelIndicator type="low" label="Low" />
                    <LevelIndicator type="normal" label="Normal" />
                    <LevelIndicator type="high" label="High" />
                    <LevelIndicator type="critical" label="Critical" />
                </div>
            </div>

            <div className="flex flex-col gap-2 relative z-10">
                {/* Header with Times */}
                <div className="flex pl-12">
                    {times.map(time => (
                        <div key={time} className="flex-1 text-[10px] font-black text-slate-500 text-center uppercase tracking-widest opacity-60">{time}</div>
                    ))}
                </div>

                {/* Rows with Days */}
                {days.map((day, dIdx) => (
                    <div key={day} className="flex items-center gap-4">
                        <div className="w-8 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{day}</div>
                        <div className="flex-1 flex gap-1.5 h-10">
                            {times.map((time, tIdx) => {
                                const level = getIntensity(dIdx, tIdx);
                                const themes = {
                                    low: 'bg-emerald-500/5 hover:bg-emerald-500/20 border-emerald-500/10',
                                    normal: 'bg-cyan-500/20 hover:bg-cyan-500/40 border-cyan-500/10 shadow-lg shadow-cyan-500/5',
                                    high: 'bg-amber-500/40 hover:bg-amber-500/60 border-amber-500/20 shadow-lg shadow-amber-500/10',
                                    critical: 'bg-rose-500/60 hover:bg-rose-500/80 border-rose-500/20 shadow-lg shadow-rose-500/20'
                                };
                                return (
                                    <div
                                        key={tIdx}
                                        className={`flex-1 rounded-lg border transition-all duration-300 cursor-pointer ${themes[level]}`}
                                        title={`${day.toUpperCase()} @ ${time}\nStatus: ${level.toUpperCase()} DEMAND DETECTED`}
                                        style={{ minWidth: '0' }}
                                    ></div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest opacity-60">
                <span>Timeline View: 24/7 Monitoring active</span>
                <span>Source: TravelFlux Predictive Engine</span>
            </div>
        </div>
    );
}
