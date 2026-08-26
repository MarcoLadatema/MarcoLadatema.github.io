import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  tanıtıcı,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import {
  boşSayaç,
  budamaRaporuMetni,
  kaydıBirleştir,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Tanrı kayıtlarını oyun verisinden üretir.
 *
 * Ruhban karakter yaratımında 1. seviyede bir tanrı seçer; bu, yaratım
 * ekranındaki adımlardan biridir ve rehberde karşılığı yoktu. `Gods.lsx`
 * çıkarılmış hâlde duruyordu ama hiçbir betik açmıyordu (karar 55).
 *
 * Çalıştırma: node src/BG3/Scripts/tanrıÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

const çeviri = çeviriDeposu();

const tanrılar = birleşikLsxKayıtları("Gods/Gods.lsx", "God", ({ kendiGövdesi }) => ({
  kimlik: öznitelik(kendiGövdesi, "UUID"),
  oyunAdı: öznitelik(kendiGövdesi, "Name"),
  adTanıtıcısı: tanıtıcı(kendiGövdesi, "DisplayName"),
  açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
}));

const sayaç = boşSayaç();
const adsızlar = [];
const kayıtKimlikleri = new Map();

for (const tanrı of tanrılar) {
  const ad = çeviri.metin(tanrı.adTanıtıcısı);
  if (!ad) {
    adsızlar.push(tanrı.oyunAdı ?? tanrı.kimlik);
    continue;
  }

  const kimlik = kimliğeÇevir(ad.tr);

  /* İki kaydın aynı dosyaya düşmesi veriyi sessizce yer; üretim durur. */
  const varOlan = kayıtKimlikleri.get(kimlik);
  if (varOlan && varOlan !== tanrı.kimlik) {
    throw new Error(`Kimlik çakışması: "${kimlik}" iki tanrıya birden düşüyor.`);
  }
  kayıtKimlikleri.set(kimlik, tanrı.kimlik);

  const açıklama = çeviri.metin(tanrı.açıklamaTanıtıcısı);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    özet: açıklama ? { tr: açıklama.tr, en: açıklama.en } : { tr: "", en: "" },
    ikon: `/bg3/ikonlar/tanrılar/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Gods/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {},
    alanSırası: ["ad", "adresParçası", "özet", "ikon", "patchSürümü"],
  });
  sayaç[durum] += 1;
}

console.log(`Tanrı: ${özet(sayaç)}`);
console.log(`  ${kayıtKimlikleri.size} kayıt`);

if (adsızlar.length > 0) {
  console.log(`\nAdı çözülemeyen tanrı: ${adsızlar.length}`);
  console.log(`  ${adsızlar.join(", ")}`);
}

const özetsizler = [...kayıtKimlikleri.keys()].filter((kimlik) => {
  const tanrı = tanrılar.find(
    (t) => kimliğeÇevir(çeviri.metin(t.adTanıtıcısı)?.tr ?? "") === kimlik,
  );
  return tanrı && !çeviri.metin(tanrı.açıklamaTanıtıcısı);
});
if (özetsizler.length > 0) {
  console.log(`\nAçıklaması olmayan tanrı: ${özetsizler.length}`);
  console.log(`  ${özetsizler.join(", ")}`);
}

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);
