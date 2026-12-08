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
  { to: '/account/cart', label: 'Enquiry Bag', icon: ShoppingBag },
  { to: '/account/enquiries', label: 'My Enquiries', icon: FileText },
  { to: '/account/wishlist', label: 'Favourites', icon: Heart },
  { to: '/account/collections', label: 'Collections', icon: FolderHeart },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/notifications', label: 'Notifications', icon: Bell },
  { to: '/account/reviews', label: 'My Reviews', icon: Star },
];

export default function AccountLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav className="space-y-1 border-b lg:border-b-0 pb-4 lg:pb-0 border-[#cacacb] sticky top-28">
            {LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#111111] text-white'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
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
