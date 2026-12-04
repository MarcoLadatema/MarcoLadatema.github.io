import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  statKayıtları,
  tanıtıcı,
  yerTutucuVarMı,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { büyüVerisi } from "./büyüVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import {
  boşSayaç,
  boşYorumBlokları,
  kaydıBirleştir,
  budamaRaporuMetni,
  çeviriRaporuMetni,
  özet,
} from "./birleştirici.mjs";

/**
 * Sınıf ailesini (sınıf, alt sınıf, seviye kaydı) oyun verisinden üretir.
 *
 * Karar 28a gereği yalnızca betiğin sahibi olduğu alanlar yazılır; elle
 * yazılmış yorumlar korunur. Kaynak eşlemesi ve birleştirme kuralları
 * Documentation/Decisions/VeriŞeması.md içindedir.
 *
 * Çalıştırma: node src/BG3/Scripts/sınıfÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

// #region Eşleme tabloları

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";
const EN_YÜKSEK_SEVİYE = 12;

/** `PrimaryAbility` / `SpellCastingAbility` sayısal enum'u. 0 = yok. */
const KABİLİYET_SIRASI = [null, "güç", "çeviklik", "dayanıklılık", "zeka", "bilgelik", "karizma"];

/** `Boosts` içindeki kurtarma atışı adları İngilizcedir. */
const İNGİLİZCE_KABİLİYETLER = {
  Strength: "güç",
  Dexterity: "çeviklik",
  Constitution: "dayanıklılık",
  Intelligence: "zeka",
  Wisdom: "bilgelik",
  Charisma: "karizma",
};

/** `BaseHp` sınıfın can zarını belirler; oyun zarı ayrı bir alanda tutmuyor. */
const CAN_ZARLARI = { 12: "d12", 10: "d10", 8: "d8", 6: "d6" };

const ZIRH_YETERLİLİKLERİ = {
  LightArmor: "hafif",
  MediumArmor: "orta",
  HeavyArmor: "ağır",
  Shields: "kalkan",
};

/**
 * Silah yeterlilikleri serbest metindir ve iki dilde yazılır. Oyun bu
 * tanıtıcıları yapısal olarak çevrilmiş metne bağlamadığı için karşılık
 * İngilizce gösterim adı üzerinden aranır; Türkçesi yine oyunun kendi
 * yerelleştirmesinden gelir (karar 6). Çözülemeyen ad raporlanır.
 */
const SİLAH_YETERLİLİK_ADLARI = {
  SimpleWeapons: "Simple Weapons",
  MartialWeapons: "Martial Weapons",
  HandCrossbows: "Hand Crossbows",
  LightCrossbows: "Light Crossbows",
  Longswords: "Longswords",
  Rapiers: "Rapiers",
  Shortswords: "Shortswords",
  Clubs: "Clubs",
  Daggers: "Daggers",
  Javelins: "Javelins",
  Maces: "Maces",
  Quarterstaffs: "Quarterstaffs",
  Scimitars: "Scimitars",
  Sickles: "Sickles",
  Spears: "Spears",
  Morningstars: "Morningstars",
  Flails: "Flails",
  MusicalInstrument: "Musical Instrument",
};

/** 4/8/12. seviyelerdeki marifet seçimi. */
const MARİFET_METNİ = "Feat";

/**
 * Seviye kazanımlarının bir kısmı pasif olarak değil "seç" yönergesi olarak
 * verilir: `SelectSpells(<liste>,2,0)` iki büyü seçtirir. Buradaki kalıplar
 * kazanımın **başlığını** kurar; listenin kendisi `seçenekler()` ile açılır ve
 * her seçenek kaydına bağlanır (karar 57).
 *
 * Metinler oyunun çevirisinden gelmez, bizimdir. Üretilen içerikte oyuna ait
 * olmayan tek metin budur; sayı yerine `{adet}` yazılır.
 */
const SEÇİM_KALIPLARI = {
  SelectSpells: {
    tür: "büyü",
    tr: "{adet} büyü seç",
    enTekil: "Choose {adet} spell",
    enÇoğul: "Choose {adet} spells",
  },
  SelectPassives: {
    tür: "özellik",
    tr: "{adet} özellik seç",
    enTekil: "Choose {adet} feature",
    enÇoğul: "Choose {adet} features",
  },
  SelectSkills: {
    tür: "yeterlilik",
    tr: "{adet} yetenek seç",
    enTekil: "Choose {adet} skill",
    enÇoğul: "Choose {adet} skills",
  },
  SelectSkillsExpertise: {
    tür: "yeterlilik",
    tr: "{adet} yetenekte uzman ol",
    enTekil: "Gain expertise in {adet} skill",
    enÇoğul: "Gain expertise in {adet} skills",
    /*
     * Uzmanlığın ne yaptığı oyunda metin olarak yazmaz; kural motorda durur.
     * Satır tek başına "uzman ol" dediğinde okuyucu ne kazandığını bilmiyor,
     * bu yüzden doğrulanmış olgu olarak yazılır (karar 55'in yolu).
     */
    açıklamaTr: "Uzmanlık, o yetenekteki yeterlilik bonusunu iki katına çıkarır.",
    açıklamaEn: "Expertise doubles your proficiency bonus for that skill.",
  },
  /*
   * Sürü Bekçisi ve Totem Savaşçısı 4. seviyeden itibaren her seviyede daha
   * önce seçtikleri bir özelliği başkasıyla **değiştirebilir**. Oyuncunun
   * gerçek bir kararıdır ve 18 seviye kaydında hiç görünmüyordu.
   */
  ReplacePassives: {
    tür: "özellik",
    tr: "{adet} özelliği değiştir",
    enTekil: "Replace {adet} feature",
    enÇoğul: "Replace {adet} features",
  },
  /* Ozan 1. seviyede enstrümanını, Çelik Şakıtan 2. seviyede ekipmanını seçer. */
  SelectEquipment: {
    tür: "ekipman",
    tr: "{adet} ekipman seç",
    enTekil: "Choose {adet} piece of equipment",
    enÇoğul: "Choose {adet} pieces of equipment",
  },
};

/**
 * Sıfırıncı seviye büyüler ayrı bir addır ve oyuncu için ayrı bir kaynaktır;
 * "4 büyü seç" ile "4 bazbüyü seç" aynı şey değildir. Terimler oyunun resmî
 * çevirisinden alınmıştır.
 */
const BAZBÜYÜ_KALIBI = {
  tür: "büyü",
  tr: "{adet} bazbüyü seç",
  enTekil: "Choose {adet} cantrip",
  enÇoğul: "Choose {adet} cantrips",
};

/**
 * Seçim yönergesinin dördüncü argümanı, seçilen şeyin ne olduğunu söyleyen
 * bir etikettir. Çoğu etiket sınıf adı taşır ve gerçekten büyü seçtirir
 * (`BardSpells`, `SorcererCantrip`), ama bir kısmı **büyü değildir**:
 * Mistik Okçu'nun okları motorda büyü olarak tanımlıdır ama oyuncu için
 * ayrı bir kaynaktır ve "büyü seç" demek yanıltıcı olur.
 *
 * Adlar oyunun resmî çevirisindendir.
 */
const ÖZEL_SEÇİM_ETİKETLERİ = {
  ArcaneShot: { tr: "Mistik Atış", enTekil: "Arcane Shot", enÇoğul: "Arcane Shots" },
  MysticArcanum: { tr: "Mistik Muamma", enTekil: "Mystic Arcanum", enÇoğul: "Mystic Arcana" },
  Reaper: { tr: "Hasatçı", enTekil: "Reaper", enÇoğul: "Reapers" },
  /* Cins isim; cümlenin ortasında küçük harfle yazılır — diğerleri oyunun özel adlarıdır. */
  BardInstrument: { tr: "enstrüman", enTekil: "instrument", enÇoğul: "instruments" },
};

// #endregion

// #region Oyun verisini oku

const çeviri = çeviriDeposu();
const pasifTanımları = statKayıtları("Passive.txt");

/** Tooltip metinleri üreticiler arasında paylaşılır; bkz. tooltipMetni.mjs */
const tooltip = tooltipÇözücüsü(çeviri);

/*
 * Büyü verisinin okunması ve kayıt kimlikleri `büyüVerisi.mjs`'te durur.
 * Bu üretici de oraya bağlanır: seviye tablosundaki seçenekleri kayıtlara
 * bağlamak kimliği bilmeyi gerektiriyor (karar 57) ve kuralı burada yeniden
 * yazmak dördüncü bir kopya olurdu.
 */
const { büyüAlanı, büyüListeleri, kimlikBul } = büyüVerisi(
  çeviri,
  (tanıtıcıAdı, kaynak, parametreler) => tooltip.metin(tanıtıcıAdı, kaynak, parametreler),
);

/**
 * Listede gerçek bir büyü var mı?
 *
 * Büyü hanesi olmadan büyü yapan sınıflar var — Dört Element Ekolü İrfan ile
 * büyü yapar ama Ki puanı harcar. Haneye bakan bir ölçüt onu büyü yapmayan
 * bir alt sınıf sanar.
 *
 * Öte yandan sınıf kabiliyetleri de motorda büyü olarak tanımlıdır: Keşiş'in
 * Sabırlı Savunma ve Rüzgâr Adımı kabiliyetleri büyü listesinde durur. Onları
 * ayıran şey `SpellSchool` alanının olmamasıdır — bir büyü okulu, kabiliyetin
 * değil büyünün özelliğidir.
 *
 * Ölçüt önce `Level` alanını da arıyordu ve okuyucunun iptal düzeltmesiyle
 * yanlış tarafa düştü: disiplinler `data "Level" ""` yazarak seviyeyi iptal
 * eder (Ki harcarlar, hane değil) ama okullarını korurlar. Seviye şartı Dört
 * Element Ekolü'nü büyü yapmayan bir alt sınıf sayıyordu; oysa oyun o alt
 * sınıfın büyü kabiliyetini İrfan olarak beyan eder ve disiplinlerin kurtarma
 * zorluğu İrfan'a bağlıdır (karar 61).
 */
function gerçekBüyüListesiMi(listeKimliği) {
  const büyüler = büyüListeleri.get(listeKimliği);
  if (!büyüler) return false;

  return büyüler.some((büyü) => büyüAlanı(büyü, "SpellSchool") !== null);
}

/**
 * Sınıf ya da alt sınıf büyü yapıyor mu?
 *
 * İki yoldan biri yeter: büyü hanesi kazanmak, ya da gerçek büyü içeren bir
 * listeden **seçim yaptırmak**. `SpellCastingAbility` alanı tek başına
 * güvenilmezdir — Keşiş ve Barbar temizlenmemiş değer taşır.
 *
 * `AddSpells` sayılmaz. Aradaki fark oyuncu açısından gerçektir: Vahşiyürek
 * barbar 3. seviyede Hayvanlarla Konuş büyüsünü **verilir** ve başka büyü
 * almaz — bu bir kabiliyet, dağarcık değil. Dört Element Ekolü ise 3'ten 12'ye
 * her seviyede listeden büyü **seçer**. İkisi de gerçek büyü kazandırır ama
 * yalnızca ikincisi büyü yapan bir alt sınıftır.
 */
function büyüKazandırıyorMu(kayıtlar) {
  if (kayıtlar.some((kayıt) => haneDeğişiklikleri(kayıt.boosts).length > 0)) return true;

  return kayıtlar.some((kayıt) =>
    [...kayıt.seçimler.matchAll(/SelectSpells\(([0-9a-f-]{36})/g)].some((eş) =>
      gerçekBüyüListesiMi(eş[1]),
    ),
  );
}

/**
 * Bir büyü listesinin tamamı bazbüyüden mi oluşuyor?
 *
 * Seçim yönergesinin argümanları bunu söylemez — üçüncü argüman büyü seviyesi
 * değildir ve dördüncü argüman çoğu zaman boştur. Liste adına bakmak da
 * kırılgandır. Tek sağlam ölçüt listedeki büyülerin kendi `Level` alanıdır.
 */
function bazbüyüListesiMi(listeKimliği) {
  const büyüler = büyüListeleri.get(listeKimliği);
  if (!büyüler || büyüler.length === 0) return false;

  let bilinen = 0;
  for (const büyü of büyüler) {
    const seviye = büyüAlanı(büyü, "Level");
    if (seviye !== null) {
      if (Number(seviye) !== 0) return false;
      bilinen += 1;
    }
  }
  return bilinen > 0;
}

const sınıfTanımları = birleşikLsxKayıtları(
  "ClassDescriptions/ClassDescriptions.lsx",
  "ClassDescription",
  ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    oyunAdı: öznitelik(gövde, "Name"),
    üstKimlik: öznitelik(gövde, "ParentGuid"),
    ilerlemeTablosu: öznitelik(gövde, "ProgressionTableUUID"),
    adTanıtıcısı: tanıtıcı(gövde, "DisplayName"),
    açıklamaTanıtıcısı: tanıtıcı(gövde, "Description"),
    canPuanı: Number(öznitelik(gövde, "BaseHp")),
    seviyeBaşınaSağlık: Number(öznitelik(gövde, "HpPerLevel")),
    birincilKabiliyet: Number(öznitelik(gövde, "PrimaryAbility")),
    büyüKabiliyeti: Number(öznitelik(gövde, "SpellCastingAbility")),
  }),
);

/**
 * Oyunun karakter yaratımında önerdiği kabiliyet dağıtımı. Sınıf seçildiğinde
 * puanlar bu değerlere göre dolar; oyuncunun ekranda gördüğü ilk sayılar
 * bunlardır ve rehberde hiç yoktu.
 *
 * Değerler puan alım sisteminin çıktısıdır: 27 puan, 8–15 aralığı. Irk ve
 * geçmişten gelen +2/+1 bunlara **eklenir**, burada yer almaz.
 */
const önerilenDağıtımlar = new Map(
  birleşikLsxKayıtları(
    "CharacterCreationPresets/AbilityDistributionPresets.lsx",
    "AbilityDistributionPreset",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      sınıf: öznitelik(gövde, "ClassUUID"),
      dağıtım: {
        güç: Number(öznitelik(gövde, "Strength")),
        çeviklik: Number(öznitelik(gövde, "Dexterity")),
        dayanıklılık: Number(öznitelik(gövde, "Constitution")),
        zeka: Number(öznitelik(gövde, "Intelligence")),
        bilgelik: Number(öznitelik(gövde, "Wisdom")),
        karizma: Number(öznitelik(gövde, "Charisma")),
      },
    }),
  ).map((ön) => [ön.sınıf, ön.dağıtım]),
);

const ilerlemeKayıtları = birleşikLsxKayıtları(
  "Progressions/Progressions.lsx",
  "Progression",
  ({ gövde, kendiGövdesi }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    seviye: Number(öznitelik(gövde, "Level")),
    tabloKimliği: öznitelik(gövde, "TableUUID"),
    // Her sınıfın, o sınıfa multiclass ile girildiğinde uygulanan ayrı bir
    // 1. seviyesi var. Süzülmezse her sınıf 12 yerine 13 seviye verir.
    multiclassMı: öznitelik(gövde, "IsMulticlass") === "true",
    altSınıfAçarMı: kendiGövdesi.includes('id="SubClasses"'),
    marifetVerirMi: öznitelik(gövde, "AllowImprovement") === "true",
    boosts: öznitelik(gövde, "Boosts") ?? "",
    pasifler: (öznitelik(gövde, "PassivesAdded") ?? "").split(";").filter(Boolean),
    seçimler: `${öznitelik(gövde, "Selectors") ?? ""};${öznitelik(gövde, "AddSpells") ?? ""}`,
  }),
);

// #endregion

// #region Çözümleme

/**
 * Bir ilerleme tablosunun normal (multiclass olmayan) kayıtları, seviyeye göre.
 *
 * Aynı tablo ve seviyede birden fazla kayıt bulunabiliyor. Bunların bir kısmı
 * birebir kopyadır, bir kısmı ise gerçekten farklı içerik taşır — örneğin bir
 * kayıt boşken diğeri `LandsStride` pasiflerini verir. Son yazan kazanırsa
 * ikinci durumda veri sessizce kaybolur.
 *
 * Doğru davranış ikisini de hesaba katmaktır: birebir kopyalar tekilleştirilir
 * (aksi hâlde büyü haneleri ikiye katlanır), kalanlar birleştirilir.
 */
function tablonunKayıtları(tabloKimliği) {
  const seviyeler = new Map();

  for (const kayıt of ilerlemeKayıtları) {
    if (kayıt.tabloKimliği !== tabloKimliği || kayıt.multiclassMı) continue;
    if (!seviyeler.has(kayıt.seviye)) seviyeler.set(kayıt.seviye, []);
    seviyeler.get(kayıt.seviye).push(kayıt);
  }

  const sonuç = [];
  for (const [seviye, kayıtlar] of seviyeler) {
    const görülen = new Set();
    const özgün = kayıtlar.filter((kayıt) => {
      const imza = `${kayıt.boosts}|${kayıt.pasifler.join(";")}`;
      if (görülen.has(imza)) return false;
      görülen.add(imza);
      return true;
    });

    sonuç.push({
      seviye,
      boosts: özgün
        .map((kayıt) => kayıt.boosts)
        .filter(Boolean)
        .join(";"),
      pasifler: [...new Set(özgün.flatMap((kayıt) => kayıt.pasifler))],
      seçimler: özgün
        .map((kayıt) => kayıt.seçimler)
        .filter(Boolean)
        .join(";"),
      altSınıfAçarMı: özgün.some((kayıt) => kayıt.altSınıfAçarMı),
      marifetVerirMi: özgün.some((kayıt) => kayıt.marifetVerirMi),
    });
  }

  return sonuç.sort((a, b) => a.seviye - b.seviye);
}

/** `Proficiency(X)` çağrılarındaki X değerlerini toplar. */
function yeterlilikler(boosts) {
  return [...boosts.matchAll(/(?:^|;)Proficiency\((\w+)\)/g)].map((eş) => eş[1]);
}

/** `ProficiencyBonus(SavingThrow,X)` çağrılarındaki kabiliyetleri toplar. */
function kurtarmaAtışları(boosts) {
  return [...boosts.matchAll(/ProficiencyBonus\(SavingThrow,(\w+)\)/g)]
    .map((eş) => İNGİLİZCE_KABİLİYETLER[eş[1]])
    .filter(Boolean);
}

/**
 * Büyü hanesi değişikliklerini okur.
 *
 * Kaynak adı sınıfa göre değişir: çoğu sınıf `SpellSlot` kullanır, Warlock
 * kendi pakt haneleri için `WarlockSpellSlot` kullanır. Yalnızca `SpellSlot`
 * arayan bir desen Warlock'u büyü yapmayan bir sınıf sanır.
 *
 * `ActionResourceOverride` değeri artırmaz, **atar**. Warlock'un pakt
 * haneleri birikmez; yeni seviye açıldığında alt seviye sıfırlanır ve
 * haneler hep en yüksek seviyede toplanır. Bu davranışı yalnızca Warlock
 * kullanır ama modellenmezse onun tablosu tamamen yanlış çıkar.
 */
function haneDeğişiklikleri(boosts) {
  const desen = /ActionResource(Override)?\(\w*SpellSlot,(\d+),(\d+)\)/g;
  return [...boosts.matchAll(desen)].map((eş) => ({
    atamaMı: eş[1] !== undefined,
    adet: Number(eş[2]),
    büyüSeviyesi: Number(eş[3]),
  }));
}

/**
 * Verilen seviyeye kadar biriken büyü hanelerini döndürür. Oyun haneleri
 * artış olarak yazar; rehberde gösterilen sayı toplamdır.
 */
function birikmişHaneler(kayıtlar, seviye) {
  const toplam = [];
  for (const kayıt of kayıtlar) {
    if (kayıt.seviye > seviye) break;
    for (const değişiklik of haneDeğişiklikleri(kayıt.boosts)) {
      const dizin = değişiklik.büyüSeviyesi - 1;
      toplam[dizin] = değişiklik.atamaMı ? değişiklik.adet : (toplam[dizin] ?? 0) + değişiklik.adet;
    }
  }
  if (toplam.length === 0) return null;

  const sonuç = [...toplam].map((değer) => değer ?? 0);
  // Sıfırlanmış alt seviyeler tabloda gösterilmez; sondaki sıfırlar atılır.
  while (sonuç.length > 0 && sonuç[sonuç.length - 1] === 0) sonuç.pop();
  return sonuç.length > 0 ? sonuç : null;
}

/**
 * Kaynak adı → oyunun gösterdiği ad. `ActionResource(KiPoint,2,0)` boost'u
 * kaynağın iç adını taşır; oyuncunun gördüğü "Ki" adı burada durur.
 *
 * Bu dosya uzun süre hiç çıkarılmıyordu ve sınıfların kaynak ilerlemesi —
 * Ki puanı, Hiddet, Ozan İlhamı, Kutsal El şarjı — rehberde hiç yoktu.
 *
 * **Oyunun kendi görünürlük kararına uyulur.** Tanımlı 87 kaynağın 59'u
 * `ShowOnActionResourcePanel="false"` taşır: bunlar oyuncuya gösterilen bir
 * kaynak değil, kural işleten iç sayaçlardır. `SneakAttack_Charge` böyledir
 * — tur başına bir Sinsi Saldırı kuralını uygular ama oyunda hiçbir yerde
 * "1 yükün var" diye görünmez. Rehberde kaynak sütununda göstermek oyuncuya
 * olmayan bir mekanik anlatır.
 */
const kaynakAdları = new Map(
  birleşikLsxKayıtları(
    "ActionResourceDefinitions/ActionResourceDefinitions.lsx",
    "ActionResourceDefinition",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      oyunAdı: öznitelik(gövde, "Name"),
      panelde: öznitelik(gövde, "ShowOnActionResourcePanel") === "true",
      adTanıtıcısı: tanıtıcı(gövde, "DisplayName"),
    }),
  )
    .filter((tanım) => tanım.panelde)
    .map((tanım) => [tanım.oyunAdı, çeviri.metin(tanım.adTanıtıcısı)])
    // Geliştirici yer tutucusu taşıyan tanımlar oyuncuya gösterilmez.
    .filter(([, ad]) => ad !== null && !ad.en.includes("%%%") && !ad.tr.includes("%%%")),
);

/** Büyü haneleri kendi sütununda gösterilir; kaynak listesine girmezler. */
const HANE_KAYNAĞI = /SpellSlot$/;

/**
 * Verilen seviyeye kadar biriken kaynakları döndürür. Hanelerde olduğu gibi
 * oyun artış yazar, rehber toplamı gösterir; `ActionResourceOverride` ise
 * değeri artırmaz **atar**.
 */
function birikmişKaynaklar(kayıtlar, seviye) {
  const toplam = new Map();

  for (const kayıt of kayıtlar) {
    if (kayıt.seviye > seviye) break;

    const desen = /ActionResource(Override)?\((\w+),([\d.]+)/g;
    for (const eş of kayıt.boosts.matchAll(desen)) {
      const oyunAdı = eş[2];
      if (HANE_KAYNAĞI.test(oyunAdı) || oyunAdı === "Movement") continue;

      // Panelde görünmeyen kaynaklar sessizce atlanır; hata değildir.
      const ad = kaynakAdları.get(oyunAdı);
      if (!ad) continue;

      const değer = Number(eş[3]);
      toplam.set(oyunAdı, {
        ad,
        toplam: eş[1] !== undefined ? değer : (toplam.get(oyunAdı)?.toplam ?? 0) + değer,
      });
    }
  }

  const sonuç = [...toplam.values()]
    .filter((kaynak) => kaynak.toplam > 0)
    .map((kaynak) => ({ ad: { tr: kaynak.ad.tr, en: kaynak.ad.en }, toplam: kaynak.toplam }));
  return sonuç.length > 0 ? sonuç : null;
}

/**
 * Oyunun kendi seviye ekranında gizlediği pasifler.
 *
 * Bu bayrak **süzme ölçütü olarak kullanılmıyor**, yalnızca raporlanıyor.
 * Sebebi: oyun `RageUnlock`'u da gizli işaretler — çünkü Hiddet o ekranda
 * eylem olarak zaten görünür. Bizim rehberimizde ise seviye 1'in en önemli
 * kazanımıdır. Bayrak oyunun arayüz düzenine aittir, içeriğin önemine değil.
 *
 * Süzme bunun yerine metnin kendisine bakar: geliştirici yer tutucuları
 * (`%%% Empty`) ve iç işaretleyiciler dışarıda kalır.
 */
const gizliPasifler = new Set(
  birleşikLsxKayıtları(
    "Progressions/ProgressionDescriptions.lsx",
    "ProgressionDescription",
    ({ gövde }) => ({
      kimlik: öznitelik(gövde, "UUID"),
      pasif: öznitelik(gövde, "PassivePrototype"),
      gizliMi: öznitelik(gövde, "Hidden") === "true",
    }),
  )
    .filter((kayıt) => kayıt.gizliMi && kayıt.pasif)
    .map((kayıt) => kayıt.pasif),
);

/**
 * Büyü hanesi kilidini açan iç işaretleyiciler. Oyuncuya gösterilmezler ve
 * `DisplayName` alanları bir arayüz uyarısının ortasına bağlıdır; kazanım
 * listesine girerlerse cümle kırıntısı olarak görünürler.
 *
 * Ortadaki serbest parça sınıfa göre değişir — Warlock kendi pakt haneleri
 * için `UnlockedWarlockSpellSlotLevel1` adını kullanır.
 */
const İÇ_İŞARETLEYİCİ_DESENİ = /^Unlocked\w*SpellSlotLevel\d+$/;

const gizliOlduğuHâldeAlınanlar = new Set();

/** Pasif adından iki dilli `{ ad, açıklama }` üretir; gösterilmeyecekse `null`. */
function pasifMetni(pasifAdı) {
  if (İÇ_İŞARETLEYİCİ_DESENİ.test(pasifAdı)) return null;

  const parametreler = pasifTanımları.alan(pasifAdı, "DescriptionParams");
  const ad = tooltip.metin(pasifTanımları.alan(pasifAdı, "DisplayName"), pasifAdı, parametreler);
  if (!ad) return null;
  if (gizliPasifler.has(pasifAdı)) gizliOlduğuHâldeAlınanlar.add(pasifAdı);

  // Açıklama geliştirici notu olabilir; o zaman ad korunur, açıklama boş kalır.
  const açıklama = tooltip.metin(
    pasifTanımları.alan(pasifAdı, "Description"),
    pasifAdı,
    parametreler,
  );
  return {
    ad: { tr: ad.tr, en: ad.en },
    açıklama: açıklama ?? { tr: "", en: "" },
    tür: "özellik",
    hedefBüyü: null,
    hedefHareket: null,
    açıklamaBağları: açıklamaBağları(pasifTanımları.alan(pasifAdı, "Description")),
    seçenekler: [],
  };
}

/** Büyü adından iki dilli `{ ad, açıklama }`; gösterilemiyorsa `null`. */
function büyüMetni(büyüAdı) {
  const parametreler = büyüAlanı(büyüAdı, "DescriptionParams");
  const ad = tooltip.metin(büyüAlanı(büyüAdı, "DisplayName"), büyüAdı, parametreler);
  if (!ad) return null;

  const açıklama = tooltip.metin(büyüAlanı(büyüAdı, "Description"), büyüAdı, parametreler);

  /* Doğrudan verilen büyü de kendi kaydına bağlanır (karar 57). */
  const hedef = kimlikBul(büyüAdı);
  return {
    ad: { tr: ad.tr, en: ad.en },
    açıklama: açıklama ?? { tr: "", en: "" },
    tür: "büyü",
    hedefBüyü: hedef?.koleksiyon === "büyüler" ? hedef.kimlik : null,
    hedefHareket: hedef?.koleksiyon === "sınıfHareketleri" ? hedef.kimlik : null,
    açıklamaBağları: açıklamaBağları(büyüAlanı(büyüAdı, "Description")),
    seçenekler: [],
  };
}

/**
 * `AddSpells(listeUUID, …)` seçim değil **kazanımdır**: listedeki her şey
 * doğrudan verilir. `SelectSpells` ile karıştırılmamalıdır — o seçtirir.
 *
 * Üretici bu yönergeyi uzun süre tanımadı ve yalnızca "tanınmayan seçim
 * yönergesi" diye raporladı. Bedeli büyüktü: 177 sınıf ve alt sınıf seviyesi
 * toplam 442 kazanımını kaybediyordu. Paladin'in 1. seviyesi yalnızca
 * "2 yetenek seç" diyordu — Elle Şifa, Kutsal Sezgi ve Yemin Kanalı orada
 * verilir; 6. ve 10. seviyeler ise büsbütün boştu (Koruma ve Cesaret Aurası).
 */
function verilenBüyüKazanımları(seçimler) {
  const sonuç = [];
  const görülen = new Set();

  for (const eş of seçimler.matchAll(/AddSpells\(([0-9a-f-]{36})/g)) {
    for (const büyüAdı of büyüListeleri.get(eş[1]) ?? []) {
      if (görülen.has(büyüAdı)) continue;
      görülen.add(büyüAdı);

      const metin = büyüMetni(büyüAdı);
      if (metin) sonuç.push(metin);
    }
  }
  return sonuç;
}

/**
 * Boost'a ad veren açıklamalar. Kapsam kuralı ırk üreticisindekiyle aynıdır
 * (karar 45): kayıt → tablo → genel. Sınıf tarafında bu okuma hiç yoktu ve
 * sekiz Büyücü okulunun Savant özelliği ile Ejder Kökenli'nin ek canı
 * sayfalarda görünmüyordu.
 */
const ilerlemeAçıklamaları = birleşikLsxKayıtları(
  "Progressions/ProgressionDescriptions.lsx",
  "ProgressionDescription",
  ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    ilerleme: öznitelik(gövde, "ProgressionId"),
    ilerlemeTablosu: öznitelik(gövde, "ProgressionTableId"),
    eşleşme: öznitelik(gövde, "ExactMatch"),
    gizli: öznitelik(gövde, "Hidden") === "true",
    adTanıtıcısı: tanıtıcı(gövde, "DisplayName"),
    açıklamaTanıtıcısı: tanıtıcı(gövde, "Description"),
  }),
);

function ifadeAnahtarı(ifade) {
  return (ifade ?? "").replace(/\s+/g, "");
}

const kayıdaBağlıAçıklamalar = new Map();
const tabloyaBağlıAçıklamalar = new Map();
const genelAçıklamalar = new Map();

for (const açıklama of ilerlemeAçıklamaları) {
  const anahtar = ifadeAnahtarı(açıklama.eşleşme);
  if (!anahtar) continue;

  if (açıklama.ilerleme) kayıdaBağlıAçıklamalar.set(`${açıklama.ilerleme}|${anahtar}`, açıklama);
  else if (açıklama.ilerlemeTablosu)
    tabloyaBağlıAçıklamalar.set(`${açıklama.ilerlemeTablosu}|${anahtar}`, açıklama);
  else if (!genelAçıklamalar.has(anahtar)) genelAçıklamalar.set(anahtar, açıklama);
}

/**
 * Sayfanın başka bir yerinde zaten gösterilen boost'lar kazanım listesine
 * girmez: yeterlilikler sınıf künyesinde, büyü haneleri kendi sütununda,
 * kaynaklar `kaynaklar` alanında durur.
 */
const BAŞKA_YERDE_GÖSTERİLEN_BOOSTLAR =
  /^(Proficiency|ProficiencyBonus|ActionResource|ActionResourceOverride|Tag)\(/;

/** Boost'tan ad kazanan seviye kazanımları — Savant, ek can bonusu gibi. */
function boostKazanımları(kayıt) {
  const sonuç = [];
  for (const boost of kayıt.boosts
    .split(";")
    .map((b) => b.trim())
    .filter(Boolean)) {
    if (BAŞKA_YERDE_GÖSTERİLEN_BOOSTLAR.test(boost)) continue;

    const anahtar = ifadeAnahtarı(boost);
    const açıklama =
      kayıdaBağlıAçıklamalar.get(`${kayıt.kimlik}|${anahtar}`) ??
      tabloyaBağlıAçıklamalar.get(`${kayıt.tabloKimliği}|${anahtar}`) ??
      genelAçıklamalar.get(anahtar);
    if (!açıklama || açıklama.gizli) continue;

    const ad = çeviri.metin(açıklama.adTanıtıcısı);
    if (!ad) continue;

    const gövde = çeviri.metin(açıklama.açıklamaTanıtıcısı);
    const kullanılır = gövde !== null && !yerTutucuVarMı(gövde.tr) && !yerTutucuVarMı(gövde.en);

    sonuç.push({
      ad: { tr: ad.tr, en: ad.en },
      açıklama: kullanılır ? { tr: gövde.tr, en: gövde.en } : { tr: "", en: "" },
      tür: "özellik",
      hedefBüyü: null,
      hedefHareket: null,
      açıklamaBağları: kullanılır ? açıklamaBağları(açıklama.açıklamaTanıtıcısı) : [],
      seçenekler: [],
    });
  }
  return sonuç;
}

// #region Seçim listeleri

/**
 * "4 yetenek seç" demek yetmiyordu — okuyucunun asıl sorusu **hangi dörtten**
 * seçileceğiydi. Seçim yönergelerinin ilk argümanı bir listenin kimliğidir ve
 * o listeler ham veride hazır duruyordu; üretici hiçbirini açmıyordu.
 */
const pasifListeleri = new Map(
  birleşikLsxKayıtları("Lists/PassiveLists.lsx", "PassiveList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    pasifler: (öznitelik(gövde, "Passives") ?? "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  })).map((liste) => [liste.kimlik, liste.pasifler]),
);

const yetenekListeleri = new Map(
  birleşikLsxKayıtları("Lists/SkillLists.lsx", "SkillList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    yetenekler: (öznitelik(gövde, "Skills") ?? "")
      .split(",")
      .map((y) => y.trim())
      .filter(Boolean),
  })).map((liste) => [liste.kimlik, liste.yetenekler]),
);

/**
 * Yetenek kimlikleri bitişik yazılır; oyunun sözlüğünde ise ayrık dururlar.
 * Ad, sözlükten İngilizce karşılık üzerinden bulunur — karar 6.
 */
const YETENEK_İNGİLİZCESİ = {
  Acrobatics: "Acrobatics",
  AnimalHandling: "Animal Handling",
  Arcana: "Arcana",
  Athletics: "Athletics",
  Deception: "Deception",
  History: "History",
  Insight: "Insight",
  Intimidation: "Intimidation",
  Investigation: "Investigation",
  Medicine: "Medicine",
  Nature: "Nature",
  Perception: "Perception",
  Performance: "Performance",
  Persuasion: "Persuasion",
  Religion: "Religion",
  SleightOfHand: "Sleight of Hand",
  Stealth: "Stealth",
  Survival: "Survival",
};

const çözülemeyenSeçenekler = new Set();

/**
 * Açıklamanın içinde oyunun işaretlediği büyüleri kayda bağlar.
 *
 * İki dilin etiket sırası aynıdır — aynı metnin çevirisidir — ve kapsanan
 * sözcük dile göre değişir; bu yüzden çiftler sırayla eşleştirilir. Kaydı
 * bulunamayan etiket sessizce atlanır: sınıf hareketleri ve kesilmiş büyüler
 * bu koleksiyonda yoktur.
 */
function açıklamaBağları(tanıtıcıAdı) {
  const bağlar = çeviri.büyüBağları(tanıtıcıAdı);
  const sonuç = [];

  for (const [sıra, türkçe] of bağlar.tr.entries()) {
    const hedef = kimlikBul(türkçe.statAdı);
    if (hedef?.koleksiyon !== "büyüler") continue;
    sonuç.push({
      metin: { tr: türkçe.metin, en: bağlar.en[sıra]?.metin ?? türkçe.metin },
      büyü: hedef.kimlik,
    });
  }
  return sonuç;
}

function yetenekAdı(kimlik) {
  const ingilizce = YETENEK_İNGİLİZCESİ[kimlik];
  if (!ingilizce) return null;

  const ad = çeviri.metin(çeviri.ingilizceMetinden(ingilizce));
  return ad ? { tr: ad.tr, en: ad.en } : null;
}

/**
 * Gidecek sayfası olmayan seçenek. Açıklama burada durur, çünkü okuyucu
 * "Düello" ile "Koruma" arasında ada bakarak karar veremez.
 */
function düzSeçenek(metin, açıklama) {
  return {
    metin,
    açıklama: açıklama ?? { tr: "", en: "" },
    hedefBüyü: null,
    hedefHareket: null,
    hedefYetenek: null,
  };
}

const bağlanamayanSeçenekler = new Set();

/**
 * Seçim yönergesinin listesindeki seçenekleri çözer.
 *
 * `SelectSpells` seçenekleri kayda bağlanır (karar 57): liste stats adlarını
 * taşır, `kimlikBul` onu ya büyü ya sınıf hareketi kaydına çevirir. Bağ ada
 * bakarak değil kimlikle kurulur — "Yıldırım Oku" iki ayrı büyünün resmî
 * çevirisidir ve ada bakan yöntem birine keyfî olarak giderdi.
 *
 * Çözülemeyen seçenek düz metin kalır ve raporlanır; ada düşen yedek yol
 * yoktur, çünkü yedek yol eksik bir kaydı "bağlanmış" gösterip kapsam
 * hatasını gizlerdi.
 */
function seçenekler(yönergeAdı, listeKimliği) {
  const sonuç = [];

  if (yönergeAdı === "SelectSpells") {
    for (const büyü of büyüListeleri.get(listeKimliği) ?? []) {
      const metin = büyüMetni(büyü);
      if (!metin) continue;

      const hedef = kimlikBul(büyü);
      if (!hedef) bağlanamayanSeçenekler.add(`${metin.ad.tr} (${büyü})`);
      sonuç.push({
        metin: metin.ad,
        /* Büyünün kendi sayfası var; açıklaması orada okunur. */
        açıklama: { tr: "", en: "" },
        hedefBüyü: hedef?.koleksiyon === "büyüler" ? hedef.kimlik : null,
        hedefHareket: hedef?.koleksiyon === "sınıfHareketleri" ? hedef.kimlik : null,
        hedefYetenek: null,
      });
    }
  } else if (yönergeAdı === "SelectPassives" || yönergeAdı === "ReplacePassives") {
    for (const pasif of pasifListeleri.get(listeKimliği) ?? []) {
      const metin = pasifMetni(pasif);
      if (metin) sonuç.push(düzSeçenek(metin.ad, metin.açıklama));
    }
  } else if (yönergeAdı === "SelectSkills" || yönergeAdı === "SelectSkillsExpertise") {
    for (const yetenek of yetenekListeleri.get(listeKimliği) ?? []) {
      const ad = yetenekAdı(yetenek);
      if (!ad) {
        çözülemeyenSeçenekler.add(yetenek);
        continue;
      }
      /* Yetenek kaydının kimliği adından türer ve enum değeriyle aynıdır
         (karar 70); bağ böylece ada bakan bir eşleştirme olmadan kurulur. */
      sonuç.push({ ...düzSeçenek(ad), hedefYetenek: kimliğeÇevir(ad.tr) });
    }
  }

  return sonuç;
}

// #endregion

const tanınmayanSeçimler = new Set();

/**
 * `Selectors` alanındaki seçim yönergelerini kazanıma çevirir.
 *
 * Biçim `Ad(listeUUID, adet, …)` şeklindedir; ilk argüman listenin kimliği,
 * ikincisi seçilecek sayıdır. Liste açılmaz — hangi büyülerin seçilebildiği
 * Faz 5'te çözülecek; burada yalnızca sayı gösterilir.
 */
function seçimKazanımları(seçimler) {
  const sonuç = [];
  for (const yönerge of seçimler.split(";")) {
    const eş = yönerge.trim().match(/^(\w+)\((.*)\)$/);
    if (!eş) continue;

    let kalıp = SEÇİM_KALIPLARI[eş[1]];
    if (!kalıp) {
      // Marifet seviyesi zaten ayrı işaretleniyor; onun seçicisi gürültüdür.
      // `AddSpells` seçim değil kazanımdır ve ayrıca çözülür.
      if (eş[1] !== "SelectAbilityBonus" && eş[1] !== "AddSpells") {
        tanınmayanSeçimler.add(eş[1]);
      }
      continue;
    }

    const argümanlar = eş[2].split(",");
    const adet = Number(argümanlar[1]);
    if (!Number.isFinite(adet) || adet < 1) continue;

    if (eş[1] === "SelectSpells" && bazbüyüListesiMi(argümanlar[0].trim())) {
      kalıp = BAZBÜYÜ_KALIBI;
    }

    /*
     * Etiket büyü olmayan bir kaynağı gösteriyorsa kendi adıyla yazılır.
     * Etiketin yeri yönergeye göre değişir: `SelectSpells` onu dördüncü
     * argümanda taşır, `SelectEquipment` üçüncüde. İkisine de bakılır.
     */
    const özelEtiket =
      ÖZEL_SEÇİM_ETİKETLERİ[(argümanlar[3] ?? "").trim()] ??
      ÖZEL_SEÇİM_ETİKETLERİ[(argümanlar[2] ?? "").trim()];
    const seçilebilirler = seçenekler(eş[1], argümanlar[0].trim());

    if (özelEtiket) {
      sonuç.push({
        ad: {
          tr: `${adet} ${özelEtiket.tr} seç`,
          en: `Choose ${adet} ${adet === 1 ? özelEtiket.enTekil : özelEtiket.enÇoğul}`,
        },
        açıklama: { tr: "", en: "" },
        tür: "özellik",
        /* Seçim satırı belirli bir kayda gitmez; hedef seçeneklerin kendisindedir. */
        hedefBüyü: null,
        hedefHareket: null,
        seçenekler: seçilebilirler,
      });
      continue;
    }

    const ingilizce = adet === 1 ? kalıp.enTekil : kalıp.enÇoğul;
    sonuç.push({
      ad: {
        tr: kalıp.tr.replace("{adet}", String(adet)),
        en: ingilizce.replace("{adet}", String(adet)),
      },
      açıklama: { tr: kalıp.açıklamaTr ?? "", en: kalıp.açıklamaEn ?? "" },
      tür: kalıp.tür,
      hedefBüyü: null,
      hedefHareket: null,
      açıklamaBağları: [],
      seçenekler: seçilebilirler,
    });
  }
  return sonuç;
}

const çözülemeyenYeterlilikler = new Set();

/** Silah yeterliliklerini iki dilli tek cümleye çevirir. */
function silahMetni(adlar) {
  const türkçe = [];
  const ingilizce = [];
  for (const ad of adlar) {
    const gösterimAdı = SİLAH_YETERLİLİK_ADLARI[ad];
    const karşılık = gösterimAdı ? çeviri.metin(çeviri.ingilizceMetinden(gösterimAdı)) : null;
    if (!karşılık) {
      çözülemeyenYeterlilikler.add(ad);
      continue;
    }
    türkçe.push(karşılık.tr);
    ingilizce.push(karşılık.en);
  }
  return { tr: türkçe.join(", "), en: ingilizce.join(", ") };
}

// #endregion

// #region Üretim

const sayaçlar = {
  sınıflar: boşSayaç(),
  altSınıflar: boşSayaç(),
  seviyeler: boşSayaç(),
};

function sayaçlaraEkle(sayaç, durum) {
  sayaç[durum] += 1;
}

const anaSınıflar = sınıfTanımları.filter((tanım) => !tanım.üstKimlik);
const altSınıflar = sınıfTanımları.filter((tanım) => tanım.üstKimlik);

/** Oyun `UUID`'sinden bizim kayıt kimliğimize. Atıflar bu tabloyu kullanır. */
const kayıtKimlikleri = new Map();

/**
 * İki kaydın aynı dosya adına düşmesi veriyi sessizce yer; üretim durur.
 * Gerçek bir vaka var: "Wild Magic" hem barbarın hem sihirbazın alt sınıfının
 * adıdır, bu yüzden alt sınıf kimlikleri üst sınıfla öneklenir.
 */
function kimliğiKaydet(oyunKimliği, dosyaKimliği, oyunAdı) {
  for (const [varOlan, kimlik] of kayıtKimlikleri) {
    if (kimlik === dosyaKimliği && varOlan !== oyunKimliği) {
      throw new Error(
        `Kimlik çakışması: "${dosyaKimliği}" iki kayda birden düşüyor (${oyunAdı}). ` +
          `Adlandırma kuralı gözden geçirilmeli.`,
      );
    }
  }
  kayıtKimlikleri.set(oyunKimliği, dosyaKimliği);
}

for (const tanım of anaSınıflar) {
  const ad = çeviri.metin(tanım.adTanıtıcısı);
  if (!ad) {
    console.warn(`  ! adı çözülemeyen sınıf atlandı: ${tanım.oyunAdı}`);
    continue;
  }
  kimliğiKaydet(tanım.kimlik, kimliğeÇevir(ad.tr), tanım.oyunAdı);
}

for (const tanım of altSınıflar) {
  const ad = çeviri.metin(tanım.adTanıtıcısı);
  const üstKimlik = kayıtKimlikleri.get(tanım.üstKimlik);
  if (!ad || !üstKimlik) {
    console.warn(`  ! çözülemeyen alt sınıf atlandı: ${tanım.oyunAdı}`);
    continue;
  }
  kimliğiKaydet(tanım.kimlik, `${üstKimlik}-${kimliğeÇevir(ad.tr)}`, tanım.oyunAdı);
}

// --- Ana sınıflar
anaSınıflar.forEach((tanım, sıra) => {
  const kimlik = kayıtKimlikleri.get(tanım.kimlik);
  if (!kimlik) return;

  const ad = çeviri.metin(tanım.adTanıtıcısı);
  const açıklama = çeviri.metin(tanım.açıklamaTanıtıcısı);
  const kayıtlar = tablonunKayıtları(tanım.ilerlemeTablosu);
  const birinciSeviye = kayıtlar.find((kayıt) => kayıt.seviye === 1);
  const tümYeterlilikler = yeterlilikler(birinciSeviye?.boosts ?? "");

  // `SpellCastingAbility` temizlenmemiş veri taşıyor: Barbarian karizma
  // yazıyor ama büyü yapmıyor. Doğru değer hane kazanımına bakılarak bulunur.
  const haneKazanıyorMu = büyüKazandırıyorMu(kayıtlar);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimliğeÇevir(ad.tr), en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/sınıflar/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    hitZarı: CAN_ZARLARI[tanım.canPuanı] ?? "d8",
    /* `BaseHp` 1. seviyenin sağlığı, `HpPerLevel` sonraki her seviyenin artışı. */
    başlangıçSağlığı: tanım.canPuanı,
    seviyeBaşınaSağlık: tanım.seviyeBaşınaSağlık,
    birincilKabiliyet: [KABİLİYET_SIRASI[tanım.birincilKabiliyet]].filter(Boolean),
    kurtarmaYeterlilikleri: kurtarmaAtışları(birinciSeviye?.boosts ?? ""),
    zırhYeterlilikleri: tümYeterlilikler.map((ad) => ZIRH_YETERLİLİKLERİ[ad]).filter(Boolean),
    silahYeterlilikleri: silahMetni(tümYeterlilikler.filter((ad) => !(ad in ZIRH_YETERLİLİKLERİ))),
    büyüKabiliyeti: haneKazanıyorMu ? KABİLİYET_SIRASI[tanım.büyüKabiliyeti] : null,
    altSınıfSeviyesi: kayıtlar.find((kayıt) => kayıt.altSınıfAçarMı)?.seviye ?? 1,
    önerilenDağıtım: önerilenDağıtımlar.get(tanım.kimlik) ?? null,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Classes/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {
      özet: açıklama ? { tr: açıklama.tr, en: açıklama.en } : { tr: "", en: "" },
      sıra: sıra + 1,
      ...boşYorumBlokları(),
    },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "hitZarı",
      "başlangıçSağlığı",
      "seviyeBaşınaSağlık",
      "birincilKabiliyet",
      "kurtarmaYeterlilikleri",
      "zırhYeterlilikleri",
      "silahYeterlilikleri",
      "büyüKabiliyeti",
      "altSınıfSeviyesi",
      "önerilenDağıtım",
      "sıra",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaçlaraEkle(sayaçlar.sınıflar, durum);

  seviyeKayıtlarınıÜret(kayıtlar, kimlik, null);
});

// --- Alt sınıflar
for (const tanım of altSınıflar) {
  const kimlik = kayıtKimlikleri.get(tanım.kimlik);
  const üstKimlik = kayıtKimlikleri.get(tanım.üstKimlik);
  const üstTanım = anaSınıflar.find((aday) => aday.kimlik === tanım.üstKimlik);
  if (!kimlik || !üstKimlik || !üstTanım) continue;

  const ad = çeviri.metin(tanım.adTanıtıcısı);
  const açıklama = çeviri.metin(tanım.açıklamaTanıtıcısı);

  /*
   * Alt sınıf kendi büyü yeteneğini getirebilir — Mistik Şövalye ve Mistik
   * Düzenbaz, büyü yapmayan sınıflara Zekâ ile büyü kazandırır. `SpellCasting-
   * Ability` alanı sınıflarda olduğu gibi burada da temizlenmemiş veri
   * taşıyabilir, bu yüzden hane kazanımıyla çapraz doğrulanır.
   */
  const kendiKayıtları = tablonunKayıtları(tanım.ilerlemeTablosu);
  /*
   * Alan yalnızca **sınıfın kendisi büyü yapmıyorsa** doldurulur. Ruhban
   * âlemleri ya da büyücü okulları için tekrar yazmak, sınıf sayfasının
   * zaten söylediğini bir daha söylemekten başka bir şey yapmaz.
   */
  const üstSınıfBüyüYapıyorMu = büyüKazandırıyorMu(tablonunKayıtları(üstTanım.ilerlemeTablosu));
  const haneKazandırıyorMu = !üstSınıfBüyüYapıyorMu && büyüKazandırıyorMu(kendiKayıtları);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimliğeÇevir(ad.tr), en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/alt-sınıflar/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    sınıf: üstKimlik,
    büyüKabiliyeti: haneKazandırıyorMu ? KABİLİYET_SIRASI[tanım.büyüKabiliyeti] : null,
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Subclasses/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {
      özet: açıklama ? { tr: açıklama.tr, en: açıklama.en } : { tr: "", en: "" },
      ilişkiler: [],
      ...boşYorumBlokları(),
    },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "sınıf",
      "büyüKabiliyeti",
      "ilişkiler",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaçlaraEkle(sayaçlar.altSınıflar, durum);

  seviyeKayıtlarınıÜret(kendiKayıtları, üstKimlik, kimlik);
}

/**
 * Seviye kayıtları tamamen betiğe aittir — insana ait alanı yoktur, bu yüzden
 * her çalıştırmada bütünüyle yeniden yazılabilir.
 */
function seviyeKayıtlarınıÜret(kayıtlar, sınıfKimliği, altSınıfKimliği) {
  const dosyaÖneki = altSınıfKimliği ?? sınıfKimliği;

  for (const kayıt of kayıtlar) {
    if (kayıt.seviye < 1 || kayıt.seviye > EN_YÜKSEK_SEVİYE) continue;

    const kazanımlar = kayıt.pasifler.map(pasifMetni).filter(Boolean);
    kazanımlar.push(...boostKazanımları(kayıt));
    kazanımlar.push(...verilenBüyüKazanımları(kayıt.seçimler));
    kazanımlar.push(...seçimKazanımları(kayıt.seçimler));
    if (kayıt.marifetVerirMi) {
      const marifet = çeviri.metin(çeviri.ingilizceMetinden(MARİFET_METNİ));
      if (marifet) {
        kazanımlar.push({
          ad: { tr: marifet.tr, en: marifet.en },
          açıklama: { tr: "", en: "" },
          tür: "marifet",
          /* Belirli bir marifet değil; bağ marifet liste sayfasına gider. */
          hedefBüyü: null,
          hedefHareket: null,
          seçenekler: [],
        });
      }
    }

    /*
     * Aynı kazanım iki kaynaktan gelebilir: Kutsal Vuruş hem pasiftir hem
     * `AddSpells` ile verilen bir eylemdir. Okuyucu için tek şeydir; ada
     * göre teklenir ve ilk görülen kalır.
     */
    const görülenAdlar = new Set();
    const tekilKazanımlar = kazanımlar.filter((kazanım) => {
      if (görülenAdlar.has(kazanım.ad.tr)) return false;
      görülenAdlar.add(kazanım.ad.tr);
      return true;
    });

    const üretilen = {
      ikon: `/bg3/ikonlar/seviyeler/${dosyaÖneki}-${kayıt.seviye}.png`,
      patchSürümü: PATCH_SÜRÜMÜ,
      sınıf: sınıfKimliği,
      altSınıf: altSınıfKimliği,
      seviye: kayıt.seviye,
      kazanımlar: tekilKazanımlar,
      büyüHaneleri: birikmişHaneler(kayıtlar, kayıt.seviye),
      kaynaklar: birikmişKaynaklar(kayıtlar, kayıt.seviye),
    };

    const durum = kaydıBirleştir({
      yol: `${İÇERİK_KÖKÜ}/Levels/${dosyaÖneki}-${kayıt.seviye}.json`,
      üretilen,
      betiğinAlanları: Object.keys(üretilen),
      yeniKayıtEki: {},
      alanSırası: [
        "ikon",
        "patchSürümü",
        "sınıf",
        "altSınıf",
        "seviye",
        "kazanımlar",
        "büyüHaneleri",
        "kaynaklar",
      ],
    });
    sayaçlaraEkle(sayaçlar.seviyeler, durum);
  }
}

// #endregion

// #region Rapor

console.log(`Sınıflar     : ${özet(sayaçlar.sınıflar)}`);
console.log(`Alt sınıflar : ${özet(sayaçlar.altSınıflar)}`);
console.log(`Seviyeler    : ${özet(sayaçlar.seviyeler)}`);

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);
if (tanınmayanSeçimler.size > 0) {
  console.log(`
Tanınmayan seçim yönergesi: ${[...tanınmayanSeçimler].join(", ")}`);
}
if (bağlanamayanSeçenekler.size > 0) {
  console.log(`\nKayda bağlanamayan büyü seçeneği: ${bağlanamayanSeçenekler.size}`);
  console.log(`  ${[...bağlanamayanSeçenekler].slice(0, 8).join(" | ")}`);
  console.log(`  Seçenek düz metin kalır; ada düşen yedek yol yoktur (karar 57).`);
}
if (çözülemeyenYeterlilikler.size > 0) {
  console.log(
    `\nÇevirisi çözülemeyen silah yeterliliği: ${[...çözülemeyenYeterlilikler].join(", ")}`,
  );
}
if (gizliOlduğuHâldeAlınanlar.size > 0) {
  console.log(`\nOyunun gizli işaretlediği ama alınan pasif: ${gizliOlduğuHâldeAlınanlar.size}`);
  console.log(`  Bayrak süzme ölçütü değildir; sayı bilgi amaçlıdır, hata değildir.`);
}
const tooltipRaporu = tooltip.rapor();
if (tooltipRaporu.yerTutuculu.length > 0) {
  console.log(
    `\nÇözülmemiş yer tutucu ([1], [2]) taşıyan pasif: ${tooltipRaporu.yerTutuculu.length}`,
  );
  console.log(`  ${tooltipRaporu.yerTutuculu.slice(0, 8).join(", ")}`);
}

// #endregion
