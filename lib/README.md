# `lib/` — quick reference

13 files. Every file here does exactly one of two things: **holds some
data + the functions to change it** (a Context), or **holds plain
data** (no logic, just arrays/objects).

| File | What it's for | Import it when you need... |
|---|---|---|
| `data.js` | Seed data — the 200 starter books, category list, condition labels | `INITIAL_BOOKS`, `CATEGORIES`, `CONDITION_LABELS` |
| `conversations.js` | Seed data — starter message threads | (used internally by `ConversationsContext`) |
| `BooksContext.js` | The list of books for sale | `useBooks()` → `books`, `addBook`, `updateBook`, `deleteBook`, `toggleWish`, `getBook` |
| `CartContext.js` | What's in your cart | `useCart()` → `items`, `addToCart`, `removeFromCart` |
| `FeedbackContext.js` | Reviews + Reports + Disputes — three small, near-identical Contexts kept in one file since they're the same shape | `useReviews()`, `useReports()`, `useDisputes()` |
| `ConversationsContext.js` | Messages between buyers/sellers | `useConversations()` → `conversations`, `sendMessage`, `sendOffer` |
| `NotificationsContext.js` | The bell icon's contents | `useNotifications()` → `notifications`, `push`, `markAllRead` |
| `AdminContext.js` | Categories, announcements, the audit log | `useAdmin()` |
| `AuthContext.js` | Who's logged in (wraps Clerk) | `useAuth()` → `session`, `logout`, `users`, `banUser` |
| `adminGuard.server.js` | Server-only — checks "is this caller actually an admin?" before an API route runs | used inside `app/api/admin/*` only, never in a page/component |
| `UIContext.js` | Which modal is open, search text, active filters | `useUI()` |
| `LanguageContext.js` | English/Khmer switching — for both the app's own text AND Clerk's widget text | `useLanguage()` → `t`, `lang`, `toggleLang` |
| `clerkLocalization.js` | Just data — the Khmer translations for Clerk's own UI | (used internally by `LanguageContext.js`) |

## The one pattern almost all of these follow

```js
'use client';
import { createContext, useContext, useState, useCallback } from 'react';

const SomeContext = createContext(null);

export function SomeProvider({ children }) {
  const [items, setItems] = useState([]);          // the data
  const addItem = useCallback((thing) => {          // a function to change it
    setItems(prev => [...prev, thing]);
  }, []);
  return (
    <SomeContext.Provider value={{ items, addItem }}>
      {children}
    </SomeContext.Provider>
  );
}

export function useSome() {                          // the hook everything else uses
  const ctx = useContext(SomeContext);
  if (!ctx) throw new Error('useSome must be used within SomeProvider');
  return ctx;
}
```

Once this shape is familiar, you already understand most of this
folder — it's the same ~20 lines, renamed, repeated.

## If you're not sure which file owns a piece of data
Ask: **"what is this a list of?"** Books → `BooksContext`. Messages →
`ConversationsContext`. Star ratings → `FeedbackContext` (the Reviews
half). If it's not a list of anything — like "which modal is open
right now" — it's probably `UIContext`.
