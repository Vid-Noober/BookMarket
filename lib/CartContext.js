'use client';
/* ==========================================================
   CartContext — tracks books the user has bought/added so the
   cart icon in the Topbar can show a live count and dropdown.
   Wired up from the checkout confirm button on the book detail
   page (buying a book adds it here) and from BookCard/detail
   "Add to cart" actions.
   ========================================================== */
import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addToCart = useCallback((book) => {
    setItems(prev => (prev.some(i => i.id === book.id) ? prev : [...prev, book]));
  }, []);

  const removeFromCart = useCallback((bookId) => {
    setItems(prev => prev.filter(i => i.id !== bookId));
  }, []);

  const isInCart = useCallback((bookId) => items.some(i => i.id === bookId), [items]);

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal = items.reduce((sum, i) => sum + i.price, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, isInCart, clearCart, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
