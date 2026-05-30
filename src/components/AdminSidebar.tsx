import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  DollarSign,
  Calendar,
  Car,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
  { icon: MapPin, label: 'Locations', path: '/admin/locations' },
  { icon: Calendar, label: 'Bookings', path: '/admin/bookings' },
  { icon: DollarSign, label: 'Revenue', path: '/admin/revenue' },
];

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { setUser } = useApp();

  return (
    <aside
      className={`bg-sidebar text-sidebar-foreground h-screen sticky top-0 flex flex-col transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'
        }`}
    >
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sidebar-primary rounded-xl flex items-center justify-center flex-shrink-0">
            <Car className="w-6 h-6 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-lg">ParkEasy</span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'hover:bg-sidebar-accent'
                }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        <div className={`flex items-center gap-3 px-4 py-2 ${collapsed ? 'justify-center' : ''}`}>
          <ThemeToggle />
          {!collapsed && <span className="font-medium text-sm">Theme</span>}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-sidebar-accent w-full transition-all"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="font-medium">Collapse</span>
            </>
          )}
        </button>
        <Link
          to="/"
          onClick={() => {
            setUser(null);
            localStorage.removeItem("role"); // Clear role on logout
          }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-sidebar-accent text-destructive transition-all"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </Link>
      </div>
    </aside>
  );
}
