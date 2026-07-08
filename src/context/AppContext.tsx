import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, auth, seedDatabaseIfEmpty } from '../lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, doc, getDoc, updateDoc } from 'firebase/firestore';
import { Product, Category, StoreSettings, Order, OrderItem } from '../types';

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

interface AppContextType {
  currentView: string;
  setView: (view: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, size: string, quantity?: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  products: Product[];
  categories: Category[];
  settings: StoreSettings | null;
  loading: boolean;
  adminUser: User | null;
  adminLoading: boolean;
  logoutAdmin: () => Promise<void>;
  refreshStoreData: () => Promise<void>;
  activeCategory: string | null;
  setActiveCategory: (catId: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setView] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  
  // Cart state with localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const local = localStorage.getItem('gc_cart');
    return local ? JSON.parse(local) : [];
  });

  // Firestore states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Auth states
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminLoading, setAdminLoading] = useState(true);

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('gc_cart', JSON.stringify(cart));
  }, [cart]);

  // Initial Data Fetch & Seeding
  useEffect(() => {
    const initDb = async () => {
      setLoading(true);
      // Run seed check first
      await seedDatabaseIfEmpty();

      // Listen to Categories (ordered by order field)
      const catQuery = query(collection(db, 'categories'), orderBy('order', 'asc'));
      const unsubCats = onSnapshot(catQuery, (snap) => {
        const catList: Category[] = [];
        snap.forEach((doc) => {
          catList.push({ id: doc.id, ...doc.data() } as Category);
        });
        setCategories(catList);
      });

      // Listen to Products (ordered by date)
      const prodQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const unsubProds = onSnapshot(prodQuery, (snap) => {
        const prodList: Product[] = [];
        snap.forEach((doc) => {
          prodList.push({ id: doc.id, ...doc.data() } as Product);
        });
        setProducts(prodList);
        setLoading(false);
      });

      // Listen to Settings
      const unsubSettings = onSnapshot(doc(db, 'settings', 'global-settings'), (snap) => {
        if (snap.exists()) {
          setSettings({ id: snap.id, ...snap.data() } as StoreSettings);
        }
      });

      return () => {
        unsubCats();
        unsubProds();
        unsubSettings();
      };
    };

    let cleanup: (() => void) | undefined;
    initDb().then((unsub) => {
      cleanup = unsub;
    });

    // Check auth status
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setAdminUser(user);
      setAdminLoading(false);
    });

    return () => {
      if (cleanup) cleanup();
      unsubAuth();
    };
  }, []);

  const refreshStoreData = async () => {
    // Already synchronized with onSnapshot, but this function is useful for manual refreshes
  };

  // Cart operations
  const addToCart = (product: Product, size: string, quantity: number = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [...prev, { product, size, quantity }];
    });
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) => prev.filter((item) => !(item.product.id === productId && item.size === size)));
  };

  const updateCartQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.size === size ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const logoutAdmin = async () => {
    await signOut(auth);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setView,
        selectedProductId,
        setSelectedProductId,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        products,
        categories,
        settings,
        loading,
        adminUser,
        adminLoading,
        logoutAdmin,
        refreshStoreData,
        activeCategory,
        setActiveCategory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
