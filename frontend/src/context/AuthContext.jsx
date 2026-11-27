import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { adminLogout, getAdminProfile } from '../services/authService';
import {
  getCurrentUser,
  getCustomerProfile,
  userLogout,
} from '../services/userAuthService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const location = useLocation();
  const [customerUser, setCustomerUser] = useState(() => getCurrentUser());
  const [customerSessionChecked, setCustomerSessionChecked] = useState(
    () => !localStorage.getItem('userToken')
  );
  const [adminUser, setAdminUser] = useState(null);
  const [adminSessionChecked, setAdminSessionChecked] = useState(false);

  const syncCustomer = useCallback(() => {
    setCustomerUser(getCurrentUser());
  }, []);

  const logoutCustomer = useCallback(() => {
    userLogout();
    localStorage.removeItem('henna-cart');
    setCustomerUser(null);
  }, []);

  const validateCustomer = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setCustomerUser(null);
      setCustomerSessionChecked(true);
      return null;
    }

    try {
      const user = await getCustomerProfile();
      if (user?.isBlocked) {
        throw new Error('Your account has been blocked by the administrator.');
      }
      localStorage.setItem('userData', JSON.stringify(user));
      setCustomerUser(user);
      return user;
    } catch (err) {
      logoutCustomer();
      if (err.message?.toLowerCase().includes('blocked')) {
        Swal.fire({
          title: 'Account Blocked',
          text: err.message,
          icon: 'error',
          confirmButtonColor: '#294b38',
          background: '#fffdf7',
          color: '#294b38',
        });
      }
      return null;
    } finally {
      setCustomerSessionChecked(true);
    }
  }, [logoutCustomer]);

  useEffect(() => {
    validateCustomer();
  }, [validateCustomer, location.pathname]);

  useEffect(() => {
    const onFocus = () => {
      validateCustomer();
    };
    window.addEventListener('storage', syncCustomer);
    window.addEventListener('focus', onFocus);
    window.addEventListener('henna-auth-changed', syncCustomer);

    return () => {
      window.removeEventListener('storage', syncCustomer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('henna-auth-changed', syncCustomer);
    };
  }, [syncCustomer, validateCustomer]);

  const validateAdmin = useCallback(async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setAdminUser(null);
      setAdminSessionChecked(true);
      return null;
    }

    try {
      const admin = await getAdminProfile();
      setAdminUser(admin);
      return admin;
    } catch {
      adminLogout();
      setAdminUser(null);
      return null;
    } finally {
      setAdminSessionChecked(true);
    }
  }, []);

  useEffect(() => {
    validateAdmin();
  }, [validateAdmin]);

  const loginAdminSuccess = useCallback((admin) => {
    setAdminUser(admin);
    setAdminSessionChecked(true);
  }, []);

  const logoutAdmin = useCallback(() => {
    adminLogout();
    setAdminUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        customerUser,
        customerSessionChecked,
        syncCustomer,
        validateCustomer,
        logoutCustomer,
        adminUser,
        adminSessionChecked,
        validateAdmin,
        loginAdminSuccess,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
