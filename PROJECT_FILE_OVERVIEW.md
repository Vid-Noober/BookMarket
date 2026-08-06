# BookMarket Project File Overview

This document explains the purpose and logic of the main files in the BookMarket project. It is written for beginners who want to understand how the app is structured and how the main pieces work together.

## Root files

### `package.json`

- Defines dependencies, scripts, and project settings.
- Important scripts:
  - `npm run dev`: starts the Next.js development server.
  - `npm run build`: builds the app for production.
  - `npm run start`: starts the production server.
  - `npm run lint`: checks code for quality issues.

### `next.config.mjs`

- Contains Next.js configuration.
- In this project, it is mostly default and only configures image behavior.

### `middleware.js`

- Protects routes using Clerk middleware.
- Redirects users to `/sign-in` when they visit protected pages or API routes without authentication.
- Keeps public sign-in and sign-up pages accessible.

## Main app structure

### `app/layout.js`

- Root layout for the Next.js App Router.
- Loads global CSS and font assets.
- Wraps the application with `AppProviders` so shared logic is available everywhere.
- Adds `Toast` and `PWARegister` components at the app root.

### `app/(shell)/layout.js`

- Protected app shell layout for signed-in users.
- Uses `useAuth()` to check the user session.
- Redirects non-authenticated users to `/sign-in`.
- Redirects admin users to `/admin` so admins do not see the buyer shop UI.
- Renders the main app chrome: `Topbar`, `AnnouncementBanner`, `Drawer`, `Sidebar`, `BottomNav`, and `ListModal`.
- Wraps page content in a `.page.active` container for animation.

### `app/sign-in/[[...rest]]/page.js`

- Sign-in page for the app.
- Uses Clerk's `<SignIn />` widget for authentication.
- Shows a language toggle button using `useLanguage()`.
- Applies proper font styling and Clerk localization for Khmer.

### `app/sign-up/[[...rest]]/page.js`

- Sign-up page for the app.
- Uses Clerk's `<SignUp />` widget.
- Also supports Khmer localization and the same language toggle behavior as sign-in.

## Libraries and providers

### `lib/AppProviders.js`

- Central place for app-level React providers.
- Wraps the entire app with:
  - `LanguageProvider`
  - `AuthProvider`
  - `AdminProvider`
  - `BooksProvider`
  - `CartProvider`
  - `ConversationsProvider`
  - `NotificationsProvider`
  - `UIProvider`
- Keeps `app/layout.js` cleaner and easier to read.

### `lib/LanguageContext.js`

- Manages language state (`en` or `km`).
- Loads the saved language from `localStorage`.
- Provides `t`, `lang`, and `toggleLang()` via `useLanguage()`.
- Wraps the app with `NextIntlClientProvider` and Clerk localization.
- Ensures the correct locale is used across the UI and Clerk sign-in pages.

### `lib/AuthContext.js`

- Adapts Clerk user data into a simple `session` object.
- Provides `useAuth()` to access:
  - `session` data (email, name, initials, role, image, connected accounts)
  - `ready` status
  - `logout()` function
  - admin helpers: `users`, `usersLoading`, `banUser()`, `unbanUser()`, `setUserRole()`, `refetchUsers()`
- Fetches admin user list when an admin is signed in.

### `lib/BooksContext.js`

- Manages the book list using the Strapi backend.
- Fetches books from Strapi and converts them into app-friendly data.
- Provides book operations:
  - `getBook(bookId)`
  - `toggleWish(bookId)`
  - `addBook(fields)`
  - `updateBook(bookId, fields)`
  - `deleteBook(bookId)`
  - `refetch()`
- Tracks loading and error states.
- Uses the current Clerk session email as the user ID for wishlist and ownership.

### `lib/strapiClient.js`

- Tiny wrapper for talking to Strapi.
- Uses `NEXT_PUBLIC_STRAPI_URL` from env or defaults to `http://localhost:1337`.
- Exposes basic methods: `strapiGet()`, `strapiPost()`, `strapiPut()`, and `strapiDelete()`.
- Throws an error if a Strapi request fails.

### `lib/adminGuard.server.js`

- Server-side helper for admin API routes.
- Uses Clerk server auth to verify the signed-in user.
- Confirms the user has `publicMetadata.role === 'admin'`.
- Returns the Clerk client plus the user ID when the request is allowed.

### `lib/AdminContext.js`

- Likely provides support for admin-specific state and actions.
- Works together with the admin pages and the protected admin API endpoints.

### `lib/CartContext.js`

- Manages shopping cart state for the user.
- Likely tracks items, totals, and cart actions like add/remove.

### `lib/ConversationsContext.js`

- Manages chat or message conversation state.
- Used for the messaging page.

### `lib/NotificationsContext.js`

- Manages notification state and actions.
- Used by the UI to show alerts and messages.

### `lib/UIContext.js`

- Manages UI state such as modals, drawers, and toast visibility.
- Provides a centralized place for common UI interactions.

### `lib/clerkLocalization.js`

- Holds Khmer translation strings for Clerk's hosted auth widget.
- Used only when `lang === 'km'`.

### `lib/data.js`

- Contains app seed data and helper constants.
- Used as fallback or initial data for categories, genres, and other static values.

### `lib/conversations.js`

- Contains sample chat data used by the messages page.

## API routes

### `app/api/admin/users/route.js`

- Server route that returns a list of Clerk users for the admin UI.
- Uses `requireAdmin()` to ensure the caller is an admin.
- Converts Clerk user data into a simple list with id, name, email, role, and banned status.

### `app/api/admin/users/[id]/ban/route.js`

- Server route that bans a Clerk user.
- Only accessible to admins via `requireAdmin()`.

### `app/api/admin/users/[id]/unban/route.js`

- Server route that unbans a Clerk user.
- Only accessible to admins.

### `app/api/admin/users/[id]/role/route.js`

- Server route that changes a user's role.
- Only accessible to admins.

## Components

### `components/Topbar.js`

- App top navigation bar.
- Shows search, user profile, language switch, and notifications.

### `components/Sidebar.js`

- The left navigation menu for the app shell.
- Shows app sections like home, wishlist, messages, and categories.

### `components/Drawer.js`

- Slide-out panel for additional UI or filters.

### `components/BottomNav.js`

- Mobile bottom navigation bar for the shell.

### `components/ListModal.js`

- Modal dialog for listing a new book.

### `components/BookGrid.js`

- Grid component for displaying book cards.

### `components/BookCard.js`

- Individual card component for a book item.

### `components/Toast.js`

- Displays toast notifications.

### `components/PWARegister.js`

- Helps register the Progressive Web App service worker.

## Styles

### `app/styles/globals.css`

- Global CSS resets and base styles.
- Imported at the root layout.

### `app/styles/base.css`

- Defines core variables like colors, border radius, and fonts.
- Contains the main UI layout and typography rules.

### Other CSS files

- `auth.css`, `browse.css`, `detail.css`, `header.css`, `messages.css`, `modal.css`, `profile.css`, `responsive.css`
- Each file contains styles for a specific page or feature.

## Notes for beginners

- `useAuth()`, `useBooks()`, `useLanguage()`, and other hooks are the main entry points for component logic.
- `AppProviders` wraps the app with shared state providers.
- `app/layout.js` and `app/(shell)/layout.js` are the two main layout files.
- The `lib/` folder contains reusable logic and shared state.
- API routes under `app/api/` are server-only and secure sensitive operations.

---

If you want, I can also create a shorter `README` section or convert this into a `docs/README.md` that includes examples of how the main hooks are used.
