import Link from "next/link";
import { PRIVACY_LINK_LABEL, PRIVACY_PATH } from "#lib/siteMetadata.ts";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href={PRIVACY_PATH}>{PRIVACY_LINK_LABEL}</Link>
    </footer>
  );
}
