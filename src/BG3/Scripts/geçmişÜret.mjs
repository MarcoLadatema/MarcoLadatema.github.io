import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  birleşikLsxKayıtları,
  HAM_VERİ_KÖKÜ,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  statKayıtları,
  tanıtıcı,
  yerTutucuVarMı,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
  kaydıBirleştir,
  budamaRaporuMetni,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Geçmiş kayıtlarını ve ilham hedeflerini oyun verisinden üretir.
 *
 * Karar 28a gereği yalnızca betiğin sahibi olduğu alanlar yazılır.
 *
 * Çalıştırma: node src/BG3/Scripts/geçmişÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

// #region Eşleme tabloları

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

/**
 * `ProficiencyBonus(Skill,X)` içindeki adlar İngilizcedir.
 *
 * Oyunun "Skill" karşılığı **Yetenek**tir, "Ability" karşılığı **Kabiliyet**.
 * Bu tablo yetenekleri tutar.
 */
const YETENEKLER = {
  Acrobatics: "akrobasi",
  AnimalHandling: "hayvan-idaresi",
  Arcana: "mistik-kültür",
  Athletics: "atletizm",
  Deception: "aldatma",
  History: "tarih-bilgisi",
  Insight: "sezgi",
  Intimidation: "gözdağı",
  Investigation: "inceleme",
  Medicine: "sıhhiye",
  Nature: "tabiat",
  Perception: "tespit",
  Performance: "performans",
  Persuasion: "ikna",
  Religion: "din-kültürü",
  SleightOfHand: "el-becerisi",
  Stealth: "gizlilik",
  Survival: "yaban-irfanı",
};

/**
 * Karakter oluşturmada seçilebilen geçmişler `Shared`/`SharedDev`
 * katmanlarındadır. `Gustav`/`GustavDev` katmanı Origin karakterlerin kendi
 * geçmişlerini ekler — Astral Mürit, Koru Bakıcısı, Avlanan gibi. Bunlar
 * oyuncu tarafından seçilemez ve listede ayrı durur.
 */
const HİKÂYE_KATMANLARI = new Set(["Gustav", "GustavDev"]);

// #endregion

// #region Kaynak okuma

const çeviri = çeviriDeposu();
const pasifTanımları = statKayıtları("Passive.txt");

const geçmişler = birleşikLsxKayıtları(
  "Backgrounds/Backgrounds.lsx",
  "Background",
  ({ kendiGövdesi }, mod) => ({
    kimlik: öznitelik(kendiGövdesi, "UUID"),
    pasif: öznitelik(kendiGövdesi, "Passives"),
    adTanıtıcısı: tanıtıcı(kendiGövdesi, "DisplayName"),
    açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
    katman: mod,
  }),
);

const hedefler = birleşikLsxKayıtları(
  "Backgrounds/BackgroundGoals.lsx",
  "BackgroundGoal",
  ({ kendiGövdesi }) => ({
    kimlik: öznitelik(kendiGövdesi, "UUID"),
    geçmiş: öznitelik(kendiGövdesi, "BackgroundUUID"),
    /*
     * `RewardLevel` bir karakter seviyesi değil, tecrübe tablosundaki satır
     * numarasıdır: hedefin vereceği XP'yi seçer. Uzun süre "seviye" sanıldı
     * ve sayfada "11. seviye" başlığı altında gruplandı — okuyucu o hedefi
     * ancak 11. seviyede yapabileceğini sanırdı. Oyunda böyle bir kavram yok.
     */
    ödülSatırı: Number(öznitelik(kendiGövdesi, "RewardLevel") ?? 0),
    ödülTablosu: öznitelik(kendiGövdesi, "ExperienceReward"),
    adTanıtıcısı: tanıtıcı(kendiGövdesi, "Title"),
    açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
  }),
);

/**
 * Tecrübe ödülü tabloları. Her tablo `Level1..Level12` değerleri taşır ve
 * hedefin `RewardLevel`'ı hangi hücrenin okunacağını söyler.
 *
 * 542 ilham hedefinin 542'si de aynı tabloyu kullanır: `BackgroundGoal`.
 * Satırları 15, 20, 25, 30, 50, 60, 75, 95, 135, 170, 220, 275 XP'dir.
 */
const ödülTabloları = new Map(
  birleşikLsxKayıtları(
    "Levelmaps/ExperienceRewards.lsx",
    "ExperienceReward",
    ({ kendiGövdesi }) => {
      const satırlar = new Map();
      for (const eş of kendiGövdesi.matchAll(/id="Level(\d+)"[^>]*value="(\d+)"/g)) {
        satırlar.set(Number(eş[1]), Number(eş[2]));
      }
      return { kimlik: öznitelik(kendiGövdesi, "UUID"), satırlar };
    },
  ).map((tablo) => [tablo.kimlik, tablo.satırlar]),
);

const çözülemeyenÖdüller = new Set();

function tecrübePuanı(hedef) {
  const tablo = ödülTabloları.get(hedef.ödülTablosu);
  const puan = tablo?.get(hedef.ödülSatırı);
  if (puan === undefined) {
    çözülemeyenÖdüller.add(`${hedef.kimlik} (satır ${hedef.ödülSatırı})`);
    return null;
  }
  return puan;
}

/**
 * Hedefin hangi Act'ta yapılabildiği. `BackgroundGoals.lsx` bunu taşımaz;
 * bilgi hikâye betiğindeki **kayıt adında** durur:
 *
 *   `DB_GLO_Backgrounds_Goal((TAG)ACOLYTE_…, "Act1_Acolyte_BookOfTheDead", fc8b0dcc-…);`
 *
 * Hem adın öneki hem kaydın bulunduğu dosya kapsamı söyler ve 538 kaydın
 * 526'sında aynı şeyi söylerler. Ayrıştıkları 12 kayıtta hangisinin geçerli
 * olduğu `hedefinKapsamı` içinde anlatılmıştır — ikisi de tek başına yeterli
 * değildir.
 *
 * **Kaydı olmayan hedef oyunda verilemez.** Zincirleme tetikleyiciler
 * (`ChainAfterCharacterFlag`, `ChainAfterQuestUpdate` …) hedefe **adıyla**
 * başvurur; ad kaydı yoksa hiçbir tetikleyici ona bağlanamaz. 542 hedefin
 * 538'i kayıtlıdır; kalan dördü tanımlı ama bağlanmamıştır ve bg3.wiki de
 * üçü için "artık uygulanmıyor, tetiklenmiyor" der.
 *
 * Ölçüt yalnızca **hiç kaydı olmayanı** yakalar. Kaydı olup tetikleyicisi
 * ulaşılmaz hâle gelmiş hedefler bu veriden ayırt edilemez.
 */
const KAYIT_DESENİ =
  /DB_GLO_Backgrounds_Goal\(\s*[^,]*,\s*"([^"]+)"\s*,\s*(?:\(GUIDSTRING\))?\s*(?:\w*_)?([0-9a-fA-F-]{36})/g;

function hikâyeDosyaları(kök) {
  if (!existsSync(kök)) return [];
  const liste = [];
  for (const ad of readdirSync(kök)) {
    const yol = join(kök, ad);
    if (statSync(yol).isDirectory()) liste.push(...hikâyeDosyaları(yol));
    else if (ad.endsWith(".txt")) liste.push(yol);
  }
  return liste;
}

const ACT_DOSYASI = /^Act([123])/;
const GENEL_DOSYA = "GLO_Backgrounds.txt";

/** Kayıt kimliği → o hedefi kaydeden her (ad, dosya) çifti. */
const hedefinKayıtları = new Map();
for (const yol of hikâyeDosyaları(`${HAM_VERİ_KÖKÜ}/Story`)) {
  const dosyaAdı = yol.split(/[\\/]/).pop();
  for (const eş of readFileSync(yol, "utf8").matchAll(KAYIT_DESENİ)) {
    const anahtar = eş[2].toLowerCase();
    if (!hedefinKayıtları.has(anahtar)) hedefinKayıtları.set(anahtar, []);
    hedefinKayıtları.get(anahtar).push({ ad: eş[1], dosya: dosyaAdı });
  }
}

const ÖNEK_KAPSAMI = { Act1: "act1", Act2: "act2", Act3: "act3", GLO: "genel" };
const tanınmayanÖnekler = new Set();

/**
 * Kapsam üç adımda belirlenir; ad ve dosya 538 kaydın 526'sında zaten
 * aynı şeyi söyler, kalan 12'de ayrışırlar ve **ayrışma iki türlüdür**:
 *
 *   1. Act dosyasında kayıtlıysa o Act geçerlidir.
 *   2. `GLO_Backgrounds.txt`'in global bölümündeyse Act'tan bağımsızdır —
 *      Karanlık Dürtü'nün üç "tek turda beş öldür" hedefi adında `Act0`
 *      taşır ama tetikleyicisi bir savaş sayacıdır, önsöze bağlı değildir.
 *      Ad öneki burada artıktır; dosya doğruyu söyler.
 *   3. Yalnızca `*_SavegamePatches.txt` içinde kayıtlıysa ad geçerlidir.
 *      Yama dosyaları içerik taşımaz; eski kayıtlara hedefi geri verirler
 *      ve bulundukları yer hedefin nerede yapıldığını anlatmaz.
 */
function hedefinKapsamı(kimlik) {
  const kayıtlar = hedefinKayıtları.get(kimlik.toLowerCase());
  if (!kayıtlar) return "uygulanmamış";

  for (const { dosya } of kayıtlar) {
    const eş = dosya.match(ACT_DOSYASI);
    if (eş) return `act${eş[1]}`;
  }
  if (kayıtlar.some(({ dosya }) => dosya === GENEL_DOSYA)) return "genel";

  const kapsam = ÖNEK_KAPSAMI[kayıtlar[0].ad.split("_")[0]];
  if (kapsam) return kapsam;

  tanınmayanÖnekler.add(`${kayıtlar[0].ad} [${kayıtlar[0].dosya}]`);
  return "genel";
}

const KAPSAM_SIRASI = { act1: 1, act2: 2, act3: 3, genel: 4, uygulanmamış: 5 };

const geçmişinHedefleri = new Map();
for (const hedef of hedefler) {
  if (!geçmişinHedefleri.has(hedef.geçmiş)) geçmişinHedefleri.set(hedef.geçmiş, []);
  geçmişinHedefleri.get(hedef.geçmiş).push(hedef);
}

// #endregion

// #region Alan çıkarımı

/**
 * Yetenek yeterlilikleri geçmiş düğümünde DEĞİL, işaret ettiği pasifin
 * `Boosts` alanındadır: Mürit → `Background_Acolyte` →
 * `ProficiencyBonus(Skill,Insight);ProficiencyBonus(Skill,Religion)`.
 */
const tanınmayanYetenekler = new Set();

function yetenekYeterlilikleri(geçmiş) {
  if (!geçmiş.pasif) return [];

  const boosts = pasifTanımları.alan(geçmiş.pasif, "Boosts") ?? "";
  const sonuç = [];
  for (const eş of boosts.matchAll(/ProficiencyBonus\(Skill,\s*([A-Za-z]+)\)/g)) {
    const karşılık = YETENEKLER[eş[1]];
    if (!karşılık) {
      tanınmayanYetenekler.add(eş[1]);
      continue;
    }
    if (!sonuç.includes(karşılık)) sonuç.push(karşılık);
  }
  return sonuç;
}

const yerTutuculuHedefler = new Set();

/**
 * İlham hedefleri ödül seviyesine, sonra ada göre sıralanır. Sıra kararlı
 * olmazsa her çalıştırma anlamsız bir `git diff` üretir.
 */
function ilhamHedefleri(geçmiş, geçmişAdı) {
  const sonuç = [];
  for (const hedef of geçmişinHedefleri.get(geçmiş.kimlik) ?? []) {
    const ad = çeviri.metin(hedef.adTanıtıcısı);
    const açıklama = çeviri.metin(hedef.açıklamaTanıtıcısı);
    if (!ad) continue;

    if (açıklama && (yerTutucuVarMı(açıklama.tr) || yerTutucuVarMı(açıklama.en))) {
      yerTutuculuHedefler.add(`${geçmişAdı}: ${ad.tr}`);
    }

    sonuç.push({
      ad: { tr: ad.tr, en: ad.en },
      açıklama: açıklama ? { tr: açıklama.tr, en: açıklama.en } : { tr: "", en: "" },
      act: hedefinKapsamı(hedef.kimlik),
      tecrübePuanı: tecrübePuanı(hedef),
    });
  }

  sonuç.sort(
    (a, b) =>
      KAPSAM_SIRASI[a.act] - KAPSAM_SIRASI[b.act] ||
      (a.tecrübePuanı ?? 0) - (b.tecrübePuanı ?? 0) ||
      a.ad.tr.localeCompare(b.ad.tr, "tr"),
  );
  return sonuç;
}

// #endregion

// #region Üretim

const kayıtKimlikleri = new Map();

function kimliğiKaydet(oyunKimliği, dosyaKimliği, oyunAdı) {
  for (const [varOlan, kimlik] of kayıtKimlikleri) {
    if (kimlik === dosyaKimliği && varOlan !== oyunKimliği) {
      throw new Error(`Kimlik çakışması: "${dosyaKimliği}" iki kayda birden düşüyor (${oyunAdı}).`);
    }
  }
  kayıtKimlikleri.set(oyunKimliği, dosyaKimliği);
}

const sayaç = boşSayaç();
const adsızlar = [];

/**
 * Oyuna girmemiş geçmişler. Larian, her Origin karakterine özel bir geçmiş
 * tasarlamış ama yayında bundan vazgeçmiş: Lae'zel'in geçmişi Asker,
 * Shadowheart'ınki Ruhban'dır. Tasarlanan kayıtlar dosyalarda kalmıştır.
 *
 * Ölçüt yapısaldır ve elle liste tutmayı gerektirmez: **ilham hedefi olmayan
 * geçmiş oyunda kullanılmıyordur.** Oynanabilir on bir geçmişin hepsinde
 * hedef vardır; Karanlık Dürtü'nün Avlanan geçmişinde de 55 tane vardır ve
 * o gerçekten oyundadır. Kesilenlerin hepsinde sıfırdır.
 */
const kesilmişler = [];

for (const geçmiş of geçmişler) {
  const ad = çeviri.metin(geçmiş.adTanıtıcısı);
  if (!ad) {
    adsızlar.push(geçmiş.kimlik);
    continue;
  }

  const kimlik = kimliğeÇevir(ad.tr);
  kimliğiKaydet(geçmiş.kimlik, kimlik, ad.tr);

  const hedefler = ilhamHedefleri(geçmiş, ad.tr);
  if (hedefler.length === 0) {
    kesilmişler.push(ad.en);
    continue;
  }

  const açıklama = çeviri.metin(geçmiş.açıklamaTanıtıcısı);
  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/geçmişler/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    yetenekYeterlilikleri: yetenekYeterlilikleri(geçmiş),
    ilhamHedefleri: hedefler,
    hikâyeyeÖzgü: HİKÂYE_KATMANLARI.has(geçmiş.katman),
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Backgrounds/${kimlik}.json`,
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
      "yetenekYeterlilikleri",
      "ilhamHedefleri",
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

const yazılanlar = geçmişler.filter((g) => (geçmişinHedefleri.get(g.kimlik) ?? []).length > 0);
const seçilebilir = yazılanlar.filter((g) => !HİKÂYE_KATMANLARI.has(g.katman)).length;

console.log(`Geçmiş: ${özet(sayaç)}`);
console.log(
  `  ${yazılanlar.length} kayıt — ${seçilebilir} seçilebilir, ` +
    `${yazılanlar.length - seçilebilir} hikâyeye özgü`,
);
console.log(`  ${hedefler.length} ilham hedefi`);

const yeteneksiz = yazılanlar
  .filter((g) => yetenekYeterlilikleri(g).length === 0)
  .map((g) => çeviri.metin(g.adTanıtıcısı)?.tr ?? g.kimlik);
if (yeteneksiz.length > 0) {
  console.log(`\nYetenek yeterliliği olmayan geçmiş: ${yeteneksiz.length}`);
  console.log(`  ${yeteneksiz.join(", ")}`);
}

if (tanınmayanYetenekler.size > 0) {
  console.log(`\nTanınmayan yetenek adı: ${[...tanınmayanYetenekler].join(", ")}`);
}

if (yerTutuculuHedefler.size > 0) {
  console.log(`\nYer tutucu taşıyan hedef: ${yerTutuculuHedefler.size}`);
  console.log(`  ${[...yerTutuculuHedefler].slice(0, 10).join(", ")}`);
}

if (adsızlar.length > 0) {
  console.log(`\nAdı çözülemeyen geçmiş: ${adsızlar.length}`);
}

const kapsamSayacı = new Map();
for (const hedef of hedefler) {
  const kapsam = hedefinKapsamı(hedef.kimlik);
  kapsamSayacı.set(kapsam, (kapsamSayacı.get(kapsam) ?? 0) + 1);
}
console.log(
  `\nHedeflerin Act dağılımı: ${[...kapsamSayacı]
    .sort((a, b) => KAPSAM_SIRASI[a[0]] - KAPSAM_SIRASI[b[0]])
    .map(([k, n]) => `${k}:${n}`)
    .join(" ")}`,
);

const bağlanmamışlar = hedefler.filter((h) => hedefinKapsamı(h.kimlik) === "uygulanmamış");
if (bağlanmamışlar.length > 0) {
  console.log(`  Hikâye betiğinde kaydı olmayan hedef: ${bağlanmamışlar.length}`);
  console.log(
    `  ${bağlanmamışlar.map((h) => çeviri.metin(h.adTanıtıcısı)?.en ?? h.kimlik).join(", ")}`,
  );
  console.log(`  Tanımlı ama bağlanmamış; oyunda tetiklenemezler.`);
}

if (tanınmayanÖnekler.size > 0) {
  console.log(`\nÖneki tanınmayan kayıt adı: ${tanınmayanÖnekler.size}`);
  console.log(`  ${[...tanınmayanÖnekler].slice(0, 10).join(", ")}`);
}

if (çözülemeyenÖdüller.size > 0) {
  console.log(`\nTecrübe puanı çözülemeyen hedef: ${çözülemeyenÖdüller.size}`);
}

if (kesilmişler.length > 0) {
  console.log(`\nOyuna girmediği için atlanan geçmiş: ${kesilmişler.length}`);
  console.log(`  ${kesilmişler.join(", ")}`);
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);

// #endregion
