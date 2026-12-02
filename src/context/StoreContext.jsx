import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const CART_STORAGE_KEY = 'shree_shringar_bag_v2';
const ADMIN_TOKEN_KEY = 'shree_shringar_admin_token';
const StoreContext = createContext(null);

const DEFAULT_SETTINGS = {
  storeName: 'Shree Shringar',
  storeSubtitle: 'Vraj Kala & Thakorji Shringar Atelier',
  announcementText:
    'Free Insured Delivery Across India above ₹2,499 • Custom Swaroop Sizing (0–12) • Code SHRINGAR10 for 10% Off',
  freeShippingThreshold: 2499,
  whatsappNumber: '+91 98250 11223',
  supportEmail: 'seva@shreeshringar.in',
  atelierCity: 'Nathdwara & Ahmedabad'
};

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function apiRequest(url, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;
  const res = await fetch(url, {
    cache: 'no-store',
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      ...(customHeaders || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

async function adminApiRequest(url, options = {}) {
  const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  const { headers: customHeaders, ...restOptions } = options;
  return apiRequest(url, {
    ...restOptions,
    headers: {
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      ...(customHeaders || {})
    }
  });
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  const [cart, setCart] = useState(() => readLocalJson(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readLocalJson('shree_shringar_wishlist_v2', []));
  const [appliedPromo, setAppliedPromo] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const notify = useCallback((message, variant = 'success') => {
    setToastMsg({ id: Date.now(), message, variant });
  }, []);

  // Public Storefront catalog & settings only (no admin orders/inquiries)
  const refreshStoreData = useCallback(async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      setDbError('');
      const [prods, cats, sets] = await Promise.all([
        apiRequest('/api/products'),
        apiRequest('/api/categories'),
        apiRequest('/api/settings')
      ]);
      setProducts(prods);
      setCategories(cats);
      setSettings({ ...DEFAULT_SETTINGS, ...sets });
    } catch (err) {
      setDbError(err.message || 'Unable to connect to MongoDB server');
    } finally {
      setLoading(false);
    }
  }, []);

  // Admin-only full sync (requires valid Admin JWT token)
  const refreshAdminData = useCallback(async (explicitToken) => {
    const token = explicitToken || localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    if (!token) return;
    try {
      setDbError('');
      const authHeader = { Authorization: `Bearer ${token}` };
      const [prods, cats, ords, inqs, sets] = await Promise.all([
        apiRequest('/api/products'),
        apiRequest('/api/categories'),
        apiRequest('/api/orders', { headers: authHeader }),
        apiRequest('/api/inquiries', { headers: authHeader }),
        apiRequest('/api/settings')
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setInquiries(inqs);
      setSettings({ ...DEFAULT_SETTINGS, ...sets });
    } catch (err) {
      setDbError(err.message || 'Unable to connect to MongoDB server');
      throw err;
    }
  }, []);

  const clearAdminData = useCallback(() => {
    setOrders([]);
    setInquiries([]);
  }, []);

  useEffect(() => {
    refreshStoreData(false);
  }, [refreshStoreData]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      localStorage.setItem('shree_shringar_wishlist_v2', JSON.stringify(wishlist));
    } catch {
      // ignore storage failure
    }
  }, [cart, wishlist]);

  // Cart Actions
  const addToCart = (product, size, qty = 1, openDrawer = true) => {
    const chosenSize = size || product.sizes?.[0] || 'Standard';
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.size === chosenSize
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + qty };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty
        }
      ];
    });
    if (openDrawer) setCartOpen(true);
    notify(`Added "${product.name}" (${chosenSize}) to Shringar Bag`);
  };

  const updateCartQty = (productId, size, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (productId, size) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo('');
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Order Placement -> MongoDB
  const placeOrder = async (customerData, authToken) => {
    const token = authToken || localStorage.getItem('shree_shringar_auth_token') || '';
    const created = await apiRequest('/api/orders', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify({
        ...customerData,
        promoCode: appliedPromo,
        items: cart.map((c) => ({
          productId: c.productId,
          name: c.name,
          size: c.size,
          qty: c.qty
        }))
      })
    });

    setOrders((prev) => [created, ...prev]);
    const latestProducts = await apiRequest('/api/products');
    setProducts(latestProducts);

    clearCart();
    setCartOpen(false);
    notify(`Order ${created.id} saved in MongoDB!`);
    return created;
  };

  // Admin Image Upload & Product CRUD -> MongoDB
  const uploadImageFile = async (file) => {
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Image upload failed');
    return data.url;
  };

  const addProduct = async (productInput) => {
    const created = await adminApiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify(productInput)
    });
    setProducts((prev) => [created, ...prev]);
    notify(`Saved "${created.name}" to MongoDB`);
    return created;
  };

  const updateProduct = async (productId, updates) => {
    try {
      const updated = await adminApiRequest(`/api/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      notify('Product updated in MongoDB');
      return updated;
    } catch (err) {
      notify(err.message || 'Failed to update product', 'warning');
      throw err;
    }
  };

  const deleteProduct = async (productId) => {
    try {
      await adminApiRequest(`/api/products/${productId}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      notify('Product deleted permanently from MongoDB', 'warning');
    } catch (err) {
      notify(err.message || 'Could not delete product', 'warning');
      await refreshAdminData();
      throw err;
    }
  };

  // Admin Orders -> MongoDB
  const updateOrderStatus = async (orderId, status) => {
    try {
      const updated = await adminApiRequest(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(`Order ${orderId} updated to ${status}`);
      return updated;
    } catch (err) {
      notify(err.message || 'Failed to update order status', 'warning');
      throw err;
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      await adminApiRequest(`/api/orders/${orderId}`, { method: 'DELETE' });
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      notify(`Order ${orderId} deleted from MongoDB`, 'warning');
    } catch (err) {
      notify(err.message || 'Failed to delete order', 'warning');
      await refreshAdminData();
      throw err;
    }
  };

  // Categories -> MongoDB
  const addCategory = async (cat) => {
    const created = await adminApiRequest('/api/categories', {
      method: 'POST',
      body: JSON.stringify(cat)
    });
    setCategories((prev) => [...prev, created]);
    notify(`Category "${created.name}" saved to MongoDB`);
    return created;
  };

  const updateCategory = async (catId, updates) => {
    const updated = await adminApiRequest(`/api/categories/${catId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
    setCategories((prev) => prev.map((c) => (c.id === catId ? updated : c)));
    if (updates.name) {
      const latestProducts = await apiRequest('/api/products');
      setProducts(latestProducts);
    }
    notify(`Category "${updated.name}" updated`);
    return updated;
  };

  const toggleCategoryActive = async (catId, nextActive) => {
    return updateCategory(catId, { active: nextActive });
  };

  const deleteCategory = async (catId) => {
    try {
      await adminApiRequest(`/api/categories/${catId}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      notify('Category deleted from MongoDB', 'warning');
    } catch (err) {
      notify(err.message || 'Failed to delete category', 'warning');
      await refreshAdminData();
      throw err;
    }
  };

  // Inquiries -> MongoDB
  const submitInquiry = async (inquiryInput) => {
    const created = await apiRequest('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(inquiryInput)
    });
    setInquiries((prev) => [created, ...prev]);
    notify('Custom Seva inquiry saved to MongoDB!');
    return created;
  };

  const updateInquiryStatus = async (inqId, status) => {
    try {
      const updated = await adminApiRequest(`/api/inquiries/${inqId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setInquiries((prev) => prev.map((inq) => (inq.id === inqId ? updated : inq)));
      notify(`Inquiry ${inqId} updated to ${status}`);
      return updated;
    } catch (err) {
      notify(err.message || 'Failed to update inquiry', 'warning');
      throw err;
    }
  };

  const deleteInquiry = async (inqId) => {
    try {
      await adminApiRequest(`/api/inquiries/${inqId}`, { method: 'DELETE' });
      setInquiries((prev) => prev.filter((inq) => inq.id !== inqId));
      notify(`Inquiry ${inqId} deleted from MongoDB`, 'warning');
    } catch (err) {
      notify(err.message || 'Failed to delete inquiry', 'warning');
      await refreshAdminData();
      throw err;
    }
  };

  // Settings -> MongoDB
  const updateSettings = async (newSettings) => {
    const updated = await adminApiRequest('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(newSettings)
    });
    setSettings({ ...DEFAULT_SETTINGS, ...updated });
    notify('Store settings saved to MongoDB');
    return updated;
  };

  const seedSampleCatalog = async () => {
    const data = await adminApiRequest('/api/catalog/seed-sample', { method: 'POST' });
    setProducts(data.products);
    setCategories(data.categories);
    notify('Sample Thakorji Shringar catalog imported to MongoDB');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        inquiries,
        settings,
        loading,
        dbError,
        refreshStoreData,
        refreshAdminData,
        clearAdminData,
        cart,
        cartCount,
        cartSubtotal,
        wishlist,
        appliedPromo,
        setAppliedPromo,
        cartOpen,
        setCartOpen,
        toastMsg,
        setToastMsg,
        notify,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        uploadImageFile,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        deleteOrder,
        addCategory,
        updateCategory,
        toggleCategoryActive,
        deleteCategory,
        submitInquiry,
        updateInquiryStatus,
        deleteInquiry,
        updateSettings,
        seedSampleCatalog
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
