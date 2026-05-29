import { Activity, AlertTriangle, BarChart3, Boxes, ClipboardPlus, LayoutDashboard, PackageX, Settings } from 'lucide-react';

export const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Boxes, label: 'Inventory' },
  { to: '/inventory/new', icon: ClipboardPlus, label: 'Add Batch' },
  { to: '/expiry-alerts', icon: AlertTriangle, label: 'Expiry Alerts' },
  { to: '/low-stock', icon: Activity, label: 'Low Stock' },
  { to: '/damaged-stock', icon: PackageX, label: 'Damaged Stock' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];
