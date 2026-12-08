import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { customer } = useAuth();
  const [cart, setCart] = useState({ items: [], estimatedTotal: 0, warnings: [] });
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshCart = useCallback(async () => {
    if (!customer) {
      setCart({ items: [], estimatedTotal: 0, warnings: [] });
      return;
    }
    try {
      const res = await api.get('/cart');
      setCart(res.data.data.cart);
    } catch {
      // keep existing state on transient error
    }
  }, [customer]);

  const refreshUnread = useCallback(async () => {
    if (!customer) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      setUnreadNotifications(res.data.data.unreadCount || 0);
    } catch {
      // ignore
    }
  }, [customer]);

  useEffect(() => {
    refreshCart();
    refreshUnread();
  }, [refreshCart, refreshUnread]);

  const addToCart = async (payload) => {
    const res = await api.post('/cart/items', payload);
    setCart(res.data.data.cart);
    return res.data.data.cart;
  };

  const updateCartItem = async (itemId, payload) => {
    const res = await api.put(`/cart/items/${itemId}`, payload);
    setCart(res.data.data.cart);
  };

  const removeCartItem = async (itemId) => {
    const res = await api.delete(`/cart/items/${itemId}`);
    setCart(res.data.data.cart);
  };

  const clearCart = async () => {
    await api.delete('/cart');
    setCart({ items: [], estimatedTotal: 0, warnings: [] });
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount: cart.items.reduce((sum, i) => sum + i.quantity, 0),
        unreadNotifications,
        refreshCart,
        refreshUnread,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
