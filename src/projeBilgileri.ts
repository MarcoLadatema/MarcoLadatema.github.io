import { getCollection, type CollectionEntry } from "astro:content";
import { çeviriAl, type Dil } from "./i18n/çeviriAraçları";
import { projeYolu } from "./i18n/adresHaritası";
import { tarihYaz } from "./i18n/tarihBiçimi";

type Proje = CollectionEntry<"projeler">;
type Bölme = Proje["data"]["çantaBölmeleri"][number];
type Eylem = NonNullable<Proje["data"]["eylemler"]>[number];

export interface BilgiSatırı {
  etiket: string;
  değer: string;
}

/** Çantanın gözündeki bilgiyi yazıya çevirir. Kayıtta karşılığı olmayan bilgi derlemeyi durdurur. */
export async function bölmeyiYaz(dil: Dil, proje: Proje, bölme: Bölme): Promise<BilgiSatırı> {
  if (!("bilgi" in bölme)) return { etiket: bölme.etiket[dil], değer: bölme.değer[dil] };

  const t = çeviriAl(dil);
  const veri = proje.data;
  const projeler = await getCollection("projeler");
  const değerler: Record<typeof bölme.bilgi, string | undefined> = {
    durum: t.durumlar[veri.durum],
    platformlar: veri.platformlar.map((platform) => t.proje.platformlar[platform]).join(", "),
    teknolojiler: veri.teknolojiler.join(", "),
    başlangıç: veri.başlangıçTarihi && tarihYaz(dil, veri.başlangıçTarihi),
    "son-güncelleme": veri.sonGüncellemeTarihi && tarihYaz(dil, veri.sonGüncellemeTarihi),
    rol: veri.projedekiRol?.[dil],
    "temel-proje": projeler.find((aday) => aday.id === veri.temelProje)?.data.ad[dil],
    "üstüne-kurulanlar": projeler
      .filter((aday) => aday.data.temelProje === proje.id)
      .map((aday) => aday.data.ad[dil])
      .join(", "),
  };

  const değer = değerler[bölme.bilgi];
  if (!değer) throw new Error(`${proje.id}: çantadaki "${bölme.bilgi}" bilgisi kayıtta yok.`);

  return { etiket: t.proje.bilgiler[bölme.bilgi], değer };
}

/** Kartta ve proje sayfasında aynı düğmeler çıkar. Gömülü oyunun "Oyna"sı proje sayfasındaki oyuna gider. */
export function projeEylemleri(dil: Dil, proje: Proje): Eylem[] {
  const oyna: Eylem[] = proje.data.gömülüOyun
    ? [{ tür: "oyna", adres: `${projeYolu(dil, proje)}#oyun` }]
    : [];

  return [...oyna, ...(proje.data.eylemler ?? [])];
}
