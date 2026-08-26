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
/**
 * Bu çalıştırmada budanan alan adları — hangi dosyada kaç kez.
 *
 * Budama, şema geliştikçe kaçınılmazdır ama sessiz olursa tehlikelidir:
 * `alanSırası`'na yazmayı unutulan bir alan, her kayıttan silinir. Bu yüzden
 * budanan her ad toplanır ve üretici raporunda görünür.
 */
const budananlar = new Map();

/**
 * Alanları şema sırasına dizer ve **sırada olmayanları budar.**
 *
 * `alanSırası` kaydın tam alan listesidir; dışında kalan bir anahtar, artık
 * üretilmeyen eski bir alandır. Budanmazsa şema alanı yeniden adlandırmak
 * imkânsız hale gelir — eski ad dosyada kalır ve ancak içerik klasörü
 * silinerek temizlenir.
 */
function alanlarıSırala(nesne, sıra, yol) {
  const sonuç = {};
  for (const alan of sıra) {
    if (alan in nesne) sonuç[alan] = nesne[alan];
  }
  for (const alan of Object.keys(nesne)) {
    if (alan in sonuç) continue;
    if (!budananlar.has(alan)) budananlar.set(alan, []);
    budananlar.get(alan).push(yol);
  }
  return sonuç;
}

/**
 * Budama raporu; `çeviriRaporuMetni()` gibi metni döndürür, basmak
 * üreticinin işidir.
 *
 * @returns basılacak metin; budanan alan yoksa boş dizge
 */
export function budamaRaporuMetni() {
  if (budananlar.size === 0) return "";

  const satırlar = ["\nŞema sırasında olmadığı için budanan alan:"];
  for (const [alan, yollar] of budananlar) {
    satırlar.push(`  ${alan} — ${yollar.length} kayıt`);
  }
  satırlar.push("  Yeniden adlandırma değilse alanSırası eksik demektir.");
  return satırlar.join("\n");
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

/**
 * Dosyaya yazılan kayıtlara giren, Türkçe karşılığı olmayan tanıtıcılar.
 *
 * Çeviri deposu her **aramayı** sayar ve aramaların çoğu sonradan elenen
 * kayıtlar içindir; Faz 3'te üretici 27 raporlarken gerçek sayı 4'tü. Gerçek
 * sayı ancak kaydın yazıldığı yerde bilinir, bu yüzden burada toplanır.
 */
const yazılanEksikler = new Set();

/**
 * Metin nesnelerindeki `türkçesiEksik` işaretini toplar ve nesneden siler.
 * İşaret üretim içi bir sinyaldir; içerik kaydına sızarsa şemada karşılığı
 * olmayan bir alan olarak dosyada kalır.
 */
function eksikleriTopla(değer) {
  if (Array.isArray(değer)) {
    for (const öğe of değer) eksikleriTopla(öğe);
    return;
  }
  if (değer === null || typeof değer !== "object") return;

  if (typeof değer.türkçesiEksik === "string") {
    yazılanEksikler.add(değer.türkçesiEksik);
    delete değer.türkçesiEksik;
  }
  for (const öğe of Object.values(değer)) eksikleriTopla(öğe);
}

/**
 * Çeviri durumunu **üç ayrı sayıyla** özetler; `özet()` gibi metni döndürür,
 * basmak üreticinin işidir.
 *
 * Yazılan kayda giren tanıtıcı ile yalnızca aranan tanıtıcı aynı şey değildir.
 * Faz 3'te ikisi tek satırda birleşti ve 27 sayısı gerçek sanıldı; oysa yazılan
 * kayda giren yoktu. Ayrı basılmalarının sebebi budur.
 *
 * @returns basılacak metin; söylenecek bir şey yoksa boş dizge
 */
export function çeviriRaporuMetni(çeviriRaporu) {
  const satırlar = [];

  if (yazılanEksikler.size > 0) {
    satırlar.push(`Yazılan kayıtlara giren, Türkçesi olmayan tanıtıcı: ${yazılanEksikler.size}`);
    satırlar.push(`  İngilizceye düşürüldü — bu kayıtlar elle gözden geçirilmeli.`);
  }

  const arananlar = çeviriRaporu.türkçesiEksikArananlar;
  if (arananlar.length > 0) {
    satırlar.push(
      `Aranan ama Türkçesi olmayan tanıtıcı: ${arananlar.length}` +
        ` — arama sayısıdır, çoğu elenen kayıtlar içindir.`,
    );
  }

  if (çeviriRaporu.hiçBulunamayan.length > 0) {
    satırlar.push(`Hiçbir dilde bulunamayan tanıtıcı: ${çeviriRaporu.hiçBulunamayan.length}`);
  }

  return satırlar.length > 0 ? `\n${satırlar.join("\n")}` : "";
}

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

  eksikleriTopla(sonuç);

  const sıralı = alanlarıSırala(sonuç, alanSırası, yol);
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
