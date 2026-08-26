import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * İçerik kayıtlarındaki Türkçe metinleri oyunun kendi yerelleştirmesine karşı
 * denetler.
 *
 * `terimDenetimi.mjs` yalnızca arayüz etiketlerine bakar — `tr.json` ve
 * `en.json`. İçerik kayıtlarına, üreticilerin kalıplarına ve elle yazılan
 * yorum metinlerine bakan hiçbir denetim yoktu ve bu boşluk pahalıya patladı:
 * Faz 4'ün toplu terim kaydırması oyunun kendi cümlelerinin içine girdi.
 * "becerikli" önce "yeteneknkli", sonra "kabiliyetkli" oldu. Dokuz kayıt
 * bozuldu, hiçbiri derlemeyi kırmadı, hiçbiri şemaya takılmadı; ancak sayfaya
 * bakan bir insan fark etti.
 *
 * Yöntem: her Türkçe metin oyunun sözlüğünde aranır. Bulunamayanın terim
 * eşlemesi geri alınıp yeniden aranır. Geri alınmış hâli sözlükte varsa,
 * metni bozan bizizdir.
 *
 *   BOZUK    — metin sözlükte yok ama ters eşlemesi var. Kesin hatadır.
 *   ŞÜPHELİ  — sözlükte yok, ters eşlemesi de yok, ama terim geçiyor.
 *              Kendi yazdığımız yorumlar burada görünür; elle bakılır.
 *
 * Çalıştırma: node src/BG3/Scripts/metinDenetimi.mjs
 */

// #region Ayarlar

const SÖZLÜK_YOLU = "src/BG3/RawData/Loca/Localization/Turkish/turkish.xml";
const İÇERİK_KÖKÜ = "src/content/BG3";

/** Bundan kısa metinler tek kelimedir; eşleşmemeleri bilgi taşımaz. */
const EN_AZ_UZUNLUK = 15;

/**
 * Terimlerin kaydırma zinciri. Ters eşleme bu sırayla denenir; zincirin
 * kuyruğu başa doğru geri alınır.
 */
const ZİNCİR = [
  ["kabiliyet", "yetenek"],
  ["yetenek", "beceri"],
  ["kabiliyet", "beceri"],
];

// #endregion

// #region Sözlük ve kayıtlar

const sözlük = readFileSync(SÖZLÜK_YOLU, "utf8");

/** Bir metnin, terim eşlemesi geri alınmış olası hâlleri. */
function tersAdaylar(metin) {
  const küme = new Set();
  const değiştir = (girdi, eski, yeni) =>
    girdi
      .split(eski)
      .join(yeni)
      .split(eski[0].toUpperCase() + eski.slice(1))
      .join(yeni[0].toUpperCase() + yeni.slice(1));

  for (const [eski, yeni] of ZİNCİR) küme.add(değiştir(metin, eski, yeni));
  küme.add(değiştir(değiştir(metin, "kabiliyet", "yetenek"), "yetenek", "beceri"));
  küme.delete(metin);
  return [...küme];
}

function kayıtDosyaları(kök) {
  const liste = [];
  for (const ad of readdirSync(kök)) {
    const yol = join(kök, ad);
    if (statSync(yol).isDirectory()) liste.push(...kayıtDosyaları(yol));
    else if (ad.endsWith(".json")) liste.push(yol);
  }
  return liste;
}

/** İki dilli blokların `tr` tarafındaki tüm metinleri, alan yoluyla birlikte. */
function türkçeMetinler(düğüm, yol, çıktı) {
  if (Array.isArray(düğüm)) {
    düğüm.forEach((öğe, sıra) => türkçeMetinler(öğe, `${yol}[${sıra}]`, çıktı));
    return;
  }
  if (düğüm === null || typeof düğüm !== "object") return;

  for (const [anahtar, değer] of Object.entries(düğüm)) {
    if (anahtar !== "tr") {
      türkçeMetinler(değer, yol ? `${yol}.${anahtar}` : anahtar, çıktı);
      continue;
    }
    if (typeof değer === "string") çıktı.push([yol, değer]);
    else if (Array.isArray(değer))
      değer.forEach((metin, sıra) => {
        if (typeof metin === "string") çıktı.push([`${yol}[${sıra}]`, metin]);
      });
  }
}

// #endregion

// #region Denetim

const bozuklar = [];
const şüpheliler = [];
let taranan = 0;
let eşleşen = 0;

for (const dosya of kayıtDosyaları(İÇERİK_KÖKÜ)) {
  const kayıt = JSON.parse(readFileSync(dosya, "utf8"));
  const metinler = [];
  türkçeMetinler(kayıt, "", metinler);

  for (const [alan, metin] of metinler) {
    if (metin.length < EN_AZ_UZUNLUK) continue;
    taranan += 1;

    if (sözlük.includes(metin)) {
      eşleşen += 1;
      continue;
    }

    const oyununHâli = tersAdaylar(metin).find((aday) => sözlük.includes(aday));
    if (oyununHâli) bozuklar.push({ dosya, alan, bizim: metin, oyun: oyununHâli });
    else if (/kabiliyet|yetenek|beceri/i.test(metin)) şüpheliler.push({ dosya, alan, metin });
  }
}

// #endregion

// #region Rapor

console.log(`Metin denetimi — ${taranan} metin tarandı, ${eşleşen}'i sözlükte birebir bulundu`);
console.log(`  ${bozuklar.length} bozuk, ${şüpheliler.length} şüpheli\n`);

if (bozuklar.length > 0) {
  console.log("BOZUK — oyunun cümlesi bizim kaydımızda değişmiş:");
  for (const bulgu of bozuklar) {
    console.log(`  ${bulgu.dosya}  [${bulgu.alan}]`);
    console.log(`     bizim : ${bulgu.bizim}`);
    console.log(`     oyun  : ${bulgu.oyun}`);
  }
  console.log("");
}

if (şüpheliler.length > 0) {
  console.log("ŞÜPHELİ — sözlükte yok, terim geçiyor (elle bakılır):");
  for (const bulgu of şüpheliler) {
    console.log(`  ${bulgu.dosya} [${bulgu.alan}]`);
    console.log(`     ${bulgu.metin.slice(0, 140)}`);
  }
  console.log("");
  console.log("  Çoğu bizim yazdığımız yorumdur. Oyunun cümlesi olması gereken");
  console.log("  bir metin buradaysa, üreticinin onu nereden aldığı incelenir.");
}

if (bozuklar.length === 0) console.log("Oyundan gelen hiçbir metin bozulmamış.");

process.exitCode = bozuklar.length > 0 ? 1 : 0;

// #endregion
