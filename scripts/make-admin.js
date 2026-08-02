/* ==========================================================
   make-admin.js — one-time bootstrap script.

   There's no in-app way to promote the very first admin (by
   design — a regular user should never be able to grant
   themselves admin). This script does the same thing the Clerk
   dashboard's "edit public metadata" screen does, just from your
   terminal, using the Clerk Backend SDK + your own secret key.

   Usage:
     node scripts/make-admin.js you@example.com

   Requires CLERK_SECRET_KEY to be set — it reads it from
   .env.local automatically.
   ========================================================== */
require('dotenv').config({ path: '.env.local' });
const { createClerkClient } = require('@clerk/backend');

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/make-admin.js you@example.com');
    process.exitCode = 1;
    return;
  }
  if (!process.env.CLERK_SECRET_KEY) {
    console.error('Missing CLERK_SECRET_KEY — make sure .env.local has your real Clerk secret key.');
    process.exitCode = 1;
    return;
  }

  const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

  const { data: users } = await clerkClient.users.getUserList({ emailAddress: [email] });
  if (users.length === 0) {
    console.error(`No Clerk user found with email "${email}". Sign up in the app first, then re-run this.`);
    process.exitCode = 1;
    return;
  }

  const user = users[0];
  await clerkClient.users.updateUserMetadata(user.id, { publicMetadata: { role: 'admin' } });

  console.log(`✅ ${email} is now an admin.`);
  console.log('Sign out and back in on the site for it to take effect.');
}

main().catch(err => {
  console.error('Failed:', err.message || err);
  process.exitCode = 1;
});
