import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, FolderHeart, Trash2, Plus, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export function WishlistPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/wishlist')
      .then((res) => setProducts(res.data.data.products || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    await api.delete(`/wishlist/${id}`);
    setProducts((prev) => prev.filter((p) => p._id !== id));
  };

  const moveToCart = async (id) => {
    await addToCart({ productId: id, quantity: 1 });
    await remove(id);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">My Wishlist</h1>
      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save products you like while browsing the catalogue."
          action={<Link to="/products" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Explore Catalogue</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p._id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
              <Link to={`/products/${p.slug}`} className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                  {p.mainImage?.url && <img src={p.mainImage.url} alt={p.name} className="w-full h-full object-cover" />}
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{p.name}</div>
                  <div className="text-xs font-bold text-slate-700 mt-1">{formatCurrency(p.salePrice ?? p.price, p.currency)}</div>
                </div>
              </Link>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => moveToCart(p._id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:underline"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
                </button>
                <button type="button" onClick={() => remove(p._id)} className="text-xs text-rose-600 hover:underline">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/collections')
      .then((res) => setCollections(res.data.data.collections || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/collections', { name, description });
    setName('');
    setDescription('');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this collection?')) return;
    await api.delete(`/collections/${id}`);
    load();
  };

  const handleRemoveProduct = async (colId, prodId) => {
    await api.delete(`/collections/${colId}/products/${prodId}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Custom Collections</h1>

      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New collection name (e.g., Mechanical Projects)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      {collections.length === 0 ? (
        <EmptyState
          icon={FolderHeart}
          title="No custom collections yet"
          description="Organize your favourite 3D printed parts into project folders."
        />
      ) : (
        <div className="space-y-4">
          {collections.map((col) => (
            <div key={col._id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">{col.name}</h2>
                  {col.description && <p className="text-xs text-slate-500">{col.description}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{col.products?.length || 0} item(s)</span>
                  <button type="button" onClick={() => handleDelete(col._id)} className="text-slate-400 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {col.products?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {col.products.map((p) => (
                    <div key={p._id} className="border border-slate-100 rounded-lg p-3 flex items-center justify-between gap-2">
                      <Link to={`/products/${p.slug}`} className="text-sm font-medium text-slate-800 hover:text-amber-600 truncate">
                        {p.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(col._id, p._id)}
                        className="text-xs text-rose-600 shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
