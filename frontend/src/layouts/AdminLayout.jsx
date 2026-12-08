import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Layers,
  Palette,
  FileText,
  FileSpreadsheet,
  Users,
  MessageSquare,
  Factory,
  Truck,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Box,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/materials', label: 'Materials', icon: Layers },
  { to: '/admin/colours', label: 'Colours', icon: Palette },
  { to: '/admin/enquiries', label: 'Enquiries', icon: FileText },
  { to: '/admin/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { to: '/admin/production', label: 'Production', icon: Factory },
  { to: '/admin/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-white text-[#111111]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#111111] text-white flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 flex items-center justify-between border-b border-[#39393b]">
          <Link to="/admin/dashboard" className="flex items-center gap-2 text-white font-bold">
            <Box className="w-5 h-5" />
            <span>Mech3D Admin</span>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#9e9ea0]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#111111]'
                      : 'text-[#cacacb] hover:bg-[#39393b] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#39393b] space-y-2">
          <div className="text-xs text-[#9e9ea0] truncate">{admin?.email}</div>
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="text-xs text-white underline">Public Site</Link>
            <button type="button" onClick={logoutAdmin} className="inline-flex items-center gap-1 text-xs text-[#cacacb] hover:text-white">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white hairline-inset-bottom px-4 sm:px-6 flex items-center justify-between">
          <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden btn-nike-icon">
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-[#707072]">Administration Control Panel</span>
          <span className="text-xs font-medium bg-[#f5f5f5] px-3 py-1 rounded-full text-[#111111]">
            {admin?.fullName}
          </span>
        </header>

        {admin?.mustChangePassword && (
          <div className="bg-[#f5f5f5] border-b border-[#cacacb] px-6 py-3 flex items-center justify-between gap-4 text-sm text-[#111111]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Initial bootstrap password is active. Please change your administrator password now.</span>
            </div>
            <Link to="/admin/settings" className="font-medium underline shrink-0">
              Change Password
            </Link>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
