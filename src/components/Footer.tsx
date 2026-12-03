import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#060B18] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="inline-flex items-center bg-white rounded-lg px-3 py-1.5 mb-4 shadow-sm">
              <img
                src="/assets/aistudio/Modify_Carz__High-Performance_Automotive_Emblem_9a3a513e.png"
                alt="AUTOHUB Modify Carz Logo"
                referrerPolicy="no-referrer"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Everything Your Car Needs, All in One Place. Verified exterior and interior automotive spare parts engineered for Indian roads.
            </p>
            <p className="text-xs text-slate-500">
              Demonstration storefront: sample catalog items and pricing shown for showcase purposes.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Shop Portals</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/exterior" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Exterior Parts Portal
                </Link>
              </li>
              <li>
                <Link to="/interior" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Interior Parts Portal
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-slate-400 hover:text-orange-400 transition-colors">
                  All Spare Parts
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Order Tracking
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company & Portals</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-orange-400 transition-colors">
                  About AUTOHUB
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Contact & Support Portal
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Customer Account & Wishlist
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-400 hover:text-orange-400 transition-colors">
                  Admin Management Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact Details (Sample)</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>Plot 42, Industrial Auto Hub, Sector 18, Gurugram, Haryana 122015</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="tabular-nums">+91 1800 120 4820 (Placeholder)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-orange-500 shrink-0" />
                <span>support@autohub-demo.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Mon – Sat: 9:30 AM – 7:30 PM IST</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AUTOHUB – Complete Car Spare Parts Store. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/contact" className="hover:text-slate-300 transition-colors">
              Fitment Help
            </Link>
            <Link to="/track-order" className="hover:text-slate-300 transition-colors">
              Dispatch Status
            </Link>
            <Link to="/about" className="hover:text-slate-300 transition-colors">
              Warranty Standards
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
