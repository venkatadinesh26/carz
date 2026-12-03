import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedCatalog';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-[#0B132B] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">
              About AUTOHUB
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything Your Car Needs, All in One Place.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed mb-6">
              AUTOHUB is built to eliminate guesswork in automotive spare parts shopping. Whether you need highway-grade tubeless tyres, ventilated brake discs, 7D cabin mats, or a single OEM power window switch, every listing is organized by exact vehicle fitment and transparent specifications.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/exterior"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold"
              >
                Explore Exterior Parts
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-500 text-white hover:border-orange-500 text-sm font-semibold"
              >
                Contact Support
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={HERO_BANNER_IMAGE}
              alt="AUTOHUB automotive engineering bay"
              referrerPolicy="no-referrer"
              className="w-full h-64 sm:h-72 object-cover rounded-xl border border-slate-700"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Wrench className="w-6 h-6 text-orange-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900 mb-1.5">13 Part Categories</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Structured across 6 Exterior assemblies and 7 Interior cabin categories down to clips and cabin filters.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <CheckCircle2 className="w-6 h-6 text-orange-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900 mb-1.5">Honest Compatibility</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We never claim universal fitment where chassis specs differ—unverified items prompt pre-dispatch support review.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Truck className="w-6 h-6 text-orange-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900 mb-1.5">Tracked Delivery</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              7-stage live fulfillment updates from order confirmation to final doorstep delivery across India.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-orange-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900 mb-1.5">Transparent Checkout</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clear payment states for COD, manual UPI reference verification, and sandbox gateway testing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
