'use client';
import Link from 'next/link';
import { useUI } from '../lib/UIContext';
import { useAuth } from '../lib/AuthContext';
import { useLanguage } from '../lib/LanguageContext';

export default function Drawer() {
  const { drawerOpen, setDrawerOpen, openListModal } = useUI();
  const { logout, session } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const close = () => setDrawerOpen(false);

  return (
    <>
      <div className={`drawer-overlay${drawerOpen ? ' open' : ''}`} onClick={close}></div>
      <nav className={`drawer${drawerOpen ? ' open' : ''}`}>
        <Link href="/" className="logo" onClick={close}>
          <div className="logo-icon"><img src="/img/logo.png" alt="BookMarket logo" /></div>
          BookMarket
        </Link>
        <Link href="/" className="drawer-link active" onClick={close}><i className="fas fa-home"></i> {t('browse')}</Link>
        <Link href="/dashboard" className="drawer-link" onClick={close}><i className="fas fa-chart-bar"></i> {t('dashboard')}</Link>
        <Link href="/messages" className="drawer-link" onClick={close}>
          <i className="fas fa-comments"></i> {t('messages')}
          <span style={{ marginLeft: 'auto', background: 'var(--accent)', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>2</span>
        </Link>
        <Link href="/wishlist" className="drawer-link" onClick={close}><i className="fas fa-heart"></i> {t('wishlist')}</Link>
        <div className="drawer-divider"></div>
        <a className="drawer-link" onClick={() => { close(); openListModal(); }}><i className="fas fa-plus-circle"></i> {t('list_a_book')}</a>
        <Link href="/profile" className="drawer-link" onClick={close}><i className="fas fa-user"></i> {t('my_profile')}</Link>
        {session?.role === 'admin' && (
          <Link href="/admin" className="drawer-link" onClick={close}><i className="fas fa-shield-halved"></i> {t('admin_panel')}</Link>
        )}
        <a className="drawer-link" onClick={toggleLang}><i className="fas fa-language"></i> {lang === 'en' ? 'ភាសាខ្មែរ' : 'English'}</a>
        <a className="drawer-link" style={{ color: '#c0392b' }} onClick={() => { close(); logout(); }}><i className="fas fa-sign-out-alt"></i> {t('log_out')}</a>
      </nav>
    </>
  );
}
