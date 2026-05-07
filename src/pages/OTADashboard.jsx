import React from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import {
    ShoppingBag,
    TrendingUp,
    Globe,
    PieChart,
    ChevronRight,
    Zap
} from 'lucide-react';

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import WeeklyHeatmap from "../components/WeeklyHeatmap";
import { useData } from "../context/DataContext";

export default function OTADashboard() {
    const { insights, loading, sidebarCollapsed } = useData();

    // Calculate dynamic stats
    const totalBookings = insights.reduce(
        (sum, item) => sum + (Number(item.predicted_filled_seats) || 0),
        0
    );

    const avgPrice = insights.length > 0
        ? Math.round(insights.reduce((sum, item) => sum + (Number(item.average_price) || 800), 0) / insights.length)
        : 840;

    const revenue = insights.reduce(
        (sum, item) => sum + ((Number(item.predicted_filled_seats) || 0) * (Number(item.average_price) || 800)),
        0
    );

    const stats = {
        bookings: totalBookings,
        revenue: revenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }),
        avgPrice: `₹${avgPrice}`,
        partners: '12'
    };

    const getChartData = () => {
        if (!insights || insights.length === 0) return [];

        const groupedData = insights.reduce((acc, item) => {
            const date = new Date(item.travel_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (!acc[date]) {
                acc[date] = { name: date, sales: 0 };
            }
            acc[date].sales += (Number(item.predicted_filled_seats) || 0);
            return acc;
        }, {});

        return Object.values(groupedData).sort((a, b) => new Date(a.name) - new Date(b.name));
    };

    const chartData = getChartData();

    return (
        <div className="flex bg-[#0b0e14] min-h-screen">
            <Sidebar />

            <main className={`flex-1 ${sidebarCollapsed ? 'ml-20' : 'ml-64'} min-w-0 transition-all duration-300`}>
                <TopBar />

                <div className="p-8 space-y-8 animate-fade-in">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold text-white">OTA Distribution Dashboard</h2>
                        <p className="text-slate-500 text-sm">Channel performance and booking analytics</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Total Bookings"
                            value={loading ? "..." : stats.bookings}
                            subtext="Processed last 24h"
                            icon={ShoppingBag}
                            trend="up"
                            trendValue="18"
                        />
                        <StatCard
                            title="Estimated Revenue"
                            value={loading ? "..." : stats.revenue}
                            subtext="Net bookings value"
                            icon={TrendingUp}
                            trend="up"
                            trendValue="12"
                        />
                        <StatCard
                            title="Average ticket price"
                            value={stats.avgPrice}
                            subtext="Search to booking"
                            icon={PieChart}
                            trend="up"
                            trendValue="5"
                        />
                        <StatCard
                            title="Global Reach"
                            value={stats.partners}
                            subtext="Active distribution APIs"
                            icon={Globe}
                            trend="none"
                            trendValue="0"
                        />
                    </div>

                    <div className="grid grid-cols-12 gap-8">
                        <div className="col-span-12 lg:col-span-8 space-y-8">
                            <div className="glass-card p-6 rounded-2xl">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-lg font-bold text-white leading-none mb-1">Booking Velocity</h3>
                                        <p className="text-xs text-slate-500 font-medium tracking-tight">Real-time sales trajectory</p>
                                    </div>
                                </div>

                                <div className="h-[300px] w-full mt-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData}>
                                            <defs>
                                                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #ffffff10', borderRadius: '12px' }} itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }} />
                                            <Area type="monotone" dataKey="sales" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <WeeklyHeatmap data={insights} />
                        </div>

                        <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                            <div className="glass-card p-6 rounded-2xl flex-1">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold text-white">Inventory Alerts</h3>
                                    <span className="bg-rose-500/10 text-rose-500 text-[10px] font-black px-2 py-1 rounded-md border border-rose-500/20 uppercase tracking-tighter">
                                        {insights.length} Active
                                    </span>
                                </div>
                                <div className="space-y-4">
                                    {insights.slice(0, 5).map((item, i) => {
                                        const predicted = Number(item.predicted_filled_seats) || 0;
                                        const capacity = Number(item.capacity) || 5000;
                                        const calculatedFillRate = ((predicted / capacity) * 100).toFixed(1);
                                        const displayFillRate = item.fill_rate || item.fillRate || calculatedFillRate;

                                        return (
                                            <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="text-xs font-bold text-white uppercase tracking-tight">{item.route_name.replace(' to ', ' → ')}</h4>
                                                    <span className={`text-[10px] font-black uppercase tracking-tighter ${item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL' ? 'text-rose-400' :
                                                        item.demand_level === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-400'
                                                        }`}>
                                                        {item.demand_level}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-end">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Fill Rate</p>
                                                        <p className="text-lg font-black text-emerald-400 leading-none">{displayFillRate}%</p>
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase">{new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'short', hour: '2-digit' })}</p>
                                                </div>
                                                <div className="mt-4 pt-3 border-t border-white/5">
                                                    <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-2">
                                                        <Zap size={10} />
                                                        {item.recommendation}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="glass-card p-6 rounded-2xl">
                                <h3 className="text-lg font-bold text-white mb-6">Today's Performance</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">Avg Ticket Price</span>
                                        <span className="text-sm font-bold text-white">₹{avgPrice}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">Revenue vs Prev</span>
                                        <span className="text-sm font-bold text-emerald-400">+14%</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">Low Load Routes</span>
                                        <span className="text-sm font-bold text-amber-500">5</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">Surge Pricing Active</span>
                                        <span className="text-sm font-bold text-white">12 routes</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Pricing Section */}
                    <div className="glass-card p-6 rounded-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-lg font-bold text-white leading-none mb-1">Dynamic Pricing Opportunities</h3>
                                <p className="text-xs text-slate-500 font-medium tracking-tight">AI-recommended price adjustments based on demand</p>
                            </div>
                            <span className="bg-amber-500/10 text-amber-500 text-[10px] font-black px-2 py-1 rounded-md border border-amber-500/20 uppercase tracking-tighter">4 Active</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {insights.slice(0, 4).map((item, i) => (
                                <div key={i} className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-all group">
                                    <div className="flex justify-between items-start mb-4">
                                        <h4 className="text-sm font-bold text-white leading-tight">{item.route_name.replace(' to ', ' → ')}</h4>
                                        <span className="bg-rose-500/20 text-rose-400 text-[8px] font-black px-1.5 py-0.5 rounded uppercase">Surge Demand</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Current</p>
                                            <p className="text-base font-bold text-white">₹{Math.round(item.average_price)}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Suggested</p>
                                            <p className="text-base font-bold text-emerald-400">
                                                ₹{typeof item.price_recommendation === 'string'
                                                    ? item.price_recommendation.match(/\d+/)?.[0] || Math.round(item.average_price * 1.1)
                                                    : Math.round(item.price_recommendation || item.average_price * 1.1)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-1 mb-6">
                                        <div className="flex justify-between text-[10px] font-bold">
                                            <span className="text-slate-500 uppercase">Potential Revenue Gap</span>
                                            <span className="text-cyan-400">₹45K</span>
                                        </div>
                                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full bg-cyan-500 w-[65%] shadow-[0_0_8px_rgba(6,182,212,0.5)]"></div>
                                        </div>
                                    </div>

                                    <button className="w-full py-2.5 rounded-xl bg-emerald-500 text-black text-xs font-black uppercase tracking-widest hover:bg-emerald-400 transition-all flex items-center justify-center gap-2">
                                        Apply Pricing
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
