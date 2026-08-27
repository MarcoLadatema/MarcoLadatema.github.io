import { readFileSync } from "node:fs";
import { çeviriDeposu } from "./oyunVerisi.mjs";

/**
 * Rehberin arayüz etiketlerini oyunun kendi yerelleştirmesine karşı denetler.
 *
 * Karar 6 gösterim metninin oyunun resmî çevirisinden gelmesini şart koşar
 * ama hiçbir şey bunu kontrol etmiyordu. Aynı hata üç kez tekrarlandı:
 * "Yetenek/Kabiliyet" (Faz 3), sonra "Featler", "Beceri Yeterlilikleri",
 * "Karanlıkta Görüş", "Irk Özellikleri", "Koşullar" (Faz 4). Hepsi elle
 * uydurulmuş, hepsinin oyunda karşılığı vardı.
 *
 * İki ayrı sınama yapılır:
 *
 *   KESİN  — İngilizce etiket oyunun sözlüğünde bulunuyor ve oyunun Türkçesi
 *            bizimkinden farklı. Bu bir hatadır, tartışılmaz.
 *   ŞÜPHELİ — Kısa Türkçe etiket oyunun sözlüğünde hiç geçmiyor. Uydurma
 *            olabilir; ama rehbere özgü ifadeler de burada görünür
 *            ("Alt sınıflar", "hedef"). Elle gözden geçirilir.
 *
 * Çalıştırma: node src/BG3/Scripts/terimDenetimi.mjs
 */

/** Bu uzunluğun üstündeki metinler cümledir, terim değildir. */
const EN_FAZLA_KELİME = 4;

/**
 * Denetim dışı bırakılan etiketler. İki kategori vardır ve ikisi de listeye
 * girmeden önce doğrulanır:
 *
 *   1. Oyunda karşılığı **olmayan**, rehbere özgü ifadeler ("Alt sınıflar").
 *   2. Doğrulanmış bir terimin **kısaltması**. Rozet ve tablo hücresi gibi
 *      dar alanlarda tam terim sığmaz; kısaltmanın hangi terimi karşıladığı
 *      yorumda yazılır ve terim sayfanın kendisinde tam hâliyle geçer.
 *
 * Kısaltma istisnası, uydurma terime kapı değildir: tam terim rehberde bir
 * yerde geçmiyorsa kısaltma da kullanılmaz.
 */
const BEKLENEN_İSTİSNALAR = new Set([
  "Oyun Rehberleri",
  "Baldur's Gate 3 Rehberi",
  "Rehber büyüyor",
  "Hazırlanıyor",
  "Yayında",
  "Lisans",
  "Alt sınıflar",
  "Alt ırklar",
  "Seviye ilerlemesi",
  "Kazanımlar",
  "hedef",
  "alt sınıf",
  "alt ırk",
  "Yok",
  "m",
  "—",
  "Evet",
  "Hayır",
  "Sınıf",
  "Irk",

  /*
   * Kabiliyet tablosundaki rozetler. Altı sütunlu hücreye tam terim sığmıyor;
   * "ana" → Ana Kabiliyet, "büyü kullanma" → Büyü Kullanma Kabiliyeti.
   * İkisi de sınıf sayfasının künyesinde tam hâliyle geçer.
   */
  "ana",
  "büyü kullanma",

  /*
   * Büyü bileşenleri (karar 56'nın istisnası): oyun bunları metin olarak
   * yerelleştirmiyor, tooltip'te simge gösteriyor. "Hareket" sözlükte geçiyor
   * ama "Movement" karşılığı olarak; ikisi de bizim terimimizdir.
   */
  "Sözel",

  /*
   * Oyunda "Casting Time" diye bir etiket yok — aksiyon bedeli simgeyle
   * gösteriliyor. Değerler ("Aksiyon", "Bonus Aksiyon", "Reaksiyon") oyunun
   * terimidir, satır başlığı bizimdir.
   */
  "Kullanım Süresi",
]);

const çeviri = çeviriDeposu();
const türkçe = JSON.parse(readFileSync("src/BG3/tr.json", "utf8"));
const ingilizce = JSON.parse(readFileSync("src/BG3/en.json", "utf8"));

/** Oyunun Türkçe sözlüğünde bu metin birebir geçiyor mu? */
const türkçeSözlük = new Set();
{
  const metin = readFileSync("src/BG3/RawData/Loca/Localization/Turkish/turkish.xml", "utf8");
  for (const eş of metin.matchAll(/contentuid="[^"]+"[^>]*>([^<]*)</g)) {
    türkçeSözlük.add(eş[1].trim());
  }
}

/**
 * Oyun terimleri çoğunlukla tekil tanımlanır ("Sınıf", "Irk", "Marifet") ama
 * bölüm başlıkları çoğuldur. Türkçe çoğul eki soyularak da bakılır, yoksa
 * doğru başlıkların hepsi şüpheli görünür.
 */
const ÇOĞUL_EKLERİ = ["lar", "ler"];

function sözlükteVarMı(metin) {
  if (türkçeSözlük.has(metin)) return true;
  for (const ek of ÇOĞUL_EKLERİ) {
    if (metin.endsWith(ek) && türkçeSözlük.has(metin.slice(0, -ek.length))) return true;
  }
  return false;
}

const kesinler = [];
const şüpheliler = [];

function gez(trDüğüm, enDüğüm, yol) {
  for (const [anahtar, trDeğer] of Object.entries(trDüğüm)) {
    const enDeğer = enDüğüm?.[anahtar];
    const tamYol = yol ? `${yol}.${anahtar}` : anahtar;

    if (typeof trDeğer === "object" && trDeğer !== null) {
      gez(trDeğer, enDeğer, tamYol);
      continue;
    }
    if (typeof trDeğer !== "string" || trDeğer === "") continue;
    if (BEKLENEN_İSTİSNALAR.has(trDeğer)) continue;
    if (trDeğer.split(/\s+/).length > EN_FAZLA_KELİME) continue;

    /* KESİN: oyun bu İngilizce terimi tanıyor ve başka bir Türkçesi var. */
    if (typeof enDeğer === "string" && enDeğer !== "") {
      const oyununKarşılığı = çeviri.metin(çeviri.ingilizceMetinden(enDeğer))?.tr;
      if (oyununKarşılığı) {
        // Oyun bu terimi tanıyor: eşleşiyorsa DOĞRULANMIŞTIR, ikinci sınamaya girmez.
        if (oyununKarşılığı !== trDeğer) {
          kesinler.push({ yol: tamYol, bizim: trDeğer, oyun: oyununKarşılığı, en: enDeğer });
        }
        continue;
      }
    }

    /* ŞÜPHELİ: Türkçe etiket oyunun sözlüğünde hiç geçmiyor. */
    if (!sözlükteVarMı(trDeğer)) {
      şüpheliler.push({ yol: tamYol, bizim: trDeğer, en: enDeğer ?? "—" });
    }
  }
}

gez(türkçe, ingilizce, "");

console.log(`Terim denetimi — ${kesinler.length} kesin, ${şüpheliler.length} şüpheli\n`);

if (kesinler.length > 0) {
  console.log("KESİN HATA — oyunun karşılığı farklı:");
  for (const bulgu of kesinler) {
    console.log(`  ${bulgu.yol}`);
    console.log(`     bizim : "${bulgu.bizim}"`);
    console.log(`     oyun  : "${bulgu.oyun}"   (${bulgu.en})`);
  }
  console.log("");
}

if (şüpheliler.length > 0) {
  console.log("ŞÜPHELİ — oyunun sözlüğünde birebir geçmiyor:");
  for (const bulgu of şüpheliler) {
    console.log(`  ${bulgu.yol.padEnd(34)} "${bulgu.bizim}"  (${bulgu.en})`);
  }
  console.log("");
  console.log("  Rehbere özgü olduğu doğrulananlar BEKLENEN_İSTİSNALAR listesine eklenir.");
}

if (kesinler.length === 0 && şüpheliler.length === 0) {
  console.log("Bütün etiketler oyunun yerelleştirmesiyle örtüşüyor.");
}

process.exitCode = kesinler.length > 0 ? 1 : 0;
