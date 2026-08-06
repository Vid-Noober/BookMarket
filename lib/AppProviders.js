"use client";
import { LanguageProvider } from "./LanguageContext";
import { AuthProvider } from "./AuthContext";
import { AdminProvider } from "./AdminContext";
import { BooksProvider } from "./BooksContext";
import { CartProvider } from "./CartContext";
import { ConversationsProvider } from "./ConversationsContext";
import { NotificationsProvider } from "./NotificationsContext";
import { UIProvider } from "./UIContext";

export default function AppProviders({ children }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AdminProvider>
          <BooksProvider>
            <CartProvider>
              <ConversationsProvider>
                <NotificationsProvider>
                  <UIProvider>{children}</UIProvider>
                </NotificationsProvider>
              </ConversationsProvider>
            </CartProvider>
          </BooksProvider>
        </AdminProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
