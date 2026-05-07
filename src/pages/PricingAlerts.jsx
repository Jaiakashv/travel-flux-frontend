import React, { useState } from "react";
import { Tag, Bell, Search, RotateCcw } from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import PriceAlertItem from "../components/PriceAlertItem";
import { useData } from "../context/DataContext";

export default function PricingAlerts() {
    const { insights, loading, refreshData, sidebarCollapsed, acknowledgedAlertIds, acknowledgeAlert } = useData();
    const [searchTerm, setSearchTerm] = useState("");

    // OTA alerts are focused on routes with price recommendations
    const alerts = insights
        .filter(item => item.price_recommendation && item.price_recommendation !== 'Normal demand')
        .map(item => ({
            ...item,
            id: item._id || `${item.route_name}-${item.travel_date}-${item.predicted_filled_seats}-price`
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

    const extractPrice = (text) => {
        if (!text) return 0;
        const match = text.match(/\d+/);
        return match ? parseInt(match[0]) : 0;
    };

    const filteredAlerts = alerts.filter(item => {
        return item.route_name.toLowerCase().includes(searchTerm.toLowerCase());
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
                                    <Tag className="text-emerald-500" size={20} />
                                </div>
                                <h2 className="text-2xl font-bold text-white">Pricing Intelligence</h2>
                            </div>
                            <p className="text-slate-500 text-sm">AI-driven price optimization suggestions based on real-time demand patterns</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search pricing alerts..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all w-64"
                                />
                            </div>
                            <button
                                onClick={refreshData}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                                title="Refresh Recommendations"
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Alerts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {loading ? (
                            Array(4).fill(0).map((_, i) => (
                                <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
                            ))
                        ) : (
                            filteredAlerts.map((item) => (
                                <PriceAlertItem
                                    key={item.id}
                                    level={item.demand_level}
                                    route={parseRoute(item.route_name)}
                                    currentPrice={Number(item.average_price) || 0}
                                    suggestedPrice={extractPrice(item.price_recommendation)}
                                    message={item.recommendation}
                                    timeRange={new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                    isApplied={acknowledgedAlertIds.includes(item.id)}
                                    onApply={() => acknowledgeAlert(item.id)}
                                />
                            ))
                        )}
                    </div>

                    {filteredAlerts.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/5 rounded-3xl border border-white/5">
                            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
                                <Bell size={32} className="text-emerald-500" />
                            </div>
                            <h3 className="text-white font-bold text-lg">No Pricing Opportunities</h3>
                            <p className="text-slate-500 max-w-xs mx-auto">Market prices are currently optimal. We'll alert you when a revenue boost is available.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
