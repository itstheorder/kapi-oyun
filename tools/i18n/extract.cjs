// Metinleri koddan çıkarıp t("anahtar") çağrısıyla değiştirir; sözlüğü src/i18n/tr/<dosya>.ts olarak yazar.
// Kullanım: node extract.js <repoKökü> <dosya>...
const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const root = process.argv[2];
const files = process.argv.slice(3);
const TR = /[ÇçĞğİıÖöŞşÜü₺]/;
const GTOK = new Set(["abi", "Abi", "Abiiii", "abisi", "cocuk", "cocuk0", "cocuga", "adam", "yakisiklimissin", "kapidaki", "nazli", "nazlinin", "nazliya", "karsi", "n"]);
// metin olmayan, mantıkta kullanılan bağlamlar
const SKIP_CALLS = /(^|\.)(includes|startsWith|endsWith|split|join|replace|localeCompare|toLocaleUpperCase|toLocaleLowerCase|toLocaleString|test|match|getItem|setItem|removeItem|querySelector|matchMedia|setProperty|addEventListener|removeEventListener|sfx|cast|makeCard|wed|randomLook|familyLook|find|indexOf|filter|some|every|log|warn|error|t)$/;
const SKIP_PROPS = new Set(["left", "width", "maxWidth", "animationDelay", "animationDuration", "transform", "--tail", "key", "id", "who", "visual", "gender", "outfit", "hair", "eyes", "mouth", "facial", "regular", "story", "code", "kind", "at", "venue", "className", "no", "mentor", "gear", "hairColor", "outfitColor", "skin", "lip", "fontFamily", "font", "fill", "stroke", "d", "type", "href", "src"]);
const JSX_TEXT_ATTRS = new Set(["placeholder", "title", "aria-label", "alt", "label", "text"]);
const NAME_FILES = /(nights|people|cast)\.ts$/;

const human = (s) => / /.test(s.trim()) || TR.test(s) || /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/.test(s) || /[.!?…]$/.test(s.trim());

for (const rel of files) {
  const f = path.join(root, rel);
  const src = fs.readFileSync(f, "utf8");
  const isX = f.endsWith(".tsx");
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, isX ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const short = path.basename(f).replace(/\.tsx?$/, "");
  const prefix = short === "Screens" || short === "Night" || short === "Docs" || /^[A-Z]/.test(short) ? "ui." + short : short;
  const dict = [];
  const byText = new Map();
  const counters = {};
  const dfile = (prefix.startsWith("ui.") ? "ui-" : "") + short + ".ts";
  const dpath0 = path.join(root, "src/i18n/tr", dfile);
  if (fs.existsSync(dpath0)) {
    const prev = fs.readFileSync(dpath0, "utf8");
    for (const m of prev.matchAll(/^  ("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),$/gm)) {
      const k = JSON.parse(m[1]), v = JSON.parse(m[2]);
      dict.push([k, v]);
      if (!/\{\w+\}/.test(v) || true) byText.set(v, k);
      const mm = k.match(/^(.*)\.(\d+)$/);
      const e = mm[1].slice(prefix.length + 1);
      counters[e] = Math.max(counters[e] || 0, +mm[2]);
    }
  }
  const edits = [];

  const enclosing = (n) => {
    let name = null;
    for (let p = n.parent; p; p = p.parent) {
      if ((ts.isFunctionDeclaration(p) || ts.isClassDeclaration(p)) && p.name) return p.name.text;
      if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) && ts.isVariableStatement(p.parent.parent) && p.parent.parent.parent === sf) return p.name.text;
      if (!name && ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) name = p.name.text;
    }
    return name || "misc";
  };
  const newKey = (n) => {
    const e = enclosing(n);
    counters[e] = (counters[e] || 0) + 1;
    return `${prefix}.${e}.${counters[e]}`;
  };
  const skipCtx = (n) => {
    const p = n.parent;
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isLiteralTypeNode(p) || ts.isCaseClause(p) || ts.isElementAccessExpression(p)) return true;
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.InKeyword].includes(p.operatorToken.kind)) return true;
    if (ts.isCallExpression(p) && SKIP_CALLS.test(p.expression.getText())) return true;
    if (ts.isNewExpression(p)) return true;
    if (ts.isPropertyAssignment(p) && p.name === n) return true;
    if (ts.isPropertyAssignment(p)) {
      const pn = p.name.getText().replace(/["']/g, "");
      if (SKIP_PROPS.has(pn)) return true;
      if (pn === "name" && NAME_FILES.test(f)) return true;
    }
    if (ts.isJsxAttribute(p) && !JSX_TEXT_ATTRS.has(p.name.getText())) return true;
    // kişi adları listeleri
    for (let q = p; q; q = q.parent) {
      if (ts.isVariableDeclaration(q) && ts.isIdentifier(q.name) && /^(F_NAMES|M_NAMES|SURNAMES|SKINS|HAIRS|OUTFITS|LIPS)$/.test(q.name.text)) return true;
      if (ts.isJsxAttribute(q) && !JSX_TEXT_ATTRS.has(q.name.getText())) return true;
    }
    return false;
  };

  const addEntry = (n, text, vars) => {
    let key;
    if (!vars && byText.has(text)) key = byText.get(text);
    else {
      key = newKey(n);
      dict.push([key, text]);
      if (!vars) byText.set(text, key);
    }
    return key;
  };

  const visit = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const s = n.text;
      if (s.trim() && human(s) && !skipCtx(n)) {
        const key = addEntry(n, s);
        const inJsxAttr = ts.isJsxAttribute(n.parent);
        edits.push([n.getStart(), n.getEnd(), inJsxAttr ? `{t(${JSON.stringify(key)})}` : `t(${JSON.stringify(key)})`]);
      }
      return;
    }
    if (ts.isTemplateExpression(n)) {
      const raw = n.head.text + n.templateSpans.map((s) => "${}" + s.literal.text).join("");
      if (human(raw.replace(/\$\{\}/g, "")) && !skipCtx(n)) {
        let text = n.head.text;
        const vars = [];
        const used = new Set();
        n.templateSpans.forEach((sp, i) => {
          const ex = sp.expression;
          let nm = ts.isIdentifier(ex) ? ex.text : ts.isPropertyAccessExpression(ex) ? ex.name.text : `p${i}`;
          if (GTOK.has(nm) || used.has(nm)) nm = `${nm}${i}`;
          used.add(nm);
          vars.push([nm, ex.getText()]);
          text += `{${nm}}` + sp.literal.text;
        });
        // iç içe şablonları da çevir
        const key = addEntry(n, text, true);
        const inner = vars.map(([nm, code]) => (nm === code ? nm : `${nm}: ${code}`)).join(", ");
        edits.push([n.getStart(), n.getEnd(), `t(${JSON.stringify(key)}, { ${inner} })`]);
        return;
      }
    }
    if (ts.isJsxText(n)) {
      const s = n.text;
      const tr = s.trim();
      if (tr && human(tr) && !/^[{}]/.test(tr)) {
        const key = addEntry(n, tr);
        const lead = s.slice(0, s.indexOf(tr[0]));
        const trail = s.slice(s.lastIndexOf(tr[tr.length - 1]) + 1);
        const keepSp = (w) => (/\n/.test(w) ? w : w ? `{" "}` : "");
        edits.push([n.pos, n.getEnd(), `${keepSp(lead)}{t(${JSON.stringify(key)})}${keepSp(trail)}`]);
      }
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!edits.length) { console.log(rel, 0); continue; }
  const already = /import \{ t[ ,}]/.test(src);
  edits.sort((a, b) => b[0] - a[0]);
  let out = src;
  for (const [s, e, r] of edits) out = out.slice(0, s) + r + out.slice(e);
  // t'yi içe aktar
  const rp = path.relative(path.dirname(f), path.join(root, "src/i18n")).replace(/\\/g, "/");
  const imp = `import { t } from "${rp.startsWith(".") ? rp : "./" + rp}";\n`;
  if (!already) out = imp + out;
  fs.writeFileSync(f, out);
  const dpath = dpath0;
  fs.mkdirSync(path.dirname(dpath), { recursive: true });
  const body = dict.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
  fs.writeFileSync(dpath, `// ${rel} metinleri\nexport default {\n${body}\n} as Record<string, string>;\n`);
  console.log(rel, edits.length, dict.length);
}
