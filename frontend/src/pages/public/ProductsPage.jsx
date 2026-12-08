import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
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
  const [showFilters, setShowFilters] = useState(true);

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
    document.title = 'Catalogue — Mech3D World';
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
    <div>
      {/* Sticky Sub-nav Strip */}
      <div className="bg-white hairline-inset-bottom sticky top-[92px] z-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-medium text-[#111111]">
              Catalogue ({pagination.total})
            </h1>
          </div>

          <div className="flex items-center gap-6 text-base font-medium text-[#111111]">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center gap-2"
            >
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="bg-transparent text-[#111111] font-medium text-base outline-none cursor-pointer"
            >
              <option value="newest">Sort By: Newest</option>
              <option value="oldest">Sort By: Oldest</option>
              <option value="price_asc">Price: Low-High</option>
              <option value="price_desc">Price: High-Low</option>
              <option value="name_asc">Name: A-Z</option>
              <option value="name_desc">Name: Z-A</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 flex flex-col lg:flex-row gap-8">
        {/* Left Filter Rail (~220px) */}
        {showFilters && (
          <aside className="w-full lg:w-[220px] shrink-0 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#cacacb]">
              <span className="text-base font-medium text-[#111111]">Filters</span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium underline text-[#707072] hover:text-[#111111]"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Keyword or SKU"
                className="search-pill-input w-full text-sm"
              />
            </div>

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Category</label>
              <select
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full bg-[#f5f5f5] rounded-full px-3 py-2 text-sm text-[#111111] outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {subcategories.length > 0 && (
              <div className="pb-4 border-b border-[#cacacb] space-y-2">
                <label className="block text-sm font-medium text-[#111111]">Subcategory</label>
                <select
                  value={filters.subcategory}
                  onChange={(e) => updateFilter('subcategory', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-3 py-2 text-sm text-[#111111] outline-none"
                >
                  <option value="">All Subcategories</option>
                  {subcategories.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Material</label>
              <select
                value={filters.material}
                onChange={(e) => updateFilter('material', e.target.value)}
                className="w-full bg-[#f5f5f5] rounded-full px-3 py-2 text-sm text-[#111111] outline-none"
              >
                <option value="">All Materials</option>
                {materials.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Colour</label>
              <select
                value={filters.colour}
                onChange={(e) => updateFilter('colour', e.target.value)}
                className="w-full bg-[#f5f5f5] rounded-full px-3 py-2 text-sm text-[#111111] outline-none"
              >
                <option value="">All Colours</option>
                {colours.map((col) => (
                  <option key={col._id} value={col._id}>{col.name}</option>
                ))}
              </select>
            </div>

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Price Range (INR)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.priceMin}
                  onChange={(e) => updateFilter('priceMin', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-3 py-1.5 text-sm outline-none"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.priceMax}
                  onChange={(e) => updateFilter('priceMax', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-3 py-1.5 text-sm outline-none"
                />
              </div>
            </div>

            <div className="pb-4 border-b border-[#cacacb] space-y-2">
              <label className="block text-sm font-medium text-[#111111]">Max Dimensions (mm)</label>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="number"
                  placeholder="L"
                  value={filters.maxLength}
                  onChange={(e) => updateFilter('maxLength', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-2.5 py-1.5 text-xs outline-none"
                />
                <input
                  type="number"
                  placeholder="W"
                  value={filters.maxWidth}
                  onChange={(e) => updateFilter('maxWidth', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-2.5 py-1.5 text-xs outline-none"
                />
                <input
                  type="number"
                  placeholder="H"
                  value={filters.maxHeight}
                  onChange={(e) => updateFilter('maxHeight', e.target.value)}
                  className="w-full bg-[#f5f5f5] rounded-full px-2.5 py-1.5 text-xs outline-none"
                />
              </div>
            </div>

            <div className="space-y-2.5 text-sm font-medium text-[#111111]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.customizable === 'true'}
                  onChange={(e) => updateFilter('customizable', e.target.checked ? 'true' : '')}
                  className="accent-[#111111]"
                />
                <span>Customizable</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.featured === 'true'}
                  onChange={(e) => updateFilter('featured', e.target.checked ? 'true' : '')}
                  className="accent-[#111111]"
                />
                <span>Featured</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.madeToOrder === 'true'}
                  onChange={(e) => updateFilter('madeToOrder', e.target.checked ? 'true' : '')}
                  className="accent-[#111111]"
                />
                <span>Made to Order</span>
              </label>
            </div>
          </aside>
        )}

        {/* Product Grid (3-up desktop, 2-up tablet, 1-up mobile, 8px gutters) */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner label="Loading catalogue..." />
          ) : error ? (
            <EmptyState title="Unable to load products" description={error} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try adjusting or clearing your filters to see more products."
              action={
                <button type="button" onClick={resetFilters} className="btn-nike-primary">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-2 gap-y-8 sm:gap-x-4">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const active = pagination.page === pageNum;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => updateFilter('page', String(pageNum))}
                        className={`px-4 py-2 rounded-full text-sm font-medium border ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#111111] border-[#cacacb]'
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
