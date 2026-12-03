import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, Search, ShieldCheck, Star, Truck } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { HERO_BANNER_IMAGE } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { VehicleSelector } from '../components/VehicleSelector';

export const HomePage: React.FC = () => {
  const { products, categories, brands, banners, showToast } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'best' | 'new' | 'deals'>('best');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const navigate = useNavigate();

  const exteriorCategories = useMemo(
    () => categories.filter((c) => c.portal === 'exterior'),
    [categories]
  );
  const interiorCategories = useMemo(
    () => categories.filter((c) => c.portal === 'interior'),
    [categories]
  );

  const showcaseProducts = useMemo(() => {
    if (activeTab === 'best') return products.filter((p) => p.bestSeller).slice(0, 6);
    if (activeTab === 'new') return products.filter((p) => p.isNewArrival).slice(0, 6);
    return products
      .filter((p) => p.discountPrice > 0 && p.discountPrice < p.price)
      .slice(0, 6);
  }, [products, activeTab]);

  const offerBanner = banners.find((b) => b.placement === 'offer_strip' && b.active);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    setSubscribing(true);
    const id = email.replace(/[^a-z0-9]/g, '-').slice(0, 100);
    try {
      await setDoc(doc(db, 'newsletterSubscribers', id), {
        email,
        createdAt: serverTimestamp(),
      });
      setSubscribed(true);
      setNewsletterEmail('');
      showToast('Subscribed to AUTOHUB spare part alerts.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `newsletterSubscribers/${id}`);
    } finally {
      setSubscribing(false);
    }
  };

  const testimonials = [
    {
      name: 'Raghavendra Rao',
      role: 'Fleet Maintenance Lead, Deccan Mobility',
      quote:
        'Matching Bosch wiper blades and Brembo rotors across our 18-car Swift and Creta fleet used to take hours of phone calls. AUTOHUB compatibility search cut ordering time to under five minutes.',
      rating: 5,
    },
    {
      name: 'Ananya Deshmukh',
      role: 'Hyundai Creta Owner, Pune',
      quote:
        'Ordered the 7D floor mat set and Bi-LED projector assembly. Every SKU arrived with clear tracking milestones and fit cleanly without cutting factory couplers.',
      rating: 5,
    },
    {
      name: 'Vikramjit Singh',
      role: 'Independent Workshop Owner, Chandigarh',
      quote:
        'Having small interior spare parts like power window switches and HEPA cabin filters listed with pin counts and vehicle years prevents wrong-part returns.',
      rating: 5,
    },
  ];

  return (
    <div className="bg-slate-50">
      {/* Hero Banner */}
      <section className="relative bg-[#060B18] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Modern sports sedan inside the AUTOHUB automotive workshop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B18]/95 via-[#0B132B]/80 to-[#060B18]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-orange-400 mb-3">
              AUTOHUB · Everything Your Car Needs, All in One Place
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-5 text-balance">
              Find Every Spare Part Your Car Needs
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
              Discover, compare, and order OEM-grade exterior components, interior upgrades, and precision small spares matched to your exact vehicle make, model, and year.
            </p>

            {/* Primary Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-3 mb-7">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by part name, SKU, brand (e.g. Brembo, LED, Wiper, Swift)..."
                  className="w-full h-12 pl-11 pr-4 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <button
                type="submit"
                className="h-12 px-6 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search Parts
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/exterior"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0B132B] hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Exterior Parts Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/interior"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-500 hover:border-orange-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Interior Parts Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Selection Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <VehicleSelector />
      </section>

      {/* Exterior & Interior Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Exterior Categories */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1">
                  Portal 01
                </p>
                <h2 className="text-2xl font-bold text-slate-900">Exterior Spare Parts</h2>
              </div>
              <Link
                to="/exterior"
                className="text-sm font-semibold text-[#0B132B] hover:text-orange-600 inline-flex items-center gap-1 whitespace-nowrap"
              >
                Browse All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {exteriorCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/exterior?category=${encodeURIComponent(cat.id)}`}
                  className="p-4 rounded-lg border border-slate-200 hover:border-orange-500 hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-orange-600">
                      {cat.code ? `${cat.code}. ` : ''}
                      {cat.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Interior Categories */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1">
                  Portal 02
                </p>
                <h2 className="text-2xl font-bold text-slate-900">Interior Parts & Spares</h2>
              </div>
              <Link
                to="/interior"
                className="text-sm font-semibold text-[#0B132B] hover:text-orange-600 inline-flex items-center gap-1 whitespace-nowrap"
              >
                Browse All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {interiorCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/interior?category=${encodeURIComponent(cat.id)}`}
                  className="p-4 rounded-lg border border-slate-200 hover:border-orange-500 hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-orange-600">
                      {cat.code ? `${cat.code}. ` : ''}
                      {cat.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Catalog Showcase (Best Sellers / Latest Arrivals / Offers) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Curated Spare Parts Catalog
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Sample demonstration catalog in Indian Rupees (₹) across top exterior and interior assemblies.
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg self-start sm:self-auto">
            {[
              { id: 'best' as const, label: 'Best Sellers' },
              { id: 'new' as const, label: 'Latest Arrivals' },
              { id: 'deals' as const, label: 'Special Offers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0B132B] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
          >
            View Complete Catalog ({products.length} Sample Parts)
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Special Discount Strip */}
      {offerBanner && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-[#0B132B] text-white rounded-xl p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">
                Featured Offer {offerBanner.promoCode ? `· Code ${offerBanner.promoCode}` : ''}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">{offerBanner.title}</h2>
              {offerBanner.subtitle && (
                <p className="text-sm text-slate-300 leading-relaxed">{offerBanner.subtitle}</p>
              )}
            </div>
            <Link
              to={offerBanner.ctaLink || '/products'}
              className="px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {offerBanner.ctaText || 'Shop Offers'}
            </Link>
          </div>
        </section>
      )}

      {/* Featured Brands & Customer Trust */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Featured Automotive Brands</h2>
          <p className="text-sm text-slate-500 mt-1">
            Genuine OEM and aftermarket engineering leaders stocked across India.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-14">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="bg-white border border-slate-200 rounded-xl p-4 hover:border-orange-500 transition-colors"
            >
              <p className="text-sm font-bold text-slate-900">{brand.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{brand.origin}</p>
              {brand.specialty && (
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">{brand.specialty}</p>
              )}
            </Link>
          ))}
        </div>

        {/* Service Guarantees */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <CheckCircle2 className="w-6 h-6 text-orange-600 mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">Verified Fitment Matching</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every listing explicitly states whether vehicle compatibility is verified or requires chassis confirmation before dispatch.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Truck className="w-6 h-6 text-orange-600 mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">Pan-India Tracked Dispatch</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Free shipping on orders above ₹1,999 with real-time 7-stage order tracking from placement to doorstep delivery.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-orange-600 mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">Flexible Indian Checkout</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Supports Cash on Delivery (COD), UPI reference verification, and transparent sandbox payment gateway testing.
            </p>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Trusted by Car Owners & Workshops</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed mb-4 flex-1">"{t.quote}"</p>
              <div>
                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-orange-600 text-xs font-semibold uppercase tracking-wider mb-1">
              <Mail className="w-4 h-4" />
              Restock & Offer Alerts
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Subscribe for Maintenance Reminders & Parts Deals
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Receive seasonal brake, tyre, and cabin filter offers directly in your inbox.
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              You are subscribed to AUTOHUB alerts.
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex w-full lg:w-auto gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 lg:w-72 h-11 px-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="h-11 px-5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {subscribing ? 'Saving...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
