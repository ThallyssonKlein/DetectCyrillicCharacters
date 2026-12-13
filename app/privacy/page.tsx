import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, CONTROLLER_NAME, PRIVACY_PATH, SITE_TITLE } from "#lib/siteMetadata.ts";

const LAST_UPDATED = "13 December 2026";

export const metadata: Metadata = {
  title: `Privacy notice | ${SITE_TITLE}`,
  description: `What ${SITE_TITLE} processes about visitors, why, and how to exercise your rights.`,
  alternates: { canonical: PRIVACY_PATH },
};

export default function PrivacyPage() {
  return (
    <main>
      <p>
        <Link href="/">Back to the detector</Link>
      </p>
      <h1>Privacy notice</h1>
      <p className="muted">Last updated: {LAST_UPDATED}</p>
      <p>The text you paste into the detector is analyzed in your browser. It is never sent to anyone.</p>

      <h2>Who is responsible</h2>
      <p>
        {CONTROLLER_NAME}, an individual, is the controller of the data described here under the Brazilian General
        Data Protection Law (LGPD, Law 13.709/2018). Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>What is processed, why and for how long</h2>
      <ul>
        <li>
          <strong>Usage statistics, only if you accept.</strong> Google Analytics sets cookies and records page
          visits, device and browser information, approximate location and which buttons are used. The purpose is to
          count visits and button use. The legal basis is your consent. The cookies last up to two years, and Google
          Analytics keeps user and event data for up to 14 months; aggregated statistics may be kept longer.
        </li>
        <li>
          <strong>Your consent choice.</strong> It is stored only in your browser, until you clear the site data.
        </li>
        <li>
          <strong>Server logs.</strong> The hosting provider records technical data about each request, such as IP
          address, browser and requested page, to deliver and protect the site. The legal basis is legitimate
          interest. The logs are kept for the period set by the hosting provider.
        </li>
        <li>
          <strong>Messages you send.</strong> If you write to the contact address, your e-mail address and message
          are used only to answer you, and kept as long as needed to handle the request.
        </li>
      </ul>

      <h2>Who receives the data</h2>
      <p>
        Google (analytics and e-mail) and Vercel (hosting) process data to provide these services. They may process
        it outside Brazil, including in the United States. The data is not sold.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to confirm whether your data is processed, to access, correct, anonymize, block or delete it, to
        receive it in a portable format, to know who it was shared with, and to object to processing. You can also
        withdraw your consent at any time with the “Cookie settings” button, which removes the analytics cookies.
      </p>
      <p>
        Send requests to the address above. You will get an answer within 15 days. You can also complain to the
        Brazilian data protection authority (ANPD).
      </p>

      <h2>Children and adolescents</h2>
      <p>
        The site is not directed at children. It has no accounts, user content or advertising, and analytics stays
        off unless accepted.
      </p>
    </main>
  );
}
