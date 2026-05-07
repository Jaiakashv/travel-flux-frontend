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
  Users,
  AlertTriangle,
  Activity,
  Route
} from 'lucide-react';

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import RouteIntelligenceCard from "../components/RouteIntelligenceCard";
import SurgeAlertItem from "../components/SurgeAlertItem";
import FleetRecommendationCard from "../components/FleetRecommendationCard";
import WeeklyHeatmap from "../components/WeeklyHeatmap";
import { useData } from "../context/DataContext";

export default function OperatorDashboard() {
  const { insights, loading, sidebarCollapsed, acknowledgedAlertIds, acknowledgeAlert } = useData();

  // Process alerts with stable IDs for acknowledgment tracking
  const processedAlerts = insights
    .filter(i => i.demand_level === 'HIGH' || i.demand_level === 'CRITICAL')
    .map(item => ({
      ...item,
      id: item._id || `${item.route_name}-${item.travel_date}-${item.predicted_filled_seats}`
    }));

  // Calculate dynamic stats
  const totalPassengers = insights.reduce(
    (sum, item) => sum + (Number(item.predicted_filled_seats) || 0),
    0
  );

  const activeAlerts = insights.filter(
    item => item.demand_level === "HIGH" || item.demand_level === "CRITICAL"
  ).length;

  const routesCount = insights.length;

  const utilization = routesCount > 0
    ? Math.round((totalPassengers / (routesCount * 3000)) * 100)
    : 0;

  const stats = {
    routes: routesCount,
    passengers: totalPassengers,
    alerts: activeAlerts,
    utilization: utilization > 100 ? 94 : utilization
  };

  // Process chart data: Group by date for a time-series view
  const getChartData = () => {
    if (!insights || insights.length === 0) return [];

    const groupedData = insights.reduce((acc, item) => {
      const date = new Date(item.travel_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!acc[date]) {
        acc[date] = { name: date, predicted: 0, actual: 0 };
      }
      acc[date].predicted += (Number(item.predicted_filled_seats) || 0);
      return acc;
    }, {});

    // Sort by date and add mock actuals for comparison
    return Object.values(groupedData)
      .sort((a, b) => new Date(a.name) - new Date(b.name))
      .map(item => ({
        ...item,
        actual: Math.round(item.predicted * 0.85) // Simulated actuals
      }));
  };

  const chartData = getChartData();

  const parseRoute = (routeName) => {
    if (!routeName) return { cityName: 'Unknown', destName: 'Unknown' };
    const parts = routeName.split('→').map(s => s.trim());
    if (parts.length < 2) {
      const fallbackParts = routeName.split(' to ').map(s => s.trim());
      return {
        cityName: fallbackParts[0] || 'Unknown',
        destName: fallbackParts[1] || 'Unknown'
      };
    }
    return {
      cityName: parts[0],
      destName: parts[1]
    };
  };

  // Helper to get color classes based on demand
  const getStatusColor = (level) => {
    switch (level) {
      case 'CRITICAL': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'HIGH': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'MEDIUM': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <div className="flex bg-[#0b0e14] min-h-screen">
      <Sidebar />

      <main className={`flex-1 ${sidebarCollapsed ? 'ml-20' : 'ml-64'} min-w-0 transition-all duration-300`}>
        <TopBar />

        <div className="p-8 space-y-8 animate-fade-in">
          {/* Header Section */}
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-white">TravelFlux Intelligence</h2>
            <p className="text-slate-500 text-sm">Real-time mobility data and demand forecasting</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Active Routes"
              value={loading ? "..." : stats.routes}
              subtext="Monitored corridors"
              icon={Route}
              trend="up"
              trendValue="12"
            />
            <StatCard
              title="Predicted Passengers"
              value={loading ? "..." : stats.passengers.toLocaleString()}
              subtext="Next 24 hours"
              icon={Users}
              trend="up"
              trendValue="8"
            />
            <StatCard
              title="Active Alerts"
              value={loading ? "..." : stats.alerts}
              subtext="Requiring attention"
              icon={AlertTriangle}
              trend="down"
              trendValue="4"
            />
            <StatCard
              title="Fleet Utilization"
              value={loading ? "..." : `${stats.utilization}%`}
              subtext="Average across fleet"
              icon={Activity}
              trend="up"
              trendValue="3"
            />
          </div>

          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-8 space-y-8">
              <div className="glass-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-bold text-white leading-none mb-1">Demand Forecast</h3>
                    <p className="text-xs text-slate-500 font-medium tracking-tight">Time-series predictive analysis</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Actual</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500 bg-opacity-50 border border-amber-500 border-dashed"></span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Predicted</span>
                    </div>
                  </div>
                </div>

                <div className="h-[300px] w-full mt-4 min-h-0 min-w-0">
                  {loading ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-medium">Crunching API Data...</div>
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.1} />
                            <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                          dy={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #ffffff10', borderRadius: '12px' }}
                          itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="actual"
                          stroke="#10b981"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#colorActual)"
                        />
                        <Area
                          type="monotone"
                          dataKey="predicted"
                          stroke="#fbbf24"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          fillOpacity={1}
                          fill="url(#colorPredicted)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500">Waiting for prediction data...</div>
                  )}
                </div>
              </div>

              <WeeklyHeatmap data={insights} />
            </div>

            <div className="col-span-12 lg:col-span-4 space-y-8">
              <div className="glass-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-amber-500" />
                    <h3 className="text-lg font-bold text-white">Surge Alerts</h3>
                  </div>
                  <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter">{stats.alerts} Active</span>
                </div>

                <div className="max-h-[400px] overflow-y-auto custom-scrollbar space-y-4 pr-1">
                  {loading ? (
                    <p className="text-slate-500 text-sm">Monitoring load thresholds...</p>
                  ) : processedAlerts.length > 0 ? (
                    processedAlerts.map((item) => (
                      <SurgeAlertItem
                        key={item.id}
                        level={item.demand_level}
                        route={parseRoute(item.route_name)}
                        prob={98}
                        message={item.recommendation}
                        timeRange={new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                        recommendation={`Automated fleet scaling initiated for ${item.route_name}.`}
                        isAcknowledged={acknowledgedAlertIds.includes(item.id)}
                        onAcknowledge={() => acknowledgeAlert(item.id)}
                        routeName={item.route_name}
                      />
                    ))
                  ) : (
                    <p className="text-slate-500 text-sm">All routes operating within normal parameters.</p>
                  )}
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Activity size={18} className="text-emerald-400" />
                    <h3 className="text-lg font-bold text-white">Fleet Strategy</h3>
                  </div>
                </div>

                <div className="max-h-[320px] overflow-y-auto custom-scrollbar space-y-4 pt-4 pr-1">
                  {loading ? (
                    <p className="text-slate-500 text-sm">Generating fleet suggestions...</p>
                  ) : insights.length > 0 ? (
                    insights.slice(0, 4).map((item, idx) => {
                      const capacity = item.capacity || 2000;
                      const predicted = item.predicted_filled_seats || 0;
                      const isHighDemand = item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL';

                      return (
                        <FleetRecommendationCard
                          key={idx}
                          route={item.route_name}
                          priority={item.demand_level.toLowerCase()}
                          currentFleet={Math.round(capacity / 50)} // Estimating based on capacity
                          recommended={isHighDemand ? Math.round((capacity / 50) * 1.5) : Math.round(capacity / 50)}
                          trend={isHighDemand ? 8 : 2}
                          date={new Date(item.travel_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                        />
                      );
                    })
                  ) : (
                    <p className="text-slate-500 text-sm">No routes available for strategy.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
