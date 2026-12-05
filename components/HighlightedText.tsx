import { revealInvisibles, type AnalyzedCharacter } from "#lib/detect.ts";
import { CATEGORY_LABELS } from "./categoryLabels.ts";

export function HighlightedText({ chars }: { chars: AnalyzedCharacter[] }) {
  if (!chars.some((character) => character.finding)) return null;

  return (
    <>
      <h2>Where they are</h2>
      <div className="box" dir="ltr">
        {chars.map(({ char, finding, level }, position) =>
          finding ? (
            <mark key={position} className={level} title={`${finding.codePointLabel} · ${CATEGORY_LABELS[finding.category]}`}>
              {revealInvisibles(char)}
            </mark>
          ) : (
            char
          ),
        )}
      </div>
    </>
  );
}
