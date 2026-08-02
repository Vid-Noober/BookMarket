/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Book covers can be plain http(s) URLs OR base64 data URLs (from the
    // "List a book" photo upload) — both are rendered with a plain <img>
    // in this project rather than next/image, so no remotePatterns needed.
  },
};

export default nextConfig;
