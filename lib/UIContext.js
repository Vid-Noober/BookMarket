'use client';
/* ==========================================================
   UIContext — small shared pieces of UI state that need to be
   reachable from anywhere in the app: the toast popup and the
   "List a book" modal (opened from the topbar, hero, sidebar,
   drawer, bottom nav, AND the dashboard's Edit button).
   ========================================================== */
import { createContext, useContext, useState, useCallback, useRef } from 'react';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [toastMsg, setToastMsg] = useState('');
  const [toastShown, setToastShown] = useState(false);
  const toastTimer = useRef(null);

  const toast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToastMsg(msg);
    setToastShown(true);
    toastTimer.current = setTimeout(() => setToastShown(false), 2800);
  }, []);

  // List-book modal: editingBook === null means "creating a new listing"
  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const openListModal = useCallback((book = null) => {
    setEditingBook(book);
    setListModalOpen(true);
  }, []);
  const closeListModal = useCallback(() => {
    setListModalOpen(false);
    setEditingBook(null);
  }, []);

  // "Rate seller" modal — opened from the Cart panel on a purchased book
  const [reviewTarget, setReviewTarget] = useState(null);
  const openReviewModal = useCallback((book) => setReviewTarget(book), []);
  const closeReviewModal = useCallback(() => setReviewTarget(null), []);

  // "Report a problem" modal — opened from the Cart panel on a purchased book
  const [disputeTarget, setDisputeTarget] = useState(null);
  const openDisputeModal = useCallback((book) => setDisputeTarget(book), []);
  const closeDisputeModal = useCallback(() => setDisputeTarget(null), []);

  // "Report listing" modal — opened from the book detail page
  const [reportTarget, setReportTarget] = useState(null);
  const openReportModal = useCallback((book) => setReportTarget(book), []);
  const closeReportModal = useCallback(() => setReportTarget(null), []);

  // Mobile hamburger drawer
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Global search box in the topbar — Browse page reads this to filter
  const [searchQuery, setSearchQuery] = useState('');

  // Sidebar category/price filters — set from the sidebar (which is part
  // of the shared shell), read by the Browse page
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [priceFilter, setPriceFilter] = useState(null); // [min, max] | null

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCategoryFilter(null);
    setPriceFilter(null);
  }, []);

  return (
    <UIContext.Provider value={{
      toast, toastMsg, toastShown,
      listModalOpen, editingBook, openListModal, closeListModal,
      reviewTarget, openReviewModal, closeReviewModal,
      disputeTarget, openDisputeModal, closeDisputeModal,
      reportTarget, openReportModal, closeReportModal,
      drawerOpen, setDrawerOpen,
      searchQuery, setSearchQuery,
      categoryFilter, setCategoryFilter,
      priceFilter, setPriceFilter,
      resetFilters
    }}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
