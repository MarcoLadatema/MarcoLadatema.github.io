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

const kabiliyet = z.enum(["güç", "çeviklik", "dayanıklılık", "zeka", "bilgelik", "karizma"]);

/**
 * Oyunun "Skill" karşılığı **Yetenek**'tir, "Ability" karşılığı
 * **Kabiliyet**. İkisi karıştırılmamalıdır; enum adları oyunun terimlerini
 * izler.
 */
/** On sekiz yetenek; adlar oyunun resmî çevirisinden gelir (karar 56). */
const yetenek = z.enum([
  "akrobasi",
  "hayvan-idaresi",
  "mistik-kültür",
  "atletizm",
  "aldatma",
  "tarih-bilgisi",
  "sezgi",
  "gözdağı",
  "inceleme",
  "sıhhiye",
  "tabiat",
  "tespit",
  "performans",
  "ikna",
  "din-kültürü",
  "el-becerisi",
  "gizlilik",
  "yaban-irfanı",
]);

const hitZarı = z.enum(["d6", "d8", "d10", "d12"]);
const zırhTürü = z.enum(["hafif", "orta", "ağır", "kalkan"]);
const boyut = z.enum(["küçük", "orta"]);

/**
 * Oyunun `DisplayTypeUUID` alanı. İlerleme tablosu olan 29 ırkın 28'i
 * insansıdır; tek istisna Astarion'un vampir ırkıdır. Adlar oyunun resmî
 * çevirisinden gelir — "Ölümsüz" değil **Hortlak** (karar 56).
 */
const yaratıkTürü = z.enum(["insansı", "hortlak"]);

/**
 * Oyunun `Cooldown` alanı. Adlar oyunun sözlüğünden gelir: "Kısa Dinlenme",
 * "Uzun Dinlenme", "Savaş başına". Alanı olmayan harekette `null`'dur —
 * Astral Kültür sınırsızdır.
 */
const tazelenme = z.enum(["kısa-dinlenme", "uzun-dinlenme", "savaş-başına"]);
const zorluk = z.enum(["gezgin", "dengeli", "taktik", "onur"]);

const nadirlik = z.enum(["sıradan", "nadir-olmayan", "nadir", "çok-nadir", "efsanevi", "hikâye"]);

/** Sekiz büyü okulu; adlar oyunun resmî çevirisinden gelir (karar 56). */
const büyüOkulu = z.enum([
  "sakınma",
  "çağırma",
  "kehanet",
  "efsun",
  "oluşturma",
  "illüzyon",
  "ölüm-büyüsü",
  "dönüştürme",
]);

const kullanımSüresi = z.enum(["aksiyon", "bonus-aksiyon", "reaksiyon"]);

/**
 * Büyü bileşenleri. Karar 56'nın **istisnasıdır:** oyun bileşenleri metin
 * olarak yerelleştirmez, tooltip'te simge gösterir. Sözlükte ne "Sözel" ne
 * "Somatik" geçer; iki terim de bize aittir.
 *
 * Malzeme bileşeni yoktur — BG3 masaüstü kuralının o kısmını kaldırmıştır ve
 * veride yalnızca sözel ile hareket bulunur.
 */
const bileşen = z.enum(["sözel", "hareket"]);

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

/** Hasar türleri; adlar oyunun resmî çevirisinden gelir (karar 56). */
const hasarTürü = z.enum([
  "kesme",
  "delme",
  "ezme",
  "ateş",
  "soğuk",
  "yıldırım",
  "asit",
  "zehir",
  "ışıltı",
  "çürüme",
  "güç",
  "ses",
  "psişik",
]);

const kazanımTürü = z.enum(["özellik", "büyü", "yeterlilik", "marifet", "ekipman"]);

const ilişkiTürü = z.enum(["sinerji", "alternatif"]);

const türAdı = z.enum([
  "sınıf",
  "alt-sınıf",
  "marifet",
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

/**
 * Oyuncunun önüne çıkan seçim listesi. "4 yetenek seç" ya da "1 bazbüyü seç"
 * demek yetmiyordu; hangi dörtten, hangi on altıdan seçileceği burada durur.
 * Seçim olmayan kazanımlarda boştur.
 *
 * Seçenek bir büyüye, sınıf hareketine ya da yeteneğe karşılık geliyorsa
 * bağı **üretici çözer** (karar 57); bileşen ada bakarak eşleştirme yapmaz.
 * Ayrı alanlar tutulur çünkü Astro'nun `reference()` yardımcısı tek
 * koleksiyon hedefler; üçü de `null` ise seçenek düz metindir — marifet ve
 * Büyüötesi seçenekleri böyledir.
 *
 * Şekil tek yerde durur: seviye kazanımları ile ırk özellikleri aynı şeyi
 * gösterir ve iki ayrı tanım, iki ayrı gösterim demek olurdu (karar 69).
 */
const seçenekListesi = z
  .array(
    z.object({
      metin: çokDilliMetin,
      /**
       * Seçeneğin ne yaptığı — **yalnızca gidecek bir sayfası yoksa**
       * doldurulur. Dövüş stilinin ya da Büyüötesi'nin kendi sayfası yoktur
       * ve adı tek başına karar verdirmez; büyünün vardır ve açıklamasını
       * orada okur. Kural olmasa 10.882 büyü seçeneğinin her biri
       * açıklamasını da taşırdı.
       */
      açıklama: çokDilliMetin,
      hedefBüyü: reference("büyüler").nullable(),
      hedefHareket: reference("sınıfHareketleri").nullable(),
      hedefYetenek: reference("yetenekler").nullable(),
    }),
  )
  .default([]);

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
    /**
     * Sağlık puanı. BG3'te seviye atlarken zar atılmaz; oyun sabit bir değer
     * verir ve `hitZarı` yalnızca **kısa dinlenmede** harcanan iyileşme
     * kaynağıdır. Oyuncunun aradığı sayı bu ikisidir, zarın kendisi değil.
     */
    başlangıçSağlığı: z.number(),
    seviyeBaşınaSağlık: z.number(),
    birincilKabiliyet: z.array(kabiliyet),
    kurtarmaYeterlilikleri: z.array(kabiliyet),
    zırhYeterlilikleri: z.array(zırhTürü),
    silahYeterlilikleri: çokDilliMetin,
    büyüKabiliyeti: kabiliyet.nullable(),
    altSınıfSeviyesi: z.number(),
    /**
     * Oyunun karakter yaratımında bu sınıf için önerdiği kabiliyet dağıtımı
     * (karar 55). Puan alım sisteminin çıktısıdır; ırk ve geçmişten gelen
     * +2/+1 buna **eklenir**, burada yer almaz.
     */
    önerilenDağıtım: z
      .object({
        güç: z.number(),
        çeviklik: z.number(),
        dayanıklılık: z.number(),
        zeka: z.number(),
        bilgelik: z.number(),
        karizma: z.number(),
      })
      .nullable(),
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
     * kaydındaki `büyüKabiliyeti` bu durumda `null`'dır ve alt sınıf onu
     * geçersiz kılar.
     */
    büyüKabiliyeti: kabiliyet.nullable(),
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
        /*
         * `AddSpells` ile doğrudan verilen büyünün ve sınıf hareketinin
         * kaydı. Seçim listelerindeki bağla aynı kural (karar 57): üretici
         * çözer, bileşen ada bakmaz. Pasif özelliklerde ikisi de `null`dır.
         */
        hedefBüyü: reference("büyüler").nullable(),
        hedefHareket: reference("sınıfHareketleri").nullable(),
        /**
         * Açıklamanın **içinde** geçen büyü adları. Sehhar'ın Derin Pakt'ı
         * üç büyü sayar ve okuyucu onları arayarak bulmak zorunda kalıyordu.
         *
         * Hangi kelimenin hangi büyü olduğunu oyun kendisi söyler: ham metin
         * `<LSTag Type="Spell" Tooltip="Target_Haste">` taşır. Bağ o etiketten
         * kurulur, ada bakarak değil (karar 57). `metin` alanı etiketin
         * kapsadığı görünen sözcüktür ve dile göre değişir.
         */
        açıklamaBağları: z
          .array(z.object({ metin: çokDilliMetin, büyü: reference("büyüler") }))
          .default([]),
        seçenekler: seçenekListesi,
      }),
    ),
    büyüHaneleri: z.array(z.number()).nullable(),
    kaynaklar: z.array(z.object({ ad: çokDilliMetin, toplam: z.number() })).nullable(),
  }),
);

/**
 * Tanrılar. Ruhban karakter yaratımında 1. seviyede bir tanrı seçer, bu
 * yüzden yaratım verisinin parçasıdırlar (karar 55).
 *
 * `artıEksi` taşımazlar: tanrı seçiminin mekanik bir avantajı yoktur, seçim
 * hikâye ve diyalog düzeyinde sonuç doğurur. Detay sayfaları da yoktur —
 * kayıt yalnızca ad ve açıklama taşır, ikisi de liste sayfasına sığar.
 */
const tanrılar = koleksiyon("Gods", z.object({ ...sayfalıTaban }));

/**
 * On sekiz yetenek. Rehberde yalnızca bir enum değeriydi; "4 yetenek seç"
 * satırındaki adlar hiçbir yere gitmiyordu (karar 70).
 *
 * Üç alanın üçü de oyundan gelir: ad `.loca`'dan, açıklama karakter
 * sayfasının XAML'ından, `kabiliyet` ise `GLO_Skillchecks.txt`'teki
 * `DB_GLO_Skillcheck_DefaultAbility` satırından.
 *
 * Kayıt kimlikleri `yetenek` enum'unun değerleriyle **birebir aynıdır**;
 * geçmişlerin `yetenekYeterlilikleri` alanı böylece ada bakmadan eşleşir.
 */
const yetenekler = koleksiyon(
  "Skills",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    kabiliyet,
  }),
);

/**
 * Sınıf hareketleri — oyunun terimiyle "Class Actions" (karar 63).
 *
 * Motor bunları büyü olarak tanımlar ve büyü listelerinde tutar ama `IsSpell`
 * bayrağı taşımazlar (karar 58): Vahşi Suret formları, Savaş Ustası
 * manevraları, Channel Divinity, Kurnaz Aksiyon, Dört Element disiplinleri.
 *
 * Büyü şemasının `seviye` ve `okul` alanlarını taşımazlar — 182 kaydın
 * yalnızca 15'inde okul, 3'ünde seviye var ve ikisi de anlamlı değil. Ayırt
 * edici olan **harcadıkları kaynaktır**: Ki puanı, Vahşi Suret hakkı, Düstur
 * Gücü, Üstünlük Zarı.
 *
 * `artıEksi` taşımazlar. Tanrılarla aynı gerekçe (karar 55): kayıt ad,
 * açıklama ve iki mekanik alandan ibarettir ve detay sayfası yoktur; 182
 * kayda yorum yazmak Faz 8'in yükünü ikiye katlar, karşılığında kazanılan
 * şey sınıf sayfasında zaten söylenmiş olur.
 */
const sınıfHareketleri = koleksiyon(
  "ClassActions",
  z.object({
    ...sayfalıTaban,
    /** Aksiyon türü. 13 harekette yoktur — pasif tetiklenir ya da bedelsizdir. */
    kullanımSüresi: kullanımSüresi.nullable(),
    /**
     * Harcanan kaynak, oyunun kendi adıyla ("Ki Puanı", "Vahşi Suret").
     * Seviye kayıtlarındaki `kaynaklar` alanıyla aynı sözlükten gelir.
     */
    kaynak: çokDilliMetin.nullable(),
    /**
     * Hareketi veren sınıf ve alt sınıflar. İkisi ayrı tutulur çünkü veri bu
     * çözünürlükte: Dört Element Ekolü'nün 18 hareketi Keşiş'in altında
     * eritilirse hangi ekole ait oldukları kaybolur.
     */
    sınıflar: z.array(reference("sınıflar")),
    altSınıflar: z.array(reference("altSınıflar")),
  }),
);

/**
 * Irk hareketleri — ejder nefesi, Astral Kültür, Duergar'ın Büyüt'ü (karar 71).
 *
 * Ayrı koleksiyondur çünkü hiçbirinin `seviye` ve `okul` alanı yoktur (büyü
 * olamazlar, karar 61) ve hiçbiri bir sınıfa ait değildir (`sınıfHareketleri`
 * tanımı sınıfa aittir, karar 63). Kaynak türü kayıt türünden okunur.
 *
 * Irkların verdiği her kayıt buraya girmez: 24 kaydın 15'i gerçek büyüdür ve
 * büyü koleksiyonunda durur; ırk sayfası onlara bağlanır.
 */
const ırkHareketleri = koleksiyon(
  "RaceActions",
  z.object({
    ...sayfalıTaban,
    kullanımSüresi: kullanımSüresi.nullable(),
    tazelenme: tazelenme.nullable(),
    hasarTürleri: z.array(hasarTürü),
    /** Hareketi veren ırk ve alt ırklar; tek koleksiyonda toplanırlar. */
    ırklar: z.array(reference("ırklar")),
  }),
);

const marifetler = koleksiyon(
  "Feats",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    /*
     * Oyunun `Requirements` alanından çözülür (karar 54). `nasılAlınır`
     * kaldırıldı: marifet edinme kuralı bütün marifetlerde aynıdır
     * (4., 8., 12. seviye; Dövüşçü ayrıca 6., Düzenbaz ayrıca 10.) ve
     * kayıt başına tekrarlanacak bir bilgi değildir — liste sayfasında durur.
     */
    gereklilikler: çokDilliMetin,
    kabiliyetPuanıVerir: z.boolean(),
    tekrarlanabilir: z.boolean(),
    /** Marifetin seçtirdikleri: hangi listeden kaç tane (karar 54). */
    seçimler: z.array(z.object({ ad: çokDilliMetin, seçenekler: z.array(çokDilliMetin) })),
    /**
     * Marifetler arası **mekanik** bağ; betik üretir. Zırh zinciri oyunun
     * `Requirements` alanından, aynı marifetin sınıfa göre değişen biçimleri
     * ortak ad önekinden çıkarılır.
     *
     * `ilişkiler` alanından ayrıdır ve olmalıdır: orası insanın yazdığı
     * editoryal bağı taşır (marifet ↔ eşya, marifet ↔ büyü) ve betik ona
     * dokunmaz (karar 28a).
     */
    aile: z.array(
      z.object({
        marifet: reference("marifetler"),
        bağ: z.enum(["önkoşul", "açar", "kardeş"]),
      }),
    ),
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
    /**
     * Büyünün verdiği hasar türleri; hasar vermeyen büyülerde boş dizi.
     *
     * Tek değer yetmiyordu: Hadar'ın Açlığı soğuk ve asit, Ruh Muhafızlar
     * ışıltı ve çürüme, Yıkıcı Dalga ses ve ışıltı verir. Karar 59'un hasar
     * türü filtresi de diziyle doğal çalışır — çift hasarlı büyü iki filtreye
     * birden düşer.
     */
    hasarTürleri: z.array(hasarTürü),
    /** Oyunun terimi **Kurtarma Atışı**'dır; "kurtarma zarı" bizim uydurmamızdı. */
    kurtarmaAtışı: kabiliyet.nullable(),
    /**
     * Kurtarma atışı başarılı olursa ne olur.
     *
     * Kurtarma atışını söyleyip sonucunu söylememek yarım bilgidir. Kurtarma
     * atışı olan 95 büyünün 27'sinde başarı etkiyi tamamen engellemez —
     * "hedef yine de hasarın yarısını alır". Kalan 68'de engeller ve alan
     * `null` kalır (karar 62).
     */
    kurtarmaBaşarısı: çokDilliMetin.nullable(),
    üstSeviyeEtkisi: çokDilliMetin.nullable(),
    /**
     * Oyunun tooltip'inde ana açıklamanın altında duran ek kural notu:
     * "Bu büyüyü Susturulmuşken de yapabilirsin", "Bu etki Zırhsız Savunma
     * ile istiflenmez". 43 büyüde dolu (karar 62).
     */
    ekKural: çokDilliMetin.nullable(),
    /**
     * Doğuştan gelen biçimin türetildiği büyü (karar 60).
     *
     * Drow'un Peri Ateşi, githyanki'nin Büyücü Eli, tieflingin Alevli Kılıcı:
     * oyun bunları ana büyüden `using` ile türetir ama **kendi adlarını**
     * verir. Ayrı kayıtlardır; bu alan aralarındaki bağı taşır ki sayfa
     * "şu büyünün doğuştan biçimi" diyebilsin.
     *
     * Ana büyülerde ve adı ana kayıtla aynı olan varyantlarda `null`'dır —
     * ikinciler zaten tek kayda birleşir.
     */
    anaBüyü: reference("büyüler").nullable(),
    sınıflar: z.array(reference("sınıflar")),
    nasılAlınır: çokDilliMetin,
    gereklilikler: çokDilliMetin,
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
    gereklilikler: çokDilliMetin,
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
    gereklilikler: çokDilliMetin,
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
    yaratıkTürü,
    karanlıkGörüş: z.number().nullable(),
    özellikler: z.array(
      z.object({
        ad: çokDilliMetin,
        açıklama: çokDilliMetin,
        /* Irk özellikleri tek seferde gelmez: Drow'un Karanlık'ı 5. seviyededir. */
        seviye: z.number().min(1).max(12),
        /*
         * Özellik bir kayda karşılık geliyorsa bağı üretici çözer (karar 57).
         * Irkların verdiği 24 kaydın 15'i gerçek büyüdür, 9'u ırk hareketidir;
         * ikisi ayrı alan çünkü `reference()` tek koleksiyon hedefler. Pasiften
         * gelen özelliklerde ikisi de `null`'dur — gidecek sayfaları yoktur.
         */
        hedefBüyü: reference("büyüler").nullable().default(null),
        hedefIrkHareketi: reference("ırkHareketleri").nullable().default(null),
        /*
         * "1 bazbüyü seç" bir kazanım değil seçimdir ve oyunun bu özellik
         * için açıklaması yoktur; hangi on altıdan seçileceğini söylemeyen
         * satır okuyucuya hiçbir şey vermiyordu.
         */
        seçenekler: seçenekListesi,
      }),
    ),
    hikâyeyeÖzgü: z.boolean(),
    gereklilikler: çokDilliMetin,
  }),
);

const geçmişler = koleksiyon(
  "Backgrounds",
  z.object({
    ...sayfalıTaban,
    ...artıEksi,
    yetenekYeterlilikleri: z.array(yetenek),
    /**
     * `ödülSeviyesi` oyunun `RewardLevel` alanıdır ve 2–12 arasında değişir.
     * Temel geçmişlerin her biri 42–47 hedef taşır; seviyeye göre gruplamadan
     * liste okunmaz hâle gelir.
     */
    ilhamHedefleri: z.array(
      z.object({
        ad: çokDilliMetin,
        açıklama: çokDilliMetin,
        /*
         * Hedefin yapılabildiği Act. Oyun verisinde doğrudan yazmaz; hikâye
         * betiğindeki kayıt adı ve kaydın bulunduğu dosyadan birlikte okunur.
         * `genel` her yerde yapılabilenler, `uygulanmamış` ise tanımlı olduğu
         * hâlde hiçbir betikte kaydı olmayan ve bu yüzden oyunda hiç
         * tetiklenemeyen dört hedeftir (karar 53).
         */
        act: z.enum(["act1", "act2", "act3", "genel", "uygulanmamış"]),
        /* Hedefin verdiği tecrübe puanı. İlham puanı her hedefte 1'dir. */
        tecrübePuanı: z.number().nullable(),
      }),
    ),
    hikâyeyeÖzgü: z.boolean(),
    gereklilikler: çokDilliMetin,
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
    benzersizÖzellik: z.object({ ad: çokDilliMetin, açıklama: çokDilliMetin }).nullable(),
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
    anahtarMarifetler: z.array(reference("marifetler")),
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
    gereklilikler: çokDilliMetin,
  }),
);

// #endregion

export const rehberKoleksiyonları = {
  rehberler,
  sınıflar,
  altSınıflar,
  seviyeKayıtları,
  marifetler,
  büyüler,
  sınıfHareketleri,
  eşyalar,
  güçlendirmeler,
  ırklar,
  geçmişler,
  tanrılar,
  yetenekler,
  ırkHareketleri,
  originKarakterler,
  buildÖnerileri,
  başarımlar,
};
