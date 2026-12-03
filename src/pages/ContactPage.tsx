import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const ContactPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useStore();

  const [form, setForm] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      showToast('Please enter a message of at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name: form.name.trim().slice(0, 120),
        email: form.email.trim().slice(0, 200),
        phone: form.phone.trim().slice(0, 24),
        subject: form.subject.trim().slice(0, 160),
        message: form.message.trim().slice(0, 2500),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user?.uid) {
        payload.userId = user.uid;
      }

      const ref = await addDoc(collection(db, 'contactMessages'), payload);
      setSubmittedId(ref.id);
      setForm({
        name: user?.displayName || '',
        email: user?.email || '',
        phone: '',
        subject: '',
        message: '',
      });
      showToast('Your enquiry has been saved and routed to the AUTOHUB team.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'How do I verify spare part compatibility before ordering?',
      a: 'Use the 4-step Vehicle Selector (Manufacturer, Model, Year, Fuel Type). If a part shows "Compatibility Check Required", submit your VIN/chassis number or car model via this form before placing your order.',
    },
    {
      q: 'What payment methods are supported in India?',
      a: 'AUTOHUB supports Cash on Delivery (COD), UPI transfer with UTR reference verification, and a Test Sandbox Payment Gateway for checkout demonstrations.',
    },
    {
      q: 'How long does delivery take across India?',
      a: 'Orders above ₹1,999 qualify for free shipping. Dispatch status can be tracked across 7 stages on the Order Tracking page.',
    },
    {
      q: 'Are the products shown live warehouse stock?',
      a: 'Products marked as Sample Demonstration Data illustrate catalog structure, pricing in INR, and workflow behavior for this showcase store.',
    },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-[#0B132B] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">
            Portal 04 · Customer Support & Fitment Desk
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Contact AUTOHUB</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
            Need chassis compatibility confirmation, bulk workshop pricing, or order assistance? Reach our automotive parts desk directly.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Send an Enquiry</h2>
            <p className="text-xs text-slate-500 mb-6">
              All submitted messages are saved directly in our database and visible to administrators in the Admin Portal.
            </p>

            {submittedId ? (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
                <div className="flex items-center gap-2 font-bold text-base">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Enquiry Received
                </div>
                <p className="text-sm">
                  Reference ID: <span className="font-mono font-semibold">{submittedId}</span>. Our support specialist will review your request shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-4 py-2 rounded-lg bg-[#0B132B] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Fitment check / Order support"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share your vehicle model, manufacturing year, part SKU, or order number..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Store Details & Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">AUTOHUB Storefront Details</h2>
                <span className="text-xs text-slate-400">Placeholder Info</span>
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Store & Warehouse Address</p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      Plot 42, Industrial Auto Hub, Sector 18, Gurugram, Haryana 122015, India
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Support Helpline</p>
                    <p className="text-slate-600 text-xs font-mono mt-0.5">+91 1800 120 4820 (Placeholder)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <p className="text-slate-600 text-xs mt-0.5">support@autohub-demo.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Business Hours</p>
                    <p className="text-slate-600 text-xs mt-0.5">
                      Monday – Saturday · 9:30 AM – 7:30 PM IST
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3">
                <a
                  href="https://wa.me/9118001204820"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Parts Desk
                </a>
                <a
                  href="mailto:support@autohub-demo.in"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:border-slate-400 text-xs font-semibold"
                >
                  Email Support
                </a>
              </div>
            </div>

            {/* Map Integration Placeholder */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Store Location Map (Integration Placeholder)
              </h3>
              <div className="rounded-lg bg-slate-100 border border-slate-200 p-6 text-center space-y-2">
                <MapPin className="w-8 h-8 text-orange-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-800">
                  AUTOHUB Sector 18 Hub · 28.4894° N, 77.0717° E
                </p>
                <p className="text-xs text-slate-500">
                  Connect Google Maps Embed or Maps JavaScript API with your live store coordinates once finalized.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-orange-600" />
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{faq.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
