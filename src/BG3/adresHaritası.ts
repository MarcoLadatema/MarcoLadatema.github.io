import { getCollection } from "astro:content";
import type { Dil } from "../i18n/çeviriAraçları";

/**
 * Rehberin adres tablosu. Ana sitenin `src/i18n/adresHaritası.ts` dosyasına
 * girmez (karar 20) — ana site rehberin varlığını bilmez, rehber kendi
 * adreslerini kendi taşır.
 */

/** Rehberlerin barındığı üst segment. */
const rehberlerSegmenti: Record<Dil, string> = {
  tr: "oyun-rehberleri",
  en: "game-guides",
};

interface RehberKaydı {
  /** İçerik koleksiyonundaki kaydın kimliğiyle birebir eşleşir. */
  kimlik: string;
  /** Üst segmentin altındaki adres parçası; dile göre ayrışabilir (karar 7). */
  altYol: Record<Dil, string>;
}

const rehberler: RehberKaydı[] = [{ kimlik: "bg3", altYol: { tr: "bg3", en: "bg3" } }];

/** Rehberin ana sayfasının altındaki sabit sayfalar. */
const lisansSlugu: Record<Dil, string> = { tr: "lisans", en: "license" };

/** İçerik bölümlerinin üst segmentleri; dile göre ayrışır (karar 7). */
const sınıflarSlugu: Record<Dil, string> = { tr: "sınıflar", en: "classes" };
const ırklarSlugu: Record<Dil, string> = { tr: "ırklar", en: "races" };
const geçmişlerSlugu: Record<Dil, string> = { tr: "geçmişler", en: "backgrounds" };
const marifetlerSlugu: Record<Dil, string> = { tr: "marifetler", en: "feats" };
const tanrılarSlugu: Record<Dil, string> = { tr: "tanrılar", en: "deities" };
const kabiliyetlerSlugu: Record<Dil, string> = { tr: "kabiliyetler", en: "abilities" };
const yeteneklerSlugu: Record<Dil, string> = { tr: "yetenekler", en: "skills" };
const ırkHareketleriSlugu: Record<Dil, string> = { tr: "ırk-hareketleri", en: "race-actions" };
const büyülerSlugu: Record<Dil, string> = { tr: "büyüler", en: "spells" };
const sınıfHareketleriSlugu: Record<Dil, string> = {
  tr: "sınıf-hareketleri",
  en: "class-actions",
};

const diller: Dil[] = ["tr", "en"];

/**
 * Bir içerik kaydının adres bilgisi.
 *
 * Adres parçası konumun içinde taşınır, adres üretimi sırasında koleksiyondan
 * okunmaz. Böylece `rehberKonumYolu` saf bir fonksiyon olarak kalır ve dil
 * değiştirme bağlantısı içerik erişimi gerektirmez.
 */
export interface KayıtAdresi {
  /** İçerik koleksiyonundaki kaydın kimliği. */
  kimlik: string;
  adresParçası: Record<Dil, string>;
}

/** Rehber içindeki bir sayfanın kimliği; adres üretimi bunun üzerinden yapılır. */
export type RehberKonumu =
  | { tür: "liste" }
  | { tür: "rehberAna"; kimlik: string }
  | { tür: "rehberLisansı"; kimlik: string }
  | { tür: "sınıfListesi"; kimlik: string }
  | { tür: "sınıf"; kimlik: string; sınıf: KayıtAdresi }
  | {
      tür: "altSınıf";
      kimlik: string;
      sınıf: KayıtAdresi;
      altSınıf: KayıtAdresi;
    }
  | { tür: "ırkListesi"; kimlik: string }
  /**
   * Irklar sınıflardan farklı olarak ikiden derin yuvalanır: Astarion'un
   * vampir ırkı Yüce Elf'in çocuğudur, o da Elf'in. Ayrıca gizli biçiminin
   * görünen adı Yüce Elf'inkiyle birebir aynıdır — düz veya iki seviyeli bir
   * adres yapısında ikisi aynı adrese düşer. Bu yüzden konum tek bir kayıt
   * değil kökten yaprağa **zincir** taşır ve her derinlik aynı kuralla çözülür.
   */
  | { tür: "ırk"; kimlik: string; zincir: KayıtAdresi[] }
  | { tür: "geçmişListesi"; kimlik: string }
  | { tür: "geçmiş"; kimlik: string; geçmiş: KayıtAdresi }
  | { tür: "marifetListesi"; kimlik: string }
  | { tür: "marifet"; kimlik: string; marifet: KayıtAdresi }
  | { tür: "yetenekListesi"; kimlik: string }
  | { tür: "yetenek"; kimlik: string; yetenek: KayıtAdresi }
  /*
   * Irk hareketlerinin sınıf hareketlerinden farkı kendi sayfalarının
   * olmasıdır: dokuz kayıt, sekizi ejder nefesi ve her biri farklı bir
   * hasar türü taşıyor (karar 71).
   */
  | { tür: "ırkHareketiListesi"; kimlik: string }
  | { tür: "ırkHareketi"; kimlik: string; hareket: KayıtAdresi }
  /*
   * Tanrılar ve kabiliyetler yalnızca liste sayfasıdır; kayıt başına detay
   * sayfası açılmaz. Tanrı kaydı ad ve açıklamadan ibarettir, kabiliyet ise
   * bir kayıt kümesi değil tek bir yaratım adımıdır (karar 55).
   */
  | { tür: "tanrıListesi"; kimlik: string }
  | { tür: "kabiliyetler"; kimlik: string }
  | { tür: "büyüListesi"; kimlik: string }
  | { tür: "büyü"; kimlik: string; büyü: KayıtAdresi }
  /*
   * Sınıf hareketleri de yalnızca liste sayfasıdır (karar 63). Kayıt ad,
   * açıklama, kaynak ve kullanım süresinden ibarettir; 182 ince sayfa yerine
   * hepsi sahibine göre gruplanmış tek sayfada durur — tanrılarla aynı
   * gerekçe (karar 55).
   */
  | { tür: "sınıfHareketleri"; kimlik: string };

export function rehberlerSlugu(dil: Dil): string {
  return rehberlerSegmenti[dil];
}

export function rehberlerYolu(dil: Dil): string {
  return `/${dil}/${rehberlerSlugu(dil)}`;
}

export function rehberAnaYolu(dil: Dil, kimlik: string): string {
  const kayıt = rehberler.find((aday) => aday.kimlik === kimlik);
  if (!kayıt) throw new Error(`Adres haritasında rehber yok: ${kimlik}`);

  return `${rehberlerYolu(dil)}/${kayıt.altYol[dil]}`;
}

export function rehberLisansYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${lisansSlugu[dil]}`;
}

export function sınıfListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${sınıflarSlugu[dil]}`;
}

export function sınıfYolu(dil: Dil, kimlik: string, sınıf: KayıtAdresi): string {
  return `${sınıfListesiYolu(dil, kimlik)}/${sınıf.adresParçası[dil]}`;
}

/**
 * Alt sınıf adresleri sınıfın altına yuvalanır. Ayrım bunu gerektiriyor:
 * "Yabani Büyü" hem barbarın hem sihirbazın alt sınıfının adıdır ve düz bir
 * bölümde ikisi aynı adrese düşerdi (karar 31).
 */
export function altSınıfYolu(
  dil: Dil,
  kimlik: string,
  sınıf: KayıtAdresi,
  altSınıf: KayıtAdresi,
): string {
  return `${sınıfYolu(dil, kimlik, sınıf)}/${altSınıf.adresParçası[dil]}`;
}

export function ırkListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${ırklarSlugu[dil]}`;
}

/** Zincir kökten yaprağa sıralıdır; her halka bir adres segmentine karşılık gelir. */
export function ırkYolu(dil: Dil, kimlik: string, zincir: KayıtAdresi[]): string {
  const parçalar = zincir.map((halka) => halka.adresParçası[dil]).join("/");
  return `${ırkListesiYolu(dil, kimlik)}/${parçalar}`;
}

export function geçmişListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${geçmişlerSlugu[dil]}`;
}

export function geçmişYolu(dil: Dil, kimlik: string, geçmiş: KayıtAdresi): string {
  return `${geçmişListesiYolu(dil, kimlik)}/${geçmiş.adresParçası[dil]}`;
}

export function tanrıListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${tanrılarSlugu[dil]}`;
}

export function kabiliyetlerYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${kabiliyetlerSlugu[dil]}`;
}

export function büyüListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${büyülerSlugu[dil]}`;
}

export function büyüYolu(dil: Dil, kimlik: string, büyü: KayıtAdresi): string {
  return `${büyüListesiYolu(dil, kimlik)}/${büyü.adresParçası[dil]}`;
}

export function sınıfHareketleriYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${sınıfHareketleriSlugu[dil]}`;
}

export function marifetListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${marifetlerSlugu[dil]}`;
}

export function marifetYolu(dil: Dil, kimlik: string, marifet: KayıtAdresi): string {
  return `${marifetListesiYolu(dil, kimlik)}/${marifet.adresParçası[dil]}`;
}

export function yetenekListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${yeteneklerSlugu[dil]}`;
}

export function yetenekYolu(dil: Dil, kimlik: string, yetenek: KayıtAdresi): string {
  return `${yetenekListesiYolu(dil, kimlik)}/${yetenek.adresParçası[dil]}`;
}

export function ırkHareketiListesiYolu(dil: Dil, kimlik: string): string {
  return `${rehberAnaYolu(dil, kimlik)}/${ırkHareketleriSlugu[dil]}`;
}

export function ırkHareketiYolu(dil: Dil, kimlik: string, hareket: KayıtAdresi): string {
  return `${ırkHareketiListesiYolu(dil, kimlik)}/${hareket.adresParçası[dil]}`;
}

/** Bir konumun verilen dildeki adresi. Dil değiştirme bu fonksiyondan geçer. */
export function rehberKonumYolu(dil: Dil, konum: RehberKonumu): string {
  switch (konum.tür) {
    case "liste":
      return rehberlerYolu(dil);
    case "rehberLisansı":
      return rehberLisansYolu(dil, konum.kimlik);
    case "sınıfListesi":
      return sınıfListesiYolu(dil, konum.kimlik);
    case "sınıf":
      return sınıfYolu(dil, konum.kimlik, konum.sınıf);
    case "altSınıf":
      return altSınıfYolu(dil, konum.kimlik, konum.sınıf, konum.altSınıf);
    case "ırkListesi":
      return ırkListesiYolu(dil, konum.kimlik);
    case "ırk":
      return ırkYolu(dil, konum.kimlik, konum.zincir);
    case "geçmişListesi":
      return geçmişListesiYolu(dil, konum.kimlik);
    case "geçmiş":
      return geçmişYolu(dil, konum.kimlik, konum.geçmiş);
    case "tanrıListesi":
      return tanrıListesiYolu(dil, konum.kimlik);
    case "kabiliyetler":
      return kabiliyetlerYolu(dil, konum.kimlik);
    case "marifetListesi":
      return marifetListesiYolu(dil, konum.kimlik);
    case "marifet":
      return marifetYolu(dil, konum.kimlik, konum.marifet);
    case "yetenekListesi":
      return yetenekListesiYolu(dil, konum.kimlik);
    case "yetenek":
      return yetenekYolu(dil, konum.kimlik, konum.yetenek);
    case "ırkHareketiListesi":
      return ırkHareketiListesiYolu(dil, konum.kimlik);
    case "ırkHareketi":
      return ırkHareketiYolu(dil, konum.kimlik, konum.hareket);
    case "büyüListesi":
      return büyüListesiYolu(dil, konum.kimlik);
    case "büyü":
      return büyüYolu(dil, konum.kimlik, konum.büyü);
    case "sınıfHareketleri":
      return sınıfHareketleriYolu(dil, konum.kimlik);
    default:
      return rehberAnaYolu(dil, konum.kimlik);
  }
}

interface RehberYolu {
  params: { dil: Dil; rehberler: string; yol: string | undefined };
  props: { dil: Dil; konum: RehberKonumu };
}

/** Sınıf bölümünün ait olduğu rehber. İçerik koleksiyonları BG3'e özgüdür. */
const SINIF_BÖLÜMÜNÜN_REHBERİ = "bg3";

/** Konumdan rota parametresi üretir; `yol` rehber ana sayfasına göre görelidir. */
function yolKaydı(dil: Dil, konum: RehberKonumu): RehberYolu {
  const tamYol = rehberKonumYolu(dil, konum);
  const önek = `${rehberlerYolu(dil)}/`;

  return {
    params: {
      dil,
      rehberler: rehberlerSlugu(dil),
      yol: konum.tür === "liste" ? undefined : tamYol.slice(önek.length),
    },
    props: { dil, konum },
  };
}

/**
 * Tek yakalayıcı rota dosyasının ürettiği adreslerin tamamı (karar 21).
 * Liste sayfası yakalayıcının boş değerine karşılık gelir.
 *
 * İçerik kayıtlarının adres parçaları burada okunup konuma gömülür; sayfa
 * bileşenleri ve dil değiştirme bağlantısı bir daha koleksiyona bakmaz.
 */
export async function rehberYolları(): Promise<RehberYolu[]> {
  const sınıfKayıtları = await getCollection("sınıflar");
  const altSınıfKayıtları = await getCollection("altSınıflar");

  const sınıfAdresleri = new Map<string, KayıtAdresi>(
    sınıfKayıtları.map((kayıt) => [
      kayıt.id,
      { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    ]),
  );

  const konumlar: RehberKonumu[] = [{ tür: "liste" }];

  for (const kayıt of rehberler) {
    konumlar.push({ tür: "rehberAna", kimlik: kayıt.kimlik });
    konumlar.push({ tür: "rehberLisansı", kimlik: kayıt.kimlik });
  }

  konumlar.push({ tür: "sınıfListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });

  for (const sınıf of sınıfAdresleri.values()) {
    konumlar.push({ tür: "sınıf", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ, sınıf });
  }

  for (const kayıt of altSınıfKayıtları) {
    const sınıf = sınıfAdresleri.get(kayıt.data.sınıf.id);
    if (!sınıf) throw new Error(`Alt sınıfın sınıfı bulunamadı: ${kayıt.id}`);
    konumlar.push({
      tür: "altSınıf",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      sınıf,
      altSınıf: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  // --- Irklar: zincir kökten yaprağa kurulur, derinlik sınırı yoktur.
  const ırkKayıtları = await getCollection("ırklar");
  const ırkAdresleri = new Map<string, KayıtAdresi>(
    ırkKayıtları.map((kayıt) => [
      kayıt.id,
      { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    ]),
  );
  const üstIrklar = new Map<string, string | null>(
    ırkKayıtları.map((kayıt) => [kayıt.id, kayıt.data.üstIrk?.id ?? null]),
  );

  function ırkZinciri(kimlik: string): KayıtAdresi[] {
    const zincir: KayıtAdresi[] = [];
    let aday: string | null = kimlik;
    while (aday) {
      const adres = ırkAdresleri.get(aday);
      if (!adres) throw new Error(`Irk zincirinde eksik halka: ${aday}`);
      zincir.unshift(adres);
      const üst: string | null = üstIrklar.get(aday) ?? null;
      aday = üst === aday ? null : üst;
    }
    return zincir;
  }

  konumlar.push({ tür: "ırkListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of ırkKayıtları) {
    konumlar.push({
      tür: "ırk",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      zincir: ırkZinciri(kayıt.id),
    });
  }

  // --- Geçmişler ve marifetler: tek seviyeli.
  konumlar.push({ tür: "geçmişListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of await getCollection("geçmişler")) {
    konumlar.push({
      tür: "geçmiş",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      geçmiş: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  konumlar.push({ tür: "marifetListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of await getCollection("marifetler")) {
    konumlar.push({
      tür: "marifet",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      marifet: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  konumlar.push({ tür: "ırkHareketiListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of await getCollection("ırkHareketleri")) {
    konumlar.push({
      tür: "ırkHareketi",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      hareket: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  konumlar.push({ tür: "yetenekListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of await getCollection("yetenekler")) {
    konumlar.push({
      tür: "yetenek",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      yetenek: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  konumlar.push({ tür: "büyüListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  for (const kayıt of await getCollection("büyüler")) {
    konumlar.push({
      tür: "büyü",
      kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ,
      büyü: { kimlik: kayıt.id, adresParçası: kayıt.data.adresParçası },
    });
  }

  konumlar.push({ tür: "sınıfHareketleri", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });

  // Tanrılar ve kabiliyetler yalnızca liste sayfasıdır; kayıt yolu üretilmez.
  konumlar.push({ tür: "tanrıListesi", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });
  konumlar.push({ tür: "kabiliyetler", kimlik: SINIF_BÖLÜMÜNÜN_REHBERİ });

  return diller.flatMap((dil) => konumlar.map((konum) => yolKaydı(dil, konum)));
}
