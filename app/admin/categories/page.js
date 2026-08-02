'use client';
/* Admin "Category Management" — add/rename/remove the categories
   sellers can choose from in the List-a-book modal. */
import { useState } from 'react';
import { useAdmin } from '../../../lib/AdminContext';
import { useAuth } from '../../../lib/AuthContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

export default function AdminCategoriesPage() {
  const { categories, addCategory, renameCategory, removeCategory, logAction } = useAdmin();
  const { session } = useAuth();
  const { toast } = useUI();
  const { t } = useLanguage();
  const [newCat, setNewCat] = useState('');
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState('');

  function handleAdd() {
    const name = newCat.trim();
    if (!name) return;
    if (categories.includes(name)) { toast(t('category_exists')); return; }
    addCategory(name);
    logAction(session.name, `Added category "${name}"`);
    setNewCat('');
    toast(`✅ "${name}" added`);
  }

  function startEdit(c) {
    setEditing(c);
    setEditValue(c);
  }

  function saveEdit(oldName) {
    const name = editValue.trim();
    if (!name) return;
    renameCategory(oldName, name);
    logAction(session.name, `Renamed category "${oldName}" → "${name}"`);
    setEditing(null);
    toast('✅ Category renamed');
  }

  function remove(name) {
    removeCategory(name);
    logAction(session.name, `Removed category "${name}"`);
    toast(`🗑️ "${name}" removed`);
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 4 }}>{t('category_management')}</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{categories.length} {t('categories_available')}</p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, maxWidth: 480 }}>
        <input type="text" value={newCat} onChange={e => setNewCat(e.target.value)} placeholder={t('new_category_name')} style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--cream)' }} onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }} />
        <button className="btn btn-primary" onClick={handleAdd}><i className="fas fa-plus"></i> {t('add_word')}</button>
      </div>

      <div className="admin-card-list">
        {categories.map(c => (
          <div className="admin-card" key={c} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            {editing === c ? (
              <input type="text" value={editValue} onChange={e => setEditValue(e.target.value)} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--cream)' }} autoFocus />
            ) : (
              <span>{c}</span>
            )}
            <div className="tbl-actions">
              {editing === c ? (
                <>
                  <button className="tbl-btn" title={t('save_word')} onClick={() => saveEdit(c)}><i className="fas fa-check"></i></button>
                  <button className="tbl-btn" title={t('cancel')} onClick={() => setEditing(null)}><i className="fas fa-times"></i></button>
                </>
              ) : (
                <>
                  <button className="tbl-btn" title={t('rename_word')} onClick={() => startEdit(c)}><i className="fas fa-edit"></i></button>
                  <button className="tbl-btn" title={t('remove')} onClick={() => remove(c)}><i className="fas fa-trash"></i></button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
