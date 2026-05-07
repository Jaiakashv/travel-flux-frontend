import React, { useState, useEffect } from "react";
import { useLocation } from 'react-router-dom';
import { Bus, Search, Filter, RotateCcw, TrendingUp, Info } from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import FleetRecommendationCard from "../components/FleetRecommendationCard";
import { useData } from "../context/DataContext";

export default function FleetPlanning() {
    const { insights, loading, refreshData, sidebarCollapsed } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("ALL");
    const location = useLocation();

    // Handle deep-link search from alerts
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const searchPath = params.get('search');
        if (searchPath) {
            setSearchTerm(decodeURIComponent(searchPath));
        }
    }, [location]);

    const filteredInsights = insights.filter(item => {
        const matchesSearch = item.route_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === "ALL" || item.demand_level === filter;
        return matchesSearch && matchesFilter;
    });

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
                                    <Bus className="text-emerald-500" size={20} />
                                </div>
                                <h2 className="text-2xl font-bold text-white">Fleet Planning</h2>
                            </div>
                            <p className="text-slate-500 text-sm">Strategic vehicle allocation based on predicted corridor load</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search specific corridors..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all w-64"
                                />
                            </div>
                            <button
                                onClick={refreshData}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Planning Overview Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Total Deployments</p>
                            <h3 className="text-2xl font-bold text-white mb-1">{loading ? '...' : (filteredInsights.length * 10).toLocaleString()}</h3>
                            <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                                <TrendingUp size={12} />
                                Across monitored routes
                            </p>
                        </div>
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Expansion Required</p>
                            <h3 className="text-2xl font-bold text-white mb-1">{loading ? '...' : filteredInsights.filter(i => i.demand_level === 'HIGH' || i.demand_level === 'CRITICAL').length}</h3>
                            <p className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                                <Info size={12} />
                                Priority corridors
                            </p>
                        </div>
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Fleet Efficiency</p>
                            <h3 className="text-2xl font-bold text-white mb-1">94.2%</h3>
                            <p className="text-[10px] text-slate-500 font-bold">Optimized for current demand</p>
                        </div>
                    </div>

                    {/* Navigation Pills */}
                    <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl w-fit">
                        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => (
                            <button
                                key={level}
                                onClick={() => setFilter(level)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === level ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                            >
                                {level.charAt(0) + level.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>

                    {/* Fleet Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
                            ))
                        ) : (
                            filteredInsights.map((item, idx) => (
                                <div key={idx} className="glass-card rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all p-2">
                                    <FleetRecommendationCard
                                        route={item.route_name}
                                        priority={item.demand_level.toLowerCase()}
                                        currentFleet={10 + (idx % 5)}
                                        recommended={item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL' ? 15 + (idx % 3) : 10 + (idx % 5)}
                                        trend={item.demand_level === 'HIGH' ? 5 : 2}
                                        date={new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                    />
                                    <div className="px-4 pb-4">
                                        <button className="w-full py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-tighter transition-all">
                                            Execute Deployment Plan
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {filteredInsights.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                                <Bus size={32} className="text-slate-600" />
                            </div>
                            <h3 className="text-white font-bold text-lg">No corridors found</h3>
                            <p className="text-slate-500 max-w-xs mx-auto">Try adjusting your search or filter settings.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
