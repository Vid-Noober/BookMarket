'use client';
/* ==========================================================
   AdminContext — the pieces of the admin panel that don't
   already belong to another context:
     - categories   → Category Management
     - announcements → Announcement System (shown as a banner
       to every signed-in user when active)
     - auditLog      → Audit Logs (every admin action gets
       logged here via logAction())
   User Management lives in AuthContext (roles/ban live with the
   user record). Listing Moderation reuses BooksContext. Report
   Queue reuses ReportsContext. Dispute Resolution reuses
   DisputesContext. This context ties the rest together.
   ========================================================== */
import { createContext, useContext, useState, useCallback } from 'react';
import { CATEGORIES } from './data';

const AdminContext = createContext(null);

let nextAnnouncementNum = 1;
let nextLogNum = 1;

export function AdminProvider({ children }) {
  const [categories, setCategories] = useState(CATEGORIES);
  const [announcements, setAnnouncements] = useState([]);
  const [auditLog, setAuditLog] = useState([]);

  const logAction = useCallback((actor, action) => {
    setAuditLog(prev => [{ id: 'log' + (nextLogNum++), actor, action, time: new Date().toLocaleString() }, ...prev]);
  }, []);

  // ── Category management ──
  const addCategory = useCallback((name) => {
    setCategories(prev => (prev.includes(name) ? prev : [...prev, name]));
  }, []);
  const renameCategory = useCallback((oldName, newName) => {
    setCategories(prev => prev.map(c => (c === oldName ? newName : c)));
  }, []);
  const removeCategory = useCallback((name) => {
    setCategories(prev => prev.filter(c => c !== name));
  }, []);

  // ── Announcement system ──
  const addAnnouncement = useCallback((title, message) => {
    setAnnouncements(prev => [{ id: 'ann' + (nextAnnouncementNum++), title, message, active: true, time: new Date().toLocaleString() }, ...prev]);
  }, []);
  const toggleAnnouncement = useCallback((id) => {
    setAnnouncements(prev => prev.map(a => (a.id === id ? { ...a, active: !a.active } : a)));
  }, []);
  const removeAnnouncement = useCallback((id) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  }, []);

  return (
    <AdminContext.Provider value={{
      categories, addCategory, renameCategory, removeCategory,
      announcements, addAnnouncement, toggleAnnouncement, removeAnnouncement,
      auditLog, logAction
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
