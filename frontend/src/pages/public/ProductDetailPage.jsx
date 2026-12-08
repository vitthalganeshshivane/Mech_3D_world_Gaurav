import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  FolderPlus,
  MessageCircle,
  Box,
  Star,
  ChevronDown,
  ChevronUp,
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

  const [openSpecs, setOpenSpecs] = useState(true);
  const [openPayment, setOpenPayment] = useState(false);
  const [openReviews, setOpenReviews] = useState(true);

  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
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
  const hasSale =
    product.salePrice !== null && product.salePrice !== undefined && product.price > product.salePrice;
  const displayPrice = hasSale ? product.salePrice : product.price;
  const discountPct = hasSale ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;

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
    setActionBanner('Added to your enquiry bag.');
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-12">
      {actionBanner && (
        <div className="bg-[#f5f5f5] border-l-4 border-[#007d48] text-[#111111] px-4 py-3 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#007d48]" /> {actionBanner}
        </div>
      )}

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Vertical Thumbnail Rail + Square Studio Image / 3D Viewer */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row gap-4">
          {allImages.length > 1 && !show3D && (
            <div className="flex sm:flex-col gap-2 order-2 sm:order-1 overflow-x-auto sm:w-16 shrink-0">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img.url)}
                  className={`w-16 h-16 bg-[#f5f5f5] overflow-hidden shrink-0 border-2 ${
                    activeImage === img.url ? 'border-[#111111]' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 order-1 sm:order-2 space-y-3">
            {product.model3d?.available && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShow3D(false)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border ${
                    !show3D ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#111111] border-[#cacacb]'
                  }`}
                >
                  Photos
                </button>
                <button
                  type="button"
                  onClick={() => setShow3D(true)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border ${
                    show3D ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#111111] border-[#cacacb]'
                  }`}
                >
                  <Box className="w-4 h-4" /> 3D View
                </button>
              </div>
            )}

            {show3D && product.model3d?.available ? (
              <Suspense fallback={<LoadingSpinner label="Initializing 3D viewer..." />}>
                <Model3DViewer model3d={product.model3d} />
              </Suspense>
            ) : (
              <div className="aspect-square bg-[#f5f5f5] flex items-center justify-center overflow-hidden">
                {activeImage ? (
                  <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-[#9e9ea0] flex flex-col items-center">
                    <Box className="w-12 h-12 mb-2" />
                    <span className="text-sm font-medium">No Image Uploaded</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Info, Swatches, Pill CTAs & Disclosure Rows */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="text-base font-medium text-[#707072]">
              {product.category?.name}
              {product.subcategory ? ` / ${product.subcategory.name}` : ''}
              {' • '}
              {AVAILABILITY_LABELS[product.availability] || product.availability}
            </div>
            <h1 className="text-[28px] sm:text-[32px] font-medium text-[#111111] leading-tight mt-1">
              {product.name}
            </h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className={`text-[24px] font-medium ${hasSale ? 'text-[#d30005]' : 'text-[#111111]'}`}>
              {formatCurrency(displayPrice, product.currency)}
            </span>
            {hasSale && (
              <>
                <span className="text-base text-[#707072] line-through">
                  {formatCurrency(product.price, product.currency)}
                </span>
                <span className="text-base font-medium text-[#d30005]">{discountPct}% off</span>
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-base text-[#111111] leading-relaxed">{product.shortDescription}</p>
          )}

          {/* Colour Swatches */}
          {product.colours?.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-[#111111]">Available Colours</div>
              <div className="flex flex-wrap gap-3">
                {product.colours.map((c) => {
                  const selected = enqForm.preferredColourId === c._id;
                  return (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => setEnqForm((f) => ({ ...f, preferredColourId: selected ? '' : c._id }))}
                      title={c.name}
                      className={`w-6 h-6 rounded-full border ${
                        selected ? 'ring-2 ring-[#111111] ring-offset-2 border-[#111111]' : 'border-[#cacacb]'
                      }`}
                      style={{ backgroundColor: c.hexCode || '#111111' }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Primary & Secondary Pill CTAs */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={isUnavailable}
              onClick={handleAddToCart}
              className="btn-nike-primary w-full"
            >
              Add to Enquiry Bag
            </button>
            <button
              type="button"
              disabled={isUnavailable}
              onClick={() => {
                if (!customer) return navigate('/login');
                setEnqStatus({ loading: false, error: '', successRef: '' });
                setEnquiryModalOpen(true);
              }}
              className="btn-nike-secondary w-full"
            >
              Get Individual Enquiry
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={handleWishlist} className="btn-nike-secondary flex-1 h-10 text-sm px-4">
              <Heart className="w-4 h-4" /> Favourite
            </button>
            <button type="button" onClick={openCollections} className="btn-nike-secondary flex-1 h-10 text-sm px-4">
              <FolderPlus className="w-4 h-4" /> Collection
            </button>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Contact"
                className="btn-nike-icon"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}
          </div>

          {product.fullDescription && (
            <p className="text-sm text-[#39393b] whitespace-pre-line leading-relaxed pt-2">
              {product.fullDescription}
            </p>
          )}

          {/* PDP Disclosure Rows */}
          <div className="border-t border-[#cacacb]">
            {/* Specifications */}
            <div className="border-b border-[#cacacb]">
              <button
                type="button"
                onClick={() => setOpenSpecs((o) => !o)}
                className="w-full py-6 flex items-center justify-between text-base font-medium text-[#111111]"
              >
                <span>View Product Details</span>
                {openSpecs ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openSpecs && (
                <dl className="pb-6 grid grid-cols-2 gap-y-2 text-sm">
                  <dt className="text-[#707072]">Dimensions (L × W × H)</dt>
                  <dd className="text-[#111111] font-medium">
                    {product.dimensions?.lengthMm || product.dimensions?.widthMm || product.dimensions?.heightMm
                      ? `${product.dimensions?.lengthMm || '—'} × ${product.dimensions?.widthMm || '—'} × ${product.dimensions?.heightMm || '—'} mm`
                      : 'Not provided'}
                  </dd>
                  {product.weightGrams && (
                    <>
                      <dt className="text-[#707072]">Weight</dt>
                      <dd className="text-[#111111] font-medium">{product.weightGrams} g</dd>
                    </>
                  )}
                  {product.estimatedPrintTime && (
                    <>
                      <dt className="text-[#707072]">Est. Print Time</dt>
                      <dd className="text-[#111111] font-medium">{product.estimatedPrintTime}</dd>
                    </>
                  )}
                  <dt className="text-[#707072]">Customizable</dt>
                  <dd className="text-[#111111] font-medium">{product.isCustomizable ? 'Yes' : 'Standard'}</dd>
                  {product.materials?.length > 0 && (
                    <>
                      <dt className="text-[#707072]">Materials</dt>
                      <dd className="text-[#111111] font-medium">{product.materials.map((m) => m.name).join(', ')}</dd>
                    </>
                  )}
                </dl>
              )}
            </div>

            {/* Payment Terms */}
            <div className="border-b border-[#cacacb]">
              <button
                type="button"
                onClick={() => setOpenPayment((o) => !o)}
                className="w-full py-6 flex items-center justify-between text-base font-medium text-[#111111]"
              >
                <span>Payment Terms &amp; Policies</span>
                {openPayment ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openPayment && (
                <div className="pb-6 text-sm text-[#39393b] space-y-2">
                  <p>
                    <strong className="text-[#111111]">Advance:</strong>{' '}
                    {product.paymentTerms?.advanceType === 'percentage'
                      ? `${product.paymentTerms.advanceValue}% advance`
                      : product.paymentTerms?.advanceType === 'fixed'
                      ? `${formatCurrency(product.paymentTerms.advanceValue, product.currency)} fixed advance`
                      : 'To be discussed in quotation'}
                  </p>
                  {product.paymentTerms?.remainingNote && <p>{product.paymentTerms.remainingNote}</p>}
                  {product.paymentTerms?.instructions && <p>{product.paymentTerms.instructions}</p>}
                  {product.paymentTerms?.refundPolicy && <p>Refund: {product.paymentTerms.refundPolicy}</p>}
                  {product.paymentTerms?.cancellationPolicy && <p>Cancellation: {product.paymentTerms.cancellationPolicy}</p>}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="border-b border-[#cacacb]">
              <button
                type="button"
                onClick={() => setOpenReviews((o) => !o)}
                className="w-full py-6 flex items-center justify-between text-base font-medium text-[#111111]"
              >
                <span>Reviews ({reviewSummary?.reviewCount || 0})</span>
                {openReviews ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openReviews && (
                <div className="pb-6 space-y-6">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-[#707072]">No approved reviews yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((r) => (
                        <div key={r._id} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-0.5 text-[#111111]">
                              {Array.from({ length: r.rating }).map((_, idx) => (
                                <Star key={idx} className="w-3.5 h-3.5 fill-[#111111]" />
                              ))}
                            </div>
                            <span className="text-xs text-[#707072]">{formatDate(r.createdAt)}</span>
                          </div>
                          <div className="text-sm font-medium text-[#111111]">{r.title}</div>
                          <p className="text-sm text-[#39393b]">{r.content}</p>
                          <div className="text-xs text-[#707072]">— {r.customer?.fullName || 'Customer'}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {customer ? (
                    <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-[#e5e5e5] space-y-3">
                      <div className="text-sm font-medium text-[#111111]">Write a Review</div>
                      {reviewMsg.text && (
                        <div className={`text-xs font-medium ${reviewMsg.type === 'success' ? 'text-[#007d48]' : 'text-[#d30005]'}`}>
                          {reviewMsg.text}
                        </div>
                      )}
                      <select
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                        className="w-full bg-[#f5f5f5] rounded-full px-4 py-2 text-sm"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                      <input
                        required
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                        placeholder="Review title"
                        className="w-full bg-[#f5f5f5] rounded-full px-4 py-2 text-sm outline-none"
                      />
                      <textarea
                        required
                        rows={3}
                        value={reviewForm.content}
                        onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                        placeholder="Share feedback..."
                        className="w-full bg-[#f5f5f5] rounded-[18px] p-4 text-sm outline-none"
                      />
                      <button type="submit" className="btn-nike-primary h-10 text-sm px-6">
                        Submit Review
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-[#707072]">
                      <Link to="/login" className="underline text-[#111111] font-medium">Sign in</Link> to write a review.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts?.length > 0 && (
        <section className="pt-6">
          <h2 className="text-[24px] font-medium text-[#111111] mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-2">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp._id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Individual Enquiry Modal */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-medium text-[#111111]">Individual Enquiry</h3>
              <button type="button" onClick={() => setEnquiryModalOpen(false)} className="btn-nike-icon">
                <X className="w-5 h-5" />
              </button>
            </div>

            {enqStatus.successRef ? (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-[#007d48] mx-auto" />
                <h4 className="text-lg font-medium text-[#111111]">Enquiry Submitted</h4>
                <p className="text-sm text-[#707072]">
                  Reference: <span className="font-mono font-bold text-[#111111]">{enqStatus.successRef}</span>
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <Link to="/account/enquiries" className="btn-nike-primary h-10 text-sm px-6">
                    View Enquiries
                  </Link>
                  <button type="button" onClick={() => setEnquiryModalOpen(false)} className="btn-nike-secondary h-10 text-sm px-6">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitIndividualEnquiry} className="space-y-4 text-sm">
                {enqStatus.error && <div className="text-xs font-medium text-[#d30005]">{enqStatus.error}</div>}
                <div className="bg-[#f5f5f5] p-4">
                  <div className="font-medium text-[#111111]">{product.name}</div>
                  <div className="text-xs text-[#707072] mt-1">
                    {formatCurrency(displayPrice, product.currency)} • {customer?.fullName}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    required
                    value={enqForm.quantity}
                    onChange={(e) => setEnqForm({ ...enqForm, quantity: Number(e.target.value) })}
                    className="bg-[#f5f5f5] rounded-full px-4 py-2.5 outline-none"
                    placeholder="Quantity"
                  />
                  {product.materials?.length > 0 && (
                    <select
                      value={enqForm.preferredMaterialId}
                      onChange={(e) => setEnqForm({ ...enqForm, preferredMaterialId: e.target.value })}
                      className="bg-[#f5f5f5] rounded-full px-4 py-2.5 outline-none"
                    >
                      <option value="">Any Material</option>
                      {product.materials.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                    </select>
                  )}
                </div>
                {addresses.length > 0 && (
                  <select
                    value={enqForm.addressId}
                    onChange={(e) => setEnqForm({ ...enqForm, addressId: e.target.value })}
                    className="w-full bg-[#f5f5f5] rounded-full px-4 py-2.5 outline-none"
                  >
                    <option value="">Select delivery address (optional)</option>
                    {addresses.map((a) => <option key={a._id} value={a._id}>{a.title} — {a.city}</option>)}
                  </select>
                )}
                <textarea
                  rows={2}
                  value={enqForm.customizationNotes}
                  onChange={(e) => setEnqForm({ ...enqForm, customizationNotes: e.target.value })}
                  placeholder="Customization requirements..."
                  className="w-full bg-[#f5f5f5] rounded-[18px] p-4 outline-none"
                />
                <textarea
                  rows={2}
                  value={enqForm.customerNotes}
                  onChange={(e) => setEnqForm({ ...enqForm, customerNotes: e.target.value })}
                  placeholder="Additional notes..."
                  className="w-full bg-[#f5f5f5] rounded-[18px] p-4 outline-none"
                />
                <button type="submit" disabled={enqStatus.loading} className="btn-nike-primary w-full">
                  {enqStatus.loading ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Collection Modal */}
      {collectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-[#111111]">Save to Collection</h3>
              <button type="button" onClick={() => setCollectionModalOpen(false)} className="btn-nike-icon">
                <X className="w-5 h-5" />
              </button>
            </div>
            {collections.length === 0 ? (
              <p className="text-sm text-[#707072]">
                No collections yet. Create one in <Link to="/account/collections" className="underline text-[#111111]">My Collections</Link>.
              </p>
            ) : (
              <div className="space-y-2">
                {collections.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => handleSaveToCollection(c._id)}
                    className="w-full text-left px-4 py-3 bg-[#f5f5f5] hover:bg-[#e5e5e5] flex justify-between items-center text-sm font-medium"
                  >
                    <span>{c.name}</span>
                    <span className="text-xs text-[#707072]">{c.products?.length || 0}</span>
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
