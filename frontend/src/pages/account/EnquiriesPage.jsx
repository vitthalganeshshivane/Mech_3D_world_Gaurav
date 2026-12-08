import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/enquiries/my')
      .then((res) => setEnquiries(res.data.data.enquiries || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">My Enquiries</h1>
      {enquiries.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No enquiries submitted yet"
          description="Browse our product catalogue or request a custom 3D print to get started."
        />
      ) : (
        <div className="space-y-3">
          {enquiries.map((enq) => (
            <Link
              key={enq._id}
              to={`/account/enquiries/${enq._id}`}
              className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-amber-500 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-slate-900">{enq.referenceNumber}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                    {enq.enquiryType}
                  </span>
                </div>
                <StatusBadge status={enq.status} />
              </div>

              <div className="mt-2 text-sm text-slate-600">
                {enq.enquiryType === 'custom'
                  ? `Custom Project: ${enq.customDetails?.projectName}`
                  : `${enq.items?.length || 0} product(s) • Est. Total: ${
                      enq.estimatedTotal !== null ? formatCurrency(enq.estimatedTotal, enq.currency) : 'Pending'
                    }`}
              </div>
              <div className="mt-2 text-xs text-slate-400">Submitted on {formatDate(enq.createdAt)}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
