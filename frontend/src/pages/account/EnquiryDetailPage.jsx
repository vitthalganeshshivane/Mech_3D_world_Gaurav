import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function EnquiryDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get(`/enquiries/my/${id}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const respondQuotation = async (quotationId, decision) => {
    if (!window.confirm(`Are you sure you want to ${decision.toLowerCase()} this quotation?`)) return;
    await api.put(`/quotations/${quotationId}/respond`, { decision });
    setActionMsg(`Quotation ${decision.toLowerCase()}.`);
    load();
  };

  if (loading) return <LoadingSpinner />;
  if (error || !data?.enquiry) return <EmptyState title="Enquiry not found" description={error} />;

  const { enquiry, quotations, productionJobs, delivery } = data;
  const override = enquiry.paymentTermsOverride;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/account/enquiries" className="text-xs text-amber-600 hover:underline">← Back to Enquiries</Link>
          <h1 className="text-2xl font-display font-bold text-slate-900 mt-1 font-mono">{enquiry.referenceNumber}</h1>
        </div>
        <StatusBadge status={enquiry.status} />
      </div>

      {actionMsg && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{actionMsg}</div>}

      {/* Items / Custom Details */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-slate-900">Enquiry Details ({enquiry.enquiryType})</h2>
        {enquiry.enquiryType === 'custom' ? (
          <div className="text-sm text-slate-700 space-y-1.5">
            <p><strong>Project Name:</strong> {enquiry.customDetails?.projectName}</p>
            <p><strong>Description:</strong> {enquiry.customDetails?.description}</p>
            <p><strong>Quantity:</strong> {enquiry.customDetails?.quantity}</p>
            <p>
              <strong>Approx. Dimensions:</strong>{' '}
              {enquiry.customDetails?.lengthMm || '—'} × {enquiry.customDetails?.widthMm || '—'} × {enquiry.customDetails?.heightMm || '—'} mm
            </p>
            {enquiry.customDetails?.preferredMaterial && <p><strong>Preferred Material:</strong> {enquiry.customDetails.preferredMaterial}</p>}
            {enquiry.customDetails?.preferredColour && <p><strong>Preferred Colour:</strong> {enquiry.customDetails.preferredColour}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            {enquiry.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm">
                <div>
                  <div className="font-semibold text-slate-900">{item.productSnapshot?.name}</div>
                  <div className="text-xs text-slate-500">
                    Qty: {item.quantity} • Snapshot Unit Price: {formatCurrency(item.productSnapshot?.effectivePrice, item.productSnapshot?.currency)}
                    {item.preferredMaterialName && ` • Material: ${item.preferredMaterialName}`}
                    {item.preferredColourName && ` • Colour: ${item.preferredColourName}`}
                  </div>
                </div>
                <div className="font-semibold">
                  {formatCurrency((item.productSnapshot?.effectivePrice || 0) * item.quantity, item.productSnapshot?.currency)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quotations */}
      {quotations?.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Quotations</h2>
          {quotations.map((q) => (
            <div key={q._id} className="border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm">{q.quotationNumber} (v{q.version})</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold">{q.status}</span>
              </div>
              <div className="space-y-1 text-xs text-slate-600">
                {q.lineItems.map((li) => (
                  <div key={li._id} className="flex justify-between">
                    <span>{li.description} (×{li.quantity})</span>
                    <span>{formatCurrency(li.subtotal, q.currency)}</span>
                  </div>
                ))}
                {q.additionalCharges > 0 && (
                  <div className="flex justify-between"><span>Additional Charges</span><span>{formatCurrency(q.additionalCharges, q.currency)}</span></div>
                )}
                {q.discount > 0 && (
                  <div className="flex justify-between text-emerald-700"><span>Discount</span><span>-{formatCurrency(q.discount, q.currency)}</span></div>
                )}
                <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-100">
                  <span>Final Quotation Amount</span>
                  <span>{formatCurrency(q.finalAmount, q.currency)}</span>
                </div>
              </div>
              {q.validUntil && <p className="text-xs text-slate-500">Valid until: {formatDate(q.validUntil)}</p>}
              {q.notes && <p className="text-xs text-slate-600">{q.notes}</p>}

              {q.status === 'Sent' && (
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => respondQuotation(q._id, 'Accepted')}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                  >
                    Accept Quotation
                  </button>
                  <button
                    type="button"
                    onClick={() => respondQuotation(q._id, 'Rejected')}
                    className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                  >
                    Reject Quotation
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Payment Terms */}
      {override?.isOverridden && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 text-sm">
          <h2 className="font-semibold text-slate-900">Agreed Payment Terms (Negotiated)</h2>
          <p className="text-xs text-slate-600">
            Advance: {override.advanceType === 'percentage' ? `${override.advanceValue}%` : formatCurrency(override.advanceValue)}
            {override.agreedAdvanceAmount !== null && ` (${formatCurrency(override.agreedAdvanceAmount)})`}
            {override.remainingAmount !== null && ` • Remaining: ${formatCurrency(override.remainingAmount)}`}
          </p>
          {override.instructions && <p className="text-xs text-slate-600">Instructions: {override.instructions}</p>}
          <p className="text-xs font-medium text-slate-700">
            Payment Record Status: <span className="uppercase">{override.paymentRecordedStatus.replace('_', ' ')}</span>
          </p>
        </div>
      )}

      {/* Production & Delivery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Production Progress</h2>
          {productionJobs?.length === 0 ? (
            <p className="text-xs text-slate-500">Production has not been initiated yet.</p>
          ) : (
            productionJobs.map((job) => (
              <div key={job._id} className="text-xs space-y-1 border-b border-slate-100 pb-2">
                <div className="font-mono font-bold text-slate-900">{job.jobReference} — {job.status}</div>
                <p className="text-slate-600">{job.itemsSummary}</p>
                {job.estimatedCompletionDate && <p className="text-slate-500">Est. Completion: {formatDate(job.estimatedCompletionDate)}</p>}
              </div>
            ))
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Delivery Tracking</h2>
          {!delivery ? (
            <p className="text-xs text-slate-500">Delivery details not yet recorded.</p>
          ) : (
            <div className="text-xs space-y-1 text-slate-700">
              <p><strong>Status:</strong> {delivery.status}</p>
              {delivery.deliveryMethod && <p><strong>Method:</strong> {delivery.deliveryMethod}</p>}
              {delivery.courierName && <p><strong>Courier:</strong> {delivery.courierName}</p>}
              {delivery.trackingReference ? (
                <p><strong>Tracking Ref:</strong> <span className="font-mono">{delivery.trackingReference}</span></p>
              ) : (
                <p className="text-slate-500">No tracking reference assigned yet.</p>
              )}
              {delivery.expectedDeliveryDate && <p><strong>Expected Delivery:</strong> {formatDate(delivery.expectedDeliveryDate)}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Status History */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold text-slate-900">Status History</h2>
        <div className="space-y-2">
          {enquiry.statusHistory?.map((h, i) => (
            <div key={i} className="text-xs flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2">
              <div>
                <span className="font-semibold text-slate-900">{h.newStatus}</span>
                {h.note && <span className="text-slate-600"> — {h.note}</span>}
              </div>
              <span className="text-slate-400">{formatDateTime(h.changedAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
