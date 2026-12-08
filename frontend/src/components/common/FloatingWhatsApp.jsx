import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

export default function FloatingWhatsApp() {
  const { settings } = useSettings();
  const url = buildWhatsAppUrl(
    settings?.whatsappNumber,
    `Hello ${settings?.businessName || 'Mech3D World'}, I would like to enquire about 3D printing services.`
  );

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact on WhatsApp"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-3 rounded-full text-sm font-medium transition-transform active:scale-95 active:opacity-75"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
