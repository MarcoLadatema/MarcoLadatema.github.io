import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  statKayıtları,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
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

/** Büyü verisi tek dosyada değil, etki türüne göre dokuza bölünmüş. */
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

const OKULLAR = {
  Abjuration: "koruma",
  Conjuration: "çağırma",
  Divination: "kehanet",
  Enchantment: "büyüleme",
  Evocation: "yıkım",
  Illusion: "yanılsama",
  Necromancy: "ölü-büyüsü",
  Transmutation: "dönüşüm",
};

const HASAR_TÜRLERİ = {
  Slashing: "kesici",
  Piercing: "delici",
  Bludgeoning: "ezici",
  Fire: "ateş",
  Cold: "soğuk",
  Lightning: "yıldırım",
  Acid: "asit",
  Poison: "zehir",
  Radiant: "ışıma",
  Necrotic: "nekrotik",
  Force: "güç",
  Thunder: "gök-gürültüsü",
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
 * `UseCosts` içindeki eylem kaynağı kullanım süresini belirler. Sıra
 * anlamlıdır: bir büyü hem eylem hem yuva harcayabilir, bakılan eylem türüdür.
 */
const KULLANIM_SÜRELERİ = [
  ["ReactionActionPoint", "tepki"],
  ["BonusActionPoint", "bonus-eylem"],
  ["ActionPoint", "eylem"],
];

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
const okuyucular = BÜYÜ_DOSYALARI.map((dosya) => statKayıtları(dosya));

/**
 * Büyü dokuz dosyadan hangisindeyse oradan okunur; ilk bulan kazanır.
 *
 * Karşılaştırma `null` ile yapılır, doğruluk değeriyle değil: cantrip'lerin
 * `Level` alanı `"0"`'dır ve doğruluk kontrolü onları yok sayar.
 */
function büyüAlanı(büyüAdı, alanAdı) {
  for (const okuyucu of okuyucular) {
    if (!okuyucu.varMı(büyüAdı)) continue;
    const değer = okuyucu.alan(büyüAdı, alanAdı);
    if (değer !== null) return değer;
  }
  return null;
}

function büyüVarMı(büyüAdı) {
  return okuyucular.some((okuyucu) => okuyucu.varMı(büyüAdı));
}

function büyününÜstü(büyüAdı) {
  for (const okuyucu of okuyucular) {
    if (okuyucu.varMı(büyüAdı)) return okuyucu.üstü(büyüAdı);
  }
  return null;
}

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

const büyüListeleri = birleşikLsxKayıtları("Lists/SpellLists.lsx", "SpellList", ({ gövde }) => ({
  kimlik: öznitelik(gövde, "UUID"),
  ad: öznitelik(gövde, "Name") ?? "",
  büyüler: (öznitelik(gövde, "Spells") ?? "").split(";").filter(Boolean),
}));

const sınıfTanımları = birleşikLsxKayıtları(
  "ClassDescriptions/ClassDescriptions.lsx",
  "ClassDescription",
  ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    üstKimlik: öznitelik(gövde, "ParentGuid"),
    ilerlemeTablosu: öznitelik(gövde, "ProgressionTableUUID"),
    adTanıtıcısı: gövde.match(/id="DisplayName"[^>]*handle="([^"]*)"/)?.[1] ?? null,
  }),
);

const ilerlemeler = birleşikLsxKayıtları(
  "Progressions/Progressions.lsx",
  "Progression",
  ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    tabloKimliği: öznitelik(gövde, "TableUUID"),
    atıflar: `${öznitelik(gövde, "Selectors") ?? ""};${öznitelik(gövde, "AddSpells") ?? ""}`,
  }),
);

// #endregion

// #region Büyü → sınıf eşlemesi

/**
 * Bir büyünün hangi sınıflara ait olduğu iki yoldan bulunur.
 *
 * Birincisi sağlamdır: sınıfın ilerleme tablosu bir listeyi `SelectSpells` ile
 * çağırıyorsa o listedeki büyüler o sınıfındır. Bağ UUID üzerinden kurulur.
 *
 * İkincisi ada bakar ve kırılgandır: parşömen listeleri ilerlemelerden
 * çağrılmaz ("Wizard spell scroll list"), ama o büyüler de sınıfa aittir.
 * Eşleşmeyen liste adları raporlanır.
 */
const sınıfKimlikleri = new Map();
const ingilizceSınıfAdları = new Map();

const anaSınıflar = sınıfTanımları.filter((tanım) => !tanım.üstKimlik);
for (const tanım of anaSınıflar) {
  const ad = çeviri.metin(tanım.adTanıtıcısı);
  if (!ad) continue;
  sınıfKimlikleri.set(tanım.kimlik, kimliğeÇevir(ad.tr));
  ingilizceSınıfAdları.set(ad.en, kimliğeÇevir(ad.tr));
}

/** Alt sınıfın büyüsü üst sınıfa yazılır; rehberde büyü sınıf düzeyinde listelenir. */
const tablodanSınıfa = new Map();
for (const tanım of sınıfTanımları) {
  const kök = tanım.üstKimlik ?? tanım.kimlik;
  const sınıfKimliği = sınıfKimlikleri.get(kök);
  if (sınıfKimliği && tanım.ilerlemeTablosu)
    tablodanSınıfa.set(tanım.ilerlemeTablosu, sınıfKimliği);
}

const listedenSınıflara = new Map();

function listeyeSınıfEkle(listeKimliği, sınıfKimliği) {
  if (!listedenSınıflara.has(listeKimliği)) listedenSınıflara.set(listeKimliği, new Set());
  listedenSınıflara.get(listeKimliği).add(sınıfKimliği);
}

for (const ilerleme of ilerlemeler) {
  const sınıfKimliği = tablodanSınıfa.get(ilerleme.tabloKimliği);
  if (!sınıfKimliği) continue;
  for (const eş of ilerleme.atıflar.matchAll(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g)) {
    listeyeSınıfEkle(eş[0], sınıfKimliği);
  }
}

const eşleşmeyenListeler = [];
for (const liste of büyüListeleri) {
  if (listedenSınıflara.has(liste.kimlik)) continue;
  const eşleşen = [...ingilizceSınıfAdları.entries()].find(([ingilizce]) =>
    liste.ad.toLowerCase().includes(ingilizce.toLowerCase()),
  );
  if (eşleşen) listeyeSınıfEkle(liste.kimlik, eşleşen[1]);
  else if (liste.büyüler.length > 0) eşleşmeyenListeler.push(liste.ad);
}

const büyününSınıfları = new Map();
for (const liste of büyüListeleri) {
  const sınıflar = listedenSınıflara.get(liste.kimlik);
  if (!sınıflar) continue;
  for (const büyü of liste.büyüler) {
    if (!büyününSınıfları.has(büyü)) büyününSınıfları.set(büyü, new Set());
    for (const sınıf of sınıflar) büyününSınıfları.get(büyü).add(sınıf);
  }
}

// #endregion

// #region Alan çözümleme

function kullanımSüresi(büyüAdı) {
  const maliyet = büyüAlanı(büyüAdı, "UseCosts") ?? "";
  for (const [anahtar, karşılık] of KULLANIM_SÜRELERİ) {
    if (maliyet.includes(anahtar)) return karşılık;
  }
  return "eylem";
}

function bayraklar(büyüAdı) {
  return (büyüAlanı(büyüAdı, "SpellFlags") ?? "").split(";").map((bayrak) => bayrak.trim());
}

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
  if (ham === "") return { tr: "Kendine", en: "Self" };
  if (/^[\d.]+$/.test(ham)) return { tr: `${ham} m`, en: `${ham} m` };
  çözülemeyenMenziller.add(ham);
  return { tr: ham, en: ham };
}

function kurtarmaZarı(büyüAdı) {
  const ham = büyüAlanı(büyüAdı, "TooltipAttackSave") ?? "";
  for (const parça of ham.split(";")) {
    const karşılık = YETENEKLER[parça.trim()];
    if (karşılık) return karşılık;
  }
  return null;
}

function hasarTürü(büyüAdı) {
  return HASAR_TÜRLERİ[(büyüAlanı(büyüAdı, "DamageType") ?? "").trim()] ?? null;
}

/** Tooltip metinleri iki üretici arasında paylaşılır; bkz. tooltipMetni.mjs */
const tooltip = tooltipÇözücüsü(çeviri);
const metin = (tanıtıcı, kaynak, parametreler) => tooltip.metin(tanıtıcı, kaynak, parametreler);

// #endregion

// #region Üretim

const sayaç = boşSayaç();
const atlananlar = { seviyesiz: [], okulsuz: [], adsız: [], seviyesiYüksek: [] };
const kimlikler = new Map();

const tümBüyüler = [...new Set(büyüListeleri.flatMap((liste) => liste.büyüler))];
const adaylar = tümBüyüler.filter(büyüVarMı);
const adayKümesi = new Set(adaylar);

/**
 * Aynı büyünün varyantlarını tek kayda indirger.
 *
 * `Target_Darkness_DrowMagic` drow ırkının yuva harcamadan kullandığı
 * Karanlık'tır ve `using Target_Darkness` ile tanımlanmıştır. Rehberde
 * ikisi tek sayfadır; ayrı kayıt olsalardı aynı adı taşıyıp çakışırlardı.
 *
 * Ölçüt `using` zinciridir, ad benzerliği değil: "Yıldırım Oku" hem
 * `Zone_LightningBolt` hem `Projectile_LightningArrow` için resmî çeviridir
 * ama bunlar farklı büyülerdir ve aralarında miras bağı yoktur — ayrı kalırlar.
 */
function kökBüyü(büyüAdı) {
  let şimdiki = büyüAdı;
  const görülen = new Set([şimdiki]);
  for (;;) {
    const üst = büyününÜstü(şimdiki);
    if (!üst || !adayKümesi.has(üst) || görülen.has(üst)) break;
    görülen.add(üst);
    şimdiki = üst;
  }
  // Döngüsel `using` bağlarında (Shield'in Wizard/Sorcerer çifti gibi) hiçbir
  // kayıt kök değildir; kararlı bir seçim için ad sırası kullanılır.
  return görülen.size > 1 && büyününÜstü(şimdiki) && adayKümesi.has(büyününÜstü(şimdiki))
    ? [...görülen].sort()[0]
    : şimdiki;
}

const kökler = new Map();
for (const büyüAdı of adaylar) {
  const kök = kökBüyü(büyüAdı);
  if (!kökler.has(kök)) kökler.set(kök, []);
  kökler.get(kök).push(büyüAdı);
}

/**
 * Şemanın ilk geçişi: hangi kayıtların büyü sayıldığını belirler.
 *
 * Büyü türü `seviye` (0–6) ve `okul` alanlarını zorunlu tutar. Oyunun büyü
 * listelerinde bu ikisini taşımayan kabiliyetler de geçer — Vahşi Suret
 * formları, Savaş Ustası manevraları, Channel Divinity. Bunlar motor
 * açısından büyüdür ama rehber açısından değildir; nereye ait oldukları
 * Faz 5'te kararlaşacak.
 */
const geçerliler = [];
for (const [büyüAdı, varyantlar] of kökler) {
  const ad = metin(büyüAlanı(büyüAdı, "DisplayName"), büyüAdı);
  if (!ad) {
    atlananlar.adsız.push(büyüAdı);
    continue;
  }

  const hamSeviye = büyüAlanı(büyüAdı, "Level");
  if (hamSeviye === null) {
    atlananlar.seviyesiz.push(büyüAdı);
    continue;
  }
  const seviye = Number(hamSeviye);
  if (seviye > EN_YÜKSEK_BÜYÜ_SEVİYESİ) {
    atlananlar.seviyesiYüksek.push(`${büyüAdı} (${seviye})`);
    continue;
  }

  const okul = OKULLAR[(büyüAlanı(büyüAdı, "SpellSchool") ?? "").trim()];
  if (!okul) {
    atlananlar.okulsuz.push(büyüAdı);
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

  const üretilen = {
    ad,
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/büyüler/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    seviye,
    okul,
    kullanımSüresi: kullanımSüresi(büyüAdı),
    menzil: menzil(büyüAdı),
    konsantrasyon: bayraklar(büyüAdı).includes("IsConcentration"),
    ritüel: Boolean(büyüAlanı(büyüAdı, "RitualCosts")),
    bileşenler: bileşenler(büyüAdı),
    hasarTürü: hasarTürü(büyüAdı),
    kurtarmaZarı: kurtarmaZarı(büyüAdı),
    üstSeviyeEtkisi: üstSeviye,
    // Varyantlar farklı listelerden gelir; sınıf kümesi hepsinin birleşimidir.
    sınıflar: [
      ...new Set(varyantlar.flatMap((ad) => [...(büyününSınıfları.get(ad) ?? [])])),
    ].sort(),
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
      "hasarTürü",
      "kurtarmaZarı",
      "üstSeviyeEtkisi",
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
console.log(`  listelerde geçen aday: ${adaylar.length}`);
console.log(`  varyant birleştirmesinden sonra: ${kökler.size}`);
if (okulEklenenler.length > 0) {
  console.log(`  ad çakıştığı için kimliğine okul eklenen: ${okulEklenenler.join(", ")}`);
}

for (const [başlık, liste] of [
  ["seviyesi olmayan", atlananlar.seviyesiz],
  ["okulu olmayan", atlananlar.okulsuz],
  ["adı çözülemeyen", atlananlar.adsız],
  ["seviyesi 6'dan yüksek", atlananlar.seviyesiYüksek],
]) {
  if (liste.length > 0) console.log(`  atlandı — ${başlık}: ${liste.length}`);
}

const sınıfsız = [...kimlikler.keys()].filter((kimlik) => {
  const büyüAdı = kimlikler.get(kimlik);
  return !büyününSınıfları.has(büyüAdı);
}).length;
if (sınıfsız > 0) console.log(`\nHiçbir sınıfa bağlanamayan büyü: ${sınıfsız}`);

if (eşleşmeyenListeler.length > 0) {
  console.log(`\nSınıfa bağlanamayan büyü listesi: ${eşleşmeyenListeler.length}`);
  console.log(`  ${eşleşmeyenListeler.slice(0, 6).join(" | ")}`);
}
if (çözülemeyenMenziller.size > 0) {
  console.log(`\nÇözülemeyen menzil değeri: ${[...çözülemeyenMenziller].slice(0, 8).join(", ")}`);
}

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
