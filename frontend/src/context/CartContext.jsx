import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { getCurrentUser } from '../services/userAuthService';
import { getBulkDiscount, isMongoObjectId } from '../utils/formatters';
import { useStore } from './StoreContext';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const navigate = useNavigate();
  const { products, showNotice } = useStore();
  const { validateCustomer } = useAuth();

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('henna-cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('henna-cart', JSON.stringify(cart));
  }, [cart]);

  // Keep cart items synced with latest MongoDB product availability, prices, and sizes.
  useEffect(() => {
    if (!products.length) return;

    const databaseIds = new Set(products.map((product) => product.id));

    setCart((currentCart) => {
      let changed = false;
      const filtered = currentCart.filter((item) => {
        const id = String(item._id || item.id || '');
        const keep = isMongoObjectId(id) && (databaseIds.has(id) || item.isAvailable === false);
        if (!keep) changed = true;
        return keep;
      });

      const syncedCart = filtered.map((item) => {
        const itemId = String(item._id || item.id || '');
        const latestProduct = products.find((p) => String(p._id || p.id || '') === itemId);

        if (!latestProduct) {
          if (item.isAvailable === false) return item;
          changed = true;
          return { ...item, isAvailable: false };
        }

        const matchingSize = item.selectedSize
          ? (latestProduct.sizes || []).find(
              (size) => (size.label || `${size.quantity} ${size.unit}`) === item.selectedSize
            )
          : null;

        const updatedItem = {
          ...item,
          ...latestProduct,
          price: matchingSize
            ? Number(matchingSize.price)
            : item.selectedSize
              ? item.price
              : Number(latestProduct.price),
          isAvailable: true,
          qty: item.qty,
        };

        if (
          updatedItem.inStock !== item.inStock ||
          updatedItem.name !== item.name ||
          updatedItem.price !== item.price ||
          updatedItem.image !== item.image ||
          updatedItem.bulkDiscountEnabled !== item.bulkDiscountEnabled ||
          updatedItem.bulkMinimumQuantity !== item.bulkMinimumQuantity ||
          updatedItem.bulkDiscountAmount !== item.bulkDiscountAmount ||
          JSON.stringify(updatedItem.sizes || []) !== JSON.stringify(item.sizes || [])
        ) {
          changed = true;
        }

        return updatedItem;
      });

      return changed ? syncedCart : currentCart;
    });
  }, [products]);

  const addToCart = useCallback(async (product, chosenSize = null) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return false;
    }

    const activeUser = await validateCustomer();
    if (!activeUser) {
      navigate('/login');
      return false;
    }

    const productId = String(product._id || product.id || '');
    if (!isMongoObjectId(productId)) {
      await Swal.fire({
        title: 'Product needs updating',
        text: 'This product is not yet saved to the database.',
        icon: 'info',
        confirmButtonColor: '#294b38',
      });
      return false;
    }

    if (product.inStock === false || product.isAvailable === false) {
      showNotice('This product is currently unavailable');
      return false;
    }

    const availableSizes = Array.isArray(product.sizes) ? product.sizes : [];
    const selectedSize =
      chosenSize ||
      availableSizes.find((size) => Number(size.price) > 0) ||
      null;

    const sizeLabel = selectedSize
      ? (selectedSize.label || `${selectedSize.quantity} ${selectedSize.unit}`)
      : '';
    const selectedPrice = Number(selectedSize?.price ?? product.price);

    if (!Number.isFinite(selectedPrice) || selectedPrice <= 0) {
      await Swal.fire({
        title: 'Price not available',
        text: 'This product size does not have a valid price yet.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return false;
    }

    const cartKey = `${productId}::${sizeLabel}`;
    setCart((old) => {
      const found = old.find(
        (item) => (item.cartKey || `${item.id}::${item.selectedSize || ''}`) === cartKey
      );
      return found
        ? old.map((item) =>
            (item.cartKey || `${item.id}::${item.selectedSize || ''}`) === cartKey
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        : [
            ...old,
            {
              ...product,
              id: productId,
              _id: productId,
              selectedSize: sizeLabel,
              price: selectedPrice,
              cartKey,
              qty: 1,
            },
          ];
    });

    showNotice(`${product.name}${sizeLabel ? ` (${sizeLabel})` : ''} added to your bag`);
    return true;
  }, [navigate, showNotice, validateCustomer]);

  const changeQty = useCallback((cartKey, difference) => {
    setCart((old) =>
      old
        .map((item) =>
          (item.cartKey || `${item.id}::${item.selectedSize || ''}`) === cartKey
            ? { ...item, qty: item.qty + difference }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeCartItem = useCallback(async (cartKey) => {
    const itemToRemove = cart.find(
      (item) => (item.cartKey || `${item.id}::${item.selectedSize || ''}`) === cartKey
    );
    if (!itemToRemove) return;

    const result = await Swal.fire({
      title: 'Remove from your bag?',
      text: `Remove “${itemToRemove.name}” from your cart?`,
      icon: 'warning',
      iconColor: '#9b8968',
      showCancelButton: true,
      confirmButtonText: 'Yes, remove it',
      cancelButtonText: 'Keep it',
      reverseButtons: true,
      background: '#fffdf7',
      color: '#294b38',
      width: '370px',
      padding: '1.25rem',
      confirmButtonColor: '#294b38',
      cancelButtonColor: '#b8a98a',
      customClass: {
        popup: 'henna-swal-popup',
        title: 'henna-swal-title',
        confirmButton: 'henna-swal-confirm',
        cancelButton: 'henna-swal-cancel',
      },
    });

    if (!result.isConfirmed) return;

    setCart((currentCart) =>
      currentCart.filter(
        (item) => (item.cartKey || `${item.id}::${item.selectedSize || ''}`) !== cartKey
      )
    );
    showNotice(`${itemToRemove.name} removed from your bag`);
  }, [cart, showNotice]);

  const clearCart = useCallback(() => {
    setCart([]);
    localStorage.removeItem('henna-cart');
  }, []);

  const originalTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountTotal = cart.reduce((sum, item) => sum + getBulkDiscount(item), 0);
  const total = originalTotal - discountTotal;
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const hasOutOfStockItems = cart.some(
    (item) => item.inStock === false || item.isAvailable === false
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        changeQty,
        removeCartItem,
        clearCart,
        originalTotal,
        discountTotal,
        total,
        count,
        hasOutOfStockItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
