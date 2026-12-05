import { revealInvisibles, type FindingCount } from "#lib/detect.ts";
import { CATEGORY_LABELS } from "./categoryLabels.ts";

const NO_LOOKALIKE_PLACEHOLDER = "—";

export function CharacterTable({ rows }: { rows: FindingCount[] }) {
  if (rows.length === 0) return null;

  return (
    <>
      <h2>Details</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Character</th>
              <th>Code point</th>
              <th>Type</th>
              <th>Imitates</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.codePointLabel}>
                <td>{revealInvisibles(row.char)}</td>
                <td><code>{row.codePointLabel}</code></td>
                <td>{CATEGORY_LABELS[row.category]}</td>
                <td>{row.lookalike ?? NO_LOOKALIKE_PLACEHOLDER}</td>
                <td>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
