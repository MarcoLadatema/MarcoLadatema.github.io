import { getCollection, type CollectionEntry } from "astro:content";
import type { Dil } from "./i18n/çeviriAraçları";

type Yazı = CollectionEntry<"blog">;

/**
 * Yayındaki yazılar, yeniden eskiye. Taslaklar kayıtta durur ama sayfası, listesi ve adresi üretilmez;
 * blog koleksiyonunu okuyan her yer bu yüzden buradan geçer.
 */
export async function yayındakiYazılar(dil?: Dil): Promise<Yazı[]> {
  const yazılar = await getCollection(
    "blog",
    ({ data }) => !data.taslak && (dil === undefined || data.dil === dil),
  );

  return yazılar.toSorted((a, b) => +b.data.tarih - +a.data.tarih);
}

/** Verilen projelerden en az birine bağlı yazılar. */
export async function projeYazıları(dil: Dil, projeKimlikleri: string[]): Promise<Yazı[]> {
  const yazılar = await yayındakiYazılar(dil);

  return yazılar.filter((yazı) =>
    yazı.data.bağlıProjeler?.some((proje) => projeKimlikleri.includes(proje.id)),
  );
}

/** Hiçbir dilde yazı yokken blogun sayfası üretilmez ve menüde yeri olmaz; ilk yazıyla geri gelir. */
export async function blogAçıkMı(): Promise<boolean> {
  return (await yayındakiYazılar()).length > 0;
}
