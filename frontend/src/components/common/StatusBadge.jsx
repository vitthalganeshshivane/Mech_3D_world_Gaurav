export default function StatusBadge({ status }) {
  const map = {
    'New Enquiry': 'border-[#111111] text-[#111111] bg-[#f5f5f5]',
    'Under Discussion': 'border-[#cacacb] text-[#111111] bg-[#f5f5f5]',
    'Quotation Sent': 'border-[#1151ff] text-[#1151ff] bg-white',
    Accepted: 'border-[#007d48] text-[#007d48] bg-white',
    Rejected: 'border-[#d30005] text-[#d30005] bg-white',
    Cancelled: 'border-[#cacacb] text-[#707072] bg-white',
    'In Production': 'border-[#111111] text-white bg-[#111111]',
    'Ready for Delivery': 'border-[#007d48] text-white bg-[#007d48]',
    Completed: 'border-[#007d48] text-[#007d48] bg-[#f5f5f5]',
  };
  const cls = map[status] || 'border-[#cacacb] text-[#111111] bg-white';
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${cls}`}>
      {status}
    </span>
  );
}
