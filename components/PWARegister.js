'use client';
/* Registers public/sw.js on mount so the app becomes installable
   and gets basic offline resilience. Renders nothing — this is
   pure side-effect, mounted once in the root layout.

   TEMPORARILY DISABLED: a cached service worker kept serving stale
   JavaScript during active development (deleted files kept "coming
   back," errors kept reappearing after fixes) — very confusing to
   debug since nothing about the actual code was wrong. Re-enable
   once the app is feature-complete and you're not changing files
   constantly. To re-enable: uncomment the useEffect body below. */
import { useEffect } from 'react';

export default function PWARegister() {
  useEffect(() => {
    // if ('serviceWorker' in navigator) {
    //   navigator.serviceWorker.register('/sw.js').catch(() => {});
    // }
  }, []);

  return null;
}
