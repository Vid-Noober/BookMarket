'use client';
/* ==========================================================
   LanguageContext — everything related to switching between
   English and Khmer, in ONE file (used to be spread across four:
   LocaleContext, IntlProviderClient, ClerkLocaleProvider, and this
   one). They were only ever used together, so splitting them added
   indirection without adding clarity — merged back down to one file
   that does three things, in order:

   1. Tracks which locale is active (localStorage-backed) — this
      part used to be LocaleContext.js
   2. Feeds that locale to next-intl, so t('key') across the app
      returns the right language — this part used to be
      IntlProviderClient.js
   3. Feeds that SAME locale to Clerk, so <SignIn/>/<SignUp/> show
      the right language too — this part used to be
      ClerkLocaleProvider.js (Khmer strings for Clerk itself still
      live separately in clerkLocalization.js — that one's just data,
      no logic, so it's fine on its own)

   Everything below is exported as just two things — LanguageProvider
   (mount once in app/layout.js) and useLanguage() (call anywhere to
   get { t, lang, toggleLang }) — so nothing else in the app changed
   when this got consolidated.
   ========================================================== */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { ClerkProvider } from '@clerk/nextjs';
import en from '../messages/en.json';
import km from '../messages/km.json';
import { kmKH } from './clerkLocalization';

const MESSAGES = { en, km };
const LOCALE_KEY = 'bm_lang';

// ── 1. Locale state (was LocaleContext.js) ──
const LocaleContext = createContext(null);

function useLocaleState() {
  const [locale, setLocaleState] = useState('en');

  useEffect(() => {
    const saved = localStorage.getItem(LOCALE_KEY);
    if (saved === 'en' || saved === 'km') setLocaleState(saved);
  }, []);

  const setLocale = useCallback((l) => {
    setLocaleState(l);
    localStorage.setItem(LOCALE_KEY, l);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState(prev => {
      const next = prev === 'en' ? 'km' : 'en';
      localStorage.setItem(LOCALE_KEY, next);
      return next;
    });
  }, []);

  return { locale, setLocale, toggleLocale };
}

// ── 2 + 3. Feed the active locale to both next-intl and Clerk ──
function Bridge({ locale, children }) {
  return (
    <ClerkProvider key={locale} localization={locale === 'km' ? kmKH : undefined}>
      <NextIntlClientProvider
        locale={locale}
        messages={MESSAGES[locale]}
        timeZone="Asia/Phnom_Penh"
        onError={() => {}}
        getMessageFallback={({ key }) => key}
      >
        {children}
      </NextIntlClientProvider>
    </ClerkProvider>
  );
}

export function LanguageProvider({ children }) {
  const { locale, setLocale, toggleLocale } = useLocaleState();
  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      <Bridge locale={locale}>{children}</Bridge>
    </LocaleContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  const t = useTranslations();
  return { t, lang: ctx.locale, setLang: ctx.setLocale, toggleLang: ctx.toggleLocale };
}
