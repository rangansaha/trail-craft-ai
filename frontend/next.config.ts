import type { NextConfig } from "next";

// NEXT_PUBLIC values are compiled into the browser bundle.
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
if (publicKey && !publicKey.startsWith("sb_publishable_")) {
  const parts = publicKey.split(".");
  if (parts.length !== 3 || JSON.parse(Buffer.from(parts[1], "base64url").toString()).role !== "anon") {
    throw new Error("Only a Supabase publishable or anon key may be public.");
  }
}

for (const value of [process.env.NEXT_PUBLIC_API_URL, process.env.NEXT_PUBLIC_SUPABASE_URL]) {
  if (!value) continue;
  const url = new URL(value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash ||
      !(url.protocol === "https:" || (local && url.protocol === "http:"))) {
    throw new Error("Public service URLs require HTTPS or loopback HTTP and no credentials.");
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};

export default nextConfig;
