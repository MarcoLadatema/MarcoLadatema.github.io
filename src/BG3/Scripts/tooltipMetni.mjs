import { birleşikLsxKayıtları, yerTutucuVarMı, öznitelik } from "./oyunVerisi.mjs";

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

/** BG3'te oyuncu 12. seviyeye kadar çıkar; serilerde daha yükseği okunmaz. */
const EN_YÜKSEK_SEVİYE = 12;

/**
 * Seviyeye göre değişen değerler. `LevelMapValue(D8Cantrip)` ifadesi bu
 * tabloya bakar: Ölülerin Çağrısı 1. seviyede 1d8, 5. seviyede 2d8 verir.
 *
 * Dosya uzun süre hiç okunmadı ve beş büyünün açıklamasında `[1]` yer
 * tutucusu çözülmeden kaldı — cümlenin ortasında köşeli parantez görünüyordu.
 */
const seviyeSerileri = new Map(
  birleşikLsxKayıtları("Levelmaps/LevelMapValues.lsx", "LevelMapSeries", ({ gövde }) => {
    const seviyeler = [];
    for (let seviye = 1; seviye <= EN_YÜKSEK_SEVİYE; seviye += 1) {
      const değer = öznitelik(gövde, `Level${seviye}`);
      if (değer !== null) seviyeler.push([seviye, değer]);
    }
    return {
      kimlik: öznitelik(gövde, "UUID"),
      ad: öznitelik(gövde, "Name"),
      seviyeler,
    };
  }).map((seri) => [seri.ad, seri.seviyeler]),
);

/**
 * Serinin değer değiştirdiği basamaklar. Aynı değeri tekrarlayan seviyeler
 * elenir; geriye "1. seviyede 1d8, 5. seviyede 2d8, 10. seviyede 3d8" kalır.
 */
function seviyeBasamakları(seriAdı) {
  const seviyeler = seviyeSerileri.get(seriAdı);
  if (!seviyeler || seviyeler.length === 0) return null;

  const basamaklar = [];
  let önceki = null;
  for (const [seviye, değer] of seviyeler) {
    if (değer !== önceki) basamaklar.push({ seviye, değer });
    önceki = değer;
  }
  return basamaklar;
}

/**
 * @param çeviri `oyunVerisi.mjs` çeviri deposu
 */
export function tooltipÇözücüsü(çeviri) {
  const çözülemeyenler = new Set();
  const yerTutuculuKaynaklar = new Set();
  const hasarAdıÖnbelleği = new Map();

  /**
   * Hasar türünün oyundaki resmî Türkçe adı. Şemadaki `hasarTürleri` enum'unun
   * değerleri iç kimliktir ve oyunun terimleriyle örtüşmez — oyun "Işıltı"
   * derken enum `ışıma` der. Ekranda görünecek metin buradan gelir (karar 6).
   */
  function hasarTürüAdı(ingilizce) {
    if (!hasarAdıÖnbelleği.has(ingilizce)) {
      hasarAdıÖnbelleği.set(ingilizce, çeviri.metin(çeviri.ingilizceMetinden(ingilizce)));
    }
    return hasarAdıÖnbelleği.get(ingilizce);
  }

  /** Parantez derinliği sıfırken ayıraçtan böler; `max(1, X)` bütün kalır. */
  function üstDüzeydeBöl(ifade, ayıraç) {
    const parçalar = [];
    let derinlik = 0;
    let son = 0;
    for (let sıra = 0; sıra < ifade.length; sıra += 1) {
      const harf = ifade[sıra];
      if (harf === "(") derinlik += 1;
      else if (harf === ")") derinlik -= 1;
      else if (harf === ayıraç && derinlik === 0) {
        parçalar.push(ifade.slice(son, sıra));
        son = sıra + 1;
      }
    }
    parçalar.push(ifade.slice(son));
    return parçalar.map((p) => p.trim()).filter(Boolean);
  }

  const KABİLİYETLER = /^(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)Modifier$/i;

  /**
   * Miktar ifadesinin tek bir terimini çözer.
   *
   * Oyun bu ifadeleri çalışma anında sayıya çevirir; rehber sayıyı bilemez
   * ama **neye bağlı olduğunu** söyleyebilir ve okuyucunun asıl ihtiyacı
   * budur: "1d4 + İrfan Etkeni" cümlesi 1d4'ten çok daha fazlasını anlatır.
   */
  function terimiÇöz(ham) {
    const düz = ham.trim().replace(/^Cause\./i, "");

    if (/^[\d\s+d-]+$/i.test(düz)) return { tr: düz, en: düz, ekTr: "", ekEn: "" };

    const seri = düz.match(/^LevelMapValue\(\s*(\w+)\s*\)$/i);
    if (seri) {
      const basamaklar = seviyeBasamakları(seri[1]);
      if (!basamaklar) return null;

      const artışlar = basamaklar.slice(1);
      return {
        tr: basamaklar[0].değer,
        en: basamaklar[0].değer,
        ekTr: artışlar.length
          ? ` (${artışlar.map((a) => `${a.seviye}. seviyeden ${a.değer}`).join(", ")})`
          : "",
        ekEn: artışlar.length
          ? ` (${artışlar.map((a) => `${a.değer} from level ${a.seviye}`).join(", ")})`
          : "",
      };
    }

    if (/^SpellCastingAbilityModifier$/i.test(düz)) {
      const etken = hasarTürüAdı("Spellcasting Ability Modifier");
      return etken ? { tr: etken.tr, en: etken.en, ekTr: "", ekEn: "" } : null;
    }

    if (/^ProficiencyBonus$/i.test(düz)) {
      const bonus = hasarTürüAdı("Proficiency Bonus");
      return bonus ? { tr: bonus.tr, en: bonus.en, ekTr: "", ekEn: "" } : null;
    }

    const kabiliyet = düz.match(KABİLİYETLER);
    if (kabiliyet) {
      const etken = hasarTürüAdı(`${kabiliyet[1]} Modifier`);
      return etken ? { tr: etken.tr, en: etken.en, ekTr: "", ekEn: "" } : null;
    }

    /*
     * Fırtına Yüreği "Sihirbaz seviyenin yarısı" kadar hasar verir. Türkçede
     * tamlama terimin kendisini değiştirdiği için ayrı bir kalıp gerekir;
     * verideki tek bölme biçimi budur.
     */
    const yarımSeviye = düz.match(/^ClassLevel\(\s*(\w+)\s*\)\s*\/\s*2$/i);
    if (yarımSeviye) {
      const sınıf = hasarTürüAdı(yarımSeviye[1]);
      return sınıf
        ? {
            tr: `${sınıf.tr} seviyenin yarısı`,
            en: `half your ${sınıf.en} level`,
            ekTr: "",
            ekEn: "",
            kadar: true,
          }
        : null;
    }

    const sınıfSeviyesi = düz.match(/^ClassLevel\(\s*(\w+)\s*\)$/i);
    if (sınıfSeviyesi) {
      const sınıf = hasarTürüAdı(sınıfSeviyesi[1]);
      return sınıf
        ? {
            tr: `${sınıf.tr} seviyen`,
            en: `your ${sınıf.en} level`,
            ekTr: "",
            ekEn: "",
            kadar: true,
          }
        : null;
    }

    // `max(1, CharismaModifier)` — değer alt sınırla birlikte anlatılır.
    const enAz = düz.match(/^max\(\s*(.+)\s*\)$/i);
    if (enAz) {
      const argümanlar = üstDüzeydeBöl(enAz[1], ",");
      if (argümanlar.length === 2) {
        const değer = miktarıÇöz(argümanlar[1]);
        if (değer) {
          return {
            tr: `${değer.tr} (en az ${argümanlar[0]})`,
            en: `${değer.en} (minimum ${argümanlar[0]})`,
            ekTr: değer.ekTr,
            ekEn: değer.ekEn,
          };
        }
      }
      return null;
    }

    return null;
  }

  /**
   * Tam miktar ifadesi: terimler `+` ile toplanır, `*` ile çarpılır.
   * Basamak bilgisi (seviyeye göre artış) parçalardan toplanıp sona eklenir.
   */
  function miktarıÇöz(ham) {
    const düz = ham.trim();
    if (düz === "") return null;

    const toplananlar = üstDüzeydeBöl(düz, "+");
    if (toplananlar.length > 1) {
      const parçalar = toplananlar.map(miktarıÇöz);
      if (parçalar.some((p) => p === null)) return null;
      return {
        tr: parçalar.map((p) => p.tr).join(" + "),
        en: parçalar.map((p) => p.en).join(" + "),
        ekTr: parçalar.map((p) => p.ekTr).join(""),
        ekEn: parçalar.map((p) => p.ekEn).join(""),
        kadar: parçalar.some((p) => p.kadar),
      };
    }

    const çarpanlar = üstDüzeydeBöl(düz, "*");
    if (çarpanlar.length === 2) {
      const sayı = çarpanlar.find((ç) => /^\d+$/.test(ç));
      const terim = çarpanlar.find((ç) => ç !== sayı);
      const çözüm = sayı !== undefined && terim !== undefined ? miktarıÇöz(terim) : null;
      if (çözüm) {
        return {
          tr: `${çözüm.tr} × ${sayı}`,
          en: `${çözüm.en} × ${sayı}`,
          ekTr: çözüm.ekTr,
          ekEn: çözüm.ekEn,
          kadar: çözüm.kadar,
        };
      }
      return null;
    }

    return terimiÇöz(düz);
  }

  /**
   * Türkçede bir isim tamlamasının önüne gelen ölçü "kadar" ister:
   * "Sihirbaz seviyen **kadar** Yıldırım hasarı". Zar ve sayı ifadeleri
   * istemez — "1d6 Yıldırım hasarı" doğrudur. Bayrağı miktar taşır.
   */
  function ölçü(miktar) {
    return miktar.kadar ? `${miktar.tr} kadar` : miktar.tr;
  }

  /**
   * Silahın kendi hasar türü çalışma anında belli olur; oyunun sözlüğünde
   * karşılığı yoktur. Avcının Damgası'nın `1d6`'sı bu türdedir.
   */
  const SİLAH_TÜRÜ = "MainWeaponDamageType";

  /**
   * Silah türüne bağlı hasarlar. Değer çalışma anında kuşanılan silahtan
   * gelir ama **hangi silah** olduğu bellidir ve okuyucu için anlamlıdır:
   * Diken Sağanağı menzilli silahın hasarını verir.
   */
  const SİLAH_SINIFLARI = { Melee: "Melee Weapon", Ranged: "Ranged Weapon" };

  function silahAdı(sınıf) {
    const ingilizce = SİLAH_SINIFLARI[sınıf];
    return ingilizce ? hasarTürüAdı(ingilizce) : null;
  }

  /**
   * Tek bir tooltip ifadesini okunur metne çevirir.
   *
   * Terimler oyunun çevirisinden gelir, bağlayıcı sözcükler bizden. Oyun bu
   * ifadeleri çalışma anında sayıya çevirir; rehber sayıyı bilemez ama neye
   * bağlı olduğunu söyleyebilir — okuyucunun asıl ihtiyacı da budur.
   */
  function ifadeyiÇöz(ifade) {
    const düz = ifade.trim();
    if (düz === "") return null;
    if (/^\d+(d\d+)?$/i.test(düz)) return { tr: düz, en: düz };

    const seriTekBaşına = düz.match(/^LevelMapValue\(\s*\w+\s*\)$/i);
    if (seriTekBaşına) {
      const miktar = miktarıÇöz(düz);
      if (miktar) return { tr: `${miktar.tr}${miktar.ekTr}`, en: `${miktar.en}${miktar.ekEn}` };
    }

    // Miktar iç içe parantez taşıyabildiği için tembel eşleşme kullanılır.
    const hasar = düz.match(/^DealDamage\(\s*(.+?)\s*,\s*(\w+)\s*\)$/i);
    if (hasar) {
      /*
       * Hem miktarı hem türü aynı silahtan alan ifade tek bir şey söyler:
       * "o silahın hasarı". Sayıyı yazmaya çalışmak yanıltıcı olur.
       */
      const silahMiktarı = hasar[1].match(/^Main(Melee|Ranged)Weapon$/i);
      if (silahMiktarı) {
        const ad = silahAdı(
          silahMiktarı[1][0].toUpperCase() + silahMiktarı[1].slice(1).toLowerCase(),
        );
        if (ad) return { tr: `${ad.tr} hasarı`, en: `${ad.en} damage` };
      }

      const miktar = miktarıÇöz(hasar[1]);
      if (miktar && hasar[2] === SİLAH_TÜRÜ) {
        return {
          tr: `${ölçü(miktar)} silah hasarı${miktar.ekTr}`,
          en: `${miktar.en} weapon damage${miktar.ekEn}`,
        };
      }

      // `1d8 Yakın Dövüş Silahı hasarı` gibi: miktar sabit, tür silahtan gelir.
      const silahTürü = hasar[2].match(/^Main(Melee|Ranged)WeaponDamageType$/i);
      if (miktar && silahTürü) {
        const ad = silahAdı(silahTürü[1][0].toUpperCase() + silahTürü[1].slice(1).toLowerCase());
        if (ad) {
          return {
            tr: `${ölçü(miktar)} ${ad.tr} hasarı${miktar.ekTr}`,
            en: `${miktar.en} ${ad.en} damage${miktar.ekEn}`,
          };
        }
      }

      const tür = miktar ? hasarTürüAdı(hasar[2]) : null;
      if (tür) {
        return {
          tr: `${ölçü(miktar)} ${tür.tr} hasarı${miktar.ekTr}`,
          en: `${miktar.en} ${tür.en} damage${miktar.ekEn}`,
        };
      }
    }

    const mesafe = düz.match(/^Distance\(\s*([\d.]+)\s*\)$/i);
    if (mesafe) return { tr: `${mesafe[1]} m`, en: `${mesafe[1]} m` };

    const iyileşme = düz.match(/^RegainHitPoints\(\s*(.+?)\s*\)$/i);
    if (iyileşme) {
      const miktar = miktarıÇöz(iyileşme[1]);
      if (miktar) {
        return {
          tr: `${ölçü(miktar)} can puanı${miktar.ekTr}`,
          en: `${miktar.en} hit points${miktar.ekEn}`,
        };
      }
    }

    const geçici = düz.match(/^GainTemporaryHitPoints\(\s*(.+?)\s*\)$/i);
    if (geçici) {
      const miktar = miktarıÇöz(geçici[1]);
      if (miktar) {
        return {
          tr: `${ölçü(miktar)} geçici can puanı${miktar.ekTr}`,
          en: `${miktar.en} temporary hit points${miktar.ekEn}`,
        };
      }
    }

    /*
     * Sarmalayıcısı olmayan çıplak miktar. Koruma Aurası'nın parametresi
     * doğrudan `max(1,CharismaModifier)`'dır; kurtarma atışına eklenen sayıyı
     * anlatır ve bir hasar ya da iyileşme ifadesi değildir.
     */
    const çıplak = miktarıÇöz(düz);
    if (çıplak) return { tr: `${çıplak.tr}${çıplak.ekTr}`, en: `${çıplak.en}${çıplak.ekEn}` };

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
