import type { InputAnalysis } from "#hooks/useAnalysis.ts";
import { CharacterTable } from "./CharacterTable.tsx";
import { HighlightedText } from "./HighlightedText.tsx";
import { LookalikePreview } from "./LookalikePreview.tsx";
import { PunycodeNotes } from "./PunycodeNotes.tsx";
import { RealAddresses } from "./RealAddresses.tsx";
import { VerdictBanner } from "./VerdictBanner.tsx";

export function AnalysisReport({ textAnalysis, domains, findingCounts }: InputAnalysis) {
  return (
    <section aria-live="polite">
      <VerdictBanner verdict={textAnalysis.verdict} reasons={textAnalysis.reasons} />
      <PunycodeNotes decodedLabels={textAnalysis.decodedLabels} invalidLabels={textAnalysis.invalidLabels} />
      <HighlightedText chars={textAnalysis.chars} />
      <LookalikePreview chars={textAnalysis.chars} lookalikeText={textAnalysis.lookalikeText} />
      <RealAddresses domains={domains} />
      <CharacterTable rows={findingCounts} />
    </section>
  );
}
