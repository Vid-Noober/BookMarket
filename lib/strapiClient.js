/* ==========================================================
   strapiClient.js — tiny fetch wrapper used by BooksContext to
   talk to Strapi.

   Strapi runs as its OWN server, separate from this Next.js app.
   Default local port is 1337; set NEXT_PUBLIC_STRAPI_URL in
   .env.local if yours runs somewhere else.
   ========================================================== */

export const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

async function handle(res) {
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Strapi request failed (${res.status}): ${body.slice(0, 200)}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null; // DELETE (and some others) return an empty body
}

export function strapiGet(path) {
  return fetch(`${STRAPI_URL}/api${path}`, { cache: 'no-store' }).then(handle);
}
export function strapiPost(path, data) {
  return fetch(`${STRAPI_URL}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  }).then(handle);
}
export function strapiPut(path, data) {
  return fetch(`${STRAPI_URL}/api${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  }).then(handle);
}
export function strapiDelete(path) {
  return fetch(`${STRAPI_URL}/api${path}`, { method: 'DELETE' }).then(handle);
}
