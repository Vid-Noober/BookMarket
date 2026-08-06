"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { strapiGet, strapiPost, strapiPut, strapiDelete } from "./strapiClient";

const BooksContext = createContext(null);

function relativeTime(createdAt) {
  const days = Math.floor(
    (Date.now() - new Date(createdAt).getTime()) / 86400000,
  );
  if (days <= 0) return { daysAgo: 0, listed: "today" };
  if (days === 1) return { daysAgo: 1, listed: "1 day ago" };
  return { daysAgo: days, listed: `${days} days ago` };
}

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
    seller: {
      initials: item.sellerInitials,
      name: item.sellerName,
      rating: item.sellerRating,
      sales: item.sellerSales,
    },
    status: item.bookStatus,
    views: item.views,
    daysAgo,
    listed,
    saved: userId ? (item.savedByUserIds || []).includes(userId) : false,
    mine: userId ? item.ownerUserId === userId : false,
  };
}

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
    location: book.location || "Phnom Penh",
    desc: book.desc,
    sellerInitials: book.seller?.initials,
    sellerName: book.seller?.name,
    sellerRating: book.seller?.rating,
    sellerSales: book.seller?.sales,
    bookStatus: book.status || "live",
    views: book.views || 0,
  };
}

export function BooksProvider({ children }) {
  const { session } = useAuth();
  const userId = session?.email || null;
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchBooks() {
    setLoading(true);
    setError(null);
    try {
      const json = await strapiGet(
        "/books?pagination[pageSize]=200&sort=createdAt:desc",
      );
      setBooks(json.data.map((item) => fromStrapi(item, userId)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, [userId]);

  function getBook(bookId) {
    return books.find((book) => book.id === bookId) || null;
  }

  async function toggleWish(bookId) {
    if (!userId) return;
    const book = getBook(bookId);
    if (!book) return;

    const fresh = await strapiGet(`/books/${bookId}`);
    const current = fresh.data.savedByUserIds || [];
    const next = book.saved
      ? current.filter((user) => user !== userId)
      : [...current, userId];

    await strapiPut(`/books/${bookId}`, { savedByUserIds: next });
    fetchBooks();
  }

  async function addBook(fields) {
    const payload = toStrapi({
      ...fields,
      seller: {
        initials: session?.initials || "AK",
        name: session?.name || "You",
        rating: 4.9,
        sales: 0,
      },
    });

    try {
      await strapiPost("/books", {
        ...payload,
        bookId: crypto.randomUUID(),
        ownerUserId: userId,
      });
      await fetchBooks();
      return true;
    } catch (err) {
      console.error("addBook failed:", err);
      return false;
    }
  }

  async function updateBook(bookId, fields) {
    const existing = getBook(bookId);
    try {
      await strapiPut(`/books/${bookId}`, toStrapi({ ...existing, ...fields }));
      await fetchBooks();
      return true;
    } catch (err) {
      console.error("updateBook failed:", err);
      return false;
    }
  }

  async function deleteBook(bookId) {
    await strapiDelete(`/books/${bookId}`);
    fetchBooks();
  }

  return (
    <BooksContext.Provider
      value={{
        books,
        loading,
        error,
        getBook,
        toggleWish,
        addBook,
        updateBook,
        deleteBook,
        refetch: fetchBooks,
      }}
    >
      {children}
    </BooksContext.Provider>
  );
}

export function useBooks() {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error("useBooks must be used within BooksProvider");
  return ctx;
}
