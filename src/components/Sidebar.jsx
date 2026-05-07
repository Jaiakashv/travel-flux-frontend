import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Map,
    AlertTriangle,
    Bus,
    BarChart3,
    Settings,
    ChevronLeft,
    LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SidebarLink = ({ to, icon: Icon, label, badge, collapsed }) => (
    <NavLink
        to={to}
        title={collapsed ? label : ""}
        className={({ isActive }) =>
            `flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-3 cursor-pointer transition-all duration-300 group ${isActive
                ? 'text-emerald-400 bg-emerald-400/10 border-r-2 border-emerald-400'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`
        }
    >
        <div className="flex items-center gap-3">
            <Icon size={20} className="transition-colors group-hover:text-white shrink-0" />
            {!collapsed && <span className="font-medium whitespace-nowrap overflow-hidden">{label}</span>}
        </div>
        {!collapsed && badge && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {badge}
            </span>
        )}
        {collapsed && badge && (
            <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></div>
        )}
    </NavLink>
);

import { useData } from '../context/DataContext';

export default function Sidebar() {
    const { insights, sidebarCollapsed, setSidebarCollapsed } = useData();
    const navigate = useNavigate();
    const userRole = localStorage.getItem('userRole') || 'operator';
    const alertCount = insights.filter(item => item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL').length;

    const handleLogout = () => {
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('userRole');
        navigate('/login');
    };

    return (
        <div className={`${sidebarCollapsed ? 'w-20' : 'w-64'} h-screen bg-[#0f121a] border-r border-white/5 flex flex-col fixed left-0 top-0 z-50 transition-all duration-300 overflow-hidden`}>
            <div className={`p-6 flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
                    <Bus className="text-white" size={24} />
                </div>
                {!sidebarCollapsed && (
                    <div className="animate-in fade-in duration-300">
                        <h1 className="text-xl font-bold tracking-tight text-white leading-none">TravelFlux</h1>
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest mt-1">Mobility Intelligence</p>
                    </div>
                )}
            </div>

            <nav className="flex-1 mt-4">
                {/* Home/Dashboard is context-aware based on role */}
                <SidebarLink
                    to={userRole === 'ota' ? '/ota' : userRole === 'government' ? '/gov' : '/'}
                    icon={LayoutDashboard}
                    label="Overview"
                    collapsed={sidebarCollapsed}
                />

                {userRole === 'ota' ? (
                    <SidebarLink to="/pricing-alerts" icon={AlertTriangle} label="Pricing Alerts" collapsed={sidebarCollapsed} />
                ) : userRole === 'government' ? (
                    <>
                        <SidebarLink to="/routes" icon={Map} label="Corridors" collapsed={sidebarCollapsed} />
                        <SidebarLink to="/alerts" icon={AlertTriangle} label="Alerts" badge={alertCount > 0 ? alertCount.toString() : null} collapsed={sidebarCollapsed} />
                    </>
                ) : (
                    <>
                        <SidebarLink to="/routes" icon={Map} label="Routes" collapsed={sidebarCollapsed} />
                        <SidebarLink to="/alerts" icon={AlertTriangle} label="Alerts" badge={alertCount > 0 ? alertCount.toString() : null} collapsed={sidebarCollapsed} />
                        <SidebarLink to="/fleet" icon={Bus} label="Fleet Planning" collapsed={sidebarCollapsed} />
                    </>
                )}

                <SidebarLink to="/analytics" icon={BarChart3} label="Analytics" collapsed={sidebarCollapsed} />
                <SidebarLink to="/settings" icon={Settings} label="Settings" collapsed={sidebarCollapsed} />
            </nav>

            <div className="p-4 border-t border-white/5 space-y-2">
                <button
                    onClick={handleLogout}
                    className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-2'} text-red-400/70 hover:text-red-400 transition-colors text-sm font-medium px-4 py-2 w-full hover:bg-red-400/5 rounded-lg`}
                >
                    <LogOut size={18} />
                    {!sidebarCollapsed && <span>Logout</span>}
                </button>

                <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-2'} text-slate-500 hover:text-white transition-colors text-sm font-medium px-4 py-2 w-full`}
                >
                    <ChevronLeft size={18} className={`transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
                    {!sidebarCollapsed && <span>Collapse</span>}
                </button>
            </div>
        </div>
    );
}
