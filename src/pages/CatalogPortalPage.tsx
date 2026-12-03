import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { VehicleSelector } from '../components/VehicleSelector';
import { getEffectivePrice } from '../utils/format';
import type { PortalType } from '../types';

interface CatalogPortalPageProps {
  portal?: PortalType | 'all';
}

export const CatalogPortalPage: React.FC<CatalogPortalPageProps> = ({ portal = 'all' }) => {
  const { products, categories, brands, selectedVehicle, matchesSelectedVehicle } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('category') || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [maxPrice, setMaxPrice] = useState<number>(30000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [vehicleFilterOnly, setVehicleFilterOnly] = useState(Boolean(selectedVehicle.make));
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
    setSelectedCategoryId(searchParams.get('category') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setSelectedSubcategory('');
  }, [portal, searchParams]);

  useEffect(() => {
    if (selectedVehicle.make) {
      setVehicleFilterOnly(true);
    }
  }, [selectedVehicle.make, selectedVehicle.model]);

  const portalCategories = useMemo(
    () =>
      portal === 'all'
        ? categories
        : categories.filter((c) => c.portal === portal),
    [categories, portal]
  );

  const activeCategory = useMemo(
    () => portalCategories.find((c) => c.id === selectedCategoryId),
    [portalCategories, selectedCategoryId]
  );

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = products.filter((p) => {
      if (portal !== 'all' && p.portal !== portal) return false;
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) return false;
      if (selectedSubcategory && p.subcategory !== selectedSubcategory) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;

      const price = getEffectivePrice(p.price, p.discountPrice);
      if (price > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (vehicleFilterOnly && selectedVehicle.make && !matchesSelectedVehicle(p)) return false;

      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brand} ${p.categoryName} ${p.subcategory} ${p.description} ${(p.compatibility || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const pa = getEffectivePrice(a.price, a.discountPrice);
      const pb = getEffectivePrice(b.price, b.discountPrice);
      if (sortBy === 'price_asc') return pa - pb;
      if (sortBy === 'price_desc') return pb - pa;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.featured || b.bestSeller) - Number(a.featured || a.bestSeller);
    });
  }, [
    products,
    portal,
    selectedCategoryId,
    selectedSubcategory,
    selectedBrand,
    maxPrice,
    inStockOnly,
    minRating,
    vehicleFilterOnly,
    selectedVehicle.make,
    matchesSelectedVehicle,
    searchText,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchText('');
    setSelectedCategoryId('');
    setSelectedSubcategory('');
    setSelectedBrand('');
    setMaxPrice(30000);
    setInStockOnly(false);
    setMinRating(0);
    setVehicleFilterOnly(false);
    setSearchParams({});
  };

  const portalHeading =
    portal === 'exterior'
      ? 'Exterior Automobile Spare Parts'
      : portal === 'interior'
      ? 'Interior Spare Parts & Accessories'
      : 'All Car Spare Parts';

  const portalSubheading =
    portal === 'exterior'
      ? 'Tyres, wheels, lighting systems, body panels, mirrors, glass, wipers, braking & suspension components.'
      : portal === 'interior'
      ? 'Seating covers, 3D/7D floor mats, steering & controls, infotainment electronics, safety kits, and small OEM cabin switches.'
      : 'Complete searchable inventory across exterior hardware and interior cabin assemblies.';

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Filter className="w-4 h-4 text-orange-600" />
            Catalog Filters
          </h3>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-slate-500 hover:text-orange-600 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <label className="block text-xs font-medium text-slate-600 mb-1.5">Search Parts / SKU</label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Name, SKU, or brand..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Product Category
        </h4>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryId('');
              setSelectedSubcategory('');
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              !selectedCategoryId
                ? 'bg-[#0B132B] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {portalCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategoryId(cat.id);
                setSelectedSubcategory('');
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategoryId === cat.id
                  ? 'bg-[#0B132B] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.code ? `${cat.code}. ` : ''}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold uppercase tracking-wider text-slate-500">Max Price</span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={30000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-orange-600 cursor-pointer"
        />
      </div>

      {/* Brand Filter */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Brand
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Rating & Availability */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded border-slate-300 accent-orange-600"
          />
          <span>In-stock items only</span>
        </label>

        {selectedVehicle.make && (
          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={vehicleFilterOnly}
              onChange={(e) => setVehicleFilterOnly(e.target.checked)}
              className="rounded border-slate-300 accent-orange-600"
            />
            <span>
              Compatible with {selectedVehicle.make} {selectedVehicle.model}
            </span>
          </label>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Customer Rating
          </label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5 stars & above</option>
            <option value={4.0}>4.0 stars & above</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Portal Header */}
      <section className="bg-[#0B132B] text-white py-10 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">
            {portal === 'exterior'
              ? 'Portal 01 · Exterior Parts'
              : portal === 'interior'
              ? 'Portal 02 · Interior Parts'
              : 'Complete Spare Parts Directory'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{portalHeading}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl">{portalSubheading}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <VehicleSelector compact onApply={() => setVehicleFilterOnly(true)} />

        {/* Category & Subcategory Navigation Strip */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('');
                setSelectedSubcategory('');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                !selectedCategoryId
                  ? 'bg-orange-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All ({portal === 'all' ? '13' : portalCategories.length} Categories)
            </button>
            {portalCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSelectedSubcategory('');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategoryId === cat.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.code ? `${cat.code}. ` : ''}
                {cat.name}
              </button>
            ))}
          </div>

          {activeCategory?.subcategories && activeCategory.subcategories.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Subcategories:</span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory('')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  !selectedSubcategory
                    ? 'bg-[#0B132B] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All
              </button>
              {activeCategory.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    selectedSubcategory === sub
                      ? 'bg-[#0B132B] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Grid with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <aside className="hidden lg:block bg-white border border-slate-200 rounded-xl p-5 sticky top-24">
            {FilterPanel}
          </aside>

          <div className="lg:col-span-3 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                </button>
                <p className="text-sm text-slate-600">
                  Showing <span className="font-bold text-slate-900 tabular-nums">{filteredProducts.length}</span> parts
                  <span className="text-slate-400"> · Sample demonstration inventory</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="featured">Featured & Best Sellers</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                <p className="text-lg font-bold text-slate-900 mb-2">
                  No spare parts matched your filters
                </p>
                <p className="text-sm text-slate-500 mb-6">
                  Try widening your price range, clearing the vehicle filter, or searching a broader term.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative bg-white w-80 max-w-full h-full p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <span className="font-bold text-slate-900">Filter Parts</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
