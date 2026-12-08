import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  const s = data?.stats || {};

  const cards = [
    { label: 'Total Products', value: s.totalProducts ?? 0 },
    { label: 'Active (Published)', value: s.activeProducts ?? 0 },
    { label: 'Draft Products', value: s.draftProducts ?? 0 },
    { label: 'Registered Customers', value: s.totalCustomers ?? 0 },
    { label: 'Total Enquiries', value: s.totalEnquiries ?? 0 },
    { label: 'New Enquiries', value: s.newEnquiries ?? 0 },
    { label: 'Under Discussion', value: s.underDiscussionEnquiries ?? 0 },
    { label: 'Quotations Sent', value: s.quotationsSent ?? 0 },
    { label: 'Accepted Enquiries', value: s.acceptedEnquiries ?? 0 },
    { label: 'In Production', value: s.inProductionEnquiries ?? 0 },
    { label: 'Completed', value: s.completedEnquiries ?? 0 },
    { label: 'Pending Reviews', value: s.pendingReviews ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Admin Dashboard</h1>
        <Link to="/admin/products/create" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold">
          + New Product
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">{c.label}</div>
            <div className="text-2xl font-display font-bold text-slate-900 mt-1">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Recent Enquiries</h2>
          <Link to="/admin/enquiries" className="text-xs font-semibold text-amber-600 hover:underline">View all</Link>
        </div>
        {data?.recentEnquiries?.length === 0 ? (
          <p className="text-sm text-slate-500">No enquiries recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4">Reference</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentEnquiries.map((e) => (
                  <tr key={e._id}>
                    <td className="py-2.5 pr-4 font-mono text-xs font-semibold">
                      <Link to={`/admin/enquiries/${e._id}`} className="text-amber-600 hover:underline">
                        {e.referenceNumber}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">{e.customer?.fullName || '—'}</td>
                    <td className="py-2.5 pr-4 capitalize">{e.enquiryType}</td>
                    <td className="py-2.5 pr-4"><StatusBadge status={e.status} /></td>
                    <td className="py-2.5 text-xs text-slate-500">{formatDate(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
