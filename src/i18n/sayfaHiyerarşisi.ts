import type { Dil } from "./çeviriAraçları";
import { diğerDilYolu } from "./adresHaritası";
import { çeviriAl } from "./çeviriAraçları";

interface HiyerarşiÖğesi {
  ad: string;
  yol: string;
}

/**
 * Arama motorlarının okuduğu sayfa hiyerarşisini (BreadcrumbList) üretir.
 * Ana sayfa her zaman ilk öğedir; çağıran yalnızca altındaki düzeyleri verir.
 */
export async function sayfaHiyerarşisiVerisi(
  dil: Dil,
  site: URL | undefined,
  öğeler: HiyerarşiÖğesi[],
): Promise<string> {
  const anaSayfa = { ad: çeviriAl(dil).gezinti.anaSayfa, yol: await diğerDilYolu("/", dil) };

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [anaSayfa, ...öğeler].map((öğe, sıra) => ({
      "@type": "ListItem",
      position: sıra + 1,
      name: öğe.ad,
      item: new URL(öğe.yol, site).href,
    })),
  }).replaceAll("<", "\\u003c");
}
