import { readFileSync } from "node:fs";
import {
  HAM_VERİ_KÖKÜ,
  arayüzSözlüğü,
  ingilizceAdresParçası,
  kimliğeÇevir,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
  budamaRaporuMetni,
  kaydıBirleştir,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Yetenek kayıtlarını oyun verisinden üretir.
 *
 * On sekiz yetenek rehberde yalnızca bir enum değeriydi; seviye tablosunda
 * "4 yetenek seç" satırındaki adlar hiçbir yere gitmiyordu. Üç kaynak
 * birleşir ve **hiçbiri çıkarım değildir** (karar 70):
 *
 *   ad          — `.loca` sözlüğü, İngilizce karşılık üzerinden (karar 6)
 *   açıklama    — karakter sayfasının XAML'ı, `arayüzSözlüğü`
 *   kabiliyet   — `GLO_Skillchecks.txt`, `DB_GLO_Skillcheck_DefaultAbility`
 *
 * Çalıştırma: node src/BG3/Scripts/yetenekÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

// #region Kaynak okuma

const çeviri = çeviriDeposu();
const arayüz = arayüzSözlüğü();

/**
 * Yetenek kimlikleri bitişik yazılır; oyunun sözlüğünde ayrık dururlar.
 * Ad, sözlükten İngilizce karşılık üzerinden bulunur — `sınıfÜret` ile aynı
 * eşleme, aynı gerekçe.
 */
const YETENEK_İNGİLİZCESİ = {
  Acrobatics: "Acrobatics",
  AnimalHandling: "Animal Handling",
  Arcana: "Arcana",
  Athletics: "Athletics",
  Deception: "Deception",
  History: "History",
  Insight: "Insight",
  Intimidation: "Intimidation",
  Investigation: "Investigation",
  Medicine: "Medicine",
  Nature: "Nature",
  Perception: "Perception",
  Performance: "Performance",
  Persuasion: "Persuasion",
  Religion: "Religion",
  SleightOfHand: "Sleight of Hand",
  Stealth: "Stealth",
  Survival: "Survival",
};

/** Oyunun kabiliyet adı → şemanın enum değeri. */
const KABİLİYET_ENUMU = {
  Strength: "güç",
  Dexterity: "çeviklik",
  Constitution: "dayanıklılık",
  Intelligence: "zeka",
  Wisdom: "bilgelik",
  Charisma: "karizma",
};

/**
 * Yeteneğin hangi kabiliyete bağlı olduğu hikâye betiğinde açıkça yazar:
 * `DB_GLO_Skillcheck_DefaultAbility("Athletics","Strength")`. Sözlükteki
 * sıralamadan çıkarmak da mümkündü ama sıra veri değildir — `RewardLevel`
 * dersi (karar 53) burada tekrarlanmadı.
 */
function kabiliyetEşlemesi() {
  const yol = `${HAM_VERİ_KÖKÜ}/Story/Mods/Shared/Story/RawFiles/Goals/GLO_Skillchecks.txt`;
  const metin = readFileSync(yol, "utf8");
  const eşleme = new Map();
  for (const eş of metin.matchAll(/DB_GLO_Skillcheck_DefaultAbility\("(\w+)","(\w+)"\)/g)) {
    eşleme.set(eş[1], eş[2]);
  }
  return eşleme;
}

// #endregion

// #region Üretim

const kabiliyetler = kabiliyetEşlemesi();

const sayaç = boşSayaç();
const açıklamasızlar = [];
const kabiliyetsizler = [];

for (const [oyunAdı, ingilizce] of Object.entries(YETENEK_İNGİLİZCESİ)) {
  const ad = çeviri.metin(çeviri.ingilizceMetinden(ingilizce));
  if (!ad) throw new Error(`Yetenek adı sözlükte bulunamadı: ${ingilizce}`);

  const kimlik = kimliğeÇevir(ad.tr);

  const kabiliyet = KABİLİYET_ENUMU[kabiliyetler.get(oyunAdı)];
  if (!kabiliyet) {
    kabiliyetsizler.push(oyunAdı);
    continue;
  }

  const açıklama = çeviri.metin(arayüz.yetenekAçıklaması(oyunAdı));
  if (!açıklama) açıklamasızlar.push(oyunAdı);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    özet: açıklama ? { tr: düzelt(açıklama.tr), en: düzelt(açıklama.en) } : { tr: "", en: "" },
    ikon: `/bg3/ikonlar/yetenekler/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    kabiliyet,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Skills/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: boşYorumBlokları(),
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "kabiliyet",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaç[durum] += 1;
}

/**
 * XAML'daki metin Windows satır sonu taşır ve paragraf ayracı çift satırdır.
 * Kayıt tek biçim tutar; paragrafa bölmek gösterimin işidir.
 */
function düzelt(metin) {
  return metin.replace(/\r\n/g, "\n").trim();
}

// #endregion

// #region Rapor

console.log(`Yetenek: ${özet(sayaç)}`);
console.log(`  ${Object.keys(YETENEK_İNGİLİZCESİ).length} yetenek`);

if (kabiliyetsizler.length > 0) {
  console.log(`\nKabiliyeti çözülemeyen yetenek: ${kabiliyetsizler.length}`);
  console.log(`  ${kabiliyetsizler.join(", ")}`);
  console.log("  Kayıt üretilmedi; GLO_Skillchecks.txt denetlenmeli.");
}

if (açıklamasızlar.length > 0) {
  console.log(`\nAçıklaması olmayan yetenek: ${açıklamasızlar.length}`);
  console.log(`  ${açıklamasızlar.join(", ")}`);
  console.log("  Arayüz sözlüğü okunamadıysa oyunVerisiÇıkar yeniden çalıştırılmalı.");
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);

// #endregion
