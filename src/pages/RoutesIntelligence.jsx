import React, { useState } from "react";
import { Route, Map, Search, Filter } from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import RouteIntelligenceCard from "../components/RouteIntelligenceCard";
import { useData } from "../context/DataContext";

export default function RoutesIntelligence() {
    const { insights, loading, sidebarCollapsed } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("ALL");
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const userRole = localStorage.getItem('userRole') || 'operator';

    const filteredInsights = insights.filter(item => {
        const matchesSearch = item.route_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = selectedFilter === "ALL" || item.demand_level === selectedFilter;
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
                            <h2 className="text-2xl font-bold text-white">Route Intelligence</h2>
                            <p className="text-slate-500 text-sm">Detailed demand analysis and performance metrics for all monitored corridors</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search routes..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all w-64"
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors text-xs font-bold"
                                    >
                                        CLEAR
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                                    className={`p-2.5 rounded-xl border transition-all ${isFilterOpen || selectedFilter !== "ALL" ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'}`}
                                >
                                    <Filter size={18} />
                                </button>

                                {isFilterOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)}></div>
                                        <div className="absolute right-0 mt-2 w-48 bg-[#1e293b] border border-white/10 rounded-xl shadow-2xl py-2 z-50">
                                            <div className="px-4 py-1.5 mb-1 border-b border-white/5">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">Demand Level</span>
                                            </div>
                                            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => (
                                                <button
                                                    key={level}
                                                    onClick={() => {
                                                        setSelectedFilter(level);
                                                        setIsFilterOpen(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-2 text-sm transition-colors ${selectedFilter === level ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                                                >
                                                    {level === 'ALL' ? 'All Demands' : `${level.charAt(0) + level.slice(1).toLowerCase()} Demand`}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats Grid can go here if needed, but for now let's focus on the cards */}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
                            ))
                        ) : (
                            filteredInsights.map((item, idx) => (
                                <RouteIntelligenceCard
                                    key={idx}
                                    route={item.route_name}
                                    distance="Express Corridor"
                                    time="Standard Link"
                                    demandScore={item.predicted_filled_seats}
                                    suggestedPrice={item.suggested_price}
                                    congestionScore={Math.round(parseFloat(item.fill_rate || 0))}
                                    surgeProb={item.demand_level === 'HIGH' ? 88 : item.demand_level === 'MEDIUM' ? 42 : 15}
                                    confidence={95}
                                    trend={item.demand_level === 'HIGH' ? 12 : -4}
                                    status={item.demand_level}
                                    userRole={userRole}
                                />
                            ))
                        )}
                    </div>

                    {filteredInsights.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                                <Route size={32} className="text-slate-600" />
                            </div>
                            <h3 className="text-white font-bold text-lg">No routes found</h3>
                            <p className="text-slate-500 max-w-xs mx-auto">We couldn't find any route intelligence data at the moment.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
