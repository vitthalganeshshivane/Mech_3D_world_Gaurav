import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-white border-t border-[#cacacb] mt-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <h4 className="text-base font-medium text-[#111111] mb-4">Resources</h4>
          <ul className="space-y-2.5 text-sm font-medium text-[#707072]">
            <li><Link to="/products" className="hover:text-[#111111]">Product Catalogue</Link></li>
            <li><Link to="/custom-printing" className="hover:text-[#111111]">Custom 3D Printing</Link></li>
            <li><Link to="/services" className="hover:text-[#111111]">Manufacturing Services</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-base font-medium text-[#111111] mb-4">Help</h4>
          <ul className="space-y-2.5 text-sm font-medium text-[#707072]">
            <li><Link to="/contact" className="hover:text-[#111111]">Contact Us</Link></li>
            <li><Link to="/account/enquiries" className="hover:text-[#111111]">Enquiry Status</Link></li>
            <li><Link to="/account/cart" className="hover:text-[#111111]">Enquiry Bag</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-base font-medium text-[#111111] mb-4">Company</h4>
          <ul className="space-y-2.5 text-sm font-medium text-[#707072]">
            <li><Link to="/about" className="hover:text-[#111111]">About {settings?.businessName || 'Mech3D World'}</Link></li>
            <li><Link to="/admin/login" className="hover:text-[#111111]">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-base font-medium text-[#111111] mb-4">Studio Contact</h4>
          <div className="space-y-2 text-sm font-medium text-[#707072]">
            {settings?.contactEmail && <p>{settings.contactEmail}</p>}
            {settings?.contactMobile && <p>{settings.contactMobile}</p>}
            {settings?.address && <p>{settings.address}</p>}
            {!settings?.contactEmail && !settings?.contactMobile && !settings?.address && (
              <p>Configurable in Admin Settings</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#cacacb]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] font-medium text-[#707072]">
          <span>© {new Date().getFullYear()} {settings?.businessName || 'Mech3D World'}. All Rights Reserved.</span>
          <div className="flex flex-wrap gap-6">
            <Link to="/terms-and-conditions" className="hover:text-[#111111]">Terms &amp; Conditions</Link>
            <Link to="/privacy-policy" className="hover:text-[#111111]">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
