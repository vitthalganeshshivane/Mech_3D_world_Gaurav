import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Menu,
  X,
  ShoppingBag,
  Heart,
  Bell,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

export default function Navbar() {
  const { customer, logoutCustomer } = useAuth();
  const { cartCount, unreadNotifications } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const navLinkClass = ({ isActive }) =>
    `text-base font-medium py-4 border-b-2 transition-colors ${
      isActive ? 'border-[#111111] text-[#111111]' : 'border-transparent text-[#111111]'
    }`;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/products');
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white">
      {/* Utility Bar (#f5f5f5, 36px) */}
      <div className="bg-[#f5f5f5] text-[#111111] h-9 text-xs font-medium">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between">
          <div className="truncate text-[#707072]">
            {settings?.promoBannerText || 'Enquiry-Driven Custom 3D Manufacturing'}
          </div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <Link to="/custom-printing" className="hover:text-[#707072]">Custom Print</Link>
            <span className="text-[#cacacb]">|</span>
            <Link to="/contact" className="hover:text-[#707072]">Help</Link>
            <span className="text-[#cacacb]">|</span>
            {customer ? (
              <>
                <Link to="/account" className="hover:text-[#707072]">
                  Hi, {customer.fullName.split(' ')[0]}
                </Link>
                <span className="text-[#cacacb]">|</span>
                <button type="button" onClick={logoutCustomer} className="hover:text-[#707072]">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/register" className="hover:text-[#707072]">Join Us</Link>
                <span className="text-[#cacacb]">|</span>
                <Link to="/login" className="hover:text-[#707072]">Sign In</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Primary Nav (56px, #ffffff, hairline-soft bottom) */}
      <div className="bg-white hairline-inset-bottom">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden btn-nike-icon bg-transparent"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2 shrink-0">
              {settings?.logo?.url ? (
                <img src={settings.logo.url} alt={settings.businessName} className="h-8 w-auto object-contain" />
              ) : (
                <Box className="w-7 h-7 text-[#111111]" />
              )}
              <span className="font-bold text-lg tracking-tight text-[#111111]">
                {settings?.businessName || 'Mech3D World'}
              </span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-7">
            <NavLink to="/" className={navLinkClass}>New &amp; Featured</NavLink>
            <NavLink to="/products" className={navLinkClass}>Catalogue</NavLink>
            <NavLink to="/custom-printing" className={navLinkClass}>Custom Printing</NavLink>
            <NavLink to="/services" className={navLinkClass}>Services</NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-[#111111] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search"
                className="search-pill-input pl-10 w-44 lg:w-52 text-sm"
              />
            </form>

            <Link to="/account/wishlist" aria-label="Wishlist" className="btn-nike-icon bg-transparent hover:bg-[#f5f5f5]">
              <Heart className="w-5 h-5" />
            </Link>

            <Link to="/account/cart" aria-label="Enquiry Bag" className="relative btn-nike-icon bg-transparent hover:bg-[#f5f5f5]">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#111111] text-white text-[10px] font-medium flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {customer && (
              <Link to="/account/notifications" aria-label="Notifications" className="relative btn-nike-icon bg-transparent hover:bg-[#f5f5f5]">
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#d30005]" />
                )}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden">
          <div className="w-80 max-w-full h-full bg-white p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#cacacb]">
                <span className="font-bold text-lg">{settings?.businessName || 'Mech3D World'}</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="btn-nike-icon">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSearch} className="mt-4 relative">
                <Search className="w-4 h-4 text-[#111111] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search"
                  className="search-pill-input pl-10 w-full"
                />
              </form>
              <div className="mt-4 divide-y divide-[#e5e5e5]">
                <Link to="/" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">New &amp; Featured</Link>
                <Link to="/products" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">Catalogue</Link>
                <Link to="/custom-printing" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">Custom Printing</Link>
                <Link to="/services" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">Services</Link>
                <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">About</Link>
                <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-5 text-base font-medium">Contact</Link>
              </div>
            </div>
            <div className="pt-6 space-y-3">
              {customer ? (
                <>
                  <Link to="/account" onClick={() => setMobileOpen(false)} className="btn-nike-primary w-full">
                    My Account
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutCustomer();
                      setMobileOpen(false);
                    }}
                    className="btn-nike-secondary w-full"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-nike-primary w-full">Join Us</Link>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-nike-secondary w-full">Sign In</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
