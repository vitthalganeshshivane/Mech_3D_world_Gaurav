import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Box, Check } from 'lucide-react';
import { formatCurrency, AVAILABILITY_LABELS } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';

export default function ProductCard({ product, wishlisted = false, onWishlistChange }) {
  const { customer } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isUnavailable =
    product.availability === 'temporarily_unavailable' || product.availability === 'archived';

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!customer) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart({ productId: product._id, quantity: 1 });
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!customer) {
      navigate('/login');
      return;
    }
    if (wishlisted) {
      await api.delete(`/wishlist/${product._id}`);
    } else {
      await api.post(`/wishlist/${product._id}`);
    }
    if (onWishlistChange) onWishlistChange(product._id, !wishlisted);
  };

  const displayPrice =
    product.salePrice !== null && product.salePrice !== undefined ? product.salePrice : product.price;

  return (
    <div className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 hover:shadow-md transition-all">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] bg-slate-100 overflow-hidden block">
        {product.mainImage?.url ? (
          <img
            src={product.mainImage.url}
            alt={product.mainImage.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
            <Box className="w-10 h-10 mb-1" />
            <span className="text-xs">No image</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-semibold uppercase tracking-wide">
              Featured
            </span>
          )}
          {product.model3d?.available && (
            <span className="px-2 py-0.5 rounded bg-slate-900/85 text-white text-[11px] font-medium">
              3D Model
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full border transition-colors ${
            wishlisted
              ? 'bg-rose-50 border-rose-200 text-rose-600'
              : 'bg-white/90 border-slate-200 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <span className="truncate">{product.category?.name || 'Uncategorized'}</span>
          <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
            {AVAILABILITY_LABELS[product.availability] || product.availability}
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="font-semibold text-slate-900 hover:text-amber-600 transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(displayPrice, product.currency)}
            </span>
            {product.salePrice !== null && product.salePrice !== undefined && product.price > product.salePrice && (
              <span className="ml-2 text-xs text-slate-400 line-through">
                {formatCurrency(product.price, product.currency)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={adding || isUnavailable}
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
            {added ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
