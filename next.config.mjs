import { createHash } from "crypto";
import { readFileSync } from "fs";

// Version of the icon sheet (/icons.svg): changes when the icons do, so browsers fetch the new file.
const iconsVersion = createHash("sha1").update(readFileSync(new URL("./src/ui/ds/icons.ts", import.meta.url))).digest("hex").slice(0, 10);

const isProd = process.env.NODE_ENV === "production";

// Next.js emits inline bootstrap scripts, so 'unsafe-inline' stays until nonces are wired in (see docs/qa-security-review.md).
// 'unsafe-eval' is only for the dev server's hot reload and never ships.
export const cspHeader = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://saasfame.com https://productfame.com https://www.tinyshelf.co",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

export const securityHeaders = [
  { key: "Content-Security-Policy", value: cspHeader },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { GF_ICONS_VERSION: iconsVersion },
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "saasfame.com",
      },
      {
        protocol: "https",
        hostname: "productfame.com",
      },
      {
        protocol: "https",
        hostname: "www.tinyshelf.co",
      },
    ],
  },
  serverExternalPackages: ["fabric", "canvas", "tesseract.js", "jspdf", "cropperjs"],
  typescript: {
    ignoreBuildErrors: false,
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
