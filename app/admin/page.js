'use client';
/* Admin "Dashboard & Analytics" — a top-level summary pulling from
   every other context so admins get an at-a-glance view. */
import { useMemo } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { useBooks } from '../../lib/BooksContext';
import { useLanguage } from '../../lib/LanguageContext';

export default function AdminDashboard() {
  const { users } = useAuth();
  const { books } = useBooks();
  const { t } = useLanguage();

  const bannedUsers = useMemo(() => users.filter(u => u.banned).length, [users]);
  const liveListings = useMemo(() => books.filter(b => b.status === 'live').length, [books]);
  const soldListings = useMemo(() => books.filter(b => b.status === 'sold').length, [books]);
  const gmv = useMemo(() => books.filter(b => b.status === 'sold').reduce((s, b) => s + b.price, 0), [books]);

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 4 }}>{t('admin_dashboard')}</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>{t('marketplace_overview')}</p>

      <div className="dash-metrics">
        <div className="metric-card">
          <div className="metric-icon purple"><i className="fas fa-users"></i></div>
          <div className="metric-label2">{t('total_users')}</div>
          <div className="metric-val">{users.length}</div>
          <div className="metric-sub" style={{ color: bannedUsers ? 'var(--accent)' : 'var(--green)' }}>{bannedUsers} {t('suspended_word')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon orange"><i className="fas fa-book"></i></div>
          <div className="metric-label2">{t('live_listings')}</div>
          <div className="metric-val">{liveListings}</div>
          <div className="metric-sub">{soldListings} {t('sold_total')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><i className="fas fa-dollar-sign"></i></div>
          <div className="metric-label2">{t('gmv_label')}</div>
          <div className="metric-val">${gmv.toFixed(0)}</div>
          <div className="metric-sub">{t('from_sold_listings')}</div>
        </div>
      </div>
    </div>
  );
}
