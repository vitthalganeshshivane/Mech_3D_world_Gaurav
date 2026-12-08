import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Box,
  Menu,
  X,
  ShoppingBag,
  Heart,
  Bell,
  User,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

export default function Navbar() {
  const { customer, logoutCustomer } = useAuth();
  const { cartCount, unreadNotifications } = useCart();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-amber-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      {settings?.promoBannerText && (
        <div className="bg-slate-900 text-amber-300 text-xs text-center py-1.5 px-4 font-medium">
          {settings.promoBannerText}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          {settings?.logo?.url ? (
            <img src={settings.logo.url} alt={settings.businessName} className="h-8 w-auto object-contain" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center">
              <Box className="w-5 h-5" />
            </div>
          )}
          <span className="font-display font-bold text-lg tracking-tight text-slate-900">
            {settings?.businessName || 'Mech3D World'}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/products" className={navLinkClass}>Products</NavLink>
          <NavLink to="/custom-printing" className={navLinkClass}>Custom Printing</NavLink>
          <NavLink to="/services" className={navLinkClass}>Services</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/account/wishlist"
            aria-label="Wishlist"
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            <Heart className="w-5 h-5" />
          </Link>

          <Link
            to="/account/cart"
            aria-label="Enquiry Cart"
            className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {customer ? (
            <>
              <Link
                to="/account/notifications"
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </Link>
              <Link
                to="/account"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <User className="w-3.5 h-3.5" />
                {customer.fullName.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={logoutCustomer}
                aria-label="Log out"
                className="hidden sm:inline-flex p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400"
              >
                Register
              </Link>
            </div>
          )}

          <Link
            to="/admin/login"
            title="Admin Portal"
            className="hidden lg:inline-flex p-2 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <Shield className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Home</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Products</Link>
          <Link to="/custom-printing" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Custom Printing</Link>
          <Link to="/services" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Services</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">About</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">Contact</Link>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
            {customer ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-slate-900">
                  My Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logoutCustomer();
                    setMobileOpen(false);
                  }}
                  className="text-sm font-medium text-rose-600"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-slate-700">Log in</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-amber-600">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
