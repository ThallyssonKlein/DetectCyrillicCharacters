import { serializeJsonLd } from "#lib/serializeJsonLd.ts";
import { HOME_URL, SITE_DESCRIPTION, SITE_TITLE } from "#lib/siteMetadata.ts";

const WEB_APPLICATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_TITLE,
  url: HOME_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "SecurityApplication",
};

export function WebApplicationJsonLd() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(WEB_APPLICATION_SCHEMA) }} />;
}
