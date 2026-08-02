/* ==========================================================
   data.js — small reference lists only. The 200 fake starter
   books that used to live here are gone: real book data now comes
   from Strapi's API (see lib/BooksContext.js), so a local fake
   array isn't needed anymore.

   What's left here is just UI reference data — not "content," just
   labels/options the app's forms and filters use.
   ========================================================== */

// Maps the short "cond" value stored on each book to what's shown on screen
export const CONDITION_LABELS = {
  new: 'Like New',
  good: 'Good',
  fair: 'Fair',
  worn: 'Worn'
};

// Powers the category dropdown in "List a book" and the admin
// Category Management page. If you add/rename a category in Strapi's
// Book content type's "cond" enum-equivalent field, update it here
// too so the dropdown offers the same options.
export const CATEGORIES = [
  'Academic — Science & Engineering',
  'Academic — Humanities & Social Sciences',
  'Academic — Language & Literature',
  'Academic — Business & Law',
  'Academic — Health & Medicine',
  'Children & Young Adult',
  'Fiction — General',
  'Non-Fiction — General',
  'Comics & Graphic Novels',
  'Reference & Encyclopedias',
  'Religion & Spirituality',
  'Other / Uncategorized'
];
