import { revealInvisibles, type DomainConversion } from "#lib/detect.ts";

const ERROR_ADDRESS_CONVERSION = "this address could not be converted";

export function RealAddresses({ domains }: { domains: DomainConversion[] }) {
  if (domains.length === 0) return null;

  return (
    <>
      <h2>Real address (Punycode)</h2>
      <ul>
        {domains.map((domain) => (
          <li key={domain.original}>
            <code>{revealInvisibles(domain.original)}</code> →{" "}
            {domain.ascii ? <code>{domain.ascii}</code> : <em>{ERROR_ADDRESS_CONVERSION}</em>}
          </li>
        ))}
      </ul>
    </>
  );
}
