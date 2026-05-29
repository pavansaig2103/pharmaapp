import { NavLink, useNavigate } from 'react-router-dom';
import { HeartPulse, LogOut, Pill } from 'lucide-react';
import { NAV } from './navItems';

export default function Sidebar() {
  const navigate = useNavigate();
  function logout() {
    localStorage.removeItem('pharmaflow_token');
    localStorage.removeItem('pharmaflow_user');
    navigate('/');
  }

  return (
    <aside className="hidden md:flex w-72 shrink-0 flex-col border-r border-cyan-100/10 bg-[#04111d]/74 backdrop-blur-2xl">
      <div className="p-6 border-b border-cyan-100/10">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Pill size={24} className="text-slate-950" />
          </div>
          <div>
            <div className="text-xl font-black tracking-tight">PharmaFlow AI</div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-cyan-200/60">Inventory ERP</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-2 overflow-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4">
        <div className="glass-card p-4 mb-4">
          <div className="flex items-center gap-2 text-sm font-black text-cyan-100"><HeartPulse size={16} /> Inventory Health</div>
          <div className="h-2 rounded-full bg-slate-950/70 overflow-hidden mt-3"><div className="h-full w-[84%] bg-gradient-to-r from-cyan-400 to-emerald-400" /></div>
          <div className="mt-2 text-xs text-cyan-100/60">84% controlled stock profile</div>
        </div>
        <button onClick={logout} className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-300/20 px-3 py-2 text-sm text-red-200 hover:bg-red-500/10">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}
