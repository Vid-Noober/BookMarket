# BookMarket (Next.js)

A peer-to-peer used-book marketplace for the Cambodian market, built with
Next.js 14 (App Router) + React. This is a Next.js conversion of the
original vanilla HTML/CSS/JS single-page app — same design, same features,
now as real routes with React state instead of manual DOM manipulation.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll land on `/login`.

Demo account (seeded automatically): **anika@bookmarket.demo / demo1234**,
or just register a new one.

## What changed from the vanilla version

- **Routing**: `showPage('x')` DOM-toggling → real Next.js routes
  (`/`, `/book/[id]`, `/dashboard`, `/messages`, `/wishlist`, `/profile`,
  `/login`) with client-side navigation via `next/navigation`.
- **State**: the global, directly-mutated `BOOKS` array → `BooksContext`
  (`lib/BooksContext.js`), real React state so every page re-renders
  automatically when a book is added/edited/deleted or wishlisted.
- **Auth**: still a fake, localStorage-backed "session" (no backend) —
  `lib/AuthContext.js` — but wired through React context and a
  route-group layout guard (`app/(shell)/layout.js`) instead of an
  inline `<script>` redirect.
- **Modal/toast/search/filters**: `lib/UIContext.js` holds state that
  needs to be reachable from anywhere in the shell (topbar, sidebar,
  drawer, bottom nav, dashboard).
- **CSS**: unchanged — the original files (now in `app/styles/`) are
  just loaded globally in `app/layout.js`, in their original cascade
  order.
- **Data**: `lib/data.js` (books) and `lib/conversations.js` (chat
  seed data) — same shape as before, now just the initial state.

## Project structure

```
app/
  layout.js               root layout: fonts, global CSS, providers
  login/page.js           sign in / register
  (shell)/                protected route group (topbar/sidebar/etc.)
    layout.js               auth guard + app chrome
    page.js                 Browse (/)
    book/[id]/page.js       Detail
    dashboard/page.js
    messages/page.js
    wishlist/page.js
    profile/page.js
  styles/                 the original CSS files, unchanged
components/               Topbar, Sidebar, Drawer, BottomNav, BookCard,
                           BookGrid, ListModal, Toast
lib/                      AuthContext, BooksContext, UIContext, data.js,
                           conversations.js
public/img/                book covers, logo
```

## Notes

- No backend — same as the original: "accounts" and books live in
  browser state/localStorage, not a database.
- Swapping in real Google/Facebook OAuth or a real API later means
  changing `lib/AuthContext.js` / `lib/BooksContext.js`; nothing in
  `app/` or `components/` needs to change.
