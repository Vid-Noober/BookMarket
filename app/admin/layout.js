'use client';
/* Admin panel shell — guarded so only session.role === 'admin' can
   get in. Everything under /admin (Users, Listings, Categories,
   Announcements, Audit Logs, and the overview dashboard) renders
   inside this. */
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import { useLanguage } from '../../lib/LanguageContext';
const NAV = [
  { href: '/admin', icon: 'fa-gauge', labelKey: 'admin_dashboard_nav', exact: true },
  { href: '/admin/users', icon: 'fa-users', labelKey: 'admin_users' },
  { href: '/admin/listings', icon: 'fa-book', labelKey: 'admin_listings' },
  { href: '/admin/categories', icon: 'fa-tags', labelKey: 'admin_categories' },
  { href: '/admin/announcements', icon: 'fa-bullhorn', labelKey: 'admin_announcements' },
  { href: '/admin/audit-logs', icon: 'fa-clipboard-list', labelKey: 'admin_audit_logs' },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, ready, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();

  useEffect(() => {
    if (!ready) return;
    if (!session) { router.replace('/sign-in'); return; }
    if (session.role !== 'admin') { router.replace('/'); }
  }, [ready, session, router]);

  if (!ready || !session || session.role !== 'admin') return null;

  function handleLogout() {
    logout();
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <span className="logo">
          <div className="logo-icon"><img src="/img/logo.png" alt="BookMarket logo" /></div>
          <span className="logo-word">BookMarket</span>
        </span>
        <span className="admin-badge"><i className="fas fa-shield-halved"></i> {t('admin_panel')}</span>
        <button className="lang-toggle" style={{ marginLeft: 'auto' }} onClick={toggleLang}><i className="fas fa-language"></i> {lang === 'en' ? 'ខ្មែរ' : 'EN'}</button>
        <button className="btn btn-outline" onClick={handleLogout}><i className="fas fa-sign-out-alt"></i> {t('log_out')}</button>
      </header>
      <div className="admin-main">
        <aside className="admin-sidebar">
          {NAV.map(n => {
            const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`admin-nav-link${active ? ' active' : ''}`}>
                <i className={`fas ${n.icon}`}></i> {t(n.labelKey)}
              </Link>
            );
          })}
        </aside>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
