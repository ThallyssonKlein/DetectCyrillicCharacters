// Escaped on purpose, so the code shows what each example really contains.
const EXAMPLES = [
  { label: "Um “a” falso", value: "https://\u0430pple.com" },
  { label: "Tudo cirílico", value: "\u0430\u0440\u0440\u04CF\u0435.com" },
  { label: "Punycode", value: "xn--80ak6aa92e.com" },
  { label: "Caractere invisível", value: "pay\u200Bpal.com" },
  { label: "Normal", value: "https://google.com" },
];

interface ExampleButtonsProps {
  onSelect: (value: string) => void;
}

export function ExampleButtons({ onSelect }: ExampleButtonsProps) {
  return (
    <div className="examples">
      <span className="muted">Exemplos:</span>
      {EXAMPLES.map((example) => (
        <button key={example.label} type="button" onClick={() => onSelect(example.value)}>
          {example.label}
        </button>
      ))}
    </div>
  );
}
