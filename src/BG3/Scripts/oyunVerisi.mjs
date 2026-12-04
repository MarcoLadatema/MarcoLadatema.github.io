import { readFileSync } from "node:fs";

/**
 * Oyunun ham dosyalarını okuyan ortak katman: `.lsx` düğümleri, `.loca`
 * sözlükleri ve stats kayıtları.
 *
 * Buradaki hiçbir fonksiyon içerik üretmez; yalnızca oyunun verisini
 * bellekte gezilebilir hâle getirir. Üretim `sınıfÜret.mjs` işidir.
 *
 * Kaynak eşlemesi ve birleştirme kuralları:
 * Documentation/Decisions/VeriŞeması.md
 */

export const HAM_VERİ_KÖKÜ = "src/BG3/RawData";

/**
 * Oyun verisi birden fazla mod klasörüne bölünmüştür ve bölünme düzenli
 * değildir: temel geçmişler yalnızca `Shared`'da, feat'ler yalnızca
 * `SharedDev`'de durur, Patch 8'in eklediği 12 alt sınıf yalnızca
 * `GustavX`'te, ilham hedefleri ve Origin geçmişleri ise yalnızca
 * `Gustav`/`GustavDev`'de.
 *
 * Sıra anlamlıdır — aynı `UUID` birden fazla kaynakta varsa sonraki üstyazar.
 * `GustavX` en yeni katmandır ve sona gelir; `Gustav`/`GustavDev` ondan önce
 * durur ki Patch 8 içeriği çakışmada kazansın.
 *
 * `Honour` katmanı BİLEREK dışarıdadır: Onur modunun stat üstyazımlarını
 * taşır ve temel veriye karışırsa rehber yanlış değerler gösterir.
 */
export const MOD_KLASÖRLERİ = ["Shared", "SharedDev", "Gustav", "GustavDev", "GustavX"];

// #region .lsx okuma

/** Bir `<attribute id="..." value="...">` özniteliğinin değerini okur. */
export function öznitelik(blok, ad) {
  return blok.match(new RegExp(`id="${ad}"[^>]*value="([^"]*)"`))?.[1] ?? null;
}

/** Çevrilmiş metinler değer değil `handle` taşır. */
export function tanıtıcı(blok, ad) {
  return blok.match(new RegExp(`id="${ad}"[^>]*handle="([^"]*)"`))?.[1] ?? null;
}

/**
 * Bir `.lsx` dosyasındaki belirli türdeki düğümleri ham metin parçaları
 * olarak döndürür.
 *
 * Düğümler iç içe geçebildiği için tam bir XML ağacı kurmuyoruz; her parça
 * bir sonraki aynı türden düğüme kadar uzanır. `kendiGövdesi` alanı yalnızca
 * düğümün kendi kapanışına kadarki kısmı verir ve çocuk düğüm aranırken
 * kullanılmalıdır — aksi hâlde sonraki kaydın çocukları bu kayda sayılır.
 */
export function lsxDüğümleri(metin, düğümAdı) {
  const parçalar = metin.split(`<node id="${düğümAdı}">`).slice(1);
  return parçalar.map((parça) => {
    const kapanış = parça.indexOf("</node>");
    return {
      gövde: parça,
      kendiGövdesi: kapanış === -1 ? parça : parça.slice(0, kapanış + "</node>".length),
    };
  });
}

/**
 * Aynı `.lsx` dosyasını her mod klasöründen okuyup `UUID` anahtarıyla
 * birleştirir. Sonraki klasör üstyazar (birleştirme kuralı 2).
 *
 * @param göreliYol `Public/<mod>/` altındaki yol, örn. `Progressions/Progressions.lsx`
 * @param dönüştür ham parçayı kayda çeviren fonksiyon; `kimlik` alanı döndürmelidir
 */
export function birleşikLsxKayıtları(göreliYol, düğümAdı, dönüştür) {
  const kayıtlar = new Map();
  for (const mod of MOD_KLASÖRLERİ) {
    const yol = `${HAM_VERİ_KÖKÜ}/Shared/Public/${mod}/${göreliYol}`;
    let metin;
    try {
      metin = readFileSync(yol, "utf8");
    } catch {
      continue; // Dosya her mod klasöründe bulunmak zorunda değil.
    }
    for (const düğüm of lsxDüğümleri(metin, düğümAdı)) {
      const kayıt = dönüştür(düğüm, mod);
      if (kayıt?.kimlik) kayıtlar.set(kayıt.kimlik, kayıt);
    }
  }
  return [...kayıtlar.values()];
}

// #endregion

// #region .loca sözlüğü

function locaOku(dil, dosyaAdı) {
  const yol = `${HAM_VERİ_KÖKÜ}/Loca/Localization/${dil}/${dosyaAdı}.xml`;
  const metin = readFileSync(yol, "utf8");
  const sözlük = new Map();
  const bağlar = new Map();
  for (const eş of metin.matchAll(/contentuid="([^"]+)"[^>]*>([^<]*)</g)) {
    sözlük.set(eş[1], çöz(eş[2]));
    const bulunan = büyüBağları(eş[2]);
    if (bulunan.length > 0) bağlar.set(eş[1], bulunan);
  }
  return { sözlük, bağlar };
}

/**
 * Metnin içinde geçen büyü adlarının hangi büyüye işaret ettiğini oyun
 * **kendisi söylüyor**: `<LSTag Type="Spell" Tooltip="Target_Haste">Hızlandır
 * </LSTag>`. Etiket temizlenirken bu bilgi atılıyordu ve geriye ada bakarak
 * eşleştirmekten başka yol kalmıyordu — karar 57'nin reddettiği yöntem.
 *
 * Burada etiketin taşıdığı stats adı ile kapsadığı görünen metin birlikte
 * saklanır; bağı kuran üretici ikisini de kullanır.
 */
function büyüBağları(hamMetin) {
  const açık = hamMetin
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"');

  const desen = /<LSTag\s+[^>]*Type="Spell"[^>]*Tooltip="([^"]+)"[^>]*>([^<]*)<\/LSTag>/g;
  return [...açık.matchAll(desen)].map((eş) => ({ statAdı: eş[1], metin: eş[2].trim() }));
}

/**
 * XML kaçışlarını açar ve oyunun arayüz işaretlemesini temizler.
 *
 * Metinler `&lt;LSTag Tooltip="..."&gt;Movement Speed&lt;/LSTag&gt;` gibi
 * gömülü etiketler taşır. Etiketin kendisi oyunun tooltip altyapısına aittir
 * ve rehbere sızmamalıdır; içindeki metin korunur.
 *
 * **Etiket iki kelimeyi birbirine yapıştırabilir.** Oyunun Türkçe metninde
 * boşluk bazen etiketin dışında değil içinde kalmış:
 * `…Tooltip="Target_Haste"&gt;Hızlandır&lt;/LSTag&gt;ve` — etiket silinince
 * "Hızlandırve" çıkıyor. Hata Larian'ın dizgisindedir, temizleyicide değil;
 * ama ekranda bizim hatamız gibi durur. İki yanı da harfse araya boşluk
 * konur. Kural dardır: sözlükteki 41 metnin 39'u zaten kayıtlarımıza
 * girmiyor, bugün etkilediği kayıt ikidir (Faz 5f).
 *
 * `[1]`, `[2]` gibi yer tutucular çalışma anında doldurulur ve burada
 * çözülemez; oldukları gibi bırakılır ve üretimin sonunda sayılırlar.
 */
function çöz(metin) {
  return metin
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/(\p{Letter})<\/?LSTag[^>]*>(\p{Letter})/gu, "$1 $2")
    .replace(/<\/?LSTag[^>]*>/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Metinde çözülmemiş çalışma anı yer tutucusu var mı? */
export function yerTutucuVarMı(metin) {
  return /\[\d+\]/.test(metin);
}

/**
 * İki dili aynı tanıtıcı üzerinden eşleştiren depo (karar 6).
 *
 * Türkçe karşılığı olmayan tanıtıcı **sessizce İngilizceye düşürülmez**;
 * dönen metin `türkçesiEksik` işaretini taşır ve kayıt dosyaya yazılırken
 * `birleştirici.mjs` bu işareti toplayıp siler.
 *
 * Buradaki sayaç **aramaları** sayar, yazılan kayıtları değil: sonradan
 * elenen bir kayıt için yapılan arama da listeye girer. Raporlanacak gerçek
 * sayıyı `birleştirici.mjs`'in `çeviriRaporuMetni()` işlevi basar.
 */
export function çeviriDeposu() {
  const ingilizceLoca = locaOku("English", "english");
  const türkçeLoca = locaOku("Turkish", "turkish");
  const en = ingilizceLoca.sözlük;
  const tr = türkçeLoca.sözlük;
  const eksikler = new Set();
  const bulunamayanlar = new Set();
  let tersDizin = null;

  /**
   * Aynı metin birden fazla tanıtıcıda geçebilir; ilk giriş korunur, çünkü
   * sonraki eşleşmeler genellikle sürümlenmiş kopyalardır.
   */
  function kurTersDizin(sözlük) {
    const dizin = new Map();
    const harfDuyarsız = new Map();
    for (const [kimlik, değer] of sözlük) {
      if (!dizin.has(değer)) dizin.set(değer, kimlik);
      const küçük = değer.toLowerCase();
      if (!harfDuyarsız.has(küçük)) harfDuyarsız.set(küçük, kimlik);
    }
    return { dizin, harfDuyarsız };
  }

  return {
    /** Tanıtıcıdan `{ tr, en }` üretir. Tanıtıcı yoksa `null` döner. */
    metin(ham) {
      if (!ham) return null;
      // Stats dosyalarında tanıtıcı `h123...;1` biçiminde sürüm eki taşır.
      const kimlik = ham.split(";")[0];
      const ingilizce = en.get(kimlik);
      if (ingilizce === undefined) {
        bulunamayanlar.add(kimlik);
        return null;
      }
      const türkçe = tr.get(kimlik);
      if (türkçe === undefined) {
        eksikler.add(kimlik);
        return { tr: ingilizce, en: ingilizce, türkçesiEksik: kimlik };
      }
      return { tr: türkçe, en: ingilizce };
    },

    /**
     * İngilizce metinden tanıtıcı arar; yeterlilik adları gibi yapısal
     * karşılığı olmayan terimler için kullanılır. Ters dizin ilk çağrıda
     * kurulur — 230 binden fazla giriş her seferinde taranmamalı.
     *
     * Birebir eşleşme bulunamazsa **harfe duyarsız** aranır. Etiketlerimiz
     * cümle düzeninde yazılıyor ("Spell slots"), oyunun sözlüğü ise başlık
     * düzeninde ("Spell Slots"); tek harflik fark yüzünden terim denetimi
     * gerçek bir hatayı KESİN yerine ŞÜPHELİ sayıp yayına bıraktı (Faz 5b).
     */
    ingilizceMetinden(aranan) {
      tersDizin ??= kurTersDizin(en);
      return (
        tersDizin.dizin.get(aranan) ?? tersDizin.harfDuyarsız.get(aranan.toLowerCase()) ?? null
      );
    },

    /**
     * Metnin içinde oyunun `LSTag` ile işaretlediği büyüler.
     *
     * İki dil ayrı ayrı döner çünkü etiketin kapsadığı görünen metin dile
     * göre değişir; bağı kuran taraf hangi dilde hangi kelimeyi saracağını
     * bilmelidir. Stats adı iki dilde de aynıdır.
     */
    büyüBağları(ham) {
      if (!ham) return { tr: [], en: [] };
      const kimlik = ham.split(";")[0];
      return {
        tr: türkçeLoca.bağlar.get(kimlik) ?? [],
        en: ingilizceLoca.bağlar.get(kimlik) ?? [],
      };
    },

    rapor() {
      return {
        türkçesiEksikArananlar: [...eksikler],
        hiçBulunamayan: [...bulunamayanlar],
      };
    },
  };
}

// #endregion

// #region stats dosyaları

/**
 * Larian'ın stats metin formatını okur ve `using` miras zincirini çözer.
 *
 * Bir kayıt yalnızca atasından farkını yazar; `using` izlenmeden okunan
 * kayıtların alanlarının çoğu boş görünür. Zincir bu yüzden burada,
 * okuma anında düzleştirilir.
 */
export function statKayıtları(dosyaAdı) {
  const ham = new Map();

  for (const mod of MOD_KLASÖRLERİ) {
    const yol = `${HAM_VERİ_KÖKÜ}/Shared/Public/${mod}/Stats/Generated/Data/${dosyaAdı}`;
    let metin;
    try {
      metin = readFileSync(yol, "utf8");
    } catch {
      continue;
    }
    for (const blok of metin.split(/^new entry /m).slice(1)) {
      const ad = blok.match(/^"([^"]+)"/)?.[1];
      if (!ad) continue;
      const veriler = new Map();
      for (const eş of blok.matchAll(/^data "([^"]+)" "([^"]*)"/gm)) {
        veriler.set(eş[1], eş[2]);
      }
      const üst = blok.match(/^using "([^"]+)"/m)?.[1] ?? null;
      const varOlan = ham.get(ad);

      if (varOlan) {
        /*
         * Sonraki katman var olan bir adı yeniden tanımlıyorsa bu bir
         * **genişletmedir**, değiştirme değil. Larian'ın deyimi kaydı kendi
         * adıyla `using` etmektir:
         *
         *   new entry "Target_Counterspell"
         *   using "Target_Counterspell"
         *   data "Sheathing" "Sheathed"
         *
         * Kayıt komple değiştirilirse taban alanlar (`Level`, `SpellSchool`)
         * kaybolur ve büyü sessizce elenir.
         */
        for (const [alan, değer] of veriler) varOlan.veriler.set(alan, değer);
        if (üst && üst !== ad) varOlan.üst = üst;
        continue;
      }

      ham.set(ad, { ad, üst: üst === ad ? null : üst, veriler });
    }
  }

  /**
   * Alanı kaydın kendisinde bulamazsa miras zincirinde yukarı yürür.
   *
   * **Boş değer bir yokluk değil, bir iptaldir.** `data "DamageType" ""`
   * yazan kayıt atasının değerini siliyordur; zincirde yukarı yürümek onu
   * geri getirir. Gölge Bıçağı tam olarak böyle `using "Shout_FlameBlade"`
   * üzerinden **ateş** hasarı gösteriyordu — oysa psişik hasar verir ve
   * hasar türünü bu satırla iptal ediyordu (Faz 5a).
   */
  function alan(kayıtAdı, alanAdı, görülen = new Set()) {
    if (görülen.has(kayıtAdı)) return null; // Döngüsel `using` koruması.
    görülen.add(kayıtAdı);
    const kayıt = ham.get(kayıtAdı);
    if (!kayıt) return null;
    const değer = kayıt.veriler.get(alanAdı);
    if (değer !== undefined) return değer === "" ? null : değer;
    return kayıt.üst ? alan(kayıt.üst, alanAdı, görülen) : null;
  }

  return {
    varMı: (ad) => ham.has(ad),
    alan,
    adlar: () => [...ham.keys()],
    /** Kaydın `using` ile devraldığı üst kaydın adı; yoksa `null`. */
    üstü: (ad) => ham.get(ad)?.üst ?? null,
  };
}

// #endregion

// #region arayüz sözlüğü

/**
 * Karakter sayfasının XAML'ı. Yeteneklerin ve kabiliyetlerin açıklamaları
 * stats verisinde **yoktur**; oyun onları burada tutar ve her biri bir
 * `.loca` tanıtıcısına bağlanır (karar 70).
 *
 * Yama paketi temel dosyayı `Override/` altında üstyazar; varsa o okunur.
 * Sıra katman kuralının aynısıdır — sonra gelen kazanır.
 */
const ARAYÜZ_DOSYALARI = [
  `${HAM_VERİ_KÖKÜ}/UI/Public/Game/GUI/Library/Tooltips.xaml`,
  `${HAM_VERİ_KÖKÜ}/UI/Public/Game/GUI/Override/Clairmont/Library/Tooltips.xaml`,
];

/**
 * Açıklama tanıtıcılarını `DataTrigger` bloklarından çıkarır.
 *
 * Blok `Binding="{Binding Skill}" Value="Acrobatics"` ile açılır ve içinde
 * `TargetName="Description"` hedefine bir tanıtıcı bağlar. Aynı ad birden
 * fazla blokta geçebilir — biri karakter sayfasının veri bağını kurar,
 * açıklamayı taşımaz; bu yüzden **açıklama taşıyan son blok** kazanır.
 */
function arayüzAçıklamaları(metin) {
  const bulunan = new Map();
  for (const blok of metin.split("<DataTrigger ").slice(1)) {
    const başlık = blok.slice(0, 200).match(/Binding="\{Binding (Skill|Ability)\}" Value="(\w+)"/);
    if (!başlık) continue;

    const gövde = blok.split("</DataTrigger>")[0];
    const açıklama = gövde.match(/TargetName="Description"[^>]*Value="\{Binding Source='([^']+)'/);
    if (açıklama) bulunan.set(`${başlık[1]}:${başlık[2]}`, açıklama[1]);
  }
  return bulunan;
}

/**
 * Yetenek ve kabiliyet açıklamalarının tanıtıcıları.
 *
 * `yetenekAçıklaması("Acrobatics")` ve `kabiliyetAçıklaması("Strength")`
 * bir `.loca` tanıtıcısı döndürür; metne çevirmek `çeviriDeposu` işidir.
 */
export function arayüzSözlüğü() {
  const birleşik = new Map();
  for (const yol of ARAYÜZ_DOSYALARI) {
    let metin;
    try {
      metin = readFileSync(yol, "utf8");
    } catch {
      continue; // Yama paketi her kurulumda bulunmaz.
    }
    for (const [anahtar, tanıtıcı] of arayüzAçıklamaları(metin)) birleşik.set(anahtar, tanıtıcı);
  }

  return {
    yetenekAçıklaması: (ad) => birleşik.get(`Skill:${ad}`) ?? null,
    kabiliyetAçıklaması: (ad) => birleşik.get(`Ability:${ad}`) ?? null,
    sayı: birleşik.size,
  };
}

// #endregion

// #region yardımcılar

/**
 * Türkçe adı kayıt kimliğine çevirir.
 *
 * Türkçe karakterler **korunur** — standart 9 asciileştirmeyi yasaklar
 * (`basarilar` her iki dilde de yanlış okunur). 10 dosya adının Türkçe
 * `kebab-case` olmasını ister.
 */
export function kimliğeÇevir(ad) {
  return ad
    .toLocaleLowerCase("tr")
    .replace(/['’]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/** İngilizce adresler ASCII kalır; İngilizce zaten ASCII'dir. */
export function ingilizceAdresParçası(ad) {
  return ad
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// #endregion
