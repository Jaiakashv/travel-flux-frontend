import React, { useState } from "react";
import {
    BarChart, Bar,
    AreaChart, Area,
    XAxis, YAxis,
    CartesianGrid, Tooltip,
    ResponsiveContainer,
    PieChart, Pie, Cell,
    Legend
} from "recharts";
import { BarChart3, TrendingUp, Users, Calendar, Filter, Download } from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { useData } from "../context/DataContext";

const COLORS = ['#10b981', '#fbbf24', '#f43f5e', '#6366f1', '#06b6d4'];

export default function Analytics() {
    const { insights, loading, sidebarCollapsed } = useData();

    // Process Time Series Data (Predicted vs Date)
    const getTimeSeriesData = () => {
        const grouped = insights.reduce((acc, item) => {
            const date = new Date(item.travel_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (!acc[date]) acc[date] = { name: date, passengers: 0 };
            acc[date].passengers += Number(item.predicted_filled_seats) || 0;
            return acc;
        }, {});
        return Object.values(grouped).sort((a, b) => new Date(a.name) - new Date(b.name));
    };

    // Process Route Comparison Data (Top unique routes)
    const getRouteData = () => {
        // Group by route name to ensure unique entries
        const uniqueRoutes = insights.reduce((acc, item) => {
            const shortName = item.route_name.split(' to ')[0] || item.route_name.split('→')[0];
            if (!acc[shortName] || item.predicted_filled_seats > acc[shortName]) {
                acc[shortName] = item.predicted_filled_seats;
            }
            return acc;
        }, {});

        return Object.entries(uniqueRoutes)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    };

    // Process Demand Distribution for Pie Chart
    const getDemandDistribution = () => {
        const counts = insights.reduce((acc, item) => {
            acc[item.demand_level] = (acc[item.demand_level] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    };

    const downloadCSV = () => {
        if (insights.length === 0) return;

        // Define CSV headers
        const headers = ["Route Name", "Travel Date", "Predicted Seats", "Demand Level", "Recommendation"];

        // Map data to rows
        const rows = insights.map(item => [
            `"${item.route_name}"`,
            `"${new Date(item.travel_date).toLocaleDateString()}"`,
            item.predicted_filled_seats,
            `"${item.demand_level}"`,
            `"${item.recommendation?.replace(/"/g, '""') || ''}"`
        ]);

        // Combine into CSV string
        const csvContent = [
            headers.join(","),
            ...rows.map(r => r.join(","))
        ].join("\n");

        // Create blob and trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);

        link.setAttribute("href", url);
        link.setAttribute("download", `travelflux-analytics-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex bg-[#0b0e14] min-h-screen">
            <Sidebar />

            <main className={`flex-1 ${sidebarCollapsed ? 'ml-20' : 'ml-64'} min-w-0 transition-all duration-300`}>
                <TopBar />

                <div className="p-8 space-y-8 animate-fade-in">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <BarChart3 className="text-emerald-400" size={20} />
                                </div>
                                <h2 className="text-2xl font-bold text-white">Advanced Analytics</h2>
                            </div>
                            <p className="text-slate-500 text-sm">Comprehensive demand forecasting and operational performance metrics</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={downloadCSV}
                                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400 hover:text-white transition-all disabled:opacity-50"
                                disabled={loading || insights.length === 0}
                            >
                                <Download size={16} />
                                Export CSV
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm text-emerald-400 hover:bg-emerald-500/20 transition-all font-bold">
                                <Calendar size={16} />
                                Last 7 Days
                            </button>
                        </div>
                    </div>

                    {/* Quick Insight Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                                    <Users size={18} />
                                </div>
                                <span className="text-[10px] font-black text-emerald-400 uppercase bg-emerald-400/10 px-2 py-0.5 rounded">+12.5%</span>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Total Predicted Volume</p>
                            <h3 className="text-2xl font-bold text-white">
                                {loading ? "..." : insights.reduce((s, i) => s + (Number(i.predicted_filled_seats) || 0), 0).toLocaleString()}
                            </h3>
                        </div>

                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                                    <TrendingUp size={18} />
                                </div>
                                <span className="text-[10px] font-black text-amber-400 uppercase bg-amber-400/10 px-2 py-0.5 rounded">High Growth</span>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Peak Demand Score</p>
                            <h3 className="text-2xl font-bold text-white">{loading ? "..." : Math.max(...insights.map(i => i.predicted_filled_seats || 0))}</h3>
                        </div>

                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                                    <Filter size={18} />
                                </div>
                                <span className="text-[10px] font-black text-indigo-400 uppercase bg-indigo-400/10 px-2 py-0.5 rounded">Analyzed</span>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Total Routes Analyzed</p>
                            <h3 className="text-2xl font-bold text-white">{loading ? "..." : insights.length}</h3>
                        </div>
                    </div>

                    {/* Main Graphs Grid */}
                    <div className="grid grid-cols-12 gap-8">
                        {/* Time Series Area Chart */}
                        <div className="col-span-12 lg:col-span-8 glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-6">Volume Forecast Trend</h3>
                            <div className="h-[350px] w-full min-h-0 min-w-0">
                                {loading ? (
                                    <div className="w-full h-full animate-pulse bg-white/5 rounded-xl"></div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={getTimeSeriesData()}>
                                            <defs>
                                                <linearGradient id="colorPass" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                            <XAxis
                                                dataKey="name"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                            />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                                itemStyle={{ color: '#fff', fontSize: '12px' }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="passengers"
                                                stroke="#10b981"
                                                strokeWidth={3}
                                                fillOpacity={1}
                                                fill="url(#colorPass)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>

                        {/* Demand Distribution Pie Chart */}
                        <div className="col-span-12 lg:col-span-4 glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-6">Demand Distribution</h3>
                            <div className="h-[350px] w-full flex flex-col items-center justify-center min-h-0 min-w-0">
                                {loading ? (
                                    <div className="w-full h-full animate-pulse bg-white/5 rounded-xl"></div>
                                ) : (
                                    <>
                                        <ResponsiveContainer width="100%" height="80%">
                                            <PieChart>
                                                <Pie
                                                    data={getDemandDistribution()}
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {getDemandDistribution().map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.05)" />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="grid grid-cols-2 gap-4 mt-4 w-full px-4">
                                            {getDemandDistribution().map((entry, index) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{entry.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Route Comparison Bar Chart */}
                        <div className="col-span-12 glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-6">Top Performing Corridors</h3>
                            <div className="h-[300px] w-full min-h-0 min-w-0">
                                {loading ? (
                                    <div className="w-full h-full animate-pulse bg-white/5 rounded-xl"></div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={getRouteData()}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                            <XAxis
                                                dataKey="name"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                            />
                                            <YAxis
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                            />
                                            <Tooltip
                                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                            />
                                            <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                                                {getRouteData().map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
