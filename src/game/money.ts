// Oyundaki bütün para 2026 fiyatlarına göre bu katsayıyla ölçeklenir.
// Her şey aynı oranda büyüdüğü için zorluk değişmez.
export const MONEY = 4;
export const m = (v: number) => Math.round(v * MONEY);
