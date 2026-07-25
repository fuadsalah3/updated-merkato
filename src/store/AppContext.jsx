import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { fetchProducts, createProduct, updateProductApi, deleteProductApi, searchProductsApi } from '../services/productApi';
import { createOrderApi, fetchOrders, updateOrderStatusApi } from '../services/orderApi';
import client from '../services/api';

const AppContext = createContext(null);

const PRODUCTS_KEY = 'merkato_products_v2';
const USER_KEY = 'merkato_user';
const TOKEN_KEY = 'merkato_token';

const loadUser = () => {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const syncToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* ignore quota errors */ }
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

export const AppProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(loadUser);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [currentStatus, setCurrentStatus] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchProducts();
        setProducts(data);
        syncToStorage(PRODUCTS_KEY, data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        const cached = localStorage.getItem(PRODUCTS_KEY);
        if (cached) {
          try {
            setProducts(JSON.parse(cached));
            console.warn('Using cached products due to API failure');
          } catch {
            setProducts([]);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }
    (async () => {
      try {
        const data = await fetchOrders();
        console.log('Fetched orders:', data.length);
        setOrders(data);
      } catch {
        setOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    })();
  }, [user]);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const storedUser = loadUser();

    if (token && storedUser) {
      client.get('/auth/me')
        .then((res) => {
          setUser(res.data.data.user);
          syncToStorage(USER_KEY, res.data.data.user);
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setUser(null);
        });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = useCallback(async (formData) => {
    const newOrder = await createOrderApi({
      items: cartItems,
      customer: formData,
    });
    setOrders(prev => [newOrder, ...prev]);
    setCurrentStatus('Pending');
    setCartItems([]);
    return newOrder;
  }, [cartItems]);

  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    await updateOrderStatusApi(orderId, newStatus);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  }, []);

  const addProduct = useCallback(async (productData) => {
    const created = await createProduct(productData);
    setProducts(prev => {
      const updated = [created, ...prev];
      syncToStorage(PRODUCTS_KEY, updated);
      return updated;
    });
    return created;
  }, []);

  const updateProduct = useCallback(async (id, productData) => {
    const updated = await updateProductApi(id, productData);
    setProducts(prev => {
      const list = prev.map(p => (p.id === id ? updated : p));
      syncToStorage(PRODUCTS_KEY, list);
      return list;
    });
    return updated;
  }, []);

  const deleteProduct = useCallback(async (productId) => {
    await deleteProductApi(productId);
    setProducts(prev => {
      const updated = prev.filter(p => p.id !== productId);
      syncToStorage(PRODUCTS_KEY, updated);
      return updated;
    });
  }, []);

  const searchProducts = useCallback(async (query) => {
    if (!query.trim()) {
      try {
        const data = await fetchProducts();
        setProducts(data);
        syncToStorage(PRODUCTS_KEY, data);
      } catch {
        /* keep current */
      }
      return;
    }
    try {
      const results = await searchProductsApi(query);
      setProducts(results);
    } catch {
      setProducts(prev => prev.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
      ));
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const data = await fetchProducts();
      setProducts(data);
      syncToStorage(PRODUCTS_KEY, data);
    } catch (error) {
      console.error('Error refreshing products:', error);
    }
  }, []);

  const login = useCallback(({ user: userData, token }) => {
    setUser(userData);
    syncToStorage(USER_KEY, userData);
    localStorage.setItem(TOKEN_KEY, token);
  }, []);

  const logout = useCallback(async () => {
    try {
      await client.post('/auth/logout');
    } catch { /* ignore */ }
    setUser(null);
    setOrders([]);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }, []);

  const value = {
    products,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    refreshProducts,
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    cartCount,
    wishlist,
    toggleWishlist,
    user,
    login,
    logout,
    isAuthenticated: !!user,
    orders,
    ordersLoading,
    placeOrder,
    updateOrderStatus,
    currentStatus,
    theme,
    toggleTheme,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
