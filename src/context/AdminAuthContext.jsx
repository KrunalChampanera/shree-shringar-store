import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AdminAuthContext = createContext(null);
export const ADMIN_TOKEN_KEY = 'shree_shringar_admin_token';

async function adminRequest(url, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;
  const res = await fetch(url, {
    cache: 'no-store',
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(customHeaders || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [adminChecking, setAdminChecking] = useState(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));

  const verifyAdminSession = useCallback(async (tokenToCheck) => {
    const t = tokenToCheck ?? localStorage.getItem(ADMIN_TOKEN_KEY) ?? '';
    if (!t) {
      setAdmin(null);
      setAdminToken('');
      setAdminChecking(false);
      return false;
    }

    try {
      setAdminChecking(true);
      const data = await adminRequest('/api/admin/me', {
        headers: { Authorization: `Bearer ${t}` }
      });
      setAdmin(data.admin);
      setAdminToken(t);
      return true;
    } catch {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAdmin(null);
      setAdminToken('');
      return false;
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    verifyAdminSession();
  }, [verifyAdminSession]);

  const adminLogin = async (username, password) => {
    const data = await adminRequest('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    setAdmin(data.admin);
    setAdminToken(data.token);
    return data;
  };

  const adminLogout = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
    setAdminToken('');
    fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        adminToken,
        adminChecking,
        isAdminAuthenticated: Boolean(admin && adminToken),
        adminLogin,
        adminLogout,
        verifyAdminSession
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
