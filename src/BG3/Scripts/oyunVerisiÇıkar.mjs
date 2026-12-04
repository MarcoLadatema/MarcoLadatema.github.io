import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Oyunun `.pak` arşivlerinden rehberin ihtiyaç duyduğu dosyaları çıkarır ve
 * `.loca` metinlerini XML'e çevirir. Çıktı `src/BG3/RawData/` altına yazılır
 * ve sürüm kontrolü dışındadır (karar 28c).
 *
 * Çalıştırma: node src/BG3/Scripts/oyunVerisiÇıkar.mjs
 * Sonraki adım: node src/BG3/Scripts/sınıfÜret.mjs
 *
 * Önkoşullar:
 *   - Baldur's Gate 3 kurulu (Steam kaydından bulunur; `BG3_YOLU` ile elle verilebilir)
 *   - LSLib açılmış: src/BG3/Tools/Packed/Tools/Divine.exe
 */

const ARAÇ_YOLU = "src/BG3/Tools/Packed/Tools/Divine.exe";
/**
 * Divine.exe göreli yolu kabul etmez ve "Cannot proceed without absolute
 * path" diyerek durur; kök burada mutlaklaştırılır.
 */
const HAM_VERİ_KÖKÜ = resolve("src/BG3/RawData");

/**
 * `Divine.exe` .NET 8 hedefliyor. .NET varsayılan olarak ana sürüm sınırını
 * geçmez, bu yüzden 9 veya 10 kurulu bir makinede bu değişken olmadan
 * çalışmaz. Kaldırmayın — hata mesajı ".NET yüklü değil" der ve yanıltır.
 */
const ÇALIŞMA_ORTAMI = { ...process.env, DOTNET_ROLL_FORWARD: "Major" };

// #region Oyunun yeri

function steamKütüphaneleri() {
  let steamKökü;
  try {
    const çıktı = execFileSync(
      "reg",
      ["query", "HKCU\\Software\\Valve\\Steam", "/v", "SteamPath"],
      { encoding: "utf8" },
    );
    steamKökü = çıktı.match(/SteamPath\s+REG_SZ\s+(.+)/)?.[1]?.trim();
  } catch {
    return [];
  }
  if (!steamKökü) return [];

  const kütüphaneler = [steamKökü];
  const tanımDosyası = join(steamKökü, "steamapps", "libraryfolders.vdf");
  if (existsSync(tanımDosyası)) {
    const metin = readFileSync(tanımDosyası, "utf8");
    for (const eş of metin.matchAll(/"path"\s+"([^"]+)"/g)) {
      kütüphaneler.push(eş[1].replaceAll("\\\\", "\\"));
    }
  }
  return kütüphaneler;
}

function oyunuBul() {
  if (process.env.BG3_YOLU) return process.env.BG3_YOLU;

  for (const kütüphane of steamKütüphaneleri()) {
    const aday = join(kütüphane, "steamapps", "common", "Baldurs Gate 3");
    if (existsSync(join(aday, "Data", "Shared.pak"))) return aday;
  }
  return null;
}

// #endregion

// #region Divine çağrıları

function divine(argümanlar) {
  execFileSync(ARAÇ_YOLU, argümanlar, { env: ÇALIŞMA_ORTAMI, stdio: "pipe" });
}

/**
 * Bir paketten yalnızca desene uyan dosyaları çıkarır.
 *
 * `Gustav.pak` 13 GB'tır; seçmeli çıkarma olmadan bu hattın disk maliyeti
 * kabul edilemez olurdu.
 */
function paketiÇıkar(paketYolu, hedef, düzenliİfade) {
  divine([
    "--game",
    "bg3",
    "--action",
    "extract-package",
    "--source",
    paketYolu,
    "--destination",
    hedef,
    "--use-regex",
    "--expression",
    düzenliİfade,
  ]);
}

/** `.loca` biçimi dosya uzantısından anlaşılır; format bayrağı kabul edilmez. */
function locaÇevir(kaynak, hedef) {
  divine(["--game", "bg3", "--action", "convert-loca", "--source", kaynak, "--destination", hedef]);
}

// #endregion

// #region Akış

if (!existsSync(ARAÇ_YOLU)) {
  console.error(`LSLib bulunamadı: ${ARAÇ_YOLU}`);
  console.error(`ExportTool arşivini src/BG3/Tools/ altına açın.`);
  process.exit(1);
}

const oyunKökü = oyunuBul();
if (!oyunKökü) {
  console.error(`Baldur's Gate 3 kurulumu bulunamadı.`);
  console.error(`Yolu elle vermek için: BG3_YOLU="..." node src/BG3/Scripts/oyunVerisiÇıkar.mjs`);
  process.exit(1);
}
console.log(`Oyun: ${oyunKökü}`);

const veriKökü = join(oyunKökü, "Data");

/** Rehberin okuduğu alt ağaçlar; mod klasörü adı desene dışarıdan verilir. */
const İSTENEN_KLASÖRLER =
  "(Stats|ClassDescriptions|Progressions|Races|Backgrounds|Feats|Lists|Levelmaps|Origins|Gods|Tags|TooltipExtras|ActionResourceDefinitions|CharacterCreationPresets)";

/**
 * Oyun verisi birden fazla mod katmanına bölünmüştür ve bölünme düzenli
 * değildir. `Shared` ve `SharedDev` temel içeriği taşır; **`GustavX` Patch 8
 * ile gelen içeriği** — 12 yeni alt sınıf dahil — ayrı bir pakette tutar;
 * **`Gustav` ve `GustavDev`** ise ilham hedeflerini, Origin geçmişlerini ve
 * Origin karakterleri 12 GB'lık `Gustav.pak` içinde saklar.
 *
 * Tek pakete bakmak veriyi sessizce eksiltir: Kem Silahşör'ün yokluğu
 * derlemeyi kırmaz, yalnızca sayfada görünmez.
 *
 * `Gustav.pak` aynı zamanda bir `Honour` katmanı taşır — Onur modunun stat
 * üstyazımları. Desen onu DIŞARIDA bırakır; temel veriye karışırsa rehber
 * yalnızca o zorluk düzeyinde geçerli değerler gösterir.
 */
const KAYNAK_PAKETLER = [
  { dosya: "Shared.pak", modlar: "(Shared|SharedDev)" },
  { dosya: "GustavX.pak", modlar: "GustavX" },
  { dosya: "Gustav.pak", modlar: "(Gustav|GustavDev)" },
];

for (const { dosya, modlar } of KAYNAK_PAKETLER) {
  console.log(`${dosya} çıkarılıyor...`);
  paketiÇıkar(
    join(veriKökü, dosya),
    join(HAM_VERİ_KÖKÜ, "Shared"),
    `^Public/${modlar}/${İSTENEN_KLASÖRLER}/.*`,
  );
}

/**
 * Arayüz sözlüğü. Yeteneklerin ve kabiliyetlerin açıklamaları **stats
 * verisinde değil**, karakter sayfasının XAML'ında durur: her yetenek için
 * bir `DataTrigger` vardır ve açıklama metnini bir `.loca` tanıtıcısıyla
 * bağlar. Metin oyunun resmî Türkçesidir; okunmazsa 24 açıklamayı elle
 * yazmak gerekirdi ve hiçbiri doğrulanamazdı (karar 70).
 *
 * Dosya iki yerde bulunur: `Game.pak` temel sürümü, yama paketi ise
 * `Override/` altında üstyazar. İkisi de çıkarılır; okuyucu varsa
 * üstyazanı tercih eder — katman kuralının XAML'daki karşılığı.
 */
const ARAYÜZ_DESENİ = "^Public/Game/GUI/(Override/[^/]+/)?Library/Tooltips\\.xaml$";

/** Yama paketinin adı sürümle değişir; hangisi varsa okunur. */
const yamaPaketleri = readdirSync(veriKökü).filter((ad) => /^Patch\d+_HotFix\d+\.pak$/.test(ad));

for (const dosya of ["Game.pak", ...yamaPaketleri]) {
  console.log(`${dosya} arayüz sözlüğü çıkarılıyor...`);
  paketiÇıkar(join(veriKökü, dosya), join(HAM_VERİ_KÖKÜ, "UI"), ARAYÜZ_DESENİ);
}

/**
 * Hikâye betikleri. Rehber oyunun senaryosunu anlatmaz; bu dosyalar tek bir
 * şey için okunur: **ilham hedefinin hangi Act'ta yapılabildiği.**
 *
 * `BackgroundGoals.lsx` hedefin Act'ını taşımaz. Ama her hedefin kimliği,
 * onu veren betiğin içinde geçer ve betik dosyalarının adı Act önekli olur
 * (`Act1_GLO_Backgrounds_Goals.txt`). 542 hedefin 521'i böyle tek bir Act'a
 * bağlanır — çıkarım değil, dosya adından okunan veri.
 *
 * 19 MB metin; `.pak` içinde derlenmiş `story.div.osi` ise okunmaz.
 */
const HİKÂYE_DESENİ = "^Mods/[^/]+/Story/RawFiles/Goals/.*\\.txt";

for (const { dosya } of KAYNAK_PAKETLER) {
  console.log(`${dosya} hikâye betikleri çıkarılıyor...`);
  paketiÇıkar(join(veriKökü, dosya), join(HAM_VERİ_KÖKÜ, "Story"), HİKÂYE_DESENİ);
}

const yerelleştirmeler = [
  { pak: join(veriKökü, "Localization", "English.pak"), dil: "English", dosya: "english" },
  {
    pak: join(veriKökü, "Localization", "Turkish", "Turkish.pak"),
    dil: "Turkish",
    dosya: "turkish",
  },
];

for (const { pak, dil, dosya } of yerelleştirmeler) {
  console.log(`${dil} metni çıkarılıyor...`);
  paketiÇıkar(pak, join(HAM_VERİ_KÖKÜ, "Loca"), `^Localization/${dil}/[a-z]+\\.loca$`);

  const kaynak = join(HAM_VERİ_KÖKÜ, "Loca", "Localization", dil, `${dosya}.loca`);
  locaÇevir(kaynak, join(HAM_VERİ_KÖKÜ, "Loca", "Localization", dil, `${dosya}.xml`));
}

console.log(`\nTamam. Sıradaki: node src/BG3/Scripts/sınıfÜret.mjs`);

// #endregion
