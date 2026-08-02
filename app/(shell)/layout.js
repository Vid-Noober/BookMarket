'use client';
/* The protected "app shell" — equivalent to the <div class="app"> wrapper
   in bookmarket.html. Every route inside this group gets the topbar,
   sidebar, drawer, bottom nav, and the List-a-book modal, and is guarded:
   if nobody's signed in (per Clerk), we bounce to /sign-in. */
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import Topbar from '../../components/Topbar';
import Sidebar from '../../components/Sidebar';
import Drawer from '../../components/Drawer';
import BottomNav from '../../components/BottomNav';
import ListModal from '../../components/ListModal';
import AnnouncementBanner from '../../components/AnnouncementBanner';

export default function ShellLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    if (!session) { router.replace('/sign-in'); return; }
    if (session.role === 'admin') { router.replace('/admin'); }
  }, [ready, session, router]);

  // Avoid flashing protected content before Clerk has resolved the
  // session, and keep admins out of the buyer/seller shop UI entirely.
  if (!ready || !session || session.role === 'admin') return null;

  return (
    <div className="app">
      <Topbar />
      <AnnouncementBanner />
      <Drawer />
      <div className="main">
        <Sidebar />
        <div className="content">
          {/* key=pathname retriggers the same fade-up animation the
              original .page.active class used when switching pages */}
          <div className="page active" key={pathname}>{children}</div>
        </div>
      </div>
      <BottomNav />
      <ListModal />
    </div>
  );
}
