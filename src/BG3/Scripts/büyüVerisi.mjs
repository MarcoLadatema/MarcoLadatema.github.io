import { birleşikLsxKayıtları, kimliğeÇevir, statKayıtları, öznitelik } from "./oyunVerisi.mjs";

/**
 * Oyunun büyü verisini okuyan ortak katman.
 *
 * Dört üretici aynı kaynağı okur: dokuz stats dosyası, büyü listeleri,
 * varyant birleştirmesi ve sahiplik eşlemesi. Faz 2'de tooltip mantığı iki
 * üreticide kopyalanmıştı ve **her kopyada ayrı bir hata** doğdu — biri
 * geliştirici notunu sayfaya bastı, diğeri yer tutucuyu çözmedi. O ders bu
 * modülün varlık sebebidir.
 *
 * Burada büyüye özgü alanların yalnızca **birden fazla üreticinin okuduğu**
 * olanları yorumlanır. `hasarTürleri` ırk hareketleri gelince ikinci
 * okuyucusunu buldu ve buraya taşındı; okul ve menzil hâlâ `büyüÜret.mjs`'in,
 * kaynak `sınıfHareketiÜret.mjs`'in işidir.
 */

const EN_YÜKSEK_BÜYÜ_SEVİYESİ = 6;

/** Karşılıklar oyunun resmî çevirisinden doğrulanmıştır (karar 56). */
const OKULLAR = {
  Abjuration: "sakınma",
  Conjuration: "çağırma",
  Divination: "kehanet",
  Enchantment: "efsun",
  Evocation: "oluşturma",
  Illusion: "illüzyon",
  Necromancy: "ölüm-büyüsü",
  Transmutation: "dönüştürme",
};

/** Büyü verisi tek dosyada değil, etki türüne göre dokuza bölünmüş. */
const BÜYÜ_DOSYALARI = [
  "Spell_Target.txt",
  "Spell_Projectile.txt",
  "Spell_ProjectileStrike.txt",
  "Spell_Shout.txt",
  "Spell_Zone.txt",
  "Spell_Throw.txt",
  "Spell_Teleportation.txt",
  "Spell_Rush.txt",
  "Spell_Wall.txt",
];

/**
 * `UseCosts` içindeki aksiyon kaynağı kullanım süresini belirler. Sıra
 * anlamlıdır: bir büyü hem aksiyon hem büyü hanesi harcayabilir, bakılan
 * aksiyon türüdür.
 */
const KULLANIM_SÜRELERİ = [
  ["ReactionActionPoint", "reaksiyon"],
  ["BonusActionPoint", "bonus-aksiyon"],
  ["ActionPoint", "aksiyon"],
];

/** Karşılıklar oyunun resmî çevirisinden doğrulanmıştır (karar 56). */
const HASAR_TÜRLERİ = {
  Slashing: "kesme",
  Piercing: "delme",
  Bludgeoning: "ezme",
  Fire: "ateş",
  Cold: "soğuk",
  Lightning: "yıldırım",
  Acid: "asit",
  Poison: "zehir",
  Radiant: "ışıltı",
  Necrotic: "çürüme",
  Force: "güç",
  Thunder: "ses",
  Psychic: "psişik",
};

/**
 * @param çeviri `çeviriDeposu()` örneği
 * @param metin  tooltip çözücüsünün `metin` işlevi; gösterim adları bundan geçer
 */
export function büyüVerisi(çeviri, metin) {
  const okuyucular = BÜYÜ_DOSYALARI.map((dosya) => statKayıtları(dosya));

  /**
   * Büyü dokuz dosyadan hangisindeyse oradan okunur; ilk bulan kazanır.
   *
   * Karşılaştırma `null` ile yapılır, doğruluk değeriyle değil: bazbüyülerin
   * `Level` alanı `"0"`'dır ve doğruluk kontrolü onları yok sayar.
   */
  function büyüAlanı(büyüAdı, alanAdı) {
    for (const okuyucu of okuyucular) {
      if (!okuyucu.varMı(büyüAdı)) continue;
      const değer = okuyucu.alan(büyüAdı, alanAdı);
      if (değer !== null) return değer;
    }
    return null;
  }

  function büyüVarMı(büyüAdı) {
    return okuyucular.some((okuyucu) => okuyucu.varMı(büyüAdı));
  }

  function büyününÜstü(büyüAdı) {
    for (const okuyucu of okuyucular) {
      if (okuyucu.varMı(büyüAdı)) return okuyucu.üstü(büyüAdı);
    }
    return null;
  }

  function bayraklar(büyüAdı) {
    return (büyüAlanı(büyüAdı, "SpellFlags") ?? "").split(";").map((bayrak) => bayrak.trim());
  }

  // #region Kesinti (reaksiyon) kayıtları

  /**
   * Reaksiyon bedeli büyünün kendisinde **yazmaz**: Şeytani Sitem'in
   * `UseCosts` alanı yalnızca `SpellSlotsGroup` der ve aksiyon türü hiç
   * geçmez. Bedeli ayrı bir `InterruptData` kaydı taşır ve büyü ona
   * `InterruptPrototype` alanıyla işaret eder (Faz 5a).
   */
  const kesintiler = statKayıtları("Interrupt.txt");

  function tepkiMi(büyüAdı) {
    const kesinti = büyüAlanı(büyüAdı, "InterruptPrototype");
    if (!kesinti) return false;
    return (kesintiler.alan(kesinti, "Cost") ?? "").includes("ReactionActionPoint");
  }

  /**
   * Aksiyon türü; hiçbir aksiyon kaynağı harcanmıyorsa `null`.
   *
   * Varsayılan **burada verilmez.** Büyülerde aksiyon türü bilinmiyorsa
   * "aksiyon" saymak makuldür; sınıf hareketlerinde değildir — 13 hareket
   * gerçekten bedelsizdir ya da pasif tetiklenir. Varsayımı üretici koyar.
   */
  function kullanımSüresi(büyüAdı, varyantlar) {
    /* Kesinti kaydı büyünün kendi bedelini geçersiz kılar; reaksiyon oradan gelir. */
    if (varyantlar.some(tepkiMi)) return "reaksiyon";

    const maliyet = büyüAlanı(büyüAdı, "UseCosts") ?? "";
    for (const [anahtar, karşılık] of KULLANIM_SÜRELERİ) {
      if (maliyet.includes(anahtar)) return karşılık;
    }
    return null;
  }

  /**
   * Kaydın verdiği hasar türleri. `DamageType` **birincil** türü tutar;
   * ikincil tür yalnızca hasar ifadelerinde görünür — Buz Hançeri delme, Buz
   * Fırtınası ezme, Böcek Sürüsü delme hasarını böyle ekler. Bu yüzden alan
   * doluyken de metne bakılır.
   */
  function hasarTürleri(büyüAdı) {
    const bulunan = [];
    const ekle = (karşılık) => {
      if (karşılık && !bulunan.includes(karşılık)) bulunan.push(karşılık);
    };

    ekle(HASAR_TÜRLERİ[(büyüAlanı(büyüAdı, "DamageType") ?? "").trim()]);

    for (const alanAdı of ["TooltipDamageList", "DescriptionParams"]) {
      const öncekiSayı = bulunan.length;
      for (const eş of (büyüAlanı(büyüAdı, alanAdı) ?? "").matchAll(/DealDamage\(([^)]*)\)/g)) {
        for (const parça of eş[1].split(",")) ekle(HASAR_TÜRLERİ[parça.trim()]);
      }
      if (bulunan.length > öncekiSayı) break;
    }
    return bulunan;
  }

  // #endregion

  // #region Varyant birleştirmesi

  const büyüListeleri = birleşikLsxKayıtları("Lists/SpellLists.lsx", "SpellList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    ad: öznitelik(gövde, "Name") ?? "",
    büyüler: (öznitelik(gövde, "Spells") ?? "").split(";").filter(Boolean),
  }));

  /** Liste `UUID`'sinden içindeki stats adlarına. */
  const büyüListesiHaritası = new Map(büyüListeleri.map((liste) => [liste.kimlik, liste.büyüler]));

  const adaylar = [...new Set(büyüListeleri.flatMap((liste) => liste.büyüler))].filter(büyüVarMı);
  const adayKümesi = new Set(adaylar);

  /** Gösterim adı hem birleştirme ölçütüdür hem kaydın alanı; iki kez çözülmez. */
  const adBelleği = new Map();

  function gösterimAdı(büyüAdı) {
    if (!adBelleği.has(büyüAdı)) {
      adBelleği.set(büyüAdı, metin(büyüAlanı(büyüAdı, "DisplayName"), büyüAdı));
    }
    return adBelleği.get(büyüAdı);
  }

  function aynıAd(soldaki, sağdaki) {
    return Boolean(soldaki && sağdaki && soldaki.tr === sağdaki.tr && soldaki.en === sağdaki.en);
  }

  /**
   * Aynı kaydın varyantlarını tek kayda indirger.
   *
   * Ölçüt iki koşulludur: **aynı `using` kökü ve aynı gösterim adı.**
   *
   * Zincir tek başına yetmiyordu. Duergar'ın hane harcamadan kullandığı Büyüt,
   * `using` ile ana kayıttan türer ve oyunda da "Büyüt" adıyla görünür — tek
   * sayfa olmaları doğrudur. Dört Element Ekolü disiplinleri ise aynı biçimde
   * türetilmiştir ama oyun onlara **kendi adlarını** verir:
   * `Projectile_RayOfFrost_Monk`'un adı Buz Işını değil "Dağ Soğuğu"dur.
   * Yalnızca zincire bakan ölçüt bu 13 yeteneği ana büyünün içinde eritiyor,
   * varlıklarını rehberden tümüyle siliyordu (Faz 5 açılış denetimi).
   *
   * Ad tek başına da yetmez: "Yıldırım Oku" hem `Zone_LightningBolt` hem
   * `Projectile_LightningArrow` için resmî çeviridir ama aralarında miras bağı
   * yoktur — zincir koşulu onları ayrı tutar (karar 30).
   */
  function kökBüyü(büyüAdı) {
    const ad = gösterimAdı(büyüAdı);
    let şimdiki = büyüAdı;
    const görülen = new Set([şimdiki]);
    for (;;) {
      const üst = büyününÜstü(şimdiki);
      if (!üst || !adayKümesi.has(üst) || görülen.has(üst)) break;
      if (!aynıAd(gösterimAdı(üst), ad)) break;
      görülen.add(üst);
      şimdiki = üst;
    }
    // Döngüsel `using` bağlarında (Shield'in Wizard/Sorcerer çifti gibi) hiçbir
    // kayıt kök değildir; kararlı bir seçim için ad sırası kullanılır.
    const üst = büyününÜstü(şimdiki);
    return görülen.size > 1 && üst && adayKümesi.has(üst) && aynıAd(gösterimAdı(üst), ad)
      ? [...görülen].sort()[0]
      : şimdiki;
  }

  /** Kök adı → o köke inen varyantların tamamı. */
  const kökler = new Map();
  for (const büyüAdı of adaylar) {
    const kök = kökBüyü(büyüAdı);
    if (!kökler.has(kök)) kökler.set(kök, []);
    kökler.get(kök).push(büyüAdı);
  }

  // #endregion

  // #region Sahiplik eşlemesi

  const sınıfTanımları = birleşikLsxKayıtları(
    "ClassDescriptions/ClassDescriptions.lsx",
    "ClassDescription",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      üstKimlik: öznitelik(gövde, "ParentGuid"),
      ilerlemeTablosu: öznitelik(gövde, "ProgressionTableUUID"),
      adTanıtıcısı: gövde.match(/id="DisplayName"[^>]*handle="([^"]*)"/)?.[1] ?? null,
    }),
  );

  const ilerlemeler = birleşikLsxKayıtları(
    "Progressions/Progressions.lsx",
    "Progression",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      tabloKimliği: öznitelik(gövde, "TableUUID"),
      atıflar: `${öznitelik(gövde, "Selectors") ?? ""};${öznitelik(gövde, "AddSpells") ?? ""}`,
      eklenenPasifler: öznitelik(gövde, "PassivesAdded") ?? "",
    }),
  );

  /** Sınıf kimlikleri `sınıfÜret.mjs` ile birebir aynı kuralla üretilir. */
  const sınıfKimlikleri = new Map();
  const altSınıfKimlikleri = new Map();
  const ingilizceSınıfAdları = new Map();

  for (const tanım of sınıfTanımları) {
    const ad = çeviri.metin(tanım.adTanıtıcısı);
    if (!ad || tanım.üstKimlik) continue;
    sınıfKimlikleri.set(tanım.kimlik, kimliğeÇevir(ad.tr));
    ingilizceSınıfAdları.set(ad.en, kimliğeÇevir(ad.tr));
  }

  /** Alt sınıf kimliği üst sınıfla öneklenir (karar 29). */
  for (const tanım of sınıfTanımları) {
    const ad = çeviri.metin(tanım.adTanıtıcısı);
    const üstKimlik = tanım.üstKimlik ? sınıfKimlikleri.get(tanım.üstKimlik) : null;
    if (!ad || !üstKimlik) continue;
    altSınıfKimlikleri.set(tanım.kimlik, `${üstKimlik}-${kimliğeÇevir(ad.tr)}`);
  }

  const tablodanSahibe = new Map();
  for (const tanım of sınıfTanımları) {
    if (!tanım.ilerlemeTablosu) continue;
    const kök = tanım.üstKimlik ?? tanım.kimlik;
    const sınıf = sınıfKimlikleri.get(kök);
    if (!sınıf) continue;
    tablodanSahibe.set(tanım.ilerlemeTablosu, {
      sınıf,
      altSınıf: altSınıfKimlikleri.get(tanım.kimlik) ?? null,
    });
  }

  const listeninSahipleri = new Map();

  function listeyeSahipEkle(listeKimliği, sahip) {
    if (!listeninSahipleri.has(listeKimliği)) listeninSahipleri.set(listeKimliği, []);
    listeninSahipleri.get(listeKimliği).push(sahip);
  }

  for (const ilerleme of ilerlemeler) {
    const sahip = tablodanSahibe.get(ilerleme.tabloKimliği);
    if (!sahip) continue;
    for (const eş of ilerleme.atıflar.matchAll(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g)) {
      listeyeSahipEkle(eş[0], sahip);
    }
  }

  /**
   * Ada bakan ikinci yol. Parşömen listeleri ilerlemelerden çağrılmaz
   * ("Wizard spell scroll list") ama o büyüler de sınıfa aittir. Kırılgandır;
   * eşleşmeyen liste adları raporlanır.
   */
  const eşleşmeyenListeler = [];
  for (const liste of büyüListeleri) {
    if (listeninSahipleri.has(liste.kimlik)) continue;
    const eşleşen = [...ingilizceSınıfAdları.entries()].find(([ingilizce]) =>
      liste.ad.toLowerCase().includes(ingilizce.toLowerCase()),
    );
    if (eşleşen) listeyeSahipEkle(liste.kimlik, { sınıf: eşleşen[1], altSınıf: null });
    else if (liste.büyüler.length > 0) eşleşmeyenListeler.push(liste.ad);
  }

  const sahipler = new Map();

  function sahipEkle(kayıtAdı, sahip) {
    if (!sahipler.has(kayıtAdı))
      sahipler.set(kayıtAdı, { sınıflar: new Set(), altSınıflar: new Set() });
    const küme = sahipler.get(kayıtAdı);
    küme.sınıflar.add(sahip.sınıf);
    if (sahip.altSınıf) küme.altSınıflar.add(sahip.altSınıf);
  }

  for (const liste of büyüListeleri) {
    for (const sahip of listeninSahipleri.get(liste.kimlik) ?? []) {
      for (const kayıtAdı of liste.büyüler) sahipEkle(kayıtAdı, sahip);
    }
  }

  /**
   * Üçüncü yol: pasif zinciri.
   *
   * Savaş Ustası manevraları, Gizli Saldırı ve Pervasız Saldırı hiçbir
   * ilerlemeden doğrudan çağrılmaz. İlerleme bir **pasif** seçtirir ya da
   * ekler, pasif de hareketi `UnlockSpell(...)` ile açar. Bu yol okunmadan 15
   * sınıf hareketi sahipsiz kalıyordu — Dövüşçü'nün en önemli seçimi dahil.
   */
  const pasifler = statKayıtları("Passive.txt");
  const pasifinAçtıkları = new Map();
  for (const pasifAdı of pasifler.adlar()) {
    const açılan = [
      ...(pasifler.alan(pasifAdı, "Boosts") ?? "").matchAll(/UnlockSpell\(([^,)]+)/g),
    ].map((eş) => eş[1].trim());
    if (açılan.length > 0) pasifinAçtıkları.set(pasifAdı, açılan);
  }

  const pasifListeleri = new Map(
    birleşikLsxKayıtları("Lists/PassiveLists.lsx", "PassiveList", ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      pasifler: (öznitelik(gövde, "Passives") ?? "")
        .split(",")
        .map((ad) => ad.trim())
        .filter(Boolean),
    })).map((kayıt) => [kayıt.kimlik, kayıt.pasifler]),
  );

  for (const ilerleme of ilerlemeler) {
    const sahip = tablodanSahibe.get(ilerleme.tabloKimliği);
    if (!sahip) continue;

    const pasifAdayları = new Set(
      ilerleme.eklenenPasifler
        .split(";")
        .map((ad) => ad.trim())
        .filter(Boolean),
    );
    for (const eş of ilerleme.atıflar.matchAll(/SelectPassives\(([0-9a-f-]{36})/g)) {
      for (const pasifAdı of pasifListeleri.get(eş[1]) ?? []) pasifAdayları.add(pasifAdı);
    }
    for (const pasifAdı of pasifAdayları) {
      for (const kayıtAdı of pasifinAçtıkları.get(pasifAdı) ?? []) sahipEkle(kayıtAdı, sahip);
    }
  }

  /** Bir kökün sahipleri, varyantlarının birleşimidir; varyantlar farklı listelerden gelir. */
  function sahiplerini(varyantlar) {
    const sınıflar = new Set();
    const altSınıflar = new Set();
    for (const varyant of varyantlar) {
      const küme = sahipler.get(varyant);
      if (!küme) continue;
      for (const sınıf of küme.sınıflar) sınıflar.add(sınıf);
      for (const altSınıf of küme.altSınıflar) altSınıflar.add(altSınıf);
    }
    return { sınıflar: [...sınıflar].sort(), altSınıflar: [...altSınıflar].sort() };
  }

  // #endregion

  return {
    büyüAlanı,
    büyüVarMı,
    büyününÜstü,
    bayraklar,
    gösterimAdı,
    kullanımSüresi,
    hasarTürleri,
    kökler,
    büyüListeleri: büyüListesiHaritası,
    sahiplerini,
    eşleşmeyenListeler,
    ...sınıflandır(),
  };

  // #region Sınıflandırma ve kimlik

  /**
   * Hangi kökün hangi koleksiyona ve hangi kimliğe gittiğini belirler.
   *
   * Bu, katmanın "büyüye özgü alan yorumlamam" kuralının bilinçli istisnasıdır.
   * `seviye` ve `okul` yalnızca kaydın **var olup olmadığını** belirlediği için
   * burada okunur; hasar, menzil ve kaynak hâlâ üreticilerin işidir.
   *
   * Sebebi `sınıfÜret.mjs`: seviye tablosundaki seçenekleri kayıtlara bağlamak
   * için kimliği bilmesi gerekiyor (karar 57) ve kimlik kuralını üçüncü kez
   * kopyalamak, üç kopyanın zamanla ayrışması demekti. Kimliğin tek otoritesi
   * burasıdır; üreticiler onu hesaplamaz, okur.
   */
  function sınıflandır() {
    const atlananlar = { adsız: [], okulsuz: [], seviyesiYüksek: [], sahipsiz: [] };
    const bazbüyüSayılanlar = [];
    const büyüAdayları = [];
    const hareketAdayları = [];

    for (const [statAdı, varyantlar] of kökler) {
      const ad = gösterimAdı(statAdı);
      if (!ad) {
        atlananlar.adsız.push(statAdı);
        continue;
      }

      if (!bayraklar(statAdı).includes("IsSpell")) {
        /* Sahibi bir sınıfa çözülemeyen hareket bu koleksiyona ait değil (karar 63). */
        const sahipler = sahiplerini(varyantlar);
        if (sahipler.sınıflar.length === 0) {
          atlananlar.sahipsiz.push(`${ad.tr} (${statAdı})`);
          continue;
        }
        hareketAdayları.push({ statAdı, varyantlar, ad, sahipler });
        continue;
      }

      const okul = OKULLAR[(büyüAlanı(statAdı, "SpellSchool") ?? "").trim()];
      if (!okul) {
        atlananlar.okulsuz.push(statAdı);
        continue;
      }

      /*
       * `Level` alanı olmayan büyü bazbüyüdür. Bazbüyülerin çoğu `Level "0"`
       * yazar ama hepsi yazmaz: Gözbağı ve Gürültülü Kılıç alanı hiç taşımıyor
       * ve seviyesizliği eleme ölçütü sayan eski kural ikisini de düşürüyordu.
       */
      const hamSeviye = büyüAlanı(statAdı, "Level");
      if (hamSeviye === null) bazbüyüSayılanlar.push(statAdı);
      const seviye = hamSeviye === null ? 0 : Number(hamSeviye);
      if (seviye > EN_YÜKSEK_BÜYÜ_SEVİYESİ) {
        atlananlar.seviyesiYüksek.push(`${statAdı} (${seviye})`);
        continue;
      }

      büyüAdayları.push({ statAdı, varyantlar, ad, seviye, okul });
    }

    /**
     * Kimlik ancak bütün adlar hesaplandıktan sonra verilebilir: çakışma tek
     * bir kayda bakarak görülemez. Resmî çeviri iki kayda aynı adı verdiğinde
     * kimliğe ayırt edici bir ek gelir (karar 30) — büyüde okul, harekette
     * sahip sınıf. Ayrım sıraya değil içeriğe dayandığı için yeni bir kayıt
     * eklendiğinde var olan kimlikler kaymaz.
     */
    function kimlikAta(adaylar, ekBelirle) {
      const adaGöre = new Map();
      for (const aday of adaylar) {
        const temel = kimliğeÇevir(aday.ad.tr);
        if (!adaGöre.has(temel)) adaGöre.set(temel, []);
        adaGöre.get(temel).push(aday);
      }

      const ekAlanlar = [];
      for (const [temel, küme] of adaGöre) {
        for (const aday of küme) {
          aday.kimlik = küme.length === 1 ? temel : `${temel}-${ekBelirle(aday)}`;
          if (küme.length > 1) ekAlanlar.push(`${aday.kimlik} (${aday.ad.en})`);
        }
      }
      return ekAlanlar;
    }

    const okulEklenenler = kimlikAta(büyüAdayları, (aday) => aday.okul);
    const sınıfEklenenler = kimlikAta(hareketAdayları, (aday) => aday.sahipler.sınıflar[0]);

    /**
     * Herhangi bir varyant adından kayda ulaşan tablo.
     *
     * Büyü listeleri kökü değil varyantı taşıyabilir; seçenek bağlanırken
     * elimizde olan ad odur.
     */
    const kayıtTablosu = new Map();
    for (const aday of büyüAdayları) {
      for (const varyant of aday.varyantlar) {
        kayıtTablosu.set(varyant, { koleksiyon: "büyüler", kimlik: aday.kimlik });
      }
    }
    for (const aday of hareketAdayları) {
      for (const varyant of aday.varyantlar) {
        kayıtTablosu.set(varyant, { koleksiyon: "sınıfHareketleri", kimlik: aday.kimlik });
      }
    }

    return {
      büyüKayıtları: büyüAdayları,
      hareketKayıtları: hareketAdayları,
      kimlikBul: (statAdı) => kayıtTablosu.get(statAdı) ?? null,
      sınıflandırmaRaporu: {
        atlananlar,
        bazbüyüSayılanlar,
        okulEklenenler,
        sınıfEklenenler,
        büyüDeğil: hareketAdayları.length + atlananlar.sahipsiz.length,
      },
    };
  }

  // #endregion
}
