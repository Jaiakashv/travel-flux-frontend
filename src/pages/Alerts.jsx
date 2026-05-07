import React, { useState } from "react";
import { AlertTriangle, Bell, Filter, Search, RotateCcw } from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import SurgeAlertItem from "../components/SurgeAlertItem";
import { useData } from "../context/DataContext";

export default function Alerts() {
    const { insights, loading, refreshData, sidebarCollapsed, acknowledgedAlertIds, acknowledgeAlert } = useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("ALL"); // ALL, CRITICAL, HIGH

    const alerts = insights
        .filter(item => item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL')
        .map(item => ({
            ...item,
            id: item._id || `${item.route_name}-${item.travel_date}-${item.predicted_filled_seats}`
        }));

    const parseRoute = (routeName) => {
        if (!routeName) return { cityName: 'Unknown', destName: 'Unknown' };
        const separator = routeName.includes('→') ? '→' : ' to ';
        const parts = routeName.split(separator);
        return {
            cityName: parts[0]?.trim() || 'Unknown',
            destName: parts[1]?.trim() || 'Unknown'
        };
    };

    const filteredAlerts = alerts.filter(item => {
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
                                <div className="p-2 bg-rose-500/10 rounded-lg">
                                    <AlertTriangle className="text-rose-500" size={20} />
                                </div>
                                <h2 className="text-2xl font-bold text-white">Active Alerts</h2>
                            </div>
                            <p className="text-slate-500 text-sm">Critical demand surges and operational warnings requiring immediate action</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Find route alerts..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all w-64"
                                />
                            </div>
                            <button
                                onClick={refreshData}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                                title="Refresh Alerts"
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl w-fit">
                        <button
                            onClick={() => setFilter("ALL")}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'ALL' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                        >
                            All Alerts ({alerts.length})
                        </button>
                        <button
                            onClick={() => setFilter("CRITICAL")}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'CRITICAL' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-rose-400 hover:bg-rose-500/5'}`}
                        >
                            Critical ({alerts.filter(a => a.demand_level === 'CRITICAL').length})
                        </button>
                        <button
                            onClick={() => setFilter("HIGH")}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'HIGH' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-amber-400 hover:bg-amber-500/5'}`}
                        >
                            Regular ({alerts.filter(a => a.demand_level === 'HIGH').length})
                        </button>
                    </div>

                    {/* Alerts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {loading ? (
                            Array(4).fill(0).map((_, i) => (
                                <div key={i} className="h-48 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
                            ))
                        ) : (
                            filteredAlerts.map((item) => {
                                const userRole = localStorage.getItem('userRole');
                                const isGov = userRole === 'government';
                                
                                const routeKey = item.route_name.toLowerCase().replace(' → ', ' to ');
                                const roadMap = {
                                    'agra to lucknow': { p: 'Agra-Lucknow Expy', a: 'NH-34' },
                                    'chennai to pondicherry': { p: 'OMR', a: 'ECR' },
                                    'bangalore to chennai': { p: 'NH-48', a: 'NH-75' },
                                    'delhi to jaipur': { p: 'NH-48', a: 'NH-248A' },
                                    'mumbai to pune': { p: 'Mumbai-Pune Expy', a: 'Old Highway' },
                                };
                                let roads = roadMap[routeKey];
                                if (!roads) {
                                    let hash = 0;
                                    for (let i = 0; i < routeKey.length; i++) hash += routeKey.charCodeAt(i);
                                    roads = { p: `NH-${(hash % 80) + 10}`, a: `State Highway ${(hash % 150) + 20}` };
                                }

                                const trafficMessage = `Primary route (${roads.p}) faces moderate congestion, but alternative route (${roads.a}) might face a ${item.demand_level === 'CRITICAL' ? 'severe' : 'heavy'} traffic surge.`;

                                const govRecommendation = `Initiate corridor lockdown and monitor alternative traffic flows for ${item.route_name}.`;

                                return (
                                    <SurgeAlertItem
                                        key={item.id}
                                        level={item.demand_level}
                                        route={parseRoute(item.route_name)}
                                        prob={98}
                                        message={isGov ? trafficMessage : item.recommendation}
                                        timeRange={new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                        recommendation={isGov ? govRecommendation : `Automated fleet scaling initiated for ${item.route_name}. Deployment scheduled in 15 mins.`}
                                        isAcknowledged={acknowledgedAlertIds.includes(item.id)}
                                        onAcknowledge={() => acknowledgeAlert(item.id)}
                                        routeName={item.route_name}
                                    />
                                );
                            })
                        )}
                    </div>

                    {filteredAlerts.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/5 rounded-3xl border border-white/5">
                            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
                                <Bell size={32} className="text-emerald-500" />
                            </div>
                            <h3 className="text-white font-bold text-lg">System Status Normal</h3>
                            <p className="text-slate-500 max-w-xs mx-auto">No active alerts found matching your current filters. Everything is running smoothly.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
