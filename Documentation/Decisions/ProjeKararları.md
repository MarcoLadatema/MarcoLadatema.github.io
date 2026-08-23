# Proje Kararları

Baldur's Gate 3 Rehberi projesinin kuruluş kararları. Her kayıt kararı, gerekçesini ve reddedilen alternatifleri taşır.

Bu belgenin amacı, ileride "bunu neden böyle seçmiştik" sorusunun cevapsız kalmamasıdır. Bir karar değişirse **yerinde** güncellenir: başlık ve gövde yeni kararı anlatır, altına **Geçersiz kılan karar** başlığıyla eski kararın ne olduğu ve neden çöktüğü yazılır. Numaralar kaymaz, gerekçe geçmişi silinmez.

**Kayıt tarihi:** 17 Ağustos 2026

---

## Özet

| #   | Konu                 | Karar                                                                                |
| --- | -------------------- | ------------------------------------------------------------------------------------ |
| 1   | Çıktı formatı        | Astro (statik site üreteci)                                                          |
| 2   | Yerleşim             | Website projesine entegre, tek yönlü ayrılabilir                                     |
| 3   | Adres                | `/tr/oyun-rehberleri/bg3` ve `/en/game-guides/bg3`                                   |
| 4   | Depo                 | Ayrı depo açılmaz — Website deposu kullanılır                                        |
| 5   | Diller               | Türkçe + İngilizce, varsayılan Türkçe                                                |
| 6   | Terminoloji          | Oyunun resmî Türkçe yerelleştirmesi                                                  |
| 7   | Adres kimliği        | Her dil kendi dilinde slug                                                           |
| 8   | Adres karakterleri   | Türkçe karakterler korunur                                                           |
| 9   | Veri kaynağı         | Oyun dosyaları + bg3.wiki Cargo API                                                  |
| 10  | Eşya kapsamı         | Build'e etki eden her eşya                                                           |
| 11  | Büyü kapsamı         | Tam veritabanı                                                                       |
| 12  | Ek bölümler          | Irklar, Geçmişler, Multiclass, Build önerileri                                       |
| 13  | Görseller            | İkonlar oyun dosyalarından çıkarılır                                                 |
| 14  | Lisans               | Üç katmanlı fan içerik politikası, ücretsiz                                          |
| 15  | Baz sürüm            | Patch 8 içeriği / Hotfix #36                                                         |
| 16  | Standart             | Mevcut standarda web bölümleri eklendi                                               |
| 17  | TypeScript fonksiyon | `camelCase`                                                                          |
| 18  | Parantez stili       | Web tarafında K&R                                                                    |
| 19  | Klasör adlandırma    | `PascalCase` + framework istisnası                                                   |
| 20  | Rehber adresleri     | Kendi haritasında; düzen dışarıdan karşılık bilgisi kabul eder                       |
| 21  | Rehber yönlendirmesi | Tek yakalayıcı rota dosyası                                                          |
| 22  | Rehber üst adresi    | `/tr/oyun-rehberleri` liste sayfası gösterir                                          |
| 23  | Rehber yerleşimi     | Kendi kök klasörü `src/BG3/`                                                         |
| 24  | Ana siteden bağlantı | Gezinti menüsünde, tek kapı dosyası üzerinden                                        |
| 25  | Lisans bildirimi     | Alt bilgide sayfanın dilinde özet, tam metin ayrı lisans sayfasında                  |
| 26  | Çok dilli alan biçimi | Alan-öncelikli (`ad: { tr, en }`); ana site bu biçime taşınır                        |
| 27  | Başarım bölümü       | 12. içerik türü olarak eklenir, platformdan bağımsız adlandırılır                    |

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

**Gerekçe:** Patch 8 son büyük içerik güncellemesiydi ve her sınıfa birer tane olmak üzere 12 yeni alt sınıf ekledi (toplam 46 alt sınıf). Sonrasında gelenler içerik değil, save ve ilerleme hatalarını gideren teknik düzeltmelerdir. Yani içerik durağan — bir wiki projesinin en büyük riski olan "oyun dengesi sürekli değişiyor" sorunu burada yok.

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

Eklenen prop rehbere özgü değildir ve bu yüzden ana siteyi kirletmez: düzenin bugünkü gizli varsayımı olan *"her sayfa bir ana site bölümüdür"* zaten yanlıştı. Prop, o varsayımı kaldırır.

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

| Sahip | Alanlar |
| --- | --- |
| Betik | `ad`, `özet`, `ikon`, `adresParçası`, `patchSürümü` ve türe özgü mekanik alanlar (`hitZarı`, `nadirlik`, `okul`, `seviye`, `eşyaTürü`, `hasarTürü` …) |
| İnsan | `avantaj`, `dezavantaj`, `ilişkiler`, `nerede`, `nasılAlınır`, `koşullar`, `kaçırılabilir`, `bulunduğuAct` |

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

**Reddedilen:** _Alt sınıfın kendi sayfası olmaması._ En az sayfayı verirdi ama Faz 1 şeması alt sınıfı "sayfalı tür" olarak tasarlamıştı ve 46 alt sınıf tek sayfaya yığılırdı.

### İlerleme tablosu alt sınıf sayfasında birleşir

Sınıf sayfası 1–12 arası **yalnızca sınıfın** kazanımlarını gösterir. Alt sınıf sayfası ikisini tek tabloda birleştirir; sınıf ve alt sınıf kazanımları ayrı sütunlardadır.

**Gerekçe:** Alt sınıf kayıtları çok seyrektir — Başıbozuk 12 seviyede iki kazanım verir. Yalnız gösterildiğinde alt sınıf sayfası okuyucuya karakterinin tamamını anlatmaz. Birleşik tabloyla Başıbozuk oynayacak biri tek sayfada her şeyi görür.

**Bedeli:** Sınıf satırları 46 alt sınıf sayfasında tekrarlanır. Bu yalnızca üretilen HTML boyutudur; tablo aynı veriden üretildiği için bakım maliyeti yoktur.

**Reddedilen:** _Açılır kutuyla alt sınıf seçici._ Tek ekranda toplardı ama istemci JavaScript'i gerektirirdi — site tamamen statiktir — ve alt sınıfların paylaşılabilir kendi adresi olmazdı.

### Adres parçaları konumun içinde taşınır

`rehberKonumYolu` saf bir fonksiyondur ve içerik koleksiyonuna bakmaz. Kayıtların adres parçaları `getStaticPaths` sırasında okunup konum nesnesine gömülür. Böylece dil değiştirme bağlantısı ve `hreflang` etiketleri içerik erişimi gerektirmeden hesaplanır.

---

## Açık kalan kararlar

Aşağıdakiler henüz karara bağlanmadı ve ilgili faz başlamadan önce çözülmesi gerekir:

| Konu                                     | Ne zaman gerekli |
| ---------------------------------------- | ---------------- |
| Ekran görüntüsü ve harita politikası     | Görsel fazında   |
| Başarım metinlerinin kaynağı (27)        | Faz 2'de         |
| Multiclass ilerleme kayıtlarının yeri    | Faz 8'de         |

**Multiclass ilerleme kayıtları:** Oyun verisinde her sınıfın, o sınıfa multiclass ile girildiğinde uygulanan ayrı bir 1. seviye ilerlemesi var (13 kayıt, `IsMulticlass` işaretli). Şemadaki `seviyeKayıtları` bunları temsil edemiyor. Faz 8'in multiclass rehberi bu veriye ihtiyaç duyacak. Seçenek: mevcut türe bir bayrak eklemek ya da ayrı bir tür açmak. Karar Faz 8'e bırakıldı; veri o zamana kadar çıkarılmıyor. Ayrıntı `VeriŞeması.md`.
