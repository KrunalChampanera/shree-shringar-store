import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const TOKEN_KEY = 'shree_shringar_auth_token';

async function authRequest(url, options = {}) {
  const res = await fetch(url, {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [authLoading, setAuthLoading] = useState(!!localStorage.getItem(TOKEN_KEY));
  const [myOrders, setMyOrders] = useState([]);

  const authHeaders = useCallback(
    (extra = {}) =>
      token ? { Authorization: `Bearer ${token}`, ...extra } : extra,
    [token]
  );

  // Restore session from saved token
  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }
    authRequest('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveSession = (data) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem(TOKEN_KEY, data.token);
  };

  const register = async ({ name, email, phone, password }) => {
    const data = await authRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password })
    });
    saveSession(data);
    return data;
  };

  const login = async ({ email, password }) => {
    const data = await authRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    saveSession(data);
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken('');
    setMyOrders([]);
    localStorage.removeItem(TOKEN_KEY);
  };

  const updateProfile = async (fields) => {
    const data = await authRequest('/api/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(fields)
    });
    saveSession(data);
    return data;
  };

  const fetchMyOrders = useCallback(async () => {
    if (!token) return [];
    const orders = await authRequest('/api/auth/my-orders', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setMyOrders(orders);
    return orders;
  }, [token]);

  const fetchAllUsers = useCallback(async () => {
    if (!token) return [];
    return authRequest('/api/auth/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        myOrders,
        authHeaders,
        register,
        login,
        logout,
        updateProfile,
        fetchMyOrders,
        fetchAllUsers,
        isLoggedIn: !!user,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
