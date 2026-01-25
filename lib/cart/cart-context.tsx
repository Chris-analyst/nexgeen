'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, CartState } from '@/lib/types/cart';

interface CartContextType {
  cart: CartState;
  addToCart: (item: CartItem) => void;
  removeFromCart: (programId: string) => void;
  clearCart: () => void;
  isInCart: (programId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'nexgeen_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [], total: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart) as CartState;
        setCart(parsedCart);
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      } catch (error) {
        console.error('Failed to save cart to localStorage:', error);
      }
    }
  }, [cart, isLoaded]);

  const addToCart = (item: CartItem) => {
    setCart((prevCart) => {
      // Check if item already exists
      const exists = prevCart.items.some((i) => i.programId === item.programId);

      if (exists) {
        return prevCart;
      }

      const newItems = [...prevCart.items, item];
      const total = newItems.reduce((sum, i) => sum + i.price, 0);

      return { items: newItems, total };
    });
  };

  const removeFromCart = (programId: string) => {
    setCart((prevCart) => {
      const newItems = prevCart.items.filter((i) => i.programId !== programId);
      const total = newItems.reduce((sum, i) => sum + i.price, 0);

      return { items: newItems, total };
    });
  };

  const clearCart = () => {
    setCart({ items: [], total: 0 });
  };

  const isInCart = (programId: string) => {
    return cart.items.some((i) => i.programId === programId);
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, isInCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
