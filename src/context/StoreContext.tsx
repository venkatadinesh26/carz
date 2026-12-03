import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  SEED_BANNERS,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_VEHICLES,
} from '../data/seedCatalog';
import type {
  Banner,
  Brand,
  CartLine,
  Category,
  Coupon,
  Product,
  SelectedVehicle,
  Vehicle,
} from '../types';
import { useAuth } from './AuthContext';
import { getEffectivePrice } from '../utils/format';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  vehicles: Vehicle[];
  banners: Banner[];
  coupons: Coupon[];
  isCatalogSeeded: boolean;
  catalogLoading: boolean;
  seedingInProgress: boolean;
  seedDatabase: () => Promise<void>;
  cart: CartLine[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  selectedVehicle: SelectedVehicle;
  setSelectedVehicle: (vehicle: SelectedVehicle) => void;
  clearSelectedVehicle: () => void;
  matchesSelectedVehicle: (product: Product) => boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCAL_CART_KEY = 'autohub_guest_cart_v1';
const LOCAL_VEHICLE_KEY = 'autohub_selected_vehicle_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, authReady } = useAuth();

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [dbBrands, setDbBrands] = useState<Brand[]>([]);
  const [dbVehicles, setDbVehicles] = useState<Vehicle[]>([]);
  const [dbBanners, setDbBanners] = useState<Banner[]>([]);
  const [dbCoupons, setDbCoupons] = useState<Coupon[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [seedingInProgress, setSeedingInProgress] = useState(false);
  const autoSeededRef = useRef(false);

  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CART_KEY);
      return saved ? (JSON.parse(saved) as CartLine[]) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [selectedVehicle, setSelectedVehicleState] = useState<SelectedVehicle>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_VEHICLE_KEY);
      return saved
        ? (JSON.parse(saved) as SelectedVehicle)
        : { make: '', model: '', year: '', fuelType: '' };
    } catch {
      return { make: '', model: '', year: '', fuelType: '' };
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Real-time catalog subscriptions
  useEffect(() => {
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'products'),
        (snap) => {
          setDbProducts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
          setCatalogLoading(false);
        },
        (err) => {
          setCatalogLoading(false);
          handleFirestoreError(err, OperationType.LIST, 'products');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'categories'), orderBy('sortOrder', 'asc')),
        (snap) => {
          setDbCategories(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'brands'),
        (snap) => {
          setDbBrands(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Brand, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'brands')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'vehicles'),
        (snap) => {
          setDbVehicles(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Vehicle, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'banners'),
        (snap) => {
          setDbBanners(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Banner, 'id'>) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'banners')
      )
    );

    return () => unsubs.forEach((fn) => fn());
  }, []);

  // Coupons listener (active coupons publicly readable, or all coupons for admin)
  useEffect(() => {
    if (!authReady) return;
    const q = isAdmin
      ? collection(db, 'coupons')
      : query(collection(db, 'coupons'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setDbCoupons(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Coupon, 'id'>) })));
      },
      (err) => {
        // Non-admin might fail if reading inactive coupons without filter; handled gracefully
        console.warn('Coupons read notice:', err.message);
      }
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  const seedDatabase = useCallback(async () => {
    if (!isAdmin) return;
    setSeedingInProgress(true);
    try {
      const ops: Array<{ path: [string, string]; data: Record<string, unknown> }> = [];

      for (const cat of SEED_CATEGORIES) {
        ops.push({
          path: ['categories', cat.id],
          data: {
            ...cat,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
      for (const brand of SEED_BRANDS) {
        ops.push({
          path: ['brands', brand.id],
          data: {
            ...brand,
            createdAt: serverTimestamp(),
          },
        });
      }
      for (const vehicle of SEED_VEHICLES) {
        ops.push({
          path: ['vehicles', vehicle.id],
          data: {
            ...vehicle,
            createdAt: serverTimestamp(),
          },
        });
      }
      for (const product of SEED_PRODUCTS) {
        ops.push({
          path: ['products', product.id],
          data: {
            ...product,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
      for (const coupon of SEED_COUPONS) {
        ops.push({
          path: ['coupons', coupon.id],
          data: {
            code: coupon.code,
            description: coupon.description,
            discountPercent: coupon.discountPercent,
            maxDiscount: coupon.maxDiscount,
            minOrderAmount: coupon.minOrderAmount,
            active: coupon.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
      for (const banner of SEED_BANNERS) {
        ops.push({
          path: ['banners', banner.id],
          data: {
            ...banner,
            updatedAt: serverTimestamp(),
          },
        });
      }

      const CHUNK_SIZE = 350;
      for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
        const batch = writeBatch(db);
        const slice = ops.slice(i, i + CHUNK_SIZE);
        for (const op of slice) {
          batch.set(doc(db, op.path[0], op.path[1]), op.data);
        }
        await batch.commit();
      }
      showToast(`Synced ${SEED_PRODUCTS.length} parts & ${SEED_VEHICLES.length} vehicle models to Firestore`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seedDatabase');
    } finally {
      setSeedingInProgress(false);
    }
  }, [isAdmin, showToast]);

  // Auto-seed Firestore once when admin connects to an empty database
  useEffect(() => {
    if (!catalogLoading && isAdmin && dbProducts.length === 0 && !autoSeededRef.current) {
      autoSeededRef.current = true;
      void seedDatabase();
    }
  }, [catalogLoading, isAdmin, dbProducts.length, seedDatabase]);

  const isCatalogSeeded = dbProducts.length > 0;

  const products = useMemo(
    () => (dbProducts.length > 0 ? dbProducts : (SEED_PRODUCTS as Product[])),
    [dbProducts]
  );
  const categories = useMemo(
    () => (dbCategories.length > 0 ? dbCategories : (SEED_CATEGORIES as Category[])),
    [dbCategories]
  );
  const brands = useMemo(
    () => (dbBrands.length > 0 ? dbBrands : (SEED_BRANDS as Brand[])),
    [dbBrands]
  );
  const vehicles = useMemo(() => {
    const map = new Map<string, Vehicle>();
    for (const v of SEED_VEHICLES as Vehicle[]) {
      map.set(v.id, v);
    }
    for (const v of dbVehicles) {
      map.set(v.id, v);
    }
    return Array.from(map.values());
  }, [dbVehicles]);
  const banners = useMemo(
    () => (dbBanners.length > 0 ? dbBanners : (SEED_BANNERS as Banner[])),
    [dbBanners]
  );
  const coupons = useMemo(
    () => (dbCoupons.length > 0 ? dbCoupons : (SEED_COUPONS as Coupon[])),
    [dbCoupons]
  );

  // Sync user's Firestore cart when logged in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      try {
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
      } catch {
        // ignore storage errors
      }
      return;
    }

    const cartPath = `users/${user.uid}/cart`;
    const unsub = onSnapshot(
      collection(db, cartPath),
      (snap) => {
        const items: CartLine[] = snap.docs.map((d) => ({
          productId: d.id,
          quantity: Number(d.data().quantity) || 1,
        }));
        setCart(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, cartPath)
    );
    return () => unsub();
  }, [user, authReady]);

  const setSelectedVehicle = useCallback((vehicle: SelectedVehicle) => {
    setSelectedVehicleState(vehicle);
    try {
      localStorage.setItem(LOCAL_VEHICLE_KEY, JSON.stringify(vehicle));
    } catch {
      // ignore
    }
  }, []);

  const clearSelectedVehicle = useCallback(() => {
    const empty: SelectedVehicle = { make: '', model: '', year: '', fuelType: '' };
    setSelectedVehicleState(empty);
    try {
      localStorage.removeItem(LOCAL_VEHICLE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const matchesSelectedVehicle = useCallback(
    (product: Product) => {
      if (!selectedVehicle.make) return true;
      const target = selectedVehicle.model
        ? `${selectedVehicle.make} ${selectedVehicle.model}`.toLowerCase()
        : selectedVehicle.make.toLowerCase();
      return (product.compatibility || []).some((entry) =>
        entry.toLowerCase().includes(target)
      );
    },
    [selectedVehicle]
  );

  const addToCart = useCallback(
    async (productId: string, quantity = 1, openDrawer = true) => {
      const targetProduct = products.find((p) => p.id === productId);
      if (!targetProduct || targetProduct.stock <= 0) {
        showToast('This spare part is currently out of stock.');
        return;
      }

      const existing = cart.find((c) => c.productId === productId);
      const nextQty = Math.min(20, Math.min(targetProduct.stock, (existing?.quantity || 0) + quantity));

      if (user && isCatalogSeeded) {
        const path = `users/${user.uid}/cart/${productId}`;
        try {
          if (existing) {
            await updateDoc(doc(db, path), {
              quantity: nextQty,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, path), {
              productId,
              quantity: nextQty,
              addedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          // Fallback to local cart if product doc not yet synced in Firestore
          setCart((prev) => {
            const updated = existing
              ? prev.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
              : [...prev, { productId, quantity: nextQty }];
            localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(updated));
            return updated;
          });
        }
      } else {
        setCart((prev) => {
          const updated = existing
            ? prev.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
            : [...prev, { productId, quantity: nextQty }];
          localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(updated));
          return updated;
        });
      }

      if (openDrawer) setCartDrawerOpen(true);
      showToast(`Added ${targetProduct.name} to cart`);
    },
    [cart, products, user, isCatalogSeeded, showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        await removeFromCart(productId);
        return;
      }
      const targetProduct = products.find((p) => p.id === productId);
      const maxAllowed = targetProduct ? Math.min(20, targetProduct.stock) : 20;
      const clamped = Math.min(maxAllowed, Math.max(1, quantity));

      if (user && isCatalogSeeded) {
        const path = `users/${user.uid}/cart/${productId}`;
        try {
          await updateDoc(doc(db, path), {
            quantity: clamped,
            updatedAt: serverTimestamp(),
          });
          return;
        } catch {
          // fallback below
        }
      }

      setCart((prev) => {
        const updated = prev.map((c) => (c.productId === productId ? { ...c, quantity: clamped } : c));
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [products, user, isCatalogSeeded]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (user && isCatalogSeeded) {
        const path = `users/${user.uid}/cart/${productId}`;
        try {
          await deleteDoc(doc(db, path));
          return;
        } catch {
          // fallback below
        }
      }

      setCart((prev) => {
        const updated = prev.filter((c) => c.productId !== productId);
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [user, isCatalogSeeded]
  );

  const clearCart = useCallback(async () => {
    if (user && isCatalogSeeded && cart.length > 0) {
      const batch = writeBatch(db);
      for (const item of cart) {
        batch.delete(doc(db, `users/${user.uid}/cart/${item.productId}`));
      }
      try {
        await batch.commit();
      } catch {
        // ignore if already deleted
      }
    }
    setCart([]);
    localStorage.removeItem(LOCAL_CART_KEY);
  }, [user, isCatalogSeeded, cart]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const prod = products.find((p) => p.id === line.productId);
        if (!prod) return sum;
        return sum + getEffectivePrice(prod.price, prod.discountPrice) * line.quantity;
      }, 0),
    [cart, products]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        brands,
        vehicles,
        banners,
        coupons,
        isCatalogSeeded,
        catalogLoading,
        seedingInProgress,
        seedDatabase,
        cart,
        cartCount,
        cartSubtotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        selectedVehicle,
        setSelectedVehicle,
        clearSelectedVehicle,
        matchesSelectedVehicle,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
