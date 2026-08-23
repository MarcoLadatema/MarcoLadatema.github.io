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

const rehberler: RehberKaydı[] = [
  { kimlik: "bg3", altYol: { tr: "bg3", en: "bg3" } },
];

/** Rehberin ana sayfasının altındaki sabit sayfalar. */
const lisansSlugu: Record<Dil, string> = { tr: "lisans", en: "license" };

/** İçerik bölümlerinin üst segmentleri; dile göre ayrışır (karar 7). */
const sınıflarSlugu: Record<Dil, string> = { tr: "sınıflar", en: "classes" };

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
    };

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

  return diller.flatMap((dil) => konumlar.map((konum) => yolKaydı(dil, konum)));
}
