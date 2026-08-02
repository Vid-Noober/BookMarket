'use client';
import { useRouter } from 'next/navigation';
import { useBooks } from '../lib/BooksContext';
import { useUI } from '../lib/UIContext';
import { useLanguage } from '../lib/LanguageContext';

const COND_KEY = { new: 'cond_new', good: 'cond_good', fair: 'cond_fair', worn: 'cond_worn' };

export default function BookCard({ book }) {
  const router = useRouter();
  const { toggleWish } = useBooks();
  const { toast } = useUI();
  const { t } = useLanguage();

  function onWish(e) {
    e.stopPropagation();
    toggleWish(book.id);
    toast(!book.saved ? t('added_to_wishlist') : t('removed_from_wishlist'));
  }

  const priceStr = '$' + book.price.toFixed(2).replace(/\.00$/, '');

  return (
    <div className="book-card" onClick={() => router.push(`/book/${book.id}`)}>
      <div className="book-cover">
        <img src={book.cover} alt={`${book.title} cover`} />
        <button className={`wish-btn${book.saved ? ' saved' : ''}`} onClick={onWish} aria-label="Wishlist">
          <i className="fas fa-heart"></i>
        </button>
      </div>
      <div className="book-body">
        <div className="book-title">{book.title}</div>
        <div className="book-author">{book.author}</div>
        <div className="book-foot">
          <span className="price">{priceStr}</span>
          <span className={`cond cond-${book.cond}`}>{t(COND_KEY[book.cond])}</span>
        </div>
      </div>
    </div>
  );
}
