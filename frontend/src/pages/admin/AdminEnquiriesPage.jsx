import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUSES = [
  'New Enquiry', 'Under Discussion', 'Quotation Sent', 'Accepted',
  'Rejected', 'Cancelled', 'In Production', 'Ready for Delivery', 'Completed',
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', enquiryType: '', reference: '' });

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.enquiryType) params.set('enquiryType', filters.enquiryType);
    if (filters.reference) params.set('reference', filters.reference);
    api.get(`/admin/enquiries?${params.toString()}`)
      .then((res) => setEnquiries(res.data.data.enquiries || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters.status, filters.enquiryType]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Enquiries Management</h1>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 text-sm">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={filters.enquiryType}
          onChange={(e) => setFilters({ ...filters, enquiryType: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">All Types</option>
          <option value="individual">Individual</option>
          <option value="cart">Cart</option>
          <option value="custom">Custom</option>
        </select>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <input
            value={filters.reference}
            onChange={(e) => setFilters({ ...filters, reference: e.target.value })}
            placeholder="Reference #..."
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white font-medium">Search</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <th className="p-3">Reference</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((e) => (
                <tr key={e._id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono text-xs font-bold">
                    <Link to={`/admin/enquiries/${e._id}`} className="text-amber-600 hover:underline">
                      {e.referenceNumber}
                    </Link>
                  </td>
                  <td className="p-3">
                    <div className="font-medium text-slate-900">{e.customer?.fullName}</div>
                    <div className="text-xs text-slate-500">{e.customer?.mobile}</div>
                  </td>
                  <td className="p-3 capitalize">{e.enquiryType}</td>
                  <td className="p-3"><StatusBadge status={e.status} /></td>
                  <td className="p-3 text-xs text-slate-500">{formatDate(e.createdAt)}</td>
                </tr>
              ))}
              {enquiries.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-slate-500">No enquiries match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
