const CHECKED_KINDS = [
  "Cyrillic, Greek, Armenian and Cherokee letters that imitate Latin ones",
  "Letters from other alphabets and unusual Latin letters",
  "Fullwidth and styled letters, and the fake slash that imitates “/”",
  "Invisible characters and characters that reverse the text direction",
  "Punycode labels (xn--), decoded so you can see what the browser displays",
];

export function AboutSection() {
  return (
    <section className="about">
      <h2>What is a homograph attack?</h2>
      <p>
        Many letters from different alphabets look the same. The Cyrillic “а” (U+0430) and the Latin “a”
        (U+0061) are drawn identically, so an address such as аpple.com can pass for apple.com. Attackers
        register addresses like this to send people to fake login pages, and the trick works in links, emails
        and chat messages.
      </p>

      <h2>What this detector checks</h2>
      <p>Paste a domain, link, email or any text. Every character that is not plain Latin is marked by type:</p>
      <ul>
        {CHECKED_KINDS.map((kind) => (
          <li key={kind}>{kind}</li>
        ))}
      </ul>
      <p>The analysis runs in your browser and your text is never sent.</p>

      <h2>What it does not detect</h2>
      <p className="muted">
        A clean result does not guarantee that a site is safe. This tool does not detect swaps between common
        characters (such as “rn” for “m” or “1” for “l”) or domains that merely look similar.
      </p>
    </section>
  );
}
