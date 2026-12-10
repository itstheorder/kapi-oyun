// Android geri tuşu. Açık bir pencere (defter, ses menüsü, çıkış sorusu) varsa önce o kapanır.
// Yoksa App.tsx'teki son karar çalışır: başlıkta uygulamadan çıkılır, oyunda "Çıkılsın mı?" sorulur.
import { useEffect, useRef } from "react";

const stack: { current: () => void }[] = [];

// open iken geri tuşu close'u çağırır; en son açılan önce kapanır
export function useBack(open: boolean, close: () => void) {
  const ref = useRef(close);
  ref.current = close;
  useEffect(() => {
    if (!open) return;
    const entry = { current: () => ref.current() };
    stack.push(entry);
    return () => {
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [open]);
}

// geri tuşu bir pencereyi kapattıysa true
export function closeTop(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  top.current();
  return true;
}
