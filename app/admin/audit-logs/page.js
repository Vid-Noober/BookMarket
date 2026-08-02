'use client';
/* Admin "Audit Logs" — read-only trail of every admin action, logged
   automatically via AdminContext.logAction() from the other admin
   pages (ban/unban, role change, remove listing, resolve report or
   dispute, category edits, announcements). */
import { useAdmin } from '../../../lib/AdminContext';
import { useLanguage } from '../../../lib/LanguageContext';

export default function AdminAuditLogsPage() {
  const { auditLog } = useAdmin();
  const { t } = useLanguage();

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 4 }}>{t('admin_audit_logs')}</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{t('audit_logs_sub')}</p>

      <div style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table className="listings-table">
          <thead>
            <tr><th>{t('time_word')}</th><th>{t('admin_word')}</th><th>{t('action_word')}</th></tr>
          </thead>
          <tbody>
            {auditLog.length === 0 ? (
              <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}>{t('no_admin_actions')}</td></tr>
            ) : auditLog.map(l => (
              <tr key={l.id}>
                <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)', fontSize: 13 }}>{l.time}</td>
                <td>{l.actor}</td>
                <td>{l.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
