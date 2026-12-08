import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  ShoppingBag,
  Heart,
  FolderHeart,
  FileText,
  MapPin,
  Bell,
  Star,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const LINKS = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/profile', label: 'Profile & Password', icon: User },
  { to: '/account/cart', label: 'Enquiry Cart', icon: ShoppingBag },
  { to: '/account/enquiries', label: 'My Enquiries', icon: FileText },
  { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/account/collections', label: 'Collections', icon: FolderHeart },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/notifications', label: 'Notifications', icon: Bell },
  { to: '/account/reviews', label: 'My Reviews', icon: Star },
];

export default function AccountLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-slate-200 rounded-xl p-2 space-y-1 sticky top-24">
            {LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <section className="lg:col-span-9 min-w-0">
          <Outlet />
        </section>
      </div>
      <Footer />
    </div>
  );
}
