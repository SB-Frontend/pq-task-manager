import type { NextConfig } from "next";

/**
 * Security response headers.
 *
 * The application loads **nothing** from another origin: `next/font` self-hosts
 * the two Geist faces at build time, there is no CDN, no analytics, no embed,
 * and the browser never talks to Supabase (the database is reached only from
 * the server — see lib/storage/supabase.ts). Every fetch directive can
 * therefore be `'self'`, which is both correct today and a tripwire: adding a
 * browser-side Supabase client, which the foundation explicitly rules out,
 * would be blocked by `connect-src` rather than quietly working.
 *
 * `'unsafe-inline'` is present for scripts and styles because Next.js streams
 * the RSC payload through inline <script> tags and `next/font` injects an
 * inline <style>. Removing it needs nonces, and nonces need middleware, which
 * this application deliberately does not use (§7). The practical exposure is
 * small — no user-supplied HTML is ever rendered; React escapes every value —
 * but it is a real weakening of the policy and is recorded as such rather than
 * glossed over.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // The browser has no business reaching any other origin, Supabase included.
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  // Legacy companion to frame-ancestors, for browsers that predate CSP level 2.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send the origin cross-site, the full path same-site: task ids stay internal.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Nothing here uses a device API; say so explicitly.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  // Next.js otherwise writes AGENTS.md / CLAUDE.md into the repo on every run.
  agentRules: false,

  // Do not advertise the framework and its version.
  poweredByHeader: false,

  /**
   * The application renders no images at all, so the optimizer is pure attack
   * surface — `/_next/image` answered 200 on the deployment while nothing used
   * it. The advisories against it are fixed in this Next version; disabling it
   * means the next one cannot reach us either.
   */
  images: { unoptimized: true },

  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
