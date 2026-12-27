import type { CollectionEntry } from "astro:content";
import { blogAçıkMı, yayındakiYazılar } from "../blogYazıları";
import type { Dil } from "./çeviriAraçları";

export type BölümAnahtarı =
  "projeler" | "başarılar" | "blog" | "sosyalMedya" | "hakkımda" | "iletişim";

/** Proje kategorilerinin değerleri şemada tanımlıdır; burada yalnızca adresleri tutulur. */
export type Kategori = CollectionEntry<"projeler">["data"]["kategori"];

/**
 * Bölümlerin dile göre adres parçaları. Sitedeki her yol buradan üretilir;
 * hiçbir sayfa kendi adresini elle yazmaz.
 */
const bölümAdresleri: Record<BölümAnahtarı, Record<Dil, string>> = {
  projeler: { tr: "projeler", en: "projects" },
  başarılar: { tr: "başarılar", en: "achievements" },
  blog: { tr: "blog", en: "blog" },
  sosyalMedya: { tr: "sosyal-medya", en: "social-media" },
  hakkımda: { tr: "hakkımda", en: "about" },
  iletişim: { tr: "iletişim", en: "contact" },
};

const kategoriAdresleri: Record<Kategori, Record<Dil, string>> = {
  oyun: { tr: "oyunlar", en: "games" },
  "oyun-rehberi": { tr: "oyun-rehberleri", en: "game-guides" },
  uygulama: { tr: "uygulamalar", en: "apps" },
  "unity-paketi": { tr: "unity-paketleri", en: "unity-packages" },
  mod: { tr: "modlar", en: "mods" },
  cihaz: { tr: "cihazlar", en: "devices" },
};

/** Altında kayıt detay sayfası bulunan bölümler. */
const detaylıBölümler: BölümAnahtarı[] = ["projeler", "blog"];

const diller: Dil[] = ["tr", "en"];

export function bölümAnahtarları(): BölümAnahtarı[] {
  return Object.keys(bölümAdresleri) as BölümAnahtarı[];
}

export function bölümSlugu(dil: Dil, anahtar: BölümAnahtarı): string {
  return bölümAdresleri[anahtar][dil];
}

export function bölümYolu(dil: Dil, anahtar: BölümAnahtarı): string {
  return `/${dil}/${bölümSlugu(dil, anahtar)}/`;
}

export function kayıtYolu(dil: Dil, anahtar: BölümAnahtarı, kayıtSlugu: string): string {
  return `${bölümYolu(dil, anahtar)}${kayıtSlugu}/`;
}

export function kategoriler(): Kategori[] {
  return Object.keys(kategoriAdresleri) as Kategori[];
}

export function kategoriSlugu(dil: Dil, kategori: Kategori): string {
  return kategoriAdresleri[kategori][dil];
}

export function kategoriYolu(dil: Dil, kategori: Kategori): string {
  return `${bölümYolu(dil, "projeler")}${kategoriSlugu(dil, kategori)}/`;
}

export function projeYolu(dil: Dil, proje: CollectionEntry<"projeler">): string {
  return `${kategoriYolu(dil, proje.data.kategori)}${proje.id}/`;
}

export function detaylıBölümMü(anahtar: BölümAnahtarı): boolean {
  return detaylıBölümler.includes(anahtar);
}

interface ÇözülmüşYol {
  dil: Dil;
  anahtar: BölümAnahtarı;
  kategori?: Kategori;
  kayıtSlugu?: string;
}

/**
 * Bir adresi parçalarına ayırır. Ana sayfa ve tanınmayan adresler için null döner.
 * Gelen yolun yüzde kodlaması çözülmüş olması beklenir.
 */
export function bölümÇöz(yol: string): ÇözülmüşYol | null {
  const parçalar = yol.split("/").filter((parça) => parça.length > 0);
  if (parçalar.length < 2) return null;

  const [dilParçası, bölümParçası, ...altParçalar] = parçalar;
  if (!diller.includes(dilParçası as Dil)) return null;
  const dil = dilParçası as Dil;

  const anahtar = bölümAnahtarları().find((aday) => bölümSlugu(dil, aday) === bölümParçası);
  if (!anahtar) return null;

  if (anahtar !== "projeler") return { dil, anahtar, kayıtSlugu: altParçalar[0] };

  const kategori = kategoriler().find((aday) => kategoriSlugu(dil, aday) === altParçalar[0]);
  return { dil, anahtar, kategori, kayıtSlugu: kategori && altParçalar[1] };
}

/**
 * Blog yazılarının iki dilli eşi dosya adından bulunur: `ilk-yazi.tr.md` ile
 * `ilk-yazi.en.md` aynı kaydın iki dilidir, ama slug'ları ayrışabilir.
 */
function yazıAnahtarı(kimlik: string, dil: Dil): string {
  return kimlik.replace(`.${dil}.md`, "");
}

async function blogSluguÇevir(
  kayıtSlugu: string,
  kaynakDil: Dil,
  hedefDil: Dil,
): Promise<string | null> {
  const yazılar = await yayındakiYazılar();

  const kaynakYazı = yazılar.find(
    (yazı) => yazı.data.dil === kaynakDil && yazı.data.slug === kayıtSlugu,
  );
  if (!kaynakYazı) return null;

  const anahtar = yazıAnahtarı(kaynakYazı.id, kaynakDil);
  const hedefYazı = yazılar.find(
    (yazı) => yazı.data.dil === hedefDil && yazıAnahtarı(yazı.id, hedefDil) === anahtar,
  );

  return hedefYazı ? hedefYazı.data.slug : null;
}

/**
 * Verilen adresin hedef dildeki karşılığını üretir. Karşılığı bulunamayan
 * kayıtlarda o bölümün liste sayfasına, çözülemeyen adreslerde ana sayfaya düşer.
 */
export async function diğerDilYolu(yol: string, hedefDil: Dil): Promise<string> {
  const çözüm = bölümÇöz(yol);
  if (!çözüm) return `/${hedefDil}/`;

  const { dil, anahtar, kategori, kayıtSlugu } = çözüm;

  if (kategori) {
    // Proje adları iki dilde de aynı ürün adıdır; slug dile göre ayrışmaz.
    const hedefKategori = kategoriYolu(hedefDil, kategori);
    return kayıtSlugu ? `${hedefKategori}${kayıtSlugu}/` : hedefKategori;
  }

  // Hedef dilde yazı yokken blogun sayfası da yoktur.
  if (anahtar === "blog" && !(await blogAçıkMı(hedefDil))) return `/${hedefDil}/`;

  if (!kayıtSlugu) return bölümYolu(hedefDil, anahtar);

  const hedefSlug = await blogSluguÇevir(kayıtSlugu, dil, hedefDil);
  return hedefSlug ? kayıtYolu(hedefDil, anahtar, hedefSlug) : bölümYolu(hedefDil, anahtar);
}
