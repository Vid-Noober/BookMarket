'use client';
/* Converts #page-dashboard + js/dashboard.js */
import { useMemo, useState } from 'react';
import { useBooks } from '../../../lib/BooksContext';
import { useUI } from '../../../lib/UIContext';
import { useAuth } from '../../../lib/AuthContext';
import { useLanguage } from '../../../lib/LanguageContext';

const COND_KEY = { new: 'cond_new', good: 'cond_good', fair: 'cond_fair', worn: 'cond_worn' };

const STATUS_KEY = {
  live: { badge: 'badge-live', labelKey: 'status_live' },
  pending: { badge: 'badge-offer', labelKey: 'status_offer_pending' },
  sold: { badge: 'badge-sold', labelKey: 'status_sold' },
  draft: { badge: 'badge-draft', labelKey: 'status_draft' },
};

const TABS = [
  { key: 'active', labelKey: 'tab_active' },
  { key: 'sold', labelKey: 'tab_sold' },
  { key: 'draft', labelKey: 'tab_drafts' },
];

export default function DashboardPage() {
  const { books, deleteBook } = useBooks();
  const { openListModal, toast } = useUI();
  const { session } = useAuth();
  const { t } = useLanguage();
  const [tab, setTab] = useState('active');

  const mine = useMemo(() => books.filter(b => b.mine), [books]);
  const active = useMemo(() => mine.filter(b => b.status === 'live' || b.status === 'pending'), [mine]);
  const sold = useMemo(() => mine.filter(b => b.status === 'sold'), [mine]);
  const draft = useMemo(() => mine.filter(b => b.status === 'draft'), [mine]);
  const rows = { active, sold, draft }[tab];

  function handleDelete(book) {
    deleteBook(book.id);
    toast(`🗑️ "${book.title}" removed`);
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>{t('seller_dashboard')}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{t('welcome_back_comma')} {session?.name?.split(' ')[0] || 'Anika'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => openListModal()}><i className="fas fa-plus"></i> {t('new_listing')}</button>
      </div>

      <div className="dash-metrics">
        <div className="metric-card">
          <div className="metric-icon orange"><i className="fas fa-dollar-sign"></i></div>
          <div className="metric-label2">{t('total_earnings')}</div>
          <div className="metric-val">$142</div>
          <div className="metric-sub">↑ +$23 {t('this_month')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><i className="fas fa-book"></i></div>
          <div className="metric-label2">{t('active_listings')}</div>
          <div className="metric-val">{active.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon gold"><i className="fas fa-star"></i></div>
          <div className="metric-label2">{t('avg_rating')}</div>
          <div className="metric-val">4.9</div>
          <div className="metric-sub">{t('from_reviews')} 38 {t('reviews_word')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><i className="fas fa-handshake"></i></div>
          <div className="metric-label2">{t('pending_offers')}</div>
          <div className="metric-val">2</div>
        </div>
      </div>

      <div className="section-hdr">
        <h2>{t('my_listings')}</h2>
        <button className="btn btn-outline" onClick={() => openListModal()}><i className="fas fa-plus"></i> {t('add_new')}</button>
      </div>

      <div style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)' }}>
          {TABS.map(tabDef => (
            <button
              key={tabDef.key}
              className={`btn btn-ghost dash-tab${tab === tabDef.key ? ' active' : ''}`}
              style={{ borderRadius: 0, padding: '12px 20px', color: tab === tabDef.key ? 'var(--accent)' : '', borderBottom: tab === tabDef.key ? '2px solid var(--accent)' : '2px solid transparent' }}
              onClick={() => setTab(tabDef.key)}
            >
              {t(tabDef.labelKey)} ({{ active, sold, draft }[tabDef.key].length})
            </button>
          ))}
        </div>
        <table className="listings-table">
          <thead>
            <tr>
              <th>{t('book_word')}</th>
              <th className="hide-mobile">{t('price_word')}</th>
              <th className="hide-mobile">{t('views_word')}</th>
              <th>{t('status_word')}</th>
              <th>{t('actions_word')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}>{t('no_listings_tab')}</td></tr>
            ) : rows.map(book => (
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
                <td className="hide-mobile">${book.price.toFixed(2)}</td>
                <td className="hide-mobile">{book.views} {t('views_word').toLowerCase()}</td>
                <td>{STATUS_KEY[book.status] ? <span className={`badge ${STATUS_KEY[book.status].badge}`}>{t(STATUS_KEY[book.status].labelKey)}</span> : null}</td>
                <td>
                  <div className="tbl-actions">
                    <button className="tbl-btn" title={t('edit')} onClick={() => openListModal(book)}><i className="fas fa-edit"></i></button>
                    <button className="tbl-btn" title={t('remove')} onClick={() => handleDelete(book)}><i className="fas fa-trash"></i></button>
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
