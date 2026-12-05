import type { Analysis } from "#lib/detect.ts";

const VERDICT_MESSAGES = {
  danger: "🚨 Suspeito: não confie neste endereço ou texto",
  warning: "⚠️ Atenção: contém caracteres de outro alfabeto",
  clean: "✅ Nenhum caractere suspeito encontrado",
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
