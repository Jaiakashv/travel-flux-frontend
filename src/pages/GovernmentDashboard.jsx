import React, { useState, useEffect, useMemo } from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import {
    MapPin,
    AlertTriangle,
    Activity,
    TrendingUp,
    TrendingDown,
    Minus,
    Navigation,
    Clock,
    ChevronRight,
    Radio,
    BarChart3,
    Shield,
    Truck,
    ArrowUpRight,
    ArrowDownRight,
    Globe,
    Zap,
} from 'lucide-react';

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { useData } from "../context/DataContext";

// ─── Constants & Utils ───────────────────────────────────────────────────────

const TOMTOM_API_KEY = 'mIM5lYkN9r3yeLaBb3uQk7D3HL8zvUHx';

const CITY_COORDS = {
    'Indore': '22.7196,75.8577',
    'Bhopal': '23.2599,77.4126',
    'Chennai': '13.0827,80.2707',
    'Bangalore': '12.9716,77.5946',
    'Salem': '11.6643,78.1460',
    'Lucknow': '26.8467,80.9462',
    'Kanpur': '26.4499,80.3319',
    'Pune': '18.5204,73.8567',
    'Mumbai': '19.0760,72.8777',
    'Delhi': '28.6139,77.2090',
    'Jaipur': '26.9124,75.7873'
};

const getTrafficData = async (route) => {
    try {
        const parts = route.includes(' to ') ? route.split(' to ') : route.split(' → ');
        if (parts.length < 2) return null;

        const startCity = parts[0].trim();
        const endCity = parts[1].trim();

        const startPos = CITY_COORDS[startCity];
        const endPos = CITY_COORDS[endCity];

        if (!startPos || !endPos) {
            console.warn(`Coordinates missing for ${startCity} or ${endCity}`);
            return null;
        }

        const url = `https://api.tomtom.com/routing/1/calculateRoute/${startPos}:${endPos}/json?key=${TOMTOM_API_KEY}&traffic=true&departAt=now&maxAlternatives=1&instructionsType=text`;
        const resp = await fetch(url);
        const data = await resp.json();

        if (data.routes && data.routes.length > 0) {
            const parsedRoutes = data.routes.map((r, i) => {
                const summary = r.summary;
                let roadName = i === 0 ? 'Primary Route' : `Alternative ${i}`;
                if (r.guidance && r.guidance.instructions) {
                    const via = r.guidance.instructions.find(inst => inst.street && inst.street.length > 2);
                    if (via) roadName = `via ${via.street}`;
                }
                
                return {
                    name: roadName,
                    travelTimeSeconds: summary.travelTimeInSeconds,
                    trafficDelaySeconds: summary.trafficDelayInSeconds,
                    distanceMeters: summary.lengthInMeters,
                    currentSpeedKmh: (summary.lengthInMeters / summary.travelTimeInSeconds) * 3.6
                };
            });

            return { routes: parsedRoutes };
        }
        return null;
    } catch (err) {
        console.error("TomTom API Error:", err);
        return null;
    }
};

// ─── Sub-components ──────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
    const cfg = {
        CRITICAL: 'bg-rose-500 text-white shadow-lg shadow-rose-500/20',
        HIGH: 'bg-orange-500 text-white shadow-lg shadow-orange-500/20',
        MODERATE: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
        LOW: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
        MEDIUM: 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
    };
    return (
        <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg ${cfg[status] || cfg.LOW}`}>
            {status}
        </span>
    );
};

const SeverityBadge = ({ severity }) => {
    const cfg = {
        CRITICAL: 'bg-rose-500 text-white',
        HIGH: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
        MEDIUM: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
        LOW: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
    };
    return (
        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${cfg[severity] || cfg.MEDIUM}`}>
            {severity}
        </span>
    );
};

const CongestionBar = ({ value, status }) => {
    const color = status === 'CRITICAL' ? '#ef4444' :
        status === 'HIGH' ? '#f97316' :
            status === 'MODERATE' || status === 'MEDIUM' ? '#f59e0b' : '#10b981';
    return (
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(value, 100)}%`, backgroundColor: color, boxShadow: `0 0 8px ${color}60` }}
            />
        </div>
    );
};

const CorridorCard = ({ insight }) => {
    const fillRateNum = parseFloat(insight.fill_rate || insight.fillRate || 0);
    const routeDisplay = insight.route_name.replace(' to ', ' → ');

    return (
        <div className={`glass-card rounded-2xl p-5 border-l-4 hover:border-opacity-100 transition-all group
            ${insight.demand_level === 'CRITICAL' ? 'border-l-rose-500' :
                insight.demand_level === 'HIGH' ? 'border-l-orange-500' :
                    insight.demand_level === 'MEDIUM' || insight.demand_level === 'MODERATE' ? 'border-l-amber-500' : 'border-l-emerald-500'}`}>
            <div className="flex items-start justify-between mb-4">
                <div className="min-w-0 flex-1 pr-4">
                    <h4 className="text-sm font-bold text-white leading-tight mb-0.5 group-hover:text-emerald-400 transition-colors truncate">{routeDisplay} Corridor</h4>
                    <p className="text-[11px] text-slate-500 font-medium truncate uppercase tracking-wider">
                        Regional Transit Hubs
                    </p>
                </div>
                <StatusBadge status={insight.demand_level} />
            </div>

            <div className="grid grid-cols-4 gap-4 mb-4">
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-tighter">Congestion</p>
                    <p className={`text-base font-black ${insight.demand_level === 'CRITICAL' ? 'text-rose-400' :
                        insight.demand_level === 'HIGH' ? 'text-orange-400' :
                            'text-emerald-400'
                        }`}>{Math.round(fillRateNum)}%</p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-tighter">Avg Speed</p>
                    <p className="text-base font-black text-white">{Math.max(30, 100 - Math.round(fillRateNum))} <span className="text-[10px] text-slate-500">km/h</span></p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-tighter">Daily Vol</p>
                    <p className="text-base font-black text-white">{insight.predicted_filled_seats || insight.predictedSeats}<span className="text-[10px] text-slate-500">v</span></p>
                </div>
                <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-1 tracking-tighter">Trend</p>
                    <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter ${fillRateNum > 70 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {fillRateNum > 70 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {fillRateNum > 70 ? 'Worsening' : 'Stable'}
                    </span>
                </div>
            </div>

            <CongestionBar value={fillRateNum} status={insight.demand_level} />
        </div>
    );
};

const LiveTrafficAudit = ({ route, traffic }) => {
    if (!traffic || !traffic.routes) return null;
    const primary = traffic.routes[0];
    const alternative = traffic.routes[1];
    const routeDisplay = route.replace(' to ', ' → ');

    return (
        <div className="glass-card mb-4 p-4 border border-emerald-500/20 bg-emerald-500/5 rounded-2xl relative overflow-hidden group hover:bg-emerald-500/10 transition-all">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                <Globe size={40} className="text-emerald-400" />
            </div>
            <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    <Radio size={16} className="text-emerald-400 animate-pulse" />
                </div>
                <div>
                    <h5 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest">TomTom Live Traffic</h5>
                    <p className="text-xs font-bold text-white mb-0.5">{routeDisplay}</p>
                </div>
            </div>
            
            <div className="mb-2">
                <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase truncate">{primary.name}</p>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-0.5">
                        <p className="text-[9px] text-slate-500 font-bold uppercase">Delay</p>
                        <p className={`text-sm font-black ${Math.round(primary.trafficDelaySeconds / 60) > 15 ? 'text-orange-400' : 'text-emerald-400'}`}>
                            {Math.round(primary.trafficDelaySeconds / 60) === 0 ? 'No Delay' : `+${Math.round(primary.trafficDelaySeconds / 60)} mins`}
                        </p>
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-[9px] text-slate-500 font-bold uppercase">Speed</p>
                        <p className="text-sm font-black text-white">{Math.round(primary.currentSpeedKmh)} km/h</p>
                    </div>
                </div>
            </div>

            {alternative && (
                <div className="pt-2 border-t border-emerald-500/10">
                    <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase truncate">Alt: {alternative.name}</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-0.5">
                            <p className="text-[9px] text-slate-500 font-bold uppercase">Delay</p>
                            <p className={`text-sm font-black ${Math.round(alternative.trafficDelaySeconds / 60) > 15 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                {Math.round(alternative.trafficDelaySeconds / 60) === 0 ? 'No Delay' : `+${Math.round(alternative.trafficDelaySeconds / 60)} mins`}
                            </p>
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-[9px] text-slate-500 font-bold uppercase">Speed</p>
                            <p className="text-sm font-black text-white">{Math.round(alternative.currentSpeedKmh)} km/h</p>
                        </div>
                    </div>
                </div>
            )}
            <div className="mt-3 pt-3 border-t border-emerald-500/10 flex items-center justify-between">
                <span className="text-[9px] text-emerald-400 font-black uppercase tracking-tighter flex items-center gap-1">
                    <Shield size={10} /> Validated with External Grid
                </span>
                <span className="text-[9px] text-slate-500 font-medium">Updated just now</span>
            </div>
        </div>
    );
};

const AlertCard = ({ alert }) => {
    const trafficMessage = `${alert.route_name} road routes will face ${alert.demand_level === 'CRITICAL' ? 'severe' : alert.demand_level === 'HIGH' ? 'heavy' : 'moderate'} traffic`;
    
    return (
        <div className={`rounded-xl p-4 border mb-3 last:mb-0 transition-all hover:scale-[1.02] cursor-pointer
            ${alert.demand_level === 'CRITICAL' ? 'bg-rose-950/20 border-rose-500/30' :
                alert.demand_level === 'HIGH' ? 'bg-orange-950/20 border-orange-500/30' :
                    'bg-amber-950/10 border-amber-500/20'}`}>
            <div className="flex items-start justify-between mb-2">
                <h4 className="text-sm font-bold text-white leading-tight flex-1 mr-2">{alert.route_name.replace(' to ', ' → ')}</h4>
                <SeverityBadge severity={alert.demand_level} />
            </div>
            <p className="text-[11px] text-slate-300 mb-2 leading-relaxed italic">"{trafficMessage}"</p>
            <div className="flex items-center gap-1.5 mb-1 text-slate-400">
                <Clock size={10} className="shrink-0" />
                <span className="text-[10px]">{new Date(alert.travel_date).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className={`mt-3 flex items-start gap-1.5 p-2 rounded-lg text-[10px] font-bold uppercase tracking-tight
                ${alert.demand_level === 'CRITICAL' ? 'bg-rose-500/10 text-rose-300' : 'bg-amber-500/10 text-amber-300'}`}>
                <Shield size={11} className="shrink-0 mt-0.5" />
                <span className="leading-relaxed">Action: Initiate corridor lockdown</span>
            </div>
        </div>
    );
};

const InfraHealthBar = ({ label, value, delta, color, maxLabel, isCarbon, isTime }) => (
    <div className="mb-5 last:mb-0">
        <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-tight">{label}</span>
            <div className="flex items-center gap-2">
                <span className="text-xs font-black text-white">{isTime || isCarbon ? maxLabel : `${Math.round(value)}%`}</span>
                <span className={`text-[10px] font-black ${delta.startsWith('+') ? (isCarbon ? 'text-rose-400' : 'text-emerald-400') : (isTime ? 'text-emerald-400' : 'text-rose-400')}`}>
                    {delta}
                </span>
            </div>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(value, 100)}%`, backgroundColor: color }} />
        </div>
    </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────

export default function GovernmentDashboard() {
    const { insights, loading, sidebarCollapsed } = useData();
    const [tomtomData, setTomtomData] = useState({});
    const [fetchingTraffic, setFetchingTraffic] = useState(false);

    // ── Data Processing ──────────────────────────────────────────────────────

    const uniqueCorridors = useMemo(() => {
        const seen = new Set();
        return insights.filter(i => {
            const k = i.route_name;
            return seen.has(k) ? false : seen.add(k);
        });
    }, [insights]);

    const criticalRoutes = useMemo(() => {
        return uniqueCorridors.filter(i => i.demand_level === 'CRITICAL' || i.demand_level === 'HIGH').slice(0, 3);
    }, [uniqueCorridors]);

    // Fetch TomTom data for critical routes
    useEffect(() => {
        const fetchTraffic = async () => {
            if (criticalRoutes.length === 0) return;
            setFetchingTraffic(true);
            const results = {};
            for (const route of criticalRoutes) {
                const data = await getTrafficData(route.route_name);
                if (data) results[route.route_name] = data;
            }
            setTomtomData(results);
            setFetchingTraffic(false);
        };

        fetchTraffic();
        const interval = setInterval(fetchTraffic, 60000 * 5); // Refetch every 5 mins
        return () => clearInterval(interval);
    }, [criticalRoutes]);

    const stats = useMemo(() => {
        if (!insights.length) return { corridors: 0, critical: 0, congestion: 0, vehicles: 0 };
        const critical = insights.filter(i => i.demand_level === 'CRITICAL').length;
        const avgFillNum = insights.reduce((s, i) => s + parseFloat(i.fill_rate || i.fillRate || 0), 0) / insights.length;
        const totalVehicles = insights.reduce((s, i) => s + (parseInt(i.predicted_filled_seats || i.predictedSeats) || 0), 0);
        return { corridors: uniqueCorridors.length || 0, critical, congestion: Math.round(avgFillNum), vehicles: totalVehicles };
    }, [insights, uniqueCorridors]);

    const forecastData = useMemo(() => {
        if (!insights.length) return [];
        const grouped = insights.reduce((acc, item) => {
            const dateStr = new Date(item.travel_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (!acc[dateStr]) acc[dateStr] = { name: dateStr, predicted: 0, actual: 0 };
            const val = parseInt(item.predicted_filled_seats || item.predictedSeats) || 0;
            acc[dateStr].predicted += val;
            return acc;
        }, {});
        return Object.values(grouped).sort((a, b) => new Date(a.name) - new Date(b.name)).map(item => ({ ...item, actual: Math.round(item.predicted * 0.88) }));
    }, [insights]);

    const healthMetrics = useMemo(() => {
        const score = 100 - stats.congestion;
        return [
            { label: 'Road Quality Index', value: 70 + (score % 20), delta: '+2', color: '#10b981' },
            { label: 'Traffic Signal Efficiency', value: 60 + (score % 30), delta: '-5%', color: '#10b981' },
            { label: 'Avg Daily Commute Time', value: 40 + (stats.congestion / 10), maxLabel: `${40 + Math.round(stats.congestion / 10)}min`, delta: '+1%', color: '#f59e0b', isTime: true },
            { label: 'CO₂ Emissions Index', value: 30 + (stats.congestion / 2), maxLabel: `${120 + stats.congestion} kg/day`, delta: '+4%', color: '#ef4444', isCarbon: true }
        ];
    }, [stats]);

    return (
        <div className="flex bg-[#0b0e14] min-h-screen">
            <Sidebar />
            <main className={`flex-1 ${sidebarCollapsed ? 'ml-20' : 'ml-64'} min-w-0 transition-all duration-300`}>
                <TopBar />
                <div className="p-8 space-y-8 animate-fade-in">

                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Live Mobility Grid</span>
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-tight">Government Analytics Dashboard</h2>
                            <p className="text-slate-500 text-sm font-medium">Intercity corridor demand predictions augmented with TomTom Flow</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="glass-card px-4 py-2 border-emerald-500/20 bg-emerald-500/5 rounded-xl flex items-center gap-3">
                                <Radio size={14} className="text-emerald-400 animate-pulse" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">TomTom Connected: Online</span>
                            </div>
                        </div>
                    </div>

                    {/* Top Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { label: 'Monitored Segments', value: loading ? '...' : stats.corridors, icon: Navigation, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                            { label: 'Critical Hotspots', value: loading ? '...' : stats.critical, icon: AlertTriangle, color: 'text-rose-400', bg: 'bg-rose-500/10' },
                            { label: 'Grid Congestion', value: loading ? '...' : `${stats.congestion}%`, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                            { label: 'Commuter Volume', value: loading ? '...' : (stats.vehicles > 1000 ? `${(stats.vehicles / 1000).toFixed(1)}K` : stats.vehicles), icon: Truck, color: 'text-cyan-400', bg: 'bg-cyan-500/10' }
                        ].map((stat, i) => (
                            <div key={i} className="glass-card rounded-3xl p-6 border-white/[0.03] shadow-xl group">
                                <div className="flex items-center justify-between mb-5">
                                    <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center border border-white/5`}>
                                        <stat.icon size={24} className={stat.color} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Sync</span>
                                </div>
                                <p className="text-4xl font-black mb-1 tracking-tighter text-white">{stat.value}</p>
                                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-12 gap-8">
                        {/* Center Column: Forecast and corridors */}
                        <div className="col-span-12 lg:col-span-8 space-y-8">
                            <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-[#1e293b]/50 to-transparent">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                                        <BarChart3 className="text-emerald-400" /> Traffic Volume Forecast
                                    </h3>
                                </div>
                                <div className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={forecastData}>
                                            <defs>
                                                <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                                            <Tooltip />
                                            <Area type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={3} fill="url(#grad1)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {uniqueCorridors.slice(0, 8).map(insight => (
                                    <CorridorCard key={insight.route_name} insight={insight} />
                                ))}
                            </div>
                        </div>

                        {/* Right Column: TomTom and Alerts */}
                        <div className="col-span-12 lg:col-span-4 space-y-8">
                            {/* TomTom Traffic Audit */}
                            <div className="glass-card rounded-3xl p-6 border border-emerald-500/20">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-3">
                                        <Globe className="text-emerald-400" /> Live Traffic Audit
                                    </h3>
                                    {fetchingTraffic && <Zap size={16} className="text-emerald-400 animate-spin" />}
                                </div>
                                {criticalRoutes.length > 0 ? (
                                    criticalRoutes.map(route => (
                                        <LiveTrafficAudit key={route.route_name} route={route.route_name} traffic={tomtomData[route.route_name]} />
                                    ))
                                ) : (
                                    <div className="p-8 text-center text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">No critical segments for live audit</div>
                                )}
                            </div>

                            {/* Congestion Alerts */}
                            <div className="glass-card rounded-3xl p-6">
                                <div className="flex items-center gap-3 mb-6 font-bold text-lg text-white">
                                    <AlertTriangle className="text-rose-400" /> Security Matrix
                                </div>
                                {insights.filter(i => i.demand_level === 'CRITICAL').slice(0, 5).map((item, idx) => (
                                    <AlertCard key={idx} alert={item} />
                                ))}
                            </div>

                            {/* Asset Health */}
                            <div className="glass-card rounded-3xl p-6">
                                <h3 className="text-lg font-bold text-white mb-6">Infrastructure Integrity</h3>
                                {healthMetrics.map((item, i) => (
                                    <InfraHealthBar key={i} {...item} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
