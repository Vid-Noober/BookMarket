'use client';
/* Admin "User Management" — ban/unban and promote/demote accounts. */
import { useAuth } from '../../../lib/AuthContext';
import { useAdmin } from '../../../lib/AdminContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

export default function AdminUsersPage() {
  const { users, usersLoading, banUser, unbanUser, setUserRole, session } = useAuth();
  const { logAction } = useAdmin();
  const { toast } = useUI();
  const { t } = useLanguage();

  function handleBan(u) {
    banUser(u.id);
    logAction(session.name, `Suspended user ${u.email}`);
    toast(`🚫 ${u.name} suspended`);
  }
  function handleUnban(u) {
    unbanUser(u.id);
    logAction(session.name, `Reinstated user ${u.email}`);
    toast(`✅ ${u.name} reinstated`);
  }
  function handleRole(u, role) {
    setUserRole(u.id, role);
    logAction(session.name, `Set ${u.email} role to ${role}`);
    toast(`${u.name} is now ${role === 'admin' ? 'an admin' : 'a regular user'}`);
  }

  if (usersLoading && users.length === 0) {
    return <p style={{ color: 'var(--muted)', padding: 20 }}>Loading users…</p>;
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 4 }}>{t('user_management')}</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{users.length} {t('registered_accounts')}</p>

      <div style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table className="listings-table">
          <thead>
            <tr><th>{t('name_word')}</th><th className="hide-mobile">{t('email_word')}</th><th>{t('role_word')}</th><th>{t('status_word')}</th><th>{t('actions_word')}</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td className="hide-mobile">{u.email}</td>
                <td>
                  <span className="badge" style={{ background: u.role === 'admin' ? 'var(--purple-light)' : 'var(--cream)', color: u.role === 'admin' ? 'var(--purple)' : 'var(--muted)' }}>{u.role === 'admin' ? t('admin_role') : t('user_role')}</span>
                </td>
                <td>{u.banned ? <span className="badge badge-status-open">{t('status_suspended')}</span> : <span className="badge badge-live">{t('status_active')}</span>}</td>
                <td>
                  <div className="tbl-actions">
                    {u.banned ? (
                      <button className="tbl-btn" title={t('reinstate')} onClick={() => handleUnban(u)}><i className="fas fa-rotate-left"></i></button>
                    ) : (
                      <button className="tbl-btn" title={t('suspend')} onClick={() => handleBan(u)}><i className="fas fa-ban"></i></button>
                    )}
                    {u.role === 'admin' ? (
                      <button className="tbl-btn" title={t('remove_admin')} onClick={() => handleRole(u, 'user')}><i className="fas fa-user-minus"></i></button>
                    ) : (
                      <button className="tbl-btn" title={t('make_admin')} onClick={() => handleRole(u, 'admin')}><i className="fas fa-user-shield"></i></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
