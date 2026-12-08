import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, Trash2, AlertTriangle, Box } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const INITIAL_PRODUCT = {
  name: '',
  sku: '',
  shortDescription: '',
  fullDescription: '',
  category: '',
  subcategory: '',
  tags: '',
  status: 'draft',
  availability: 'available_for_enquiry',
  isFeatured: false,
  isCustomizable: false,
  productionType: '',
  price: '',
  salePrice: '',
  currency: 'INR',
  dimensions: { lengthMm: '', widthMm: '', heightMm: '' },
  weightGrams: '',
  estimatedPrintTime: '',
  materials: [],
  colours: [],
  layerHeight: '',
  infillPercentage: '',
  printOrientationNotes: '',
  numberOfParts: '',
  assemblyRequired: false,
  mainImage: { url: '', publicId: '', alt: '' },
  gallery: [],
  model3d: { available: false, originalFilename: '', format: '', fileSize: 0, publicId: '', secureUrl: '' },
  paymentTerms: {
    advanceType: 'none',
    advanceValue: 0,
    remainingNote: '',
    instructions: '',
    refundPolicy: '',
    cancellationPolicy: '',
  },
};

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_PRODUCT);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [colours, setColours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/categories?includeAll=true'),
      api.get('/materials?includeAll=true'),
      api.get('/colours?includeAll=true'),
    ]).then(([cRes, mRes, colRes]) => {
      setCategories(cRes.data.data.categories || []);
      setMaterials(mRes.data.data.materials || []);
      setColours(colRes.data.data.colours || []);
    });

    if (isEdit) {
      api.get(`/admin/products/${id}`)
        .then((res) => {
          const p = res.data.data.product;
          setWarnings(res.data.data.machineWarnings || []);
          setForm({
            ...INITIAL_PRODUCT,
            ...p,
            category: p.category?._id || p.category || '',
            subcategory: p.subcategory?._id || p.subcategory || '',
            tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
            price: p.price ?? '',
            salePrice: p.salePrice ?? '',
            weightGrams: p.weightGrams ?? '',
            infillPercentage: p.infillPercentage ?? '',
            numberOfParts: p.numberOfParts ?? '',
            materials: (p.materials || []).map((m) => m._id || m),
            colours: (p.colours || []).map((c) => c._id || c),
            dimensions: {
              lengthMm: p.dimensions?.lengthMm ?? '',
              widthMm: p.dimensions?.widthMm ?? '',
              heightMm: p.dimensions?.heightMm ?? '',
            },
          });
        })
        .catch((err) => setError(getApiErrorMessage(err)))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [id, isEdit]);

  useEffect(() => {
    if (!form.category) {
      setSubcategories([]);
      return;
    }
    api.get(`/subcategories?categoryId=${form.category}&includeAll=true`)
      .then((res) => setSubcategories(res.data.data.subcategories || []))
      .catch(() => setSubcategories([]));
  }, [form.category]);

  const handleImageUpload = async (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(target);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/admin/uploads/image', fd);
      const img = res.data.data;
      if (target === 'main') {
        setForm((f) => ({ ...f, mainImage: { url: img.url, publicId: img.publicId, alt: f.name } }));
      } else {
        setForm((f) => ({
          ...f,
          gallery: [...f.gallery, { url: img.url, publicId: img.publicId, alt: f.name, order: f.gallery.length }],
        }));
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setUploading('');
    }
  };

  const handleModelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('model');
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/admin/uploads/model', fd);
      const m = res.data.data;
      setForm((f) => ({
        ...f,
        model3d: {
          available: true,
          originalFilename: m.originalFilename,
          format: m.format,
          fileSize: m.fileSize,
          publicId: m.publicId,
          secureUrl: m.secureUrl,
          previewUrl: m.previewUrl || '',
          uploadedAt: m.uploadedAt,
        },
      }));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setUploading('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        price: form.price === '' ? null : Number(form.price),
        salePrice: form.salePrice === '' ? null : Number(form.salePrice),
        weightGrams: form.weightGrams === '' ? null : Number(form.weightGrams),
        infillPercentage: form.infillPercentage === '' ? null : Number(form.infillPercentage),
        numberOfParts: form.numberOfParts === '' ? null : Number(form.numberOfParts),
        dimensions: {
          lengthMm: form.dimensions.lengthMm === '' ? null : Number(form.dimensions.lengthMm),
          widthMm: form.dimensions.widthMm === '' ? null : Number(form.dimensions.widthMm),
          heightMm: form.dimensions.heightMm === '' ? null : Number(form.dimensions.heightMm),
        },
        subcategory: form.subcategory || null,
      };

      const res = isEdit
        ? await api.put(`/admin/products/${id}`, payload)
        : await api.post('/admin/products', payload);

      setWarnings(res.data.data.machineWarnings || []);
      navigate('/admin/products');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">
        {isEdit ? 'Edit Product' : 'Create Product'}
      </h1>

      {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm">{error}</div>}
      {warnings.length > 0 && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          <div className="font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Machine Build-Volume Warnings
          </div>
          {warnings.map((w, i) => <p key={i}>• {w}</p>)}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
          <h2 className="font-semibold text-slate-900">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Product Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">SKU (Optional)</label>
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category *</label>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '' })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Subcategory</label>
              <select value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="">None</option>
                {subcategories.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Short Description</label>
            <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Full Description</label>
            <textarea rows={4} value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Tags (comma separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
        </div>

        {/* Pricing & Status */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
          <h2 className="font-semibold text-slate-900">Pricing, Status & Availability</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Actual Price (Required to publish)</label>
              <input type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Sale Price (Optional)</label>
              <input type="number" min={0} step="0.01" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Availability</label>
              <select value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="available_for_enquiry">Available for Enquiry</option>
                <option value="made_to_order">Made to Order</option>
                <option value="temporarily_unavailable">Temporarily Unavailable</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 pt-1 text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured Product</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isCustomizable} onChange={(e) => setForm({ ...form, isCustomizable: e.target.checked })} /> Customizable</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.assemblyRequired} onChange={(e) => setForm({ ...form, assemblyRequired: e.target.checked })} /> Assembly Required</label>
          </div>
        </div>

        {/* Dimensions & Materials */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
          <h2 className="font-semibold text-slate-900">Dimensions & Manufacturing</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <input type="number" min={0} placeholder="Length (mm)" value={form.dimensions.lengthMm} onChange={(e) => setForm({ ...form, dimensions: { ...form.dimensions, lengthMm: e.target.value } })} className="rounded-lg border border-slate-300 px-3 py-2" />
            <input type="number" min={0} placeholder="Width (mm)" value={form.dimensions.widthMm} onChange={(e) => setForm({ ...form, dimensions: { ...form.dimensions, widthMm: e.target.value } })} className="rounded-lg border border-slate-300 px-3 py-2" />
            <input type="number" min={0} placeholder="Height (mm)" value={form.dimensions.heightMm} onChange={(e) => setForm({ ...form, dimensions: { ...form.dimensions, heightMm: e.target.value } })} className="rounded-lg border border-slate-300 px-3 py-2" />
            <input type="number" min={0} placeholder="Weight (g)" value={form.weightGrams} onChange={(e) => setForm({ ...form, weightGrams: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
            <input placeholder="Est. Print Time" value={form.estimatedPrintTime} onChange={(e) => setForm({ ...form, estimatedPrintTime: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Materials</label>
              <div className="flex flex-wrap gap-2">
                {materials.map((m) => (
                  <label key={m._id} className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={form.materials.includes(m._id)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...form.materials, m._id]
                          : form.materials.filter((x) => x !== m._id);
                        setForm({ ...form, materials: next });
                      }}
                    />
                    {m.name}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Colours</label>
              <div className="flex flex-wrap gap-2">
                {colours.map((c) => (
                  <label key={c._id} className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={form.colours.includes(c._id)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...form.colours, c._id]
                          : form.colours.filter((x) => x !== c._id);
                        setForm({ ...form, colours: next });
                      }}
                    />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Media & 3D Model Uploads (Cloudinary) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
          <h2 className="font-semibold text-slate-900">Images & Optional 3D Model (Cloudinary)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Main Image</label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 cursor-pointer hover:bg-slate-50 text-xs font-medium">
                <Upload className="w-4 h-4" />
                {uploading === 'main' ? 'Uploading...' : 'Upload Main Image'}
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => handleImageUpload(e, 'main')} />
              </label>
              {form.mainImage?.url && (
                <div className="mt-2 flex items-center gap-3">
                  <img src={form.mainImage.url} alt="Main" className="w-16 h-16 rounded object-cover border" />
                  <button type="button" onClick={() => setForm({ ...form, mainImage: { url: '', publicId: '', alt: '' } })} className="text-xs text-rose-600">Remove</button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gallery Images</label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 cursor-pointer hover:bg-slate-50 text-xs font-medium">
                <Upload className="w-4 h-4" />
                {uploading === 'gallery' ? 'Uploading...' : 'Add Gallery Image'}
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => handleImageUpload(e, 'gallery')} />
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.gallery.map((g, i) => (
                  <div key={i} className="relative">
                    <img src={g.url} alt="Gallery" className="w-14 h-14 rounded object-cover border" />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, gallery: form.gallery.filter((_, idx) => idx !== i) })}
                      className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-medium text-slate-600 mb-1">3D Model (.stl, .step, .stp — Optional)</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 cursor-pointer hover:bg-slate-50 text-xs font-medium">
              <Box className="w-4 h-4" />
              {uploading === 'model' ? 'Uploading 3D Model...' : 'Upload 3D Model'}
              <input type="file" accept=".stl,.step,.stp" className="hidden" onChange={handleModelUpload} />
            </label>
            {form.model3d?.available && (
              <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span>
                  <strong>{form.model3d.originalFilename}</strong> ({form.model3d.format.toUpperCase()})
                </span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, model3d: { available: false, originalFilename: '', format: '', fileSize: 0, publicId: '', secureUrl: '' } })}
                  className="text-rose-600 font-medium"
                >
                  Remove Model
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Product-Specific Payment Terms */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-sm">
          <h2 className="font-semibold text-slate-900">Product-Specific Payment Terms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Advance Type</label>
              <select
                value={form.paymentTerms.advanceType}
                onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, advanceType: e.target.value } })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="none">To be discussed</option>
                <option value="percentage">Percentage Advance</option>
                <option value="fixed">Fixed Amount Advance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Advance Value (% or Amount)</label>
              <input
                type="number"
                min={0}
                value={form.paymentTerms.advanceValue}
                onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, advanceValue: Number(e.target.value) } })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <input
            placeholder="Remaining Payment Note"
            value={form.paymentTerms.remainingNote}
            onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, remainingNote: e.target.value } })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <textarea
            rows={2}
            placeholder="Payment Instructions"
            value={form.paymentTerms.instructions}
            onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, instructions: e.target.value } })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <textarea
              rows={2}
              placeholder="Refund Policy"
              value={form.paymentTerms.refundPolicy}
              onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, refundPolicy: e.target.value } })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <textarea
              rows={2}
              placeholder="Cancellation Policy"
              value={form.paymentTerms.cancellationPolicy}
              onChange={(e) => setForm({ ...form, paymentTerms: { ...form.paymentTerms, cancellationPolicy: e.target.value } })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-6 py-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
