import React, { useState } from 'react';
import {
    User, Mail, Shield, Bell, Key,
    Camera, LogOut, Save, CheckCircle2,
    Building2, MapPin, Phone
} from 'lucide-react';
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { useData } from "../context/DataContext";

export default function Settings() {
    const { sidebarCollapsed } = useData();
    const [saved, setSaved] = useState(false);
    const [profile, setProfile] = useState(() => {
        const storedRole = localStorage.getItem('userRole') || 'operator';
        let email = localStorage.getItem('userEmail');

        // Fallback emails if they didn't log in recently
        if (!email) {
            email = storedRole === 'ota' ? 'ota@travelflux.com' 
                  : storedRole === 'government' ? 'government@travelflux.com' 
                  : 'operator@travelagency.com';
        }

        // e.g. ota@travelflux.com -> OTA
        const rawName = email.split('@')[0];
        const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

        const profiles = {
            'ota': {
                name: formattedName,
                email: email,
                role: "OTA Partner Director",
                company: "TravelFlux Partner Network",
                location: "Global Node",
                phone: "+1 800 555 1234"
            },
            'government': {
                name: formattedName,
                email: email,
                role: "Transit Authority Director",
                company: "Department of Transportation",
                location: "State Capital",
                phone: "+91 1800 GOV 123"
            },
            'operator': {
                name: formattedName === 'Srm' || formattedName === 'Operator' ? 'Akash' : formattedName,
                email: email,
                role: "Senior Operations Director",
                company: "SRM Travels",
                location: "Chennai, Tamil Nadu",
                phone: "+91 9876543210"
            }
        };

        return profiles[storedRole] || profiles['operator'];
    });

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="flex bg-[#0b0e14] min-h-screen">
            <Sidebar />

            <main className={`flex-1 ${sidebarCollapsed ? 'ml-20' : 'ml-64'} min-w-0 transition-all duration-300`}>
                <TopBar />

                <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
                    {/* Header */}
                    <div>
                        <h2 className="text-2xl font-bold text-white">System Settings</h2>
                        <p className="text-slate-500 text-sm">Manage your profile, security preferences, and system notifications</p>
                    </div>

                    {/* Profile Section */}
                    <div className="glass-card rounded-2xl bg-white/5 border border-white/5 overflow-hidden">
                        <div className="h-32 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border-b border-white/5 relative">
                            <div className="absolute -bottom-12 left-8 group">
                                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 p-0.5 shadow-2xl">
                                    <div className="w-full h-full rounded-[14px] bg-[#0b0e14] overflow-hidden relative">
                                        <img
                                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random&size=200`}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                            <Camera className="text-white" size={20} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-16 pb-8 px-8">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h3 className="text-xl font-bold text-white">{profile.name}</h3>
                                    <p className="text-slate-500 text-sm font-medium">{profile.role}</p>
                                </div>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-[#0b0e14] font-black uppercase tracking-tighter text-xs rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                                >
                                    {saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
                                    {saved ? "Changes Saved" : "Update Profile"}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Full Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                            <input
                                                type="text"
                                                value={profile.name}
                                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                            <input
                                                type="email"
                                                value={profile.email}
                                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Phone Number</label>
                                        <div className="relative group">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                            <input
                                                type="text"
                                                value={profile.phone}
                                                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Organization</label>
                                        <div className="relative group">
                                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                            <input
                                                type="text"
                                                value={profile.company}
                                                onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Location</label>
                                        <div className="relative group">
                                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={16} />
                                            <input
                                                type="text"
                                                value={profile.location}
                                                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <button className="flex items-center gap-2 text-rose-500 hover:text-rose-400 transition-colors text-xs font-bold uppercase tracking-widest px-1">
                                            <LogOut size={16} />
                                            Sign out of all devices
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Security & Preferences Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Security */}
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5 space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                                    <Shield size={18} />
                                </div>
                                <h4 className="text-white font-bold">Account Security</h4>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                                    <div>
                                        <p className="text-white text-sm font-bold">Two-Factor Authentication</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-bold tracking-tight">Enabled via Authenticator App</p>
                                    </div>
                                    <div className="w-10 h-5 bg-emerald-500 rounded-full relative cursor-pointer">
                                        <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                                    </div>
                                </div>
                                <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all text-slate-400 hover:text-white">
                                    <div className="flex items-center gap-3">
                                        <Key size={16} />
                                        <p className="text-sm font-bold">Change Master Password</p>
                                    </div>
                                    <CheckCircle2 size={16} className="text-emerald-500" />
                                </button>
                            </div>
                        </div>

                        {/* Notifications */}
                        <div className="glass-card p-6 rounded-2xl bg-white/5 border border-white/5 space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                                    <Bell size={18} />
                                </div>
                                <h4 className="text-white font-bold">Notification Prefs</h4>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-slate-400 text-sm font-medium">Critical Demand Alerts</p>
                                    <div className="w-10 h-5 bg-emerald-500 rounded-full relative cursor-pointer">
                                        <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-slate-400 text-sm font-medium">Weekly Performance Reports</p>
                                    <div className="w-10 h-5 bg-white/10 rounded-full relative cursor-pointer">
                                        <div className="absolute left-1 top-1 w-3 h-3 bg-slate-500 rounded-full"></div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-slate-400 text-sm font-medium">Fleet Optimization Suggestions</p>
                                    <div className="w-10 h-5 bg-emerald-500 rounded-full relative cursor-pointer">
                                        <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
