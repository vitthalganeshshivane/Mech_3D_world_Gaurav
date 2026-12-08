import { Link } from 'react-router-dom';
import { Box } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-display font-bold text-lg">
            <Box className="w-5 h-5 text-amber-400" />
            <span>{settings?.businessName || 'Mech3D World'}</span>
          </div>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            {settings?.footerText ||
              'Precision 3D printing and enquiry-driven custom additive manufacturing.'}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-white">Product Catalogue</Link></li>
            <li><Link to="/custom-printing" className="hover:text-white">Custom 3D Printing</Link></li>
            <li><Link to="/services" className="hover:text-white">Services</Link></li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Legal & Support</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-white">Terms & Conditions</Link></li>
            <li><Link to="/admin/login" className="hover:text-white text-slate-500">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Contact</h4>
          <div className="space-y-1.5 text-sm text-slate-400">
            {settings?.contactEmail && <p>Email: {settings.contactEmail}</p>}
            {settings?.contactMobile && <p>Phone: {settings.contactMobile}</p>}
            {settings?.address && <p>{settings.address}</p>}
            {!settings?.contactEmail && !settings?.contactMobile && !settings?.address && (
              <p className="text-slate-500 italic">Contact details configurable by administrator.</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {settings?.businessName || 'Mech3D World'}. All rights reserved.
      </div>
    </footer>
  );
}
