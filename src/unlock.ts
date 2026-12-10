// Tam oyun kilidi (sadece mobil uygulamada). Arka Soda ücretsiz; Loca, Bortie, Klinik ve final
// tek seferlik satın alımla ("tam_oyun", tüketilmeyen ürün) açılır. Webde ve demoda kilit yok.
// Asıl kayıt mağazada: uygulama silinip kurulsa da "Satın alımı geri yükle" ile geri gelir.
// Kilit oyun kaydına yazılmaz, kayıt yapısı değişmez.
import { NativePurchases, PURCHASE_TYPE, type Transaction } from "@capgo/native-purchases";
import { IS_NATIVE } from "./native";
import { DEMO } from "./edition";

export const PRODUCT = "tam_oyun";
import { UNLOCK_KEY as KEY } from "./game/save";

export function owned(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function grant() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    /* yok say */
  }
}

export const needsUnlock = () => IS_NATIVE && !DEMO && !owned();

// Android'de "1" ödendi, "2" ödeme bekliyor; iOS bu alanı vermez, dönen işlem geçerlidir
const paid = (tr: Transaction) => tr.productIdentifier === PRODUCT && (tr.purchaseState === undefined || tr.purchaseState === "1");

// mağazadaki satın alımlara bakar, varsa kilidi açar
export async function refreshOwned(): Promise<boolean> {
  if (!IS_NATIVE) return owned();
  try {
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP });
    if (purchases.some(paid)) grant();
  } catch {
    /* çevrimdışı: bilinen durumla devam */
  }
  return owned();
}

// mağazadaki fiyat yazısı (ör. "₺4,99"); alınamazsa null
export async function priceText(): Promise<string | null> {
  try {
    const { product } = await NativePurchases.getProduct({ productIdentifier: PRODUCT, productType: PURCHASE_TYPE.INAPP });
    return product.priceString || null;
  } catch {
    return null;
  }
}

export type BuyResult = "ok" | "pending" | "cancel" | "error";

export async function buy(): Promise<BuyResult> {
  try {
    const tr = await NativePurchases.purchaseProduct({ productIdentifier: PRODUCT, productType: PURCHASE_TYPE.INAPP, quantity: 1 });
    if (tr.purchaseState === "2") return "pending";
    if (paid(tr)) {
      grant();
      return "ok";
    }
    return (await refreshOwned()) ? "ok" : "error";
  } catch (e) {
    const msg = String((e as { message?: string; code?: string })?.message ?? e);
    if (/cancel/i.test(msg)) return "cancel";
    // daha önce alınmışsa (Android "already owned") kilidi aç
    if (/already|owned/i.test(msg) && (await refreshOwned())) return "ok";
    return "error";
  }
}

export async function restore(): Promise<boolean> {
  try {
    await NativePurchases.restorePurchases();
  } catch {
    /* yine de satın alımlara bak */
  }
  return refreshOwned();
}
