import { Bell, Search, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const TITLES = {
  '/dashboard': ['Dashboard', 'Inventory intelligence, stock risk, and expiry monitoring'],
  '/inventory': ['Inventory', 'Medicine batches, suppliers, stock levels, and rack locations'],
  '/inventory/new': ['Add Medicine Batch', 'Register stock with expiry and reorder intelligence'],
  '/expiry-alerts': ['Expiry Alerts', 'Expired and near-expiry batch monitoring'],
  '/low-stock': ['Low Stock Alerts', 'Critical medicines and suggested reorder quantities'],
  '/damaged-stock': ['Damaged / Expired Stock', 'Track disposal, returns, and stock loss value'],
  '/analytics': ['Analytics', 'Category, supplier, expiry, and value insights'],
  '/settings': ['Settings', 'Admin profile and application information'],
};

export default function Topbar() {
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || (pathname.startsWith('/inventory/') ? ['Medicine Details', 'Batch profile, expiry countdown, and recommended action'] : ['PharmaFlow AI', '']);
  const user = JSON.parse(localStorage.getItem('pharmaflow_user') || '{}');

  return (
    <header className="shrink-0 border-b border-cyan-100/10 bg-[#061424]/82 backdrop-blur-xl px-4 md:px-8 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-black tracking-tight">{title}</h1>
        <p className="text-xs text-cyan-100/50 mt-1">{subtitle}</p>
      </div>
      <div className="hidden sm:flex items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-100/40" />
          <input className="control pl-9 w-56" placeholder="Search medicines..." />
        </div>
        <button className="icon-button"><Bell size={16} /></button>
        <div className="flex items-center gap-2 rounded-2xl border border-cyan-100/10 bg-white/[0.055] px-3 py-2">
          <div className="h-8 w-8 rounded-xl bg-emerald-400/15 text-emerald-200 grid place-items-center"><ShieldCheck size={16} /></div>
          <div className="text-xs">
            <div className="font-bold">{user.name || 'Pharma Admin'}</div>
            <div className="text-cyan-100/45">{user.role || 'admin'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
