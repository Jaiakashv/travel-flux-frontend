import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/OperatorDashboard";
import RoutesIntelligence from "./pages/RoutesIntelligence";
import Alerts from "./pages/Alerts";
import FleetPlanning from "./pages/FleetPlanning";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import OTADashboard from "./pages/OTADashboard";
import GovernmentDashboard from "./pages/GovernmentDashboard";
import PricingAlerts from "./pages/PricingAlerts";
import { DataProvider } from "./context/DataContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If allowedRoles is provided, check if the user's role is in the list
  if (allowedRoles && !allowedRoles.includes(userRole) && userRole !== 'admin') {
    if (userRole === 'ota') return <Navigate to="/ota" replace />;
    if (userRole === 'government') return <Navigate to="/gov" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <DataProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <ProtectedRoute>
              {localStorage.getItem('userRole') === 'ota'
                ? <Navigate to="/ota" replace />
                : localStorage.getItem('userRole') === 'government'
                  ? <Navigate to="/gov" replace />
                  : <Dashboard />}
            </ProtectedRoute>
          } />

          <Route path="/ota" element={
            <ProtectedRoute allowedRoles={['ota']}>
              <OTADashboard />
            </ProtectedRoute>
          } />

          <Route path="/gov" element={
            <ProtectedRoute allowedRoles={['government']}>
              <GovernmentDashboard />
            </ProtectedRoute>
          } />

          <Route path="/routes" element={
            <ProtectedRoute allowedRoles={['operator', 'government']}>
              <RoutesIntelligence />
            </ProtectedRoute>
          } />

          <Route path="/alerts" element={
            <ProtectedRoute allowedRoles={['operator', 'government']}>
              <Alerts />
            </ProtectedRoute>
          } />

          <Route path="/fleet" element={
            <ProtectedRoute allowedRoles={['operator']}>
              <FleetPlanning />
            </ProtectedRoute>
          } />

          <Route path="/pricing-alerts" element={
            <ProtectedRoute allowedRoles={['ota']}>
              <PricingAlerts />
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute allowedRoles={['operator', 'ota', 'government']}>
              <Analytics />
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute allowedRoles={['operator', 'ota', 'government']}>
              <Settings />
            </ProtectedRoute>
          } />

          {/* Redirect any other path to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </DataProvider>
  );
}

export default App;
