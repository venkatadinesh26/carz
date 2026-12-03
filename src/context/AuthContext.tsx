import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { Address, UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  addresses: Address[];
  loading: boolean;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfileInfo: (data: { displayName: string; phone: string }) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  addAddress: (address: Omit<Address, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubProfile: (() => void) | undefined;
    let unsubAddresses: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) unsubProfile();
      if (unsubAddresses) unsubAddresses();

      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setAddresses([]);
        setIsAdmin(false);
        setLoading(false);
        setAuthReady(true);
        return;
      }

      // Verify admin status via bootstrap email or admins/{uid} collection
      let adminStatus =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

      if (!adminStatus && firebaseUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          adminStatus = adminSnap.exists();
        } catch {
          adminStatus = false;
        }
      }
      setIsAdmin(adminStatus);

      const userRef = doc(db, 'users', firebaseUser.uid);
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists() && firebaseUser.emailVerified) {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: (firebaseUser.displayName || 'AUTOHUB Customer').slice(0, 120),
            email: (firebaseUser.email || '').slice(0, 200),
            photoURL: (firebaseUser.photoURL || '').slice(0, 500),
            wishlist: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.error('Error syncing user document:', err);
      }

      unsubProfile = onSnapshot(
        userRef,
        (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            setProfile({
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Customer',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || '',
              wishlist: [],
            });
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`)
      );

      const addrPath = `users/${firebaseUser.uid}/addresses`;
      unsubAddresses = onSnapshot(
        query(collection(db, addrPath), orderBy('createdAt', 'desc')),
        (snap) => {
          setAddresses(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<Address, 'id'>),
            }))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, addrPath)
      );

      setLoading(false);
      setAuthReady(true);
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
      if (unsubAddresses) unsubAddresses();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      setAuthError(msg);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const updateProfileInfo = useCallback(
    async (data: { displayName: string; phone: string }) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, path), {
          displayName: data.displayName.trim().slice(0, 120),
          phone: data.phone.trim().slice(0, 24),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        setAuthError('Please sign in to save parts to your wishlist.');
        return;
      }
      const path = `users/${user.uid}`;
      const current = profile?.wishlist || [];
      const exists = current.includes(productId);
      const nextWishlist = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId].slice(0, 50);

      try {
        await updateDoc(doc(db, path), {
          wishlist: nextWishlist,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, profile]
  );

  const addAddress = useCallback(
    async (address: Omit<Address, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!user) return;
      const path = `users/${user.uid}/addresses`;
      try {
        await addDoc(collection(db, path), {
          fullName: address.fullName.trim().slice(0, 120),
          phone: address.phone.trim().slice(0, 20),
          line1: address.line1.trim().slice(0, 200),
          line2: (address.line2 || '').trim().slice(0, 200),
          city: address.city.trim().slice(0, 80),
          state: address.state.trim().slice(0, 80),
          pincode: address.pincode.trim().slice(0, 12),
          isDefault: Boolean(address.isDefault),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const deleteAddress = useCallback(
    async (addressId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/addresses/${addressId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        addresses,
        loading,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        logout,
        updateProfileInfo,
        toggleWishlist,
        addAddress,
        deleteAddress,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
