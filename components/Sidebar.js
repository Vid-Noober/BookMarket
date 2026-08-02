'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useUI } from '../lib/UIContext';
import { useLanguage } from '../lib/LanguageContext';

const ACADEMIC = [
  { cat: 'Academic — Science & Engineering', icon: 'fa-flask', labelKey: 'sci_eng', count: 284 },
  { cat: 'Academic — Humanities & Social Sciences', icon: 'fa-landmark', labelKey: 'humanities', count: 156 },
  { cat: 'Academic — Language & Literature', icon: 'fa-language', labelKey: 'lang_lit', count: 98 },
  { cat: 'Academic — Business & Law', icon: 'fa-briefcase', labelKey: 'business_law', count: 210 },
  { cat: 'Academic — Health & Medicine', icon: 'fa-heartbeat', labelKey: 'health_med', count: 143 },
];
const GENRE = [
  { cat: 'Fiction — General', icon: 'fa-book', labelKey: 'fiction' },
  { cat: 'Non-Fiction — General', icon: 'fa-globe', labelKey: 'non_fiction' },
  { cat: 'Children & Young Adult', icon: 'fa-child', labelKey: 'children_ya' },
  { cat: 'Comics & Graphic Novels', icon: 'fa-mask', labelKey: 'comics_gn' },
  { cat: 'Religion & Spirituality', icon: 'fa-bible', labelKey: 'religion' },
  { cat: 'Other / Uncategorized', icon: 'fa-ellipsis-h', labelKey: 'other' },
];
const PRICES = [
  { min: 0, max: 5, labelKey: 'price_under5' },
  { min: 5, max: 15, labelKey: 'price_5to15' },
  { min: 15, max: 30, labelKey: 'price_15to30' },
  { min: 30, max: 9999, labelKey: 'price_over30' },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { categoryFilter, setCategoryFilter, priceFilter, setPriceFilter } = useUI();
  const { t } = useLanguage();

  function goBrowse() {
    if (pathname !== '/') router.push('/');
  }

  function filterByCategory(cat) {
    setCategoryFilter(categoryFilter === cat ? null : cat);
    goBrowse();
  }
  function filterByPrice(min, max) {
    const same = priceFilter && priceFilter[0] === min && priceFilter[1] === max;
    setPriceFilter(same ? null : [min, max]);
    goBrowse();
  }

  const navLink = (href, icon, label, count, extraStyle) => (
    <Link href={href} className={`sidebar-link${pathname === href ? ' active' : ''}`}>
      <i className={`fas ${icon}`}></i> {label} {count != null && <span className="sidebar-count" style={extraStyle}>{count}</span>}
    </Link>
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">{t('nav_label')}</div>
        {navLink('/', 'fa-home', t('browse'), '1.2k')}
        {navLink('/dashboard', 'fa-chart-bar', t('dashboard'))}
        {navLink('/messages', 'fa-comments', t('messages'), 2, { background: 'var(--accent)', color: '#fff' })}
        {navLink('/wishlist', 'fa-heart', t('wishlist'), 12)}
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">{t('academic_label')}</div>
        {ACADEMIC.map(c => (
          <a key={c.cat} className={`sidebar-link${categoryFilter === c.cat ? ' active' : ''}`} onClick={() => filterByCategory(c.cat)}>
            <i className={`fas ${c.icon}`}></i> {t(c.labelKey)} <span className="sidebar-count">{c.count}</span>
          </a>
        ))}
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">{t('genre_label')}</div>
        {GENRE.map(c => (
          <a key={c.cat} className={`sidebar-link${categoryFilter === c.cat ? ' active' : ''}`} onClick={() => filterByCategory(c.cat)}>
            <i className={`fas ${c.icon}`}></i> {t(c.labelKey)}
          </a>
        ))}
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">{t('price_label')}</div>
        {PRICES.map(p => (
          <a key={p.labelKey} className={`sidebar-link${priceFilter && priceFilter[0] === p.min && priceFilter[1] === p.max ? ' active' : ''}`} onClick={() => filterByPrice(p.min, p.max)}>
            <i className="fas fa-tag"></i> {t(p.labelKey)}
          </a>
        ))}
      </div>
    </aside>
  );
}
