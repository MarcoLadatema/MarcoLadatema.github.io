import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * `ilişkiler` bloğundaki türler arası atıfları denetler.
 *
 * Astro'nun `reference()` yardımcısı tek bir koleksiyonu hedefler, bu yüzden
 * türler arası atıf `{ tür, kimlik }` çifti olarak elle tutuluyor ve Zod onu
 * doğrulayamıyor. Bu betik o boşluğu kapatır.
 *
 * Çalıştırma: node src/BG3/Scripts/ilişkiDenetimi.mjs
 */

const İÇERİK_KÖKÜ = "src/content/BG3";

/** `ilişkiler.tür` değerlerinin hangi klasöre karşılık geldiği. */
const türKlasörleri = {
  sınıf: "Classes",
  "alt-sınıf": "Subclasses",
  marifet: "Feats",
  büyü: "Spells",
  eşya: "Items",
  güçlendirme: "Boons",
  ırk: "Races",
  geçmiş: "Backgrounds",
};

function kayıtKimlikleri(klasör) {
  const yol = join(İÇERİK_KÖKÜ, klasör);
  try {
    return new Set(
      readdirSync(yol)
        .filter((dosya) => dosya.endsWith(".json"))
        .map((dosya) => dosya.replace(/\.json$/, "")),
    );
  } catch {
    return new Set();
  }
}

const kimlikTablosu = {};
for (const [tür, klasör] of Object.entries(türKlasörleri)) {
  kimlikTablosu[tür] = kayıtKimlikleri(klasör);
}

function jsonDosyaları(kök) {
  const bulunanlar = [];
  for (const giriş of readdirSync(kök)) {
    const yol = join(kök, giriş);
    if (statSync(yol).isDirectory()) {
      bulunanlar.push(...jsonDosyaları(yol));
    } else if (giriş.endsWith(".json")) {
      bulunanlar.push(yol);
    }
  }

  return bulunanlar;
}

const hatalar = [];
let denetlenenBağSayısı = 0;

for (const yol of jsonDosyaları(İÇERİK_KÖKÜ)) {
  const kayıt = JSON.parse(readFileSync(yol, "utf8"));
  if (!Array.isArray(kayıt.ilişkiler)) continue;

  for (const bağ of kayıt.ilişkiler) {
    denetlenenBağSayısı++;
    const kimlikler = kimlikTablosu[bağ.tür];

    if (!kimlikler) {
      hatalar.push(`${yol}: tanınmayan tür "${bağ.tür}"`);
      continue;
    }

    if (!kimlikler.has(bağ.kimlik)) {
      hatalar.push(
        `${yol}: "${bağ.tür}" türünde "${bağ.kimlik}" adlı kayıt yok`,
      );
    }
  }
}

if (hatalar.length > 0) {
  console.error("İlişki denetimi başarısız:");
  for (const hata of hatalar) console.error("  " + hata);
  process.exit(1);
}

console.log(`İlişki denetimi geçti — ${denetlenenBağSayısı} bağ doğrulandı.`);
