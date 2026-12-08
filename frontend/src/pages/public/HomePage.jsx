import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck, MessageSquare, Box, Star, Sliders } from 'lucide-react';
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
    document.title = `${settings?.businessName || 'Mech3D World'} — 3D Printing & Custom Manufacturing`;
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
        // Handled gracefully with empty states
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
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0 industrial-grid opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono uppercase tracking-wider mb-5">
              Precision Additive Manufacturing
            </span>
            <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight leading-tight">
              {settings?.heroTitle || 'Industrial-Grade 3D Printed Parts & Custom Manufacturing'}
            </h1>
            <p className="mt-5 text-lg text-slate-300 max-w-2xl leading-relaxed">
              {settings?.heroSubtitle ||
                'Explore ready-to-print mechanical and custom 3D parts with transparent pricing, interactive 3D previews, and tailored enquiry-based quotations.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 transition-colors"
              >
                Browse Catalogue <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/custom-printing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-800 text-white font-semibold border border-slate-700 hover:bg-slate-700 transition-colors"
              >
                Request Custom Print
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
                How Mech3D World Works
              </div>
              <ol className="space-y-3 text-sm text-slate-300">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-amber-400 font-mono text-xs flex items-center justify-center shrink-0">1</span>
                  <span>Browse catalogue parts or submit a custom 3D printing requirement.</span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-amber-400 font-mono text-xs flex items-center justify-center shrink-0">2</span>
                  <span>Review transparent pricing, specifications, and payment terms.</span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-amber-400 font-mono text-xs flex items-center justify-center shrink-0">3</span>
                  <span>Receive a formal quotation, confirm terms, and track production & delivery.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">Popular Categories</h2>
            <p className="text-sm text-slate-500 mt-1">Browse parts organized by application and category.</p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-amber-600 hover:text-amber-700">
            View all →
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/categories/${cat.slug}`}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:border-amber-500 hover:shadow-sm transition-all flex flex-col items-center text-center"
              >
                <div className="w-14 h-14 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center mb-3">
                  {cat.image?.url ? (
                    <img src={cat.image.url} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <Box className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <span className="text-sm font-semibold text-slate-900">{cat.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900">Featured Products</h2>
              <p className="text-sm text-slate-500 mt-1">Selected 3D printed components highlighted by our team.</p>
            </div>
            <Link to="/products?featured=true" className="text-sm font-semibold text-amber-600 hover:text-amber-700">
              See featured →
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">Recently Added</h2>
            <p className="text-sm text-slate-500 mt-1">Latest additions to the Mech3D World catalogue.</p>
          </div>
          <Link to="/products?sort=newest" className="text-sm font-semibold text-amber-600 hover:text-amber-700">
            Browse all →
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recent.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Services & Why Choose Us */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
              <Layers className="w-7 h-7 text-amber-400 mb-3" />
              <h3 className="text-lg font-bold">Tailored Material & Colour Options</h3>
              <p className="text-sm text-slate-300 mt-2">
                Select from administrator-curated filaments and finishes matched to your mechanical or visual needs.
              </p>
            </div>
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
              <Sliders className="w-7 h-7 text-amber-400 mb-3" />
              <h3 className="text-lg font-bold">Custom 3D Printing Enquiries</h3>
              <p className="text-sm text-slate-300 mt-2">
                Have a custom part or enclosure idea? Submit dimensions and specifications for a dedicated engineering review.
              </p>
            </div>
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
              <ShieldCheck className="w-7 h-7 text-amber-400 mb-3" />
              <h3 className="text-lg font-bold">Transparent Quotations & Tracking</h3>
              <p className="text-sm text-slate-300 mt-2">
                Every enquiry includes clear product payment terms, versioned quotations, and live production & delivery updates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Approved Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-6">
          <h2 className="text-2xl font-display font-bold text-slate-900">Customer Reviews</h2>
          <p className="text-sm text-slate-500 mt-1">Verified feedback approved by our moderation team.</p>
        </div>
        {reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No approved reviews yet"
            description="Customer reviews will appear here once submitted and approved."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev._id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <h4 className="font-semibold text-slate-900">{rev.title}</h4>
                <p className="text-sm text-slate-600 mt-1 line-clamp-4">{rev.content}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                  <span>{rev.customer?.fullName || 'Customer'}</span>
                  {rev.product?.slug && (
                    <Link to={`/products/${rev.product.slug}`} className="text-amber-600 hover:underline">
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
