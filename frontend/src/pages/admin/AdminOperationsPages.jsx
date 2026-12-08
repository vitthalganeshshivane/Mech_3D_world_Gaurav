import { useEffect, useState } from 'react';
import api, { getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export function AdminQuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/admin/quotations').then((r) => setQuotations(r.data.data.quotations || [])).finally(() => setLoading(false));
  }, []);
  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Quotations</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead><tr className="border-b bg-slate-50 text-xs text-slate-500"><th className="p-3">Quote #</th><th className="p-3">Enquiry</th><th className="p-3">Customer</th><th className="p-3">Amount</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {quotations.map((q) => (
              <tr key={q._id}>
                <td className="p-3 font-mono text-xs font-bold">{q.quotationNumber} (v{q.version})</td>
                <td className="p-3 font-mono text-xs">{q.enquiry?.referenceNumber}</td>
                <td className="p-3">{q.customer?.fullName}</td>
                <td className="p-3 font-semibold">{formatCurrency(q.finalAmount, q.currency)}</td>
                <td className="p-3 text-xs font-semibold">{q.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminProductionPage() {
  const [jobs, setJobs] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [form, setForm] = useState({ enquiryId: '', itemsSummary: '', material: '', colour: '', status: 'Not Started' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/production'), api.get('/admin/enquiries?limit=50')])
      .then(([jRes, eRes]) => {
        setJobs(jRes.data.data.jobs || []);
        setEnquiries(eRes.data.data.enquiries || []);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const createJob = async (e) => {
    e.preventDefault();
    await api.post('/production', form);
    setForm({ enquiryId: '', itemsSummary: '', material: '', colour: '', status: 'Not Started' });
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/production/${id}`, { status });
    load();
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Production Management</h1>
      <form onSubmit={createJob} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 text-sm">
        <select required value={form.enquiryId} onChange={(e) => setForm({ ...form, enquiryId: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">Select Enquiry</option>
          {enquiries.map((e) => <option key={e._id} value={e._id}>{e.referenceNumber}</option>)}
        </select>
        <input required placeholder="Items Summary" value={form.itemsSummary} onChange={(e) => setForm({ ...form, itemsSummary: e.target.value })} className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2" />
        <input placeholder="Material" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold">Create Job</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead><tr className="border-b bg-slate-50 text-xs text-slate-500"><th className="p-3">Job Ref</th><th className="p-3">Enquiry</th><th className="p-3">Summary</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.map((j) => (
              <tr key={j._id}>
                <td className="p-3 font-mono text-xs font-bold">{j.jobReference}</td>
                <td className="p-3 font-mono text-xs">{j.enquiry?.referenceNumber}</td>
                <td className="p-3">{j.itemsSummary}</td>
                <td className="p-3">
                  <select value={j.status} onChange={(e) => updateStatus(j._id, e.target.value)} className="rounded border border-slate-300 px-2 py-1 text-xs">
                    {['Not Started', 'Preparing', 'Printing', 'Post Processing', 'Quality Check', 'Completed'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [form, setForm] = useState({ enquiryId: '', courierName: '', trackingReference: '', status: 'Not Dispatched' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/deliveries'), api.get('/admin/enquiries?limit=50')])
      .then(([dRes, eRes]) => {
        setDeliveries(dRes.data.data.deliveries || []);
        setEnquiries(eRes.data.data.enquiries || []);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.post('/deliveries', form);
    setForm({ enquiryId: '', courierName: '', trackingReference: '', status: 'Not Dispatched' });
    load();
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Deliveries</h1>
      <form onSubmit={save} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 text-sm">
        <select required value={form.enquiryId} onChange={(e) => setForm({ ...form, enquiryId: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">Select Enquiry</option>
          {enquiries.map((e) => <option key={e._id} value={e._id}>{e.referenceNumber}</option>)}
        </select>
        <input placeholder="Courier Name" value={form.courierName} onChange={(e) => setForm({ ...form, courierName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <input placeholder="Tracking Reference" value={form.trackingReference} onChange={(e) => setForm({ ...form, trackingReference: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
          {['Not Dispatched', 'Ready for Dispatch', 'Dispatched', 'Out for Delivery', 'Delivered', 'Delivery Issue'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold">Save Delivery</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead><tr className="border-b bg-slate-50 text-xs text-slate-500"><th className="p-3">Enquiry</th><th className="p-3">Customer</th><th className="p-3">Courier</th><th className="p-3">Tracking</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {deliveries.map((d) => (
              <tr key={d._id}>
                <td className="p-3 font-mono text-xs font-bold">{d.enquiry?.referenceNumber}</td>
                <td className="p-3">{d.customer?.fullName}</td>
                <td className="p-3">{d.courierName || '—'}</td>
                <td className="p-3 font-mono text-xs">{d.trackingReference || '—'}</td>
                <td className="p-3 text-xs font-semibold">{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/admin/customers').then((r) => setCustomers(r.data.data.customers || [])).finally(() => setLoading(false));
  }, []);
  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Customers</h1>
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead><tr className="border-b bg-slate-50 text-xs text-slate-500"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Mobile</th><th className="p-3">Enquiries</th><th className="p-3">Joined</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="p-3 font-medium">{c.fullName}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.mobile}</td>
                <td className="p-3 font-mono">{c.enquiryCount}</td>
                <td className="p-3 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    api.get('/admin/reviews').then((r) => setReviews(r.data.data.reviews || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const moderate = async (id, moderationStatus) => {
    await api.put(`/admin/reviews/${id}/moderate`, { moderationStatus });
    load();
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Review Moderation</h1>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500">{r.product?.name} • by {r.customer?.fullName} • {r.rating}/5</div>
              <div className="font-semibold text-sm">{r.title}</div>
              <p className="text-xs text-slate-600">{r.content}</p>
              <span className="inline-block text-[11px] px-2 py-0.5 rounded bg-slate-100 font-semibold">{r.moderationStatus}</span>
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => moderate(r._id, 'Approved')} className="px-3 py-1.5 rounded bg-emerald-600 text-white text-xs font-semibold">Approve</button>
              <button type="button" onClick={() => moderate(r._id, 'Rejected')} className="px-3 py-1.5 rounded bg-rose-600 text-white text-xs font-semibold">Reject</button>
              <button type="button" onClick={() => moderate(r._id, 'Hidden')} className="px-3 py-1.5 rounded bg-slate-200 text-slate-800 text-xs font-semibold">Hide</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => {
    api.get('/notifications').then((r) => setNotifications(r.data.data.notifications || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Admin Notifications</h1>
        <button type="button" onClick={() => api.put('/notifications/read-all').then(load)} className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
          Mark All Read
        </button>
      </div>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n._id} className={`p-4 rounded-xl border ${n.isRead ? 'bg-white border-slate-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="font-semibold text-sm">{n.title}</div>
            <p className="text-xs text-slate-600 mt-1">{n.message}</p>
            <div className="text-[11px] text-slate-400 mt-1">{formatDateTime(n.createdAt)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/settings/public').then((r) => setForm(r.data.data.settings));
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.put('/admin/settings', form);
      setMsg('Website settings saved.');
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const changeAdminPw = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.put('/admin/auth/change-password', pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMsg('Administrator password updated.');
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  if (!form) return <LoadingSpinner />;
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Website & Machine Settings</h1>
      {msg && <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{msg}</div>}

      <form onSubmit={saveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input placeholder="Business Name" value={form.businessName || ''} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Currency (e.g., INR)" value={form.currency || 'INR'} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Contact Email" value={form.contactEmail || ''} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Contact Mobile" value={form.contactMobile || ''} onChange={(e) => setForm({ ...form, contactMobile: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="WhatsApp Number (with country code)" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Address" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        </div>

        <h3 className="font-semibold pt-2">3D Printer Build Plate Configuration (mm)</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Build Plate X (mm)</label>
            <input type="number" value={form.machineConfig?.buildPlateXMm || 180} onChange={(e) => setForm({ ...form, machineConfig: { ...form.machineConfig, buildPlateXMm: Number(e.target.value) } })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Build Plate Y (mm)</label>
            <input type="number" value={form.machineConfig?.buildPlateYMm || 180} onChange={(e) => setForm({ ...form, machineConfig: { ...form.machineConfig, buildPlateYMm: Number(e.target.value) } })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Max Z (mm, optional)</label>
            <input type="number" placeholder="Not set" value={form.machineConfig?.maxZMm ?? ''} onChange={(e) => setForm({ ...form, machineConfig: { ...form.machineConfig, maxZMm: e.target.value ? Number(e.target.value) : null } })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold">
          Save Settings
        </button>
      </form>

      <form onSubmit={changeAdminPw} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-sm">
        <h2 className="font-semibold text-slate-900">Change Administrator Password</h2>
        <input type="password" required placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input type="password" required minLength={8} placeholder="New Password (min 8 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <input type="password" required minLength={8} placeholder="Confirm New Password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
        <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold">
          Update Admin Password
        </button>
      </form>
    </div>
  );
}
