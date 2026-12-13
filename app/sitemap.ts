import type { MetadataRoute } from "next";
import { HOME_URL, PRIVACY_URL } from "#lib/siteMetadata.ts";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: HOME_URL }, { url: PRIVACY_URL }];
}
