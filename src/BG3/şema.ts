import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

/**
 * Rehberin Zod şemaları. Ana `content.config.ts` bu dosyayı yalnızca
 * `import` eder; şema gövdesi oraya yazılmaz (karar 23).
 *
 * Alan listelerinin gerekçesi ve türler arası desen:
 * Documentation/Decisions/VeriŞeması.md
 */

// #region Ortak yapı taşları

/** Çok dilli metin alan-öncelikli tutulur: `ad: { tr, en }` (karar 26). */
const çokDilliMetin = z.object({
  tr: z.string(),
  en: z.string(),
});

/**
 * Madde listesi. İki dilin madde sayısı eşit olmak zorundadır; aksi halde
 * bir dilde eksik kalan madde sessizce gözden kaçar.
 */
const çokDilliListe = z
  .object({
    tr: z.array(z.string()),
    en: z.array(z.string()),
  })
  .refine((liste) => liste.tr.length === liste.en.length, {
    message: "Madde sayısı iki dilde eşit olmalı",
  });

/**
 * Enum değerleri iç kimliktir, ekranda görünen metin değildir. Kullanıcıya
 * gösterilen karşılıklar rehberin çeviri dosyalarından gelir ve oyunun resmî
 * yerelleştirmesine dayanır (karar 6).
 */
const patchSürümü = z.enum(["patch-8"]);

const yetenek = z.enum([
  "güç",
  "çeviklik",
  "dayanıklılık",
  "zeka",
  "bilgelik",
  "karizma",
]);

const beceri = z.enum([
  "akrobasi",
  "hayvan-idaresi",
  "gizemler",
  "atletizm",
  "aldatma",
  "tarih",
  "sezgi",
  "sindirme",
  "araştırma",
  "tıp",
  "doğa",
  "algı",
  "gösteri",
  "ikna",
  "din",
  "el-çabukluğu",
  "gizlenme",
  "hayatta-kalma",
]);

const hitZarı = z.enum(["d6", "d8", "d10", "d12"]);
const zırhTürü = z.enum(["hafif", "orta", "ağır", "kalkan"]);
const boyut = z.enum(["küçük", "orta"]);
const zorluk = z.enum(["gezgin", "dengeli", "taktik", "onur"]);

const nadirlik = z.enum([
  "sıradan",
  "nadir-olmayan",
  "nadir",
  "çok-nadir",
  "efsanevi",
  "hikâye",
]);

const büyüOkulu = z.enum([
  "koruma",
  "çağırma",
  "kehanet",
  "büyüleme",
  "yıkım",
  "yanılsama",
  "ölü-büyüsü",
  "dönüşüm",
]);

const kullanımSüresi = z.enum([
  "eylem",
  "bonus-eylem",
  "tepki",
  "uzun-hazırlık",
]);

const bileşen = z.enum(["sözel", "hareket", "malzeme"]);

const eşyaTürü = z.enum([
  "silah",
  "zırh",
  "kalkan",
  "miğfer",
  "pelerin",
  "eldiven",
  "bot",
  "yüzük",
  "kolye",
  "tüketilebilir",
]);

const hasarTürü = z.enum([
  "kesici",
  "delici",
  "ezici",
  "ateş",
  "soğuk",
  "yıldırım",
  "asit",
  "zehir",
  "ışıma",
  "nekrotik",
  "güç",
  "gök-gürültüsü",
  "psişik",
]);

const kazanımTürü = z.enum([
  "özellik",
  "büyü",
  "yeterlilik",
  "yetenek-puanı",
]);

const ilişkiTürü = z.enum(["sinerji", "alternatif"]);

const türAdı = z.enum([
  "sınıf",
  "alt-sınıf",
  "feat",
  "büyü",
  "eşya",
  "güçlendirme",
  "ırk",
  "geçmiş",
]);

/**
 * Türler arası bağ. Astro'nun `reference()` yardımcısı tek koleksiyonu
 * hedeflediği için hedef elle `{ tür, kimlik }` çifti olarak tutulur.
 *
 * Zod burada yalnızca biçimi denetler; çiftin gerçek bir kayda karşılık
 * geldiğini `Scripts/ilişkiDenetimi.mjs` sınar.
 */
const ilişki = z.object({
  tür: türAdı,
  kimlik: z.string(),
  ilişkiTürü,
  açıklama: çokDilliMetin,
});

/** Kendi sayfası olan her türün taşıdığı taban. */
const sayfalıTaban = {
  ad: çokDilliMetin,
  adresParçası: çokDilliMetin,
  özet: çokDilliMetin,
  ikon: z.string(),
  patchSürümü,
};

/** Desenin her türde bulunan iki bloğu. Başarım bunları taşımaz. */
const artıEksi = {
  avantaj: çokDilliListe,
  dezavantaj: çokDilliListe,
};

function koleksiyon(klasör: string, şema: z.ZodTypeAny) {
  return defineCollection({
    loader: glob({ pattern: "**/*.json", base: `./src/content/BG3/${klasör}` }),
    schema: şema,
  });
}

// #endregion

// #region Rehberin tanıtım kaydı

/**
 * Rehberin kendi tanıtım kaydı. Desen özyinelemeli değildir: içerik
 * koleksiyonları alt klasörlerde yaşadığı için burada yalnızca kök
 * seviyesindeki dosyalar taranır.
 */
const rehberler = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/BG3" }),
  schema: z.object({
    ad: çokDilliMetin,
    açıklama: çokDilliMetin,
    ikon: z.string(),
    durum: z.enum(["hazırlanıyor", "yayında"]),
    sıra: z.number(),
  }),
});

// #endregion

// #region İçerik türleri

const sınıflar = koleksiyon(
  "Classes",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    hitZarı,
    birincilYetenek: z.array(yetenek),
    kurtarmaYeterlilikleri: z.array(yetenek),
    zırhYeterlilikleri: z.array(zırhTürü),
    silahYeterlilikleri: çokDilliMetin,
    büyüYeteneği: yetenek.nullable(),
    altSınıfSeviyesi: z.number(),
    sıra: z.number(),
  }),
);

const altSınıflar = koleksiyon(
  "Subclasses",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    sınıf: reference("sınıflar"),
    /**
     * Alt sınıf kendi büyü yeteneğini getirebilir. Mistik Şövalye ve Mistik
     * Düzenbaz, büyü yapmayan sınıflara Zekâ ile büyü kazandırır; sınıf
     * kaydındaki `büyüYeteneği` bu durumda `null`'dır ve alt sınıf onu
     * geçersiz kılar.
     */
    büyüYeteneği: yetenek.nullable(),
    ilişkiler: z.array(ilişki),
  }),
);

/** Kendi sayfası yoktur; sınıf sayfasındaki ilerleme tablosunu besler. */
const seviyeKayıtları = koleksiyon(
  "Levels",
  z.object({
    ikon: z.string(),
    patchSürümü,
    sınıf: reference("sınıflar"),
    altSınıf: reference("altSınıflar").nullable(),
    seviye: z.number().min(1).max(12),
    kazanımlar: z.array(
      z.object({
        ad: çokDilliMetin,
        açıklama: çokDilliMetin,
        tür: kazanımTürü,
      }),
    ),
    büyüYuvaları: z.array(z.number()).nullable(),
  }),
);

const featler = koleksiyon(
  "Feats",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    koşullar: çokDilliMetin,
    nasılAlınır: çokDilliMetin,
    yetenekPuanıVerir: z.boolean(),
    tekrarlanabilir: z.boolean(),
    ilişkiler: z.array(ilişki),
  }),
);

const büyüler = koleksiyon(
  "Spells",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    seviye: z.number().min(0).max(6),
    okul: büyüOkulu,
    kullanımSüresi,
    menzil: çokDilliMetin,
    konsantrasyon: z.boolean(),
    ritüel: z.boolean(),
    bileşenler: z.array(bileşen),
    hasarTürü: hasarTürü.nullable(),
    kurtarmaZarı: yetenek.nullable(),
    üstSeviyeEtkisi: çokDilliMetin.nullable(),
    sınıflar: z.array(reference("sınıflar")),
    nasılAlınır: çokDilliMetin,
    koşullar: çokDilliMetin,
    ilişkiler: z.array(ilişki),
  }),
);

const eşyalar = koleksiyon(
  "Items",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    tür: eşyaTürü,
    nadirlik,
    bulunduğuAct: z.number().min(1).max(3),
    nerede: çokDilliMetin,
    nasılAlınır: çokDilliMetin,
    koşullar: çokDilliMetin,
    kaçırılabilir: z.boolean(),
    etkiler: z.array(çokDilliMetin),
    ilişkiler: z.array(ilişki),
  }),
);

const güçlendirmeler = koleksiyon(
  "Boons",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    bulunduğuAct: z.number().min(1).max(3),
    kaçırılabilir: z.boolean(),
    nerede: çokDilliMetin,
    nasılAlınır: çokDilliMetin,
    koşullar: çokDilliMetin,
    etki: çokDilliMetin,
    ilişkiler: z.array(ilişki),
  }),
);

const ırklar = koleksiyon(
  "Races",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    üstIrk: reference("ırklar").nullable(),
    hız: z.number(),
    boyut,
    karanlıkGörüş: z.number().nullable(),
    özellikler: z.array(
      z.object({ ad: çokDilliMetin, açıklama: çokDilliMetin }),
    ),
    koşullar: çokDilliMetin,
  }),
);

const geçmişler = koleksiyon(
  "Backgrounds",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    beceriYeterlilikleri: z.array(beceri),
    ilhamHedefleri: z.array(
      z.object({ ad: çokDilliMetin, açıklama: çokDilliMetin }),
    ),
    koşullar: çokDilliMetin,
  }),
);

const originKarakterler = koleksiyon(
  "Origins",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    ırk: reference("ırklar"),
    başlangıçSınıfı: reference("sınıflar"),
    geçmiş: reference("geçmişler"),
    benzersizÖzellik: z
      .object({ ad: çokDilliMetin, açıklama: çokDilliMetin })
      .nullable(),
    oynanabilir: z.boolean(),
  }),
);

const buildÖnerileri = koleksiyon(
  "Builds",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    sınıfDağılımı: z.array(
      z.object({
        sınıf: reference("sınıflar"),
        altSınıf: reference("altSınıflar").nullable(),
        seviye: z.number().min(1).max(12),
      }),
    ),
    ırk: reference("ırklar"),
    geçmiş: reference("geçmişler"),
    anahtarEşyalar: z.array(reference("eşyalar")),
    anahtarFeatler: z.array(reference("featler")),
    oynanışTarzı: çokDilliMetin,
  }),
);

/** Avantaj ve dezavantaj taşımayan tek tür (karar 27). */
const başarımlar = koleksiyon(
  "Achievements",
  z.object({
    ...sayfalıTaban,
    gizli: z.boolean(),
    kaçırılabilir: z.boolean(),
    bulunduğuAct: z.number().min(1).max(3).nullable(),
    zorlukGerektirir: zorluk.nullable(),
    nasılAlınır: çokDilliMetin,
    koşullar: çokDilliMetin,
  }),
);

// #endregion

export const rehberKoleksiyonları = {
  rehberler,
  sınıflar,
  altSınıflar,
  seviyeKayıtları,
  featler,
  büyüler,
  eşyalar,
  güçlendirmeler,
  ırklar,
  geçmişler,
  originKarakterler,
  buildÖnerileri,
  başarımlar,
};
