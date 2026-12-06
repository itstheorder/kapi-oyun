// Metin düzeni
// Varsayılan: her cümle ayrı satırda başlar, cümlenin son satırında tek kelime kalmaz.
// para: düz paragraf, sadece en son satırda tek kelime kalmaz.
export function sentences(t: string): string[] {
  if (!t) return [];
  // "₺14.500" gibi sayılardaki nokta cümle sonu sayılmaz
  t = t.replace(/(\d)\.(\d)/g, "$1\u2024$2");
  const m = t.match(/[^.!?…]+(?:[.!?…]+["'”»)]*|$)/g);
  const parts = (m ?? [t]).map((s) => s.trim()).filter(Boolean);
  // tek kelimelik cümle kendi satırında kalmasın: yanındakiyle birleşsin
  const out: string[] = [];
  parts.forEach((p, i) => {
    const one = !p.includes(" ");
    if (one && out.length) out[out.length - 1] += " " + p;
    else if (one && i < parts.length - 1) parts[i + 1] = p + " " + parts[i + 1];
    else out.push(p);
  });
  return out.map((x) => x.replace(/\u2024/g, "."));
}

function glue(s: string) {
  const i = s.lastIndexOf(" ");
  return i > 0 ? s.slice(0, i) + " " + s.slice(i + 1) : s;
}

export function T({ text, className, para }: { text: string; className?: string; para?: boolean }) {
  if (para) return <span className={`para ${className ?? ""}`}>{glue((text ?? "").trim())}</span>;
  return (
    <span className={`lines ${className ?? ""}`}>
      {sentences(text).map((s, i) => (
        <span key={i} className="line">
          {glue(s)}
        </span>
      ))}
    </span>
  );
}
