import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/constants";

/** Keep crawlers on the public site and away from the admin area. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/login"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
