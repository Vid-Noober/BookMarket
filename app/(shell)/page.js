'use client';
/* Converts #page-browse + js/browse.js. Search/category/price filters
   are shared via UIContext (since the search box and sidebar live in
   the persistent shell); the condition chips and sort dropdown are
   local to this page, same as in the original markup. */
import { useMemo, useState } from 'react';
import { useBooks } from '../../lib/BooksContext';
import { useUI } from '../../lib/UIContext';
import { useLanguage } from '../../lib/LanguageContext';
import BookGrid from '../../components/BookGrid';

const CATEGORY_CARDS = [
  { cat: 'Academic — Science & Engineering', icon: 'fa-flask', labelKey: 'sci_eng', count: 284 },
  { cat: 'Academic — Humanities & Social Sciences', icon: 'fa-landmark', labelKey: 'humanities', count: 156 },
  { cat: 'Academic — Business & Law', icon: 'fa-briefcase', labelKey: 'business_law', count: 210 },
  { cat: 'Academic — Health & Medicine', icon: 'fa-heartbeat', labelKey: 'health_med', count: 143 },
  { cat: 'Fiction — General', icon: 'fa-book', labelKey: 'fiction', count: 320 },
  { cat: 'Non-Fiction — General', icon: 'fa-globe', labelKey: 'non_fiction', count: 198 },
  { cat: 'Comics & Graphic Novels', icon: 'fa-mask', labelKey: 'comics_gn', count: 89 },
  { cat: 'Children & Young Adult', icon: 'fa-child', labelKey: 'children_ya', count: 112 },
];

const CHIPS = [
  { key: 'All', labelKey: 'chip_all' },
  { key: 'Like New', labelKey: 'cond_new' },
  { key: 'Good', labelKey: 'cond_good' },
  { key: 'Under $10', labelKey: 'chip_under10' },
];
const SORTS = [
  { labelKey: 'sort_newest', value: 'newest' },
  { labelKey: 'sort_price_asc', value: 'price-asc' },
  { labelKey: 'sort_price_desc', value: 'price-desc' },
  { labelKey: 'sort_best_rated', value: 'rating' },
];

export default function BrowsePage() {
  const { books } = useBooks();
  const { searchQuery, categoryFilter, priceFilter, openListModal, resetFilters, setCategoryFilter } = useUI();
  const { t } = useLanguage();

  const [chip, setChip] = useState('All');       // 'All' | 'Like New' | 'Good' | 'Under $10'
  const [sort, setSort] = useState('newest');

  const filtered = useMemo(() => {
    let list = books.slice();

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q)
      );
    }
    if (chip === 'Like New') list = list.filter(b => b.cond === 'new');
    else if (chip === 'Good') list = list.filter(b => b.cond === 'good');
    else if (chip === 'Under $10') list = list.filter(b => b.price < 10);

    if (categoryFilter) list = list.filter(b => b.category === categoryFilter);
    if (priceFilter) list = list.filter(b => b.price >= priceFilter[0] && b.price <= priceFilter[1]);

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.seller.rating - a.seller.rating);
    else list.sort((a, b) => a.daysAgo - b.daysAgo);

    return list;
  }, [books, searchQuery, chip, categoryFilter, priceFilter, sort]);

  function exploreAll() {
    resetFilters();
    setChip('All');
    document.getElementById('browse-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div>
      <div className="hero">
        <div className="hero-text">
          <h1>{t('hero_title_1')}<br /><em>{t('hero_title_2')}</em></h1>
          <p>{t('hero_sub')}</p>
          <div className="hero-btns">
            <button className="btn btn-primary btn-lg" onClick={() => openListModal()}><i className="fas fa-plus"></i> {t('list_a_book')}</button>
            <button className="btn btn-ghost" onClick={exploreAll}><i className="fas fa-search"></i> {t('explore_all')}</button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><strong>1,240</strong><span>{t('listings_word')}</span></div>
          <div className="hero-stat"><strong>380</strong><span>{t('sellers_word')}</span></div>
          <div className="hero-stat"><strong>4.8★</strong><span>{t('avg_rating_word')}</span></div>
        </div>
      </div>

      <div className="section-hdr">
        <h2>{t('browse_by_category')}</h2>
        <a href="#" className="see-all" onClick={(e) => { e.preventDefault(); exploreAll(); }}>{t('see_all')}</a>
      </div>
      <div className="cat-grid">
        {CATEGORY_CARDS.map(c => (
          <div key={c.cat} className="cat-card" onClick={() => setCategoryFilter(c.cat)}>
            <div className="cat-icon"><i className={`fas ${c.icon}`}></i></div>
            <div className="cat-name">{t(c.labelKey)}</div>
            <div className="cat-count">{c.count} {t('books_word')}</div>
          </div>
        ))}
      </div>

      <div className="filters-row">
        <h2>{categoryFilter || t('recent_listings')}</h2>
        {CHIPS.map(c => (
          <button key={c.key} className={`chip${chip === c.key ? ' on' : ''}`} onClick={() => setChip(c.key)}>{t(c.labelKey)}</button>
        ))}
        <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{t(s.labelKey)}</option>)}
        </select>
      </div>
      <BookGrid books={filtered} id="browse-grid" />
    </div>
  );
}
