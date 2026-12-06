// The site's public address. Set NEXT_PUBLIC_SITE_URL in Vercel once the custom domain is live
// (e.g. https://anakupto.com); canonical links, the sitemap and share images all follow it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://anakupto.vercel.app").replace(/\/$/, "");
