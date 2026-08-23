import {
  birleşikLsxKayıtları,
  ingilizceAdresParçası,
  kimliğeÇevir,
  öznitelik,
  statKayıtları,
  tanıtıcı,
  çeviriDeposu,
} from "./oyunVerisi.mjs";
import { tooltipÇözücüsü } from "./tooltipMetni.mjs";
import { boşSayaç, boşYorumBlokları, kaydıBirleştir, özet } from "./birleştirici.mjs";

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
const YETENEK_SIRASI = [null, "güç", "çeviklik", "dayanıklılık", "zeka", "bilgelik", "karizma"];

/** `Boosts` içindeki kurtarma atışı adları İngilizcedir. */
const İNGİLİZCE_YETENEKLER = {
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
 * verilir: `SelectSpells(<liste>,2,0)` iki büyü seçtirir. Liste açılmadan
 * hangi büyüler olduğu bilinemez — o Faz 5'in işi — ama **kaç tane** olduğu
 * buradan okunabilir ve seviyenin boş görünmesini engeller.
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
};

// #endregion

// #region Oyun verisini oku

const çeviri = çeviriDeposu();
const pasifTanımları = statKayıtları("Passive.txt");

/** Büyü verisi etki türüne göre dokuz dosyaya bölünmüş. */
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
const büyüOkuyucuları = BÜYÜ_DOSYALARI.map((dosya) => statKayıtları(dosya));

const büyüListeleri = new Map(
  birleşikLsxKayıtları("Lists/SpellLists.lsx", "SpellList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    büyüler: (öznitelik(gövde, "Spells") ?? "").split(";").filter(Boolean),
  })).map((kayıt) => [kayıt.kimlik, kayıt.büyüler]),
);

/**
 * Listede gerçek bir büyü var mı?
 *
 * Büyü yuvası olmadan büyü yapan sınıflar var — Dört Element Ekolü İrfan ile
 * büyü yapar ama Ki puanı harcar. Yuvaya bakan bir ölçüt onu büyü yapmayan
 * bir alt sınıf sanar.
 *
 * Öte yandan sınıf yetenekleri de motorda büyü olarak tanımlıdır: Keşiş'in
 * Sabırlı Savunma ve Rüzgâr Adımı yetenekleri büyü listesinde durur. Onları
 * ayıran şey `Level` ve `SpellSchool` alanlarının **boş** olmasıdır.
 */
function gerçekBüyüListesiMi(listeKimliği) {
  const büyüler = büyüListeleri.get(listeKimliği);
  if (!büyüler) return false;

  return büyüler.some((büyü) => {
    for (const okuyucu of büyüOkuyucuları) {
      if (!okuyucu.varMı(büyü)) continue;
      return (
        okuyucu.alan(büyü, "Level") !== null && okuyucu.alan(büyü, "SpellSchool") !== null
      );
    }
    return false;
  });
}

/**
 * Sınıf ya da alt sınıf büyü yapıyor mu?
 *
 * İki yoldan biri yeter: büyü yuvası kazanmak, ya da gerçek büyü içeren bir
 * listeden **seçim yaptırmak**. `SpellCastingAbility` alanı tek başına
 * güvenilmezdir — Keşiş ve Barbar temizlenmemiş değer taşır.
 *
 * `AddSpells` sayılmaz. Aradaki fark oyuncu açısından gerçektir: Vahşiyürek
 * barbar 3. seviyede Hayvanlarla Konuş büyüsünü **verilir** ve başka büyü
 * almaz — bu bir yetenek, dağarcık değil. Dört Element Ekolü ise 3'ten 12'ye
 * her seviyede listeden büyü **seçer**. İkisi de gerçek büyü kazandırır ama
 * yalnızca ikincisi büyü yapan bir alt sınıftır.
 */
function büyüKazandırıyorMu(kayıtlar) {
  if (kayıtlar.some((kayıt) => yuvaDeğişiklikleri(kayıt.boosts).length > 0)) return true;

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
    for (const okuyucu of büyüOkuyucuları) {
      if (!okuyucu.varMı(büyü)) continue;
      const seviye = okuyucu.alan(büyü, "Level");
      if (seviye === null) break;
      if (Number(seviye) !== 0) return false;
      bilinen += 1;
      break;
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
    birincilYetenek: Number(öznitelik(gövde, "PrimaryAbility")),
    büyüYeteneği: Number(öznitelik(gövde, "SpellCastingAbility")),
  }),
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
 * (aksi hâlde büyü yuvaları ikiye katlanır), kalanlar birleştirilir.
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
      boosts: özgün.map((kayıt) => kayıt.boosts).filter(Boolean).join(";"),
      pasifler: [...new Set(özgün.flatMap((kayıt) => kayıt.pasifler))],
      seçimler: özgün.map((kayıt) => kayıt.seçimler).filter(Boolean).join(";"),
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

/** `ProficiencyBonus(SavingThrow,X)` çağrılarındaki yetenekleri toplar. */
function kurtarmaAtışları(boosts) {
  return [...boosts.matchAll(/ProficiencyBonus\(SavingThrow,(\w+)\)/g)]
    .map((eş) => İNGİLİZCE_YETENEKLER[eş[1]])
    .filter(Boolean);
}

/**
 * Büyü yuvası değişikliklerini okur.
 *
 * Kaynak adı sınıfa göre değişir: çoğu sınıf `SpellSlot` kullanır, Warlock
 * kendi pakt yuvaları için `WarlockSpellSlot` kullanır. Yalnızca `SpellSlot`
 * arayan bir desen Warlock'u büyü yapmayan bir sınıf sanır.
 *
 * `ActionResourceOverride` değeri artırmaz, **atar**. Warlock'un pakt
 * yuvaları birikmez; yeni seviye açıldığında alt seviye sıfırlanır ve
 * yuvalar hep en yüksek seviyede toplanır. Bu davranışı yalnızca Warlock
 * kullanır ama modellenmezse onun tablosu tamamen yanlış çıkar.
 */
function yuvaDeğişiklikleri(boosts) {
  const desen = /ActionResource(Override)?\(\w*SpellSlot,(\d+),(\d+)\)/g;
  return [...boosts.matchAll(desen)].map((eş) => ({
    atamaMı: eş[1] !== undefined,
    adet: Number(eş[2]),
    büyüSeviyesi: Number(eş[3]),
  }));
}

/**
 * Verilen seviyeye kadar biriken büyü yuvalarını döndürür. Oyun yuvaları
 * artış olarak yazar; rehberde gösterilen sayı toplamdır.
 */
function birikmişYuvalar(kayıtlar, seviye) {
  const toplam = [];
  for (const kayıt of kayıtlar) {
    if (kayıt.seviye > seviye) break;
    for (const değişiklik of yuvaDeğişiklikleri(kayıt.boosts)) {
      const dizin = değişiklik.büyüSeviyesi - 1;
      toplam[dizin] = değişiklik.atamaMı
        ? değişiklik.adet
        : (toplam[dizin] ?? 0) + değişiklik.adet;
    }
  }
  if (toplam.length === 0) return null;

  const sonuç = [...toplam].map((değer) => değer ?? 0);
  // Sıfırlanmış alt seviyeler tabloda gösterilmez; sondaki sıfırlar atılır.
  while (sonuç.length > 0 && sonuç[sonuç.length - 1] === 0) sonuç.pop();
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

/** Yer tutucu taşıyan metinler raporlanır; sayı büyükse şema gözden geçirilir. */
/** Tooltip metinleri iki üretici arasında paylaşılır; bkz. tooltipMetni.mjs */
const tooltip = tooltipÇözücüsü(çeviri);

/**
 * Büyü yuvası kilidini açan iç işaretleyiciler. Oyuncuya gösterilmezler ve
 * `DisplayName` alanları bir arayüz uyarısının ortasına bağlıdır; kazanım
 * listesine girerlerse cümle kırıntısı olarak görünürler.
 *
 * Ortadaki serbest parça sınıfa göre değişir — Warlock kendi pakt yuvaları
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
  };
}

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
      if (eş[1] !== "SelectAbilityBonus") tanınmayanSeçimler.add(eş[1]);
      continue;
    }

    const argümanlar = eş[2].split(",");
    const adet = Number(argümanlar[1]);
    if (!Number.isFinite(adet) || adet < 1) continue;

    if (eş[1] === "SelectSpells" && bazbüyüListesiMi(argümanlar[0].trim())) {
      kalıp = BAZBÜYÜ_KALIBI;
    }

    // Etiket büyü olmayan bir kaynağı gösteriyorsa kendi adıyla yazılır.
    const özelEtiket = ÖZEL_SEÇİM_ETİKETLERİ[(argümanlar[3] ?? "").trim()];
    if (özelEtiket) {
      sonuç.push({
        ad: {
          tr: `${adet} ${özelEtiket.tr} seç`,
          en: `Choose ${adet} ${adet === 1 ? özelEtiket.enTekil : özelEtiket.enÇoğul}`,
        },
        açıklama: { tr: "", en: "" },
        tür: "özellik",
      });
      continue;
    }

    const ingilizce = adet === 1 ? kalıp.enTekil : kalıp.enÇoğul;
    sonuç.push({
      ad: {
        tr: kalıp.tr.replace("{adet}", String(adet)),
        en: ingilizce.replace("{adet}", String(adet)),
      },
      açıklama: { tr: "", en: "" },
      tür: kalıp.tür,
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
  // yazıyor ama büyü yapmıyor. Doğru değer yuva kazanımına bakılarak bulunur.
  const yuvaKazanıyorMu = büyüKazandırıyorMu(kayıtlar);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimliğeÇevir(ad.tr), en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/sınıflar/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    hitZarı: CAN_ZARLARI[tanım.canPuanı] ?? "d8",
    birincilYetenek: [YETENEK_SIRASI[tanım.birincilYetenek]].filter(Boolean),
    kurtarmaYeterlilikleri: kurtarmaAtışları(birinciSeviye?.boosts ?? ""),
    zırhYeterlilikleri: tümYeterlilikler.map((ad) => ZIRH_YETERLİLİKLERİ[ad]).filter(Boolean),
    silahYeterlilikleri: silahMetni(tümYeterlilikler.filter((ad) => !(ad in ZIRH_YETERLİLİKLERİ))),
    büyüYeteneği: yuvaKazanıyorMu ? YETENEK_SIRASI[tanım.büyüYeteneği] : null,
    altSınıfSeviyesi: kayıtlar.find((kayıt) => kayıt.altSınıfAçarMı)?.seviye ?? 1,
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
      "ad", "adresParçası", "özet", "ikon", "patchSürümü",
      "hitZarı", "birincilYetenek", "kurtarmaYeterlilikleri", "zırhYeterlilikleri",
      "silahYeterlilikleri", "büyüYeteneği", "altSınıfSeviyesi", "sıra",
      "avantaj", "dezavantaj",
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
   * taşıyabilir, bu yüzden yuva kazanımıyla çapraz doğrulanır.
   */
  const kendiKayıtları = tablonunKayıtları(tanım.ilerlemeTablosu);
  /*
   * Alan yalnızca **sınıfın kendisi büyü yapmıyorsa** doldurulur. Ruhban
   * âlemleri ya da büyücü okulları için tekrar yazmak, sınıf sayfasının
   * zaten söylediğini bir daha söylemekten başka bir şey yapmaz.
   */
  const üstSınıfBüyüYapıyorMu = büyüKazandırıyorMu(tablonunKayıtları(üstTanım.ilerlemeTablosu));
  const yuvaKazandırıyorMu = !üstSınıfBüyüYapıyorMu && büyüKazandırıyorMu(kendiKayıtları);

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimliğeÇevir(ad.tr), en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/alt-sınıflar/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    sınıf: üstKimlik,
    büyüYeteneği: yuvaKazandırıyorMu ? YETENEK_SIRASI[tanım.büyüYeteneği] : null,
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
      "ad", "adresParçası", "özet", "ikon", "patchSürümü",
      "sınıf", "büyüYeteneği", "ilişkiler", "avantaj", "dezavantaj",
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
    kazanımlar.push(...seçimKazanımları(kayıt.seçimler));
    if (kayıt.marifetVerirMi) {
      const marifet = çeviri.metin(çeviri.ingilizceMetinden(MARİFET_METNİ));
      if (marifet) {
        kazanımlar.push({
          ad: { tr: marifet.tr, en: marifet.en },
          açıklama: { tr: "", en: "" },
          tür: "yetenek-puanı",
        });
      }
    }

    const üretilen = {
      ikon: `/bg3/ikonlar/seviyeler/${dosyaÖneki}-${kayıt.seviye}.png`,
      patchSürümü: PATCH_SÜRÜMÜ,
      sınıf: sınıfKimliği,
      altSınıf: altSınıfKimliği,
      seviye: kayıt.seviye,
      kazanımlar,
      büyüYuvaları: birikmişYuvalar(kayıtlar, kayıt.seviye),
    };

    const durum = kaydıBirleştir({
      yol: `${İÇERİK_KÖKÜ}/Levels/${dosyaÖneki}-${kayıt.seviye}.json`,
      üretilen,
      betiğinAlanları: Object.keys(üretilen),
      yeniKayıtEki: {},
      alanSırası: [
        "ikon", "patchSürümü", "sınıf", "altSınıf", "seviye",
        "kazanımlar", "büyüYuvaları",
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

const çeviriRaporu = çeviri.rapor();
if (çeviriRaporu.türkçesiEksik.length > 0) {
  console.log(`\nTürkçe karşılığı olmayan tanıtıcı: ${çeviriRaporu.türkçesiEksik.length}`);
  console.log(`  İngilizceye düşürüldü — bu kayıtlar elle gözden geçirilmeli.`);
}
if (çeviriRaporu.hiçBulunamayan.length > 0) {
  console.log(`\nHiçbir dilde bulunamayan tanıtıcı: ${çeviriRaporu.hiçBulunamayan.length}`);
}
if (tanınmayanSeçimler.size > 0) {
  console.log(`
Tanınmayan seçim yönergesi: ${[...tanınmayanSeçimler].join(", ")}`);
}
if (çözülemeyenYeterlilikler.size > 0) {
  console.log(`\nÇevirisi çözülemeyen silah yeterliliği: ${[...çözülemeyenYeterlilikler].join(", ")}`);
}
if (gizliOlduğuHâldeAlınanlar.size > 0) {
  console.log(`\nOyunun gizli işaretlediği ama alınan pasif: ${gizliOlduğuHâldeAlınanlar.size}`);
  console.log(`  Faz 3'te sınıf sayfaları yazılırken gözden geçirilecek.`);
}
const tooltipRaporu = tooltip.rapor();
if (tooltipRaporu.yerTutuculu.length > 0) {
  console.log(`\nÇözülmemiş yer tutucu ([1], [2]) taşıyan pasif: ${tooltipRaporu.yerTutuculu.length}`);
  console.log(`  ${tooltipRaporu.yerTutuculu.slice(0, 8).join(", ")}`);
}

// #endregion
