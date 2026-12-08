import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

export function AboutPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-display font-bold text-slate-900">About {settings?.businessName || 'Mech3D World'}</h1>
      <p className="text-slate-600 leading-relaxed">
        Mech3D World is a 3D printing and custom additive manufacturing business focused on reliable, transparent,
        enquiry-driven production. Every part is reviewed for dimensional feasibility, material suitability, and
        agreed payment terms before manufacturing begins.
      </p>
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-bold text-slate-900 mb-2">Configured Machine Build Plate</h2>
        <p className="text-sm text-slate-600">
          Build Plate X: {settings?.machineConfig?.buildPlateXMm || 180} mm • Build Plate Y:{' '}
          {settings?.machineConfig?.buildPlateYMm || 180} mm • Max Z:{' '}
          {settings?.machineConfig?.maxZMm ? `${settings.machineConfig.maxZMm} mm` : 'Evaluated per project'}
        </p>
      </div>
    </div>
  );
}

export function ServicesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="text-3xl font-display font-bold text-slate-900">3D Printing Services</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-bold text-slate-900">Catalogue Parts</h3>
          <p className="text-sm text-slate-600 mt-2">
            Browse standardized 3D printed parts with clear pricing and product-specific payment terms.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-bold text-slate-900">Custom Manufacturing</h3>
          <p className="text-sm text-slate-600 mt-2">
            Submit custom part requirements for engineering discussion, material selection, and custom quotation.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="font-bold text-slate-900">Batch & Multi-Part Prints</h3>
          <p className="text-sm text-slate-600 mt-2">
            Combine multiple products in your enquiry cart for consolidated quotations and production tracking.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings } = useSettings();
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, `Hello ${settings?.businessName || 'Mech3D World'}`);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-display font-bold text-slate-900">Contact Us</h1>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-sm text-slate-700">
        {settings?.contactEmail && <p><strong>Email:</strong> {settings.contactEmail}</p>}
        {settings?.contactMobile && <p><strong>Phone:</strong> {settings.contactMobile}</p>}
        {settings?.address && <p><strong>Address:</strong> {settings.address}</p>}
        {!settings?.contactEmail && !settings?.contactMobile && !settings?.address && (
          <p className="text-slate-500 italic">Business contact details have not been configured by the administrator yet.</p>
        )}
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold"
          >
            Chat on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
      <h1 className="text-3xl font-display font-bold text-slate-900">Privacy Policy</h1>
      <p className="text-sm text-slate-600 whitespace-pre-line">
        {settings?.policies?.privacyPolicy ||
          'Privacy policy content can be configured by the administrator in Website Settings.'}
      </p>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
      <h1 className="text-3xl font-display font-bold text-slate-900">Terms & Conditions</h1>
      <p className="text-sm text-slate-600 whitespace-pre-line">
        {settings?.policies?.termsAndConditions ||
          'Terms and conditions can be configured by the administrator in Website Settings.'}
      </p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-5xl font-display font-bold text-slate-900">404</h1>
      <p className="text-slate-600">The page you are looking for does not exist.</p>
      <Link to="/" className="inline-block px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold">
        Return Home
      </Link>
    </div>
  );
}
