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
 * Marifet kayıtlarını oyun verisinden üretir.
 *
 * Karar 28a gereği yalnızca betiğin sahibi olduğu alanlar yazılır.
 *
 * `gereklilikler` bir zamanlar insana bırakılmıştı: oyun onları
 * `FeatRequirement…('Dexterity',13)` biçiminde yapısal tutar ve cümleye
 * çevirmek uydurma metin gerektirir sanılmıştı. Karar 50 bu sorunu çözdü —
 * **terim oyunun sözlüğünden gelir, bağlaç bizden.** `Dexterity` → Çeviklik,
 * `MediumArmor` → Orta Zırhlar; geriye "13 veya üzeri" kalır ki o da
 * bağlaçtır. Alan artık betiğe aittir (karar 54).
 *
 * Çalıştırma: node src/BG3/Scripts/marifetÜret.mjs
 * Önkoşul:    node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 */

// #region Kaynak okuma

const İÇERİK_KÖKÜ = "src/content/BG3";
const PATCH_SÜRÜMÜ = "patch-8";

const çeviri = çeviriDeposu();

const pasifTanımları = statKayıtları("Passive.txt");

/** Tooltip metinleri üç üretici arasında paylaşılır; bkz. tooltipMetni.mjs */
const tooltip = tooltipÇözücüsü(çeviri);

/** Pasif adından iki dilli `{ ad, açıklama }`; gösterilemiyorsa `null`. */
function pasifMetni(pasifAdı) {
  const parametreler = pasifTanımları.alan(pasifAdı, "DescriptionParams");
  const ad = tooltip.metin(pasifTanımları.alan(pasifAdı, "DisplayName"), pasifAdı, parametreler);
  if (!ad) return null;

  const açıklama = tooltip.metin(
    pasifTanımları.alan(pasifAdı, "Description"),
    pasifAdı,
    parametreler,
  );
  return { ad: { tr: ad.tr, en: ad.en }, açıklama: açıklama ?? { tr: "", en: "" } };
}

const marifetler = birleşikLsxKayıtları("Feats/Feats.lsx", "Feat", ({ kendiGövdesi }) => ({
  kimlik: öznitelik(kendiGövdesi, "UUID"),
  oyunAdı: öznitelik(kendiGövdesi, "Name"),
  seçimler: öznitelik(kendiGövdesi, "Selectors") ?? "",
  gereklilik: öznitelik(kendiGövdesi, "Requirements") ?? "",
  pasifler: öznitelik(kendiGövdesi, "PassivesAdded") ?? "",
  tekrarlanabilir: öznitelik(kendiGövdesi, "CanBeTakenMultipleTimes") === "true",
}));

/**
 * Marifet'in görünen adı ve açıklaması ayrı bir dosyadadır ve `FeatId` ile
 * bağlanır; `Feats.lsx` hiçbir metin tanıtıcısı taşımaz.
 */
const açıklamalar = new Map(
  birleşikLsxKayıtları("Feats/FeatDescriptions.lsx", "FeatDescription", ({ kendiGövdesi }) => ({
    kimlik: öznitelik(kendiGövdesi, "UUID"),
    marifet: öznitelik(kendiGövdesi, "FeatId"),
    adTanıtıcısı: tanıtıcı(kendiGövdesi, "DisplayName"),
    açıklamaTanıtıcısı: tanıtıcı(kendiGövdesi, "Description"),
  })).map((açıklama) => [açıklama.marifet, açıklama]),
);

// #endregion

// #region Kabiliyet puanı ölçütü

/**
 * Kabiliyet puanı İKİ ayrı yoldan gelir ve yalnızca birine bakmak yarısını
 * kaçırır:
 *
 *   `SelectAbilities(…)`  — oyuncu hangi kabiliyetin artacağını **seçer**
 *                           (Kabiliyet Artırımı, Atlet, Silah Ustası…)
 *   pasifin `Ability(X, n, max)` boost'u — marifet **sabit** bir puan verir
 *                           (Aktör → Karizma, Ağır Zırhlı → Kuvvet…)
 *
 * `Ability(` yazımı tutarsızdır: bazı kayıtlar `Ability(Constitution,1,20)`,
 * bazıları `Ability(Strength, 1, 20)` yazar. Desen boşluğa duyarsız olmalıdır
 * — bu gözden kaçtığı için dört marifet yanlış işaretlenmişti.
 */
function sabitKabiliyetPuanı(marifet) {
  for (const pasifAdı of marifet.pasifler
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean)) {
    const boosts = pasifTanımları.alan(pasifAdı, "Boosts") ?? "";
    if (/Ability\(\s*\w+\s*,\s*\d+/.test(boosts)) return true;
  }
  return false;
}

/**
 * `SelectPassives(listeUUID, …)` bir pasif listesinden seçtirir. Esnek
 * marifeti kabiliyet puanını böyle verir: listedeki her pasif bir kabiliyeti
 * artırır ve o kabiliyetin kurtarma atışında yeterlilik kazandırır.
 */
const pasifListeleri = new Map(
  birleşikLsxKayıtları("Lists/PassiveLists.lsx", "PassiveList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    pasifler: (öznitelik(gövde, "Passives") ?? "").split(",").map((p) => p.trim()),
  })).map((liste) => [liste.kimlik, liste.pasifler]),
);

function seçilenPasiftenKabiliyetPuanı(marifet) {
  for (const eş of marifet.seçimler.matchAll(/SelectPassives\(([0-9a-f-]{36})/g)) {
    for (const pasifAdı of pasifListeleri.get(eş[1]) ?? []) {
      const boosts = pasifTanımları.alan(pasifAdı, "Boosts") ?? "";
      if (/Ability\(\s*\w+\s*,\s*\d+/.test(boosts)) return true;
    }
  }
  return false;
}

function kabiliyetPuanıVerirMi(marifet) {
  return (
    /SelectAbilities\(/.test(marifet.seçimler) ||
    sabitKabiliyetPuanı(marifet) ||
    seçilenPasiftenKabiliyetPuanı(marifet)
  );
}

// #endregion

// #region Marifet aileleri

/**
 * Kardeş marifetler iki yapısal sinyalden çıkarılır; ad benzerliğine
 * bakılarak tahmin edilmez:
 *
 *   `Requirements` — zırh zinciri. Ağır Zırhlı orta zırh yeterliliği ister,
 *                    onu da Ortalama Zırhlı verir. Bu bir **önkoşul** bağıdır.
 *   Ortak önek    — `MagicInitiate*` altı varyanttır ve hepsi aynı marifetin
 *                    sınıfa göre değişen biçimidir. Bu bir **kardeşlik** bağıdır.
 */
const YETERLİLİK_VEREN = {
  LightArmor: "LightlyArmored",
  MediumArmor: "ModeratelyArmored",
  HeavyArmor: "HeavilyArmored",
};

/** Aynı öneki paylaşan marifetler tek ailedir. */
const AİLE_ÖNEKLERİ = ["MagicInitiate"];

function ailesi(oyunAdı) {
  return AİLE_ÖNEKLERİ.find((önek) => oyunAdı.startsWith(önek)) ?? null;
}

// #endregion

// #region Üretim

const kayıtKimlikleri = new Map();

function kimliğiKaydet(oyunKimliği, dosyaKimliği, oyunAdı) {
  for (const [varOlan, kimlik] of kayıtKimlikleri) {
    if (kimlik === dosyaKimliği && varOlan !== oyunKimliği) {
      throw new Error(`Kimlik çakışması: "${dosyaKimliği}" iki kayda birden düşüyor (${oyunAdı}).`);
    }
  }
  kayıtKimlikleri.set(oyunKimliği, dosyaKimliği);
}

const sayaç = boşSayaç();
const adsızlar = [];
const yerTutuculular = new Set();

/* İlk geçiş: kimlikler. Aile bağları kurulmadan önce hepsi bilinmelidir. */
const oyunAdındanKimlik = new Map();
for (const marifet of marifetler) {
  const açıklama = açıklamalar.get(marifet.kimlik);
  const ad = açıklama ? çeviri.metin(açıklama.adTanıtıcısı) : null;
  if (!ad) {
    adsızlar.push(marifet.oyunAdı);
    continue;
  }
  const kimlik = kimliğeÇevir(ad.tr);
  kimliğiKaydet(marifet.kimlik, kimlik, marifet.oyunAdı);
  oyunAdındanKimlik.set(marifet.oyunAdı, kimlik);
}

/** Marifetin gerektirdiği yeterliliği veren marifet; yoksa `null`. */
function önkoşulu(marifet) {
  const eş = marifet.gereklilik.match(/FeatRequirementProficiency\(&apos;(\w+)&apos;\)/);
  const verenOyunAdı = eş ? YETERLİLİK_VEREN[eş[1]] : null;
  return verenOyunAdı ? (oyunAdındanKimlik.get(verenOyunAdı) ?? null) : null;
}

function aileBağları(marifet) {
  const bağlar = [];

  const önkoşul = önkoşulu(marifet);
  if (önkoşul) bağlar.push({ marifet: önkoşul, bağ: "önkoşul" });

  for (const aday of marifetler) {
    if (aday.oyunAdı === marifet.oyunAdı) continue;
    const adayKimlik = oyunAdındanKimlik.get(aday.oyunAdı);
    if (!adayKimlik) continue;

    if (önkoşulu(aday) === oyunAdındanKimlik.get(marifet.oyunAdı)) {
      bağlar.push({ marifet: adayKimlik, bağ: "açar" });
    } else if (ailesi(marifet.oyunAdı) && ailesi(aday.oyunAdı) === ailesi(marifet.oyunAdı)) {
      bağlar.push({ marifet: adayKimlik, bağ: "kardeş" });
    }
  }

  // Sıra kararlı olmazsa her çalıştırma anlamsız bir `git diff` üretir.
  bağlar.sort(
    (a, b) => a.bağ.localeCompare(b.bağ, "tr") || a.marifet.localeCompare(b.marifet, "tr"),
  );
  return bağlar;
}

// #region Seçimler

/**
 * Marifetlerin çoğu bir şey **seçtirir** ve rehber neyin seçileceğini
 * söylemiyordu: Silah Ustası sayfası "seçtiğin dört silahla Yeterlilik
 * kazanırsın" diyor ama hangi dörtten seçileceğini yazmıyordu. 41 marifetin
 * 19'u böyle bir yönerge taşır.
 */
const yetenekListeleri = new Map(
  birleşikLsxKayıtları("Lists/SkillLists.lsx", "SkillList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    öğeler: (öznitelik(gövde, "Skills") ?? "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  })).map((l) => [l.kimlik, l.öğeler]),
);

const kabiliyetListeleri = new Map(
  birleşikLsxKayıtları("Lists/AbilityLists.lsx", "AbilityList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    öğeler: (öznitelik(gövde, "Abilities") ?? "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  })).map((l) => [l.kimlik, l.öğeler]),
);

const büyüListeleri = new Map(
  birleşikLsxKayıtları("Lists/SpellLists.lsx", "SpellList", ({ gövde }) => ({
    kimlik: öznitelik(gövde, "UUID"),
    öğeler: (öznitelik(gövde, "Spells") ?? "")
      .split(";")
      .map((x) => x.trim())
      .filter(Boolean),
  })).map((l) => [l.kimlik, l.öğeler]),
);

const büyüOkuyucuları = [
  "Spell_Target.txt",
  "Spell_Projectile.txt",
  "Spell_ProjectileStrike.txt",
  "Spell_Shout.txt",
  "Spell_Zone.txt",
  "Spell_Throw.txt",
  "Spell_Teleportation.txt",
  "Spell_Rush.txt",
  "Spell_Wall.txt",
].map((dosya) => statKayıtları(dosya));

function büyüAlanı(büyüAdı, alanAdı) {
  for (const okuyucu of büyüOkuyucuları) {
    if (!okuyucu.varMı(büyüAdı)) continue;
    const değer = okuyucu.alan(büyüAdı, alanAdı);
    if (değer !== null) return değer;
  }
  return null;
}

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

/** Listedeki büyülerin hepsi sıfırıncı seviyeyse liste bazbüyü listesidir. */
function bazbüyüListesiMi(listeKimliği) {
  const büyüler = büyüListeleri.get(listeKimliği) ?? [];
  let bilinen = 0;
  for (const büyü of büyüler) {
    const seviye = büyüAlanı(büyü, "Level");
    if (seviye === null) continue;
    if (Number(seviye) !== 0) return false;
    bilinen += 1;
  }
  return bilinen > 0;
}

/**
 * Seçim yönergelerini `{ ad, seçenekler }` çiftlerine çevirir.
 *
 * Etiket adları kalıp değil oyunun terimidir; sayı ve fiil bizden gelir —
 * sınıf üreticisindeki `SEÇİM_KALIPLARI` ile aynı desen.
 */
const SEÇİM_KALIPLARI = {
  SelectSpells: {
    tr: "{adet} büyü seç",
    enTekil: "Choose {adet} spell",
    enÇoğul: "Choose {adet} spells",
  },
  SelectSpellsBazbüyü: {
    tr: "{adet} bazbüyü seç",
    enTekil: "Choose {adet} cantrip",
    enÇoğul: "Choose {adet} cantrips",
  },
  SelectPassives: {
    tr: "{adet} özellik seç",
    enTekil: "Choose {adet} feature",
    enÇoğul: "Choose {adet} features",
  },
  SelectSkills: {
    tr: "{adet} yetenek seç",
    enTekil: "Choose {adet} skill",
    enÇoğul: "Choose {adet} skills",
  },
  SelectAbilities: {
    tr: "{adet} kabiliyet artır",
    enTekil: "Increase {adet} ability",
    enÇoğul: "Increase {adet} abilities",
  },
};

function seçenekAdları(yönerge, listeKimliği) {
  const adlar = [];

  if (yönerge === "SelectSpells") {
    for (const büyü of büyüListeleri.get(listeKimliği) ?? []) {
      const parametreler = büyüAlanı(büyü, "DescriptionParams");
      const ad = tooltip.metin(büyüAlanı(büyü, "DisplayName"), büyü, parametreler);
      if (ad) adlar.push({ tr: ad.tr, en: ad.en });
    }
  } else if (yönerge === "SelectPassives") {
    for (const pasif of pasifListeleri.get(listeKimliği) ?? []) {
      const metin = pasifMetni(pasif);
      if (metin) adlar.push(metin.ad);
    }
  } else if (yönerge === "SelectSkills") {
    for (const yetenek of yetenekListeleri.get(listeKimliği) ?? []) {
      const ad = çeviri.metin(çeviri.ingilizceMetinden(YETENEK_İNGİLİZCESİ[yetenek] ?? ""));
      if (ad) adlar.push({ tr: ad.tr, en: ad.en });
      else çözülemeyenSeçenekler.add(yetenek);
    }
  } else if (yönerge === "SelectAbilities") {
    for (const kabiliyet of kabiliyetListeleri.get(listeKimliği) ?? []) {
      const ad = sözlükten(kabiliyet);
      if (ad) adlar.push(ad);
      else çözülemeyenSeçenekler.add(kabiliyet);
    }
  }

  return adlar;
}

function seçimler(marifet) {
  const sonuç = [];
  for (const yönerge of marifet.seçimler.split(";")) {
    const eş = yönerge.trim().match(/^(\w+)\((.*)\)$/);
    if (!eş) continue;

    const argümanlar = eş[2].split(",");
    const adet = Number(argümanlar[1]);
    if (!Number.isFinite(adet) || adet < 1) continue;

    /*
     * "Bazbüyü" ile "büyü" oyuncu için ayrı şeylerdir ve Büyü Acemisi
     * ikisini de seçtirir. Ayrım listedeki büyülerin seviyesine bakılarak
     * yapılır — sınıf üreticisiyle aynı ölçüt.
     */
    const bazbüyülük =
      eş[1] === "SelectSpells" && bazbüyüListesiMi(argümanlar[0].trim())
        ? "SelectSpellsBazbüyü"
        : eş[1];

    const kalıp = SEÇİM_KALIPLARI[bazbüyülük];
    if (!kalıp) {
      çözülemeyenSeçenekler.add(eş[1]);
      continue;
    }

    const ingilizce = adet === 1 ? kalıp.enTekil : kalıp.enÇoğul;
    sonuç.push({
      ad: {
        tr: kalıp.tr.replace("{adet}", String(adet)),
        en: ingilizce.replace("{adet}", String(adet)),
      },
      seçenekler: seçenekAdları(eş[1], argümanlar[0].trim()),
    });
  }
  return sonuç;
}

// #endregion

// #region Gereklilikler

/** Oyunun iç adı → sözlükte aranacak İngilizce karşılık. */
const GEREKLİLİK_ADLARI = {
  Strength: "Strength",
  Dexterity: "Dexterity",
  Constitution: "Constitution",
  Intelligence: "Intelligence",
  Wisdom: "Wisdom",
  Charisma: "Charisma",
  LightArmor: "Light Armour",
  MediumArmor: "Medium Armour",
  HeavyArmor: "Heavy Armour",
};

const çözülemeyenGereklilikler = new Set();

function sözlükten(içAd) {
  const ingilizce = GEREKLİLİK_ADLARI[içAd];
  if (!ingilizce) return null;

  const ad = çeviri.metin(çeviri.ingilizceMetinden(ingilizce));
  return ad ? { tr: ad.tr, en: ad.en } : null;
}

/**
 * `Requirements` alanını okunur cümleye çevirir. Verideki iki biçim:
 *
 *   `FeatRequirementAbilityGreaterEqual('Dexterity',13)` → Çeviklik 13 veya üzeri
 *   `FeatRequirementProficiency('MediumArmor')`          → Orta Zırhlar Yeterliliği
 *
 * Bulunma eki bilerek kullanılmaz: Türkçede ünsüz uyumu gerektirir
 * ("Ağır Zırhta" ama "Orta Zırhlarda") ve terimler oyundan geldiği için
 * hangi biçimin geleceği önceden bilinmez. Sınıf künyesindeki
 * "Zırh Yeterliliği" kalıbı bu sorunu taşımaz.
 */
function gereklilikMetni(marifet) {
  const ham = marifet.gereklilik.replaceAll("&apos;", "'").trim();
  if (ham === "") return { tr: "", en: "" };

  const kabiliyet = ham.match(/^FeatRequirementAbilityGreaterEqual\('(\w+)'\s*,\s*(\d+)\)$/);
  if (kabiliyet) {
    const ad = sözlükten(kabiliyet[1]);
    if (ad)
      return {
        tr: `${ad.tr} ${kabiliyet[2]} veya üzeri`,
        en: `${ad.en} ${kabiliyet[2]} or higher`,
      };
  }

  const yeterlilik = ham.match(/^FeatRequirementProficiency\('(\w+)'\)$/);
  if (yeterlilik) {
    const ad = sözlükten(yeterlilik[1]);
    const etiket = çeviri.metin(çeviri.ingilizceMetinden("Proficiency"));
    if (ad && etiket) {
      // "Yeterlilik" + iyelik eki → "Yeterliliği"; sondaki k yumuşar.
      const iyelikli = `${etiket.tr.replace(/k$/, "ğ")}i`;
      return { tr: `${ad.tr} ${iyelikli}`, en: `${ad.en} ${etiket.en}` };
    }
  }

  çözülemeyenGereklilikler.add(`${marifet.oyunAdı}: ${ham}`);
  return { tr: "", en: "" };
}

// #endregion

/* İkinci geçiş: kayıtlar. */
for (const marifet of marifetler) {
  const kimlik = oyunAdındanKimlik.get(marifet.oyunAdı);
  if (!kimlik) continue;

  const açıklama = açıklamalar.get(marifet.kimlik);
  const ad = çeviri.metin(açıklama.adTanıtıcısı);
  const gövde = çeviri.metin(açıklama.açıklamaTanıtıcısı);
  if (gövde && (yerTutucuVarMı(gövde.tr) || yerTutucuVarMı(gövde.en))) {
    yerTutuculular.add(ad.tr);
  }

  const üretilen = {
    ad: { tr: ad.tr, en: ad.en },
    adresParçası: { tr: kimlik, en: ingilizceAdresParçası(ad.en) },
    ikon: `/bg3/ikonlar/marifetler/${kimlik}.png`,
    patchSürümü: PATCH_SÜRÜMÜ,
    gereklilikler: gereklilikMetni(marifet),
    kabiliyetPuanıVerir: kabiliyetPuanıVerirMi(marifet),
    tekrarlanabilir: marifet.tekrarlanabilir,
    seçimler: seçimler(marifet),
    aile: aileBağları(marifet),
  };

  const durum = kaydıBirleştir({
    yol: `${İÇERİK_KÖKÜ}/Feats/${kimlik}.json`,
    üretilen,
    betiğinAlanları: Object.keys(üretilen),
    yeniKayıtEki: {
      özet: gövde ? { tr: gövde.tr, en: gövde.en } : { tr: "", en: "" },
      ilişkiler: [],
      ...boşYorumBlokları(),
    },
    alanSırası: [
      "ad",
      "adresParçası",
      "özet",
      "ikon",
      "patchSürümü",
      "gereklilikler",
      "kabiliyetPuanıVerir",
      "tekrarlanabilir",
      "seçimler",
      "aile",
      "ilişkiler",
      "avantaj",
      "dezavantaj",
    ],
  });
  sayaç[durum] += 1;
}

// #endregion

// #region Rapor

console.log(`Marifet: ${özet(sayaç)}`);
console.log(`  ${marifetler.length} kayıt`);

const kabiliyetVerenler = marifetler.filter(kabiliyetPuanıVerirMi);
const seçtirenler = kabiliyetVerenler.filter((f) => /SelectAbilities\(/.test(f.seçimler));
console.log(
  `  kabiliyet puanı veren: ${kabiliyetVerenler.length}` +
    ` (${seçtirenler.length}i seçtiriyor, ${kabiliyetVerenler.length - seçtirenler.length}i sabit)`,
);
console.log(`  tekrarlanabilir: ${marifetler.filter((f) => f.tekrarlanabilir).length}`);
const aileliler = marifetler.filter((f) => aileBağları(f).length > 0);
console.log(`  aile bağı olan: ${aileliler.length}`);

const gereklilikliler = marifetler.filter((f) => f.gereklilik);
if (gereklilikliler.length > 0) {
  console.log(`\nGerekliliği olan marifet: ${gereklilikliler.length}`);
  for (const marifet of gereklilikliler) {
    const ad = kayıtKimlikleri.get(marifet.kimlik) ?? marifet.oyunAdı;
    console.log(`    ${ad.padEnd(28)} ${gereklilikMetni(marifet).tr}`);
  }
}

if (yerTutuculular.size > 0) {
  console.log(`\nÇözülmemiş yer tutucu taşıyan marifet: ${yerTutuculular.size}`);
  console.log(`  ${[...yerTutuculular].join(", ")}`);
}

if (adsızlar.length > 0) {
  console.log(`\nAdı çözülemeyen marifet: ${adsızlar.length}`);
  console.log(`  ${adsızlar.join(", ")}`);
}

if (çözülemeyenGereklilikler.size > 0) {
  console.log(`\nÇözülemeyen gereklilik: ${çözülemeyenGereklilikler.size}`);
  console.log(`  ${[...çözülemeyenGereklilikler].join(", ")}`);
}

if (çözülemeyenSeçenekler.size > 0) {
  console.log(`\nÇözülemeyen seçenek ya da yönerge: ${çözülemeyenSeçenekler.size}`);
  console.log(`  ${[...çözülemeyenSeçenekler].join(", ")}`);
}

const seçimliler = marifetler.filter((f) => seçimler(f).length > 0);
console.log(`\nSeçim yaptıran marifet: ${seçimliler.length}`);

const budamaRaporu = budamaRaporuMetni();
if (budamaRaporu) console.log(budamaRaporu);

const çeviriRaporu = çeviriRaporuMetni(çeviri.rapor());
if (çeviriRaporu) console.log(çeviriRaporu);

// #endregion
