import type { CollectionEntry } from "astro:content";

type Proje = CollectionEntry<"projeler">;

/** Son güncellenen önce gelir. Tarihi bilinmeyen projeler sonda, ada göre durur. */
export function güncelliğeGöreSırala(projeler: Proje[]): Proje[] {
  const zaman = (proje: Proje) => proje.data.sonGüncellemeTarihi?.getTime() ?? 0;

  return projeler.toSorted(
    (a, b) => zaman(b) - zaman(a) || a.data.ad.tr.localeCompare(b.data.ad.tr, "tr"),
  );
}
