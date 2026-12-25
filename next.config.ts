import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The free guides are for people who sign up. Their page is already kept out
  // of search (app/guides/[slug]/read); this does the same for the PDFs and
  // pictures, so the sign-up page is the only way in from Google.
  async headers() {
    return [
      { source: "/guides/:file(.*\\.pdf)", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/guides/email/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
