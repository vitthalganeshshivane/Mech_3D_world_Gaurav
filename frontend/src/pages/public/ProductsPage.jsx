import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/products/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function ProductsPage() {
  const { slug: categoryRouteSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [colours, setColours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filters = {
    search: searchParams.get('search') || '',
    category: categoryRouteSlug || searchParams.get('category') || '',
    subcategory: searchParams.get('subcategory') || '',
    material: searchParams.get('material') || '',
    colour: searchParams.get('colour') || '',
    priceMin: searchParams.get('priceMin') || '',
    priceMax: searchParams.get('priceMax') || '',
    maxLength: searchParams.get('maxLength') || '',
    maxWidth: searchParams.get('maxWidth') || '',
    maxHeight: searchParams.get('maxHeight') || '',
    customizable: searchParams.get('customizable') || '',
    featured: searchParams.get('featured') || '',
    madeToOrder: searchParams.get('madeToOrder') || '',
    availability: searchParams.get('availability') || '',
    sort: searchParams.get('sort') || 'newest',
    page: searchParams.get('page') || '1',
  };

  useEffect(() => {
    document.title = 'Product Catalogue — Mech3D World';
    Promise.all([
      api.get('/categories'),
      api.get('/materials'),
      api.get('/colours'),
    ]).then(([cRes, mRes, colRes]) => {
      setCategories(cRes.data.data.categories || []);
      setMaterials(mRes.data.data.materials || []);
      setColours(colRes.data.data.colours || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!filters.category) {
      setSubcategories([]);
      return;
    }
    const matchedCat = categories.find(
      (c) => c._id === filters.category || c.slug === filters.category
    );
    if (!matchedCat) {
      setSubcategories([]);
      return;
    }
    api.get(`/subcategories?categoryId=${matchedCat._id}`)
      .then((res) => setSubcategories(res.data.data.subcategories || []))
      .catch(() => setSubcategories([]));
  }, [filters.category, categories]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      const res = await api.get(`/products?${params.toString()}`);
      setProducts(res.data.data.products || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [searchParams, categoryRouteSlug]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key === 'category') next.delete('subcategory');
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Product Catalogue</h1>
          <p className="text-sm text-slate-500 mt-1">
            {pagination.total} published product{pagination.total === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-semibold text-sm text-slate-900">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 hover:underline"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  placeholder="Name, SKU, tag..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {subcategories.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Subcategory</label>
                <select
                  value={filters.subcategory}
                  onChange={(e) => updateFilter('subcategory', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">All Subcategories</option>
                  {subcategories.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Material</label>
              <select
                value={filters.material}
                onChange={(e) => updateFilter('material', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Materials</option>
                {materials.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Colour</label>
              <select
                value={filters.colour}
                onChange={(e) => updateFilter('colour', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Colours</option>
                {colours.map((col) => (
                  <option key={col._id} value={col._id}>{col.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Price Range (INR)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.priceMin}
                  onChange={(e) => updateFilter('priceMin', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.priceMax}
                  onChange={(e) => updateFilter('priceMax', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Max Dimensions (mm)</label>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="number"
                  placeholder="L"
                  value={filters.maxLength}
                  onChange={(e) => updateFilter('maxLength', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  placeholder="W"
                  value={filters.maxWidth}
                  onChange={(e) => updateFilter('maxWidth', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  placeholder="H"
                  value={filters.maxHeight}
                  onChange={(e) => updateFilter('maxHeight', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Availability</label>
              <select
                value={filters.availability}
                onChange={(e) => updateFilter('availability', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any</option>
                <option value="available_for_enquiry">Available for Enquiry</option>
                <option value="made_to_order">Made to Order</option>
              </select>
            </div>

            <div className="space-y-2 pt-1 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.customizable === 'true'}
                  onChange={(e) => updateFilter('customizable', e.target.checked ? 'true' : '')}
                />
                <span>Customizable only</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.featured === 'true'}
                  onChange={(e) => updateFilter('featured', e.target.checked ? 'true' : '')}
                />
                <span>Featured only</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.madeToOrder === 'true'}
                  onChange={(e) => updateFilter('madeToOrder', e.target.checked ? 'true' : '')}
                />
                <span>Made to order</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <LoadingSpinner label="Loading catalogue..." />
          ) : error ? (
            <EmptyState title="Unable to load products" description={error} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try adjusting or clearing your filters to see more products."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
                >
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => updateFilter('page', String(pageNum))}
                        className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border ${
                          pagination.page === pageNum
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
