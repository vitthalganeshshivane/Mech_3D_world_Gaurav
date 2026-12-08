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
    document.title = 'Custom 3D Printing — Mech3D World';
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
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-[32px] font-medium text-[#111111]">Custom 3D Printing Enquiry</h1>
        <p className="text-base text-[#707072] mt-2">
          Describe your custom part, dimensions, and intended application. Our team will review your requirements and prepare a tailored quotation.
        </p>
      </div>

      <div className="bg-[#f5f5f5] p-5 text-sm text-[#111111] flex gap-3">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium">Project Specification Notice</p>
          <p className="text-xs text-[#707072]">
            Direct 3D CAD file uploads (STL/STEP/STP) by customers are disabled. Provide textual dimensions and requirements below; pricing is determined after review.
            {machine && (
              <> Build plate reference: {machine.buildPlateXMm} mm (X) × {machine.buildPlateYMm} mm (Y)
              {machine.maxZMm ? ` × ${machine.maxZMm} mm (Z)` : ' (Max Z evaluated per project)'}.</>
            )}
          </p>
        </div>
      </div>

      {!customer ? (
        <div className="bg-[#f5f5f5] p-10 text-center space-y-4">
          <h2 className="text-xl font-medium text-[#111111]">Sign in to Submit a Custom Enquiry</h2>
          <p className="text-sm text-[#707072]">
            Sign in or create an account so we can track your custom enquiry and share quotations with you.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/login" className="btn-nike-primary h-10 text-sm px-6">Sign In</Link>
            <Link to="/register" className="btn-nike-secondary bg-white h-10 text-sm px-6">Join Us</Link>
          </div>
        </div>
      ) : status.successRef ? (
        <div className="bg-[#f5f5f5] p-10 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#007d48] mx-auto" />
          <h2 className="text-2xl font-medium text-[#111111]">Custom Enquiry Submitted</h2>
          <p className="text-sm text-[#707072]">
            Reference Number: <span className="font-mono font-bold text-[#111111]">{status.successRef}</span>
          </p>
          <Link to="/account/enquiries" className="btn-nike-primary h-10 text-sm px-6">
            Track in My Enquiries
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 border-t border-[#cacacb] pt-6">
          {status.error && <div className="text-sm font-medium text-[#d30005]">{status.error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#f5f5f5] p-4 text-xs">
            <div><span className="text-[#707072]">Customer:</span> <strong>{customer.fullName}</strong></div>
            <div><span className="text-[#707072]">Email:</span> <strong>{customer.email}</strong></div>
            <div><span className="text-[#707072]">Mobile:</span> <strong>{customer.mobile}</strong></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#111111] mb-1.5">Project / Part Name *</label>
              <input
                required
                value={form.projectName}
                onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                className="w-full bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none"
                placeholder="e.g., Custom Motor Mounting Bracket"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111] mb-1.5">Required Quantity *</label>
              <input
                type="number"
                min={1}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                className="w-full bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111111] mb-1.5">Description of Required Object *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-[#f5f5f5] rounded-[18px] p-4 text-sm outline-none"
              placeholder="Describe geometry, mounting holes, load requirements, or finish..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#111111] mb-1.5">Intended Use</label>
              <input
                value={form.intendedUse}
                onChange={(e) => setForm({ ...form, intendedUse: e.target.value })}
                className="w-full bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111] mb-1.5">Approximate Dimensions (mm)</label>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={0} placeholder="L" value={form.lengthMm} onChange={(e) => setForm({ ...form, lengthMm: e.target.value })} className="bg-[#f5f5f5] rounded-full px-3 py-2 text-sm outline-none" />
                <input type="number" min={0} placeholder="W" value={form.widthMm} onChange={(e) => setForm({ ...form, widthMm: e.target.value })} className="bg-[#f5f5f5] rounded-full px-3 py-2 text-sm outline-none" />
                <input type="number" min={0} placeholder="H" value={form.heightMm} onChange={(e) => setForm({ ...form, heightMm: e.target.value })} className="bg-[#f5f5f5] rounded-full px-3 py-2 text-sm outline-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select value={form.preferredMaterial} onChange={(e) => setForm({ ...form, preferredMaterial: e.target.value })} className="bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none">
              <option value="">Recommend best material</option>
              {materials.map((m) => <option key={m._id} value={m.name}>{m.name}</option>)}
            </select>
            <select value={form.preferredColour} onChange={(e) => setForm({ ...form, preferredColour: e.target.value })} className="bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none">
              <option value="">Any colour</option>
              {colours.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          {addresses.length > 0 && (
            <select value={form.addressId} onChange={(e) => setForm({ ...form, addressId: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-2.5 text-sm outline-none">
              <option value="">Select saved delivery address (optional)</option>
              {addresses.map((a) => <option key={a._id} value={a._id}>{a.title} — {a.city}</option>)}
            </select>
          )}

          <textarea
            rows={3}
            value={form.additionalRequirements}
            onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
            placeholder="Additional requirements or notes..."
            className="w-full bg-[#f5f5f5] rounded-[18px] p-4 text-sm outline-none"
          />

          <button type="submit" disabled={status.loading} className="btn-nike-primary w-full">
            {status.loading ? 'Submitting...' : 'Submit Custom Printing Enquiry'}
          </button>
        </form>
      )}
    </div>
  );
}
