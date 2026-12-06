import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Draft s demo podacima se ne indeksira (vidi i robots meta u layoutu).
  if (site.demoData) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/sacuvano", "/en/sacuvano", "/de/sacuvano"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
