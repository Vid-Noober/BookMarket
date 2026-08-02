'use client';
/* Converts #page-profile + js/profile.js */
import { useRouter } from 'next/navigation';
import { useFormatter } from 'next-intl';
import { useAuth } from '../../../lib/AuthContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

// Maps Clerk's OAuth provider ids to a FontAwesome brand icon + label.
const PROVIDER_META = {
  facebook: { icon: 'fa-facebook', label: 'Facebook', color: '#1877F2' },
  google: { icon: 'fa-google', label: 'Google', color: '#EA4335' },
  tiktok: { icon: 'fa-tiktok', label: 'TikTok', color: '#000000' },
};

export default function ProfilePage() {
  const router = useRouter();
  const { session, logout } = useAuth();
  const { toast } = useUI();
  const { t } = useLanguage();
  const format = useFormatter();
  const accounts = session?.connectedAccounts || [];
  const memberSince = session?.createdAt
    ? format.dateTime(new Date(session.createdAt), { year: 'numeric', month: 'long' })
    : null;

  return (
    <div>
      <div className="profile-card">
        <div className="profile-hdr">
          {session?.imageUrl ? (
            <img src={session.imageUrl} alt={session.name} className="profile-avatar-photo" />
          ) : (
            <div className="profile-avatar">{session?.initials || 'AK'}</div>
          )}
          <div>
            <div className="profile-name">{session?.name || 'Anika Kaur'}</div>
            {session?.email && <div className="profile-email">{session.email}</div>}
            {memberSince && <div className="profile-since">{t('member_since')} {memberSince}</div>}
            <div className="profile-badges">
              <span className="badge badge-live"><i className="fas fa-star" style={{ color: 'var(--gold)' }}></i> 4.9 {t('rating_word')}</span>
              <span className="badge badge-sold">12 {t('sales_word')}</span>
              <span className="badge" style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}>{t('trusted_seller')}</span>
            </div>
          </div>
          <button className="btn btn-outline profile-edit-btn" onClick={() => toast('✏️ Profile editing coming soon')}><i className="fas fa-edit"></i> {t('edit_word')}</button>
        </div>

        <div className="profile-connected">
          <div className="profile-connected-label">{t('connected_accounts')}</div>
          {accounts.length === 0 ? (
            <div className="profile-connected-empty">{t('no_connected_accounts')}</div>
          ) : (
            <div className="profile-connected-list">
              {accounts.map((a, i) => {
                const meta = PROVIDER_META[a.provider] || { icon: 'fa-link', label: a.provider, color: 'var(--muted)' };
                return (
                  <div className="profile-connected-item" key={i}>
                    {a.imageUrl ? (
                      <img src={a.imageUrl} alt={meta.label} className="profile-connected-avatar" />
                    ) : (
                      <i className={`fab ${meta.icon}`} style={{ color: meta.color, fontSize: 18, width: 22, textAlign: 'center' }}></i>
                    )}
                    <div>
                      <div className="profile-connected-provider">{meta.label}</div>
                      {a.identifier && <div className="profile-connected-id">{a.identifier}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="profile-links">
          <div className="sidebar-link profile-link-row" onClick={() => router.push('/dashboard')}><i className="fas fa-chart-bar"></i> {t('my_listings_dashboard')}</div>
          <div className="sidebar-link profile-link-row" onClick={() => router.push('/wishlist')}><i className="fas fa-heart"></i> {t('wishlist')}</div>
          <div className="sidebar-link profile-link-row" onClick={() => toast('🔒 Account security settings coming soon')}><i className="fas fa-shield-alt"></i> {t('account_security')}</div>
          <div className="sidebar-link profile-link-row" onClick={() => toast('🔔 Notification settings coming soon')}><i className="fas fa-bell"></i> {t('notification_settings')}</div>
          <div className="sidebar-link profile-link-row profile-link-danger" onClick={logout}><i className="fas fa-sign-out-alt"></i> {t('log_out')}</div>
        </div>
      </div>
    </div>
  );
}
