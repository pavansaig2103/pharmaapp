import { NavLink } from 'react-router-dom';
import { NAV } from './navItems';

const MOBILE_NAV = NAV.filter(item => ['/dashboard', '/inventory', '/inventory/new', '/expiry-alerts', '/low-stock'].includes(item.to));

export default function MobileNav() {
  return (
    <nav className="md:hidden shrink-0 border-t border-cyan-100/10 bg-[#04111d]/95 px-2 py-2 backdrop-blur-2xl">
      <div className="grid grid-cols-5 gap-1">
        {MOBILE_NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`} aria-label={label}>
            <Icon size={18} />
            <span>{label.replace(' Alerts', '').replace(' Batch', '')}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
