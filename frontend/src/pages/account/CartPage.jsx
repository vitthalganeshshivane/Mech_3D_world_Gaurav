import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, CheckCircle2, AlertTriangle } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';

export default function CartPage() {
  const { cart, refreshCart, updateCartItem, removeCartItem } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  useEffect(() => {
    refreshCart();
    api.get('/addresses').then((res) => {
      const list = res.data.data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setAddressId(def._id);
    }).catch(() => {});
  }, [refreshCart]);

  const handleSubmitCartEnquiry = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/enquiries/cart', { addressId, customerNotes });
      setSubmittedRef(res.data.data.enquiry.referenceNumber);
      await refreshCart();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <h1 className="text-2xl font-display font-bold text-slate-900">Enquiry Submitted Successfully</h1>
        <p className="text-sm text-slate-600">
          Your cart enquiry reference number is{' '}
          <span className="font-mono font-bold text-slate-900">{submittedRef}</span>.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/account/enquiries" className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold">
            View My Enquiries
          </Link>
          <Link to="/products" className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold">
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">Enquiry Cart</h1>
          <p className="text-sm text-slate-500">Collect products and submit them together in a single enquiry.</p>
        </div>
        <Link to="/products" className="text-sm font-semibold text-amber-600 hover:underline">
          Continue Shopping
        </Link>
      </div>

      {cart.warnings?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-lg text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{cart.warnings.join(' ')}</span>
        </div>
      )}

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your enquiry cart is empty"
          description="Add products from the catalogue to request a consolidated quotation."
          action={
            <Link to="/products" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {cart.items.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    {item.product?.mainImage?.url && (
                      <img src={item.product.mainImage.url} alt={item.product.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div>
                    <Link to={`/products/${item.product.slug}`} className="font-semibold text-slate-900 hover:text-amber-600">
                      {item.product.name}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Unit: {formatCurrency(item.unitPrice, item.product.currency)}
                      {item.preferredMaterial && ` • ${item.preferredMaterial.name}`}
                      {item.preferredColour && ` • ${item.preferredColour.name}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center border border-slate-300 rounded-lg">
                    <button
                      type="button"
                      onClick={() => item.quantity > 1 && updateCartItem(item._id, { quantity: item.quantity - 1 })}
                      className="px-2.5 py-1 text-sm hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-mono">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartItem(item._id, { quantity: item.quantity + 1 })}
                      className="px-2.5 py-1 text-sm hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>

                  <div className="font-semibold text-sm text-slate-900 w-24 text-right">
                    {formatCurrency(item.subtotal, item.product.currency)}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeCartItem(item._id)}
                    aria-label="Remove item"
                    className="p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmitCartEnquiry} className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
            <h2 className="font-semibold text-slate-900">Enquiry Summary</h2>
            {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{error}</div>}
            <div className="flex justify-between text-sm border-b border-slate-100 pb-3">
              <span className="text-slate-600">Estimated Total Value</span>
              <span className="font-bold text-slate-900">{formatCurrency(cart.estimatedTotal)}</span>
            </div>

            {addresses.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Delivery Address</label>
                <select
                  value={addressId}
                  onChange={(e) => setAddressId(e.target.value)}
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
              <label className="block text-xs font-medium text-slate-600 mb-1">Requirements / Notes</label>
              <textarea
                rows={3}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Any customization, timeline, or bulk notes..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400"
            >
              {submitting ? 'Submitting Enquiry...' : 'Submit Cart Enquiry'}
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Submitting an enquiry does not charge payment. Our team will review and share a quotation.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
