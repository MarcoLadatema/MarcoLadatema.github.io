import { yerTutucuVarMı } from "./oyunVerisi.mjs";

/**
 * Oyunun tooltip metinlerini rehbere uygun hâle getirir.
 *
 * İki iş yapar: geliştirici artıklarını eler ve `[1]`, `[2]` yer tutucularını
 * oyunun kendi ifadelerinden doldurur. Hem sınıf hem büyü üreticisi kullanır;
 * ayrı kopyalar tutulsaydı biri düzelirken diğeri bozuk kalırdı.
 */

/** Larian'ın çevrilmemiş geliştirici notları bu önekle başlar. */
export const GELİŞTİRİCİ_YER_TUTUCUSU = "%%%";

export function geliştiriciNotuMu(metin) {
  return typeof metin === "string" && metin.trimStart().startsWith(GELİŞTİRİCİ_YER_TUTUCUSU);
}

/**
 * @param çeviri `oyunVerisi.mjs` çeviri deposu
 */
export function tooltipÇözücüsü(çeviri) {
  const çözülemeyenler = new Set();
  const yerTutuculuKaynaklar = new Set();
  const hasarAdıÖnbelleği = new Map();

  /**
   * Hasar türünün oyundaki resmî Türkçe adı. Şemadaki `hasarTürü` enum'unun
   * değerleri iç kimliktir ve oyunun terimleriyle örtüşmez — oyun "Işıltı"
   * derken enum `ışıma` der. Ekranda görünecek metin buradan gelir (karar 6).
   */
  function hasarTürüAdı(ingilizce) {
    if (!hasarAdıÖnbelleği.has(ingilizce)) {
      hasarAdıÖnbelleği.set(ingilizce, çeviri.metin(çeviri.ingilizceMetinden(ingilizce)));
    }
    return hasarAdıÖnbelleği.get(ingilizce);
  }

  /**
   * Tek bir tooltip ifadesini okunur metne çevirir.
   *
   * Terimler oyunun çevirisinden gelir, bağlayıcı sözcükler bizden. Silah
   * bağımlı ifadeler (`DealDamage(MainMeleeWeapon,…)`) çalışma anında
   * kuşanılan silaha göre değişir ve burada çözülemez.
   */
  function ifadeyiÇöz(ifade) {
    const düz = ifade.trim();
    if (düz === "") return null;
    if (/^\d+(d\d+)?$/i.test(düz)) return { tr: düz, en: düz };

    const hasar = düz.match(/^DealDamage\(\s*([^,()]+?)\s*,\s*(\w+)\s*\)$/i);
    if (hasar && /^[\d\s+d-]+$/i.test(hasar[1])) {
      const tür = hasarTürüAdı(hasar[2]);
      if (tür) return { tr: `${hasar[1]} ${tür.tr} hasarı`, en: `${hasar[1]} ${tür.en} damage` };
    }

    const mesafe = düz.match(/^Distance\(\s*([\d.]+)\s*\)$/i);
    if (mesafe) return { tr: `${mesafe[1]} m`, en: `${mesafe[1]} m` };

    const iyileşme = düz.match(/^RegainHitPoints\(\s*([\dd+\s-]+?)\s*\)$/i);
    if (iyileşme) return { tr: `${iyileşme[1]} can puanı`, en: `${iyileşme[1]} hit points` };

    const geçici = düz.match(/^GainTemporaryHitPoints\(\s*([\dd+\s-]+?)\s*\)$/i);
    if (geçici) {
      return { tr: `${geçici[1]} geçici can puanı`, en: `${geçici[1]} temporary hit points` };
    }

    çözülemeyenler.add(düz.replace(/\([^)]*\)/g, "(…)"));
    return null;
  }

  return {
    /**
     * Tanıtıcıdan iki dilli metin üretir; geliştirici notlarını eler ve yer
     * tutucuları doldurur. Gösterilecek metin yoksa `null` döner.
     */
    metin(tanıtıcı, kaynak, hamParametreler) {
      const ham = çeviri.metin(tanıtıcı);
      if (!ham || geliştiriciNotuMu(ham.en)) return null;

      let değer = { tr: ham.tr, en: ham.en };
      if (hamParametreler) {
        hamParametreler.split(";").forEach((parça, sıra) => {
          const çözüm = ifadeyiÇöz(parça);
          if (!çözüm) return;
          const desen = new RegExp(`\\[${sıra + 1}\\]`, "g");
          değer = { tr: değer.tr.replace(desen, çözüm.tr), en: değer.en.replace(desen, çözüm.en) };
        });
      }

      if (yerTutucuVarMı(değer.tr) || yerTutucuVarMı(değer.en)) yerTutuculuKaynaklar.add(kaynak);
      return değer;
    },

    rapor() {
      return {
        yerTutuculu: [...yerTutuculuKaynaklar],
        çözülemeyenİfadeler: [...çözülemeyenler],
      };
    },
  };
}
