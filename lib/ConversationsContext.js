'use client';
/* ==========================================================
   ConversationsContext — lifts conversation/message state out of
   the Messages page so other parts of the app (like the "Make an
   offer" modal on the book detail page) can drop a message into a
   thread. Sending an offer either appends to the existing chat
   with that seller or starts a new one.
   ========================================================== */
import { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_CONVERSATIONS } from './conversations';

const ConversationsContext = createContext(null);

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function ConversationsProvider({ children }) {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);

  const openConversation = useCallback((id) => {
    setConversations(prev => prev.map(c => (c.id === id ? { ...c, unread: 0 } : c)));
  }, []);

  const sendMessage = useCallback((id, text) => {
    const time = timeNow();
    setConversations(prev => prev.map(c => (c.id === id
      ? { ...c, preview: text, messages: [...c.messages, { from: 'me', text, time }] }
      : c
    )));
  }, []);

  // Opens (or creates, with an empty greeting-free thread) a conversation
  // with a book's seller — used by the "Message" button on the book
  // detail page. Returns the conversation id so the caller can navigate
  // straight to it.
  const startConversation = useCallback((book) => {
    const id = (book.seller?.initials || book.seller?.name || 'seller').toLowerCase();

    setConversations(prev => {
      const exists = prev.some(c => c.id === id);
      if (exists) return prev;
      const newConv = {
        id,
        initials: book.seller?.initials || '??',
        name: book.seller?.name || 'Seller',
        book: book.title,
        preview: 'No messages yet',
        avStyle: {},
        unread: 0,
        messages: [],
      };
      return [newConv, ...prev];
    });

    return id;
  }, []);

  // Routes a "Make an offer" submission from the book detail page into
  // (or starts) a conversation with that book's seller.
  const sendOffer = useCallback((book, amount, message) => {
    const id = (book.seller?.initials || book.seller?.name || 'seller').toLowerCase();
    const time = timeNow();
    const offerAmount = Number(amount);
    const offerText = `💬 Offered $${offerAmount.toFixed(2)} for "${book.title}"${message ? ` — "${message}"` : ''}`;

    setConversations(prev => {
      const exists = prev.some(c => c.id === id);
      if (exists) {
        return prev.map(c => (c.id === id
          ? { ...c, preview: offerText, book: book.title, messages: [...c.messages, { from: 'me', text: offerText, time }] }
          : c
        ));
      }
      const newConv = {
        id,
        initials: book.seller?.initials || '??',
        name: book.seller?.name || 'Seller',
        book: book.title,
        preview: offerText,
        avStyle: {},
        unread: 0,
        messages: [{ from: 'me', text: offerText, time }]
      };
      return [newConv, ...prev];
    });

    return id;
  }, []);

  return (
    <ConversationsContext.Provider value={{ conversations, openConversation, sendMessage, sendOffer, startConversation }}>
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversations() {
  const ctx = useContext(ConversationsContext);
  if (!ctx) throw new Error('useConversations must be used within ConversationsProvider');
  return ctx;
}
