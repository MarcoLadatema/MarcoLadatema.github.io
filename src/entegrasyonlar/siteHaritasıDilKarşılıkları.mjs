import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Derleme bittikten sonra site haritasındaki her adrese dil karşılıklarını (xhtml:link) ekler.
 *
 * Neden eklentinin `i18n` seçeneği değil: o seçenek dili adresteki önekin yerine koyarak
 * hesaplar; oysa bölüm adresleri dile göre değişir (`/tr/iletişim` ↔ `/en/contact`).
 * Burada karşılıklar her sayfanın kendi `hreflang` etiketlerinden okunur, yani tek otorite
 * `adresHaritası.ts`'tir ve sayfa ile harita birbirinden ayrışamaz.
 *
 * `sitemap()` entegrasyonundan SONRA listelenmelidir.
 */
export default function siteHaritasıDilKarşılıkları() {
  return {
    name: "site-haritasi-dil-karsiliklari",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const kök = fileURLToPath(dir);
        const haritaYolu = `${kök}sitemap-0.xml`;
        if (!existsSync(haritaYolu)) return;

        let eklenen = 0;
        const yeni = readFileSync(haritaYolu, "utf8").replace(
          /<url><loc>([^<]+)<\/loc><\/url>/g,
          (tümü, adres) => {
            const yol = new URL(adres).pathname;
            const dosya = `${kök}${decodeURIComponent(yol).replace(/^\//, "")}index.html`;
            if (!existsSync(dosya)) return tümü;

            const etiketler = [
              ...readFileSync(dosya, "utf8").matchAll(
                /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g,
              ),
            ];
            if (etiketler.length === 0) return tümü;

            eklenen++;
            const bağlantılar = etiketler
              .map(
                ([, dil, href]) => `<xhtml:link rel="alternate" hreflang="${dil}" href="${href}"/>`,
              )
              .join("");
            return `<url><loc>${adres}</loc>${bağlantılar}</url>`;
          },
        );

        writeFileSync(haritaYolu, yeni);
        logger.info(`${eklenen} adrese dil karşılıkları eklendi`);
      },
    },
  };
}
