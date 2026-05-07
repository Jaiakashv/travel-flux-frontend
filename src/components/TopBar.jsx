import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Building2, Share2, Shield, Truck, AlertTriangle, Clock, ChevronRight } from 'lucide-react';
import { useData } from '../context/DataContext';

const ViewTab = ({ icon: Icon, label, active }) => (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-all ${active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
        <Icon size={16} />
        <span className="text-xs font-semibold">{label}</span>
    </div>
);

const NotificationItem = ({ alert, isUnread, onRead }) => {
    const isCritical = alert.demand_level === 'CRITICAL';
    return (
        <div
            className={`p-4 border-b border-white/5 hover:bg-white/[0.04] transition-all cursor-pointer group relative ${isUnread ? 'bg-white/[0.01]' : 'opacity-40'}`}
            onClick={onRead}
        >
            {isUnread && (
                <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse"></div>
            )}
            <div className={`flex gap-3 ${isUnread ? 'translate-x-1' : ''} transition-transform`}>
                <div className={`p-2 rounded-lg shrink-0 ${isCritical ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    <AlertTriangle size={16} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <p className={`text-[10px] font-black uppercase tracking-widest ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
                            {alert.demand_level} Surge
                        </p>
                        <span className="text-[10px] text-slate-500 font-medium">Just now</span>
                    </div>
                    <p className={`text-sm text-white font-bold mb-1 truncate ${isUnread ? '' : 'font-medium'}`}>{alert.route_name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold">
                        <Clock size={10} />
                        <span>Predicted: {alert.predicted_filled_seats} seats</span>
                    </div>
                </div>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors self-center" />
            </div>
        </div>
    );
};

export default function TopBar() {
    const { insights, readAlertIds, markAsRead } = useData();
    const [showNotifications, setShowNotifications] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();
    const currentUserRole = localStorage.getItem('userRole') || 'operator';
    const email = localStorage.getItem('userEmail');
    const profileName = email ? email.split('@')[0] : currentUserRole;

    // Role switcher logic
    const handleRoleSwitch = (role) => {
        localStorage.setItem('userRole', role);
        localStorage.setItem('isAuthenticated', 'true'); // Ensure auth persists
        
        switch(role) {
            case 'ota': navigate('/ota'); break;
            case 'government': navigate('/gov'); break;
            default: navigate('/'); break;
        }
    };

    // Get alerts and assign stable IDs for read tracking
    const allAlerts = insights
        .filter(item => item.demand_level === 'HIGH' || item.demand_level === 'CRITICAL')
        .map(item => ({
            ...item,
            id: item._id || `${item.route_name}-${item.travel_date}-${item.predicted_filled_seats}`
        }));

    const unreadCount = allAlerts.filter(a => !readAlertIds.includes(a.id)).length;
    const displayAlerts = allAlerts.slice(0, 5);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="h-20 flex items-center justify-between px-8 bg-[#0b0e14]/50 border-b border-white/5 backdrop-blur-md sticky top-0 z-40">
            <div className="flex items-center flex-1 max-w-xl">
                <div className="relative w-full group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search routes, predictions, alerts..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/40 transition-all font-medium"
                    />
                </div>
            </div>

            <div className="flex items-center gap-8">
                {/* Current Context Display */}
                <div className="flex items-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-2xl shadow-lg shadow-emerald-500/5 backdrop-blur-md transition-all">
                    {currentUserRole === 'ota' ? (
                        <div className="flex items-center gap-2.5">
                            <Share2 size={18} className="text-emerald-400" />
                            <span className="text-xs font-black uppercase tracking-widest">OTA Partner Dashboard</span>
                        </div>
                    ) : currentUserRole === 'government' ? (
                        <div className="flex items-center gap-2.5">
                            <Shield size={18} className="text-emerald-400" />
                            <span className="text-xs font-black uppercase tracking-widest">Government Analytics Dashboard</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2.5">
                            <Building2 size={18} className="text-emerald-400" />
                            <span className="text-xs font-black uppercase tracking-widest">Operator Intelligence Grid</span>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4 border-l border-white/10 pl-8 relative" ref={dropdownRef}>
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`relative p-2.5 transition-all rounded-xl ${showNotifications ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-white bg-white/5 border border-white/5'}`}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-[#0b0e14] shadow-lg">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                        <div className="absolute top-full right-0 mt-3 w-80 bg-[#151b2b] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50 backdrop-blur-xl">
                            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.03]">
                                <h4 className="text-sm font-bold text-white uppercase tracking-tight font-outfit">Demand Alerts</h4>
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    <span className="text-[10px] font-black text-emerald-400 uppercase">Live</span>
                                </div>
                            </div>

                            <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                                {displayAlerts.length > 0 ? (
                                    displayAlerts.map((alert) => (
                                        <NotificationItem
                                            key={alert.id}
                                            alert={alert}
                                            isUnread={!readAlertIds.includes(alert.id)}
                                            onRead={() => markAsRead(alert.id)}
                                        />
                                    ))
                                ) : (
                                    <div className="p-10 text-center">
                                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                                            <Bell size={20} className="text-slate-600 opacity-40" />
                                        </div>
                                        <p className="text-slate-400 text-sm font-bold">Everything looks clear</p>
                                        <p className="text-slate-500 text-[10px] mt-1 uppercase font-black">No active surges detected</p>
                                    </div>
                                )}
                            </div>

                            {displayAlerts.length > 0 && (
                                <Link
                                    to="/alerts"
                                    onClick={() => setShowNotifications(false)}
                                    className="block p-4 text-center text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:bg-emerald-500 hover:text-[#0b0e14] transition-all bg-emerald-500/5 border-t border-white/5"
                                >
                                    View Monitoring Station
                                </Link>
                            )}
                        </div>
                    )}

                    <Link to="/settings" className="flex items-center gap-3 pl-2 cursor-pointer group">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-[2px] shadow-lg shadow-emerald-500/10 group-hover:scale-105 transition-all">
                            <div className="w-full h-full rounded-[14px] overflow-hidden bg-[#0b0e14] border border-white/10">
                                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profileName)}&background=random&color=fff&bold=true`} alt="Profile" className="w-full h-full object-cover" />
                            </div>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
}

