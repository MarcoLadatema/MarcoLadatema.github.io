import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Karar 28a — alan sahipliğiyle birleştirme.
 *
 * Şemadaki alanların yalnızca bir kısmı oyun verisinden gelir; rehberi veri
 * dökümünden ayıran yorum alanları elle yazılır. Bu modül ikisini tek dosyada
 * tutar: betik **yalnızca sahibi olduğu alanları** günceller, kalanına
 * dokunmaz.
 *
 * Yeni bir kayıt oluşturulurken insana ait alanlar da yazılır — ama boş
 * iskelet olarak. Var olan kayıtta bu alanlar hiçbir koşulda ezilmez.
 */

/** Kayıt yoksa yazılacak, varsa asla dokunulmayacak alanların varsayılanları. */
export function boşYorumBlokları() {
  return {
    avantaj: { tr: [], en: [] },
    dezavantaj: { tr: [], en: [] },
  };
}

function jsonOku(yol) {
  try {
    return JSON.parse(readFileSync(yol, "utf8"));
  } catch {
    return null;
  }
}

/**
 * Alanları şemadaki sırayla yazar. Sıra kararlı olmazsa her çalıştırma
 * anlamsız bir `git diff` üretir ve gerçek değişiklik gürültüde kaybolur.
 */
function alanlarıSırala(nesne, sıra) {
  const sonuç = {};
  for (const alan of sıra) {
    if (alan in nesne) sonuç[alan] = nesne[alan];
  }
  // Şema sırasında olmayan alan varsa kaybolmasın; sona eklenir.
  for (const alan of Object.keys(nesne)) {
    if (!(alan in sonuç)) sonuç[alan] = nesne[alan];
  }
  return sonuç;
}

/**
 * Tek bir kaydı üretir veya günceller.
 *
 * @param yol          hedef JSON dosyası
 * @param üretilen     betiğin oyun verisinden çıkardığı alanlar
 * @param betiğinAlanları betiğin sahibi olduğu alan adları
 * @param yeniKayıtEki  kayıt ilk kez oluşturuluyorsa eklenecek insan alanları
 * @param alanSırası    dosyaya yazılırken kullanılacak alan sırası
 * @returns `"yeni"` | `"güncellendi"` | `"değişmedi"`
 */
/**
 * Bu çalıştırmada yazılan yollar. Aynı dosyaya iki kez yazmak, iki farklı
 * kaydın aynı kimliğe düştüğü anlamına gelir ve ikincisi birincisini yer.
 * Sessiz veri kaybının en olası kaynağı budur, bu yüzden hata verilir.
 */
const buÇalıştırmadaYazılanlar = new Set();

export function kaydıBirleştir({ yol, üretilen, betiğinAlanları, yeniKayıtEki, alanSırası }) {
  if (buÇalıştırmadaYazılanlar.has(yol)) {
    throw new Error(`Aynı dosyaya ikinci kez yazılıyor: ${yol} — iki kayıt aynı kimliğe düşüyor.`);
  }
  buÇalıştırmadaYazılanlar.add(yol);

  const mevcut = jsonOku(yol);

  let sonuç;
  let durum;
  if (mevcut === null) {
    sonuç = { ...üretilen, ...yeniKayıtEki };
    durum = "yeni";
  } else {
    sonuç = { ...mevcut };
    for (const alan of betiğinAlanları) {
      if (alan in üretilen) sonuç[alan] = üretilen[alan];
    }
    durum = "güncellendi";
  }

  const sıralı = alanlarıSırala(sonuç, alanSırası);
  const metin = `${JSON.stringify(sıralı, null, 2)}\n`;

  if (mevcut !== null && metin === safeOku(yol)) return "değişmedi";

  mkdirSync(dirname(yol), { recursive: true });
  writeFileSync(yol, metin, "utf8");
  return durum;
}

function safeOku(yol) {
  return existsSync(yol) ? readFileSync(yol, "utf8") : null;
}

/** Üretim sonucunu tek satırda özetler. */
export function özet(sayaç) {
  return `yeni ${sayaç.yeni}, güncellendi ${sayaç.güncellendi}, değişmedi ${sayaç.değişmedi}`;
}

export function boşSayaç() {
  return { yeni: 0, güncellendi: 0, değişmedi: 0 };
}
