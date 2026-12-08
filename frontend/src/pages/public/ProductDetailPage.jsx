import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Send,
  Heart,
  FolderPlus,
  MessageCircle,
  Box,
  Star,
  CreditCard,
  CheckCircle2,
  X,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency, AVAILABILITY_LABELS, buildWhatsAppUrl, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ProductCard from '../../components/products/ProductCard';

const Model3DViewer = lazy(() => import('../../components/viewer3d/Model3DViewer'));

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { customer } = useAuth();
  const { addToCart } = useCart();
  const { settings } = useSettings();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [show3D, setShow3D] = useState(false);

  // Modals & forms
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [collections, setCollections] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [enqForm, setEnqForm] = useState({
    quantity: 1,
    preferredMaterialId: '',
    preferredColourId: '',
    customizationNotes: '',
    customerNotes: '',
    addressId: '',
  });
  const [enqStatus, setEnqStatus] = useState({ loading: false, error: '', successRef: '' });

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', content: '' });
  const [reviewMsg, setReviewMsg] = useState({ type: '', text: '' });
  const [actionBanner, setActionBanner] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setShow3D(false);

    api.get(`/products/${slug}`)
      .then((res) => {
        if (!active) return;
        const payload = res.data.data;
        setData(payload);
        setActiveImage(payload.product.mainImage?.url || payload.product.gallery?.[0]?.url || '');
        document.title = `${payload.product.name} — ${settings?.businessName || 'Mech3D World'}`;
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Product not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, settings?.businessName]);

  useEffect(() => {
    if (!customer) return;
    api.get('/addresses').then((res) => {
      const list = res.data.data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setEnqForm((f) => ({ ...f, addressId: def._id }));
    }).catch(() => {});
  }, [customer]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (error || !data?.product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState title="Product Unavailable" description={error || 'This product could not be found.'} />
      </div>
    );
  }

  const { product, reviews, reviewSummary, relatedProducts } = data;
  const allImages = [
    ...(product.mainImage?.url ? [{ url: product.mainImage.url, alt: product.mainImage.alt || product.name }] : []),
    ...(product.gallery || []),
  ];
  const isUnavailable =
    product.availability === 'temporarily_unavailable' || product.availability === 'archived';
  const displayPrice =
    product.salePrice !== null && product.salePrice !== undefined ? product.salePrice : product.price;
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    `Hello ${settings?.businessName || 'Mech3D World'}, I am interested in "${product.name}" (${window.location.href}).`
  );

  const handleAddToCart = async () => {
    if (!customer) return navigate('/login');
    await addToCart({
      productId: product._id,
      quantity: enqForm.quantity || 1,
      preferredMaterial: enqForm.preferredMaterialId || null,
      preferredColour: enqForm.preferredColourId || null,
    });
    setActionBanner('Added to your enquiry cart.');
    setTimeout(() => setActionBanner(''), 2500);
  };

  const handleWishlist = async () => {
    if (!customer) return navigate('/login');
    await api.post(`/wishlist/${product._id}`);
    setActionBanner('Saved to your wishlist.');
    setTimeout(() => setActionBanner(''), 2500);
  };

  const openCollections = async () => {
    if (!customer) return navigate('/login');
    const res = await api.get('/collections');
    setCollections(res.data.data.collections || []);
    setCollectionModalOpen(true);
  };

  const handleSaveToCollection = async (collectionId) => {
    await api.post(`/collections/${collectionId}/products/${product._id}`);
    setCollectionModalOpen(false);
    setActionBanner('Saved to collection.');
    setTimeout(() => setActionBanner(''), 2500);
  };

  const handleSubmitIndividualEnquiry = async (e) => {
    e.preventDefault();
    if (!customer) return navigate('/login');
    setEnqStatus({ loading: true, error: '', successRef: '' });
    try {
      const res = await api.post('/enquiries/individual', {
        productId: product._id,
        ...enqForm,
      });
      setEnqStatus({
        loading: false,
        error: '',
        successRef: res.data.data.enquiry.referenceNumber,
      });
    } catch (err) {
      setEnqStatus({ loading: false, error: getApiErrorMessage(err), successRef: '' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMsg({ type: '', text: '' });
    try {
      await api.post('/reviews', { productId: product._id, ...reviewForm });
      setReviewForm({ rating: 5, title: '', content: '' });
      setReviewMsg({
        type: 'success',
        text: 'Thank you! Your review has been submitted and is awaiting administrator approval.',
      });
    } catch (err) {
      setReviewMsg({ type: 'error', text: getApiErrorMessage(err) });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {actionBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {actionBanner}
        </div>
      )}

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Gallery & 3D Viewer */}
        <div className="lg:col-span-7 space-y-4">
          {product.model3d?.available && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShow3D(false)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                  !show3D ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Product Images
              </button>
              <button
                type="button"
                onClick={() => setShow3D(true)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border ${
                  show3D ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                <Box className="w-4 h-4" /> Interactive 3D Viewer
              </button>
            </div>
          )}

          {show3D && product.model3d?.available ? (
            <Suspense fallback={<LoadingSpinner label="Initializing 3D viewer..." />}>
              <Model3DViewer model3d={product.model3d} />
            </Suspense>
          ) : (
            <>
              <div className="aspect-[4/3] bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center">
                {activeImage ? (
                  <img src={activeImage} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-slate-400 flex flex-col items-center">
                    <Box className="w-12 h-12 mb-2" />
                    <span className="text-sm">No product image uploaded</span>
                  </div>
                )}
              </div>
              {allImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(img.url)}
                      className={`w-20 h-20 rounded-lg border overflow-hidden shrink-0 ${
                        activeImage === img.url ? 'border-amber-500 ring-2 ring-amber-200' : 'border-slate-200'
                      }`}
                    >
                      <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {product.category && (
              <Link to={`/categories/${product.category.slug}`} className="hover:text-amber-600 font-medium">
                {product.category.name}
              </Link>
            )}
            {product.subcategory && <span>/ {product.subcategory.name}</span>}
            <span className="ml-auto px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
              {AVAILABILITY_LABELS[product.availability] || product.availability}
            </span>
          </div>

          <h1 className="text-3xl font-display font-bold text-slate-900">{product.name}</h1>

          {reviewSummary?.reviewCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Star className="w-4 h-4 text-amber-500 fill-current" />
              <span className="font-semibold text-slate-900">{reviewSummary.averageRating}</span>
              <span>({reviewSummary.reviewCount} approved review{reviewSummary.reviewCount === 1 ? '' : 's'})</span>
            </div>
          )}

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-slate-900">
              {formatCurrency(displayPrice, product.currency)}
            </span>
            {product.salePrice !== null && product.salePrice !== undefined && product.price > product.salePrice && (
              <span className="text-base text-slate-400 line-through">
                {formatCurrency(product.price, product.currency)}
              </span>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-slate-600 text-sm leading-relaxed">{product.shortDescription}</p>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={isUnavailable}
              onClick={handleAddToCart}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Enquiry Cart
            </button>
            <button
              type="button"
              disabled={isUnavailable}
              onClick={() => {
                if (!customer) return navigate('/login');
                setEnqStatus({ loading: false, error: '', successRef: '' });
                setEnquiryModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-40"
            >
              <Send className="w-4 h-4" /> Get Enquiry
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
            >
              <Heart className="w-3.5 h-3.5" /> Add to Wishlist
            </button>
            <button
              type="button"
              onClick={openCollections}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
            >
              <FolderPlus className="w-3.5 h-3.5" /> Save to Collection
            </button>
            <button
              type="button"
              onClick={() => setPaymentModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
            >
              <CreditCard className="w-3.5 h-3.5" /> View Payment Terms
            </button>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Contact
              </a>
            )}
          </div>

          {/* Specifications */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 text-sm">
            <h3 className="font-semibold text-slate-900">Manufacturing Specifications</h3>
            <dl className="grid grid-cols-2 gap-y-2 text-xs">
              <dt className="text-slate-500">Dimensions (L × W × H)</dt>
              <dd className="font-mono text-slate-900">
                {product.dimensions?.lengthMm || product.dimensions?.widthMm || product.dimensions?.heightMm
                  ? `${product.dimensions?.lengthMm || '—'} × ${product.dimensions?.widthMm || '—'} × ${product.dimensions?.heightMm || '—'} mm`
                  : 'Not provided'}
              </dd>
              {product.weightGrams && (
                <>
                  <dt className="text-slate-500">Weight</dt>
                  <dd className="font-mono text-slate-900">{product.weightGrams} g</dd>
                </>
              )}
              {product.estimatedPrintTime && (
                <>
                  <dt className="text-slate-500">Est. Print Time</dt>
                  <dd className="text-slate-900">{product.estimatedPrintTime}</dd>
                </>
              )}
              <dt className="text-slate-500">Customizable</dt>
              <dd className="text-slate-900">{product.isCustomizable ? 'Yes' : 'Standard'}</dd>
              {product.materials?.length > 0 && (
                <>
                  <dt className="text-slate-500">Materials</dt>
                  <dd className="text-slate-900">{product.materials.map((m) => m.name).join(', ')}</dd>
                </>
              )}
              {product.colours?.length > 0 && (
                <>
                  <dt className="text-slate-500">Colours</dt>
                  <dd className="text-slate-900">{product.colours.map((c) => c.name).join(', ')}</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Full Description */}
      {product.fullDescription && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-xl font-display font-bold text-slate-900 mb-3">Product Description</h2>
          <p className="text-slate-700 text-sm whitespace-pre-line leading-relaxed">{product.fullDescription}</p>
        </section>
      )}

      {/* Approved Reviews & Submission */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-display font-bold text-slate-900">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <EmptyState title="No approved reviews yet" description="Be the first to share feedback on this product." />
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <h4 className="font-semibold text-slate-900 mt-1">{r.title}</h4>
                  <p className="text-sm text-slate-600 mt-1">{r.content}</p>
                  <p className="text-xs text-slate-400 mt-2">— {r.customer?.fullName || 'Customer'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-semibold text-slate-900 mb-3">Write a Review</h3>
            {!customer ? (
              <p className="text-sm text-slate-600">
                Please <Link to="/login" className="text-amber-600 font-semibold underline">log in</Link> to submit a product review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                {reviewMsg.text && (
                  <div
                    className={`p-3 rounded-lg text-xs ${
                      reviewMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                    }`}
                  >
                    {reviewMsg.text}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
                  <input
                    required
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    placeholder="Summary of your experience"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Review</label>
                  <textarea
                    required
                    rows={3}
                    value={reviewForm.content}
                    onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    placeholder="Share print quality, finish, or fitment feedback..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts?.length > 0 && (
        <section>
          <h2 className="text-xl font-display font-bold text-slate-900 mb-4">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp._id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Individual Enquiry Modal */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Submit Product Enquiry</h3>
              <button type="button" onClick={() => setEnquiryModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {enqStatus.successRef ? (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900">Enquiry Submitted!</h4>
                <p className="text-sm text-slate-600">
                  Reference Number: <span className="font-mono font-semibold">{enqStatus.successRef}</span>
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <Link
                    to="/account/enquiries"
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
                  >
                    View My Enquiries
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEnquiryModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitIndividualEnquiry} className="space-y-3 text-sm">
                {enqStatus.error && (
                  <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{enqStatus.error}</div>
                )}
                <div className="bg-slate-50 p-3 rounded-lg text-xs">
                  <div className="font-semibold text-slate-900">{product.name}</div>
                  <div className="text-slate-500">
                    Unit Price: {formatCurrency(displayPrice, product.currency)} • Customer: {customer?.fullName}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={enqForm.quantity}
                      onChange={(e) => setEnqForm({ ...enqForm, quantity: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  {product.materials?.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Material</label>
                      <select
                        value={enqForm.preferredMaterialId}
                        onChange={(e) => setEnqForm({ ...enqForm, preferredMaterialId: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      >
                        <option value="">Any / Admin advice</option>
                        {product.materials.map((m) => (
                          <option key={m._id} value={m._id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {product.colours?.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Colour</label>
                    <select
                      value={enqForm.preferredColourId}
                      onChange={(e) => setEnqForm({ ...enqForm, preferredColourId: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">Any</option>
                      {product.colours.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {addresses.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Delivery Address</label>
                    <select
                      value={enqForm.addressId}
                      onChange={(e) => setEnqForm({ ...enqForm, addressId: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">Select saved address (optional)</option>
                      {addresses.map((a) => (
                        <option key={a._id} value={a._id}>{a.title} — {a.city}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Customization Requirements</label>
                  <textarea
                    rows={2}
                    value={enqForm.customizationNotes}
                    onChange={(e) => setEnqForm({ ...enqForm, customizationNotes: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    placeholder="Infill, tolerances, text engraving, or scaling notes..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Additional Notes</label>
                  <textarea
                    rows={2}
                    value={enqForm.customerNotes}
                    onChange={(e) => setEnqForm({ ...enqForm, customerNotes: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enqStatus.loading}
                  className="w-full py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400"
                >
                  {enqStatus.loading ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Payment Terms Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Product Payment Terms</h3>
              <button type="button" onClick={() => setPaymentModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="text-sm text-slate-700 space-y-2">
              <p>
                <strong>Advance Requirement:</strong>{' '}
                {product.paymentTerms?.advanceType === 'percentage'
                  ? `${product.paymentTerms.advanceValue}% advance`
                  : product.paymentTerms?.advanceType === 'fixed'
                  ? `${formatCurrency(product.paymentTerms.advanceValue, product.currency)} fixed advance`
                  : 'To be discussed in quotation'}
              </p>
              {product.paymentTerms?.remainingNote && (
                <p><strong>Remaining Payment:</strong> {product.paymentTerms.remainingNote}</p>
              )}
              {product.paymentTerms?.instructions && (
                <p><strong>Instructions:</strong> {product.paymentTerms.instructions}</p>
              )}
              {product.paymentTerms?.refundPolicy && (
                <p><strong>Refund Policy:</strong> {product.paymentTerms.refundPolicy}</p>
              )}
              {product.paymentTerms?.cancellationPolicy && (
                <p><strong>Cancellation Policy:</strong> {product.paymentTerms.cancellationPolicy}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save to Collection Modal */}
      {collectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Save to Collection</h3>
              <button type="button" onClick={() => setCollectionModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            {collections.length === 0 ? (
              <p className="text-sm text-slate-600">
                You have no collections yet. Create one in <Link to="/account/collections" className="text-amber-600 underline">My Collections</Link>.
              </p>
            ) : (
              <div className="space-y-2">
                {collections.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => handleSaveToCollection(c._id)}
                    className="w-full text-left px-4 py-2.5 rounded-lg border border-slate-200 hover:border-amber-500 flex justify-between items-center text-sm"
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className="text-xs text-slate-500">{c.products?.length || 0} items</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
