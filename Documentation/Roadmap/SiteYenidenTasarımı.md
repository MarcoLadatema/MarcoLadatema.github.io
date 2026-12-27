# Site Yeniden Tasarımı

marcoladatema.com kişisel markanın web’deki yüzüdür. Site arama motorlarında indekslenmeden önce adres düzeni, ana sayfa, Projeler bölümü ve proje detayları yeniden tasarlanır. Bu belge ana sitenin faz planıdır. BG3 rehberinin faz planı `YolHaritası.md` dosyasındadır.

**Kayıt tarihi:** 5 Aralık 2026

Kararlar 4–5 Aralık 2026’da kullanıcı tarafından verildi. Doğrulanacak adlar ve araştırma gerektiren konular belgenin sonunda kayıtlıdır.

---

## Faz kuralları

- Bir faz, **tamamlanma koşulu** karşılanınca kapanır. O faza ait `TODO` ve `FIXME` etiketleri kapanışta çözülmüş olmalıdır. Etiketler bu belgedeki faza atıf verir.
- Faza başlamadan önce bağımlılıkları karşılanır. Ana site fazları `S` önekiyle anılır.
- S1, S2 ve S4, bağımlılıkları karşılandığında ve birbirinden bağımsız dosyalara dokundukları ölçüde paralel yürüyebilir. S4, S2 tamamlandıktan sonra başlar.

---

## Faz genel görünümü

| Faz | Ad | Bağımlılık | Çıktı |
| --- | --- | --- | --- |
| S0 | Veri ve adres altyapısı | — | Yeni proje şeması, adresler ve kategori iskeleti |
| S1 | Projeler ve kategori sayfaları | S0 | Gruplu liste, süzgeçler ve kategori sayfaları |
| S2 | Proje detay sayfası | S0 | Yeni detay blokları ve iki dilli Markdown açıklamalar |
| S3 | Ana sayfa ve Hakkımda | S0, S1 ve S2’nin ilgili kart ve kutu parçaları | İş odaklı ana sayfa ve ayrı Hakkımda sayfası |
| S4 | Obakent | S0, S2 | Proje kaydı ve detay sayfasında oynanabilir oyun |
| S5 | Rehberin yeni adresi | S0 | Projeler altında BG3 rehberi ve sayım bağlantısı |

---

## Durum (27 Aralık 2026)

Ana sayfa kesit bina, Projeler binanın cephesi, proje sayfası eşya çantasıdır (karar 64). Taslaklar ve görselleri çizen betikler marka deposunda, `Documentation/SiteTasarımları/2026-12-26/Taslaklar3/` altındadır.

- **S0:** Tamam (karar 63 ve öncesi). Adları değişebilecekler: kategori değerleri (`oyun-rehberi`, `unity-paketi`, `mod`), alan adları `çantaBölmeleri`, `temelProje`, `karşılaştırma`, `edinmeNotu`, `projeAçıklamaları` ve bileşen adları (`src/components/World/`, `src/components/Projects/`).
- **S1, S2, S3:** Kodlandı. Derleme geçti, ana sitede kırık bağlantı ve yatay taşma yok; süzgeç, arama, fotoğraf büyütme, karşılaştırma kolu ve oyunun açılması tıklanarak denendi. İki bağımsız eleştirinin küçük maddeleri işlendi.
  - **Yapılmadı:** gerçek telefon ve ekran okuyucu denemesi, tanıtım videosu (kaydı olan proje yok), Obakent’in ileri çağ ve savaş kareleri.
- **S4:** Oyun proje sayfasındaki el konsolunda **Başlat** ile yükleniyor, ana sayfadaki televizyonlu oda çantaya açılıyor. Kalan: gerçek telefonda deneme.
- **S5’e kalanlar:** Rehber henüz proje kaydı değil. Penceresini `RehberKartı.astro` çiziyor, ana sayfadaki kapı rehberin bugünkü adresine gidiyor, rehber sayısı özette yok.

### Yeni çizim isteyen iyileştirmeler

- Telefonda çanta kapağındaki kutunun sağ alt köşesi kadrajdan taşıyor.
- Kapaklar üç ayrı teknikte (resim, kesme kâğıt, keçe); tek elden çıkmış gibi yenilenebilir.
- Şapka “rol” anlamını Türkçede vermiyor, yerine yaka kartı çizilebilir. Takvim yaprağına gerçek tarih basılabilir.
- Logo arması menüdeki küçük boyda okunmuyor; sade bir küçük sürüm gerekiyor.
- Projeler pencereleri 420 piksel genişliğinde; yoğun ekranlı telefonda bulanık büyüyor. En az 1000 piksel yeniden çizilmeli.
- Çantanın sağ çerçevesinde açık renkli bir yama, ana sayfa direklerinde ince dikey bir çizgi var.

### İçerik ilkeleri

- Site “açık kaynak” demez ve kaynak kodu düğmesi koymaz. Kodu görebilmek kullanma izni değildir. `kaynak-kodu` eylemi şemadan kalktı.
- Sahnenin üstündeki yazı sahneyle sınırlıdır: kâğıt, pano, tabela ve kapak ekranla küçüldüğü için yazının `rem` alt sınırı bir de `cqw` üst sınırı alır. Bina 2000 pikselde büyümeyi bırakır.
- Üretilen görsel yalnız kapak ya da illüstrasyondur; oyundan kareler bölümüne yalnız gerçek oyun görüntüsü girer.
- Bir dilde yayımlanmış yazı yokken blogun o dilde sayfası üretilmez ve menüde yeri olmaz; `taslak` alanı kalkan ilk yazıyla geri gelir. Açılmamış sosyal medya hesabı `hazır: false` ile kayıtta bekler, sayfada görünmez.
- Blog yazısının kapağı `kapak` alanındadır ve açıklaması sayfada görünür. Yazıdaki resim paragrafının hemen altındaki italik paragraf resim altı yazısıdır; aynı paragraftaki iki resim yan yana, telefonda alt alta durur. Üretilmiş resmin altında öyle olduğu yazar.

### Açık kalanlar

- **Denenmeyenler:** Gerçek telefon, Safari, Firefox ve ekran okuyucu.
- **Telefonda süzgeç:** Süzgeç seçilince sonuç başlığı ekranın altında kalabiliyor.
- **Tür denetimi:** Projede TypeScript kurulu değil, türler yalnız derlemede görülen kadar denetleniyor.

- **Başlangıç tarihleri:** Yalnız Obakent (deposunun ilk günü) ve Kurokos (jam’in ilk günü) dolu; ötekiler boş ve sayfada görünmüyor.

---

## Adres düzeni

- Türkçe karakterler adreste kalır. Kök adres dile göre `/tr/` veya `/en/` adresine yönlendirir. İç adresler eğik çizgiyle biter. Ana sitede bu düzen kuruldu; rehberde S5’e kalır.
- Ana menüdeki **Oyun Rehberleri** başlığı S5’te kalkar. Oyun rehberleri, Projeler altında bir kategoridir. Kategori ve proje adresleri `/tr/projeler/<kategori>/` ve `/tr/projeler/<kategori>/<proje>/` biçimindedir.
- BG3’ün `/tr/projeler/oyun-rehberleri/bg3/` adresi standart proje tanıtım sayfasıdır. Rehber içeriği doğrudan bu adresin altına gelir. Örneğin büyüler `/tr/projeler/oyun-rehberleri/bg3/büyüler/` adresindedir. Ayrı bir `/rehber/` kademesi yoktur.
- Hakkımda sayfasının adresleri `/tr/hakkımda/` ve `/en/about/` olur.
- Web kuralı gereği eski adreslere yönlendirme eklenmez. Site henüz indekslenmediği için geçişin bedeli düşük görülüyor.

Kategori adresleri çoğuldur.

| Türkçe | İngilizce |
| --- | --- |
| `oyunlar` | `games` |
| `oyun-rehberleri` | `game-guides` |
| `uygulamalar` | `apps` |
| `unity-paketleri` | `unity-packages` (geçici ad, kullanıcı doğrulayacak) |
| `modlar` | `mods` |
| `cihazlar` | `devices` |

- Bugünkü **eklenti** kategorisi **Unity paketleri** ve **modlar** olarak ikiye ayrılır.
- Bilgisayar, telefon ve tarayıcı platform etiketleridir. Bir projeye birden fazla platform etiketi verilebilir.
- Yarışma işleri kendi türüne girer. Yarışma ve ödül kayıtları Başarılar’da kalır ve projeye mevcut `bağlıBaşarılar` alanıyla bağlanır.
- Cihazlar kategorisi boşken de durur. Ana sayfadaki kategori kutusu proje olduğunda gösterilir.

---

## Ana sayfa

İşler önce gelir. Bölümler kompakt tutulur ve şu sırayla gösterilir.

1. **Karşılama.** Altında ince bir sayısal özet şeridi yer alır.
2. **Öne çıkanlar.** Öne çıkma sırası alanı (ad seçilecek) dolu projeler bu alana göre sıralanır. `src/pages/[dil]/index.astro` içindeki `steady-study` ve `ders-takip` adlarından oluşan sabit liste kalkar.
3. **Hemen dene.** Tarayıcıda oynanan Obakent’e yer verilir.
4. **Şu an çalıştıklarım.** Son güncelleme tarihi alanı (ad seçilecek) bu bölümü besler. Öne çıkan bir proje burada tekrar gösterilmez.
5. **Türe göre gruplar.** Her dolu kategori için bir kutu gösterilir. Kutuda kategori adı, ikon, proje sayısı ve kategori sayfasına bağlantı bulunur.
6. **Son gelişmeler.** Kısa zaman çizelgesine Başarılar’daki son kayıtlar da girer.
7. **Hakkımda.** Tek paragraf ve ayrı sayfadaki tam hikâyeye giden **İlerisi** bağlantısı yer alır. İki dilli taslağı Claude, kullanıcının bugünkü cümlelerini koruyarak yazar. Kullanıcı taslağı düzeltir ve onaylar.
8. **İletişime geç.**

Sayısal özet içerikten otomatik hesaplanır. Eşiğin altındaki rakam gizlenir.

| Rakam | Gösterim eşiği |
| --- | --- |
| Proje sayısı | 5 |
| Başarı sayısı | 3 |
| Rehber içeriği | İçerik türü başına 50 |

Rehber içeriği şeritte tek toplam olarak görünür. Türe göre döküm Oyun Rehberleri kategori kutusunda ve kategori sayfasında yer alır. Ayrılabilirlik kuralı gereği rehberin kendi sayımını `src/BG3/anaSiteBağlantısı.ts` üzerinden sunması önerildi. Sayımın bu kapıdan nasıl verileceği uygulamada netleşir.

---

## Projeler ve kategori sayfaları

- Projeler açılışta kategori başlıkları altında gruplanır. Her başlık kendi kategori sayfasına bağlanır. Süzgeç veya arama kullanıldığında eşleşmeler tek düz listede gösterilir.
- Tür, platform ve durum süzgeçleri, sıralama ve arama kutusu yer alır. Statik sitede aramanın nasıl yapılacağı araştırılır.
- Varsayılan sırada son güncellenen proje önce gelir. Sıra, proje kaydındaki son güncelleme tarihinden (ad seçilecek) hesaplanır.
- Kartın tamamı detay sayfasına açılır. Karttaki **Oyna**, **İndir**, **Mağaza** ve **Rehberi aç** eylemleri ayrı çalışır. Kart yapısı bağlantıları iç içe geçirmeden kurulur.
- Kartlarda durum, platform ve teknoloji etiketleri görünür.
- Kategori sayfasında tanıtım yazısı, proje listesi, ilgili başarılar ve ilgili blog yazıları bulunur.

## Proje detay sayfası

- Ad, kısa açıklama, tür ve durum etiketleri, bağlı ödüller, yakınlaştırılabilir galeri ve uzun açıklama korunur.
- Eylem düğmeleri kartlarla aynı veriden gelir.
- Bilgi kutusunda platformlar, teknolojiler, başlangıç tarihi, son güncelleme tarihi ve projedeki rol gösterilir.
- İlgili içerikte bağlı blog yazıları ve bütün bağlı başarılar gösterilir. Bugünkü sayfa bağlı başarılardan yalnızca **ödül** türünü gösteriyor. Blog–proje bağı şemaya eklenir.
- Video eklenir. Uzun açıklama her proje için Türkçe ve İngilizce `.md` dosyalarına geçer.
- Tarayıcı oyunları sayfaya gömülür. Oyun **Oyna** düğmesine basıldığında yüklenir ve tam ekran düğmesi sunar. Obakent şu anda `https://marcoladatema.com/obakent/` adresinde ayrı bir depodan yayında. Obakent’in proje kaydı ve detay sayfası gömme işiyle birlikte açılır.

---

## S0 — Veri ve adres altyapısı

**Amaç.** Yeni sayfaların kullanacağı proje verisini ve adresleri kurmak.

**Kapsam**

- Uygulamaya başlamadan önce yeni alan adları için kullanıcıya aday listesi sunulur.
- Şema yeni kategori listesine geçer. Platformlar, teknolojiler, başlangıç ve son güncelleme tarihleri (ad seçilecek), öne çıkma sırası (ad seçilecek), eylem bağlantıları, video ve rol için alanlar eklenir. Blog–proje bağı şemaya girer.
- Mevcut dokuz proje kaydı yeni şemaya taşınır.
- Adres haritasına kategori segmentleri eklenir. Yeni proje rotaları, kategori sayfası iskeleti ve iki dilde Hakkımda adresi kurulur.

**Bağımlılık.** Yok.

**Tamamlanma koşulu.** Derleme geçer. Dokuz proje yeni kategori adreslerinde üretilir ve eski düz proje adresleri üretilmez. Her projenin canonical, `hreflang` ve sitemap adresleri yeni adres düzeniyle tutarlıdır.

## S1 — Projeler ve kategori sayfaları

**Amaç.** Projeleri türe göre keşfetmeyi ve ölçütlere göre bulmayı sağlamak.

**Kapsam**

- Kategori başlıkları altında gruplu proje listesi, tür/platform/durum süzgeçleri, sıralama ve araştırma sonucunda seçilecek yöntemle arama kutusu yapılır.
- Proje kartlarına detay bağlantısı, eylem düğmeleri ve durum, platform, teknoloji etiketleri eklenir. Kategori renginin satır içi `style` kullanımı `ProjelerBölümü.astro` dosyasında giderilir.
- Kategori sayfalarına tanıtım yazısı, projeler, ilgili başarılar ve ilgili blog yazıları yerleştirilir.

**Bağımlılık.** S0.

**Tamamlanma koşulu.** Açılıştaki gruplar kategori sayfalarına bağlanır ve projeler varsayılan olarak son güncellenen önce gösterilir. Süzgeç ya da arama çalıştığında eşleşmeler tek listeye iner. Kartın detay bağlantısı ile eylem düğmeleri ayrı çalışır. Kategori sayfaları ilgili kayıtları gösterir.

## S2 — Proje detay sayfası

**Amaç.** Her projeyi tanıtan ve kullanıcının ilgili eyleme geçebildiği bir detay sayfası sunmak.

**Kapsam**

- Mevcut tanıtım blokları, ödüller ve yakınlaştırılabilir galeri korunur. Kategori renginin satır içi `style` kullanımı `ProjeDetayı.astro` dosyasında giderilir.
- Eylem düğmeleri, bilgi kutusu, ilgili içerik ve video eklenir.
- Uzun açıklamalar iki dilli Markdown dosyalarına taşınır.

**Bağımlılık.** S0.

**Tamamlanma koşulu.** Detay sayfaları iki dilde Markdown açıklamayı ve mevcut tanıtım bloklarını gösterir. Kayıtta bulunan eylemler karttaki veriden gelir. Bilgi kutusu, video, bağlı blog yazıları ve ödül dışındaki türler dâhil bütün bağlı başarılar mevcut verilerle doğrulanır.

## S3 — Ana sayfa ve Hakkımda

**Amaç.** Ana sayfada işleri öne almak ve tam kişisel hikâyeyi ayrı bir sayfada sunmak.

**Kapsam**

- Ana sayfanın sekiz bölümü belirlenen sırayla kurulur. Sayısal özet içerikten hesaplanır. Rehber rakamı S5’te bağlanır.
- Öne çıkanlar ve Şu an çalıştıklarım proje kayıtlarından beslenir. Türe göre gruplar kategori kutuları olarak gösterilir. Son gelişmelere Başarılar’daki son kayıtlar eklenir.
- **Hemen dene** alanı hazırlanır. Obakent’in kaydı ve oynanabilir sayfası S4’te açılır.
- Kullanıcının onayladığı iki dilli kısa Hakkımda metni ve **İlerisi** bağlantısı ana sayfaya eklenir. Tam metin ayrı sayfada iki dilde yayınlanır.

**Bağımlılık.** S0. S1 ve S2’nin ilgili kart ve kutu parçaları kullanılır.

**Tamamlanma koşulu.** Ana sayfa belirlenen sırayı izler. Hazır içerikler eşiklere göre sayılır, öne çıkan projeler çalışma listesinde tekrarlanmaz ve boş Cihazlar kutusu gizlenir. **İlerisi** her dilde tam Hakkımda sayfasına gider. Obakent bağlantısı S4’te, rehber rakamı S5’te doğrulanır.

## S4 — Obakent

**Amaç.** Obakent’i Projeler’de tanıtmak ve detay sayfasından tarayıcıda oynatmak.

**Kapsam**

- Oyunlar kategorisinde Obakent’in proje kaydı ve detay sayfası açılır. Ana sayfadaki **Hemen dene** alanı bu projeye bağlanır.
- Ayrı depodan yayınlanan oyun sayfaya gömülür. **Oyna** ile yükleme ve tam ekran düğmesi eklenir.
- Oyun mobilde ve küçük alanda denenir.

**Bağımlılık.** S0 ve S2.

**Tamamlanma koşulu.** Obakent projesi iki dilde açılır ve **Hemen dene** bağlantısı çalışır. Oyun **Oyna** seçilince yüklenir ve tam ekran düğmesi çalışır. Mobil ve küçük alan denemelerinin sonucu kaydedilir.

## S5 — Rehberin yeni adresi

**Amaç.** BG3 rehberini Projeler altındaki yeni köke taşımak ve ayrılabilirliğini korumak.

**Kapsam**

- İş `bg3/rehber` dalında, `main` bu dala birleştirildikten sonra yürütülür. Bilinen tek çatışma `src/BG3/Components/BüyüListesi.astro` dosyasındadır.
- Rehberin adres haritası BG3 proje köküne bağlanır. Rehber bağlantılarına sondaki eğik çizgi eklenir ve ana menüdeki Oyun Rehberleri başlığı kaldırılır.
- Rehberin sayımı kendi kapısından verilir. Ana sayfadaki toplam ve kategori kutusu ile kategori sayfasındaki tür dökümleri bağlanır.
- Adres geçişi, rehberin ayrı depoya taşınma planıyla birlikte ele alınır.
- Rehberin 27 Aralık 2026 denetiminde bulunan görünüm kusurları bu fazda düzeltilir:
  - 600 piksel ve altında kabiliyet ve seviye tablolarının sağı görünmüyor, yana kaydığını gösteren bir işaret yok.
  - Giriş kartı 320 pikselde 23 piksel taşıyor, 390 pikselde üç sütuna sıkışıyor.
  - Büyüler sayfası telefonda yaklaşık 49 ekran; başa dönme ya da harfe atlama yok.
  - 961 pikselde menüdeki üç başlık iki satıra bölünüyor.
  - Başlıkla altındaki yazı ya da kart arasında boşluk yok, bazı etiketler 11,2 piksel. İstenen 600 kalınlığı yüklü olmadığı için kalın yazılar yapay görünüyor.
  - Açık temada hane sayılarının karşıtlığı 4,1. İçeriğe atlama bağlantısı yalnız ana sitede var.

**Bağımlılık.** S0 ve `main` dalının `bg3/rehber` dalına birleştirilmesi.

**Tamamlanma koşulu.** İki dilde BG3 proje tanıtımı ve altındaki rehber sayfaları yeni adreslerinden açılır. Rehber bağlantıları eğik çizgiyle biter ve ana menüde ayrı rehber başlığı bulunmaz. Sayım rehberin kapısından gelir. Yeni kök ayrı depoya geçiş planında hesaba katılır.

---

## Açık konular

- Yeni şema alanlarının ve bileşenlerin kod adlarını kullanıcı seçecek.
- İngilizce `unity-packages` adresi (geçici ad) kullanıcı tarafından doğrulanacak.
- Ana sayfadaki iki dilli Hakkımda paragrafını Claude yazacak ve kullanıcı onaylayacak. Hakkımda sayfasının tam metni de açık.
- Arama kutusu için öneri: proje kartları zaten sayfada olduğundan ad, açıklama ve etiketler tarayıcıda süzülür; rehberin büyü listesi de böyle çalışıyor (karar 59). Pagefind gibi ayrı dizin üreten bir araç on kadar proje için gereksiz; blog ve rehber içinde tam metin araması istenirse yeniden bakılır.
- Gömülü oyunun mobilde ve küçük alandaki davranışı denenecek.
- Ziyaretçi davranışı ve adres derinliğinin arama motorlarına etkisi araştırılmadı. Ana sayfadaki sıralama kararı görüşe dayanıyor.
- View Transitions, Speculation Rules, Navigation API ve URLPattern ayrı bir konu olarak sonraya bırakıldı.
