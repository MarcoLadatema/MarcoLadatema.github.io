import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
// Rehberin şemaları burada tanımlanmaz; ayırma anında silinecek tek iz
// aşağıdaki import ile koleksiyon listesindeki yayılım olmalıdır (karar 23).
import { rehberKoleksiyonları } from "./BG3/şema";

/** Çok dilli metin alan-öncelikli tutulur: `ad: { tr, en }` (karar 26). */
const çokDilliMetin = z.object({
  tr: z.string(),
  en: z.string(),
});

/**
 * Eşya çantasının bir gözü. Ya kayıttaki bir bilgiyi gösterir ya da projeye özel bir satırdır.
 * Sıra, çantanın görüntüsündeki eşyaların sırasıyla aynıdır.
 */
const çantaBölmesi = z.union([
  z.object({
    bilgi: z.enum([
      "durum",
      "platformlar",
      "teknolojiler",
      "başlangıç",
      "son-güncelleme",
      "rol",
      "temel-proje",
      "üstüne-kurulanlar",
    ]),
  }),
  z.object({ etiket: çokDilliMetin, değer: çokDilliMetin }),
]);

const projeler = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/Projects" }),
  schema: z.object({
    ad: çokDilliMetin,
    açıklama: çokDilliMetin,
    kategori: z.enum(["oyun", "oyun-rehberi", "uygulama", "unity-paketi", "mod", "cihaz"]),
    durum: z.enum(["aktif", "bakımda", "ara-verildi", "fikir", "rafa-kaldırıldı"]),
    ikon: z.string(),
    görseller: z
      .array(
        z.object({
          yol: z.string(),
          kapak: z.boolean(),
          detaydaGöster: z.boolean().optional(),
          açıklama: çokDilliMetin.optional(),
        }),
      )
      .optional(),
    bağlıBaşarılar: z.array(z.string()).optional(),
    karşılaştırma: z
      .object({
        önce: z.string(),
        sonra: z.string(),
        önceAçıklaması: çokDilliMetin,
        sonraAçıklaması: çokDilliMetin,
      })
      .optional(),
    gömülüOyun: z.string().optional(),
    platformlar: z.array(z.enum(["tarayıcı", "bilgisayar", "telefon"])),
    teknolojiler: z.array(z.string()),
    başlangıçTarihi: z.coerce.date().optional(),
    sonGüncellemeTarihi: z.coerce.date().optional(),
    öneÇıkanlarSırası: z.number().optional(),
    eylemler: z
      .array(
        z.object({
          tür: z.enum(["oyna", "indir", "mağaza", "rehberi-aç"]),
          adres: z.string(),
        }),
      )
      .optional(),
    tanıtımVideosu: z.string().optional(),
    projedekiRol: çokDilliMetin.optional(),
    /** İndirilemeyen ya da satın alınamayan projede ziyaretçiye söylenen tek cümle. */
    edinmeNotu: çokDilliMetin.optional(),
    temelProje: z.string().optional(),
    çantaBölmeleri: z.array(çantaBölmesi),
  }),
});

/** Uzun açıklamalar: `obakent.tr.md` ile `obakent.en.md` aynı projenin iki dilidir. */
const projeAçıklamaları = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/ProjectDescriptions",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({}),
});

const başarılar = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/Achievements" }),
  schema: z.object({
    ad: çokDilliMetin,
    açıklama: çokDilliMetin,
    tarih: z.coerce.date(),
    tür: z.enum(["ödül", "kilometre-taşı", "yayın"]),
    ikon: z.string(),
  }),
});

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/Blog",
    generateId: ({ entry }) => entry,
  }),
  schema: ({ image }) =>
    z.object({
      başlık: z.string(),
      tarih: z.date(),
      açıklama: z.string(),
      etiketler: z.array(z.string()),
      dil: z.enum(["tr", "en"]),
      slug: z.string(),
      bağlıProjeler: z.array(reference("projeler")).optional(),
      taslak: z.boolean().optional(),
      /** Yazının dosyasına göre yol. Açıklama sayfada görünür; üretilmiş görselde öyle olduğu yazar. */
      kapak: z.object({ görsel: image(), açıklama: z.string() }).optional(),
    }),
});

const sosyalMedya = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/SocialMedia" }),
  schema: z.object({
    platform: z.string(),
    kullanıcıAdı: z.string(),
    url: z.string().url(),
    ikon: z.string(),
    açıklama: çokDilliMetin.optional(),
    sıra: z.number(),
    renk: z.string().optional(),
    hazır: z.boolean().optional(),
  }),
});

export const collections = {
  projeler,
  projeAçıklamaları,
  başarılar,
  blog,
  sosyalMedya,
  ...rehberKoleksiyonları,
};
