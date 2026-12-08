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

  const hasSale =
    product.salePrice !== null &&
    product.salePrice !== undefined &&
    product.price > product.salePrice;
  const displayPrice = hasSale ? product.salePrice : product.price;
  const discountPct = hasSale ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;

  return (
    <div className="bg-white rounded-none p-0 flex flex-col">
      <Link to={`/products/${product.slug}`} className="relative aspect-square bg-[#f5f5f5] overflow-hidden block">
        {product.mainImage?.url ? (
          <img
            src={product.mainImage.url}
            alt={product.mainImage.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#9e9ea0]">
            <Box className="w-10 h-10 mb-1" />
            <span className="text-xs font-medium">No Image</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="bg-white border border-[#cacacb] text-[#111111] rounded-full px-3 py-1 text-xs font-medium">
              Featured
            </span>
          )}
          {product.model3d?.available && (
            <span className="bg-white border border-[#cacacb] text-[#111111] rounded-full px-3 py-1 text-xs font-medium">
              3D Model
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white text-[#111111] flex items-center justify-center transition-transform active:scale-95 active:opacity-75"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#111111]' : ''}`} />
        </button>
      </Link>

      <div className="pt-3 flex flex-col flex-1 space-y-1">
        {product.colours?.length > 0 && (
          <div className="flex items-center gap-1.5 pb-1">
            {product.colours.slice(0, 6).map((c) => (
              <span
                key={c._id}
                title={c.name}
                className="w-3 h-3 rounded-full border border-[#cacacb]"
                style={{ backgroundColor: c.hexCode || '#111111' }}
              />
            ))}
          </div>
        )}

        <Link to={`/products/${product.slug}`} className="text-base font-medium text-[#111111] leading-snug line-clamp-1">
          {product.name}
        </Link>

        <div className="text-sm font-medium text-[#707072] line-clamp-1">
          {product.category?.name || 'Uncategorized'} • {AVAILABILITY_LABELS[product.availability] || product.availability}
        </div>

        <div className="pt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className={`text-base font-medium ${hasSale ? 'text-[#d30005]' : 'text-[#111111]'}`}>
              {formatCurrency(displayPrice, product.currency)}
            </span>
            {hasSale && (
              <>
                <span className="text-sm font-medium text-[#707072] line-through">
                  {formatCurrency(product.price, product.currency)}
                </span>
                <span className="text-sm font-medium text-[#d30005]">{discountPct}% off</span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={adding || isUnavailable}
            onClick={handleAddToCart}
            aria-label="Add to enquiry bag"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#f5f5f5] text-[#111111] text-xs font-medium transition-transform active:scale-95 active:opacity-75 disabled:opacity-40"
          >
            {added ? <Check className="w-3.5 h-3.5 text-[#007d48]" /> : <ShoppingBag className="w-3.5 h-3.5" />}
            {added ? 'Added' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
