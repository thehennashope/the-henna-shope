import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import { isMongoObjectId } from '../utils/formatters';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categoryObjects, setCategoryObjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const noticeTimerRef = useRef(null);

  const showNotice = useCallback((message) => {
    setNotice(message);
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => {
      setNotice('');
    }, 2600);
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const apiProducts = await getProducts();
      const validProducts = apiProducts.filter((product) => isMongoObjectId(product.id));
      setProducts(validProducts);
    } catch (err) {
      console.error('Product loading failed:', err);
      setError(err.message || 'Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const list = await getCategories();
      setCategoryObjects(list);
    } catch (err) {
      console.error('Category loading failed:', err);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
    refreshCategories();
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
    };
  }, [refreshProducts, refreshCategories]);

  const customCategories = Array.from(
    new Set(categoryObjects.map((item) => item.name).filter(Boolean))
  );

  const categories = ['All', ...customCategories];

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        categoryObjects,
        setCategoryObjects,
        customCategories,
        categories,
        loading,
        error,
        refreshProducts,
        refreshCategories,
        notice,
        showNotice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
