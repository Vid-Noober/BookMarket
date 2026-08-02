'use client';
/* Converts js/modal.js + the "List a Book" modal markup into a
   controlled React component. Open/close + which book is being
   edited (if any) live in UIContext so it can be triggered from
   anywhere (topbar, hero, sidebar, drawer, bottom nav, dashboard). */
import { useState, useEffect, useRef } from 'react';
import { useUI } from '../lib/UIContext';
import { useBooks } from '../lib/BooksContext';
import { useAdmin } from '../lib/AdminContext';
import { useLanguage } from '../lib/LanguageContext';

const CONDS = [
  { key: 'new', labelKey: 'cond_new' },
  { key: 'good', labelKey: 'cond_good' },
  { key: 'fair', labelKey: 'cond_fair' },
  { key: 'worn', labelKey: 'cond_worn' },
];

export default function ListModal() {
  const { listModalOpen, editingBook, closeListModal, toast } = useUI();
  const { addBook, updateBook } = useBooks();
  const { categories } = useAdmin();
  const { t } = useLanguage();

  const BLANK = { title: '', author: '', isbn: '', category: categories[0] || '', price: '', edition: '', desc: '', cond: 'new' };
  const [form, setForm] = useState(BLANK);
  const [cover, setCover] = useState(null); // data URL string, or the book's existing cover when editing
  const fileInputRef = useRef(null);

  // Re-fill the form whenever the modal opens (mirrors openListModal(book) in the original)
  useEffect(() => {
    if (!listModalOpen) return;
    if (editingBook) {
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        isbn: editingBook.isbn,
        category: editingBook.category,
        price: editingBook.price,
        edition: editingBook.edition,
        desc: editingBook.desc,
        cond: editingBook.cond,
      });
      setCover(editingBook.cover);
    } else {
      setForm(BLANK);
      setCover(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [listModalOpen, editingBook]);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function handleCoverUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('⚠️ Please choose an image file');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCover(reader.result); // base64 data URL — works with no server/upload folder needed
    reader.readAsDataURL(file);
  }

  async function publish() {
    const title = form.title.trim();
    const author = form.author.trim();
    const price = parseFloat(form.price);

    if (!title || !author || isNaN(price)) {
      toast('⚠️ Please fill in at least title, author, and price');
      return;
    }

    const fields = {
      title,
      author,
      isbn: form.isbn.trim() || 'N/A',
      category: form.category,
      price,
      edition: form.edition.trim() || 'N/A',
      desc: form.desc.trim() || 'No description provided.',
      cond: form.cond,
    };

    if (editingBook) {
      const ok = await updateBook(editingBook.id, cover && cover !== editingBook.cover ? { ...fields, cover } : fields);
      if (ok === false) { toast('❌ Failed to update listing — check the console for details'); return; }
      toast('✅ Listing updated!');
    } else {
      if (!cover) {
        toast('⚠️ Please add a cover photo');
        return;
      }
      const ok = await addBook({ ...fields, cover });
      if (ok === false) { toast('❌ Failed to publish — check the console for details'); return; }
      toast('📚 Listing published!');
    }
    closeListModal();
  }

  return (
    <div className={`modal-overlay${listModalOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) closeListModal(); }}>
      <div className="modal">
        <div className="modal-hdr">
          <h3>{editingBook ? t('edit_listing') : t('list_book_for_sale')}</h3>
          <button className="modal-close" onClick={closeListModal}><i className="fas fa-times"></i></button>
        </div>

        <div className="field">
          <label>{t('cover_photo')}</label>
          <div className="cover-upload">
            <div className={`cover-preview${cover ? ' has-image' : ''}`} onClick={() => fileInputRef.current?.click()}>
              {cover ? <img src={cover} alt="" /> : (<><i className="fas fa-image"></i><span>{t('click_add_photo')}</span></>)}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleCoverUpload} hidden />
            <button type="button" className="btn btn-outline cover-upload-btn" onClick={() => fileInputRef.current?.click()}>
              <i className="fas fa-upload"></i> {t('choose_photo')}
            </button>
          </div>
        </div>

        <div className="field">
          <label>{t('book_title')}</label>
          <input type="text" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Introduction to Algorithms" />
        </div>
        <div className="field-row">
          <div className="field"><label>{t('author')}</label><input type="text" value={form.author} onChange={e => set('author', e.target.value)} placeholder="Author name" /></div>
          <div className="field"><label>{t('isbn_optional')}</label><input type="text" value={form.isbn} onChange={e => set('isbn', e.target.value)} placeholder="978-…" /></div>
        </div>
        <div className="field">
          <label>{t('category')}</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label>{t('condition_field')}</label>
          <div className="cond-select">
            {CONDS.map(c => (
              <span key={c.key} className={`cond-opt${form.cond === c.key ? ' selected' : ''}`} onClick={() => set('cond', c.key)}>{t(c.labelKey)}</span>
            ))}
          </div>
        </div>
        <div className="field-row">
          <div className="field"><label>{t('price')}</label><input type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0.00" min="0" step="0.5" /></div>
          <div className="field"><label>{t('edition_optional')}</label><input type="text" value={form.edition} onChange={e => set('edition', e.target.value)} placeholder="e.g. 4th" /></div>
        </div>
        <div className="field">
          <label>{t('description')}</label>
          <textarea value={form.desc} onChange={e => set('desc', e.target.value)} placeholder="Describe the condition, any notes, highlights…"></textarea>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button className="btn btn-outline" onClick={closeListModal} style={{ flex: 1 }}>{t('cancel')}</button>
          <button className="btn btn-primary" onClick={publish} style={{ flex: 2 }}>{editingBook ? t('save_changes') : t('publish')}</button>
        </div>
      </div>
    </div>
  );
}
