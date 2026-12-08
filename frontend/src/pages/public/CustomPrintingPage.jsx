import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function CustomPrintingPage() {
  const { customer } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [materials, setMaterials] = useState([]);
  const [colours, setColours] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    projectName: '',
    description: '',
    intendedUse: '',
    lengthMm: '',
    widthMm: '',
    heightMm: '',
    preferredMaterial: '',
    preferredColour: '',
    quantity: 1,
    additionalRequirements: '',
    customerNotes: '',
    addressId: '',
  });
  const [status, setStatus] = useState({ loading: false, error: '', successRef: '' });

  useEffect(() => {
    document.title = 'Custom 3D Printing Enquiry — Mech3D World';
    Promise.all([api.get('/materials'), api.get('/colours')]).then(([mRes, cRes]) => {
      setMaterials(mRes.data.data.materials || []);
      setColours(cRes.data.data.colours || []);
    }).catch(() => {});

    if (customer) {
      api.get('/addresses').then((res) => {
        const list = res.data.data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setForm((f) => ({ ...f, addressId: def._id }));
      }).catch(() => {});
    }
  }, [customer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customer) return navigate('/login');
    setStatus({ loading: true, error: '', successRef: '' });
    try {
      const res = await api.post('/enquiries/custom', form);
      setStatus({ loading: false, error: '', successRef: res.data.data.enquiry.referenceNumber });
    } catch (err) {
      setStatus({ loading: false, error: getApiErrorMessage(err), successRef: '' });
    }
  };

  const machine = settings?.machineConfig;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Custom 3D Printing Service</h1>
        <p className="text-slate-600 mt-2">
          Describe your custom part, dimensions, and intended application. Our engineering team will review your
          requirements, discuss feasibility, and prepare a tailored quotation.
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900 flex gap-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Project Specification Notice</p>
          <p className="mt-0.5 text-xs">
            Direct 3D CAD file uploads (STL/STEP/STP) by customers are disabled. Please provide textual dimensions and
            requirements below; pricing is determined after discussion and administrator review.
            {machine && (
              <> Current build plate reference: {machine.buildPlateXMm} mm (X) × {machine.buildPlateYMm} mm (Y)
              {machine.maxZMm ? ` × ${machine.maxZMm} mm (Z)` : ' (Max Z configured per project)'}.</>
            )}
          </p>
        </div>
      </div>

      {!customer ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Sign in to Submit a Custom Enquiry</h2>
          <p className="text-sm text-slate-600">
            Create a customer account or log in so we can track your custom enquiry and share quotations with you.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/login" className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold">Log in</Link>
            <Link to="/register" className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold">Register</Link>
          </div>
        </div>
      ) : status.successRef ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Custom Enquiry Submitted</h2>
          <p className="text-sm text-slate-600">
            Reference Number: <span className="font-mono font-bold text-slate-900">{status.successRef}</span>
          </p>
          <Link
            to="/account/enquiries"
            className="inline-block px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold"
          >
            Track in My Enquiries
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {status.error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-sm">{status.error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg text-xs">
            <div><span className="text-slate-500">Customer:</span> <strong>{customer.fullName}</strong></div>
            <div><span className="text-slate-500">Email:</span> <strong>{customer.email}</strong></div>
            <div><span className="text-slate-500">Mobile:</span> <strong>{customer.mobile}</strong></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Project / Part Name *</label>
              <input
                required
                value={form.projectName}
                onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="e.g., Custom Motor Mounting Bracket"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Required Quantity *</label>
              <input
                type="number"
                min={1}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description of Required Object *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Describe geometry, mounting holes, load requirements, or visual finish..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Intended Use</label>
              <input
                value={form.intendedUse}
                onChange={(e) => setForm({ ...form, intendedUse: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="Functional prototype, enclosure, replacement part..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Approximate Dimensions (mm)</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Length"
                  value={form.lengthMm}
                  onChange={(e) => setForm({ ...form, lengthMm: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Width"
                  value={form.widthMm}
                  onChange={(e) => setForm({ ...form, widthMm: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Height"
                  value={form.heightMm}
                  onChange={(e) => setForm({ ...form, heightMm: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Preferred Material (if known)</label>
              <select
                value={form.preferredMaterial}
                onChange={(e) => setForm({ ...form, preferredMaterial: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Recommend best material</option>
                {materials.map((m) => (
                  <option key={m._id} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Preferred Colour (if known)</label>
              <select
                value={form.preferredColour}
                onChange={(e) => setForm({ ...form, preferredColour: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any / Discuss later</option>
                {colours.map((c) => (
                  <option key={c._id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {addresses.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Delivery Address</label>
              <select
                value={form.addressId}
                onChange={(e) => setForm({ ...form, addressId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select saved address (optional)</option>
                {addresses.map((a) => (
                  <option key={a._id} value={a._id}>{a.title} — {a.city}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Additional Requirements / Notes</label>
            <textarea
              rows={3}
              value={form.additionalRequirements}
              onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={status.loading}
            className="w-full py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
          >
            {status.loading ? 'Submitting Custom Enquiry...' : 'Submit Custom Printing Enquiry'}
          </button>
        </form>
      )}
    </div>
  );
}
