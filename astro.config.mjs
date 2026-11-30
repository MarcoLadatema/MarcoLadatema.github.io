// @ts-check
import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";
import siteHaritasıDilKarşılıkları from "./src/entegrasyonlar/siteHaritasıDilKarşılıkları.mjs";

export default defineConfig({
  site: "https://marcoladatema.com",

  i18n: {
    defaultLocale: "tr",
    locales: ["tr", "en"],
    routing: {
      prefixDefaultLocale: true,
    },
  },

  integrations: [
    sitemap({
      // Kök adres yalnızca dil yönlendirmesi yapar, içeriği yoktur; haritada yer almaz.
      filter: (sayfa) => sayfa !== "https://marcoladatema.com/",
    }),
    // Dil karşılıkları (xhtml:link) derleme sonunda sayfaların hreflang etiketlerinden eklenir.
    siteHaritasıDilKarşılıkları(),
  ],
});
