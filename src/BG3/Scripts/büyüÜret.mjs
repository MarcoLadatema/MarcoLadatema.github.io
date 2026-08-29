import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { büyüVerisi } from "./büyüVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
  budamaRaporuMetni,
  kaydıBirleştir,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Büyüleri oyun verisinden üretir.
 *
 * Bir kaydın büyü sayılması için **bir büyü listesinde geçmesi** gerekir.
 * Stats dosyalarında büyü biçiminde tutulan binlerce kayıt var — silah
 * saldırıları, yapay zekâ yardımcıları, canavar kabiliyetleri — ve bunları
 * alanlarına bakarak ayırt etmek güvenilir değil. Listeler oyunun kendi
 * "bunu biri öğrenebilir" beyanıdır.
 *
 * Çalıştırma: node src/BG3/Scripts/büyüÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

// #region Eşleme tabloları

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";
const EN_YÜKSEK_BÜYÜ_SEVİYESİ = 6;

/** Karşılıklar oyunun resmî çevirisinden doğrulanmıştır (karar 56). */
const OKULLAR = {
  Abjuration: "sakınma",
  Conjuration: "çağırma",
  Divination: "kehanet",
  Enchantment: "efsun",
  Evocation: "oluşturma",
  Illusion: "illüzyon",
  Necromancy: "ölüm-büyüsü",
  Transmutation: "dönüştürme",
};

const HASAR_TÜRLERİ = {
  Slashing: "kesme",
  Piercing: "delme",
  Bludgeoning: "ezme",
  Fire: "ateş",
  Cold: "soğuk",
  Lightning: "yıldırım",
  Acid: "asit",
  Poison: "zehir",
  Radiant: "ışıltı",
  Necrotic: "çürüme",
  Force: "güç",
  Thunder: "ses",
  Psychic: "psişik",
};

const YETENEKLER = {
  Strength: "güç",
  Dexterity: "çeviklik",
  Constitution: "dayanıklılık",
  Intelligence: "zeka",
  Wisdom: "bilgelik",
  Charisma: "karizma",
};

/**
 * Menzil bazı büyülerde metre yerine simgesel bir değer taşır. Bunlar oyunun
 * çevrilmiş terimleri değil, iç sabitleridir; karşılıkları bize aittir.
 */
const SİMGESEL_MENZİLLER = {
  MeleeMainWeaponRange: { tr: "Yakın dövüş silahı menzili", en: "Melee weapon range" },
  RangedMainWeaponRange: { tr: "Menzilli silah menzili", en: "Ranged weapon range" },
  MeleeOffHandWeaponRange: { tr: "Yan el silahı menzili", en: "Off-hand weapon range" },
};

// #endregion

// #region Oyun verisini oku

const çeviri = çeviriDeposu();

/** Tooltip metinleri iki üretici arasında paylaşılır; bkz. tooltipMetni.mjs */
const tooltip = tooltipÇözücüsü(çeviri);
const metin = (tanıtıcı, kaynak, parametreler) => tooltip.metin(tanıtıcı, kaynak, parametreler);

/* Okuma katmanı `sınıfHareketiÜret.mjs` ile ortaktır; bkz. büyüVerisi.mjs */
const {
  büyüAlanı,
  büyününÜstü,
  bayraklar,
  gösterimAdı,
  kullanımSüresi,
  kökler,
  sahiplerini,
  eşleşmeyenListeler,
} = büyüVerisi(çeviri, metin);

/**
 * Üst seviye etkisi metni büyünün kendisinde değil ortak bir şablon
 * tablosunda durur; `TooltipUpcastDescription` alanı o tablonun `UUID`'sini
 * taşır, doğrudan çeviri tanıtıcısı değil. Şablonlar paylaşılır — onlarca
 * büyü aynı "ek hasar" metnini kullanır.
 */
const üstSeviyeŞablonları = new Map(
  birleşikLsxKayıtları(
    "TooltipExtras/TooltipUpcastDescriptions.lsx",
    "TooltipUpcastDescriptions",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      metinTanıtıcısı: gövde.match(/id="Text"[^>]*handle="([^"]*)"/)?.[1] ?? null,
    }),
  ).map((kayıt) => [kayıt.kimlik, kayıt.metinTanıtıcısı]),
);

/**
 * Tooltip'in niteleyici metinleri: UUID → çeviri tanıtıcısı.
 *
 * `TooltipOnSave` alanı bu tablonun `UUID`'sini taşır, doğrudan tanıtıcı
 * değil — `TooltipUpcastDescriptions` ile aynı düzen. Beş metin 27 büyü
 * arasında paylaşılır ("Hedef yine de hasarın yarısını alır").
 */
const ekMetinler = new Map(
  birleşikLsxKayıtları("TooltipExtras/TooltipExtraTexts.lsx", "TooltipExtraTexts", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    metinTanıtıcısı: gövde.match(/id="Text"[^>]*handle="([^"]*)"/)?.[1] ?? null,
  })).map((kayıt) => [kayıt.kimlik, kayıt.metinTanıtıcısı]),
);

// #endregion

// #region Alan çözümleme

/**
 * BG3 masaüstü kuralının malzeme bileşenini kaldırmıştır; veride yalnızca
 * sözel ve hareket bileşeni bulunur. Şemadaki `malzeme` değeri bu yüzden
 * hiçbir kayıtta üretilmez.
 */
function bileşenler(büyüAdı) {
  const küme = bayraklar(büyüAdı);
  const sonuç = [];
  if (küme.includes("HasVerbalComponent")) sonuç.push("sözel");
  if (küme.includes("HasSomaticComponent")) sonuç.push("hareket");
  return sonuç;
}

const çözülemeyenMenziller = new Set();

function menzil(büyüAdı) {
  const ham = (büyüAlanı(büyüAdı, "TargetRadius") ?? "").trim();
  if (SİMGESEL_MENZİLLER[ham]) return SİMGESEL_MENZİLLER[ham];
  if (ham === "") return { tr: "Kendin", en: "Self" };
  if (/^[\d.]+$/.test(ham)) return { tr: `${ham} m`, en: `${ham} m` };
  çözülemeyenMenziller.add(ham);
  return { tr: ham, en: ham };
}

function kurtarmaAtışı(büyüAdı) {
  const ham = büyüAlanı(büyüAdı, "TooltipAttackSave") ?? "";
  for (const parça of ham.split(";")) {
    const karşılık = YETENEKLER[parça.trim()];
    if (karşılık) return karşılık;
  }
  return null;
}

/**
 * Büyünün hasar türleri.
 *
 * `DamageType` tek değer tutar ve bazı kayıtlarda hiç yoktur. İki eksiği var:
 *
 * Birincisi, türetilmiş kayıtlar alanı `data "DamageType" ""` yazarak
 * **iptal eder** — Gölge Bıçağı böyle yapar ve psişik hasarını yalnızca
 * `DescriptionParams` alanında söyler. Okuyucu iptali artık zincirde yukarı
 * yürüyerek geri getirmiyor, ama boşluğu dolduracak yer metindir.
 *
 * İkincisi, çift hasarlı büyüler alana sığmaz: Hadar'ın Açlığı soğuk ve asit
 * verir. `DealDamage(...)` ifadeleri türlerin hepsini sırayla listeler.
 */
function hasarTürleri(büyüAdı) {
  const bulunan = [];
  const ekle = (karşılık) => {
    if (karşılık && !bulunan.includes(karşılık)) bulunan.push(karşılık);
  };

  ekle(HASAR_TÜRLERİ[(büyüAlanı(büyüAdı, "DamageType") ?? "").trim()]);

  /*
   * Alan doluyken de metne bakılır: `DamageType` **birincil** türü tutar,
   * ikincil tür yalnızca hasar ifadelerinde görünür. Buz Hançeri delme,
   * Buz Fırtınası ezme, Böcek Sürüsü delme hasarını böyle ekler.
   */
  for (const alanAdı of ["TooltipDamageList", "DescriptionParams"]) {
    const öncekiSayı = bulunan.length;
    for (const eş of (büyüAlanı(büyüAdı, alanAdı) ?? "").matchAll(/DealDamage\(([^)]*)\)/g)) {
      for (const parça of eş[1].split(",")) ekle(HASAR_TÜRLERİ[parça.trim()]);
    }
    if (bulunan.length > öncekiSayı) break;
  }
  return bulunan;
}

// #endregion

// #region Üretim

const sayaç = boşSayaç();
const atlananlar = { büyüDeğil: [], okulsuz: [], adsız: [], seviyesiYüksek: [] };
const kimlikler = new Map();

/**
 * Şemanın ilk geçişi: hangi kayıtların büyü sayıldığını belirler.
 *
 * Ayraç oyunun kendi beyanıdır: **`SpellFlags` içindeki `IsSpell`.** Oyunun
 * büyü listelerinde büyü olmayan kayıtlar da geçer — Vahşi Suret formları,
 * Savaş Ustası manevraları, Channel Divinity, Kurnaz Aksiyon, Gizli Saldırı.
 * Bunlar motor açısından büyüdür, rehber açısından sınıf yeteneğidir ve kendi
 * koleksiyonlarına aittir (karar 58).
 *
 * Bayrak, alan varlığına bakan ölçütlerden güvenilir çıktı: seviyesiz 181
 * adayın 177'si bayrağı taşımıyor ve hiçbiri büyü değil.
 */
const geçerliler = [];
const bazbüyüSayılanlar = [];

for (const [büyüAdı, varyantlar] of kökler) {
  const ad = gösterimAdı(büyüAdı);
  if (!ad) {
    atlananlar.adsız.push(büyüAdı);
    continue;
  }

  if (!bayraklar(büyüAdı).includes("IsSpell")) {
    atlananlar.büyüDeğil.push(büyüAdı);
    continue;
  }

  const okul = OKULLAR[(büyüAlanı(büyüAdı, "SpellSchool") ?? "").trim()];
  if (!okul) {
    atlananlar.okulsuz.push(büyüAdı);
    continue;
  }

  /*
   * `Level` alanı olmayan büyü bazbüyüdür. Bazbüyülerin çoğu `Level "0"`
   * yazar ama hepsi yazmaz: Gözbağı ve Gürültülü Kılıç alanı hiç taşımıyor
   * ve seviyesizliği eleme ölçütü sayan eski kural ikisini de düşürüyordu.
   * Gürültülü Kılıç neredeyse her büyücü sınıfının listesindedir.
   */
  const hamSeviye = büyüAlanı(büyüAdı, "Level");
  if (hamSeviye === null) bazbüyüSayılanlar.push(büyüAdı);
  const seviye = hamSeviye === null ? 0 : Number(hamSeviye);
  if (seviye > EN_YÜKSEK_BÜYÜ_SEVİYESİ) {
    atlananlar.seviyesiYüksek.push(`${büyüAdı} (${seviye})`);
    continue;
  }

  geçerliler.push({ büyüAdı, varyantlar, ad, seviye, okul });
}

/**
 * İkinci geçiş: kimlikleri atar.
 *
 * Kimlik ancak bütün adlar hesaplandıktan sonra verilebilir, çünkü çakışma
 * tek bir kayda bakarak görülemez. Resmî çeviri iki ayrı büyüye aynı adı
 * verdiğinde ("Yıldırım Oku" hem Lightning Bolt hem Lightning Arrow için)
 * kimliğe okul eklenir. Ayrım sıraya değil içeriğe dayandığı için yeni bir
 * büyü eklendiğinde var olan kimlikler kaymaz.
 */
const adaGöre = new Map();
for (const kayıt of geçerliler) {
  const temelKimlik = kimliğeÇevir(kayıt.ad.tr);
  if (!adaGöre.has(temelKimlik)) adaGöre.set(temelKimlik, []);
  adaGöre.get(temelKimlik).push(kayıt);
}

const okulEklenenler = [];
for (const [temelKimlik, kayıtlar] of adaGöre) {
  for (const kayıt of kayıtlar) {
    kayıt.kimlik = kayıtlar.length === 1 ? temelKimlik : `${temelKimlik}-${kayıt.okul}`;
    if (kayıtlar.length > 1) okulEklenenler.push(`${kayıt.kimlik} (${kayıt.ad.en})`);
  }
}

/**
 * Doğuştan biçimin türetildiği ana büyü (karar 60).
 *
 * Ad ayrımı kuralı bu kayıtları ayırdıktan sonra aralarındaki bağ kayboluyor:
 * "Drow Büyüsü: Peri Ateşi" ile "Peri Ateşi" iki ayrı sayfa oluyor ve hiçbiri
 * ötekini tanımıyor. Zincirde büyü sayılan **en yakın** ata bağ olarak yazılır.
 *
 * `using` zinciri tek başına ölçüt değildir — oyun şablonu yeniden kullanmak
 * için de kullanır. Gölge Bıçağı `using "Shout_FlameBlade"` ile tanımlıdır ama
 * Alev Kılıcı'nın doğuştan biçimi değil, ayrı bir büyüdür; Quasit Çağır da
 * Evcil Çağır'ın biçimi değildir. İkinci koşul oyunun kendi adlandırma
 * desenidir: verilen yetenek **"<kaynak>: <yetenek>"** diye adlanır ve önek
 * yeteneği veren şeyi söyler — Drow Büyüsü, Githyanki Psionikleri, Yıldız
 * Haritası, Cania'nın Mirası. Şablonu yeniden kullanan büyülerin böyle bir
 * öneki yoktur.
 */
const üretilenKimlikler = new Map(geçerliler.map((kayıt) => [kayıt.büyüAdı, kayıt.kimlik]));

function verilmişYetenekAdı(ad) {
  return ad.tr.includes(": ") && ad.en.includes(": ");
}

function anaBüyününKimliği(büyüAdı, ad) {
  if (!verilmişYetenekAdı(ad)) return null;

  const görülen = new Set([büyüAdı]);
  let aday = büyününÜstü(büyüAdı);
  while (aday && !görülen.has(aday)) {
    görülen.add(aday);
    const kimlik = üretilenKimlikler.get(aday);
    if (kimlik) return kimlik;
    aday = büyününÜstü(aday);
  }
  return null;
}

for (const { büyüAdı, varyantlar, ad, seviye, okul, kimlik } of geçerliler) {
  if (kimlikler.has(kimlik)) {
    throw new Error(
      `Kimlik çakışması: "${kimlik}" hem ${kimlikler.get(kimlik)} hem ${büyüAdı} için üretiliyor. ` +
        `Okul eki de yetmedi; adlandırma kuralı gözden geçirilmeli.`,
    );
  }
  kimlikler.set(kimlik, büyüAdı);

  const açıklama = metin(
    büyüAlanı(büyüAdı, "Description"),
    büyüAdı,
    büyüAlanı(büyüAdı, "DescriptionParams"),
  );
  const şablonKimliği = büyüAlanı(büyüAdı, "TooltipUpcastDescription");
  const üstSeviye = şablonKimliği
    ? metin(
        üstSeviyeŞablonları.get(şablonKimliği),
        büyüAdı,
        büyüAlanı(büyüAdı, "TooltipUpcastDescriptionParams"),
      )
    : null;

  const kurtarmaKimliği = büyüAlanı(büyüAdı, "TooltipOnSave");
  const kurtarmaBaşarısı = kurtarmaKimliği
    ? metin(ekMetinler.get(kurtarmaKimliği.trim()), büyüAdı)
    : null;

  const ekKural = metin(
    büyüAlanı(büyüAdı, "ExtraDescription"),
    büyüAdı,
    büyüAlanı(büyüAdı, "ExtraDescriptionParams"),
  );

  const üretilen = {
    ad,
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/büyüler/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    seviye,
    okul,
    /* Aksiyon kaynağı yazmayan büyü aksiyon harcar; bedelsiz büyü yoktur. */
    kullanımSüresi: kullanımSüresi(büyüAdı, varyantlar) ?? "aksiyon",
    menzil: menzil(büyüAdı),
    konsantrasyon: bayraklar(büyüAdı).includes("IsConcentration"),
    ritüel: Boolean(büyüAlanı(büyüAdı, "RitualCosts")),
    bileşenler: bileşenler(büyüAdı),
    hasarTürleri: hasarTürleri(büyüAdı),
    kurtarmaAtışı: kurtarmaAtışı(büyüAdı),
    kurtarmaBaşarısı,
    üstSeviyeEtkisi: üstSeviye,
    ekKural,
    anaBüyü: anaBüyününKimliği(büyüAdı, ad),
    /*
     * Büyü sınıf düzeyinde listelenir; alt sınıfın büyüsü üst sınıfa yazılır.
     * Sınıf sayfası zaten alt sınıflarını gösterdiği için ikinci bir kırılım
     * bilgi eklemez — sınıf hareketlerinde durum tersidir (karar 63).
     */
    sınıflar: sahiplerini(varyantlar).sınıflar,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Spells/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {
      özet: açıklama ?? { tr: "", en: "" },
      nasılAlınır: { tr: "", en: "" },
      gereklilikler: { tr: "", en: "" },
      ilişkiler: [],
      ...boşYorumBlokları(),
    },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "seviye",
      "okul",
      "kullanımSüresi",
      "menzil",
      "konsantrasyon",
      "ritüel",
      "bileşenler",
      "hasarTürleri",
      "kurtarmaAtışı",
      "kurtarmaBaşarısı",
      "üstSeviyeEtkisi",
      "ekKural",
      "anaBüyü",
      "sınıflar",
      "nasılAlınır",
      "gereklilikler",
      "ilişkiler",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaç[durum] += 1;
}

// #endregion

// #region Rapor

console.log(`Büyüler: ${özet(sayaç)}`);
console.log(`  varyant birleştirmesinden sonra kök sayısı: ${kökler.size}`);
if (okulEklenenler.length > 0) {
  console.log(`  ad çakıştığı için kimliğine okul eklenen: ${okulEklenenler.join(", ")}`);
}

if (bazbüyüSayılanlar.length > 0) {
  console.log(`  Level alanı olmadığı için bazbüyü sayılan: ${bazbüyüSayılanlar.join(", ")}`);
}

for (const [başlık, liste] of [
  ["IsSpell bayrağı yok (sınıf yeteneği)", atlananlar.büyüDeğil],
  ["okulu olmayan", atlananlar.okulsuz],
  ["adı çözülemeyen", atlananlar.adsız],
  ["seviyesi 6'dan yüksek", atlananlar.seviyesiYüksek],
]) {
  if (liste.length > 0) console.log(`  atlandı — ${başlık}: ${liste.length}`);
}

const sınıfsız = [...kimlikler.values()].filter(
  (büyüAdı) => sahiplerini(kökler.get(büyüAdı) ?? [büyüAdı]).sınıflar.length === 0,
).length;
if (sınıfsız > 0) console.log(`\nHiçbir sınıfa bağlanamayan büyü: ${sınıfsız}`);

if (eşleşmeyenListeler.length > 0) {
  console.log(`\nSınıfa bağlanamayan büyü listesi: ${eşleşmeyenListeler.length}`);
  console.log(`  ${eşleşmeyenListeler.slice(0, 6).join(" | ")}`);
}
if (çözülemeyenMenziller.size > 0) {
  console.log(`\nÇözülemeyen menzil değeri: ${[...çözülemeyenMenziller].slice(0, 8).join(", ")}`);
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);
const tooltipRaporu = tooltip.rapor();
if (tooltipRaporu.yerTutuculu.length > 0) {
  console.log(`Çözülmemiş yer tutucu taşıyan büyü: ${tooltipRaporu.yerTutuculu.length}`);
}
if (tooltipRaporu.çözülemeyenİfadeler.length > 0) {
  console.log(
    `Çevrilemeyen tooltip ifadesi: ${tooltipRaporu.çözülemeyenİfadeler.slice(0, 6).join(", ")}`,
  );
}

// #endregion
