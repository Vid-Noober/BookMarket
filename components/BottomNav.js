'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUI } from '../lib/UIContext';
import { useLanguage } from '../lib/LanguageContext';

export default function BottomNav() {
  const pathname = usePathname();
  const { openListModal } = useUI();
  const { t } = useLanguage();
  const isActive = (href) => pathname === href;

  return (
    <nav className="bottom-nav">
      <div className="bnav-items">
        <Link href="/" className={`bnav-item${isActive('/') ? ' active' : ''}`}><i className="fas fa-home"></i>{t('browse')}</Link>
        <Link href="/wishlist" className={`bnav-item${isActive('/wishlist') ? ' active' : ''}`}><i className="fas fa-heart"></i>{t('saved_word')}</Link>
        <button className="bnav-item" onClick={() => openListModal()}>
          <div className="bnav-add"><i className="fas fa-plus"></i></div>
        </button>
        <Link href="/messages" className={`bnav-item${isActive('/messages') ? ' active' : ''}`}><i className="fas fa-comments"></i>{t('messages')}</Link>
        <Link href="/profile" className={`bnav-item${isActive('/profile') ? ' active' : ''}`}><i className="fas fa-user"></i>{t('profile_word')}</Link>
      </div>
    </nav>
  );
}
