export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return 'Price not set';
  }
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount));
  } catch {
    return `${currency || 'INR'} ${Number(amount).toFixed(2)}`;
  }
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildWhatsAppUrl(rawNumber, message = '') {
  if (!rawNumber) return null;
  const digits = String(rawNumber).replace(/[^0-9]/g, '');
  if (!digits) return null;
  const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${encoded}`;
}

export const AVAILABILITY_LABELS = {
  available_for_enquiry: 'Available for Enquiry',
  made_to_order: 'Made to Order',
  temporarily_unavailable: 'Temporarily Unavailable',
  archived: 'Archived',
};

export const STATUS_BADGE_CLASSES = {
  'New Enquiry': 'bg-sky-100 text-sky-800 border-sky-200',
  'Under Discussion': 'bg-amber-100 text-amber-800 border-amber-200',
  'Quotation Sent': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Accepted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-700 border-slate-200',
  'In Production': 'bg-purple-100 text-purple-800 border-purple-200',
  'Ready for Delivery': 'bg-teal-100 text-teal-800 border-teal-200',
  Completed: 'bg-green-100 text-green-800 border-green-200',
};
