// Tabler ikon yazı tipini yalnızca sitede kullanılan ikonlara indirir.
//
// Neden: tam yazı tipi ~460 KB ve 5000'den fazla ikon taşır; site yaklaşık 40 tanesini kullanır.
// Bu betik `npm run dev` ve `npm run build` öncesinde otomatik çalışır, yani içeriğe (ör. sosyal
// medya kayıtlarına) yeni bir `ti-...` ikon adı eklendiğinde elle bir şey yapmak gerekmez.
//
// Üretilen dosyalar (src/styles/ikonlar/) sürüm kontrolüne girmez.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const KÖK = fileURLToPath(new URL("..", import.meta.url));
const TABLER = join(KÖK, "node_modules/@tabler/icons-webfont/dist");
const ÇIKTI = join(KÖK, "src/styles/ikonlar");
const TARANACAK = join(KÖK, "src");
const UZANTILAR = new Set([".astro", ".ts", ".json", ".css", ".mjs", ".md"]);
// Rehberin ham oyun verisi çok büyük ve ikon içermez.
const ATLA = new Set(["RawData", "ikonlar"]);

// 1) Tabler'in ad -> kod noktası eşlemesi
const tablerCss = readFileSync(join(TABLER, "tabler-icons.css"), "utf8");
const eşleme = new Map();
for (const [, ad, kod] of tablerCss.matchAll(
  /\.ti-([a-z0-9-]+):before\s*{\s*content:\s*"\\([0-9a-f]+)"/g,
)) {
  eşleme.set(ad, kod);
}

// 2) Kaynakta geçen ikon adları
function dosyalar(klasör) {
  const sonuç = [];
  for (const ad of readdirSync(klasör)) {
    if (ATLA.has(ad)) continue;
    const yol = join(klasör, ad);
    if (statSync(yol).isDirectory()) sonuç.push(...dosyalar(yol));
    else if (UZANTILAR.has(extname(ad))) sonuç.push(yol);
  }
  return sonuç;
}

const kullanılan = new Set();
for (const yol of dosyalar(TARANACAK)) {
  const metin = readFileSync(yol, "utf8");
  for (const [, ad] of metin.matchAll(/\bti-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) {
    // Tabler'de olmayan eşleşmeler (ör. "proje-karti-etiketler" içindeki "ti-etiketler") elenir.
    if (eşleme.has(ad)) kullanılan.add(ad);
  }
}

const adlar = [...kullanılan].sort();
if (adlar.length === 0) throw new Error("Hiç ikon bulunamadı; tarama yolu yanlış olabilir.");

// 3) Yazı tipini alt kümeye indir
const karakterler = adlar.map((ad) => String.fromCodePoint(parseInt(eşleme.get(ad), 16))).join("");
const kaynakYazıTipi = readFileSync(join(TABLER, "fonts/tabler-icons.ttf"));
const altKüme = await subsetFont(kaynakYazıTipi, karakterler, { targetFormat: "woff2" });

// 4) Yazı tipi ve CSS
mkdirSync(ÇIKTI, { recursive: true });
writeFileSync(join(ÇIKTI, "tabler-alt-küme.woff2"), altKüme);

const css = `/* ÜRETİLDİ: scripts/ikonAltKümesi.mjs. Elle düzenlemeyin, sürüm kontrolüne girmez. */
@font-face {
  font-family: "tabler-icons";
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url("./tabler-alt-küme.woff2") format("woff2");
}

.ti {
  font-family: "tabler-icons" !important;
  speak: none;
  font-style: normal;
  font-weight: normal;
  font-variant: normal;
  text-transform: none;
  line-height: 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

${adlar.map((ad) => `.ti-${ad}:before {\n  content: "\\${eşleme.get(ad)}";\n}`).join("\n\n")}
`;
writeFileSync(join(ÇIKTI, "ikonlar.css"), css);

console.log(
  `ikonlar: ${adlar.length} ikon, ${(altKüme.length / 1024).toFixed(1)} KB (tam yazı tipi ${(kaynakYazıTipi.length / 1024).toFixed(0)} KB TTF)`,
);
