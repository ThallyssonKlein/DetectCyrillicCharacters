import { revealInvisibles, type Analysis } from "#lib/detect.ts";

type PunycodeNotesProps = Pick<Analysis, "decodedLabels" | "invalidLabels">;

export function PunycodeNotes({ decodedLabels, invalidLabels }: PunycodeNotesProps) {
  return (
    <>
      {decodedLabels.map((label, position) => (
        <p key={position}>
          <code>{label.from}</code> é exibido como <code>{revealInvisibles(label.to)}</code>
        </p>
      ))}
      {invalidLabels.length > 0 && (
        <p>Punycode inválido: <code>{invalidLabels.join(", ")}</code></p>
      )}
    </>
  );
}
