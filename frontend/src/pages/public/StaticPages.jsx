import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

export function AboutPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <h1 className="text-[32px] font-medium text-[#111111]">About {settings?.businessName || 'Mech3D World'}</h1>
      <p className="text-base text-[#39393b] leading-relaxed">
        Mech3D World is a 3D printing and custom additive manufacturing studio built around transparent pricing,
        enquiry-based engineering review, and tracked production.
      </p>
      <div className="bg-[#f5f5f5] p-6 space-y-2">
        <h2 className="text-base font-medium text-[#111111]">Configured Machine Build Plate</h2>
        <p className="text-sm text-[#707072]">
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-8">
      <h1 className="text-[32px] font-medium text-[#111111]">3D Printing Services</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="bg-[#111111] text-white p-8">
          <h3 className="text-[24px] font-medium">Catalogue Parts</h3>
          <p className="text-sm text-[#cacacb] mt-2">
            Browse standardized 3D printed parts with transparent pricing and product-specific payment terms.
          </p>
        </div>
        <div className="bg-[#111111] text-white p-8">
          <h3 className="text-[24px] font-medium">Custom Manufacturing</h3>
          <p className="text-sm text-[#cacacb] mt-2">
            Submit custom part requirements for engineering discussion, material selection, and custom quotation.
          </p>
        </div>
        <div className="bg-[#111111] text-white p-8">
          <h3 className="text-[24px] font-medium">Batch &amp; Multi-Part Prints</h3>
          <p className="text-sm text-[#cacacb] mt-2">
            Combine multiple products in your enquiry bag for consolidated quotations and production tracking.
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
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 space-y-6">
      <h1 className="text-[32px] font-medium text-[#111111]">Contact Us</h1>
      <div className="bg-[#f5f5f5] p-6 space-y-3 text-sm text-[#111111]">
        {settings?.contactEmail && <p><strong>Email:</strong> {settings.contactEmail}</p>}
        {settings?.contactMobile && <p><strong>Phone:</strong> {settings.contactMobile}</p>}
        {settings?.address && <p><strong>Address:</strong> {settings.address}</p>}
        {!settings?.contactEmail && !settings?.contactMobile && !settings?.address && (
          <p className="text-[#707072]">Business contact details have not been configured by the administrator yet.</p>
        )}
        {waUrl && (
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-nike-primary h-10 text-sm px-6 mt-2">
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
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 space-y-4">
      <h1 className="text-[32px] font-medium text-[#111111]">Privacy Policy</h1>
      <p className="text-sm text-[#39393b] whitespace-pre-line">
        {settings?.policies?.privacyPolicy ||
          'Privacy policy content can be configured by the administrator in Website Settings.'}
      </p>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSettings();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 space-y-4">
      <h1 className="text-[32px] font-medium text-[#111111]">Terms &amp; Conditions</h1>
      <p className="text-sm text-[#39393b] whitespace-pre-line">
        {settings?.policies?.termsAndConditions ||
          'Terms and conditions can be configured by the administrator in Website Settings.'}
      </p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="font-campaign-display text-[72px] text-[#111111]">404</h1>
      <p className="text-[#707072]">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-nike-primary">Return Home</Link>
    </div>
  );
}
