import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    setLoading(true);
    const customerToken = localStorage.getItem('mech3d_customer_token');
    const adminToken = localStorage.getItem('mech3d_admin_token');

    try {
      if (customerToken) {
        const res = await api.get('/auth/me');
        setCustomer(res.data.data.user);
      } else {
        setCustomer(null);
      }
    } catch {
      localStorage.removeItem('mech3d_customer_token');
      setCustomer(null);
    }

    try {
      if (adminToken) {
        const res = await api.get('/admin/auth/me');
        setAdmin(res.data.data.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      localStorage.removeItem('mech3d_admin_token');
      setAdmin(null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const loginCustomer = (token, user) => {
    localStorage.setItem('mech3d_customer_token', token);
    setCustomer(user);
  };

  const logoutCustomer = () => {
    localStorage.removeItem('mech3d_customer_token');
    setCustomer(null);
  };

  const loginAdmin = (token, adminData) => {
    localStorage.setItem('mech3d_admin_token', token);
    setAdmin(adminData);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('mech3d_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        setCustomer,
        admin,
        setAdmin,
        loading,
        loginCustomer,
        logoutCustomer,
        loginAdmin,
        logoutAdmin,
        reloadSession: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
