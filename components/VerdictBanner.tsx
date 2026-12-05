import type { Analysis } from "#lib/detect.ts";

const VERDICT_MESSAGES = {
  danger: "🚨 Suspicious: do not trust this address or text",
  warning: "⚠️ Caution: contains characters from another alphabet",
  clean: "✅ No suspicious characters found",
};

type VerdictBannerProps = Pick<Analysis, "verdict" | "reasons">;

export function VerdictBanner({ verdict, reasons }: VerdictBannerProps) {
  return (
    <div className={`verdict ${verdict}`}>
      <strong>{VERDICT_MESSAGES[verdict]}</strong>
      {reasons.map((reason) => (
        <p key={reason}>{reason}</p>
      ))}
    </div>
  );
}
