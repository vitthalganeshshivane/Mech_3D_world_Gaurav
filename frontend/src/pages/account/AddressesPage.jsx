import { useEffect, useState } from 'react';
import { MapPin, Trash2, Plus } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EMPTY_ADDR = {
  title: '',
  recipientName: '',
  mobile: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  landmark: '',
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_ADDR);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/addresses')
      .then((res) => setAddresses(res.data.data.addresses || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/addresses', form);
      setForm(EMPTY_ADDR);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    await api.delete(`/addresses/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Saved Addresses</h1>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add New Address
        </h2>
        {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <input required placeholder="Title (e.g., Home / Lab)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="Recipient Name" value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="Mobile Number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="Address Line 1" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2" />
          <input placeholder="Address Line 2" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          <input required placeholder="Postal Code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
          Set as default delivery address
        </label>
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
          Save Address
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((a) => (
          <div key={a._id} className="bg-white border border-slate-200 rounded-xl p-4 flex justify-between gap-3">
            <div className="text-sm space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span className="font-bold text-slate-900">{a.title}</span>
                {a.isDefault && <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">Default</span>}
              </div>
              <p className="text-slate-700">{a.recipientName} • {a.mobile}</p>
              <p className="text-xs text-slate-500">
                {a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ''}, {a.city}, {a.state} - {a.postalCode}, {a.country}
              </p>
            </div>
            <button type="button" onClick={() => handleDelete(a._id)} className="text-slate-400 hover:text-rose-600 h-fit">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
