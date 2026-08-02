'use client';
/* ==========================================================
   AuthContext — now a thin adapter over Clerk. The rest of the
   app (Topbar, Drawer, admin pages, profile, reviews, etc.) still
   calls useAuth() and reads session.name / session.initials /
   session.role exactly like before; underneath, `session` is
   derived from Clerk's useUser(), role comes from
   user.publicMetadata.role (set via the Clerk dashboard or the
   admin API routes below), and logout calls Clerk's signOut().

   User Management (list/ban/unban/role-change) can't be done from
   the client — Clerk's admin operations require the secret key —
   so those go through /api/admin/users/* route handlers, which use
   the Clerk Backend SDK server-side. This context just fetches from
   and posts to those routes.
   ========================================================== */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';

const AuthContext = createContext(null);

function initialsOf(name) {
  return (name || '').trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || '??';
}

export function AuthProvider({ children }) {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const role = user?.publicMetadata?.role === 'admin' ? 'admin' : 'user';
  const session = user
    ? {
        email: user.primaryEmailAddress?.emailAddress || '',
        name: user.fullName || user.username || 'User',
        initials: initialsOf(user.fullName || user.username),
        imageUrl: user.imageUrl || null,
        role,
        // The actual account-creation date Clerk recorded when they
        // signed up — used for "Member since ..." on the profile page.
        createdAt: user.createdAt || null,
        // Facebook / Google / TikTok — whichever provider(s) they used to
        // sign in show up here, each with its own avatar + handle as
        // Clerk pulled it from that provider.
        connectedAccounts: (user.externalAccounts || []).map(a => ({
          provider: a.provider?.replace('oauth_', '') || 'unknown',
          identifier: a.emailAddress || a.username || '',
          imageUrl: a.imageUrl || null,
        })),
      }
    : null;

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) setUsers(await res.json());
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoaded && role === 'admin') fetchUsers();
  }, [isLoaded, role, fetchUsers]);

  const banUser = useCallback(async (id) => {
    await fetch(`/api/admin/users/${id}/ban`, { method: 'POST' });
    fetchUsers();
  }, [fetchUsers]);

  const unbanUser = useCallback(async (id) => {
    await fetch(`/api/admin/users/${id}/unban`, { method: 'POST' });
    fetchUsers();
  }, [fetchUsers]);

  const setUserRole = useCallback(async (id, newRole) => {
    await fetch(`/api/admin/users/${id}/role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    });
    fetchUsers();
  }, [fetchUsers]);

  const logout = useCallback(() => {
    signOut({ redirectUrl: '/sign-in' });
  }, [signOut]);

  return (
    <AuthContext.Provider value={{
      session, ready: isLoaded, logout,
      users, usersLoading, banUser, unbanUser, setUserRole, refetchUsers: fetchUsers,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
