import "./styles/globals.css";
import AppProviders from "../lib/AppProviders";
import Toast from "../components/Toast";
import PWARegister from "../components/PWARegister";

export const metadata = {
  title: "BookMarket — Buy & Sell Second-Hand Books",
  description: "A peer-to-peer used book marketplace for Cambodia.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BookMarket",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  themeColor: "#c8501a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500&family=Noto+Sans+Khmer:wght@300;400;500;700&family=Battambang&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
        />
      </head>
      <body>
        <AppProviders>
          {children}
          <Toast />
          <PWARegister />
        </AppProviders>
      </body>
    </html>
  );
}
