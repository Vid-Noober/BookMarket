'use client';
/* Admin "Listing Moderation" — see every listing, remove one that
   breaks the rules. Listings with open reports are flagged. */
import { useBooks } from '../../../lib/BooksContext';
import { useAdmin } from '../../../lib/AdminContext';
import { useAuth } from '../../../lib/AuthContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

const COND_KEY = { new: 'cond_new', good: 'cond_good', fair: 'cond_fair', worn: 'cond_worn' };
const STATUS_KEY = { live: 'status_live', sold: 'status_sold', pending: 'status_offer_pending', draft: 'status_draft' };

export default function AdminListingsPage() {
  const { books, deleteBook } = useBooks();
  const { logAction } = useAdmin();
  const { session } = useAuth();
  const { toast } = useUI();
  const { t } = useLanguage();

  function remove(book) {
    deleteBook(book.id);
    logAction(session.name, `Removed listing "${book.title}" (${book.id})`);
    toast(`🗑️ "${book.title}" removed`);
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 4 }}>{t('listing_moderation')}</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{books.length} {t('listings_word')}</p>

      <div style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table className="listings-table">
          <thead>
            <tr><th>{t('book_word')}</th><th className="hide-mobile">{t('seller_word')}</th><th className="hide-mobile">{t('price_word')}</th><th>{t('status_word')}</th><th>{t('actions_word')}</th></tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}>{t('no_listings')}</td></tr>
            ) : books.map(book => (
              <tr key={book.id}>
                <td>
                  <div className="tbl-book">
                    <div className="tbl-thumb"><img src={book.cover} alt={book.title} /></div>
                    <div>
                      <div className="tbl-title">{book.title}</div>
                      <div className="tbl-sub">{t(COND_KEY[book.cond])} · {book.category.split('—')[0].trim()}</div>
                    </div>
                  </div>
                </td>
                <td className="hide-mobile">{book.seller?.name}</td>
                <td className="hide-mobile">${book.price.toFixed(2)}</td>
                <td><span className={`badge badge-${book.status === 'live' ? 'live' : book.status === 'sold' ? 'sold' : book.status === 'pending' ? 'offer' : 'draft'}`}>{t(STATUS_KEY[book.status])}</span></td>
                <td>
                  <div className="tbl-actions">
                    <button className="tbl-btn" title={t('remove_listing')} onClick={() => remove(book)}><i className="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
