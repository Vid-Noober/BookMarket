'use client';
/* Converts #page-wishlist + js/wishlist.js */
import { useMemo } from 'react';
import { useBooks } from '../../../lib/BooksContext';
import { useLanguage } from '../../../lib/LanguageContext';
import BookGrid from '../../../components/BookGrid';

export default function WishlistPage() {
  const { books } = useBooks();
  const { t } = useLanguage();
  const saved = useMemo(() => books.filter(b => b.saved), [books]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>{t('my_wishlist')}</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{saved.length} {saved.length === 1 ? t('saved_book') : t('saved_books')}</p>
      </div>
      <BookGrid books={saved} id="wishlist-grid" />
    </div>
  );
}
