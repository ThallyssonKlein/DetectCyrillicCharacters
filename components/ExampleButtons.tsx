// Escaped on purpose, so the code shows what each example really contains.
const EXAMPLES = [
  { label: "A fake “a”", value: "https://\u0430pple.com" },
  { label: "All Cyrillic", value: "\u0430\u0440\u0440\u04CF\u0435.com" },
  { label: "Punycode", value: "xn--80ak6aa92e.com" },
  { label: "Invisible character", value: "pay\u200Bpal.com" },
  { label: "Normal", value: "https://google.com" },
];

export type Example = (typeof EXAMPLES)[number];

interface ExampleButtonsProps {
  onSelect: (example: Example) => void;
}

export function ExampleButtons({ onSelect }: ExampleButtonsProps) {
  return (
    <div className="examples">
      <span className="muted">Examples:</span>
      {EXAMPLES.map((example) => (
        <button key={example.label} type="button" onClick={() => onSelect(example)}>
          {example.label}
        </button>
      ))}
    </div>
  );
}
