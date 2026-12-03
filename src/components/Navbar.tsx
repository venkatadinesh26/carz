import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
  PackageSearch,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { banners, cartCount, setCartDrawerOpen, selectedVehicle } = useStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const announcement = banners.find((b) => b.placement === 'announcement' && b.active);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
      isActive
        ? 'text-white border-orange-500'
        : 'text-slate-300 border-transparent hover:text-white hover:border-slate-500'
    }`;

  return (
    <div className="sticky top-0 z-40">
      {announcement && !bannerDismissed && (
        <div className="bg-[#060B18] border-b border-slate-800/80 text-slate-200 px-4 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs">
            <p className="truncate font-medium">
              {announcement.title}
            </p>
            <div className="flex items-center gap-3 shrink-0">
              {announcement.ctaLink && (
                <Link
                  to={announcement.ctaLink}
                  className="text-orange-400 hover:text-orange-300 font-semibold whitespace-nowrap"
                >
                  {announcement.ctaText || 'View Offers'}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss announcement"
                className="text-slate-400 hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-[#0B132B] border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Website Logo */}
          <Link
            to="/"
            className="flex items-center whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg bg-white px-2.5 py-1 shadow-sm"
            aria-label="AUTOHUB Home"
          >
            <img
              src="/assets/aistudio/Modify_Carz__High-Performance_Automotive_Emblem_9a3a513e.png"
              alt="AUTOHUB Modify Carz Logo"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/exterior" className={navLinkClass}>
              Exterior Parts
            </NavLink>
            <NavLink to="/interior" className={navLinkClass}>
              Interior Parts
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              All Products
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Actions (Account, Track/Admin, Cart) */}
          <div className="flex items-center gap-2.5 shrink-0">
            {selectedVehicle.make && (
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="hidden xl:inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-2.5 py-1.5 rounded-md border border-slate-700/80 whitespace-nowrap shrink-0"
                title="Active vehicle compatibility filter"
              >
                <span>
                  {selectedVehicle.make} {selectedVehicle.model}
                </span>
              </button>
            )}

            <Link
              to="/track-order"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              title="Track Order"
            >
              <PackageSearch className="w-4 h-4" />
              <span className="hidden md:inline">Track Order</span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:text-orange-300 border border-orange-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white rounded-lg hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {user ? user.displayName?.split(' ')[0] || 'Account' : 'Login / Register'}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open shopping cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              <span className="tabular-nums font-mono bg-[#0B132B]/40 px-1.5 py-0.5 rounded text-[11px]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#060B18] border-t border-slate-800 px-4 py-4 space-y-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/exterior', label: 'Exterior Parts' },
              { to: '/interior', label: 'Interior Parts' },
              { to: '/products', label: 'All Products' },
              { to: '/track-order', label: 'Track Order' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
              { to: '/account', label: user ? 'My Account' : 'Login / Register' },
              { to: '/admin', label: 'Admin Portal' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </div>
  );
};
