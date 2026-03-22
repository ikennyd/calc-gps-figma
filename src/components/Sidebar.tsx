import type { ActiveView } from '../types';
import {
  LayoutDashboard,
  Users,
  Calculator,
  BarChart3,
} from 'lucide-react';

interface SidebarProps {
  active: ActiveView;
  onChange: (v: ActiveView) => void;
}

const ITEMS = [
  { id: 'dashboard' as ActiveView, label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'clientes' as ActiveView, label: 'Clientes', Icon: Users },
  { id: 'calculator' as ActiveView, label: 'Calculator', Icon: Calculator },
  { id: 'planning' as ActiveView, label: 'Planning', Icon: BarChart3 },
];

export default function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="14" fill="#00C853" />
            <text x="14" y="19" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">G</text>
          </svg>
        </div>
        <span className="logo-text">GPS</span>
      </div>

      <nav className="sidebar-nav">
        {ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`nav-item ${active === id ? 'nav-item--active' : ''}`}
            onClick={() => onChange(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">K</div>
        <div className="user-info">
          <div className="user-name">Kennyd</div>
          <div className="user-role">CEO</div>
        </div>
      </div>
    </aside>
  );
}
