import { test, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import tr from "../tr";

const src = path.resolve(__dirname, "../..");
const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "__tests__" || e.name === "i18n" ? [] : files(path.join(d, e.name))) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));

test("koddaki her metin anahtarı Türkçe sözlükte var", () => {
  const missing: string[] = [];
  const used = new Set<string>();
  for (const f of files(src)) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/\bt\("([^"]+)"/g)) {
      used.add(m[1]);
      if (!(m[1] in tr)) missing.push(`${path.relative(src, f)}: ${m[1]}`);
    }
  }
  expect(missing).toEqual([]);
  // kullanılmayan anahtar kalmasın (cinsiyet sözcükleri gtext'ten dinamik çağrılır)
  const unused = Object.keys(tr).filter((k) => !used.has(k) && !k.startsWith("gender."));
  expect(unused).toEqual([]);
});

test("sözlük dosyalarında aynı anahtar iki kez yok", () => {
  const seen = new Map<string, string>();
  const dup: string[] = [];
  const dir = path.resolve(__dirname, "../tr");
  for (const f of fs.readdirSync(dir)) {
    if (f === "index.ts") continue;
    for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/^ {2}"([^"]+)":/gm)) {
      if (seen.has(m[1])) dup.push(`${m[1]} (${seen.get(m[1])}, ${f})`);
      seen.set(m[1], f);
    }
  }
  expect(dup).toEqual([]);
});
