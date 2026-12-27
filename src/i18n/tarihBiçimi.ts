import type { Dil } from "./çeviriAraçları";

const TARİH_DİLLERİ: Record<Dil, string> = { tr: "tr-TR", en: "en-US" };

/** İçerikteki tarihler gün olarak girilir; derlenen bilgisayarın saat dilimi günü kaydırmamalı. */
export function tarihYaz(dil: Dil, tarih: Date): string {
  return tarih.toLocaleDateString(TARİH_DİLLERİ[dil], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** `<time datetime>` için gün: 2026-12-27. */
export function günYaz(tarih: Date): string {
  return tarih.toISOString().slice(0, 10);
}
