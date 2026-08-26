import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  statKayıtları,
  tanıtıcı,
  yerTutucuVarMı,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
  kaydıBirleştir,
  budamaRaporuMetni,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Irk ve alt ırk kayıtlarını oyun verisinden üretir.
 *
 * Karar 28a gereği yalnızca betiğin sahibi olduğu alanlar yazılır; elle
 * yazılmış yorumlar korunur. Kaynak eşlemesi Documentation/Decisions/VeriŞeması.md
 * içindedir.
 *
 * Çalıştırma: node src/BG3/Scripts/ırkÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

// #region Eşleme tabloları

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

/**
 * Oynanabilir ırkın ölçütü `ProgressionTableUUID` alanının varlığıdır.
 *
 * `Races.lsx` 156 `Race` düğümü taşır; çoğu NPC türüdür (Goblin, Gnol,
 * Harpi). İlerleme tablosu yalnızca karakterin seviye atlayabildiği ırklarda
 * bulunur ve ölçüt 41 kaydı geçirir — karakter oluşturma listesinin birebir
 * kendisi. Yanlış pozitif yoktur.
 */

/**
 * Oyunun "küçük insansı" etiketinin kimliği. Etiketin kendi açıklaması
 * `Is a small humanoid.` der, yani doğrudan boyut kategorisidir.
 *
 * Ham veride açık bir `Size` alanı YOKTUR — ne `Races.lsx`'te, ne
 * `Character.txt`'te, ne ilerleme kayıtlarında. Bu etiket elimizdeki tek
 * sinyaldir ve tam üç ırkı ayırır: Cüce, Gnom, Buçukluk.
 *
 * Etiketler ikili `.lsf` dosyalarında durur ve hat onları çevirmez. Tek bir
 * alan için 1104 dosyalık bir çeviri adımı eklemek yerine kimlik burada
 * sabittir. Faz 6 eşya etiketleri için geniş çözüm gerekirse çevirici o zaman
 * hatta eklenir ve bu sabit kaldırılır.
 */
const KÜÇÜK_BOYUT_ETİKETİ = "50e7beca-4e90-43cd-b7c5-c235e236077f";

// #endregion

// #region Kaynak okuma

/** Büyü tanımları dokuz dosyaya bölünmüştür; hepsi taranır. */
const BÜYÜ_DOSYALARI = [
  "Spell_Target.txt",
  "Spell_Projectile.txt",
  "Spell_ProjectileStrike.txt",
  "Spell_Shout.txt",
  "Spell_Zone.txt",
  "Spell_Throw.txt",
  "Spell_Teleportation.txt",
  "Spell_Rush.txt",
  "Spell_Wall.txt",
];

const çeviri = çeviriDeposu();
const pasifTanımları = statKayıtları("Passive.txt");
const büyüOkuyucuları = BÜYÜ_DOSYALARI.map((dosya) => statKayıtları(dosya));
const tooltip = tooltipÇözücüsü(çeviri);

/** Büyü adı dokuz dosyanın herhangi birinde olabilir; hepsine sırayla sorulur. */
function büyüAlanı(büyüAdı, alanAdı) {
  for (const okuyucu of büyüOkuyucuları) {
    if (!okuyucu.varMı(büyüAdı)) continue;
    const değer = okuyucu.alan(büyüAdı, alanAdı);
    if (değer !== null) return değer;
  }
  return null;
}

/**
 * `Tags` çocukları `kendiGövdesi` sınırının dışında kalır — o sınır ilk
 * `</node>` etiketinde kapanır ve bu, ilk çocuk düğümün sonudur. Etiketleri
 * okumak için gövde bir sonraki `Race` düğümüne kadar dilimlenir.
 */
function kendiEtiketleri(gövde) {
  const sonraki = gövde.indexOf('<node id="Race">');
  const bölüm = sonraki === -1 ? gövde : gövde.slice(0, sonraki);
  return [...bölüm.matchAll(/<node id="Tags">\s*<attribute id="Object"[^>]*value="([^"]+)"/g)].map(
    (eş) => eş[1],
  );
}

const tümIrklar = birleşikLsxKayıtları("Races/Races.lsx", "Race", ({ gövde, kendiGövdesi }) => ({
  kimlik: öznitelik(kendiGövdesi, "UUID"),
  oyunAdı: öznitelik(kendiGövdesi, "Name"),
  üstKimlik: öznitelik(kendiGövdesi, "ParentGuid"),
  ilerlemeTablosu: öznitelik(kendiGövdesi, "ProgressionTableUUID"),
  adTanıtıcısı: tanıtıcı(kendiGövdesi, "DisplayName"),
  açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
  etiketler: kendiEtiketleri(gövde),
}));

/**
 * Astarion'un vampirliği açığa çıkmadan önceki gizlenme durumu. Oyunda
 * görünen adı birebir "Yüce Elf"tir ve Yüce Elf'in çocuğu olarak durur —
 * yani rehberde ikinci bir "Yüce Elf" sayfası açardı. Ayrı bir ırk değil,
 * aynı ırkın maskesidir; açığa çıkmış hâli (`UndeadHighElfRevealed`,
 * "Vampir") kayıtta kalır.
 */
const GİZLENME_KAYDI = "UndeadHighElfHidden";

const ırklar = tümIrklar.filter((ırk) => ırk.ilerlemeTablosu && ırk.oyunAdı !== GİZLENME_KAYDI);
const kimliğeGöre = new Map(ırklar.map((ırk) => [ırk.kimlik, ırk]));

const ilerlemeler = birleşikLsxKayıtları(
  "Progressions/Progressions.lsx",
  "Progression",
  ({ kendiGövdesi }) => ({
    kimlik: öznitelik(kendiGövdesi, "UUID"),
    tablo: öznitelik(kendiGövdesi, "TableUUID"),
    // Irklar özelliklerini tek seferde vermez: Drow'un Peri Ateşi 3.,
    // Karanlık 5. seviyede gelir. Seviye okunmazsa hepsi 1. seviyedeymiş
    // gibi görünür ve oyuncu elinde olmayan bir büyüye güvenir.
    seviye: Number(öznitelik(kendiGövdesi, "Level") ?? 1),
    boosts: öznitelik(kendiGövdesi, "Boosts") ?? "",
    pasifler: öznitelik(kendiGövdesi, "PassivesAdded") ?? "",
    seçimler: `${öznitelik(kendiGövdesi, "Selectors") ?? ""};${
      öznitelik(kendiGövdesi, "AddSpells") ?? ""
    }`,
  }),
);

/** İlerleme kaydı kimliği → ait olduğu tablo. Açıklamalar buradan ırka bağlanır. */
const ilerlemeninTablosu = new Map(ilerlemeler.map((kayıt) => [kayıt.kimlik, kayıt.tablo]));

/**
 * Oyunun boost olarak verdiği ama adlandırdığı özellikler. Orman Elfi'nin
 * "Yabanın Maskesi" gizlilik yeterliliğidir, Cüce'nin "Cüce Dayanıklılığı"
 * zehir direncidir — ikisi de `PassivesAdded` listesinde YOKTUR ve yalnızca
 * bu dosyada adlandırılır. Bakılmazsa on ırk sayfası özelliksiz kalır.
 */
const ilerlemeAçıklamaları = birleşikLsxKayıtları(
  "Progressions/ProgressionDescriptions.lsx",
  "ProgressionDescription",
  ({ kendiGövdesi }) => ({
    kimlik: öznitelik(kendiGövdesi, "UUID"),
    ilerleme: öznitelik(kendiGövdesi, "ProgressionId"),
    ilerlemeTablosu: öznitelik(kendiGövdesi, "ProgressionTableId"),
    eşleşme: öznitelik(kendiGövdesi, "ExactMatch"),
    gizli: öznitelik(kendiGövdesi, "Hidden") === "true",
    adTanıtıcısı: tanıtıcı(kendiGövdesi, "DisplayName"),
    açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
  }),
);

/**
 * Açıklamalar bir boost ifadesine ad verir ve **üç ayrı kapsamda** bağlanır:
 *
 *   `ProgressionId`      — tek bir ilerleme kaydına     (41 açıklama)
 *   `ProgressionTableId` — bütün ilerleme tablosuna     (188 açıklama)
 *   ikisi de yok         — ifadeyi nerede görürse       (182 açıklama)
 *
 * Üretici uzun süre yalnızca ilkini okudu ve 411 açıklamanın 370'ini
 * düşürdü. Altın Cüce'nin Cüce Dayanıklılığı tabloya, Orman Elfi'nin Çabuk
 * Ayaklar'ı ise hiçbir şeye bağlı değildi; ikisi de sayfada görünmüyordu.
 *
 * Eşleşme dar kapsamdan geniş kapsama doğru aranır: kayıt, sonra tablo,
 * sonra genel. Boşluk yazımı katmanlar arasında tutarsızdır
 * (`ActionResource(Movement, 10.5, 0)` ve `ActionResource(Movement,10.5,0)`
 * aynı şeydir), bu yüzden karşılaştırma boşluksuz yapılır.
 */
function ifadeAnahtarı(ifade) {
  return (ifade ?? "").replace(/\s+/g, "");
}

const kayıdaBağlıAçıklamalar = new Map();
const tabloyaBağlıAçıklamalar = new Map();
const genelAçıklamalar = new Map();

for (const açıklama of ilerlemeAçıklamaları) {
  const anahtar = ifadeAnahtarı(açıklama.eşleşme);
  if (!anahtar) continue;

  if (açıklama.ilerleme) kayıdaBağlıAçıklamalar.set(`${açıklama.ilerleme}|${anahtar}`, açıklama);
  else if (açıklama.ilerlemeTablosu)
    tabloyaBağlıAçıklamalar.set(`${açıklama.ilerlemeTablosu}|${anahtar}`, açıklama);
  else if (!genelAçıklamalar.has(anahtar)) genelAçıklamalar.set(anahtar, açıklama);
}

function açıklamaBul(kayıt, boost) {
  const anahtar = ifadeAnahtarı(boost);
  return (
    kayıdaBağlıAçıklamalar.get(`${kayıt.kimlik}|${anahtar}`) ??
    tabloyaBağlıAçıklamalar.get(`${kayıt.tablo}|${anahtar}`) ??
    genelAçıklamalar.get(anahtar) ??
    null
  );
}

/** Büyü listesi kimliği → içindeki büyü adları. */
const büyüListeleri = new Map(
  birleşikLsxKayıtları("Lists/SpellLists.lsx", "SpellList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    büyüler: (öznitelik(gövde, "Spells") ?? "").split(";").filter(Boolean),
  })).map((liste) => [liste.kimlik, liste.büyüler]),
);

const tablonunKayıtları = new Map();
for (const kayıt of ilerlemeler) {
  if (!tablonunKayıtları.has(kayıt.tablo)) tablonunKayıtları.set(kayıt.tablo, []);
  tablonunKayıtları.get(kayıt.tablo).push(kayıt);
}

// #endregion

// #region Soy ağacı

/** Üst ırk listedeyse alt ırktır; değilse (oyunun tür kimliğidir) kök ırktır. */
function üstIrkı(ırk) {
  const üst = kimliğeGöre.get(ırk.üstKimlik);
  return üst && üst.kimlik !== ırk.kimlik ? üst : null;
}

/** Irkın kendisiyle başlayan, köke kadar giden zincir. */
function soyZinciri(ırk) {
  const zincir = [];
  let aday = ırk;
  while (aday && !zincir.includes(aday)) {
    zincir.push(aday);
    aday = üstIrkı(aday);
  }
  return zincir;
}

/**
 * Karakter oluşturmada seçilemeyen ırklar. Ölçüt yapısaldır: alt ırkın alt
 * ırkı olan kayıt hikâyeye özgüdür.
 *
 * Oyunun tek örneği Astarion'un vampir ırkıdır — `UndeadHighElfHidden` ve
 * `UndeadHighElfRevealed`, ikisi de Yüce Elf'in çocuğudur. İlkinin görünen
 * adı Yüce Elf'inkiyle birebir aynıdır; kimlik üst ırkla öneklendiği için
 * çakışmaz.
 */
function hikâyeyeÖzgüMü(ırk) {
  const üst = üstIrkı(ırk);
  return üst !== null && üstIrkı(üst) !== null;
}

// #endregion

// #region Alan çıkarımı

/**
 * Hareket hızı metre cinsindendir ve **toplanır**: kök ırk `9`, Orman Elfi
 * kendi kaydında `1.5` ekler ve `10.5` olur. `ActionResourceOverride` ile
 * karıştırılmamalıdır — o değeri artırmaz, atar.
 */
function hız(ırk) {
  let toplam = 0;
  for (const ata of soyZinciri(ırk))
    for (const kayıt of tablonunKayıtları.get(ata.ilerlemeTablosu) ?? [])
      for (const eş of kayıt.boosts.matchAll(/ActionResource\(Movement,([\d.]+)/g))
        toplam += Number(eş[1]);
  return Math.round(toplam * 10) / 10;
}

/**
 * Etiketi taşıdığı hâlde Küçük OLMAYAN soy. Cüce oyunda **Orta** boyuttur;
 * kısa boylu ve yavaştır ama boyut kategorisi Orta'dır ve büyütme, taşınma,
 * kavrama gibi mekanikler buna göre işler.
 *
 * Etiket boyut kategorisini değil bedenin kısalığını işaretler — 7.5 m adımın
 * kaynağı da odur. Ham veride `Size` alanı hiç yoktur ve Cüce'yi Gnom'dan
 * ayıran ikinci bir etiket de yoktur; bu yüzden istisna elle yazılır.
 */
const KÜÇÜK_SAYILMAYAN_SOY = "Dwarf";

/**
 * Boyut soy zincirinden **miras alınır**. Küçük boyut etiketi yalnızca kök
 * ırkta durur; Altın Cüce kendi düğümünde taşımaz ama Cüce'nin çocuğudur.
 * Yalnızca ırkın kendi etiketlerine bakmak sekiz alt ırkı yanlış boyutta
 * gösteriyordu.
 */
function boyut(ırk) {
  const zincir = soyZinciri(ırk);
  if (zincir.some((ata) => ata.oyunAdı === KÜÇÜK_SAYILMAYAN_SOY)) return "orta";

  const küçük = zincir.some((ata) => ata.etiketler.includes(KÜÇÜK_BOYUT_ETİKETİ));
  return küçük ? "küçük" : "orta";
}

/** Irkın ve atalarının eklediği tüm pasiflerin adları. */
function soyunPasifleri(ırk) {
  const adlar = [];
  for (const ata of soyZinciri(ırk))
    for (const kayıt of tablonunKayıtları.get(ata.ilerlemeTablosu) ?? [])
      for (const ad of kayıt.pasifler
        .split(";")
        .map((p) => p.trim())
        .filter(Boolean))
        if (!adlar.includes(ad)) adlar.push(ad);
  return adlar;
}

/**
 * Karanlık görüş bir boost değil pasiftir: `Darkvision` 12 m,
 * `SuperiorDarkvision` 24 m verir. Değer pasifin kendi `Boosts` alanındaki
 * `DarkvisionRangeMin(n)` ifadesinden okunur, ada bakılarak tahmin edilmez.
 */
function karanlıkGörüş(ırk) {
  let enİyi = null;
  for (const pasifAdı of soyunPasifleri(ırk)) {
    const boosts = pasifTanımları.alan(pasifAdı, "Boosts") ?? "";
    const eş = boosts.match(/DarkvisionRangeMin\((\d+)\)/);
    if (eş) enİyi = Math.max(enİyi ?? 0, Number(eş[1]));
  }
  return enİyi;
}

/** Pasif adından iki dilli `{ ad, açıklama }`; gösterilemiyorsa `null`. */
function özellikMetni(pasifAdı) {
  const parametreler = pasifTanımları.alan(pasifAdı, "DescriptionParams");
  const ad = tooltip.metin(pasifTanımları.alan(pasifAdı, "DisplayName"), pasifAdı, parametreler);
  if (!ad) return null;

  const açıklama = tooltip.metin(
    pasifTanımları.alan(pasifAdı, "Description"),
    pasifAdı,
    parametreler,
  );
  return {
    ad: { tr: ad.tr, en: ad.en },
    açıklama: açıklama ?? { tr: "", en: "" },
  };
}

/** Büyü adından iki dilli `{ ad, açıklama }`; çözülemiyorsa `null`. */
function büyüMetni(büyüAdı) {
  const parametreler = büyüAlanı(büyüAdı, "DescriptionParams");
  const ad = tooltip.metin(büyüAlanı(büyüAdı, "DisplayName"), büyüAdı, parametreler);
  if (!ad) return null;

  const açıklama = tooltip.metin(büyüAlanı(büyüAdı, "Description"), büyüAdı, parametreler);
  return {
    ad: { tr: ad.tr, en: ad.en },
    açıklama: açıklama ?? { tr: "", en: "" },
  };
}

/**
 * Listedeki büyülerin hepsi sıfırıncı seviyeyse liste bazbüyü listesidir.
 * "1 büyü seç" ile "1 bazbüyü seç" oyuncu için ayrı şeylerdir; terimler
 * oyunun resmî çevirisinden gelir.
 */
function bazbüyüListesiMi(listeKimliği) {
  const büyüler = büyüListeleri.get(listeKimliği) ?? [];
  let bilinen = 0;
  for (const büyü of büyüler) {
    const seviye = büyüAlanı(büyü, "Level");
    if (seviye === null) continue;
    if (Number(seviye) !== 0) return false;
    bilinen += 1;
  }
  return bilinen > 0;
}

/**
 * `SelectSpells(liste, adet, …)` bir kazanım değil **seçim**tir: Yüce Elf'in
 * sihirbaz bazbüyüsü böyle verilir. Tek bir büyüye karşılık gelmediği için
 * pasif gibi çözülemez; seçimin kendisi özellik olarak yazılır.
 */
function seçimÖzelliği(argümanlar) {
  const adet = Number((argümanlar[1] ?? "").trim());
  if (!Number.isFinite(adet) || adet < 1) return null;

  const bazbüyü = bazbüyüListesiMi((argümanlar[0] ?? "").trim());
  const tekil = bazbüyü ? "cantrip" : "spell";
  return {
    ad: {
      tr: `${adet} ${bazbüyü ? "bazbüyü" : "büyü"} seç`,
      en: `Choose ${adet} ${adet === 1 ? tekil : `${tekil}s`}`,
    },
    açıklama: { tr: "", en: "" },
  };
}

/** Çözülemeyen seçiciler rapor edilir; sessizce düşürülmezler. */
const çözülemeyenSeçiciler = new Set();

/**
 * Irk özellikleri iki yoldan gelir ve yalnızca birine bakmak yarısını
 * kaybettirir:
 *
 *   `PassivesAdded` — Elf'in Peri Soyu gibi kalıcı pasifler
 *   `AddSpells(listeUUID, …)` — Ejderdoğan'ın nefes silahı, Tiefling'in
 *                               Cehennemî Azarı gibi kazanılan büyüler
 *
 * `SelectSpells(…)` ise kazanım değil **seçim** yönergesidir ve seçimin
 * kendisi özellik olarak yazılır — bkz. `seçimÖzelliği`. Yüce Elf'in tek
 * ayırt edici özelliği budur; atlanınca sayfası boş görünüyordu.
 *
 * Alt ırk yalnızca KENDİ eklediklerini gösterir; kökünkiler kök sayfasındadır.
 */
function özellikler(ırk) {
  const toplanan = [];
  const ekle = (özellik, seviye) => {
    if (özellik) toplanan.push({ ...özellik, seviye });
  };

  for (const kayıt of tablonunKayıtları.get(ırk.ilerlemeTablosu) ?? []) {
    for (const ad of kayıt.pasifler
      .split(";")
      .map((p) => p.trim())
      .filter(Boolean))
      ekle(özellikMetni(ad), kayıt.seviye);

    for (const eş of kayıt.seçimler.matchAll(/AddSpells\(([0-9a-f-]{36})/g))
      for (const ad of büyüListeleri.get(eş[1]) ?? []) ekle(büyüMetni(ad), kayıt.seviye);

    for (const eş of kayıt.seçimler.matchAll(
      /(SelectSpells|SelectSkills|SelectPassives)\(([^)]*)\)/g,
    )) {
      if (eş[1] === "SelectSpells") {
        const özellik = seçimÖzelliği(eş[2].split(","));
        if (özellik) {
          ekle(özellik, kayıt.seviye);
          continue;
        }
      }
      çözülemeyenSeçiciler.add(`${ırk.oyunAdı}: ${eş[1]}`);
    }
  }

  for (const { özellik, seviye } of açıklamaÖzellikleri(ırk)) ekle(özellik, seviye);

  /*
   * Aynı özellik iki kaynaktan gelebilir: Elf'in Peri Soyu hem `FeyAncestry`
   * pasifidir hem ilerleme açıklamasıdır. Ada göre teklenir; en erken seviye
   * kalır çünkü oyuncu onu ilk orada kazanır.
   */
  const görülen = new Map();
  for (const özellik of toplanan) {
    const varOlan = görülen.get(özellik.ad.tr);
    if (!varOlan || özellik.seviye < varOlan.seviye) görülen.set(özellik.ad.tr, özellik);
  }

  return [...görülen.values()].sort((a, b) => a.seviye - b.seviye);
}

/**
 * Sayfada zaten kendi alanı olan boost'lar özellik listesine girmez: hız ve
 * karanlık görüş üstte birer değer olarak durur.
 *
 * Eleme yalnızca **genel kapsamda** eşleşenlere uygulanır. Oyun temel hızı
 * `ActionResource(Movement,9,0)` gibi bağsız bir açıklamayla adlandırır ve o
 * bilgi sayfada zaten vardır; ama Orman Elfi'nin `ActionResource(Movement,
 * 1.5, 0)` artışı **Çabuk Ayaklar** adlı gerçek bir ırk özelliğidir. İkisini
 * boost kalıbına bakarak ayırmak mümkün değil — ayıran şey kapsamdır.
 */
const HAREKET_BOOSTU = /^ActionResource\(\s*Movement\s*,\s*([\d.]+)/;
const KARANLIK_GÖRÜŞ_BOOSTU = /^DarkvisionRangeMin\(/;

/**
 * Bu boost sayfada zaten bir alan olarak görünüyor mu?
 *
 * Karanlık görüş her zaman görünür. Hareket ise **yalnızca değer ırkın toplam
 * hızına eşitse** — o zaman boost hızın kendisidir ve üstteki alanı tekrarlar.
 * Küçük bir artışsa adı olan bir özelliktir: Orman Elfi'nin `Movement,1.5`
 * artışı **Çabuk Ayaklar**'dır ve gösterilmelidir.
 */
function alanOlarakGörünüyorMu(boost, toplamHız) {
  if (KARANLIK_GÖRÜŞ_BOOSTU.test(boost)) return true;

  const eş = boost.match(HAREKET_BOOSTU);
  return eş !== null && Number(eş[1]) === toplamHız;
}

/** Yer tutucu taşıyan açıklamalar; çalışma anında dolduruldukları için atlanır. */
const yerTutuculuAçıklamalar = new Set();

/**
 * İlerleme açıklamalarından gelen özellikler. Gizli işaretliler oyuncuya
 * gösterilmez; yer tutucu taşıyanlar (`Her tur [3] hareket edebilirsin`)
 * çözülemez ve zaten `hız` alanında sayı olarak verilir.
 */
/**
 * Açıklamalardaki `[n]` yer tutucuları **eşleşen boost ifadesinden** dolar.
 * İndeksleme oyunun kendi verisinden okunarak doğrulandı:
 *
 *   `DarkvisionRangeMin(12)`        → "Karanlıkta [2]'ye kadar"   → [2] = 12
 *   `ActionResource(Movement,7.5,0)`→ "Her tur [3] hareket"       → [3] = 7.5
 *   `ActionResource(SpellSlot,2,1)` → "[3] adet [4]. Seviye"      → [3]=2, [4]=1
 *
 * Yani `[1]` işlevin adı, `[2]`'den itibaren argümanlardır.
 *
 * Çabuk Ayaklar bu yüzden açıklamasız görünüyordu: "Hareket Hızın [3] artar"
 * cümlesindeki `[3]`, `ActionResource(Movement,1.5,0)` ifadesindeki 1.5'tir.
 */
const METREYLE_YAZILAN = /^(ActionResource\(\s*Movement|DarkvisionRangeMin\()/;

function yerTutucularıDoldur(metin, boost) {
  const eş = boost.match(/^(\w+)\((.*)\)$/);
  if (!eş) return metin;

  const parçalar = [eş[1], ...eş[2].split(",").map((p) => p.trim())];
  const metreli = METREYLE_YAZILAN.test(boost);

  const doldur = (dil) =>
    dil.replace(/\[(\d+)\]/g, (bütün, sıra) => {
      const değer = parçalar[Number(sıra) - 1];
      if (değer === undefined) return bütün;
      return metreli && /^[\d.]+$/.test(değer) ? `${değer} m` : değer;
    });

  return { tr: doldur(metin.tr), en: doldur(metin.en) };
}

function açıklamaÖzellikleri(ırk) {
  const sonuç = [];
  const toplamHız = hız(ırk);

  for (const kayıt of tablonunKayıtları.get(ırk.ilerlemeTablosu) ?? []) {
    for (const boost of kayıt.boosts
      .split(";")
      .map((b) => b.trim())
      .filter(Boolean)) {
      if (alanOlarakGörünüyorMu(boost, toplamHız)) continue;

      const açıklama = açıklamaBul(kayıt, boost);
      if (!açıklama || açıklama.gizli) continue;

      const ad = çeviri.metin(açıklama.adTanıtıcısı);
      if (!ad) continue;

      const ham = çeviri.metin(açıklama.açıklamaTanıtıcısı);
      const gövde = ham ? yerTutucularıDoldur(ham, boost) : null;
      const kullanılır = gövde !== null && !yerTutucuVarMı(gövde.tr) && !yerTutucuVarMı(gövde.en);
      if (ham && !kullanılır) yerTutuculuAçıklamalar.add(`${ırk.oyunAdı}: ${ad.tr}`);

      sonuç.push({
        özellik: {
          ad: { tr: ad.tr, en: ad.en },
          açıklama: kullanılır ? { tr: gövde.tr, en: gövde.en } : { tr: "", en: "" },
        },
        seviye: kayıt.seviye,
      });
    }
  }
  return sonuç;
}

// #endregion

// #region Üretim

const kayıtKimlikleri = new Map();

/** İki kaydın aynı dosyaya düşmesi veriyi sessizce yer; üretim durur. */
function kimliğiKaydet(oyunKimliği, dosyaKimliği, oyunAdı) {
  for (const [varOlan, kimlik] of kayıtKimlikleri) {
    if (kimlik === dosyaKimliği && varOlan !== oyunKimliği) {
      throw new Error(`Kimlik çakışması: "${dosyaKimliği}" iki kayda birden düşüyor (${oyunAdı}).`);
    }
  }
  kayıtKimlikleri.set(oyunKimliği, dosyaKimliği);
}

/** Kök ırklar önce adlandırılır; alt ırk kimliği üstünün kimliğiyle öneklenir. */
const sıralı = [...ırklar].sort((a, b) => soyZinciri(a).length - soyZinciri(b).length);
const adsızlar = [];

for (const ırk of sıralı) {
  const ad = çeviri.metin(ırk.adTanıtıcısı);
  if (!ad) {
    adsızlar.push(ırk.oyunAdı);
    continue;
  }
  const üst = üstIrkı(ırk);
  const üstKimlik = üst ? kayıtKimlikleri.get(üst.kimlik) : null;
  if (üst && !üstKimlik) {
    adsızlar.push(ırk.oyunAdı);
    continue;
  }
  const kendi = kimliğeÇevir(ad.tr);
  kimliğiKaydet(ırk.kimlik, üstKimlik ? `${üstKimlik}-${kendi}` : kendi, ırk.oyunAdı);
}

const sayaç = boşSayaç();

for (const ırk of sıralı) {
  const kimlik = kayıtKimlikleri.get(ırk.kimlik);
  if (!kimlik) continue;

  const ad = çeviri.metin(ırk.adTanıtıcısı);
  const açıklama = çeviri.metin(ırk.açıklamaTanıtıcısı);
  const üst = üstIrkı(ırk);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimliğeÇevir(ad.tr), en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/${üst ? "alt-ırklar" : "ırklar"}/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    üstIrk: üst ? kayıtKimlikleri.get(üst.kimlik) : null,
    hız: hız(ırk),
    boyut: boyut(ırk),
    karanlıkGörüş: karanlıkGörüş(ırk),
    özellikler: özellikler(ırk),
    hikâyeyeÖzgü: hikâyeyeÖzgüMü(ırk),
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Races/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {
      özet: açıklama ? { tr: açıklama.tr, en: açıklama.en } : { tr: "", en: "" },
      gereklilikler: { tr: "", en: "" },
      ...boşYorumBlokları(),
    },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "üstIrk",
      "hız",
      "boyut",
      "karanlıkGörüş",
      "özellikler",
      "hikâyeyeÖzgü",
      "gereklilikler",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaç[durum] += 1;
}

// #endregion

// #region Rapor

const kökSayısı = ırklar.filter((ırk) => !üstIrkı(ırk)).length;
const hikâyeSayısı = ırklar.filter(hikâyeyeÖzgüMü).length;

console.log(`Irk: ${özet(sayaç)}`);
console.log(
  `  ${ırklar.length} kayıt — ${kökSayısı} kök, ` +
    `${ırklar.length - kökSayısı - hikâyeSayısı} alt ırk, ${hikâyeSayısı} hikâyeye özgü`,
);

const boyutsuz = ırklar.filter((ırk) => ırk.etiketler.length === 0);
if (boyutsuz.length > 0) {
  console.log(`\nEtiketi hiç olmayan ırk: ${boyutsuz.length}`);
  console.log(`  ${boyutsuz.map((ırk) => ırk.oyunAdı).join(", ")}`);
  console.log(`  Boyutları "orta" varsayıldı; sayfa gözden geçirmesinde doğrulanmalı.`);
}

if (adsızlar.length > 0) {
  console.log(`\nAdı çözülemediği için atlanan ırk: ${adsızlar.length}`);
  console.log(`  ${adsızlar.join(", ")}`);
}

const özelliksiz = ırklar
  .filter((ırk) => kayıtKimlikleri.has(ırk.kimlik) && özellikler(ırk).length === 0)
  .map((ırk) => kayıtKimlikleri.get(ırk.kimlik));
if (özelliksiz.length > 0) {
  console.log(`\nKendi özelliği olmayan ırk: ${özelliksiz.length}`);
  console.log(`  ${özelliksiz.join(", ")}`);
  console.log(
    `  Yalnızca boost veren alt ırklar beklenir; sayfa gözden geçirmesinde doğrulanmalı.`,
  );
}

if (yerTutuculuAçıklamalar.size > 0) {
  console.log(`\nYer tutucu taşıdığı için atlanan açıklama: ${yerTutuculuAçıklamalar.size}`);
  console.log(`  ${[...yerTutuculuAçıklamalar].join(", ")}`);
}

if (çözülemeyenSeçiciler.size > 0) {
  console.log(`\nÇözülemeyen seçici: ${çözülemeyenSeçiciler.size}`);
  console.log(`  ${[...çözülemeyenSeçiciler].join(", ")}`);
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);

// #endregion
