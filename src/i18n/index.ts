// Oyundaki bütün metinler dil dosyalarında (src/i18n/<dil>/). Kodda t("anahtar") ile çağrılır.
// Yeni dil: src/i18n/tr klasörünü kopyala, değerleri çevir, LANGS'a ekle. Anahtarlar aynı kalır.
// {ad} biçimindeki yerler t'ye verilen değerlerle dolar; {abi} gibi cinsiyet işaretleri sonra gtext ile dolar.
import tr from "./tr";

export type Lang = "tr";
const LANGS: Record<Lang, Record<string, string>> = { tr };

// dil oyun açılırken bir kez seçilir (değişirse sayfa yenilenir)
let lang: Lang = "tr";
try {
  const saved = localStorage.getItem("kapi-lang") as Lang | null;
  if (saved && saved in LANGS) lang = saved;
} catch {
  /* depolama yoksa Türkçe */
}
const cur = LANGS[lang];
export const currentLang = () => lang;

type Vars = Record<string, string | number | undefined | null>;
const fill = (raw: string, vars?: Vars) => (vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k] ?? "") : m)) : raw);

// çevrilmiş metinden Türkçe aslına: metne bakarak görsel seçen kodlar dil ne olursa olsun Türkçe kaynağa bakar
const back = new Map<string, string>();

export function t(key: string, vars?: Vars): string {
  const raw = cur[key] ?? tr[key];
  if (raw === undefined) {
    return key;
  }
  const out = fill(raw, vars);
  if (cur !== tr) back.set(out, fill(tr[key] ?? raw, vars));
  return out;
}

export const srcText = (s: string) => back.get(s) ?? s;
