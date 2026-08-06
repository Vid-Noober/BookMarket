"use client";
import { SignIn } from "@clerk/nextjs";
import { useLanguage } from "../../../lib/LanguageContext";
import { kmKH } from "../../../lib/clerkLocalization";

// Theme Clerk's hosted <SignIn/> widget to match the app's own
// look (colors, radius, fonts pulled from the CSS variables in
// base.css) instead of Clerk's default styling.
function buildAppearance(lang) {
  return {
    variables: {
      colorPrimary: "#c8501a",
      colorText: "#1a1208",
      colorTextSecondary: "#7a6f5e",
      colorBackground: "#ffffff",
      colorInputBackground: "#f3efe4",
      colorInputText: "#1a1208",
      borderRadius: "10px",
      fontFamily:
        lang === "km"
          ? '"Battambang", "Noto Sans Khmer", sans-serif'
          : '"DM Sans", "Noto Sans Khmer", sans-serif',
    },
    elements: {
      card: {
        boxShadow: "none",
        border: "1px solid #ddd6c4",
        borderRadius: "16px",
      },
    },
  };
}

export default function SignInPage() {
  const { lang, toggleLang } = useLanguage();

  return (
    <div className="auth-body">
      <div className="auth-wrap">
        <a href="/" className="auth-logo">
          <div className="logo-icon">
            <img src="/img/logo.png" alt="BookMarket logo" />
          </div>
          BookMarket
        </a>
        <button
          type="button"
          className="lang-toggle"
          style={{ margin: "0 auto 16px", display: "flex" }}
          onClick={toggleLang}
        >
          <i className="fas fa-language"></i> {lang === "en" ? "ខ្មែរ" : "EN"}
        </button>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <SignIn
            appearance={buildAppearance(lang)}
            localization={lang === "km" ? kmKH : undefined}
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/"
          />
        </div>
      </div>
    </div>
  );
}
