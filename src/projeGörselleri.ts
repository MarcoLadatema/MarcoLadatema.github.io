import type { ImageMetadata } from "astro";

/**
 * Sahne görselleri. Çizimler `Documentation/SiteTasarımları/…/Kaynak` içindeki betiklerden çıkar ve
 * proje kimliğiyle adlanır; yeni bir projenin görselini klasöre koymak yeterlidir. Görseli olmayan
 * proje sayfada yazısıyla durur.
 */
const görseller = import.meta.glob<{ default: ImageMetadata }>("./assets/**/*.webp", {
  eager: true,
});

type Klasör = "Building" | "Facade" | "Case" | "Sky";

export function görselBul(klasör: Klasör, ad: string): ImageMetadata | undefined {
  return görseller[`./assets/${klasör}/${ad}.webp`]?.default;
}

/** Sayfanın görselsiz kurulamayacağı parçalar için: eksikse derleme durur. */
export function görselAl(klasör: Klasör, ad: string): ImageMetadata {
  const görsel = görselBul(klasör, ad);
  if (!görsel) throw new Error(`Sahne görseli yok: src/assets/${klasör}/${ad}.webp`);

  return görsel;
}
