'use client';
/* ==========================================================
   AdminContext — the pieces of the admin panel that don't
   already belong to another context:
     - categories   → the category options used by the listing flow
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

let nextLogNum = 1;

export function AdminProvider({ children }) {
  const [categories] = useState(CATEGORIES);
  const [auditLog, setAuditLog] = useState([]);

  const logAction = useCallback((actor, action) => {
   setAuditLog(prev => [{ id: 'log' + (nextLogNum++), actor, action, time: new Date().toLocaleString() }, ...prev]);
  }, []);

  return (
   <AdminContext.Provider value={{
     categories,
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
