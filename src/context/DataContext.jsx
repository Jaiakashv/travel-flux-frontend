import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const DataContext = createContext();

const API = `${import.meta.env.VITE_API_URL}/predictions/insights`;
const CACHE_TIME = 5 * 60 * 1000; // 5 minutes cache

export const DataProvider = ({ children }) => {
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(false);
    const [lastFetched, setLastFetched] = useState(null);
    const [error, setError] = useState(null);

    const fetchInsights = async (force = false) => {
        const now = Date.now();

        // Return cached data if it's fresh enough and not forced
        if (!force && lastFetched && (now - lastFetched < CACHE_TIME) && insights.length > 0) {
            return;
        }

        setLoading(true);
        try {
            const res = await axios.get(API);

            setInsights(res.data);
            setLastFetched(now);
            setError(null);
        } catch (err) {
            console.error("API Fetch Error:", err);
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInsights();
    }, []);

    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [readAlertIds, setReadAlertIds] = useState(() => {
        const saved = localStorage.getItem('travelflux_read_alerts');
        return saved ? JSON.parse(saved) : [];
    });
    const [acknowledgedAlertIds, setAcknowledgedAlertIds] = useState(() => {
        const saved = localStorage.getItem('travelflux_acknowledged_alerts');
        return saved ? JSON.parse(saved) : [];
    });

    const markAsRead = (id) => {
        if (!readAlertIds.includes(id)) {
            const updated = [...readAlertIds, id];
            setReadAlertIds(updated);
            localStorage.setItem('travelflux_read_alerts', JSON.stringify(updated));
        }
    };

    const acknowledgeAlert = (id) => {
        if (!acknowledgedAlertIds.includes(id)) {
            const updated = [...acknowledgedAlertIds, id];
            setAcknowledgedAlertIds(updated);
            localStorage.setItem('travelflux_acknowledged_alerts', JSON.stringify(updated));
        }
    };

    return (
        <DataContext.Provider value={{
            insights,
            loading,
            error,
            refreshData: () => fetchInsights(true),
            lastFetched,
            sidebarCollapsed,
            setSidebarCollapsed,
            readAlertIds,
            markAsRead,
            acknowledgedAlertIds,
            acknowledgeAlert
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error("useData must be used within a DataProvider");
    }
    return context;
};
