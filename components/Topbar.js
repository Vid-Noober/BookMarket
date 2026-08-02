'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useUI } from '../lib/UIContext';
import { useAuth } from '../lib/AuthContext';
import { useCart } from '../lib/CartContext';
import { useNotifications } from '../lib/NotificationsContext';
import { useLanguage } from '../lib/LanguageContext';
import Cart from './Cart';

// Notification text uses light **bold** / *italic* markers (see
// NotificationsContext) — this turns them into real JSX without
// pulling in a markdown library for four notification strings.
function renderNotifText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
    return <span key={i}>{part}</span>;
  });
}

export default function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { openListModal, searchQuery, setSearchQuery, drawerOpen, setDrawerOpen } = useUI();
  const { session } = useAuth();
  const { items: cartItems } = useCart();
  const { notifications, markAllRead, markRead, unreadCount } = useNotifications();
  const { lang, toggleLang, t } = useLanguage();
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    function onDocClick(e) {
      if (!e.target.closest('.notif-btn') && !e.target.closest('.notif-panel')) {
        setNotifOpen(false);
      }
      if (!e.target.closest('.btn-cart') && !e.target.closest('.cart-panel')) {
        setCartOpen(false);
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  function onSearchChange(e) {
    const v = e.target.value;
    setSearchQuery(v);
    if (pathname !== '/') router.push('/');
  }

  return (
    <>
      <header className="topbar">
        <Link href="/" className="logo">
          <div className="logo-icon"><img src="/img/logo.png" alt="BookMarket logo" /></div>
          <span className="logo-word">BookMarket</span>
        </Link>
        <div className="search-wrap">
          <i className="fas fa-search"></i>
          <input type="text" value={searchQuery} onChange={onSearchChange} placeholder={t('search_placeholder')} />
        </div>
        <div className="topbar-actions">
          <button className="lang-toggle" onClick={toggleLang} aria-label="Switch language" title={lang === 'en' ? 'ប្តូរទៅភាសាខ្មែរ' : 'Switch to English'}>
            <i className="fas fa-language"></i> {lang === 'en' ? 'EN' : 'ខ្មែរ'}
          </button>
          <div style={{ position: 'relative' }} className="topbar-notif-wrap">
            <button className="notif-btn" onClick={() => setNotifOpen(v => !v)} aria-label="Notifications">
              <i className="fas fa-bell"></i>
              {unreadCount > 0 && <span className="notif-dot"></span>}
            </button>
            <div className={`notif-panel${notifOpen ? ' open' : ''}`}>
              <div className="notif-panel-hdr">
                <h4>{t('notifications')}</h4>
                <span style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer' }} onClick={markAllRead}>{t('mark_all_read')}</span>
              </div>
              {notifications.length === 0 ? (
                <div className="cart-empty"><p>You&apos;re all caught up</p></div>
              ) : notifications.map(n => (
                <div className="notif-item" key={n.id} onClick={() => markRead(n.id)}>
                  <span className={`notif-dot2${n.read ? ' read' : ''}`}></span>
                  <div><div className="notif-text">{renderNotifText(n.text)}</div><div className="notif-time">{n.time}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <button className="btn-cart" onClick={() => setCartOpen(v => !v)} aria-label="Cart">
              <i className="fas fa-cart-shopping"></i>
              {cartItems.length > 0 && <span className="cart-count">{cartItems.length}</span>}
            </button>
            <Cart open={cartOpen} />
          </div>
          {/* Mobile-only shortcut on pages other than Browse, where the
              dedicated search row (below) isn't shown — tapping it just
              takes you to Browse, where you can search. */}
          {pathname !== '/' && (
            <button className="mobile-search-shortcut" onClick={() => router.push('/')} aria-label="Search">
              <i className="fas fa-search"></i>
            </button>
          )}
          <button className="btn btn-outline" onClick={() => openListModal()}><i className="fas fa-plus"></i> {t('list_a_book')}</button>
          <Link href="/dashboard" className="btn btn-primary"><i className="fas fa-chart-bar"></i> {t('dashboard')}</Link>
          {session?.role === 'admin' && (
            <Link href="/admin" className="btn btn-ghost" title={t('admin_panel')}><i className="fas fa-shield-halved"></i></Link>
          )}
          <Link href="/profile" className="avatar-btn">
            {session?.imageUrl ? <img src={session.imageUrl} alt={session.name} /> : (session?.initials || 'AK')}
          </Link>
        </div>
        <div className="hamburger" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Menu">
          <span></span><span></span><span></span>
        </div>
      </header>

      {/* Mobile-only dedicated search row — only rendered on the Browse
          page (where searchQuery actually filters something). On every
          other page it used to show unconditionally and just sat there
          eating vertical space with nothing to search; now those pages
          get the small icon shortcut above instead, which jumps back to
          Browse. Desktop still uses the inline .search-wrap in the
          topbar above regardless of page. */}
      {pathname === '/' && (
        <div className="mobile-search-bar">
          <i className="fas fa-search"></i>
          <input type="text" value={searchQuery} onChange={onSearchChange} placeholder={t('search_placeholder')} />
        </div>
      )}
    </>
  );
}
