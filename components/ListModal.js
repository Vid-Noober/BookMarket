'use client';
/* ListModal is the form used to list a book for sale or edit an existing listing.
   It reads open/close state and editing state from UIContext and saves changes
   through BooksContext. */
import { useState, useEffect, useRef } from 'react';
import { useUI } from '../lib/UIContext';
import { useBooks } from '../lib/BooksContext';
import { useAdmin } from '../lib/AdminContext';
import { useLanguage } from '../lib/LanguageContext';

const CONDITION_OPTIONS = [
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

  const blankForm = {
    title: '',
    author: '',
    isbn: '',
    category: categories[0] || '',
    price: '',
    edition: '',
    desc: '',
    cond: 'new',
  };

  const [form, setForm] = useState(blankForm);
  const [cover, setCover] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!listModalOpen) {
      return;
    }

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
      setForm(blankForm);
      setCover(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [listModalOpen, editingBook]);

  function updateField(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function handleCoverUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast('Please choose an image file.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCover(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function publish() {
    const title = form.title.trim();
    const author = form.author.trim();
    const price = parseFloat(form.price);

    if (!title || !author || Number.isNaN(price)) {
      toast('Please fill in title, author, and price.');
      return;
    }

    const bookData = {
      title,
      author,
      isbn: form.isbn.trim() || 'N/A',
      category: form.category,
      price,
      edition: form.edition.trim() || 'N/A',
      desc: form.desc.trim() || 'No description provided.',
      cond: form.cond,
    };

    console.log('ListModal publish data:', {
      form: bookData,
      cover,
      editingBookId: editingBook?.id ?? null,
    });

    if (editingBook) {
      const updatedData = cover && cover !== editingBook.cover ? { ...bookData, cover } : bookData;
      const ok = await updateBook(editingBook.id, updatedData);
      if (ok === false) {
        toast('Failed to update listing — check the console for details.');
        return;
      }
      toast('Listing updated!');
    } else {
      if (!cover) {
        toast('Please add a cover photo.');
        return;
      }

      const ok = await addBook({ ...bookData, cover });
      if (ok === false) {
        toast('Failed to publish — check the console for details.');
        return;
      }
      toast('Listing published!');
    }

    closeListModal();
  }

  return (
    <div
      className={`modal-overlay${listModalOpen ? ' open' : ''}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeListModal();
        }
      }}
    >
      <div className="modal">
        <div className="modal-hdr">
          <h3>{editingBook ? t('edit_listing') : t('list_book_for_sale')}</h3>
          <button className="modal-close" onClick={closeListModal}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="field">
          <label>{t('cover_photo')}</label>
          <div className="cover-upload">
            <div
              className={`cover-preview${cover ? ' has-image' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {cover ? (
                <img src={cover} alt="Book cover" />
              ) : (
                <>
                  <i className="fas fa-image"></i>
                  <span>{t('click_add_photo')}</span>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              hidden
            />
            <button
              type="button"
              className="btn btn-outline cover-upload-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <i className="fas fa-upload"></i> {t('choose_photo')}
            </button>
          </div>
        </div>

        <div className="field">
          <label>{t('book_title')}</label>
          <input
            type="text"
            value={form.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="e.g. Introduction to Algorithms"
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label>{t('author')}</label>
            <input
              type="text"
              value={form.author}
              onChange={(event) => updateField('author', event.target.value)}
              placeholder="Author name"
            />
          </div>
          <div className="field">
            <label>{t('isbn_optional')}</label>
            <input
              type="text"
              value={form.isbn}
              onChange={(event) => updateField('isbn', event.target.value)}
              placeholder="978-…"
            />
          </div>
        </div>

        <div className="field">
          <label>{t('category')}</label>
          <select
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>{t('condition_field')}</label>
          <div className="cond-select">
            {CONDITION_OPTIONS.map((option) => (
              <span
                key={option.key}
                className={`cond-opt${form.cond === option.key ? ' selected' : ''}`}
                onClick={() => updateField('cond', option.key)}
              >
                {t(option.labelKey)}
              </span>
            ))}
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>{t('price')}</label>
            <input
              type="number"
              value={form.price}
              onChange={(event) => updateField('price', event.target.value)}
              placeholder="0.00"
              min="0"
              step="0.5"
            />
          </div>
          <div className="field">
            <label>{t('edition_optional')}</label>
            <input
              type="text"
              value={form.edition}
              onChange={(event) => updateField('edition', event.target.value)}
              placeholder="e.g. 4th"
            />
          </div>
        </div>

        <div className="field">
          <label>{t('description')}</label>
          <textarea
            value={form.desc}
            onChange={(event) => updateField('desc', event.target.value)}
            placeholder="Describe the condition, any notes, highlights…"
          />
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button
            className="btn btn-outline"
            onClick={closeListModal}
            style={{ flex: 1 }}
          >
            {t('cancel')}
          </button>
          <button
            className="btn btn-primary"
            onClick={publish}
            style={{ flex: 2 }}
          >
            {editingBook ? t('save_changes') : t('publish')}
          </button>
        </div>
      </div>
    </div>
  );
}
