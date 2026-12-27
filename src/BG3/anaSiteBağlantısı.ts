import type { Dil } from "../i18n/çeviriAraçları";
import { rehberAnaYolu, rehberlerYolu } from "./adresHaritası";
import { rehberÇevirisi } from "./çeviri";

/**
 * Ana sitenin rehbere açtığı TEK kapı. Bağlantı tek yönlüdür (karar 2): ana
 * site rehberin adresini de adını da kendi dosyalarında tutmaz, buradan alır.
 * Ayırma anında ana sitede silinecek izler, bu dosyayı kullanan import
 * satırları ile onları tüketen satırlardır (AGENTS.md, ayırma listesi).
 */

interface RehberBağlantısı {
  ad: string;
  yol: string;
}

export function rehberBağlantısı(dil: Dil): RehberBağlantısı {
  return {
    ad: rehberÇevirisi(dil).liste.başlık,
    yol: rehberlerYolu(dil),
  };
}

/** Projeler sayfasındaki pencere ve ana sayfadaki kapı için rehberin kendisi. */
export function öneÇıkanRehber(dil: Dil): RehberBağlantısı & { açıklama: string } {
  const çeviri = rehberÇevirisi(dil);

  return {
    ad: çeviri.bg3.başlık,
    açıklama: çeviri.liste.açıklama,
    yol: rehberAnaYolu(dil, "bg3"),
  };
}
