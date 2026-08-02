'use client';
/* ==========================================================
   NotificationsContext — real notification feed (replaces the
   hardcoded list that used to live directly in Topbar.js). Other
   contexts/pages call push(text) whenever something notification-
   worthy happens: an offer sent, a purchase, a review, a report.
   ========================================================== */
import { createContext, useContext, useState, useCallback } from 'react';

const NotificationsContext = createContext(null);

const INITIAL_NOTIFS = [
  { id: 'n1', text: '**Sophea** accepted your offer of $16 on *Intro to Algorithms*.', time: '2 min ago', read: false },
  { id: 'n2', text: 'New message from **Dara K.**', time: '1 hr ago', read: false },
  { id: 'n3', text: '**Bopha M.** left you a 5-star review 🎉', time: 'Yesterday', read: true },
  { id: 'n4', text: 'Your listing *Clean Code* was viewed 7 times today.', time: 'Yesterday', read: true },
];

let nextNotifNum = INITIAL_NOTIFS.length + 1;

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFS);

  const push = useCallback((text) => {
    setNotifications(prev => [{ id: 'n' + (nextNotifNum++), text, time: 'Just now', read: false }, ...prev]);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationsContext.Provider value={{ notifications, push, markAllRead, markRead, unreadCount }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}
