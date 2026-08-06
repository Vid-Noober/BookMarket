"use client";
/* Admin "Announcement System" — post a banner every signed-in user
   sees at the top of the app (AnnouncementBanner.js reads this). */
import { useState } from "react";
import { useAdmin } from "../../../lib/AdminContext";
import { useAuth } from "../../../lib/AuthContext";
import { useUI } from "../../../lib/UIContext";
import { useLanguage } from "../../../lib/LanguageContext";

export default function AdminAnnouncementsPage() {
  const {
    announcements,
    addAnnouncement,
    toggleAnnouncement,
    removeAnnouncement,
    logAction,
  } = useAdmin();
  const { session } = useAuth();
  const { toast } = useUI();
  const { t } = useLanguage();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  async function post() {
    if (!title.trim() || !message.trim()) {
      toast(t("add_title_message_first"));
      return;
    }

    try {
      await addAnnouncement(title.trim(), message.trim());
      logAction(session.name, `Posted announcement "${title.trim()}"`);
      setTitle("");
      setMessage("");
      toast("📣 Announcement posted");
    } catch (err) {
      toast(`Unable to post announcement: ${err.message || err}`);
    }
  }

  async function toggle(a) {
    try {
      await toggleAnnouncement(a.id);
      logAction(
        session.name,
        `${a.active ? "Deactivated" : "Activated"} announcement "${a.title}"`,
      );
      toast(`Announcement ${a.active ? "deactivated" : "activated"}`);
    } catch (err) {
      toast(`Unable to update announcement: ${err.message || err}`);
    }
  }

  async function remove(a) {
    try {
      await removeAnnouncement(a.id);
      logAction(session.name, `Deleted announcement "${a.title}"`);
      toast("🗑️ Announcement deleted");
    } catch (err) {
      toast(`Unable to delete announcement: ${err.message || err}`);
    }
  }

  return (
    <div>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 24,
          marginBottom: 4,
        }}
      >
        {t("announcement_system")}
      </h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>
        {t("active_announcements_sub")}
      </p>

      <div className="admin-card" style={{ maxWidth: 520, marginBottom: 24 }}>
        <div className="field">
          <label>{t("title_word")}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Scheduled maintenance"
          />
        </div>
        <div className="field">
          <label>{t("message_word")}</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What should everyone know?"
          ></textarea>
        </div>
        <button className="btn btn-primary" onClick={post}>
          <i className="fas fa-bullhorn"></i> {t("post_announcement")}
        </button>
      </div>

      {announcements.length === 0 ? (
        <div
          style={{ textAlign: "center", padding: 20, color: "var(--muted)" }}
        >
          {t("no_announcements_yet")}
        </div>
      ) : (
        <div className="admin-card-list">
          {announcements.map((a) => (
            <div className="admin-card" key={a.id}>
              <div className="admin-card-hdr">
                <div>
                  <div className="admin-card-title">{a.title}</div>
                  <div className="admin-card-sub">{a.time}</div>
                </div>
                {a.active ? (
                  <span className="badge badge-live">{t("status_active")}</span>
                ) : (
                  <span className="badge badge-draft">
                    {t("inactive_word")}
                  </span>
                )}
              </div>
              <p className="admin-card-body">{a.message}</p>
              <div className="admin-card-actions">
                <button className="btn btn-outline" onClick={() => toggle(a)}>
                  {a.active ? t("deactivate") : t("activate")}
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => remove(a)}
                  style={{ color: "#c0392b" }}
                >
                  {t("delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
