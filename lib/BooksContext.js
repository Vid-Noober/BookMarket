'use client';
/* ==========================================================
   BooksContext — backed by Strapi (a real SQL database, via its
   REST API) instead of an in-memory array. Every function keeps
   the exact same name/signature it had before (toggleWish, addBook,
   updateBook, deleteBook, getBook), so nothing else in the app had
   to change — only this file did.

   `books` starts empty and fills in once the fetch to Strapi
   resolves — `loading`/`error` are the signal for that, same idea
   as any real API-backed app.

   NOTE on "who owns/saved this book": Strapi has its own users, but
   this app's real identity comes from Clerk (see AuthContext.js).
   Rather than run two separate user systems, ownerUserId/
   savedByUserIds just store the signed-in person's email (from
   Clerk's session) as a plain string key.
   ========================================================== */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { strapiGet, strapiPost, strapiPut, strapiDelete } from './strapiClient';

const BooksContext = createContext(null);

function relativeTime(createdAt) {
  const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / 86400000);
  if (days <= 0) return { daysAgo: 0, listed: 'today' };
  if (days === 1) return { daysAgo: 1, listed: '1 day ago' };
  return { daysAgo: days, listed: `${days} days ago` };
}

// Strapi's book record → the shape the rest of the app expects
function fromStrapi(item, userId) {
  const { daysAgo, listed } = relativeTime(item.createdAt);
  return {
    id: item.documentId,
    title: item.title,
    author: item.author,
    price: item.price,
    cond: item.cond,
    category: item.category,
    cover: item.cover,
    edition: item.edition,
    isbn: item.isbn,
    location: item.location,
    desc: item.desc,
    seller: { initials: item.sellerInitials, name: item.sellerName, rating: item.sellerRating, sales: item.sellerSales },
    status: item.bookStatus,
    views: item.views,
    daysAgo,
    listed,
    saved: userId ? (item.savedByUserIds || []).includes(userId) : false,
    mine: userId ? item.ownerUserId === userId : false,
  };
}

// The app's book shape → what Strapi's schema expects
function toStrapi(book) {
  return {
    title: book.title,
    author: book.author,
    price: Number(book.price),
    cond: book.cond,
    category: book.category,
    cover: book.cover,
    edition: book.edition,
    isbn: book.isbn,
    location: book.location || 'Phnom Penh',
    desc: book.desc,
    sellerInitials: book.seller?.initials,
    sellerName: book.seller?.name,
    sellerRating: book.seller?.rating,
    sellerSales: book.seller?.sales,
    bookStatus: book.status || 'live',
    views: book.views || 0,
  };
}

export function BooksProvider({ children }) {
  const { session } = useAuth();
  const userId = session?.email || null;
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await strapiGet('/books?pagination[pageSize]=200&sort=createdAt:desc');
      setBooks(json.data.map(item => fromStrapi(item, userId)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const getBook = useCallback((bookId) => books.find(b => b.id === bookId) || null, [books]);

  // --- WISHLIST: GET current list, then PUT the updated list back ---
  async function toggleWish(bookId) {
    if (!userId) return;
    const book = getBook(bookId);
    if (!book) return;

    const fresh = await strapiGet(`/books/${bookId}`);
    const current = fresh.data.savedByUserIds || [];
    const next = book.saved ? current.filter(u => u !== userId) : [...current, userId];

    await strapiPut(`/books/${bookId}`, { savedByUserIds: next });
    await fetchBooks();
  }

  // --- CREATE: simple POST ---
  async function addBook(fields) {
    const payload = toStrapi({
      ...fields,
      seller: { initials: session?.initials || 'AK', name: session?.name || 'You', rating: 4.9, sales: 0 },
    });
    try {
      await strapiPost('/books', { ...payload, bookId: crypto.randomUUID(), ownerUserId: userId });
      await fetchBooks();
      return true;
    } catch (err) {
      console.error('addBook failed:', err);
      return false;
    }
  }

  // --- UPDATE: simple PUT ---
  async function updateBook(bookId, fields) {
    const existing = getBook(bookId);
    try {
      await strapiPut(`/books/${bookId}`, toStrapi({ ...existing, ...fields }));
      await fetchBooks();
      return true;
    } catch (err) {
      console.error('updateBook failed:', err);
      return false;
    }
  }

  // --- DELETE: simple DELETE ---
  async function deleteBook(bookId) {
    await strapiDelete(`/books/${bookId}`);
    await fetchBooks();
  }

  return (
    <BooksContext.Provider value={{ books, loading, error, getBook, toggleWish, addBook, updateBook, deleteBook, refetch: fetchBooks }}>
      {children}
    </BooksContext.Provider>
  );
}

export function useBooks() {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error('useBooks must be used within BooksProvider');
  return ctx;
}
