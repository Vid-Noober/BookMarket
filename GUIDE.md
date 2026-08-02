# BookMarket — plain-English guide

This app grew a lot of moving parts over time. This doc explains it the
way I'd explain it out loud, not as a dry file listing. Read it top to
bottom once, and you'll have a mental map of the whole thing.

---

## 1. The one-sentence version

**A page loads → checks who's logged in → wraps itself in ~12 layers of
"shared memory" (Contexts) → renders.** That's it. Everything else is
detail.

---

## 2. What happens when someone visits the site

Follow this in order — it's the actual execution path:

1. **`middleware.js`** runs first, on the server, before any page code.
   It asks Clerk "is this person logged in?" If not, it redirects to
   `/sign-in`. This is the bouncer at the door.

2. **`app/layout.js`** runs next. This file is just a stack of
   `<Provider>` wrappers, nested inside each other. Each Provider is a
   box of shared data that every page underneath it can reach into.
   Read it top to bottom — the order matters, outer wraps inner:

   ```
   LocaleProvider          — which language (en/km) is active
   ClerkLocaleProvider     — tells Clerk which language to show
   LanguageProvider        — powers the app's own translations
   AuthProvider            — who is logged in, what's their role
   AdminProvider           — admin-only data (categories, announcements)
   BooksProvider           — the list of books for sale
   CartProvider            — what's in your cart
   ReviewsProvider         — star ratings people left
   ReportsProvider         — "report this listing" submissions
   DisputesProvider        — "there's a problem with my order" submissions
   ConversationsProvider   — the messages between buyers/sellers
   NotificationsProvider   — the bell icon's contents
   UIProvider              — which modal is open, search text, filters
   ```

   **Why so many, instead of one big box?** Because if cart logic and
   review logic lived in the same file, changing one risks breaking the
   other by accident. Each Provider owns exactly one topic. That's the
   whole reason for the separation — not to look impressive, but so
   your future self (or a teammate) can open `CartContext.js` and know
   *everything* relevant to the cart is right there, nothing hidden
   elsewhere.

3. **`app/(shell)/layout.js`** — this is the topbar + sidebar + mobile
   nav wrapper. Every regular page (Browse, Dashboard, Messages...)
   renders inside this. It also double-checks you're logged in and
   bounces admins straight to `/admin`.

4. **The actual page** (e.g. `app/(shell)/page.js` for Browse) finally
   renders. It reads from whichever Providers it needs via hooks like
   `useBooks()`, `useCart()`, `useAuth()`.

That's the entire lifecycle. Once you can trace that path, nothing else
in the app is conceptually new — it's the same pattern repeated.

---

## 3. The one pattern that repeats everywhere

Look at `CartContext.js`, `ReviewsContext.js`, `ReportsContext.js`,
`DisputesContext.js` side by side — they're almost the same file with
different names:

```js
'use client';
import { createContext, useContext, useState, useCallback } from 'react';

const SomeContext = createContext(null);

export function SomeProvider({ children }) {
  const [items, setItems] = useState([]);          // 1. the data
  const addItem = useCallback((thing) => {          // 2. a function to change it
    setItems(prev => [...prev, thing]);
  }, []);
  return (
    <SomeContext.Provider value={{ items, addItem }}>
      {children}
    </SomeContext.Provider>
  );
}

export function useSome() {                          // 3. the hook other files use
  return useContext(SomeContext);
}
```

Once this "shape" clicks for one Context, you already understand 8 of
the 12 files in `lib/`. It's genuinely the same 20 lines, copy-pasted
and renamed.

**Modals follow a matching pattern too** — `ReviewModal.js`,
`DisputeModal.js`, `ReportModal.js` are all: read a "target" from
`UIContext`, show a form, call the matching Context's `add...()`
function on submit. Learn one, you've learned all three.

---

## 4. Folder-by-folder, in plain language

```
lib/            "What data exists, and how do I change it"
                 — one file per topic, all following the pattern above

components/      "Reusable pieces of UI"
                 — Topbar, Sidebar, BookCard, the modals
                 — none of these own data; they all borrow it from lib/

app/(shell)/     "Pages a normal signed-in user sees"
                 — Browse, book detail, messages, profile, etc.

app/admin/       "Pages only an admin sees" — separate layout,
                 separate guard, completely walled off from (shell)/

app/api/         "Code that runs on the SERVER, never in the browser"
                 — only exists because banning a user / changing their
                 role needs Clerk's secret key, which must never reach
                 the browser. This is the one genuinely "advanced" part.

app/sign-in/,    Clerk's login/signup screens, styled to match the app
app/sign-up/

messages/        The English/Khmer text, as plain JSON dictionaries

app/styles/      Plain CSS, one file per section of the app,
                 all imported together in globals.css
```

---

## 5. If you want to understand ONE feature end-to-end

Pick "buying a book" — it touches the most pieces, so understanding it
unlocks the rest:

1. `components/BookCard.js` — the card you click
2. `app/(shell)/book/[id]/page.js` — the detail page + the checkout modal
   *inside the same file* (search for `checkoutOpen`)
3. On "Confirm", it calls `addToCart(book)` from `lib/CartContext.js`
4. `components/Cart.js` — the dropdown that now shows that book
5. That's it. No database, no server call — it's just React state.

---

## 6. Want it actually smaller, not just explained?

If the goal is turning this in for a course rather than shipping a real
product, you could reasonably cut, and the app would still work:

- **Drop Khmer/next-intl** → delete `messages/`, `LocaleContext.js`,
  `IntlProviderClient.js`, replace every `t('key')` call with plain
  English strings. Biggest single complexity cut available.
- **Drop the PWA files** → delete `manifest.webmanifest`, `sw.js`,
  `offline.html`, `PWARegister.js`. Zero effect on core functionality.
- **Simplify the admin panel** → keep just Users + Listings, drop
  Categories/Announcements/Audit Logs if your assignment doesn't need
  full CRUD everywhere.

I wouldn't recommend cutting Clerk auth itself — everything else in the
app assumes `useAuth()` exists, so removing it means touching ~19
files instead of a few.

Tell me which of these (if any) you want gone, and I'll do the cut
cleanly — or if you'd rather keep everything and just want me to walk
through a specific file live, point me at it.
