import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Star, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import ProductCard from '../../components/products/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function HomePage() {
  const { settings } = useSettings();
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = `${settings?.businessName || 'Mech3D World'} — Precision 3D Printing`;
    let active = true;
    async function loadHome() {
      try {
        const [featRes, recRes, catRes, revRes] = await Promise.all([
          api.get('/products?featured=true&limit=4'),
          api.get('/products?sort=newest&limit=4'),
          api.get('/categories'),
          api.get('/reviews/public?limit=6'),
        ]);
        if (!active) return;
        setFeatured(featRes.data.data.products || []);
        setRecent(recRes.data.data.products || []);
        setCategories((catRes.data.data.categories || []).slice(0, 6));
        setReviews(revRes.data.data.reviews || []);
      } catch {
        // Handled with empty states
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, [settings?.businessName]);

  return (
    <div className="space-y-12 pb-12">
      {/* Editorial Campaign Hero */}
      <section className="max-w-[1440px] mx-auto px-0 sm:px-8 pt-0 sm:pt-4">
        <div className="bg-[#111111] text-white min-h-[460px] sm:min-h-[540px] flex flex-col justify-end p-6 sm:p-12 relative overflow-hidden">
          <div className="max-w-3xl space-y-5 relative z-10">
            <h1 className="font-campaign-display text-[48px] sm:text-[64px] lg:text-[96px] text-white">
              {settings?.heroTitle || 'ENGINEERED IN 3D. BUILT TO ORDER.'}
            </h1>
            <p className="text-base font-normal text-[#cacacb] max-w-xl">
              {settings?.heroSubtitle ||
                'Precision 3D printed parts and custom additive manufacturing with transparent pricing, interactive 3D previews, and tailored quotations.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/products" className="btn-nike-on-image">
                Explore Catalogue
              </Link>
              <Link
                to="/custom-printing"
                className="inline-flex items-center justify-center rounded-full px-6 py-3 text-base font-medium border border-[#4b4b4d] text-white transition-transform active:scale-95 active:opacity-75"
              >
                Custom Printing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[24px] sm:text-[32px] font-medium text-[#111111]">Shop by Category</h2>
          <Link to="/products" className="text-base font-medium underline text-[#111111]">
            View All
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No categories published yet"
            description="Categories created by the administrator will appear here."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/categories/${cat.slug}`}
                className="relative aspect-[4/5] bg-[#f5f5f5] overflow-hidden block group"
              >
                {cat.image?.url ? (
                  <img src={cat.image.url} alt={cat.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#9e9ea0]">
                    <Box className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute bottom-4 left-4">
                  <span className="inline-flex items-center bg-white text-[#111111] rounded-full px-5 py-2 text-sm font-medium">
                    {cat.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[24px] sm:text-[32px] font-medium text-[#111111]">Featured</h2>
          <Link to="/products?featured=true" className="text-base font-medium underline text-[#111111]">
            See All
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : featured.length === 0 ? (
          <EmptyState
            title="No featured products yet"
            description="Featured products configured in the admin panel will be showcased here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-2">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Added */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[24px] sm:text-[32px] font-medium text-[#111111]">Just In</h2>
          <Link to="/products?sort=newest" className="text-base font-medium underline text-[#111111]">
            Browse All
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : recent.length === 0 ? (
          <EmptyState
            title="Catalogue is currently empty"
            description="Products published by the administrator will appear here automatically."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-2">
            {recent.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Member / Manufacturing Benefits (#111111 cards, 0px radius) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <h2 className="text-[24px] sm:text-[32px] font-medium text-[#111111] mb-6">
          How Mech3D World Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="bg-[#111111] text-white p-8 flex flex-col justify-between min-h-[260px]">
            <div>
              <span className="text-xs font-medium text-[#9e9ea0]">01 / CATALOGUE &amp; SPECS</span>
              <h3 className="text-[24px] font-medium leading-tight mt-2">
                Select Parts &amp; Materials
              </h3>
              <p className="text-sm text-[#cacacb] mt-2">
                Browse parts with transparent INR pricing, interactive STL previews, and verified material options.
              </p>
            </div>
            <div className="pt-6">
              <Link to="/products" className="btn-nike-on-image text-sm px-5 py-2.5">
                Explore
              </Link>
            </div>
          </div>

          <div className="bg-[#111111] text-white p-8 flex flex-col justify-between min-h-[260px]">
            <div>
              <span className="text-xs font-medium text-[#9e9ea0]">02 / CUSTOM ENQUIRIES</span>
              <h3 className="text-[24px] font-medium leading-tight mt-2">
                Tailored Quotations
              </h3>
              <p className="text-sm text-[#cacacb] mt-2">
                Submit individual, bag, or custom 3D printing specifications for engineering review and formal quotation.
              </p>
            </div>
            <div className="pt-6">
              <Link to="/custom-printing" className="btn-nike-on-image text-sm px-5 py-2.5">
                Request Custom
              </Link>
            </div>
          </div>

          <div className="bg-[#111111] text-white p-8 flex flex-col justify-between min-h-[260px]">
            <div>
              <span className="text-xs font-medium text-[#9e9ea0]">03 / PRODUCTION &amp; DELIVERY</span>
              <h3 className="text-[24px] font-medium leading-tight mt-2">
                Live Progress Tracking
              </h3>
              <p className="text-sm text-[#cacacb] mt-2">
                Track agreed payment terms, print production stages, and dispatch updates directly in your dashboard.
              </p>
            </div>
            <div className="pt-6">
              <Link to="/register" className="btn-nike-on-image text-sm px-5 py-2.5">
                Join Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Approved Reviews */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <h2 className="text-[24px] sm:text-[32px] font-medium text-[#111111] mb-6">
          Customer Reviews
        </h2>
        {reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No approved reviews yet"
            description="Customer reviews will appear here once submitted and approved."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="bg-[#f5f5f5] p-6 space-y-3">
                <div className="flex items-center gap-1 text-[#111111]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#111111]" />
                  ))}
                </div>
                <h4 className="text-base font-medium text-[#111111]">{rev.title}</h4>
                <p className="text-sm text-[#39393b] line-clamp-4">{rev.content}</p>
                <div className="pt-3 border-t border-[#cacacb] text-xs font-medium text-[#707072] flex justify-between">
                  <span>{rev.customer?.fullName || 'Customer'}</span>
                  {rev.product?.slug && (
                    <Link to={`/products/${rev.product.slug}`} className="underline text-[#111111]">
                      {rev.product.name}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
