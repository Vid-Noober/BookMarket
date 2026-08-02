'use client';
/* Shows any active announcement posted from the admin panel's
   Announcement System to every signed-in user, right under the
   topbar. */
import { useAdmin } from '../lib/AdminContext';

export default function AnnouncementBanner() {
  const { announcements } = useAdmin();
  const active = announcements.filter(a => a.active);
  if (active.length === 0) return null;

  return (
    <div className="announcement-stack">
      {active.map(a => (
        <div className="announcement-bar" key={a.id}>
          <i className="fas fa-bullhorn"></i>
          <span><strong>{a.title}</strong> — {a.message}</span>
        </div>
      ))}
    </div>
  );
}
