import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// /admin/* is also re-guarded client-side in app/admin/layout.js (role
// check), but Clerk's middleware is what actually protects every shop
// and admin route at the request level — an unauthenticated visitor
// gets bounced to /sign-in before any page code runs.
const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
