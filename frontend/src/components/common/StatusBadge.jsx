import { STATUS_BADGE_CLASSES } from '../../utils/formatters';

export default function StatusBadge({ status }) {
  const cls = STATUS_BADGE_CLASSES[status] || 'bg-slate-100 text-slate-800 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {status}
    </span>
  );
}
