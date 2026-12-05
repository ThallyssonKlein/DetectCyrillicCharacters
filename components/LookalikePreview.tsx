import type { Analysis } from "#lib/detect.ts";

type LookalikePreviewProps = Pick<Analysis, "chars" | "lookalikeText">;

export function LookalikePreview({ chars, lookalikeText }: LookalikePreviewProps) {
  if (lookalikeText === chars.map((character) => character.char).join("")) return null;

  return (
    <>
      <h2>What it looks like</h2>
      <div className="box" dir="ltr">{lookalikeText}</div>
    </>
  );
}
