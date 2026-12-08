import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AccountOverviewPage() {
  const { customer } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/enquiries/my'), api.get('/notifications')])
      .then(([eRes, nRes]) => {
        setEnquiries(eRes.data.data.enquiries || []);
        setNotifications((nRes.data.data.notifications || []).slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const total = enquiries.length;
  const pending = enquiries.filter((e) => ['New Enquiry', 'Under Discussion', 'Quotation Sent'].includes(e.status)).length;
  const accepted = enquiries.filter((e) => e.status === 'Accepted').length;
  const inProduction = enquiries.filter((e) => e.status === 'In Production').length;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Welcome, {customer?.fullName}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {customer?.email} • {customer?.mobile}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Enquiries', value: total },
          { label: 'Pending / Active', value: pending },
          { label: 'Accepted', value: accepted },
          { label: 'In Production', value: inProduction },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">{stat.label}</div>
            <div className="text-2xl font-display font-bold text-slate-900 mt-1">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Recent Enquiries</h2>
            <Link to="/account/enquiries" className="text-xs text-amber-600 font-semibold hover:underline">View all</Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="text-sm text-slate-500">You have not submitted any enquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {enquiries.slice(0, 5).map((e) => (
                <Link
                  key={e._id}
                  to={`/account/enquiries/${e._id}`}
                  className="block p-3 rounded-lg border border-slate-100 hover:border-slate-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-900">{e.referenceNumber}</span>
                    <StatusBadge status={e.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1 capitalize">
                    {e.enquiryType} enquiry • {formatDate(e.createdAt)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Recent Notifications</h2>
            <Link to="/account/notifications" className="text-xs text-amber-600 font-semibold hover:underline">View all</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n._id} className="p-3 rounded-lg border border-slate-100">
                  <div className="text-xs font-semibold text-slate-900">{n.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
