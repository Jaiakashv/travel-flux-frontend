import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle, ExternalLink } from 'lucide-react';

export default function SurgeAlertItem({ level, route, prob, message, timeRange, recommendation, isAcknowledged, onAcknowledge, routeName }) {
    const isCritical = level === 'CRITICAL';
    const navigate = useNavigate();

    const handleView = () => {
        // Navigate to fleet page with search query
        navigate(`/fleet?search=${encodeURIComponent(routeName)}`);
    };

    return (
        <div className={`p-5 rounded-2xl border transition-all duration-300 mb-4 last:mb-0 ${isCritical
            ? 'bg-rose-500/10 border-rose-500/20 shadow-lg shadow-rose-500/5'
            : 'bg-amber-500/10 border-amber-500/20 shadow-lg shadow-amber-500/5'
            }`}>
            {/* Top Header Section */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${isCritical ? 'bg-rose-500 text-white' : 'bg-amber-500 text-black'
                            }`}>
                            {level}
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-white text-sm">
                            <span>{route.cityName}</span>
                            <ArrowRight size={14} className="text-slate-500" />
                            <span>{route.destName}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>
                            {prob}% Probability
                        </span>
                        <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">•</span>
                        <span className="text-slate-500 text-[10px] font-bold uppercase">{timeRange}</span>
                    </div>
                </div>

                <button
                    onClick={handleView}
                    className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black px-3 py-1.5 rounded-lg border border-white/10 transition-all uppercase tracking-widest"
                >
                    <ExternalLink size={12} />
                    VIEW
                </button>
            </div>

            {/* Message and Recommendation */}
            <div className="space-y-4">
                <p className="text-slate-300 text-sm leading-relaxed font-medium">
                    {message}
                </p>

                <div className={`p-4 rounded-xl border ${isCritical ? 'bg-rose-500/5 border-rose-500/10' : 'bg-amber-500/5 border-amber-500/10'
                    }`}>
                    <p className={`text-[10px] font-black uppercase tracking-widest mb-1.5 ${isCritical ? 'text-rose-400' : 'text-amber-400'
                        }`}>
                        AI Recommendation
                    </p>
                    <p className="text-white text-xs font-semibold leading-relaxed">
                        {recommendation}
                    </p>
                </div>

                {/* Action Button */}
                <button
                    onClick={onAcknowledge}
                    disabled={isAcknowledged}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-all group ${isAcknowledged
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 cursor-default'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                        }`}
                >
                    {isAcknowledged ? (
                        <>
                            <CheckCircle size={14} className="text-emerald-400" />
                            <span className="text-[10px] font-black tracking-widest uppercase">Synced to Fleet</span>
                        </>
                    ) : (
                        <>
                            <CheckCircle size={14} className="group-hover:text-emerald-400 transition-colors" />
                            <span className="text-[10px] font-black tracking-widest uppercase text-xs">Acknowledge & Sync Fleet</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
