import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime, buildWhatsAppUrl } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUSES = [
  'New Enquiry', 'Under Discussion', 'Quotation Sent', 'Accepted',
  'Rejected', 'Cancelled', 'In Production', 'Ready for Delivery', 'Completed',
];

export default function AdminEnquiryDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [statusForm, setStatusForm] = useState({ status: '', note: '', adminNotes: '' });
  const [quoteForm, setQuoteForm] = useState({
    description: '',
    quantity: 1,
    unitPrice: 0,
    additionalCharges: 0,
    discount: 0,
    notes: '',
  });
  const [payForm, setPayForm] = useState({
    advanceType: 'percentage',
    advanceValue: 50,
    agreedAdvanceAmount: '',
    remainingAmount: '',
    instructions: '',
    paymentRecordedStatus: 'unpaid',
    recordedAmount: 0,
  });

  const load = () => {
    setLoading(true);
    api.get(`/admin/enquiries/${id}`).then((res) => {
      const d = res.data.data;
      setData(d);
      setStatusForm({ status: d.enquiry.status, note: '', adminNotes: d.enquiry.adminNotes || '' });
      if (d.enquiry.paymentTermsOverride?.isOverridden) {
        setPayForm((p) => ({ ...p, ...d.enquiry.paymentTermsOverride }));
      }
      if (d.enquiry.items?.length > 0 && !quoteForm.description) {
        const first = d.enquiry.items[0];
        setQuoteForm((q) => ({
          ...q,
          description: first.productSnapshot?.name || 'Product Item',
          quantity: first.quantity || 1,
          unitPrice: first.productSnapshot?.effectivePrice || 0,
        }));
      }
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/enquiries/${id}/status`, statusForm);
      setMsg('Enquiry status updated and customer notified.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    try {
      await api.post('/quotations', {
        enquiryId: id,
        lineItems: [
          {
            description: quoteForm.description,
            quantity: Number(quoteForm.quantity),
            unitPrice: Number(quoteForm.unitPrice),
          },
        ],
        additionalCharges: Number(quoteForm.additionalCharges) || 0,
        discount: Number(quoteForm.discount) || 0,
        notes: quoteForm.notes,
        status: 'Sent',
      });
      setMsg('Quotation created and sent to customer.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const handlePaymentOverride = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/enquiries/${id}/payment-terms`, {
        ...payForm,
        agreedAdvanceAmount: payForm.agreedAdvanceAmount === '' ? null : Number(payForm.agreedAdvanceAmount),
        remainingAmount: payForm.remainingAmount === '' ? null : Number(payForm.remainingAmount),
      });
      setMsg('Enquiry payment terms updated.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  if (loading || !data) return <LoadingSpinner />;
  const { enquiry, quotations } = data;
  const waCustomer = buildWhatsAppUrl(
    enquiry.customer?.mobile,
    `Hello ${enquiry.customer?.fullName}, regarding your Mech3D World enquiry ${enquiry.referenceNumber}:`
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/admin/enquiries" className="text-xs text-amber-600 hover:underline">← Back to Enquiries</Link>
          <h1 className="text-2xl font-display font-bold text-slate-900 font-mono">{enquiry.referenceNumber}</h1>
        </div>
        <div className="flex items-center gap-3">
          {waCustomer && (
            <a
              href={waCustomer}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Customer
            </a>
          )}
          <StatusBadge status={enquiry.status} />
        </div>
      </div>

      {msg && <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-sm">
            <h2 className="font-semibold text-slate-900">Customer & Requirements</h2>
            <p><strong>Customer:</strong> {enquiry.customer?.fullName} ({enquiry.customer?.email} / {enquiry.customer?.mobile})</p>
            <p><strong>Type:</strong> <span className="capitalize">{enquiry.enquiryType}</span></p>
            {enquiry.customerNotes && <p><strong>Customer Notes:</strong> {enquiry.customerNotes}</p>}
            {enquiry.enquiryType === 'custom' && (
              <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1 mt-2">
                <p><strong>Project:</strong> {enquiry.customDetails?.projectName}</p>
                <p><strong>Description:</strong> {enquiry.customDetails?.description}</p>
                <p><strong>Dimensions:</strong> {enquiry.customDetails?.lengthMm || '—'} × {enquiry.customDetails?.widthMm || '—'} × {enquiry.customDetails?.heightMm || '—'} mm</p>
                <p><strong>Quantity:</strong> {enquiry.customDetails?.quantity}</p>
              </div>
            )}
            {enquiry.items?.length > 0 && (
              <div className="pt-2 space-y-2">
                {enquiry.items.map((it) => (
                  <div key={it._id} className="flex justify-between text-xs border-t border-slate-100 pt-2">
                    <span>{it.productSnapshot?.name} × {it.quantity}</span>
                    <span className="font-semibold">{formatCurrency((it.productSnapshot?.effectivePrice || 0) * it.quantity)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Send Quotation */}
          <form onSubmit={handleCreateQuotation} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-slate-900">Create / Revise Quotation</h2>
            <input required placeholder="Line item description" value={quoteForm.description} onChange={(e) => setQuoteForm({ ...quoteForm, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input type="number" min={1} placeholder="Qty" value={quoteForm.quantity} onChange={(e) => setQuoteForm({ ...quoteForm, quantity: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
              <input type="number" min={0} placeholder="Unit Price" value={quoteForm.unitPrice} onChange={(e) => setQuoteForm({ ...quoteForm, unitPrice: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
              <input type="number" min={0} placeholder="Extra Charges" value={quoteForm.additionalCharges} onChange={(e) => setQuoteForm({ ...quoteForm, additionalCharges: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
              <input type="number" min={0} placeholder="Discount" value={quoteForm.discount} onChange={(e) => setQuoteForm({ ...quoteForm, discount: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <textarea rows={2} placeholder="Quotation notes" value={quoteForm.notes} onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
              Send Quotation
            </button>
            {quotations?.length > 0 && (
              <div className="pt-2 text-xs text-slate-500">
                Latest quotation: <strong className="text-slate-900">{quotations[0].quotationNumber}</strong> ({quotations[0].status}) — {formatCurrency(quotations[0].finalAmount, quotations[0].currency)}
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Update Status */}
          <form onSubmit={handleStatusUpdate} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-slate-900">Update Enquiry Status</h2>
            <select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input placeholder="Status note (visible to customer)" value={statusForm.note} onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <textarea rows={2} placeholder="Internal admin notes" value={statusForm.adminNotes} onChange={(e) => setStatusForm({ ...statusForm, adminNotes: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold">
              Update Status & Notify Customer
            </button>
          </form>

          {/* Negotiated Payment Terms Override */}
          <form onSubmit={handlePaymentOverride} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-slate-900">Enquiry Payment Terms Override</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={payForm.advanceType} onChange={(e) => setPayForm({ ...payForm, advanceType: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
                <option value="none">None</option>
              </select>
              <input type="number" min={0} placeholder="Value" value={payForm.advanceValue} onChange={(e) => setPayForm({ ...payForm, advanceValue: Number(e.target.value) })} className="rounded-lg border border-slate-300 px-3 py-2" />
              <input type="number" min={0} placeholder="Agreed Advance Amt" value={payForm.agreedAdvanceAmount} onChange={(e) => setPayForm({ ...payForm, agreedAdvanceAmount: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
              <input type="number" min={0} placeholder="Remaining Amt" value={payForm.remainingAmount} onChange={(e) => setPayForm({ ...payForm, remainingAmount: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <select value={payForm.paymentRecordedStatus} onChange={(e) => setPayForm({ ...payForm, paymentRecordedStatus: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
              <option value="unpaid">Unpaid</option>
              <option value="advance_recorded">Advance Recorded</option>
              <option value="fully_recorded">Fully Recorded</option>
            </select>
            <textarea rows={2} placeholder="Payment instructions" value={payForm.instructions} onChange={(e) => setPayForm({ ...payForm, instructions: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button type="submit" className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
              Save Payment Terms
            </button>
          </form>

          {/* Status History */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-xs">
            <h2 className="font-semibold text-sm text-slate-900">Status History</h2>
            {enquiry.statusHistory?.map((h, i) => (
              <div key={i} className="border-b border-slate-100 pb-2">
                <div className="font-semibold">{h.newStatus}</div>
                {h.note && <div className="text-slate-600">{h.note}</div>}
                <div className="text-slate-400">{formatDateTime(h.changedAt)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
