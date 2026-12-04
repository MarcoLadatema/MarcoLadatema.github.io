# Proje Kararları

Baldur's Gate 3 Rehberi projesinin kuruluş kararları. Her kayıt kararı, gerekçesini ve reddedilen alternatifleri taşır.

Bu belgenin amacı, ileride "bunu neden böyle seçmiştik" sorusunun cevapsız kalmamasıdır. Bir karar değişirse **yerinde** güncellenir: başlık ve gövde yeni kararı anlatır, altına **Geçersiz kılan karar** başlığıyla eski kararın ne olduğu ve neden çöktüğü yazılır. Numaralar kaymaz, gerekçe geçmişi silinmez.

**Kayıt tarihi:** 17 Ağustos 2026

---

## Özet

| #   | Konu                       | Karar                                                                                |
| --- | -------------------------- | ------------------------------------------------------------------------------------ |
| 1   | Çıktı formatı              | Astro (statik site üreteci)                                                          |
| 2   | Yerleşim                   | Website projesine entegre, tek yönlü ayrılabilir                                     |
| 3   | Adres                      | `/tr/oyun-rehberleri/bg3` ve `/en/game-guides/bg3`                                   |
| 4   | Depo                       | Ayrı depo açılmaz — Website deposu kullanılır                                        |
| 5   | Diller                     | Türkçe + İngilizce, varsayılan Türkçe                                                |
| 6   | Terminoloji                | Oyunun resmî Türkçe yerelleştirmesi                                                  |
| 7   | Adres kimliği              | Her dil kendi dilinde slug                                                           |
| 8   | Adres karakterleri         | Türkçe karakterler korunur                                                           |
| 9   | Veri kaynağı               | Oyun dosyaları + bg3.wiki Cargo API                                                  |
| 10  | Eşya kapsamı               | Build'e etki eden her eşya                                                           |
| 11  | Büyü kapsamı               | Tam veritabanı                                                                       |
| 12  | Ek bölümler                | Irklar, Geçmişler, Multiclass, Build önerileri                                       |
| 13  | Görseller                  | İkonlar oyun dosyalarından çıkarılır                                                 |
| 14  | Lisans                     | Üç katmanlı fan içerik politikası, ücretsiz                                          |
| 15  | Baz sürüm                  | Patch 8 içeriği / Hotfix #36                                                         |
| 16  | Standart                   | Mevcut standarda web bölümleri eklendi                                               |
| 17  | TypeScript fonksiyon       | `camelCase`                                                                          |
| 18  | Parantez stili             | Web tarafında K&R                                                                    |
| 19  | Klasör adlandırma          | `PascalCase` + framework istisnası                                                   |
| 20  | Rehber adresleri           | Kendi haritasında; düzen dışarıdan karşılık bilgisi kabul eder                       |
| 21  | Rehber yönlendirmesi       | Tek yakalayıcı rota dosyası                                                          |
| 22  | Rehber üst adresi          | `/tr/oyun-rehberleri` liste sayfası gösterir                                         |
| 23  | Rehber yerleşimi           | Kendi kök klasörü `src/BG3/`                                                         |
| 24  | Ana siteden bağlantı       | Gezinti menüsünde, tek kapı dosyası üzerinden                                        |
| 25  | Lisans bildirimi           | Alt bilgide sayfanın dilinde özet, tam metin ayrı lisans sayfasında                  |
| 26  | Çok dilli alan biçimi      | Alan-öncelikli (`ad: { tr, en }`); ana site bu biçime taşınır                        |
| 27  | Başarım bölümü             | 12. içerik türü olarak eklenir, platformdan bağımsız adlandırılır                    |
| 28  | Çıkarma hattı              | Alan sahipliğiyle birleştiren Node betiği                                            |
| 29  | Alt sınıf kimlikleri       | Üst sınıfla öneklenir                                                                |
| 30  | Çeviri çakışması           | Kimliğe büyü okulu eklenir                                                           |
| 31  | Alt sınıf adresleri        | Sınıfın altına yuvalanır, ilerleme tablosu orada birleşir                            |
| 32  | Mod katmanları             | `Gustav` ve `GustavDev` de okunur; `Honour` bilerek dışarıda                         |
| 33  | Seçilemeyen kayıtlar       | Silinmez, listede ayrı bölümde gösterilir (`hikâyeyeÖzgü`)                           |
| 34  | Irk adresleri              | Kökten yaprağa zincir taşır; ikiden derin yuvalanabilir                              |
| 35  | ~~Marifet gereklilikleri~~ | ~~Makineyle çevrilmez, insana bırakılır~~ — **karar 54 ile geçersiz**                |
| 36  | Terim denetimi             | Arayüz etiketleri betikle oyunun sözlüğüne karşı sınanır                             |
| 37  | Marifet aileleri           | Mekanik bağ `aile` alanında, editoryal bağ `ilişkiler`de                             |
| 38  | Ana sayfa bölümleri        | Karakter Yaratımı / Seviye İlerlemesi diye gruplanır                                 |
| 39  | `gereklilikler`            | `koşullar` alan adı altı koleksiyonda da oyunun terimine geçer                       |
| 40  | Irk boyutu                 | Soy zincirinden miras alınır; etiket yalnızca kök ırkta durur                        |
| 41  | Irk seçimleri              | `SelectSpells` atlanmaz, "1 bazbüyü seç" özelliği olarak yazılır                     |
| 42  | Gizlenme kaydı             | Astarion'un `UndeadHighElfHidden` kaydı üretimden çıkarılır                          |
| 43  | Kesilmiş geçmişler         | İlham hedefi olmayan geçmiş oyuna girmemiştir; üretilmez                             |
| 44  | Cüce boyutu                | `SHORT` etiketi kısalığı işaretler; Cüce soyu belgelenmiş istisnadır                 |
| 45  | Açıklama kapsamları        | Kayıt, tablo ve genel kapsam birlikte okunur — 370 açıklama düşüyordu                |
| 46  | `AddSpells`                | Seçim değil kazanımdır; 177 seviyede 442 kazanım görünmüyordu                        |
| 47  | Seçim listeleri            | "4 yetenek seç" yetmez; hangi dörtten seçildiği `seçenekler` alanında durur          |
| 48  | Kaynak ilerlemesi          | Ki, Hiddet, İlham gibi kaynaklar seviye tablosunda birikerek gösterilir              |
| 49  | Kalan yönergeler           | `ReplacePassives` ve `SelectEquipment` işlenir; `ekipman` kazanım türü eklendi       |
| 50  | Tooltip ifadeleri          | Seviye, kabiliyet, sınıf seviyesi ve silah bağımlı ifadeler çözülür                  |
| 51  | Kaynak görünürlüğü         | Oyun panelde göstermiyorsa rehber de göstermez — 59 kaynak iç sayaçtır               |
| 52  | Irk özellik seviyesi       | Özellikler kazanıldıkları seviyeyi taşır; Drow'un Karanlık'ı 5. seviyededir          |
| 53  | İlham hedefleri            | `RewardLevel` seviye değil XP satırıdır; Act hikâye betiğindeki kayıt adından okunur |
| 54  | Marifet verisi             | Gereklilikler ve seçimler veriden çözülür; hep boş kalan `nasılAlınır` kaldırıldı    |
| 55  | Yaratımın iki adımı        | Kabiliyet puanları ve tanrılar rehbere girer; ikisi de liste sayfası, detay yok      |

---

## 1. Çıktı formatı: Astro

**Karar:** Rehber, Astro ile üretilen statik bir site olacak.

**Gerekçe:** Proje yaklaşık 2000 yapılandırılmış kayıt üzerine kurulu ve her kayıt aynı alan setini taşıyor. Astro'nun Content Collections + Zod şema doğrulaması, veri tutarsızlığını **derleme zamanında** yakalar — yüzlerce kayıtta elle denetimin yerini alan tek mekanizma budur. Ayrıca i18n yönlendirmesi ve island mimarisi kutudan gelir.

**Reddedilenler:**

- _Bağımlılıksız vanilla site:_ En dayanıklı seçenek, ama arama, filtre, sayfalama ve i18n altyapısının tamamı elle yazılırdı.
- _MkDocs Material / Docusaurus:_ En hızlı başlangıç, ama görünüm dokümantasyon sitesine sabitlenir; kart tabanlı filtrelenebilir wiki hissi elde edilemez.
- _Saf Markdown deposu:_ "Görsel Wiki" hedefini karşılamıyor.

---

## 2. Yerleşim: Website projesine entegre, tek yönlü ayrılabilir

**Karar:** Rehber, mevcut biyografi sitesinin deposuna entegre edilecek. Ayrı bir depo ve ayrı bir Astro projesi kurulmayacak.

**Gerekçe:** Karar 3'teki adres yapısı bunu zorunlu kılıyor. GitHub Pages, proje sitelerini **zorunlu olarak** depo adının altına yerleştirir — ayrı bir depo `marcoladatema.com/BaldursGate3Guide/...` üretir. İstenen `/tr/oyun-rehberleri/bg3` yolu, ancak rehber ana sitenin deposunda yaşarsa mümkündür.

**Ayrılabilirlik kuralı:** Bağımlılık tek yönlüdür — **rehber ana siteye bağımlı olabilir, ana site rehbere ASLA bağımlı olmaz.** Bu kural, ileride ayrılma ihtiyacı doğarsa taşımayı mekanik bir işe indirger:

- Rehberin kendi kök klasörü vardır ve kod dosyalarının tamamı orada toplanır (karar 23)
- Ortak klasörlerde yalnızca kaçınılmaz iki iz bulunur: içerik klasörü ve tek rota dosyası
- `content.config.ts` rehber şemalarını **içine yazmaz**, ayrı bir dosyadan `import` eder — ayırma anında silinecek şey tek bir satır olmalıdır
- Rehber çevirileri ve adres haritası ana dosyalara karışmaz (karar 20)

Klasör yerleşiminin ayrıntısı ve gerekçesi karar 23'tedir; bu maddeler yalnızca ilkeyi belirtir.

**Bedeli:** İki projenin yaşam döngüsü ortaklaşır. Rehberdeki bir şema hatası derlemeyi kırarsa biyografi sitesinin yayını da durur. Bu bilinçli olarak kabul edildi; karşılığı, push öncesi `npm run build` çalıştırma zorunluluğudur. Ayrıca ~2600 ikon ve 2000+ sayfa deponun boyutunu ve geliştirme sunucusunun hızını etkileyecek.

**Geçersiz kılan karar:** Başlangıçta "ayrı depo, ayrı proje" seçilmişti; gerekçesi tam da yukarıda bedel olarak yazılan şeydi — yaşam döngülerinin ayrılması ve depo boyutunun izole edilmesi. Bu gerekçe geçerliliğini korumaktadır, ama GitHub Pages'in yol kısıtı karşısında uygulanabilir değildir: adres yapısından vazgeçmeden ayrı depoda kalmanın yolu yok. Ayrılabilirlik kuralı, kaybedilen izolasyonun yerine geçen telafidir.

---

## 3. Adres: `/tr/oyun-rehberleri/bg3` ve `/en/game-guides/bg3`

**Karar:** Rehber, ana sitenin alan adı altında dil önekli yolla yayınlanacak ve ana siteden bağlantı verilecek. Her dil kendi dilinde yol kullanır:

- Türkçe: `marcoladatema.com/tr/oyun-rehberleri/bg3`
- İngilizce: `marcoladatema.com/en/game-guides/bg3`

**Gerekçe:** Kimlik bütünlüğü korunur — rehber ana markanın parçası olarak görünür, ayrı bir siteye çıkmaz. Dile göre yol seçimi karar 7'nin ("her dil kendi dilinde slug") rehbere uygulanmasıdır; ana sitenin geri kalanı da aynı desene çekilecektir.

**Gerekenler:** Ana sitenin mevcut alan adı ve GitHub Pages ayarı yeterli — ek DNS kaydı, ek `CNAME` dosyası ve ek Pages yapılandırması gerekmez. Dil başına yol farkı, ana siteyle ortak bir **slug haritası** üzerinden çözülür; yönlendirme (redirect) eklenmez.

**Geçersiz kılan karar:** Başlangıçta adres `bg3.marcoladatema.com` alt alan adıydı ve DNS'te `bg3` için `marcoladatema.github.io` hedefli bir CNAME kaydı gerektiriyordu. Alt alan adı, rehberi teknik olarak bağımsız tutmak için seçilmişti (o zamanki karar 2). Yol tabanlı adres tercih edilince alt alan adı ve DNS işinin tamamı gereksizleşti.

---

## 4. Depo: Ayrı depo açılmaz — Website deposu kullanılır

**Karar:** Rehber için ayrı bir GitHub deposu açılmayacak; mevcut `Website` deposunda yaşayacak.

**Gerekçe:** Karar 2'nin doğrudan sonucu. Ayrı depo yoksa depo adı sorusu da yoktur.

**Geçersiz kılan karar:** Depoya `BaldursGate3Guide` adı verilmesi kararlaştırılmıştı; gerekçesi Standart §12'deki İngilizce `PascalCase` bitişik yazım kuralıydı. Ad seçimi doğruydu, ama depo hiç açılmayacağı için konusuz kaldı. Adlandırma kuralının kendisi geçerliliğini korur ve rehberin klasörlerine uygulanır (`src/content/BG3/`).

---

## 5. Diller: Türkçe + İngilizce

**Karar:** Site iki dilli olacak. Varsayılan dil Türkçe, her iki dil de adres öneki alacak (`/tr/`, `/en/`).

**Gerekçe:** Rehber hem kişisel kullanım hem topluluk paylaşımı için üretiliyor. Varsayılan dilin de önek alması (`prefixDefaultLocale: true`), aynı sayfanın iki farklı adresten erişilebilir olmasını engeller.

---

## 6. Terminoloji: Oyunun resmî Türkçe yerelleştirmesi

**Karar:** Türkçe terimler üretilmeyecek; oyunun kendi resmî Türkçe karşılıkları kullanılacak.

**Gerekçe:** Baldur's Gate 3, Patch 6 ile resmî Türkçe arayüz ve altyazı desteği aldı. Çeviriyi AiBell Game Localization yaptı; süreç 2,5 yıl sürdü ve ayrı bir terminoloji sorumlusu çevirmen barındırdı. Yani tutarlı ve oturmuş bir terminoloji zaten mevcut.

**Sonucu:** Terminoloji sözlüğü yazma ihtiyacı tamamen ortadan kalktı. Ayrıca Türkçe oynayan bir oyuncu, rehberde gördüğü adı oyunda birebir bulur — bu, "tam Türkçe çeviri" kararını (karar 8) yalnızca mümkün değil, doğru kılar.

---

## 7. Adres kimliği: Her dil kendi dilinde

**Karar:** Bir kayıt tek dosyada tutulur ama her dil için ayrı slug taşır.

```
/eşyalar/gecikmiş-sezgi
/items/belated-notion
```

**Gerekçe:** Türkçe sayfada İngilizce adres ne kadar yabancı duruyorsa, İngilizce sayfada Türkçe adres de o kadar yabancı durur. Her dil kendi içinde tutarlı olmalı.

**Bedeli:** Şemada dil başına slug alanı tutulur ve yönlendirme üretimi iki slug'ı da bilmek zorundadır.

---

## 8. Adres karakterleri: Türkçe karakterler korunur

**Karar:** Adreslerde Türkçe karakterler sadeleştirilmeyecek (`gecikmiş-sezgi`, `gecikmis-sezgi` değil).

**Gerekçe:** Türkçe sayfanın tam Türkçe olması tercih edildi.

**Bilinen bedeli:** Paylaşılan bağlantılar bazı platformlarda yüzde kodlamasıyla görünür (`gecikmi%C5%9F-sezgi`). Arama motorları bunu sorunsuz işler; SEO kaybı yoktur. Bu bedel bilinerek kabul edildi.

---

## 9. Veri kaynağı: Oyun dosyaları + wiki API

**Karar:** Veri elle araştırılıp yazılmayacak; iki yapılandırılmış kaynaktan toplanacak.

| Kaynak                        | Ne sağlar                                                         |
| ----------------------------- | ----------------------------------------------------------------- |
| Oyun `.pak` dosyaları (LSLib) | Mekanik veri: hasar, bonus, gereksinim, seviye tabloları, ikonlar |
| `.loca` dosyaları             | Türkçe ve İngilizce metinler, aynı tanıtıcıyla eşleşmiş           |
| bg3.wiki Cargo API            | İnsan bilgisi: konum, nasıl alınır, koşullar                      |
| Kişisel değerlendirme         | Yorum katmanı: avantaj, dezavantaj, build önerileri               |

**Gerekçe:** Yaklaşık 2000 kaydı elle araştırmak aylar sürer ve hata payı yüksektir. Oyun dosyaları en yüksek doğruluğu sağlar. `.loca` dosyaları iki dili aynı tanıtıcıdan verdiği için Türkçe ve İngilizce sürümler otomatik olarak tutarlı üretilir.

**Sonucu:** Elle yazılacak tek şey yorum katmanı kalır — rehberi bir wiki kopyasından ayıran kısım da zaten budur.

---

## 10. Eşya kapsamı: Build'e etki eden her şey

**Karar:** Eşya seçimi nadirlik eşiğine göre değil, oynanışa etkisine göre yapılacak. Erken oyunda güçlü olan Common eşyalar da dahildir.

**Gerekçe:** Nadirlik, gerçek gücün güvenilir bir göstergesi değil. Act 1'de bulunan bazı sıradan eşyalar, o aşamada Rare bir eşyadan daha belirleyici olabiliyor.

**Açık nokta kapandı (21 Ağustos 2026):** Ölçüt dört maddelik bir sınamaya bağlandı ve iki sınır noktası karara geçti — jenerik silah/zırh girmez, tüketilebilirlerden yalnızca build'i şekillendirenler girer. Tam metin: `VeriŞeması.md`.

---

## 11. Büyü kapsamı: Tam veritabanı

**Karar:** 600+ büyü ve cantrip için ayrı kayıt ve sayfa açılacak.

**Gerekçe:** Sınıf ilerleme tablosu "bu seviyede şu büyüleri seçebilirsin" dediğinde, oyuncunun o büyülerin ne yaptığını aynı yerde görebilmesi gerekiyor. Ayrı bir kaynağa yönlendirmek rehberin bütünlüğünü bozar.

**Bedeli:** Proje kapsamı kabaca ikiye katlandı. Karar 9 sayesinde bu artışın büyük kısmı otomatik veri toplamayla karşılanıyor.

---

## 12. Ek bölümler

**Karar:** Şu bölümler de kapsama dahil: Irklar ve alt ırklar, Geçmişler, Multiclass rehberi, hazır build önerileri.

**Gerekçe:** İlk üçü sınıf bölümünün doğal tamamlayıcısı ve büyük kısmı otomatik veriyle geliyor. Multiclass ve build önerileri tamamen elle yazılacak, ama toplulukta en çok aranan içerik bunlar.

**Sonradan eklenen:** Başarım bölümü — karar 27.

---

## 13. Görseller: İkonlar oyun dosyalarından

**Karar:** Eşya, büyü ve yetenek ikonları oyunun `.pak` arşivlerinden çıkarılacak.

**Gerekçe:** En tutarlı görsel dili sağlar ve wiki ikonlarını kopyalamaktan kaynaklanan atıf sorununu ortadan kaldırır. Zaten `.pak` çıkarma altyapısı karar 9 gereği kurulacak.

**Açık nokta:** Larian'ın telif durumu karar 14 kapsamında değerlendirilecek. Ekran görüntüleri ve harita görselleri ayrıca ele alınacak.

---

## 14. Lisans ve atıf

**Karar:** Rehber, üç katmanlı bir fan içerik çerçevesi altında ve tamamen ücretsiz olarak yayınlanacak. Ayrıntılar `LisansPolitikası.md` belgesindedir.

**Bulunanlar:**

- **Wizards of the Coast Fan Content Policy** D&D içeriğini (sınıflar, büyüler, ırklar) kapsıyor: yalnızca ticari olmayan kullanım, zorunlu bildirim metni, logo/marka yasağı.
- **Larian BG3 Fan Content Terms** oyun içeriğini kapsıyor ve WotC politikasını bütünüyle içine alıyor. Beş kural: ücretsiz tut, fan içeriği olduğunu belirt, dürüst ol, temiz tut, yasal ol. Fan içeriği için bedel alınamaz.
- **bg3.wiki** çift lisanslı: 20 Temmuz 2024 sonrası yazılan sayfalar CC BY-SA 4.0 veya CC BY-NC-SA 4.0 (seçim bizde), öncesi yalnızca CC BY-NC-SA 4.0.

**Alt kararlar:**

1. _Rehber ücretsizdir._ Reklam, ödeme duvarı veya ücretli katman olmaz.
2. _Rehber sitesinde bağış veya Patreon bağlantısı bulunmaz._ Larian tazminat konusunu WotC politikasına havale ettiği ve bağış durumunu açıkça düzenlemediği için bu gri alan tamamen kapatıldı.
3. _bg3.wiki metni kopyalanmaz._ Wiki yalnızca keşif ve doğrulama kaynağıdır; bilgiler kendi cümlelerimizle yazılır.

**Üçüncü kararın gerekçesi:** Telif olguları değil ifadeyi korur. "Bu eşya şu bölgede bulunur" bir olgudur ve kimsenin mülkiyetinde değildir; wiki'nin o cümlesi ise ifadedir ve lisansa tabidir. Metin kopyalanırsa ShareAlike şartı devreye girer ve rehberin tamamı aynı lisans altına girmek zorunda kalır. Metni kendimiz yazarak bu yükümlülük hiç doğmaz — ve bu zaten planlanan veri mimarisiyle uyumlu, çünkü wiki'den beklenen şey konum bilgisiydi, edebi metin değil.

**Zorunlu bildirim:** Her sayfanın alt bilgisinde WotC'nin istediği İngilizce kalıp ve Türkçe açıklaması yer alacak — metin `LisansPolitikası.md` içindedir.

---

## 15. Baz sürüm: Patch 8 / Hotfix #36

**Karar:** İçerik, Patch 8 (Nisan 2025) sürümü esas alınarak yazılacak. En son teknik güncelleme Hotfix #36'dır (26 Mart 2026).

**Gerekçe:** Patch 8 son büyük içerik güncellemesiydi ve her sınıfa birer tane olmak üzere 12 yeni alt sınıf ekledi (toplam **58** alt sınıf; bu belge önce 46 diyordu, o sayı Patch 8 öncesine aitti). Sonrasında gelenler içerik değil, save ve ilerleme hatalarını gideren teknik düzeltmelerdir. Yani içerik durağan — bir wiki projesinin en büyük riski olan "oyun dengesi sürekli değişiyor" sorunu burada yok.

**Sonucu:** Veri şemasına bir `patchSürümü` alanı konulacak; ileride bir güncelleme gelirse hangi kayıtların yeniden doğrulanması gerektiği belli olur.

---

## 16. Standart: Mevcut belgeye web bölümleri eklendi

**Karar:** Ayrı bir web standardı belgesi yazılmadı; `GeliştiriciStandardı.md` genişletildi.

**Gerekçe:** Tek standart belgesi tüm projelerde geçerli kalır. İki belge iki ayrı bakım yükü demektir ve zamanla birbirinden ayrışır.

**Yapılanlar:** §9 TypeScript ve Astro, §10 İçerik Verisi, §11 CSS ve Stil, §12 URL ve Yönlendirme bölümleri eklendi; eski §9–15 → §13–19 kaydırıldı; §13'e framework klasör istisnası, §14'e web dosya türleri, §15'e TypeScript `const`/`let` kuralı eklendi. Ayrıca §4 başlığındaki `FIX:` / `FIXME:` tutarsızlığı düzeltildi.

---

## 17. TypeScript fonksiyonları: `camelCase`

**Karar:** TypeScript fonksiyonları `camelCase` yazılır (`çeviriAl()`), C#'ın `PascalCase` metot kuralından bilinçli olarak sapılır.

**Gerekçe:** `camelCase`, TypeScript ekosisteminin evrensel konvansiyonu. Tip adlarının `PascalCase`, değer adlarının `camelCase` olması dilin okunma biçiminin parçası. Adın kendisi Türkçe kalır — yalnızca büyük/küçük harf düzeni dile uyar. Aynı mantık standartta `Async` sonekinde de uygulanmıştı.

---

## 18. Parantez stili: Web tarafında K&R

**Karar:** TypeScript, `.astro` ve CSS dosyalarında K&R stili kullanılır; açılış `{` bildirimle aynı satırda kalır. C# tarafında Allman kuralı değişmez.

**Gerekçe:** Araçsal zorunluluk. Bu ekosistemin standart biçimlendiricisi Prettier'ın parantez stili seçeneği yok — K&R'ı zorla uygular. Allman'da ısrar etmek Prettier'ı devre dışı bırakıp biçimlendirmeyi elle yönetmek demek; bu, 2000+ dosyalık bir projede tutarlılığı korumak yerine tehdit eder.

---

## 19. Klasör adlandırma: `PascalCase` + framework istisnası

**Karar:** Bizim açtığımız tüm klasörler İngilizce `PascalCase` olur. Framework'ün adını dayattığı klasörler (`src/pages`, `src/content`, `src/layouts`, `src/components`, `public`, `node_modules`) olduğu gibi bırakılır.

**Gerekçe:** Astro bu klasör adlarını sözleşme olarak bekler; `src/Pages/` yazılırsa sayfalar bulunamaz. Bu klasörler bizim adlandırmamız değildir. Kural yalnızca bize ait klasörlere uygulanır: `src/content/Items/` `PascalCase` olur, onu içeren `src/content` dokunulmaz.

---

## 20. Rehber adresleri: kendi haritasında, düzen dışarıdan bilgi kabul eder

**Karar:** Rehberin adres segmentleri ana `src/i18n/adresHaritası.ts` dosyasına **girmez**; rehber kendi harita dosyasını taşır. `TemelDüzen` ve `Gezinti`, "bu sayfanın diğer dildeki karşılığı" bilgisini isteğe bağlı bir prop olarak kabul eder; prop verilmezse bugünkü gibi ana haritadan hesaplar.

**Gerekçe:** Ana site rehberin varlığını hiç bilmemelidir (karar 2, ayrılabilirlik kuralı). Rehber ana haritaya girerse ayırma anında silinecek şey "tek bir `import` satırı" olmaktan çıkar ve ana harita rehbere özgü bir bölüm türü taşımaya başlar.

Eklenen prop rehbere özgü değildir ve bu yüzden ana siteyi kirletmez: düzenin bugünkü gizli varsayımı olan _"her sayfa bir ana site bölümüdür"_ zaten yanlıştı. Prop, o varsayımı kaldırır.

**Bedeli:** İki adres haritası bir arada yaşar; `TemelDüzen` ve `Gezinti` birer isteğe bağlı prop kazanır.

**Reddedilen:** _Ana haritaya `oyunRehberleri` anahtarı eklemek._ Dil değiştirme ve `hreflang` hiçbir değişiklik olmadan çalışırdı, ama haritada olup dağıtıcıda karşılığı olmayan bir bölüm türü doğardı — bu da haritaya "bu bölümü kim karşılıyor" ayrımı eklemeyi gerektirirdi.

---

## 21. Rehber yönlendirmesi: tek yakalayıcı rota dosyası

**Karar:** Rehberin tüm adresleri `src/pages/[dil]/[rehberler]/[...yol].astro` dosyasından üretilir. Sayfa gövdeleri rehberin kendi bileşen klasöründe yaşar; rota dosyası yalnızca yolu bileşene bağlar.

**Gerekçe:** Rehberin adresleri 2 ile 6 parça arasında değişiyor (`/tr/oyun-rehberleri` ile `/tr/oyun-rehberleri/bg3/sınıflar/paladin/...` arası). Astro'da dosya yolu adres parça sayısını sabitler; bunun tek istisnası yakalayıcı parametredir. Yakalayıcı, boş değerle üst adresi de ürettiği için liste sayfasından en derin kayda kadar her şey tek dosyadan çıkar.

`src/pages` ortak bir klasördür ve rehber dosyaları oraya girmek zorundadır — ayrılabilirlik kuralının "tek ad altında toplanma" şartı orada uygulanamaz. Tek yakalayıcı, ortak klasöre bırakılan izi **bir dosyaya** indirir. Ayrıca ana sitenin `[sayfa].astro` dağıtıcısıyla aynı desendir; iki taraf tutarlı kalır.

**Bedeli:** Adres yapısı dosya ağacından okunmaz, rota dosyasındaki eşlemeden anlaşılır.

**Doğrulandı:** Yakalayıcı rotanın ana sitenin `[sayfa].astro` ve `[sayfa]/[kimlik].astro` dosyalarıyla çakışmadığı, istenen derinliğe indiği ve boş değerle üst adresi ürettiği derleme testiyle sınandı.

**Reddedilen:** _Seviye seviye ayrı rota dosyaları._ Adres yapısı dosya ağacından okunurdu, ama ortak klasöre 4–5 dosya bırakırdı ve alt sınıflar için altıncı seviye gerektiğinde yeni dosya açılması gerekirdi.

---

## 22. Rehber üst adresi: liste sayfası

**Karar:** `/tr/oyun-rehberleri` ve `/en/game-guides` adresleri bir rehber listesi sayfası gösterir. Şimdilik tek kart (BG3) taşır.

**Gerekçe:** Adres yapısı bu üst seviyeyi zaten doğuruyor. Boş bırakılırsa adresi kırpıp yukarı çıkan ziyaretçi 404 görür, üstelik "yönlendirme eklenmez" kararı gereği onu rehbere yönlendirmek de seçenek değil. İkinci bir oyun rehberi eklenirse doğal yeri hazır olur.

**Bedeli:** Tek öğeli bir liste sayfası şimdilik fazladan bir tıklama.

---

## 23. Rehber yerleşimi: kendi kök klasörü `src/BG3/`

**Karar:** Rehberin şeması, adres haritası, çevirileri, bileşenleri ve stilleri `src/BG3/` altında toplanır. Ortak klasörlerde yalnızca **kaçınılmaz iki iz** kalır:

- `src/content/BG3/` — içerik koleksiyonları `src/content/` altında olmak zorundadır
- `src/pages/[dil]/[rehberler]/[...yol].astro` — tek rota dosyası (karar 21)

**Gerekçe:** Ayrılabilirlik kuralı (karar 2) "hiçbir rehber dosyası ortak klasörlere dağılmaz" diyor. `src/components/`, `src/styles/` ve `src/i18n/` ekosistem konvansiyonudur ama **framework şartı değildir** — Astro yalnızca `src/pages` ve `src/content` adlarını dayatır, diğerlerini biz seçtik. Konvansiyon ile bağlayıcı bir proje kuralı çakıştığında kural kazanır.

Sonuç ölçülebilir: ayırma işlemi iki klasör ve bir dosya silmeye iner, başka hiçbir yere bakılmaz.

**Bedeli:** Rehber bileşenleri `src/components/` altında değildir; bu klasörlere alışkın biri için sürprizdir. Bu yüzden `CLAUDE.md`'de açıkça belirtilir.

**Klasör adı:** `BG3` — standart §13'ün İngilizce `PascalCase` kuralına uyar.

---

## 24. Ana siteden bağlantı: gezinti menüsünde, tek kapı dosyası üzerinden

**Karar:** Ana site rehbere gezinti menüsünden bağlanır. Bağlantı `src/BG3/anaSiteBağlantısı.ts` dosyasından geçer; bu dosya rehberin **adını ve adresini birlikte** döndürür ve ana sitede yalnızca `Gezinti.astro` onu tanır. Hedef, BG3 değil liste sayfasıdır (karar 22).

**Gerekçe:** Bağlantı maddesi kaçınılmaz olarak ana sitede rehberin adresini bilen bir nokta yaratır. Kapı dosyası o noktayı tek satıra indirir: menü maddesinin metni de ana `tr.json`/`en.json` dosyalarına girmez, rehberin kendi çevirisinden gelir. Böylece ayırma anında ana sitede geriye artık çeviri anahtarı kalmaz.

Gezinti seçildi çünkü rehber, ana sayfanın bir alt bölümü değil kendi başına bir bölümdür; alt bilgiye konsaydı ana sitenin HER sayfası rehbere bağımlı hale gelirdi.

**Bedeli — ölçülen ve kapatılan:** Menü yedinci maddeyi kaldıramıyordu. Türkçe menünün gerçek ihtiyacı metin boyutuyla büyüyor (0.85× → 813 px, 1× → 946 px, 1.15× → 1078 px), oysa mobil menüye geçiş tek bir 900 px eşiğine bağlıydı. Rehber maddesi eklendiğinde 1.15× boyutta 900–1078 px arası pencerelerde sayfa 82 px yatay taşıyordu.

Çözüm: eşik metin boyutuna bağlandı. Boyut seçici oranı `<html>` üzerine `data-boyut` olarak yazar, `gezinti.css` her oran için ayrı eşik kullanır (830 / 960 / 1090 px). Medya sorguları kök yazı boyutunu görmediği ve sorgudaki `rem` bile tarayıcı varsayılanına göre çözüldüğü için bu bilginin CSS'e öznitelikle taşınması zorunludur. Oran yazılmadan önce normal boyutun eşiği geçerlidir.

**Reddedilen:** _Eşiği tek seferde 1020 px'e çekmek._ Tek satırlık düzeltme olurdu ama 900–1020 px arasındaki normal boyutlu ziyaretçi, menü rahatça sığarken hamburger görürdü.

**Reddedilen:** _Menü metnini `tr.json`/`en.json` dosyalarına eklemek._ Kapı dosyasına gerek kalmazdı, ama ayırma sonrasında ana sitenin çeviri dosyalarında sahipsiz anahtarlar kalırdı.

---

## 25. Lisans bildirimi: alt bilgide özet, tam metin ayrı sayfada

**Karar:** Rehber sayfalarının alt bilgisinde **sayfanın dilinde** tek cümlelik bir özet ve lisans sayfasına bağlantı bulunur. Kalıbın tam metni `/tr/oyun-rehberleri/bg3/lisans` ve `/en/game-guides/bg3/license` adreslerinde durur; Türkçe sayfada özgün İngilizce kalıp ayrıca açılır bir blokta gösterilir. Rehber liste sayfasında bildirim **yoktur**.

**Gerekçe:** Önceki düzenleme her rehber sayfasının altına iki paragraf koyuyordu ve Türkçe sayfada İngilizce kalıp ile Türkçe cümle yan yana duruyordu. Site tek dilde okunmalı; iki dilin aynı anda görünmesi hem yer kaplıyor hem de sayfanın dil tercihini boşa çıkarıyordu.

Politikanın resmî metni 20 Ağustos 2026'da doğrulandı: kalıbı verirken **dil ve yerleşim konusunda hiçbir şart koymuyor**, yalnızca _"Please include a note with your Fan Content"_ diyor. Çeviri yasak değil, her sayfada tam metin de zorunlu değil. Bu iki boşluk düzenlemeyi mümkün kıldı.

Aynı doğrulamada `LisansPolitikası.md`'ye kayıtlı kalıbın güncel resmî metinle uyuşmadığı görüldü — "under the **Wizards of the Coast** Fan Content Policy" yazıyordu ve `©Wizards of the Coast LLC` kısmı eksikti. Kalıp düzeltildi.

**Liste sayfasında bildirim bulunmaz** çünkü orası hangi rehberlerin bulunduğunu söylemekten başka bir şey yapmaz; WotC veya Larian materyali göstermez.

**Bedeli:** Rehber bir sayfa daha taşır ve tam metin artık bir tık uzakta. Lisans metinleri arayüz çevirilerinden ayrı bir dosyada (`src/BG3/lisans.ts`) tutulur — hukuki metin ile arayüz kopyası aynı yerde durmaz.

**Doğrulanamayan:** Larian'ın fan içerik sayfası otomatik erişime 403 döndürüyor; katman 2 belgedeki kayıtlı özetiyle uygulanıyor.

---

## 26. Çok dilli alan biçimi: alan-öncelikli

**Karar:** Çok dilli metinler `"ad": { "tr": "...", "en": "..." }` biçiminde tutulur. Ana sitenin dil-öncelikli (`"tr": { "ad": ... }`) kayıtları ve onları okuyan bileşenler bu biçime taşınır.

**Gerekçe:** Standart §10 zaten alan-öncelikli biçimi tarif ediyordu ama ana sitenin içerik kayıtları dil-öncelikli yazılmıştı. Çelişki 11 rehber şemasının tamamını etkilediği için burada kapandı.

Belirleyici olan doğrulama işi: yol haritası fazlar 3–7'de ağırlığın veri doğrulama olduğunu söylüyor ve 2000 kayıt elle gözden geçirilecek. Alan-öncelikli biçimde bir alanın iki dili yan yana durur, çeviri tek bakışta karşılaştırılır. Dil-öncelikli biçimde aynı alanın karşılığını görmek için iki blok arasında gezmek gerekir ve kayıt "metin bloğu + veri yığını" diye ikiye bölünür.

**Bedeli:** 7 içerik kaydı ve yaklaşık 5 bileşen taşınır. Bileşenlerde her çevrilmiş alan erişimine `[dil]` eklenir (`kayıt.ad[dil]`); dil-öncelikli biçimde tek erişim yetiyordu.

**Reddedilen:** _Standardı mevcut koda göre düzeltmek._ Göç maliyeti sıfır olurdu ama doğrulama ergonomisi 2000 kayıt boyunca ödenirdi.

**Reddedilen:** _Rehberin standarda, ana sitenin eski biçime uyması._ En az iş bu olurdu ama aynı depoda iki desen bırakırdı; çatı yönergesi bunu açıkça yasaklıyor.

---

## 27. Başarım bölümü: 12. içerik türü

**Karar:** Oyunun başarımları rehbere ayrı bir içerik türü olarak girer (~54 kayıt). Tür adı **platform taşımaz** — küme Steam, GOG ve PS5'te aynıdır, PS5 yalnızca "kupa" der.

**Gerekçe:** Başarımlar karar 12'nin listesinde yoktu ama rehberin doğal bir tamamlayıcısı: "bunu nasıl alırım" sorusu build sorularıyla aynı yerde cevaplanır. Kaçırılabilir başarımlar, kalıcı güçlendirmelerdeki geri dönüşsüz seçim uyarısıyla aynı işlevi görür.

**Adlandırma:** Ana sitedeki `başarılar` koleksiyonuyla karışmaz; Türkçe "başarı" (kişisel ödül) ile "başarım" (oyun içi hedef) ayrımını zaten yapıyor.

**Tasarıma etkisi:** Başarım, `avantaj` ve `dezavantaj` taşımayan **tek** türdür. Bu, desenin zorunlu bir kalıp değil türlerin seçtiği bir menü olduğu tasarımını doğruladı.

**Açık nokta:** Başarım metinlerinin kaynağı belirsiz. `.loca` dosyalarında bulunuyorsa mevcut hattan iki dilli gelir. Bulunmuyorsa tek yol Steam Web API'sidir; o da bir API anahtarı ister ve yalnızca İngilizce döner. Anahtar gerekiyorsa kaynak kararı yeniden açılır — statik derlemeye CI'da saklanan bir gizli değer eklemek karar 9'un öngörmediği bir bağımlılıktır. Faz 2'de çözülecek.

---

## 28. Çıkarma hattı: alan sahipliğiyle birleştiren Node betiği

**Karar:** Faz 2'nin hattı dört kararla tanımlanır.

**a) Üretim biçimi — alan sahipliğiyle birleştirme.** Kayıt başına tek JSON dosyası kalır. Betik dosyayı önce okur, yalnızca **sahibi olduğu** alanları günceller, kalanına dokunmaz. Sahiplik alan bazında sabittir ve betiğin içinde yazılıdır:

| Sahip | Alanlar                                                                                                                                               |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Betik | `ad`, `özet`, `ikon`, `adresParçası`, `patchSürümü` ve türe özgü mekanik alanlar (`hitZarı`, `nadirlik`, `okul`, `seviye`, `eşyaTürü`, `hasarTürü` …) |
| İnsan | `avantaj`, `dezavantaj`, `ilişkiler`, `nerede`, `nasılAlınır`, `koşullar`, `kaçırılabilir`, `bulunduğuAct`                                            |

**Gerekçe:** Şemamızdaki alanların yalnızca bir kısmı oyun dosyalarında var; rehberi veri dökümünden ayıran yorum alanları tamamen elle yazılıyor. Kaydın tek parça kalması Faz 1'in alan-öncelikli biçim gerekçesiyle aynı yere çıkar — 2000 kayıt elle doğrulanacak ve bir kaydı okumak için iki dosya arasında gezmek istemiyoruz.

**Bilinen riski:** Birleştirme mantığındaki bir hata elle yazılmış yorumları sessizce silebilir. Bu risk iki şeyle karşılanır: birleştirme, betik teslim edilmeden **kasten bozularak** sınanır (Faz 1'de `.refine()` ve ilişki denetimi için yapıldığı gibi), ve her çalıştırma sonrası `git diff` denetlenir — betik hiçbir zaman commit atmaz.

**Reddedilen:** _İki katman, iki dosya._ Betiğin yorumları silmesini fiziksel olarak imkânsız kılardı ama ~2000 kaydı 4000 dosyaya çıkarır, şemayı ikiye böler ve Astro tarafında birleştirme kodu gerektirirdi.

**Reddedilen:** _Tek seferlik üretim._ Birleştirme riski sıfır olurdu ama yol haritasının "oyun güncellenirse yeniden çalıştırılabilmeli" koşulunu elle diff işine çevirirdi.

**b) Betik dili — Node.js (`.mjs`).** Projede zaten Node var, `ilişkiDenetimi.mjs` aynı biçimde yazıldı, ek çalışma zamanı gerekmiyor. Betikler `src/BG3/Scripts/` altında yaşar; ayrılabilirlik izi büyümez.

**Reddedilen:** _Python._ Metin ayrıştırmada daha rahat ama projeye ikinci bir çalışma zamanı ve bağımlılık yönetimi sokardı. **Reddedilen:** _C#._ LSLib'e doğrudan erişim verirdi ama Website'e derleme gerektiren bir proje eklerdi.

**c) Ham veri — depo içinde, sürüm kontrolü dışında.** Oyundan çıkarılan dosyalar depo kökünde gitignore'lu bir klasörde durur. Betikler göreli yol kullanır, kurulum tek klasör açmaktan ibarettir.

**Bedeli:** Birkaç GB ham veri depo klasörünün içinde durur ve gitignore satırı unutulursa kazara commit riski doğar. Klasör adı bu yüzden gitignore'a hattın ilk adımında yazılır, veri çıkarılmadan önce.

**d) Kapsam — sınıf ailesi ve büyüler.** Faz 2 hattı 12 türün tamamında değil, sınıf/alt sınıf/seviye kaydı ile büyüler üzerinde kanıtlanır. Sınıf ailesi `.lsx` tarafını, büyüler stats tarafını temsil eder; iki format da sınanmış olur. Çıktı doğrudan Faz 3'ün girdisidir.

**Reddedilen:** _12 türün hepsi._ Sonraki fazları saf veri doğrulamaya indirirdi ama daha tek tür sayfada görünmeden hattı sonuna kadar yazmak, yol haritasının dikey dilim yaklaşımına terstir.

---

## 29. Alt sınıf kayıt kimlikleri üst sınıfla öneklenir

**Karar:** Alt sınıf JSON dosyalarının adı `<üstSınıf>-<altSınıf>` biçimindedir: `barbar-başıbozuk.json`, `dövüşçü-savaş-ustası.json`. Seviye kayıtları da bu öneki taşır: `barbar-başıbozuk-3.json`.

**Gerekçe:** "Wild Magic" iki ayrı alt sınıfın adıdır — barbarın ve sihirbazın — ve resmî Türkçesi ikisinde de "Yabani Büyü"dür. Kimlik yalnızca addan türetildiğinde iki kayıt aynı dosyaya düştü ve üç seviye kaydı sessizce kayboldu; hata ancak dosya sayısı beklenenden az çıktığı için fark edildi.

Koşullu bir çözüm (yalnızca çakışma olunca önek ekle) reddedildi: ileride yeni bir çakışma doğduğunda var olan bir kaydın kimliği sessizce değişir ve ona verilen tüm atıflar kırılır. Önek koşulsuzdur.

**Yan etkisi:** Kimlik, kaydın üst sınıfını okunur kılar. `Levels/dövüşçü-mistik-şövalye-3.json` adı hangi sınıfın hangi alt sınıfının hangi seviyesi olduğunu tek bakışta söyler.

**Kapsamı:** `adresParçası` önek taşımaz. Adres yapısı Faz 3'te kararlaştırılacaktır; alt sınıf adresleri sınıfın altına yuvalanırsa ayrım kendiliğinden doğar.

**Korunma:** Üretici, aynı kimliğe iki kayıt düştüğünde ve aynı dosyaya ikinci kez yazıldığında hata verip durur. Sessiz üstyazma artık mümkün değildir.

**Dosya adlarında Türkçe karakter:** Kayıt kimlikleri standart §10 gereği Türkçe `kebab-case`'dir ve Türkçe karakterleri korur (`dövüşçü.json`, `büyücü.json`). §9 asciileştirmeyi açıkça yasaklar. Faz 1 fixture'ları bu kurala aykırıydı (`buyucu.json`, `savasci.json`) ve üretimle birlikte kaldırıldı.

---

## 30. Çeviri çakışmasında kimliğe okul eklenir

**Karar:** Resmî Türkçe çeviri iki farklı büyüye aynı adı verdiğinde, kimliklerine büyü okulu eklenir: `yıldırım-oku-yıkım` (Lightning Bolt) ve `yıldırım-oku-dönüşüm` (Lightning Arrow).

**Gerekçe:** Kimlik tamamen Türkçe kalır. Ayrım okula dayandığı için kayıt sırasından bağımsızdır — aynı girdi her zaman aynı kimliği üretir.

**Bilinen sınırı — karar 29'dan farkı:** Bu kural **koşulludur**; ek yalnızca çakışma olduğunda konur. Alt sınıflarda koşulsuz önek seçilmişti, çünkü orada koşullu bir kural ileride var olan bir kaydın kimliğini sessizce değiştirebilirdi. Büyülerde aynı risk vardır: yeni bir yama mevcut bir büyüyle aynı Türkçe adı taşıyan bir büyü eklerse, var olan kaydın kimliği okul ekli hâle geçer ve ona verilen atıflar kırılır.

Risk iki şeyle karşılanır: üretici okul eki koyduğu her kimliği raporlar, ve kimlik değişimi `git diff`'te dosya adı değişikliği olarak görünür — sessiz değildir. Ayrıca aynı adı **ve** aynı okulu paylaşan iki büyü çıkarsa üretici hata verip durur.

**Kapsamı:** Kural büyülere özgüdür. Eşya ve feat türlerinde çakışma çıkarsa aynı desen o türün ayırt edici alanıyla tekrarlanır; karar o fazda verilir.

---

## 31. Alt sınıf adresleri sınıfın altına yuvalanır, ilerleme tablosu orada birleşir

**Karar:** Sınıf bölümünün adresleri üç kademelidir:

```
/tr/oyun-rehberleri/bg3/sınıflar
/tr/oyun-rehberleri/bg3/sınıflar/barbar
/tr/oyun-rehberleri/bg3/sınıflar/barbar/başıbozuk
```

**Gerekçe:** Karar 29 kayıt kimliklerini üst sınıfla öneklemişti çünkü "Yabani Büyü" hem barbarın hem sihirbazın alt sınıfının adıdır. Aynı çakışma adreste de vardır ve yuvalama onu **kendiliğinden** çözer — `adresParçası` alanına önek eklemeye gerek kalmaz. Adres ayrıca verinin hiyerarşisini yansıtır; okuyucu hangi sınıfın alt sınıfına baktığını adresten görür.

Doğrulandı: `/sınıflar/barbar/yabani-büyü` ve `/sınıflar/sihirbaz/yabani-büyü` ayrı sayfalar üretiyor, İngilizce karşılıkları da (`/classes/barbarian/wild-magic`, `/classes/sorcerer/wild-magic`) ayrışıyor.

**Reddedilen:** _Düz bölüm_ (`/alt-sınıflar/yabani-büyü`). Adresler kısalırdı ama çakışmayı çözmek için adres parçasına da önek eklemek gerekirdi ve okunaklılık kaybolurdu.

**Reddedilen:** _Alt sınıfın kendi sayfası olmaması._ En az sayfayı verirdi ama Faz 1 şeması alt sınıfı "sayfalı tür" olarak tasarlamıştı ve 58 alt sınıf tek sayfaya yığılırdı.

### İlerleme tablosu alt sınıf sayfasında birleşir

Sınıf sayfası 1–12 arası **yalnızca sınıfın** kazanımlarını gösterir. Alt sınıf sayfası ikisini tek tabloda birleştirir; sınıf ve alt sınıf kazanımları ayrı sütunlardadır.

**Gerekçe:** Alt sınıf kayıtları çok seyrektir — Başıbozuk 12 seviyede iki kazanım verir. Yalnız gösterildiğinde alt sınıf sayfası okuyucuya karakterinin tamamını anlatmaz. Birleşik tabloyla Başıbozuk oynayacak biri tek sayfada her şeyi görür.

**Bedeli:** Sınıf satırları 58 alt sınıf sayfasında tekrarlanır. Bu yalnızca üretilen HTML boyutudur; tablo aynı veriden üretildiği için bakım maliyeti yoktur.

**Reddedilen:** _Açılır kutuyla alt sınıf seçici._ Tek ekranda toplardı ama istemci JavaScript'i gerektirirdi — site tamamen statiktir — ve alt sınıfların paylaşılabilir kendi adresi olmazdı.

### Adres parçaları konumun içinde taşınır

`rehberKonumYolu` saf bir fonksiyondur ve içerik koleksiyonuna bakmaz. Kayıtların adres parçaları `getStaticPaths` sırasında okunup konum nesnesine gömülür. Böylece dil değiştirme bağlantısı ve `hreflang` etiketleri içerik erişimi gerektirmeden hesaplanır.

---

## 32. Çıkarma hattı `Gustav` ve `GustavDev` katmanlarını da okur, `Honour`'ı okumaz

Faz 4'te ilham hedefleri aranırken oyunun **iki katman daha** taşıdığı bulundu. `Gustav.pak` (12 GB) içinde `Public/Gustav/` ve `Public/GustavDev/` klasörleri var; ilham hedefleri, Origin karakterlerin geçmişleri ve Origin karakter tanımları yalnızca oradadır.

Faz 3'ün `GustavX` dersinin tekrarı: tek pakete bakmak veriyi sessizce eksiltir. Bu yüzden `KAYNAK_PAKETLER` üçüncü bir girdi aldı ve `MOD_KLASÖRLERİ` beş katmana çıktı. Sıra `Shared → SharedDev → Gustav → GustavDev → GustavX`; Patch 8 içeriği en yeni katmandır ve çakışmada kazanır.

**Etkisi ölçüldü, kapanmış fazlar bozulmadı.** Gustav katmanlarının 91 ilerleme kaydından sıfırı mevcut bir `UUID`'yi üstyazıyor, sıfırı sınıf tablosuna, sıfırı ırk tablosuna dokunuyor. Stats tarafında 6331 yeni kayıt geliyor ve yalnızca 8 ad çakışıyor; **`Spell_*` dosyalarında çakışma sıfır**. Üreticiler yeniden çalıştırıldığında mevcut 859 kaydın hiçbiri değişmedi, tek bir yeni büyü eklendi (Gölge Bıçağı).

**`Honour` katmanı BİLEREK dışarıdadır.** Onur modunun stat üstyazımlarını taşır; temel veriye karışırsa rehber yalnızca o zorluk düzeyinde geçerli değerler gösterir. Desen `(Gustav|GustavDev)` ile sınırlıdır.

---

## 33. Karakter oluşturmada seçilemeyen kayıtlar silinmez, ayrı bölümde gösterilir

Süzgeçten geçen kayıtların bir kısmı oyuncunun seçemeyeceği, hikâye karakterlerine ait kayıtlardır: iki ırk (Astarion'un vampir ırkı) ve onbir geçmiş (Origin karakterlerin geçmişleri).

Üretilirler ama liste sayfasında **ayrı bir başlık altında** dururlar. Gerekçe: Faz 8'in Origin karakter bölümü bu veriye ihtiyaç duyacak; şimdi elemek işi iki kez yaptırır. Okuyucunun yanılmaması için bölüm başlığı seçilemeyeceklerini söyler.

Şemaya `hikâyeyeÖzgü: z.boolean()` alanı eklendi. Ölçüt türe göre değişir ve ikisi de yapısaldır, elle liste tutulmaz:

- **Irk:** alt ırkın alt ırkı olan kayıt (üçüncü seviye) hikâyeye özgüdür
- **Geçmiş:** `Gustav`/`GustavDev` katmanından gelen kayıt hikâyeye özgüdür

**Reddedilen:** _Elemek._ Faz 8'de aynı iş tekrar yapılırdı. _Ayrım yapmadan listeye koymak._ Okuyucu karakter oluşturmada bulamadığı bir ırkı listede görürdü.

---

## 34. Irk adresleri zincir taşır; sınıfların iki seviyeli deseninden ayrılır

Karar 31 alt sınıf adreslerini sınıfın altına yuvalıyordu ve iki seviye yetiyordu. Irklarda yetmez: vampir ırkı Yüce Elf'in çocuğudur, o da Elf'in — **üç seviye**. Üstelik gizli biçiminin görünen adı Yüce Elf'inkiyle birebir aynıdır, yani düz veya iki seviyeli bir yapıda ikisi aynı adrese düşer.

Bu yüzden `ırk` konumu tek bir kayıt değil kökten yaprağa **zincir** taşır ve derinlik sınırı yoktur:

```
/tr/oyun-rehberleri/bg3/ırklar/elf/yüce-elf/
/tr/oyun-rehberleri/bg3/ırklar/elf/yüce-elf/yüce-elf/   ← vampirin gizli biçimi
/tr/oyun-rehberleri/bg3/ırklar/elf/yüce-elf/vampir/
```

Sınıf tarafı iki seviyeli kalır — orada üçüncü seviye yoktur ve genelleştirmek çalışan kodu gereksiz değiştirirdi.

**Reddedilen:** _Kimliğe sonek eklemek._ Karar 30'un büyü okulu soneki gibi olurdu ama adres okunmaz hâle gelirdi. _Vampiri kök ırkın altına düzleştirmek._ Gizli biçim gerçek Yüce Elf ile aynı adrese düşerdi.

---

## 35. ~~Feat koşulları makineyle çevrilmez, insana bırakılır~~ — **karar 54 ile geçersiz**

Beş feat oyunda koşul taşır ve koşullar yapısal biçimdedir: `FeatRequirementAbilityGreaterEqual('Dexterity',13)`, `FeatRequirementProficiency('MediumArmor')`.

Bunları okunur cümleye çevirmek **uydurma metin** gerektirir ve karar 6'ya aykırıdır: gösterim metni oyunun kendi yerelleştirmesinden gelmelidir. Oyun bu koşulların cümle hâlini ayrı bir tanıtıcıda tutmuyor.

Bu yüzden `koşullar` alanı insana aittir. Üretici hangi featlerin koşulu olduğunu ham biçimiyle raporlar; metin elle yazılır. Aynı gerekçe `nasılAlınır` için de geçerlidir.

> **Bu karar geçersizdir (karar 54).** Gerekçesi kendi içinde tutarlıydı ama eksik bir varsayıma dayanıyordu: "cümleye çevirmek uydurma metin gerektirir". Karar 50 aynı sorunu tooltip ifadeleri için çözdü — **terim oyunun sözlüğünden gelir, bağlaç bizden**. `Dexterity` → Çeviklik, `MediumArmor` → Orta Zırhlar; geriye kalan "13 veya üzeri" bağlaçtır ve uydurma değildir.

---

## 36. Arayüz terimleri betikle denetlenir; karar 6 artık uygulanıyor

Karar 6 gösterim metninin oyunun resmî yerelleştirmesinden gelmesini şart koşuyordu ama **hiçbir şey bunu kontrol etmiyordu.** Sonuç: aynı hata üç kez tekrarlandı ve her seferinde yanlış terim yayına girdi.

| Uydurulan                     | Oyunun terimi              | Ne zaman yakalandı |
| ----------------------------- | -------------------------- | ------------------ |
| Yetenek (kabiliyet anlamında) | **Kabiliyet**              | Faz 3, kullanıcı   |
| Featler                       | **Marifetler**             | Faz 4, kullanıcı   |
| Beceri Yeterlilikleri         | **Yetenek Yeterlilikleri** | Faz 4, kullanıcı   |
| Karanlıkta Görüş              | **Karagörü**               | Faz 4, betik       |
| Irk Özellikleri               | **Özellikler**             | Faz 4, betik       |
| Koşullar                      | **Gereklilikler**          | Faz 4, betik       |
| Karakter Oluşturma            | **Karakter Yaratımı**      | Faz 4, betik       |

Son dördünü betik buldu; ilk üçünü bulan kullanıcıydı. Ölçü açık: niyet beyanı yetmiyor, otomatik kontrol gerekiyor.

`Scripts/terimDenetimi.mjs` iki sınama yapar. **KESİN** — İngilizce etiket oyunun sözlüğünde var ve oyunun Türkçesi bizimkinden farklı; bu tartışmasız hatadır ve betik 1 ile çıkar. **ŞÜPHELİ** — kısa Türkçe etiket sözlükte hiç geçmiyor; rehbere özgü ifade olabilir, elle bakılır.

Türkçe çoğul eki soyularak da aranır, yoksa "Sınıflar" gibi doğru başlıklar şüpheli görünür.

**Enum değerleri de düzeltildi.** Ekranda görünmezler ama kodu okuyan kişiyi aynı karışıklığa düşürüyorlardı: `beceri` → `yetenek`, `yetenek` → `kabiliyet`, `yetenek-puanı` → `marifet`, `feat` → `marifet`. Şema alanları da izledi: `birincilYetenek` → `birincilKabiliyet`, `büyüYeteneği` → `büyüKabiliyeti`, `beceriYeterlilikleri` → `yetenekYeterlilikleri`, `koşullar` → `gereklilikler` (marifetlerde).

**Oyunun kendisi tutarsız olduğunda oyun izlenir.** Zırh yeterlilikleri "Hafif Zırh, Orta Zırhlar, Ağır Zırh, Kalkanlar" der — tekil ve çoğul karışıktır. Bizim tutarlı hâle getirmemiz onu düzeltmek değil, başka bir şey uydurmak olurdu.

---

## 37. Marifetler arası mekanik bağ ayrı alanda tutulur

Kardeş marifetler listede birbirinden kopuk duruyordu: zırh zincirinin beş halkası ve altı Büyü Acemisi varyantı alfabetik sırada dağılmıştı.

Bağ iki **yapısal** sinyalden çıkarılır, ad benzerliğinden tahmin edilmez:

- `Requirements` alanı — Ağır Zırhlı orta zırh yeterliliği ister, onu Ortalama Zırhlı verir. Bu bir **önkoşul** bağıdır ve tersi **açar**.
- Ortak ad öneki — `MagicInitiate*` altı varyanttır. Bu bir **kardeşlik** bağıdır.

Alan `ilişkiler`den **ayrıdır ve olmalıdır**: `aile` betiğin ürettiği mekanik yapıdır, `ilişkiler` insanın yazdığı editoryal bağdır (marifet ↔ eşya, marifet ↔ büyü). İkisini birleştirmek karar 28a'nın alan sahipliğini bozar — betik her çalıştığında elle yazılmış bağları silerdi.

Liste sayfası bağlardan küme çıkarır (birleşim-bulma) ve kümeleri bir arada gösterir; tekil marifetler ayrı bölümde alfabetik durur.

---

## 38. Rehber ana sayfası bölümleri oyunun kendi ayrımına göre gruplanır

Sınıf, ırk ve geçmiş **karakter yaratılırken** seçilir; marifet yalnızca belirli seviye atlamalarında. Dördünü tek listede eşit göstermek bu farkı gizliyordu.

Bölümler iki başlık altındadır: **Karakter Yaratımı** ve **Seviye İlerlemesi**. Faz 5–7'de gelecek büyüler, eşyalar ve kalıcı güçlendirmeler için de yer hazırdır.

Aynı mantıkla sınıf sayfasındaki seviye tablosunda "Marifet" kazanımı marifet listesine bağlanır. Bağ belirli bir marifete gitmez — oyuncu listeden seçer, kazanım tek bir marifeti göstermez.

---

## 39. Şemadaki `koşullar` alanı `gereklilikler` olur; terminoloji geçişi tamamlanır

Karar 36 arayüz etiketlerini oyunun terimlerine taşıdı ama şema alan adlarının yalnızca bir kısmına dokundu: `gereklilikler` yalnızca marifetlere geldi, diğer altı koleksiyon `koşullar` demeye devam etti. Aynı kavram iki adla duruyordu.

Geçiş **kayıtları silip yeniden ürettirerek** yapıldı, toplu metin değiştirerek değil. Gerekçe teknikti: `birleştirici.mjs` bilinmeyen alanları bilerek koruyor, bu yüzden şemayı değiştirip üreticiyi çalıştırmak eski anahtarı silmiyor, yenisini de eklemiyordu. Silinen 279 kaydın (216 büyü, 41 ırk, 22 geçmiş) yalnızca birinde elle yazılmış içerik vardı ve elle geri konuldu.

**Yan bulgu:** aynı koruma kuralı, Faz 4'ün yeniden adlandırmasından kalan öksüz bir alanı (`kabiliyetYeterlilikleri`) aylarca taşımıştı. Alan adı değişen her koleksiyonda bu artık aranmalıdır.

---

## 40. Irk boyutu soy zincirinden miras alınır

Oyunun ham verisinde açık bir `Size` alanı yoktur; tek sinyal "küçük insansı" etiketidir ve bu etiket **yalnızca kök ırkta** durur. Üretici ırkın kendi etiketlerine baktığı için sekiz alt ırk yanlış boyutta görünüyordu: Cüce "Küçük" derken Altın Cüce "Orta" diyordu.

Boyut artık `soyZinciri` üzerinden okunur — hız ve karanlık görüşte zaten uygulanan desen. Küçük ırk sayısı 3'ten 11'e çıktı (3 kök + 8 alt ırk).

Ejderdoğan'ın on renk varyantı hiçbir etiket taşımaz ve "orta" varsayılır; bu varsayım üretici raporunda ayrıca bildirilir.

---

## 41. Irk seçimleri özellik olarak yazılır

`SelectSpells(liste, adet, …)` bir kazanım değil seçimdir ve tek bir büyüye karşılık gelmez. Üretici bunu rapor edip atlıyordu — sonuç olarak Yüce Elf sayfası "bu alt ırk kendi özelliği eklemez" diyordu, oysa alt ırkın **tek ayırt edici özelliği** o sihirbaz bazbüyüsüdür.

Seçimin kendisi artık bir özellik satırı olur: "1 bazbüyü seç". Kalıp ve terimler sınıf üreticisindekiyle aynıdır; bazbüyü/büyü ayrımı listedeki büyülerin seviyesine bakılarak yapılır. Özelliksiz görünen ırk sayısı 8'den 4'e indi.

Kalan tek çözülemeyen seçici İnsan'ın `SelectSkills`'idir ve o zaten ilerleme açıklaması üzerinden sayfada görünür.

---

## 42. Astarion'un gizlenme kaydı üretimden çıkarılır

`UndeadHighElfHidden`, vampirliği açığa çıkmadan önceki durumdur ve oyunda görünen adı birebir "Yüce Elf"tir. Rehberde ikinci bir "Yüce Elf" sayfası açıyordu — okuyucu için anlamsız, çünkü ayrı bir ırk değil aynı ırkın maskesi.

Kayıt üretimden çıkarıldı; açığa çıkmış hâli (`UndeadHighElfRevealed`, "Vampir") kalır. Irk sayısı 41'den 40'a indi.

---

## 43. Oyuna girmemiş geçmişler üretimden çıkarılır

Rehber on bir "hikâyeye özgü geçmiş" gösteriyordu: Astral Mürit, Manastırlı Başıboş, Hudutların Silahşörü… Bunlar **yayınlanan oyunda yok.** Larian her Origin karakterine özel bir geçmiş tasarlamış, sonra vazgeçmiş; Lae'zel'in geçmişi Asker, Shadowheart'ınki Ruhban'dır. Tasarlanan kayıtlar dosyalarda kalmış ve hat onları gerçek içerik sanmış.

Kanıt kendi verimizde duruyordu ve okunmamıştı: **on bir kaydın onunda ilham hedefi sıfırdı.** Tek istisna Karanlık Dürtü'nün Avlanan geçmişi — o gerçekten oyundadır ve 55 hedefi vardır.

Ölçüt bu yüzden yapısaldır ve elle liste tutmayı gerektirmez: **ilham hedefi olmayan geçmiş oyunda kullanılmıyordur.** Geçmiş sayısı 22'den 12'ye indi.

Karar 33'ün `hikâyeyeÖzgü` ölçütü (katmana bakmak) hikâye içeriğini değil, kullanılmayan içeriği yakalıyormuş. Ölçüt geçmişler için değişti; ırklarda olduğu gibi kaldı.

---

## 44. Irk boyutunda Cüce belgelenmiş bir istisnadır

Karar 40 boyutu soy zincirinden miras aldırdı ama ölçütün kendisi yanlıştı: **Cüce oyunda Orta boyuttur.** `SHORT` etiketi boyut kategorisini değil bedenin kısalığını işaretler — 7,5 m adımın kaynağı odur. Etiketi Cüce, Gnom ve Buçukluk taşır; yalnızca son ikisi Küçük'tür.

Ham veri tarandı: `Size` alanı hiçbir dosyada yok ve Cüce'yi diğer ikisinden ayıran ikinci bir etiket de yok. Bu yüzden Cüce soyu üreticide adıyla dışlanır ve gerekçesi kodun yanında durur.

Küçük ırk sayısı 11'den 7'ye indi (Gnom + 3 alt ırk, Buçukluk + 2 alt ırk).

---

## 45. İlerleme açıklamaları üç kapsamda birden okunur

`ProgressionDescriptions.lsx` bir boost ifadesine ad verir ve üç ayrı kapsamda bağlanır: tek ilerleme kaydına (`ProgressionId`, 41 açıklama), bütün tabloya (`ProgressionTableId`, 188) veya hiçbir şeye — ifadeyi nerede görürse (182).

Üretici yalnızca ilkini okuyor, **411 açıklamanın 370'ini düşürüyordu.** Altın Cüce'nin Cüce Dayanıklılığı tabloya, Orman Elfi'nin Çabuk Ayaklar'ı hiçbir şeye bağlıydı.

Eşleşme artık dar kapsamdan geniş kapsama doğru aranır. Boşluk yazımı katmanlar arasında tutarsız olduğu için karşılaştırma boşluksuz yapılır.

İki yan kural:

- **Sayfada zaten alanı olan boost özellik listesine girmez.** Karanlık görüş her zaman, hareket ise yalnızca değer ırkın toplam hızına eşitse — küçük artışlar adı olan gerçek özelliklerdir (Çabuk Ayaklar).
- **Yer tutucu yalnızca gövdeyi düşürür, özelliği değil.** Çabuk Ayaklar'ın açıklaması "Hareket Hızın [3] artar" der; eskiden bütün kayıt atılıyor ve iki ırk tek gerçek özelliğini kaybediyordu.
- **Yer tutucular eşleşen boost ifadesinden dolar.** İndeksleme oyunun verisinden okunarak doğrulandı: `[1]` işlevin adı, `[2]`'den itibaren argümanlardır. `DarkvisionRangeMin(12)` açıklaması "Karanlıkta [2]'ye kadar" der, `ActionResource(Movement,7.5,0)` ise "Her tur [3] hareket". Çabuk Ayaklar'ın `[3]`'ü bu yüzden **1.5 m**'dir. Mesafe taşıyan ifadelerde birim eklenir.

---

## 46. `AddSpells` sınıf kazanımı olarak çözülür

Sınıf üreticisi `AddSpells(listeUUID, …)` yönergesini tanımıyor, yalnızca "tanınmayan seçim yönergesi" diye raporluyordu. `SelectSpells` seçtirir, `AddSpells` **verir** — ikisi ayrı şeydir.

Bedeli projenin en büyük veri kaybıydı: **177 sınıf ve alt sınıf seviyesi toplam 442 kazanımını göstermiyordu.** Paladin'in 1. seviyesi yalnızca "2 yetenek seç" diyordu; Kutsal Eller ve İlahi His orada verilir. 6. ve 10. seviyeler büsbütün boştu — Koruma Aurası ve Cesaret Aurası.

Kazanım türü `büyü`'dür. Aynı kazanım iki kaynaktan gelebildiği için (Kutsal Vuruş hem pasif hem eylemdir) seviye içinde ada göre teklenir. Toplam kazanım 523'ten **958**'e çıktı.

---

## 47. Seçim listeleri açılır; sayı yetmez

Rehber "4 yetenek seç" diyordu ama **hangi dörtten** seçileceğini söylemiyordu. Oyuncunun sorusu tam olarak buydu; Düzenbaz onsekiz yetenekten değil onbirinden seçer.

Seçim yönergelerinin ilk argümanı bir listenin kimliğidir ve o listeler ham veride hazır duruyordu — `SkillLists.lsx` çıkarılmış hâlde hiç açılmamıştı. Kazanımlara `seçenekler` alanı eklendi; sayfada katlanır bir liste olarak durur.

| Yönerge                                 | Liste kaynağı      |
| --------------------------------------- | ------------------ |
| `SelectSpells`                          | `SpellLists.lsx`   |
| `SelectPassives`, `ReplacePassives`     | `PassiveLists.lsx` |
| `SelectSkills`, `SelectSkillsExpertise` | `SkillLists.lsx`   |

Yetenek adları oyunun sözlüğünden İngilizce karşılık üzerinden çözülür (karar 6): `Intimidation` → **Gözdağı**, `Nature` → **Tabiat**, `Arcana` → **Mistik Kültür**.

`SelectEquipment` listeleri kök şablonlara işaret ettiği için şimdilik açılmadı; sayfada yalnızca sayı görünür.

---

## 48. Kaynak ilerlemesi seviye tablosunda gösterilir

Ki puanı, Hiddet yüklenmesi, Ozan İlhamı, Kutsal El şarjı — oyuncunun seviye atlarken en çok baktığı sayılardan biri rehberde hiç yoktu. Sebebi katman katman aşağıdaydı: `ActionResourceDefinitions/` klasörü **hiç çıkarılmıyordu**, dolayısıyla `ActionResource(KiPoint,2,0)` boost'unun hangi kaynağa ait olduğu bilinemiyordu.

Klasör `İSTENEN_KLASÖRLER`'e eklendi. Seviye kayıtlarına `kaynaklar` alanı geldi ve büyü yuvalarıyla aynı desende **birikir**; `ActionResourceOverride` değeri artırmaz atar. Büyü yuvaları kendi sütununda kaldığı için kaynak listesine girmez.

174 seviye kaydı kaynak taşıyor. Adı çözülemeyen iki kaynak (`DeflectMissiles_Charge`, `SwarmCharge`) oyunun kendi verisinde yer tutucu ad taşıyor; gösterilmez ve raporlanır.

---

## 49. Kalan iki yönerge de işlenir

`ReplacePassives` ve `SelectEquipment` "tanınmayan seçim yönergesi" olarak raporlanıp atlanıyordu.

- **`ReplacePassives` (18 geçiş):** Sürü Bekçisi ve Totem Savaşçısı 4. seviyeden itibaren her seviyede daha önce seçtikleri bir özelliği değiştirebilir. Dokuzar seviyeleri bomboş görünüyordu.
- **`SelectEquipment` (3 geçiş):** Ozan 1. seviyede enstrümanını, Çelik Şakıtan 2. seviyede ekipmanını seçer.

İkincisi için `kazanımTürü` enum'una **`ekipman`** eklendi. Etiketin argüman sırası yönergeye göre değişir — `SelectSpells` dördüncüde, `SelectEquipment` üçüncüde taşır — ikisine de bakılır.

Bu ikisiyle birlikte **sınıf ve ırk tablolarındaki her yönerge işleniyor**; üreticinin "tanınmayan seçim yönergesi" satırı artık hiç basılmıyor.

---

## 50. Seviyeye ve silaha bağlı tooltip ifadeleri çözülür

Beş büyünün açıklamasında cümlenin ortasında `[1]` duruyordu. Sebebi `LevelMapValues.lsx`'in hiç okunmamasıydı — kapsam denetiminin bulduğu okunmayan dosyalardan biri.

Dosya seviyeye göre değişen değerleri tutar: Ölülerin Çağrısı 1. seviyede `1d8`, 5. seviyede `2d8`, 10. seviyede `3d8` verir. **Taban değer cümlenin içine girer, basamaklar sonuna parantezle eklenir** — yalnızca tabanı yazmak okuyucuya 12. seviyedeki gerçek değeri hiç öğretmezdi.

Aynı turda üç ifade ailesi daha çözüldü:

| İfade                                                      | Karşılık                                    |
| ---------------------------------------------------------- | ------------------------------------------- |
| `LevelMapValue(D8Cantrip)`                                 | `1d8 (5. seviyeden 2d8, 10. seviyeden 3d8)` |
| `1d8+SpellCastingAbilityModifier`                          | `1d8 + Büyü Kullanma Kabiliyet Etkeni`      |
| `DealDamage(MainRangedWeapon, MainRangedWeaponDamageType)` | `Menzilli Silah hasarı`                     |
| `DealDamage(1d6, MainWeaponDamageType)`                    | `1d6 silah hasarı`                          |

Terimler oyunun sözlüğünden alındı (karar 6): **Büyü Kullanma Kabiliyet Etkeni**, **Menzilli Silah**, **Yakın Dövüş Silahı**.

`DealDamage` deseni artık iç içe parantez kabul eder; eskiden `DealDamage(LevelMapValue(…),Necrotic)` deseni kırıyordu.

Sonuç: 216 büyünün **hiçbirinde** çözülmemiş yer tutucu kalmadı.

### Çözücü küçük bir dilbilgisine dönüştü

Aynı çözücüyü sınıf üreticisi de kullanıyor ve orada 12 pasifin açıklaması hâlâ `[1]` taşıyordu. Bunlar tek bir ifade değil, **aritmetik** içeriyordu: `CharismaModifier+ClassLevel(Warlock)`, `ClassLevel(Druid)*4`, `max(1,CharismaModifier)`, `ClassLevel(Sorcerer)/2`.

Çözücü artık terimleri toplar, çarpar ve bölerken parantez derinliğine bakarak ayırır — `max(1, X)` bütün kalır. Terimler:

| İfade                      | Karşılık                  | Kaynak                              |
| -------------------------- | ------------------------- | ----------------------------------- |
| `ProficiencyBonus`         | Yeterlilik Bonusu         | oyunun sözlüğü                      |
| `WisdomModifier`           | İrfan Etkeni              | oyunun sözlüğü                      |
| `ClassLevel(Warlock)`      | Sehhar seviyen            | sınıf adı sözlükten, tamlama bizden |
| `ClassLevel(Sorcerer)/2`   | Sihirbaz seviyenin yarısı | aynı                                |
| `max(1, CharismaModifier)` | Karizma Etkeni (en az 1)  | aynı                                |
| `ClassLevel(Druid)*4`      | Druid seviyen × 4         | aynı                                |

**Türkçe tamlama bir bayrakla taşınır.** "1d6 Yıldırım hasarı" doğrudur ama "Sihirbaz seviyen Yıldırım hasarı" değildir — isim tamlaması "kadar" ister. Miktar, sınıf seviyesi içerip içermediğini bildirir; ölçü sözcüğü yalnızca gerektiğinde eklenir.

Sonuç: **sınıf ve büyü kayıtlarında çözülmemiş yer tutucu kalmadı.** Bu, oyunun sayıya çevirdiği ifadeleri rehberin sayıya çevirdiği anlamına gelmez — rehber sayıyı bilemez, ama **neye bağlı olduğunu** söyler. "1d4 + İrfan Etkeni" cümlesi okuyucuya 1d4'ten çok daha fazlasını anlatır.

---

## 51. Kaynak listesi oyunun kendi görünürlük kararına uyar

Düzenbaz sayfasında "Sinsi Saldırı Yükü" bir kaynak olarak görünüyordu. Kaynak gerçekten var — ama oyun onu **oyuncuya göstermiyor.**

`ActionResourceDefinitions.lsx`'te her tanım bir `ShowOnActionResourcePanel` bayrağı taşır. Tanımlı 87 kaynağın **59'unda bu bayrak `false`**: bunlar oyuncunun yönettiği bir kaynak değil, kural işleten iç sayaçlardır. `SneakAttack_Charge` tur başına bir Sinsi Saldırı kuralını uygular; oyunda hiçbir yerde "bir yükün var" diye görünmez.

Bayrağa uyulur. Gösterilen kaynak türü 20'den **18'e** indi; Sinsi Saldırı Yükü ve Kaos Gelgitleri listeden çıktı. Düzenbaz'ın kaynak sütunu tamamen kalktı — çünkü gerçekten kaynağı yok.

**Genel kural:** oyun bir şeyi oyuncudan gizliyorsa rehber de göstermez. Ham veride bulunmak, gösterilmeye yetmez.

---

## 52. Irk özellikleri kazanıldıkları seviyeyi taşır

Irklar özelliklerini tek seferde vermez. Drow'un **Peri Ateşi 3.**, **Karanlık 5.** seviyede gelir; Tiefling mirasları, Githyanki psiyonikleri ve Duergar'ın Büyüt/Görünmezlik büyüleri de öyle. Irk ilerleme kayıtlarının 36'sı 1. seviyenin üstündedir.

Üretici `Level` alanını hiç okumuyordu ve hepsini tek düz listede gösteriyordu — okuyucu 1. seviyedeki Drow'un Karanlık büyüsü olduğunu sanırdı.

Özellikler artık `seviye` alanı taşır ve seviyeye göre sıralanır. Sayfada yalnızca **1'den büyük** olanlar işaretlenir; çoğunluk 1. seviyededir ve her satıra rozet koymak gürültü olur.

Aynı özellik iki kaynaktan gelirse **en erken seviye** kalır — oyuncu onu ilk orada kazanır.

---

## 53. İlham hedeflerinin "seviyesi" tecrübe puanıdır; gruplama Act'a göre yapılır

Geçmiş sayfaları ilham hedeflerini "**11. seviye**" gibi başlıklar altında grupluyor ve altına "hedefler açıldıkları seviyeye göre gruplanmıştır" yazıyordu. **İkisi de yanlıştı.** Oyunda ilham hedefinin seviyesi diye bir kavram yok.

`BackgroundGoals.lsx`'teki `RewardLevel` alanı bir seviye şartı değil, **tecrübe tablosundaki satır numarasıdır.** Her hedef `ExperienceReward` alanıyla bir tabloya işaret eder; 542 hedefin 542'si de `BackgroundGoal` adlı tabloyu kullanır:

| Satır  | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  | 11  | 12  |
| ------ | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **XP** | 15  | 20  | 25  | 30  | 50  | 60  | 75  | 95  | 135 | 170 | 220 | 275 |

`RewardLevel` hangi hücrenin okunacağını söyler. Alan artık `tecrübePuanı` olarak, çözülmüş XP değeriyle tutulur. **İlham puanı her hedefte 1'dir** — 542'sinde de istisnasız.

Değerler Act'la örtüşür çünkü Larian ödülü hedefin yapılacağı yere göre ayarlamış; ama bu bir sonuçtur, alanın anlamı değildir.

### Act nereden okunur

`BackgroundGoals.lsx` Act taşımaz. Bilgi hikâye betiğindeki **kayıt adındadır**:

```
DB_GLO_Backgrounds_Goal((TAG)ACOLYTE_…, "Act1_Acolyte_BookOfTheDead", fc8b0dcc-…);
```

Hat artık `Mods/*/Story/RawFiles/Goals/*.txt` dosyalarını da çıkarır (19 MB metin; derlenmiş `story.div.osi` okunmaz).

**İki sinyal vardır ve hiçbiri tek başına yetmez:** kayıt adının öneki ve kaydın bulunduğu dosyanın adı. 538 kaydın **526'sında ikisi de aynı şeyi söyler**; ayrıştıkları 12 kayıt iki farklı türdedir:

| Ayrışma                                                         | Hangisi geçerli              | Neden                                                                                                                                                              |
| --------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3 kayıt: adı `Act0_HauntedOne_…`, dosyası `GLO_Backgrounds.txt` | **Dosya** → Act'tan bağımsız | Tetikleyicileri `HauntedOne_RoundKillTracking` — bir savaş sayacı, hikâye olayı değil. "Tek turda beş düşman öldür" her yerde yapılır; `Act0` adda kalmış artıktır |
| 9 kayıt: adı `ActN_…`, dosyası `*_SavegamePatches.txt`          | **Ad** → o Act               | Yama dosyaları içerik taşımaz; eski kayıtlara hedefi geri verirler ve bulundukları yer hedefin nerede yapıldığını anlatmaz                                         |

Sıra bu yüzden üç adımlıdır: Act dosyasında kayıtlıysa o Act; `GLO_Backgrounds.txt`'te ise Act'tan bağımsız; yalnızca yama dosyasındaysa adın öneki.

| Kapsam           | Hedef |
| ---------------- | ----- |
| 1. Act           | 147   |
| 2. Act           | 169   |
| 3. Act           | 205   |
| Act'tan bağımsız | 17    |
| Kaydı yok        | 4     |

### Kaydı olmayan hedef oyunda tetiklenemez

Zincirleme tetikleyiciler (`ChainAfterCharacterFlag`, `ChainAfterQuestUpdate`, `ChainAfterGlobalFlagInDialog` …) hedefe **adıyla** başvurur. Ad kaydı yoksa hiçbir tetikleyici ona bağlanamaz.

542 hedefin 538'i kayıtlıdır. Kalan dördü — **Merciless, Start Them Young, Stalwart Heart, Lolth's Last Laugh** — tanımlıdır ama bağlanmamıştır. bg3.wiki üçünü doğrular: _"Rolan can be convinced to stay and protect the grove, but the inspiration event is not implemented anymore and therefore does not trigger."_

Bunlar `uygulanmamış` işaretlenir ve sayfada kendi başlığı altında, ne olduklarını söyleyen bir notla durur. Oyuncu bu hedefleri karakter ekranındaki listede **görür** ama tamamlayamaz; rehberin bunu söylemesi listeden çıkarmasından iyidir.

**Ölçütün sınırı:** yalnızca hiç kaydı olmayanı yakalar. Kaydı olup tetikleyicisi ulaşılmaz hâle gelmiş hedefler (bg3.wiki'nin "Not My First Time" örneği) bu veriden ayırt edilemez.

---

## 54. Marifet gereklilikleri ve seçimleri veriden çözülür; `nasılAlınır` kaldırılır

Marifet sayfaları çok inceydi: ad, özet, bir rozet. Oysa `Feats.lsx` üç alan daha taşıyor ve üçü de okunmuyordu.

**`Requirements` — 5 marifet.** Karar 35 bunu insana bırakmıştı; gerekçesi karar 50 ile çürüdü. İki biçim vardır ve ikisi de terim + bağlaç ayrımına uyar:

| Veri                                                 | Karşılık                 |
| ---------------------------------------------------- | ------------------------ |
| `FeatRequirementAbilityGreaterEqual('Dexterity',13)` | Çeviklik 13 veya üzeri   |
| `FeatRequirementProficiency('MediumArmor')`          | Orta Zırhlar Yeterliliği |

Bulunma eki bilerek kullanılmaz — Türkçede ünsüz uyumu ister ("Ağır Zırhta" ama "Orta Zırhlarda") ve terim oyundan geldiği için hangi biçimin geleceği önceden bilinmez. Sınıf künyesindeki "Zırh Yeterliliği" kalıbı bu sorunu taşımaz.

**`Selectors` — 19 marifet.** Sayfa "seçtiğin dört silahla Yeterlilik kazanırsın" diyordu ama hangi dörtten seçileceğini söylemiyordu. Dört yönerge çözülür: `SelectSpells`, `SelectPassives`, `SelectSkills`, `SelectAbilities`. Bazbüyü/büyü ayrımı listedeki büyülerin seviyesine bakılarak yapılır — sınıf üreticisiyle aynı ölçüt. `SkillLists.lsx` ve `AbilityLists.lsx` bu iş için ilk kez okundu.

**`nasılAlınır` kaldırıldı.** 41 kaydın 41'inde boştu, sayfada hiç gösterilmiyordu ve doldurulacak bilgi kayıt başına değişmiyor: her sınıf 4., 8. ve 12. seviyede marifet seçer; Dövüşçü ayrıca 6., Düzenbaz ayrıca 10. seviyede. Bu cümle liste sayfasında durur. (Liste sayfası "sınıfların çoğu" diyerek iki istisnayı gizliyordu; düzeltildi.)

Alan şemadan çıkarıldığında kayıtlarda öksüz kaldı — birleştirici bilinmeyen alanı bilerek korur. Karar 39'daki yordam uygulandı: 41 kayıt silinip yeniden üretildi. Elle yazılmış içerik yoktu.

**Doğrulanan ve değişmeyenler:** `CanBeTakenMultipleTimes` üç marifette tanımlı ama Ritüelci'de `false`; kayıtlardaki iki tekrarlanabilir marifet doğru. Çoklu pasif veren 12 marifetin özeti pasifleri zaten anlatıyor, ayrıca listelemek tekrar olurdu.

---

## 55. Kabiliyet puanları ve tanrılar rehbere girer

Faz 4'ün tamamlanma koşulu _"karakter oluşturma ekranında karşılaşılan her seçenek rehberde karşılığını buluyor"_ diyordu. Kapanış denetimi koşulu bg3.wiki'nin yaratım adım listesine karşı sınadı ve **iki adımın karşılığı olmadığını** buldu.

### Kabiliyet puanları

Yaratımın sayısal adımı ve rehberde hiç yoktu. Sayfa iki şey taşır:

- **Puan alım kuralları.** 27 puan, her kabiliyet 8'den başlar, 13'e kadar puan başına 1, 14–15 ikişer, sonunda +2 ve +1. Bu kurallar oyunun veri dosyalarında **yok** — motor tarafındalar. Doğrulanmış olgu olarak yazılırlar; lisans politikası bunu zaten öngörür (olgu alınır, cümle bize aittir).
- **Sınıfa göre önerilen dağıtım.** Bu veridir: `CharacterCreationPresets/AbilityDistributionPresets.lsx` her sınıf için oyunun kendi önerdiği altı değeri tutar ve sınıf seçildiğinde puanlar bunlarla dolar. Klasör hiç çıkarılmıyordu; `İSTENEN_KLASÖRLER`'e eklendi ve değerler sınıf kayıtlarına `önerilenDağıtım` olarak girdi.

Tablo ayrıca hangi kabiliyetin o sınıf için **ana** ya da **büyü** kabiliyeti olduğunu işaretler — bu bilgi zaten sınıf kayıtlarındaydı, yalnızca bir arada gösterilmemişti.

### Tanrılar

Ruhban 1. seviyede bir tanrı seçer; bu bir yaratım adımıdır. `Gods.lsx` çıkarılmış hâlde duruyordu ama hiçbir betik açmıyordu — kapsam denetiminin "okunmayan dosyalar" listesindeydi. 24 tanrı, adı ve açıklamasıyla üretiliyor.

**Detay sayfası açılmaz.** Kayıt ad ve açıklamadan ibarettir; 48 ince sayfa üretmek yerine liste sayfasında tam metin gösterilir. İki bölüm de bu yüzden yalnızca liste konumu taşır.

Tanrı seçimi mekanik bir üstünlük vermez — sayfa bunu açıkça söyler ki okuyucu build kararı sanmasın.

---

## 56. Büyü enum'ları oyunun terimlerine çevrilir

Karar 36 `yetenek`/`kabiliyet` karışıklığını enum düzeyinde çözmüştü. Aynı sapma büyü şemasının üç enum'unda duruyordu ve Faz 5'in açılış denetiminde ortaya çıktı: sekiz büyü okulunun **altısı** oyunun terimini tutmuyor.

Burada gösterim metnini düzeltip enum'u bırakmak yetmez, çünkü **kod tabanı aynı sekiz okulu iki ayrı adla anıyordu.** Alt sınıf kimlikleri Faz 3'te oyunun terimlerinden üretilmişti — `büyücü-oluşturma`, `büyücü-sakınma`, `büyücü-efsun`, `büyücü-illüzyon`, `büyücü-ölüm-büyüsü`, `büyücü-dönüştürme` — ama büyü şeması aynı okullara `yıkım`, `koruma`, `büyüleme`, `yanılsama`, `ölü-büyüsü`, `dönüşüm` diyordu. Aynı kavramın iki adı bırakılırsa karar her yeni dosyada yeniden tartışılır.

### `okul`

| Eski         | Yeni          | Oyunun terimi |
| ------------ | ------------- | ------------- |
| `koruma`     | `sakınma`     | Sakınma       |
| `büyüleme`   | `efsun`       | Efsun         |
| `yıkım`      | `oluşturma`   | Oluşturma     |
| `yanılsama`  | `illüzyon`    | İllüzyon      |
| `ölü-büyüsü` | `ölüm-büyüsü` | Ölüm Büyüsü   |
| `dönüşüm`    | `dönüştürme`  | Dönüştürme    |

`çağırma` ve `kehanet` zaten tutuyordu.

### `kullanımSüresi`

| Eski            | Yeni            | Oyunun terimi |
| --------------- | --------------- | ------------- |
| `eylem`         | `aksiyon`       | Aksiyon       |
| `bonus-eylem`   | `bonus-aksiyon` | Bonus Aksiyon |
| `tepki`         | `reaksiyon`     | Reaksiyon     |
| `uzun-hazırlık` | **silinir**     | —             |

`uzun-hazırlık` hiçbir kayıtta üretilmiyor ve üreticide karşılığı yok; kullanılmayan enum değeri tutulmaz.

### `hasarTürü`

| Eski            | Yeni     | Oyunun terimi |
| --------------- | -------- | ------------- |
| `kesici`        | `kesme`  | Kesme         |
| `delici`        | `delme`  | Delme         |
| `ezici`         | `ezme`   | Ezme          |
| `ışıma`         | `ışıltı` | Işıltı        |
| `nekrotik`      | `çürüme` | Çürüme        |
| `gök-gürültüsü` | `ses`    | Ses           |

Kalan yedisi (`ateş`, `soğuk`, `yıldırım`, `asit`, `zehir`, `güç`, `psişik`) tutuyordu. Çürüme seçimi tek başına belirsizdi — sözlükte hem "Çürüme" hem "Nekrotik" geçiyor — `Necrotic damage` → `Çürüme hasarı` eşleşmesi belirleyici oldu.

### Kapsam

Üçü de yalnızca büyü şemasında kullanılıyor; etkilenen kayıt kümesi 224 büyüdür. Bileşen enum'u (`sözel`, `hareket`, `malzeme`) **kapsam dışıdır ve bu bir istisnadır:** oyun büyü bileşenlerini metin olarak yerelleştirmiyor, tooltip'te simge gösteriyor. Sözlükte ne "Sözel" ne "Somatik" geçiyor. Terimler bize aittir ve `terimDenetimi`nin istisna listesine yazılır.

`kullanımSüresi`'nden `uzun-hazırlık` silindi: hiçbir kayıtta üretilmiyordu ve üreticide karşılığı yoktu.

### `büyüYuvaları` → `büyüHaneleri`

Aynı gerekçe alan adına da uygulandı. Oyun **Büyü Hanesi / Büyü Haneleri** der; kod ve ekran "yuva" diyordu. Değişen yalnızca etiket değil, kavramın kod içindeki bütün adları: şema alanı, `haneDeğişiklikleri` ve `birikmişHaneler` işlevleri, `haneKazanıyorMu` değişkenleri, `HANE_KAYNAĞI` deseni, bileşenin CSS sınıfları ve 12 yorum satırı. 574 seviye kaydı yeniden üretildi.

Bu, Faz 3'ün "yetenek/kabiliyet" tuzağının aynısıydı: ekranda bir terim, kodda başka bir terim. Etiket yayında 140 sayfada yanlış duruyordu.

### Denetimin kendi kusuru

`terimDenetimi` bu hatayı **KESİN değil ŞÜPHELİ** saymıştı: bizim İngilizce etiketimiz `"Spell slots"`, oyunun sözlüğü `"Spell Slots"`. Tek harflik fark yüzünden ters dizin eşleşmeyi bulamadı ve gerçek bir hata, elle gözden geçirilecek 35 maddelik bir listenin içinde kaldı. `ingilizceMetinden` artık birebir eşleşme bulamazsa harfe duyarsız arıyor — ve bu düzeltme, ilk çalıştırmada ikinci bir gerçek hatayı yakaladı (kabiliyet tablosunun "büyü" rozeti).

İstisna listesinin sözleşmesi de netleşti: liste artık iki kategori taşır — oyunda karşılığı olmayan rehbere özgü ifadeler, ve **doğrulanmış bir terimin kısaltmaları**. Kısaltma yalnızca tam terim rehberde bir yerde geçiyorsa kullanılır; rozet "büyü kullanma" derken sınıf künyesi "Büyü Kullanma Kabiliyeti" der.

### Kapsam dışında bırakılan, açık kalan nokta

`kabiliyet` enum'unun **değerleri** hâlâ oyunun terimlerini tutmuyor: oyun Kuvvet / Zekâ / İrfan derken şema `güç` / `zeka` / `bilgelik` diyor. Faz 3 bunu bilerek bırakmıştı, karar 36 adı düzeltti ama değerlere dokunmadı. Bu karar da dokunmuyor — kapsamı büyü kayıtları değil sınıf, ırk, geçmiş ve marifet kayıtlarının tamamı olur. Ayrı bir karar olarak açık kalıyor.

---

## 57. Büyü bağları üretim anında çözülür

Seviye kayıtlarındaki seçim kazanımları (karar 47) seçenek adlarını iki dilli düz metin olarak taşıyordu. Faz 5'in tamamlanma koşulu bu adların tıklanabilir olmasını istiyor.

**Bağ üretici tarafından, UUID üzerinden kurulur.** `seçenekler` alanı hedef alanı kazanır; üretici `SelectSpells(<büyüListesiUUID>, …)` yönergesindeki listeden büyü kaydına çözer ve dosyaya yazar. Bağ `ilişkiDenetimi.mjs`'in kapsamına girer.

**Bileşenin ada bakarak eşleştirmesi reddedildi.** Şema değişikliği ve yeniden üretim gerektirmediği için ucuzdu, ama iki kusuru var. Birincisi belirsizlik: "Yıldırım Oku" hem Lightning Bolt hem Lightning Arrow için resmî çeviridir (karar 30) ve ada bakan yöntem birine keyfî olarak gider. İkincisi sessizlik: bir ad değişirse bağ kopar, sayfa düz metne döner ve hiçbir denetim bunu görmez.

**Çözülemeyen seçenek bağsız kalır ve raporlanır.** Ada düşen yedek yol yoktur — yedek yol, eksik bir büyü kaydını "bağlanmış" gösterip kapsam hatasını gizlerdi. Nitekim açılış denetimi tam da böyle bir eksik buldu.

### Uygulama (Faz 5e)

`seçenekler` her öğede `metin`, `hedefBüyü` ve `hedefHareket` taşır. İki hedef alanı ayrıdır çünkü Astro'nun `reference()` yardımcısı tek koleksiyon hedefler; ikisi de `null` ise seçenek düz metindir.

**Kimlik ataması `büyüVerisi.mjs`'e taşındı.** Bağ kurmak kayıt kimliğini bilmeyi gerektiriyor ve kimliği iki üretici ayrı hesaplıyordu; `sınıfÜret` de hesaplasaydı üç kopya olurdu ve üç kopya zamanla ayrışırdı. Ortak katman artık "hangi kayıt var, hangi koleksiyona ait, kimliği ne" sorusunun tek otoritesidir — üreticiler kimliği hesaplamaz, okur. Bu, katmanın "büyüye özgü alan yorumlamam" kuralının bilinçli istisnasıdır: `seviye` ve `okul` yalnızca kaydın **var olup olmadığını** belirlediği için orada okunur; hasar, menzil ve kaynak hâlâ üreticilerindir.

Sonuç: 10.882 büyü seçeneğinin 10.826'sı büyü sayfasına, 56'sı sınıf hareketleri listesindeki çapaya bağlandı; bağsız seçenek kalmadı.

---

## 58. Sınıf yetenekleri kendi koleksiyonunda toplanır

Oyunun büyü listelerinde büyü olmayan kayıtlar da geçer: Vahşi Suret formları, Savaş Ustası manevraları, Channel Divinity, Kurnaz Aksiyon, Gizli Saldırı, Kolcunun Yoldaşı. Faz 2 bunları "seviyesiz 111 yetenek" diye ayırıp Faz 5'e bırakmıştı; açılış denetimi sayıyı 177'ye getirdi.

**Ayraç `IsSpell` bayrağıdır.** Seviyesiz 181 adayın 177'si bu bayrağı taşımıyor ve hiçbiri büyü değil; taşıyan dördünden ikisi gerçek bazbüyü (Gözbağı, Gürültülü Kılıç), ikisi var olan büyülerin duergar varyantı. Bayrak oyunun kendi beyanıdır ve alan varlığına bakan ölçütlerden daha güvenilirdir.

**Büyü şemasına sokulmazlar.** Büyü türü `seviye` (0–6) ve `okul` alanlarını zorunlu tutar; bu kayıtların çoğunda ikisi de yoktur. Alanları nullable yapmak şemanın büyü tanımını çözer ve "seviyesi olmayan büyü" gibi anlamsız bir kayıt sınıfı doğururdu.

---

## 59. Büyü listesi istemci JS'i ile filtrelenir

Rehber bugüne kadar istemci JavaScript'i kullanmadı; alt sınıf seçicisi tam da bu yüzden reddedilmişti (Faz 3). Büyü listesi bu kuralın istisnasıdır.

Gerekçe ölçek ve eksen sayısıdır: 216+ kayıt, beş bağımsız süzme ekseni (seviye, okul, hasar türü, konsantrasyon, ritüel). Statik gruplama tek eksen seçmeye zorlar; her ekseni ayrı sayfaya açmak kombinasyon patlamasıdır.

Faz 3'ün ret gerekçesindeki iki kusur karşılanır: **filtre durumu adres satırına yazılır**, böylece filtrelenmiş görünümün paylaşılabilir bir adresi olur; ve **liste JS olmadan tam hâliyle görünür** — JS yalnızca var olan bir listeyi süzer, listeyi kendisi kurmaz.

---

## 60. Doğuştan biçim ayrı kayıttır ve ana büyüsüne bağlanır

Varyant birleştirmesinin ölçütü Faz 5a'da ikiye çıktı: **aynı `using` kökü ve aynı gösterim adı.** Zincir tek başına, oyunun kendi adını verdiği yetenekleri ana büyünün içinde eritiyordu — `Projectile_RayOfFrost_Monk`'un adı "Dağ Soğuğu"dur ve rehberde hiçbir yerde geçmiyordu.

Kural uygulanınca 8 doğuştan biçim ayrı kayıt oldu: Drow Büyüsü: Peri Ateşi, Karanlığın Gözleri: Karanlık, Githyanki Psionikleri: Büyücü Eli ve Sıçrama, Cania'nın Mirası: Alevli Kılıç, Avernus'un Mirası: Damgalayan Çarpma, Yıldız Haritası: İlahi Sille, Hınzırlık: Acımasız Alay. Duergar'ın Büyüt ve Görünmezlik varyantları ana kayıtla **aynı adı** taşıdığı için birleşmeye devam ediyor — kuralın ayırt ettiği tam olarak budur.

Ayrı kayıt aralarındaki bağı koparıyordu; şema `anaBüyü` alanını kazandı.

**Bağın ikinci koşulu oyunun adlandırma desenidir.** `using` zinciri tek başına yetmez, çünkü oyun şablonu yeniden kullanmak için de kullanır: Gölge Bıçağı `using "Shout_FlameBlade"` ile tanımlıdır ama Alev Kılıcı'nın doğuştan biçimi değildir, Quasit Çağır da Evcil Çağır'ın biçimi değildir. Verilen yetenek **"&lt;kaynak&gt;: &lt;yetenek&gt;"** diye adlanır ve önek yeteneği veren şeyi söyler. Koleksiyondaki iki nokta taşıyan 12 adın tamamı bu türdendir; şablonu yeniden kullanan iki büyünün ikisinde de önek yoktur.

---

## 61. Büyü listesi ölçütü okula bakar, seviyeye değil

Faz 5a'da okuyucunun bir kusuru düzeltildi: Larian'ın stats formatında **`data "X" ""` bir yokluk değil, bir iptaldir** — türetilmiş kayıt atasının değerini siliyordur. Okuyucu boş değeri "burada yok" sayıp zincirde yukarı yürüyordu ve iptal edilen değeri geri getiriyordu. Gölge Bıçağı hasar türünü böyle iptal ediyor ve sayfada **ateş** görünüyordu; doğrusu psişiktir.

Düzeltme, Faz 3'ün bir ölçütünü yanlış tarafa düşürdü. `gerçekBüyüListesiMi` bir listede "gerçek büyü" aramak için `Level` **ve** `SpellSchool` alanlarının dolu olmasını istiyordu. Dört Element Ekolü disiplinleri `data "Level" ""` yazar — Ki puanı harcarlar, büyü hanesi değil — ve düzeltmeden sonra ölçütü geçmez oldular; alt sınıfın büyü kabiliyeti `İrfan`'dan `null`'a düştü.

**Ölçütten seviye şartı kaldırıldı; okul şartı kaldı.** Bir büyü okulu, kabiliyetin değil büyünün özelliğidir: Keşiş'in Sabırlı Savunma ve Rüzgâr Adımı kabiliyetleri büyü listesinde durur ama okulları yoktur, disiplinlerin ise vardır. Oyun ayrıca Dört Element Ekolü'nün büyü kabiliyetini açıkça İrfan olarak beyan eder ve disiplinlerin kurtarma zorluğu İrfan'a bağlıdır — bu, Barbar'ın taşıdığı temizlenmemiş `SpellCastingAbility` değerinden farklı olarak gerçektir.

Disiplinlerin kendileri büyü koleksiyonuna girmez; `IsSpell` bayrağı taşımadıkları için karar 58 uyarınca sınıf yetenekleridir.

---

## 62. Kurtarma sonucu ve ek kural şemaya girer

Büyü sayfası "Kurtarma Atışı: Çeviklik" deyip orada duruyordu. Yarım bilgidir: başarılı kurtarma bazen etkiyi tamamen engeller, bazen hasarı yarıya indirir ve okuyucu hangisi olduğunu göremez.

İki kaynak `TooltipExtraTexts.lsx` üzerinden çözülür — Faz 5a'nın "okundu, gerek çıkmadı" dediği dosya, sayfalar yazılırken gerekli oldu:

- **`kurtarmaBaşarısı`** — `TooltipOnSave` alanı bu tablonun `UUID`'sini taşır. Kurtarma atışı olan 95 büyünün 27'sinde dolu; beş metin aralarında paylaşılır. Kalan 68'de başarı etkiyi tamamen engeller ve alan `null` kalır.
- **`ekKural`** — `ExtraDescription`, oyunun tooltip'inde ana açıklamanın altında duran not: "Bu büyüyü Susturulmuşken de yapabilirsin", "Bu etki Zırhsız Savunma ile istiflenmez". 43 büyüde dolu ve yer tutucu taşıyabildiği için tooltip çözücüsünden geçer.

Aynı geçişte iki terim düzeltildi: `kurtarmaZarı` alanı **`kurtarmaAtışı`** oldu (oyunun terimi Kurtarma Atışı'dır, karar 56), ve `menzil`in boş değeri "Kendine" yerine oyunun dediği **"Kendin"** oldu.

`bileşen` enum'undan `malzeme` silindi: BG3 malzeme bileşenini kaldırmıştır ve değer hiçbir kayıtta üretilmiyordu — `uzun-hazırlık` ile aynı gerekçe.

---

## 63. Sınıf hareketleri: ad, kapsam ve sahiplik

Karar 58 bu kayıtları büyü koleksiyonunun dışına almıştı; bu karar nereye gittiklerini söyler.

### Ad oyunun sözlüğünden

Oyun bunlara **"Class Actions" → Sınıf Hareketleri** der; "Class Features" ise **Sınıf Özellikleri**'dir ve pasifleri karşılar. 182 kaydın hepsi aksiyon harcayan aktif hareketlerdir, dolayısıyla ilki doğrudur.

`yetenek` kullanılamazdı — karar 36'dan beri Skill'i karşılıyor. `hareketler` de kullanılamazdı: `hareket` büyü bileşeni enum değerimizdir (`sözel` / `hareket`) ve aynı kod tabanında iki anlama gelirdi.

### Kapsam: sınıf kaynaklılar

Sahibi bir sınıfa ya da alt sınıfa çözülemeyen kayıt alınmaz. Dışarıda kalan 9 kaydın sekizi gerçekten sınıf kaynaklı değil: beş ejderdoğan nefesi **ırktan**, iki Hücum hareketi **marifetten**, Astral Kültür yine ırktan gelir. Dokuzuncusu — Kutsal Eller: Güçlü Şifa — yalnızca Minthara'nın NPC listesinde geçiyor ve oyuncuya bağlanamıyor; bilinen bir boşluktur ve üretici her çalıştırmada adıyla raporlar.

### Sahiplik üç yoldan aranır

İlk iki yol büyü üreticisinden gelir: ilerlemenin listeyi çağırması, ve liste adının sınıf adını içermesi. **Üçüncüsü pasif zinciridir ve bu fazda eklendi:** ilerleme bir pasif seçtirir ya da ekler, pasif de hareketi `UnlockSpell(...)` ile açar.

Üçüncü yol olmadan 15 hareket sahipsiz kalıyordu ve aralarında **Savaş Ustası manevralarının tamamı** vardı — Dövüşçü'nün en önemli seçimi. Gizli Saldırı, Pervasız Saldırı ve Akın Kıran da aynı yoldan geldi.

Sahiplik **alt sınıf çözünürlüğünde** tutulur. Veri o ayrımı taşıyor (Dört Element Ekolü 18, Spor Kümesi 12, Yıldız Kümesi 12) ve Keşiş başlığı altında eritilirse hangisinin hangi ekole ait olduğu kaybolur. Bu, büyülerin tersidir: büyü sınıf düzeyinde listelenir çünkü sınıf sayfası zaten alt sınıflarını gösterir.

### Detay sayfası yok

Tanrılarla aynı gerekçe (karar 55): kayıt ad, açıklama, kaynak ve kullanım süresinden ibarettir. 364 ince sayfa üretmek yerine hepsi sahibine göre gruplanmış tek sayfada durur ve her kaydın **ilk görünüşü** bir çapa taşır — 182 kayıt 209 kez görünür, çünkü bir hareket birden fazla sahibin altında olabilir.

`artıEksi` de taşımazlar. 182 kayda yorum yazmak Faz 8'in yükünü ikiye katlar ve söylenecek şey sınıf sayfasında zaten söylenmiş olur.

### Okuma katmanı ayrıldı

İki üretici aynı kaynağı okur: dokuz stats dosyası, büyü listeleri, varyant birleştirmesi, sahiplik eşlemesi. Faz 2'de tooltip mantığı iki üreticide kopyalanmıştı ve **her kopyada ayrı bir hata** doğmuştu; o ders `büyüVerisi.mjs`'in varlık sebebidir.

Ayırma bir yan kazanç getirdi: pasif yolu artık büyülere de uygulanıyor ve **16 büyü kaydının sınıf listesi düzeldi.** Sehhar'ın `PactOfTheTome` ile aldığı bazbüyüler, Kolcu'nun Gözde Düşman seçenekleri (Kutsal Alev, İsabetli Vuruş) ve Ejder Kökenli'nin ata rengine göre verdiği bedava büyüler (Agathys Zırhı, Tasha'nın Çirkin Kahkahası, Yağ) önceden hiçbir sınıfa bağlı görünmüyordu.

---

## 64. Metin, onu okuyacak kişiye göre yazılır

Faz 5f'in gözden geçirmesi tek bir kusuru defalarca buldu: metinler **geliştiriciye** yazılmıştı. Ana sayfa girişi veri hattını anlatıyordu ("mekanik veri oyunun kendi dosyalarından üretilir"), bölüm kartları site mekaniğini ("filtreler seviyeye, okula… göre süzer"), geçmiş sayfası "oyunun dosyalarında tanımlı ama hiçbir betikte kaydı yok" diyordu. Hiçbiri yanlış değildi; hepsi yanlış okuyucuya söylenmişti.

Kural: oyundan gelmeyen her metin, **rehbere oyunu öğrenmeye gelen kişi** için yazılır. Uydurma, eksik ya da bağlama göre gereksiz ayrıntı taşıyan metin yazılmaz.

### Kart özeti bölüm girişinden ayrıdır

Kusurun yapısal kaynağı aynı metnin iki bağlamda kullanılmasıydı. Ana sayfadaki kartın işi konuyu **bir cümlede tanıtmak**, bölüm sayfasının girişinin işi **ayrıntı vermektir**. Bölümler artık `kartÖzeti` ve `giriş` alanlarını ayrı taşır.

Sayılar metne elle yazılmaz; koleksiyondan gelir. Aynı sayının iki metinde tekrarlanması, birinin eskimesi demektir.

### Yayın durumu ve sürüm rehberde yazmaz

"Şu bölümler yayında, şunlar eklenecek" cümlesi rehbere gelen kişiye bir şey söylemez — ne olduğunu zaten görür — ve her bölüm eklendiğinde eskir. Hedeflenen oyun sürümü de öyle: BG3 artık içerik değiştiren güncelleme almıyor, rehber her zaman en son sürümü hedefler ve oyuncunun eski sürüme dönme imkânı yok. Sürüm bilgisi gerekirse kendi sayfasını alır.

---

## 65. Oyunun kendi metnindeki kusurlar ayırt edilir

Rehberdeki her bozukluk bizim değildir. Faz 5f iki kusuru oyunun kendi Türkçe yerelleştirmesinde buldu:

**Etiket sınırında kaybolan boşluk.** `…Tooltip="Target_Haste">Hızlandır</LSTag>ve` — etiket silinince "Hızlandırve" çıkıyor. Sözlükte 41 yerde var, içerik kayıtlarımıza ikisi giriyor. Çözücü artık iki yanı da harfse araya boşluk koyuyor: kural dardır ve yalnızca oyunun metninin bozuk olduğu yerde çalışır.

**Tek paragrafta çoklu seçenek.** Derin Pakt üç paktı tek cümle dizisinde anlatıyor, oysa oyuncu birini seçer. Bütün içerikte tek kayıt. **Bölme gösterimde yapılır, veride değil** — kayıt oyunun metnini bozulmadan taşır ve `metinDenetimi` onu tanımaya devam eder.

Ayrım şu: oyunun metni otoritedir ama onun dizgi hatası okuyucuya bizim hatamız gibi görünür. Düzeltme yapıldığında **nerede ve neden** yapıldığı yazılır, kapsamı ölçülür ve dar tutulur.

---

## 66. Metin içi bağ oyunun etiketinden kurulur

Açıklamaların içinde geçen büyü adları tıklanabilir olmalıydı. Ada bakarak eşleştirme karar 57'de zaten reddedilmişti; Faz 5f bunun neden doğru olduğunu somut olarak gösterdi:

> Derin Pakt açıklamasında **"Hızlandır"** yazıyor. Aynı büyünün kayıttaki adı **"İvmelen"**.

Oyunun kendi metni iki yerde iki farklı ad kullanıyor. Ada bakan yöntem bu bağı ya hiç kuramaz ya da yanlış kurardı.

Bağ, oyunun `<LSTag Type="Spell" Tooltip="Target_Haste">` etiketinden kurulur. `çeviriDeposu` etiketin taşıdığı stats adını ve kapsadığı görünen sözcüğü birlikte saklar; üretici stats adını kayda çevirir, bileşen o sözcüğü metinde bulup sarar. Aranan şey etiketin kapsadığı metnin ta kendisidir — ad araması değildir.

---

## 67. Süzgeç ortak bileşendir

Büyü listesinin süzgeci marifet ve tanrı sayfalarına da gerekiyordu. Kopyalamak Faz 2'nin tooltip dersini tekrarlamak olurdu — aynı mantığın her kopyasında ayrı bir hata doğmuştu.

`Süzgeç.astro` tektir; **eksenler veri olarak verilir.** Sözleşme iki taraflıdır: sayfa her süzülebilir öğeye `data-süzgeç` sınıfını, her eksen için `data-<eksen>` özniteliğini ve aranabilir metni `data-ara` içinde küçük harfle yazar; bileşen süzmeyi, aramayı, katlamayı ve adres eşitlemesini üstlenir.

Taşıma bir hata ortaya çıkardı ve kaydedilmeye değer: **betik bileşenin durduğu yerde çalışır, yani listenin üstünde.** Eski süzgeç sayfanın sonundaydı ve sorun yoktu; ortak bileşende `querySelectorAll` hiçbir kart bulamadı ve süzgeç sessizce "0 sonuç" dedi. Kurulum artık DOM hazır olana kadar bekliyor.

---

## 68. Hikâyeye özgü kayıt soy zincirinden çıkarılır

Vampir, oyunun verisinde Yüce Elf'in çocuğudur ve rehberde `ırklar/elf/yüce-elf/vampir` adresinde, künyesinde "Irk: Yüce Elf" satırıyla duruyordu. Bu **yanlış bir genelleme öğretiyor**: Astarion vampir olmadan önce Yüce Elf'ti, ama bundan her vampirin Yüce Elf olduğu çıkmaz.

Kayıt kök düzeye çıkarıldı. Zincir **yalnızca çıktıda** kopar — `üstIrk` alanı `null` yazılır, ham veri olduğu gibi okunmaya devam eder ve hem ikon yolu hem `hikâyeyeÖzgüMü` ondan hesaplanır. Kimlik de değişmez: dosya `elf-yüce-elf-vampir.json` olarak kalır ve oyunun gerçek soyağacını taşır; kimlik hiçbir yerde görünmez, adresi `adresParçası` kurar.

Bunun bir bedeli var ve bilinerek ödendi: üretici, oyunun söylemediği bir şeyi yazmış olur. Kabul edilebilir olmasının sebebi kuralın **dar ve ölçülü** olması — ölçüt `hikâyeyeÖzgü` alanının kendisidir ve bugün tek bir kaydı kapsar.

Zincir koptuğu için `IrkSayfası`'ndaki "hikâyeye özgü çocuklar" bölümü ölü koda döndü ve silindi: `üstIrk` dolu olan bir kayıt artık hikâyeye özgü olamaz.

### Yaratık türü oyunun kendi alanından gelir

Kopan zincirin yerine ne yazılacağı soruldu ve **hiçbir şey uydurulmaması** seçildi. Oyun ayrımı zaten yapıyor: `DisplayTypeUUID` başka bir `Race` düğümüne işaret eder ve ilerleme tablosu olan 41 kaydın 40'ı `Humanoid`, yalnızca `UndeadHighElfRevealed` `Undead`'dir. Maskeli hâli (`UndeadHighElfHidden`) insansı görünür — Astarion vampirliğini gizlediği için.

`yaratıkTürü` alanı buradan üretilir ve künyede görünür. Değerler yine oyunun sözlüğünden alındı: Türkçesi **"Ölümsüz" değil "Hortlak"**. Etiket de öyle — oyunda "Yaratık Türü" diye bir ifade yok, tek karşılık **"Tür"**dür ve etiket o olarak yazıldı.

Alan yalnızca Vampir için eklenmedi; 40 ırkın hepsine değer katar ve şemanın oyunla örtüşmesini artırır.

---

## 69. Seçim listesi tek şekildir ve ırk özellikleri de onu kullanır

Irk sayfalarındaki "1 bazbüyü seç" satırı açıklamasız duruyordu. Kusur üreticide değildi: oyunun bu özellik için açıklaması **yok**, çünkü o bir kazanım değil bir seçim. Satır, hangi büyülerden seçileceğini söylemeden okuyucuya hiçbir şey vermiyordu.

Ölçüm dar bir alan gösterdi: ırk ilerlemelerinin tamamında **tek bir** `SelectSpells` listesi var — 16 bazbüyü, Yüce Elf, Yüce Yarı-Elf ve Vampir'de ortak. On altısı da büyü kayıtlarına bağlandı; bağlanamayan yok.

Seçenek şekli `seçenekListesi` adıyla **tek yere** çıkarıldı ve hem seviye kazanımları hem ırk özellikleri onu kullanıyor. İki ayrı tanım, aynı kavramın iki ayrı gösterimi demek olurdu — bu kod tabanının defalarca cezalandırdığı desen. `hedefHareket` ırklarda bugün hep `null`'dur ve bu bir eksiklik değil: seçeneğin sınıf hareketi olmadığını söyler, tıpkı seviye kayıtlarındaki gibi.

**Beşinci okuyucu kopyası da kalktı.** `ırkÜret` dokuz büyü dosyasını ve `SpellLists.lsx`'i kendi başına okuyordu; seçeneği kayda bağlamak kimliği bilmeyi gerektirdiği için (karar 57) `büyüVerisi.mjs`'e bağlandı ve yerel kopyalar silindi.

Adres tabloları yalnızca seçim taşıyan ırkta kurulur — 40 ırkın 3'ünde seçim var ve kalan 37 sayfada 224 kayıtlık koleksiyonu taramanın karşılığı yok.

---

## 70. Yetenekler kendi koleksiyonunu alır; açıklamalar arayüz sözlüğünden gelir

On sekiz yetenek rehberde yalnızca bir enum değeriydi. Seviye tablosundaki "4 yetenek seç" satırı adları sayıyor, hiçbirine gitmiyordu; oyuncunun asıl sorusu — "Sezgi ile İnceleme arasında ne fark var" — hiçbir yerde cevaplanmıyordu.

### Metin uydurulmadı çünkü oyunda vardı

Koleksiyon açılmadan önce şu tespit yapılmıştı: "oyunda yetenek açıklaması yok, metin doğrulanmış olgu olarak yazılır". **Yanlıştı.** Stats verisinde ve `.loca` sözlüğünde ada bakarak arandığı için bulunamamıştı; oysa sözlük açıklaması terimi tekrar etmiyor, bu yüzden ad araması onu bulamaz.

Açıklamalar **karakter sayfasının XAML'ındadır**: `Public/Game/GUI/Library/Tooltips.xaml`, her yetenek için bir `DataTrigger` ve içinde açıklamayı bağlayan bir `.loca` tanıtıcısı. On sekiz yeteneğin on sekizinin de, altı kabiliyetin altısının da resmî Türkçe açıklaması var.

Ders, kapsam denetiminin beşinci tekrarıdır: **veri "yok" demeden önce onu tutan dosyanın aranması gerekir.** Bu kez arama ada göre yapıldığı için başarısız oldu; dosyayı bulan şey `LSTag Tooltip="Acrobatics"` etiketinin nereye çözüldüğünü sormak oldu.

Hat bu kaynağı da okur: `oyunVerisiÇıkar` `Game.pak`'tan ve yama paketinden `Tooltips.xaml`'i çıkarır, `arayüzSözlüğü()` tanıtıcıları verir. Yama paketi temel dosyayı `Override/` altında üstyazar ve okuyucu sonra geleni tercih eder — katman kuralının XAML'daki karşılığı. Yama paketinin adı sürümle değiştiği için desenle bulunur, elle yazılmaz.

### Kabiliyet bağı da çıkarım değil

Yeteneğin hangi kabiliyete bağlı olduğu `GLO_Skillchecks.txt`'te açıkça yazar: `DB_GLO_Skillcheck_DefaultAbility("Athletics","Strength")`. Sözlükteki yetenek adları kabiliyete göre gruplanmış sırada da duruyor ve oradan çıkarmak mümkündü — yapılmadı. **Sıra veri değildir**; `RewardLevel`'ın üç faz boyunca "seviye" sanılması (karar 53) aynı türden bir çıkarımdı.

### Kimlik enum değeriyle aynıdır

Kayıt kimlikleri (`akrobasi`, `yaban-irfanı`) `yetenek` enum'unun değerleriyle birebir aynıdır. Bu bir tesadüf değil, sözleşmedir: geçmişlerin `yetenekYeterlilikleri` alanı enum tutar ve sayfa "bu yeteneği veren geçmişler" listesini **ada bakmadan** kurar.

### Sınıf listesi kayda yazılmaz

"Bu yeteneği hangi sınıflar seçebilir" bilgisi yetenek kaydında durmaz; seviye kayıtları zaten söylüyor. `seçenekListesi` `hedefYetenek` alanını kazandı (karar 69'un şekli genişledi) ve sayfa o referansı tarayarak sınıfları bulur. Alternatif — üreticinin sınıf çözümünü ikinci kez yazması — altıncı okuyucu kopyası olurdu.

---

## 71. Irk hareketleri üçüncü türdür

Ejderdoğanın nefes silahı rehberde hiçbir yere bağlanmıyordu: ırk sayfasında adı ve açıklaması vardı, sayfası yoktu, listelenmiyordu.

Ölçüm üç ayrı küme gösterdi. Irkların `AddSpells` ile verdiği **24 benzersiz kayıttan**:

- **15'i gerçek büyüdür** ve büyü koleksiyonunda zaten duruyordu — Karanlık, Peri Ateşi, Sis Sıçraması, Cehennem Mirası. Eksik olan tek şey ırk sayfasının onlara bağlanmasıydı; karar 57 vardı ama uygulanmamıştı.
- **9'u hiçbir koleksiyonda yoktu.** Dokuzunun da `Level` ve `SpellSchool` alanı boş: büyü ölçütünü karşılamıyorlar (karar 61). Hiçbiri bir sınıfa da ait değil, yani sınıf hareketi tanımına da girmiyorlar (karar 63).
- **0'ı sınıf hareketi.** İki koleksiyon gerçekten ayrışıyor.

Dokuzu `ırkHareketleri` koleksiyonunu aldı. `sınıfHareketleri`'ni "hareketler" diye genişletmek de değerlendirildi ve reddedildi: kaynak türünün kayıt türünden okunabilmesi, tek koleksiyonda bir kaynak alanı taşımaktan daha sağlam — ve karar 63'ün "sınıf hareketi sınıfa aittir" tanımı bozulmadan kalıyor.

**Sınıf hareketlerinin aksine kendi sayfaları var.** Karar 63'te 182 ince kayıt için tek liste sayfası seçilmişti; burada kayıt sayısı dokuz ve her biri kullanım süresi, tekrar kullanım kuralı, hasar türü ve veren ırklar taşıyor — sayfa dolu.

### Aynı adı taşıyan iki kayıt ayrı tutuldu

`Zone_BreathWeapon_Fire_Line` ile `_Cone`'un ikisi de "Ateş Nefesi" adını taşıyor. Kök birleştirme kuralı (aynı `using` kökü **ve** aynı gösterim adı) bunları tek kayda indirirdi; indirilmedi. Oyun ikisini kendi açıklamasında ayırıyor — biri ateş **sütunu** (Pirinç), diğeri ateş **konisi** (Altın, Kırmızı) — ve birleştirmek Pirinç Ejderdoğan seçen oyuncudan gerçek bir mekanik farkı saklardı.

Ek **yalnızca çakışan kayda** uygulanır ve iki dile birden yazılır; İngilizce adres parçası da benzersiz olmak zorundadır, yoksa iki kayıt aynı `/en/…/fire-breath` adresine düşer.

**Ek `Shape` alanından gelir, açıklama metninden değil.** Metin bu konuda güvenilir değil: Asit ve Yıldırım kayıtlarının `Shape` değeri de `Square` ama oyunun Türkçe açıklamaları onlara da "koni" diyor. Oyunun kendi metnindeki kusur, karar 65'in kapsamı.

### `tazelenme` alanı eklendi

Bölüm girişine "uzun dinlenmede tazelenirler" yazılacaktı; **veriye bakınca yanlış çıktı.** `Cooldown` alanı üç ayrı değer taşıyor: nefes silahları `OncePerShortRest`, Duergar'ın Büyüt'ü `OncePerRest`, Görünmezlik'i `OncePerCombat`, Astral Kültür'de ise alan yok. Cümle yerine alan eklendi ve künyede oyunun kendi terimleriyle gösteriliyor.

### `hasarTürleri` ortak katmana taşındı

Irk hareketleri hasar türüne ikinci okuyucu oldu. `büyüVerisi.mjs`'in sınırı "hasar üreticinin işidir" diyordu; sınır ikinci okuyucu doğunca değişti (5d'nin dersi). Taşıma şeffaf: 224 büyü kaydının hiçbiri değişmedi.

---

## Açık kalan kararlar

Aşağıdakiler henüz karara bağlanmadı ve ilgili faz başlamadan önce çözülmesi gerekir:

| Konu                                  | Ne zaman gerekli |
| ------------------------------------- | ---------------- |
| Ekran görüntüsü ve harita politikası  | Görsel fazında   |
| Başarım metinlerinin kaynağı (27)     | Faz 2'de         |
| Multiclass ilerleme kayıtlarının yeri | Faz 8'de         |

**Multiclass ilerleme kayıtları:** Oyun verisinde her sınıfın, o sınıfa multiclass ile girildiğinde uygulanan ayrı bir 1. seviye ilerlemesi var (13 kayıt, `IsMulticlass` işaretli). Şemadaki `seviyeKayıtları` bunları temsil edemiyor. Faz 8'in multiclass rehberi bu veriye ihtiyaç duyacak. Seçenek: mevcut türe bir bayrak eklemek ya da ayrı bir tür açmak. Karar Faz 8'e bırakıldı; veri o zamana kadar çıkarılmıyor. Ayrıntı `VeriŞeması.md`.
