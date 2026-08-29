import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  tanıtıcı,
  öznitelik,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { büyüVerisi } from "./büyüVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import {
  boşSayaç,
  budamaRaporuMetni,
  kaydıBirleştir,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Sınıf hareketlerini oyun verisinden üretir — oyunun terimiyle "Class
 * Actions" (karar 63).
 *
 * Ölçüt büyü üreticisinin tersidir: kayıt bir büyü listesinde geçer ama
 * `SpellFlags` içinde **`IsSpell` taşımaz** (karar 58). Vahşi Suret formları,
 * Savaş Ustası manevraları, Channel Divinity, Kurnaz Aksiyon, Dört Element
 * disiplinleri böyledir — motor açısından büyüdürler, rehber açısından sınıf
 * hareketi.
 *
 * Çalıştırma: node src/BG3/Scripts/sınıfHareketiÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

const çeviri = çeviriDeposu();
const tooltip = tooltipÇözücüsü(çeviri);
const metin = (tanıtıcıAdı, kaynak, parametreler) =>
  tooltip.metin(tanıtıcıAdı, kaynak, parametreler);

/* Okuma katmanı `büyüÜret.mjs` ile ortaktır; bkz. büyüVerisi.mjs */
const { büyüAlanı, bayraklar, gösterimAdı, kullanımSüresi, kökler, sahiplerini } = büyüVerisi(
  çeviri,
  metin,
);

// #region Kaynak adları

/**
 * Harcanan kaynağın oyundaki adı. Aynı tablo `sınıfÜret.mjs`'in seviye
 * tablosunda kullandığı tablodur; oyunun kendi görünürlük kararına uyulur
 * (karar 51) — panelde gösterilmeyen iç sayaçlar oyuncuya kaynak diye
 * sunulmaz.
 */
const kaynakAdları = new Map(
  birleşikLsxKayıtları(
    "ActionResourceDefinitions/ActionResourceDefinitions.lsx",
    "ActionResourceDefinition",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      oyunAdı: öznitelik(gövde, "Name"),
      panelde: öznitelik(gövde, "ShowOnActionResourcePanel") === "true",
      adTanıtıcısı: tanıtıcı(gövde, "DisplayName"),
    }),
  )
    .filter((tanım) => tanım.panelde)
    .map((tanım) => [tanım.oyunAdı, çeviri.metin(tanım.adTanıtıcısı)])
    .filter(([, ad]) => ad !== null && !ad.en.includes("%%%") && !ad.tr.includes("%%%")),
);

/** Aksiyon kaynakları kullanım süresi sütununda görünür; kaynak sayılmazlar. */
const AKSİYON_KAYNAKLARI = new Set(["ActionPoint", "BonusActionPoint", "ReactionActionPoint"]);

const tanınmayanKaynaklar = new Set();

function kaynak(hareketAdı) {
  const maliyet = büyüAlanı(hareketAdı, "UseCosts") ?? "";
  for (const parça of maliyet.split(";")) {
    const oyunAdı = parça.split(":")[0].trim();
    if (!oyunAdı || AKSİYON_KAYNAKLARI.has(oyunAdı) || oyunAdı === "Movement") continue;

    const ad = kaynakAdları.get(oyunAdı);
    if (ad) return { tr: ad.tr, en: ad.en };
    tanınmayanKaynaklar.add(oyunAdı);
  }
  return null;
}

// #endregion

// #region Üretim

const sayaç = boşSayaç();
const atlananlar = { adsız: [], büyü: 0, sahipsiz: [] };
const kimlikler = new Map();

/**
 * İlk geçiş: hangi kayıtların sınıf hareketi sayıldığını belirler.
 *
 * **Sahibi çözülemeyen kayıt alınmaz.** Kapsam kararı sınıf kaynaklı
 * hareketlerdir; ejderdoğanın nefes silahı ırktan, Hücum'un iki hareketi
 * marifetten gelir ve bu koleksiyona ait değildir. Sahiplik üç yoldan
 * aranır (bkz. `büyüVerisi.mjs`) — ilerleme, ada bakan liste eşleşmesi ve
 * pasif zinciri. Üçüncüsü olmadan Savaş Ustası manevraları da düşüyordu.
 */
const geçerliler = [];
for (const [hareketAdı, varyantlar] of kökler) {
  if (bayraklar(hareketAdı).includes("IsSpell")) {
    atlananlar.büyü += 1;
    continue;
  }

  const ad = gösterimAdı(hareketAdı);
  if (!ad) {
    atlananlar.adsız.push(hareketAdı);
    continue;
  }

  const sahipler = sahiplerini(varyantlar);
  if (sahipler.sınıflar.length === 0) {
    atlananlar.sahipsiz.push(`${ad.tr} (${hareketAdı})`);
    continue;
  }

  geçerliler.push({ hareketAdı, varyantlar, ad, sahipler });
}

/**
 * İkinci geçiş: kimlikleri atar.
 *
 * Ad çakışması burada da olur ve büyülerdeki gibi ancak bütün adlar
 * hesaplandıktan sonra görülebilir (karar 30). Ayırt edici olarak okul değil
 * **sahip sınıf** kullanılır — sınıf hareketinin okulu yoktur.
 */
const adaGöre = new Map();
for (const kayıt of geçerliler) {
  const temelKimlik = kimliğeÇevir(kayıt.ad.tr);
  if (!adaGöre.has(temelKimlik)) adaGöre.set(temelKimlik, []);
  adaGöre.get(temelKimlik).push(kayıt);
}

const sınıfEklenenler = [];
for (const [temelKimlik, kayıtlar] of adaGöre) {
  for (const kayıt of kayıtlar) {
    kayıt.kimlik =
      kayıtlar.length === 1 ? temelKimlik : `${temelKimlik}-${kayıt.sahipler.sınıflar[0]}`;
    if (kayıtlar.length > 1) sınıfEklenenler.push(`${kayıt.kimlik} (${kayıt.ad.en})`);
  }
}

for (const { hareketAdı, varyantlar, ad, sahipler, kimlik } of geçerliler) {
  if (kimlikler.has(kimlik)) {
    throw new Error(
      `Kimlik çakışması: "${kimlik}" hem ${kimlikler.get(kimlik)} hem ${hareketAdı} için ` +
        `üretiliyor. Sınıf eki de yetmedi; adlandırma kuralı gözden geçirilmeli.`,
    );
  }
  kimlikler.set(kimlik, hareketAdı);

  const açıklama = metin(
    büyüAlanı(hareketAdı, "Description"),
    hareketAdı,
    büyüAlanı(hareketAdı, "DescriptionParams"),
  );

  const üretilen = {
    ad,
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/sınıf-hareketleri/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    kullanımSüresi: kullanımSüresi(hareketAdı, varyantlar),
    kaynak: kaynak(hareketAdı),
    sınıflar: sahipler.sınıflar,
    altSınıflar: sahipler.altSınıflar,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/ClassActions/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: { özet: açıklama ?? { tr: "", en: "" } },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "kullanımSüresi",
      "kaynak",
      "sınıflar",
      "altSınıflar",
    ],
  });
  sayaç[durum] += 1;
}

// #endregion

// #region Rapor

console.log(`Sınıf hareketleri: ${özet(sayaç)}`);
console.log(`  ${kimlikler.size} kayıt`);
if (sınıfEklenenler.length > 0) {
  console.log(`  ad çakıştığı için kimliğine sınıf eklenen: ${sınıfEklenenler.join(", ")}`);
}

if (atlananlar.sahipsiz.length > 0) {
  console.log(`\nSahibi çözülemediği için alınmayan: ${atlananlar.sahipsiz.length}`);
  console.log(`  ${atlananlar.sahipsiz.join(" | ")}`);
  console.log(`  Irk ve marifet kaynaklı hareketler bu koleksiyona ait değildir (karar 63).`);
}
if (atlananlar.adsız.length > 0) {
  console.log(`\nAdı çözülemeyen: ${atlananlar.adsız.length}`);
}
if (tanınmayanKaynaklar.size > 0) {
  console.log(`\nPanelde görünmeyen kaynak: ${[...tanınmayanKaynaklar].join(", ")}`);
  console.log(`  Oyun bunları oyuncuya göstermiyor; kayıtta da boş bırakılır (karar 51).`);
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);

const tooltipRaporu = tooltip.rapor();
if (tooltipRaporu.yerTutuculu.length > 0) {
  console.log(`\nÇözülmemiş yer tutucu taşıyan hareket: ${tooltipRaporu.yerTutuculu.length}`);
  console.log(`  ${tooltipRaporu.yerTutuculu.slice(0, 8).join(", ")}`);
}

// #endregion
