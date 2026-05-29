import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import AddMedicine from './pages/AddMedicine';
import MedicineDetails from './pages/MedicineDetails';
import ExpiryAlerts from './pages/ExpiryAlerts';
import LowStockAlerts from './pages/LowStockAlerts';
import DamagedStock from './pages/DamagedStock';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function Protected({ children }) {
  return localStorage.getItem('pharmaflow_token') ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<Protected><AppLayout /></Protected>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/inventory/new" element={<AddMedicine />} />
          <Route path="/inventory/:id" element={<MedicineDetails />} />
          <Route path="/expiry-alerts" element={<ExpiryAlerts />} />
          <Route path="/low-stock" element={<LowStockAlerts />} />
          <Route path="/damaged-stock" element={<DamagedStock />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
