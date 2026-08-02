Put your own image files in this folder:

img/
├── logo.png            <- your logo (square works best, e.g. 64x64px or larger)
└── books/
    ├── book-1.jpg       <- cover photo for book card #1
    ├── book-2.jpg       <- cover photo for book card #2
    ├── book-3.jpg       <- cover photo for book card #3
    └── ...              <- add more as you add more book cards

Any image format works (.jpg, .png, .webp). The CSS (browse.css)
already handles resizing/cropping via object-fit: cover, so your
images don't need to be a perfect size — just reasonably sized
(under ~500KB each is a good target for fast page loads).

Filenames must match exactly what's referenced in bookmarket.html's
<img src="..."> tags, or use whatever names you like and update the
src="" paths in bookmarket.html to match.
