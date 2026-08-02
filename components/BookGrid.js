'use client';
import BookCard from './BookCard';
import { useLanguage } from '../lib/LanguageContext';

export default function BookGrid({ books, id }) {
  const { t } = useLanguage();
  if (books.length === 0) {
    return (
      <div className="book-grid" id={id}>
        <div className="empty-state" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px 20px', color: 'var(--muted)' }}>
          <i className="fas fa-book-open" style={{ fontSize: 32, marginBottom: 10, display: 'block' }}></i>
          {t('no_books_found')}
        </div>
      </div>
    );
  }
  return (
    <div className="book-grid" id={id}>
      {books.map(b => <BookCard key={b.id} book={b} />)}
    </div>
  );
}
