import type { CollectionEntry } from "astro:content";
import { güncelliğeGöreSırala } from "./projeSıralaması";

type Proje = CollectionEntry<"projeler">;
type Başarı = CollectionEntry<"başarılar">;
type Yazı = CollectionEntry<"blog">;

const ÇALIŞILAN_PROJE_SAYISI = 3;
const GELİŞME_SAYISI = 3;
const KAYIT_DIŞI_REHBER_SAYISI = 1;

/** Bu sayının altında kalan rakam ana sayfada gösterilmez. */
const GÖSTERİM_EŞİKLERİ = { proje: 5, başarı: 3 };

export function öneÇıkanlar(projeler: Proje[]): Proje[] {
  return projeler
    .filter((proje) => proje.data.öneÇıkanlarSırası !== undefined)
    .toSorted((a, b) => a.data.öneÇıkanlarSırası! - b.data.öneÇıkanlarSırası!);
}

/** Üzerinde çalışılan projelerden, sayfada başka yerde görünmeyenler. */
export function şuAnÇalışılanlar(projeler: Proje[], gösterilenler: Proje[]): Proje[] {
  return güncelliğeGöreSırala(projeler)
    .filter((proje) => proje.data.durum === "aktif" && !gösterilenler.includes(proje))
    .slice(0, ÇALIŞILAN_PROJE_SAYISI);
}

export function sayısalÖzet(projeler: Proje[], başarılar: Başarı[]) {
  const eşiktenGeçir = (sayı: number, eşik: number) => (sayı >= eşik ? sayı : undefined);

  // TODO: S5'te rehber bir proje kaydı olunca bu ek kalkar.
  const projeSayısı = projeler.length + KAYIT_DIŞI_REHBER_SAYISI;

  // Yayın ve kilometre taşları haberdir; "başarı" diye sayılınca ödül sanılır.
  const ödülSayısı = başarılar.filter((başarı) => başarı.data.tür === "ödül").length;

  return {
    proje: eşiktenGeçir(projeSayısı, GÖSTERİM_EŞİKLERİ.proje),
    başarı: eşiktenGeçir(ödülSayısı, GÖSTERİM_EŞİKLERİ.başarı),
  };
}

/** Panodaki üç kâğıt: önce başarılar, yer kalırsa blog yazıları; ikisi de yeniden eskiye. */
export function sonGelişmeler(
  başarılar: Başarı[],
  yazılar: Yazı[],
): { tür: "başarı" | "yazı"; kayıt: Başarı | Yazı; tarih: Date }[] {
  const yenidenEskiye = (a: { tarih: Date }, b: { tarih: Date }) => +b.tarih - +a.tarih;
  const başarıHaberleri = başarılar
    .map((kayıt) => ({ tür: "başarı" as const, kayıt, tarih: kayıt.data.tarih }))
    .toSorted(yenidenEskiye);
  const yazıHaberleri = yazılar
    .map((kayıt) => ({ tür: "yazı" as const, kayıt, tarih: kayıt.data.tarih }))
    .toSorted(yenidenEskiye);

  return [...başarıHaberleri, ...yazıHaberleri].slice(0, GELİŞME_SAYISI).toSorted(yenidenEskiye);
}
