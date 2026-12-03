import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  CarFront,
  Database,
  FolderKanban,
  Globe,
  LayoutDashboard,
  PackageCheck,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  Edit3,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR, formatTimestamp, slugifyId } from '../utils/format';
import type {
  Category,
  ContactMessage,
  Order,
  OrderStatus,
  PaymentStatus,
  PortalType,
  Product,
  UserProfile,
} from '../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'vehicles'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'reports'
  | 'website';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'pending_cod',
  'awaiting_upi_verification',
  'sandbox_authorized',
  'paid',
  'failed',
  'refunded',
];

export const AdminPortalPage: React.FC = () => {
  const { user, isAdmin, loading, signInWithGoogle } = useAuth();
  const {
    products,
    categories,
    vehicles,
    banners,
    coupons,
    isCatalogSeeded,
    seedingInProgress,
    seedDatabase,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [enquiries, setEnquiries] = useState<ContactMessage[]>([]);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    portal: 'exterior' as PortalType,
    categoryId: 'ext-tyres-wheels',
    subcategory: 'Car tyres',
    brand: 'Bosch',
    price: 2500,
    discountPrice: 2100,
    stock: 15,
    description: 'Sample spare part description with OEM specifications.',
    compatibilityText: 'Maruti Suzuki Swift, Hyundai Creta',
    compatibilityVerified: true,
    imageUrl: '',
    imageKind: 'part',
    featured: false,
    bestSeller: false,
    isNewArrival: true,
  });

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    portal: 'exterior' as PortalType,
    code: '',
    description: '',
    subcategoriesText: '',
    sortOrder: 14,
  });

  // Coupon Form State
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountPercent: 10,
    maxDiscount: 1000,
    minOrderAmount: 2000,
  });

  // Banner Edit State
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerPromo, setBannerPromo] = useState('');

  // Vehicle Form & Filter State
  const [vehicleBrandFilter, setVehicleBrandFilter] = useState('');
  const [vehicleForm, setVehicleForm] = useState({
    make: '',
    model: '',
    startYear: 2015,
    endYear: 2026,
    fuelTypesText: 'Petrol, Diesel',
  });

  useEffect(() => {
    if (!isAdmin) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => setCustomers(snap.docs.map((d) => d.data() as UserProfile)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubMsgs = onSnapshot(
      query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc')),
      (snap) =>
        setEnquiries(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
        ),
      (err) => handleFirestoreError(err, OperationType.LIST, 'contactMessages')
    );

    return () => {
      unsubOrders();
      unsubUsers();
      unsubMsgs();
    };
  }, [isAdmin]);

  useEffect(() => {
    const ann = banners.find((b) => b.id === 'top-announcement');
    if (ann) {
      setBannerTitle(ann.title);
      setBannerPromo(ann.promoCode || '');
    }
  }, [banners]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5);
    const outOfStock = products.filter((p) => p.stock === 0);
    const pendingOrders = orders.filter((o) =>
      ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery'].includes(
        o.status
      )
    );
    const completedOrders = orders.filter((o) => o.status === 'Delivered');

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      totalRevenue,
      lowStock,
      outOfStock,
      pendingCount: pendingOrders.length,
      completedCount: completedOrders.length,
    };
  }, [orders, products, customers]);

  // Top selling products aggregation from orders
  const topProductStats = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; rev: number }>();
    orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        o.items.forEach((item) => {
          const prev = counts.get(item.productId) || { name: item.name, qty: 0, rev: 0 };
          counts.set(item.productId, {
            name: item.name,
            qty: prev.qty + item.quantity,
            rev: prev.rev + item.price * item.quantity,
          });
        });
      });
    return Array.from(counts.values())
      .sort((a, b) => b.rev - a.rev)
      .slice(0, 5);
  }, [orders]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8 text-sm text-slate-600">
        Verifying administrator credentials...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#0B132B] text-orange-500 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1">
            Portal 03 · Restricted Access
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Admin Portal Login</h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in with an authorized administrator Google account to manage catalog, inventory, orders, and customer enquiries.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign In as Administrator
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4">
        <div className="max-w-lg mx-auto bg-white border border-rose-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Administrator Access Required</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your signed-in account (<span className="font-mono">{user.email}</span>) does not hold administrator privileges. All admin routes and Firestore mutations are server-verified via security rules.
          </p>
        </div>
      </div>
    );
  }

  // Admin Handlers
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === productForm.categoryId);
    const id = editingProductId || slugifyId(`${productForm.sku}-${productForm.name}`);
    const compatibility = productForm.compatibilityText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);

    const payload: Record<string, unknown> = {
      id,
      sku: productForm.sku.trim().slice(0, 60),
      name: productForm.name.trim().slice(0, 180),
      portal: productForm.portal,
      categoryId: productForm.categoryId,
      categoryName: (cat?.name || 'General Spare Parts').slice(0, 100),
      subcategory: productForm.subcategory.trim().slice(0, 100) || 'General',
      brand: productForm.brand.trim().slice(0, 80),
      price: Number(productForm.price),
      discountPrice: Math.min(Number(productForm.price), Number(productForm.discountPrice)),
      stock: Math.max(0, Math.floor(Number(productForm.stock))),
      rating: 4.7,
      reviewCount: 1,
      description: productForm.description.trim().slice(0, 2000),
      specifications: ['Added via AUTOHUB Admin Portal'],
      compatibility,
      compatibilityVerified: Boolean(productForm.compatibilityVerified),
      compatibilityNote: productForm.compatibilityVerified
        ? 'Verified by AUTOHUB administrator.'
        : 'Compatibility check required prior to dispatch.',
      imageUrl: productForm.imageUrl.trim().slice(0, 500),
      imageKind: productForm.imageKind || 'part',
      featured: Boolean(productForm.featured),
      bestSeller: Boolean(productForm.bestSeller),
      isNewArrival: Boolean(productForm.isNewArrival),
      isSampleData: true,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingProductId && isCatalogSeeded) {
        await updateDoc(doc(db, 'products', editingProductId), payload);
        showToast('Product updated in Firestore.');
      } else {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast(editingProductId ? 'Product saved to Firestore.' : 'New product added to Firestore.');
      }
      setEditingProductId(null);
      setProductForm({
        ...productForm,
        name: '',
        sku: '',
        imageUrl: '',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      sku: p.sku,
      portal: p.portal,
      categoryId: p.categoryId,
      subcategory: p.subcategory,
      brand: p.brand,
      price: p.price,
      discountPrice: p.discountPrice,
      stock: p.stock,
      description: p.description,
      compatibilityText: (p.compatibility || []).join(', '),
      compatibilityVerified: p.compatibilityVerified,
      imageUrl: p.imageUrl || '',
      imageKind: p.imageKind || 'part',
      featured: p.featured,
      bestSeller: p.bestSeller,
      isNewArrival: p.isNewArrival,
    });
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Product deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleUpdateStock = async (productId: string, nextStock: number) => {
    try {
      await updateDoc(doc(db, 'products', productId), {
        stock: Math.max(0, Math.floor(nextStock)),
        updatedAt: serverTimestamp(),
      });
      showToast('Stock updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingCatId || slugifyId(`${catForm.portal}-${catForm.name}`);
    const subcategories = catForm.subcategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    try {
      if (editingCatId) {
        await updateDoc(doc(db, 'categories', editingCatId), {
          name: catForm.name.trim().slice(0, 100),
          portal: catForm.portal,
          code: catForm.code.trim().slice(0, 10),
          description: catForm.description.trim().slice(0, 500),
          subcategories,
          sortOrder: Number(catForm.sortOrder),
          updatedAt: serverTimestamp(),
        });
        showToast('Category updated.');
      } else {
        await setDoc(doc(db, 'categories', id), {
          id,
          name: catForm.name.trim().slice(0, 100),
          portal: catForm.portal,
          code: catForm.code.trim().slice(0, 10),
          description: catForm.description.trim().slice(0, 500),
          subcategories,
          sortOrder: Number(catForm.sortOrder),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Category created.');
      }
      setEditingCatId(null);
      setCatForm({
        name: '',
        portal: 'exterior',
        code: '',
        description: '',
        subcategoriesText: '',
        sortOrder: categories.length + 1,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', catId));
      showToast('Category deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${catId}`);
    }
  };

  const handleUpdateOrder = async (
    order: Order,
    nextStatus: OrderStatus,
    nextPaymentStatus: PaymentStatus
  ) => {
    const nextHistory =
      nextStatus !== order.status
        ? [
            ...(order.statusHistory || []),
            {
              status: nextStatus,
              note: `Updated to ${nextStatus} by administrator.`,
              timestamp: new Date().toISOString(),
            },
          ].slice(0, 10)
        : order.statusHistory;

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        statusHistory: nextHistory,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order ${order.orderNumber} updated.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleUpdateEnquiryStatus = async (
    msgId: string,
    status: ContactMessage['status'],
    adminNotes: string
  ) => {
    try {
      await updateDoc(doc(db, 'contactMessages', msgId), {
        status,
        adminNotes: adminNotes.slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      showToast('Enquiry updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${msgId}`);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'banners', 'top-announcement'), {
        id: 'top-announcement',
        title: bannerTitle.trim().slice(0, 160),
        subtitle: 'Updated from Admin Portal',
        ctaText: 'Shop Offers',
        ctaLink: '/products',
        promoCode: bannerPromo.trim().toUpperCase().slice(0, 40),
        active: true,
        placement: 'announcement',
        updatedAt: serverTimestamp(),
      });
      showToast('Homepage announcement banner updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'banners/top-announcement');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponForm.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 3) return;
    try {
      await setDoc(doc(db, 'coupons', code), {
        code,
        description: couponForm.description.trim().slice(0, 200) || `${couponForm.discountPercent}% off`,
        discountPercent: Number(couponForm.discountPercent),
        maxDiscount: Number(couponForm.maxDiscount),
        minOrderAmount: Number(couponForm.minOrderAmount),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCouponForm({
        code: '',
        description: '',
        discountPercent: 10,
        maxDiscount: 1000,
        minOrderAmount: 2000,
      });
      showToast(`Coupon ${code} created.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${code}`);
    }
  };

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const make = vehicleForm.make.trim().slice(0, 60);
    const model = vehicleForm.model.trim().slice(0, 80);
    if (make.length < 2 || model.length < 1) return;
    const id = slugifyId(`${make}-${model}`);
    const years: number[] = [];
    const start = Math.min(vehicleForm.startYear, vehicleForm.endYear);
    const end = Math.max(vehicleForm.startYear, vehicleForm.endYear);
    for (let y = end; y >= start; y -= 1) {
      years.push(y);
    }
    const boundedYears = years.slice(0, 25);
    const fuelTypes = vehicleForm.fuelTypesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    if (boundedYears.length === 0 || fuelTypes.length === 0) {
      showToast('Please specify valid year range and fuel types.');
      return;
    }

    try {
      await setDoc(doc(db, 'vehicles', id), {
        id,
        make,
        model,
        years: boundedYears,
        fuelTypes,
        createdAt: serverTimestamp(),
      });
      setVehicleForm({ ...vehicleForm, model: '' });
      showToast(`Added ${make} ${model} to supported vehicles.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `vehicles/${id}`);
    }
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Boxes className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'vehicles', label: `Vehicles (${vehicles.length})`, icon: <CarFront className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <PackageCheck className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'inventory', label: 'Inventory', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'reports', label: 'Sales & Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'website', label: 'Website & Enquiries', icon: <Globe className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-[#0B132B] text-white border-b border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Portal 03 · AUTOHUB Command Center
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">Administrator Dashboard</h1>
          </div>

          <button
            type="button"
            disabled={seedingInProgress}
            onClick={() => void seedDatabase()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 self-start"
          >
            <Database className="w-4 h-4" />
            {seedingInProgress
              ? 'Syncing Catalog...'
              : isCatalogSeeded
              ? 'Reset Sample Catalog in Firestore'
              : 'Sync Sample Catalog to Firestore'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Horizontal Tab Bar */}
        <div className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-slate-200">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#0B132B] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-orange-500'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Total Revenue', val: formatINR(metrics.totalRevenue), sub: `${metrics.completedCount} delivered` },
                { label: 'Total Orders', val: String(metrics.totalOrders), sub: `${metrics.pendingCount} active / pending` },
                { label: 'Catalog Products', val: String(metrics.totalProducts), sub: `${metrics.lowStock.length} low stock` },
                { label: 'Registered Customers', val: String(metrics.totalCustomers), sub: `${enquiries.filter((e) => e.status === 'new').length} new enquiries` },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                    {kpi.val}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Transactions</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500">No customer orders recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4">Order ID</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Payment</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 8).map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                            {o.orderNumber}
                          </td>
                          <td className="py-3 pr-4 text-slate-700">{o.customerName}</td>
                          <td className="py-3 pr-4 text-xs font-mono text-slate-600">
                            {o.paymentMethod} · {o.paymentStatus}
                          </td>
                          <td className="py-3 pr-4 text-xs font-semibold text-orange-600">
                            {o.status}
                          </td>
                          <td className="py-3 text-right font-mono tabular-nums font-semibold">
                            {formatINR(o.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-600" />
                {editingProductId ? 'Edit Spare Part' : 'Add New Spare Part'}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">SKU / Part No *</label>
                  <input
                    type="text"
                    required
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Portal</label>
                  <select
                    value={productForm.portal}
                    onChange={(e) =>
                      setProductForm({ ...productForm, portal: e.target.value as PortalType })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="exterior">Exterior</option>
                    <option value="interior">Interior</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {categories
                      .filter((c) => c.portal === productForm.portal)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Subcategory</label>
                  <input
                    type="text"
                    required
                    value={productForm.subcategory}
                    onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Regular Price (₹)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={productForm.discountPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, discountPrice: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Vehicle Compatibility (comma separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.compatibilityText}
                    onChange={(e) =>
                      setProductForm({ ...productForm, compatibilityText: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Image URL (optional; uses OEM schematic if blank)
                  </label>
                  <input
                    type="text"
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    placeholder="/src/assets/images/..."
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.compatibilityVerified}
                    onChange={(e) =>
                      setProductForm({ ...productForm, compatibilityVerified: e.target.checked })
                    }
                  />
                  Verified Fitment
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.bestSeller}
                    onChange={(e) => setProductForm({ ...productForm, bestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingProductId ? 'Update Product' : 'Publish Product'}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => setEditingProductId(null)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Live Storefront Catalog ({products.length})
              </h2>
              <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
                {products.map((p) => (
                  <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {p.sku} · {p.portal} · {formatINR(p.discountPrice || p.price)} · Stock:{' '}
                        {p.stock}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0B132B] cursor-pointer"
                        title="Edit product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(p.id)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">
                {editingCatId ? 'Edit Category' : 'Create Category'}
              </h2>
              <input
                type="text"
                required
                placeholder="Category Name"
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={catForm.portal}
                  onChange={(e) =>
                    setCatForm({ ...catForm, portal: e.target.value as PortalType })
                  }
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="exterior">Exterior</option>
                  <option value="interior">Interior</option>
                </select>
                <input
                  type="text"
                  placeholder="Code (e.g. G)"
                  value={catForm.code}
                  onChange={(e) => setCatForm({ ...catForm, code: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Subcategories (comma separated)"
                value={catForm.subcategoriesText}
                onChange={(e) => setCatForm({ ...catForm, subcategoriesText: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Description"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
              >
                {editingCatId ? 'Update Category' : 'Save Category'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 divide-y divide-slate-100">
              {categories.map((cat: Category) => (
                <div key={cat.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {cat.code ? `${cat.code}. ` : ''}
                      {cat.name} <span className="text-xs font-normal text-orange-600">({cat.portal})</span>
                    </p>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatForm({
                          name: cat.name,
                          portal: cat.portal,
                          code: cat.code || '',
                          description: cat.description,
                          subcategoriesText: (cat.subcategories || []).join(', '),
                          sortOrder: cat.sortOrder,
                        });
                      }}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCategory(cat.id)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Customer Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-slate-500">No orders placed yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-mono font-bold text-slate-900 text-base">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-slate-500 ml-3">
                          {order.customerName} ({order.customerEmail}) · {formatTimestamp(order.createdAt)}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600">
                      Items: {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                      <label className="text-xs font-medium text-slate-600">
                        Fulfillment Status:
                        <select
                          value={order.status}
                          onChange={(e) =>
                            void handleUpdateOrder(
                              order,
                              e.target.value as OrderStatus,
                              order.paymentStatus
                            )
                          }
                          className="ml-2 h-8 px-2.5 rounded border border-slate-300 bg-white text-xs font-semibold"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="text-xs font-medium text-slate-600">
                        Payment Status:
                        <select
                          value={order.paymentStatus}
                          onChange={(e) =>
                            void handleUpdateOrder(
                              order,
                              order.status,
                              e.target.value as PaymentStatus
                            )
                          }
                          className="ml-2 h-8 px-2.5 rounded border border-slate-300 bg-white text-xs font-mono"
                        >
                          {PAYMENT_STATUSES.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Registered Customers ({customers.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Orders</th>
                    <th className="py-2.5 text-right">Total Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => {
                    const custOrders = orders.filter((o) => o.userId === c.uid && o.status !== 'Cancelled');
                    const spend = custOrders.reduce((s, o) => s + o.totalAmount, 0);
                    return (
                      <tr key={c.uid}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{c.displayName}</td>
                        <td className="py-3 pr-4 text-slate-600">{c.email}</td>
                        <td className="py-3 pr-4 font-mono tabular-nums">{custOrders.length}</td>
                        <td className="py-3 text-right font-mono tabular-nums font-semibold">
                          {formatINR(spend)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INVENTORY */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <h3 className="text-sm font-bold text-amber-900 mb-1">
                  Low Stock Alerts ({metrics.lowStock.length})
                </h3>
                <p className="text-xs text-amber-800">
                  {metrics.lowStock.length > 0
                    ? metrics.lowStock.map((p) => `${p.sku} (${p.stock})`).join(' · ')
                    : 'All parts have healthy stock levels.'}
                </p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-5">
                <h3 className="text-sm font-bold text-rose-900 mb-1">
                  Out of Stock ({metrics.outOfStock.length})
                </h3>
                <p className="text-xs text-rose-800">
                  {metrics.outOfStock.length > 0
                    ? metrics.outOfStock.map((p) => p.sku).join(' · ')
                    : 'Zero out-of-stock SKUs.'}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 divide-y divide-slate-100">
              {products.map((p) => (
                <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{p.sku}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold mr-2 ${
                        p.stock === 0
                          ? 'text-rose-600'
                          : p.stock <= 5
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {p.stock} units
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleUpdateStock(p.id, p.stock + 5)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      +5 Restock
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateStock(p.id, Math.max(0, p.stock - 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      -1
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SALES & REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Gross Merchandise Revenue</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {formatINR(metrics.totalRevenue)}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Average Order Value</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {formatINR(
                    metrics.totalOrders > 0
                      ? Math.round(metrics.totalRevenue / metrics.totalOrders)
                      : 0
                  )}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Fulfillment Completion Rate</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {metrics.totalOrders > 0
                    ? `${Math.round((metrics.completedCount / metrics.totalOrders) * 100)}%`
                    : '0%'}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Top Selling Spare Parts</h2>
              {topProductStats.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Sales bars populate automatically as customer orders are placed.
                </p>
              ) : (
                <div className="space-y-4">
                  {topProductStats.map((item) => {
                    const maxRev = topProductStats[0].rev || 1;
                    const widthPct = Math.max(8, Math.round((item.rev / maxRev) * 100));
                    return (
                      <div key={item.name}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-800 truncate pr-4">
                            {item.name} ({item.qty} units)
                          </span>
                          <span className="font-mono tabular-nums text-slate-900">
                            {formatINR(item.rev)}
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-600 rounded-full"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* WEBSITE & ENQUIRIES */}
        {activeTab === 'website' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <form
                onSubmit={handleSaveBanner}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">Homepage Announcement Banner</h2>
                <input
                  type="text"
                  required
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="Top announcement banner message"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  value={bannerPromo}
                  onChange={(e) => setBannerPromo(e.target.value)}
                  placeholder="Promo Code (e.g. AUTOHUB10)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Update Storefront Banner
                </button>
              </form>

              <form
                onSubmit={handleCreateCoupon}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">Create Discount Coupon</h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="CODE (e.g. MONSOON20)"
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase"
                  />
                  <input
                    type="number"
                    min={1}
                    max={80}
                    required
                    placeholder="Discount %"
                    value={couponForm.discountPercent}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, discountPercent: Number(e.target.value) })
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="Max Discount ₹"
                    value={couponForm.maxDiscount}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, maxDiscount: Number(e.target.value) })
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="Min Order ₹"
                    value={couponForm.minOrderAmount}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Coupon
                  </button>
                  <span className="text-xs text-slate-500">
                    Active codes: {coupons.filter((c) => c.active).map((c) => c.code).join(', ')}
                  </span>
                </div>
              </form>
            </div>

            {/* Customer Enquiries from Contact Portal */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Customer Contact Enquiries ({enquiries.length})
              </h2>
              {enquiries.length === 0 ? (
                <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((msg) => (
                    <div key={msg.id} className="p-4 rounded-lg border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{msg.subject}</p>
                          <p className="text-xs text-slate-500">
                            {msg.name} · {msg.email} · {msg.phone} · {formatTimestamp(msg.createdAt)}
                          </p>
                        </div>
                        <select
                          value={msg.status}
                          onChange={(e) =>
                            void handleUpdateEnquiryStatus(
                              msg.id,
                              e.target.value as ContactMessage['status'],
                              msg.adminNotes || ''
                            )
                          }
                          className="h-8 px-2.5 rounded border border-slate-300 bg-white text-xs font-semibold"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-sm text-slate-700">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VEHICLES */}
        {activeTab === 'vehicles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateVehicle}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <CarFront className="w-5 h-5 text-orange-600" />
                Add Car Make & Model
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Car Brand *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maruti Suzuki, BMW, Toyota"
                  value={vehicleForm.make}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Model Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grand Vitara, X5, Fortuner"
                  value={vehicleForm.model}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Start Year</label>
                  <input
                    type="number"
                    min={1995}
                    max={2026}
                    required
                    value={vehicleForm.startYear}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, startYear: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">End Year</label>
                  <input
                    type="number"
                    min={1995}
                    max={2027}
                    required
                    value={vehicleForm.endYear}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, endYear: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Fuel Types (comma separated, max 6)
                </label>
                <input
                  type="text"
                  required
                  value={vehicleForm.fuelTypesText}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, fuelTypesText: e.target.value })
                  }
                  placeholder="Petrol, Diesel, CNG, Hybrid, EV"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
              >
                Save Vehicle Model
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Supported Real-World Vehicles ({vehicles.length})
                </h2>
                <select
                  value={vehicleBrandFilter}
                  onChange={(e) => setVehicleBrandFilter(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="">All Brands ({Array.from(new Set(vehicles.map((v) => v.make))).length})</option>
                  {Array.from(new Set(vehicles.map((v) => v.make)))
                    .sort()
                    .map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                </select>
              </div>
              <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                {vehicles
                  .filter((v) => !vehicleBrandFilter || v.make === vehicleBrandFilter)
                  .sort((a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`))
                  .map((v) => (
                    <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {v.make} {v.model}
                        </p>
                        <p className="text-xs text-slate-500">
                          Years: {Math.min(...v.years)}–{Math.max(...v.years)} · Fuels:{' '}
                          {v.fuelTypes.join(', ')}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{v.id}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
