# Yol Haritası

Baldur's Gate 3 Rehberi'nin faz planı. Kararlar için `Decisions/ProjeKararları.md`, hukuki çerçeve için `Decisions/LisansPolitikası.md` belgelerine bakılır.

**Kayıt tarihi:** 17 Ağustos 2026

---

## Planlama yaklaşımı

Proje yaklaşık 2000 kayıt içeriyor. Bütün veriyi toplayıp sonra arayüz yazmak, tasarım hatalarını ancak en sonda ortaya çıkarır — o noktada 2000 kaydı yeniden biçimlendirmek gerekir.

Bunun yerine **dikey dilim** yaklaşımı uygulanır: önce tek bir içerik türü (sınıflar) uçtan uca bitirilir — veri, şema, sayfa, arayüz. Bu dilim çalıştığında desen kanıtlanmış olur ve kalan türler aynı deseni tekrarlar.

### Faz kuralları

- Bir faz, **tamamlanma koşulu** karşılanmadan kapanmaz.
- Bir faz kapanırken o faza ait tüm kod etiketleri (`TODO:` / `FIXME:`) kapatılmış olmalıdır — bu, standart §4'ün gereğidir.
- Fazlar sıralı ilerler; bağımlılığı karşılanmayan faz başlatılmaz.
- Kod etiketleri bu belgedeki faz adlarına atıf verir.

---

## Faz genel görünümü

| Faz | Ad                          | Bağımlılık | Çıktı                                        |
| --- | --------------------------- | ---------- | -------------------------------------------- |
| 0   | Kuruluş ✅                   | —          | Website içinde ayrılabilir rehber iskeleti   |
| 1   | Veri Şeması ✅               | 0          | Doğrulanmış şema tanımları                   |
| 2   | Veri Çıkarma Altyapısı ✅    | 1          | Ham oyun verisinden JSON üreten hat          |
| 3   | Dikey Dilim — Sınıflar ✅    | 2          | Uçtan uca çalışan sınıf bölümü               |
| 4   | Irklar, Geçmişler, Feat'ler | 3          | Karakter oluşturma verisi tamam              |
| 5   | Büyü Veritabanı             | 3          | 212 büyü kaydının doğrulanması ve yorumu      |
| 6   | Eşya Veritabanı             | 3          | Build'e etki eden eşyalar                    |
| 7   | Güçlendirmeler ve Origin    | 6          | Kalıcı güçlendirmeler, karaktere özel içerik |
| 8   | Yorum Katmanı               | 4, 5, 6, 7 | Multiclass rehberi ve build önerileri        |
| 9   | Görseller ve Arayüz         | 3          | İkonlar, filtre, arama                       |
| 10  | Yayın                       | Tümü       | Topluluğa açık rehber                        |

---

## Faz 0 — Kuruluş — **tamamlandı (20 Ağustos 2026)**

**Amaç:** Mevcut Website projesinin içinde, boş ama yayınlanan ve **ayrılabilirlik kuralına uyan** bir rehber iskeleti kurmak. Deploy hattı, i18n yapılandırması ve temel düzen zaten çalışıyor; bu faz onların üzerine rehberin kendi ayrık alanını açar.

**Tasarım kararları:** Bu fazın mimarisi 19 Ağustos 2026'da karara bağlandı — `ProjeKararları.md` 20 (adres haritası), 21 (tek yakalayıcı rota), 22 (üst adres liste sayfası), 23 (kök klasör). Aşağıdaki işler o kararların uygulanmasıdır.

**İşler:**

- Rehberin kök klasörünün açılması ve içinin kurulması:

  ```
  src/BG3/
  ├── Components/       rehber bileşenleri
  ├── Styles/           rehber CSS'i
  ├── şema.ts           Zod şemaları
  ├── adresHaritası.ts  rehberin dile göre adres tablosu
  ├── tr.json           rehber çevirileri
  └── en.json
  ```

- `src/content/BG3/` içerik klasörünün açılması
- `content.config.ts`'e **tek bir `import` satırı** eklenmesi — şema gövdesi ana dosyaya yazılmaz
- Tek rota dosyası: `src/pages/[dil]/[rehberler]/[...yol].astro`, tüm rehber adreslerini üretir
- `TemelDüzen` ve `Gezinti`'ye "bu sayfanın diğer dildeki karşılığı" için isteğe bağlı prop eklenmesi; verilmezse bugünkü davranış korunur (karar 20)
- Rehber listesi sayfası (`/tr/oyun-rehberleri`, `/en/game-guides`) ve BG3 ana sayfası (`/tr/oyun-rehberleri/bg3`, `/en/game-guides/bg3`)
- Alt bilgiye WotC/Larian lisans bildiriminin yerleştirilmesi — rehber sayfalarında **zorunlu**, özet biçiminde; tam metin kendi lisans sayfasında (karar 25)
- Ana siteden rehbere bağlantı verilmesi (bağlantı tek yönlüdür; ana site rehberin veri veya bileşenlerine bağımlı olmaz)

**Bağlı olduğu iş:** Slug haritası — **tamamlandı (19 Ağustos 2026)**.

**Tamamlanma koşulu:** Altı adres de yayınlanan sitede açılıyor (`/tr/oyun-rehberleri`, `/tr/oyun-rehberleri/bg3`, `/tr/oyun-rehberleri/bg3/lisans` ve İngilizce karşılıkları), dil değiştirme rehber sayfaları arasında doğru yola gidiyor, alt bilgi lisans özeti görünüyor, `main`'e push otomatik yayınlıyor.

**Ayrılabilirlik denetimi:** `src/BG3/` ve `src/content/BG3/` klasörleri ile tek rota dosyası silindiğinde, ana sitede iki dosyada ikişer satır kaldırılır: `content.config.ts` (import + koleksiyon yayılımı) ve `Gezinti.astro` (import + menü maddesi). Başka hiçbir dosyaya dokunmak gerekmiyor.

### Uygulamada olan sapmalar

- **`src/BG3/çeviri.ts` ve `src/BG3/anaSiteBağlantısı.ts` eklendi.** İskelet listesinde yoklardı. Birincisi rehberin çeviri okuyucusu, ikincisi ana sitenin rehbere açtığı tek kapıdır (karar 24).
- **Lisans bildirimi prop değil slot ile taşınıyor.** `TemelDüzen` ve `AltBilgi`, `altBilgiEki` adlı isteğe bağlı bir slot kazandı. Metin rehberin çevirisinden geldiği için ana sitenin onu görmesi gerekmiyor; slot, prop'tan daha az bilgi sızdırır. Slot adı rehbere özgü değildir — "lisans" kelimesi ana sitede hiç geçmez.
- **`src/content/BG3/bg3.json` tanıtım kaydı eklendi.** Liste sayfasının kartı buradan beslenir; koleksiyon boş kalsaydı Astro uyarı verirdi. Şema `*.json` deseniyle yalnızca kök seviyeyi tarar, böylece Faz 1'de açılacak alt klasörler bu koleksiyona karışmaz.
- **Gezinti kırılma noktası metin boyutuna bağlandı.** Menünün yedinci maddesi 1.15× boyutta taşmaya yol açıyordu; ayrıntı ve ölçümler karar 24'te.

**Faz 1'e taşınan:** `şema.ts` yalnızca tanıtım kaydının şemasını taşıyor. İçerik türlerinin şemaları dosyadaki `TODO` etiketinde işaretlendi.

---

## Faz 1 — Veri Şeması — **tamamlandı (22 Ağustos 2026)**

**Amaç:** Tüm içerik türlerinin alan listelerini tasarlamak ve Zod şemalarına dökmek. Bu, projenin en kritik fazıdır — yanlış şema, sonraki her fazı zehirler.

**İşler:**

- İçerik türlerinin alan listeleri: sınıf, alt sınıf, seviye kaydı, feat, büyü, eşya, güçlendirme, ırk, geçmiş, origin karakter, build önerisi
- Ortak alan deseninin oturtulması: _Ne / Nerede / Nasıl alınır / Koşullar / Avantaj / Dezavantaj_
- Çok dilli alan yapısı (`{ tr, en }`) ve dil başına slug alanı
- `patchSürümü` alanı — ileride hangi kayıtların yeniden doğrulanacağını belirlemek için
- Enum değerlerinin sabitlenmesi (nadirlik, act, eşya türü, okul, hasar türü)
- **"Build'e etki eder" ölçütünün yazılı kurala bağlanması** — açık karar, burada kapanır
- Her tür için elle yazılmış birkaç örnek kayıtla şemanın sınanması

**Tamamlanma koşulu:** `content.config.ts` tüm koleksiyonları tanımlıyor, her tür için en az üç örnek kayıt şemayı geçiyor, ölçüt belgesi yazılmış.

### Kapanış denetimi — 22 Ağustos 2026

| Koşul | Kanıt |
| --- | --- |
| `content.config.ts` tüm koleksiyonları tanımlıyor | Tek `import` satırı + `...rehberKoleksiyonları` yayılımı; `src/BG3/şema.ts` 13 koleksiyon dışa aktarıyor (12 tür + rehber tanıtım kaydı) |
| Her tür için en az üç örnek kayıt şemayı geçiyor | 12 klasörde toplam 38 kayıt; `npm run build` 34 sayfa, sıfır hata, sıfır uyarı |
| Ölçüt belgesi yazılmış | `Decisions/VeriŞeması.md` — dört maddelik sınama ve iki sınır noktası |

Faz 1 çıkış koşullu `TODO:` / `FIXME:` etiketi kalmadı. `.refine()` ve ilişki denetimi kasten bozularak sınandı; ikisi de doğru hatayı verip derlemeyi durdurdu.

### Fazda alınan kararlar

- **Karar 26** — çok dilli alan biçimi alan-öncelikli (`ad: { tr, en }`). Ana sitenin 8 kaydı ve 7 bileşeni bu biçime taşındı.
- **Karar 27** — başarım 12. içerik türü olarak eklendi.
- **Karar 10'un açık noktası kapandı** — "build'e etki eder" ölçütü yazılı kurala bağlandı.
- **Desen zorunlu kalıp değil, menüdür.** Türler ihtiyaç duydukları blokları seçer. Başarım `avantaj`/`dezavantaj` taşımayan tek türdür ve bu tasarımı doğrulamıştır.
- **Seviye kaydı gömülü türdür** — kendi adresi yoktur, sınıf sayfasındaki ilerleme tablosunu besler.
- **`ilişkiler` bloğu eklendi** — sinerji ve alternatif tek blokta. Türler arası atfı Zod doğrulayamadığı için `src/BG3/Scripts/ilişkiDenetimi.mjs` yazıldı.
- **`slug` alan adı kullanılamadı.** Astro içerik katmanı bu adı kaydın kimliği için ayırmış; `{ tr, en }` nesnesi verilince bütün kayıtlar aynı kimliği alıp `reference()` atıfları çöktü. Alan `adresParçası` oldu ve kısıt çatı standardı §10'a yazıldı.

**İşler listesinden sapma — `act` enum değil sayıdır.** Liste enum'ları sayarken `act`'i de anıyordu; `bulunduğuAct` `z.number().min(1).max(3)` olarak tutuldu. Act sıralı bir değerdir ve `bulunduğuAct < 2` gibi karşılaştırmalarla sıralamada kullanılacaktır; enum olsaydı her karşılaştırma dizgeden sayıya çevirmeyi gerektirirdi. Sınırlı aralık `min`/`max` ile zaten garanti altındadır ve standardın enum kuralı serbest **dizge** bırakmayı yasaklar, sayıyı değil.

### Reddedilen yaklaşımlar

- **Dil-öncelikli alan biçimi** (`tr: { ad, açıklama }`). Göç maliyeti sıfır olurdu ama bir alanın iki dilini karşılaştırmak iki blok arasında gezmeyi gerektirir; bedel 2000 kaydın doğrulaması boyunca ödenirdi.
- **Standardı mevcut koda göre düzeltmek.** Aynı sebep.
- **Rehberin standarda, ana sitenin eski biçime uyması.** Aynı depoda iki desen bırakırdı; çatı yönergesi bunu yasaklıyor.
- **Şemaları Faz 2'den sonra yazmak** veya yalnızca sınıf ailesini tasarlayıp kalanını ertelemek. Yanılma maliyeti bu aşamada 38 dosyayla sınırlı; ortak deseni doğru kurmanın tek yolu bütün türleri aynı anda görmekti.
- **`onurModuFarkı` alanı.** Hangi kayıtları etkilediği ve oyun verisinde ayrı tutulup tutulmadığı bilinmiyor; farklar şimdilik `etkiler` metninde anlatılır.
- **`yorum` alanı.** `avantaj` / `dezavantaj` ile örtüşüyordu.
- **`etiketler` alanı.** Mevcut enum'lar (nadirlik, act, okul) filtrelemeyi zaten sağlıyor.

### Faz 2'ye taşınan borç

- **Fixture'ların Türkçe metinleri bize aittir.** Karar 6 gereği oyunun `.loca` karşılıklarıyla değiştirilecek. Oyun verisine bakmadan doldurulamayan alanlar uydurulmadı; açık bir işaret taşıyor.
- **Origin ve başarım fixture'ları gerçeği yansıtmıyor.** `gale` dışındaki origin eşleşmeleri mevcut fixture kümesiyle sınırlı seçildi; başarım adları örnektir.
- **Altı şema varsayımı** oyun verisine bakılmadan yazıldı; listesi `Decisions/VeriŞeması.md` sonundadır.
- **`ilişkiDenetimi.mjs` elle çalıştırılıyor.** CI'a bağlamak ayırma izini bir dosya büyütür; karar Faz 10'a bırakıldı.

---

## Faz 2 — Veri Çıkarma Altyapısı — **tamamlandı (22 Ağustos 2026)**

**Amaç:** Oyun dosyalarından JSON üreten, tekrar çalıştırılabilir bir hat kurmak.

**Tasarım kararları:** Hattın dört belirleyici kararı 22 Ağustos 2026'da verildi — `ProjeKararları.md` karar 28: alan sahipliğiyle birleştirme, Node betiği, depo içinde gitignore'lu ham veri, sınıf ailesi + büyülerle sınırlı kapsam.

**Kapsam:** Hat 12 türün tamamında değil, **sınıf / alt sınıf / seviye kaydı ve büyüler** üzerinde kanıtlanır (karar 28d). Sınıf ailesi `.lsx` tarafını, büyüler stats tarafını temsil eder. Kalan türler Fazlar 4–7'de aynı hattı tekrarlar.

**Bağlı olduğu hazırlık:** Oyun dosyaları depoda değildir; yerel kurulumda bulunmaları gerekir. **22 Ağustos 2026'da doğrulandı** — `Shared.pak`, `Gustav.pak`, `English.pak`, `Turkish.pak`, `Icons.pak` ve `Patch8_HotFix9.pak` yerel Steam kurulumunda mevcut. `Turkish.pak`'ın varlığı karar 6'nın dayanağıydı ve teyit edildi. Geriye tek eksik LSLib kurulumudur.

**Faz 1'den devralınanlar:** Fixture'ların Türkçe metinleri, origin ve başarım kayıtlarının doğruluğu, altı şema varsayımı ve başarım metinlerinin kaynağı (karar 27) bu fazda çözülür.

**İşler:**

- LSLib / `divine.exe` kurulumu ve `.NET` sürüm uyumunun sınanması
- Gitignore satırının **veri çıkarılmadan önce** yazılması (karar 28c)
- `Shared.pak`, `Gustav.pak`, `Icons.pak` ve yerelleştirme paketlerinin çıkarımı — hotfix paketi temel paketlerin **üzerine** binmelidir, sıra belgelenir
- Stats dosyalarının çözümlenmesi — `using` miras zincirinin açılması dahil
- `.lsf` kaynaklarının `.lsx`'e dönüştürülmesi
- `english.loca` ve `turkish.loca` dosyalarının XML'e dönüştürülmesi
- Tanıtıcı (handle) eşleştirmesiyle iki dilli metin birleştirme; **karşılığı eksik tanıtıcılar raporlanır**, sessizce İngilizceye düşülmez
- Şema uyumlu JSON üreten betik; alan sahipliği birleştirmesi kasten bozularak sınanır
- Betiğin belgelenmesi — oyun güncellenirse yeniden çalıştırılabilmeli

### Fazın yaptıkları

**Araç kuruldu.** LSLib v1.20.4 (`ExportTool-v1.20.4.zip`, 5.792.327 bayt, boyutu doğrulandı) `src/BG3/Tools/` altına açıldı. `Divine.exe` `Packed/Tools/` içindedir.

**.NET 8 kurulmadı — gerekmedi.** `Divine.exe` `net8.0` hedefliyor ve makinede 6/9/10 var; varsayılan çözümleme ana sürüm sınırını geçmediği için başlangıçta reddetti. `DOTNET_ROLL_FORWARD=Major` ile çalışıyor. **Bu değişken her çağrıda zorunludur** ve betiklere gömülecektir. Çekince: derin bir kod yolu .NET 10'da kırılırsa çözüm .NET 8 Runtime kurmaktır — `Divine.exe` masaüstü bileşenleri istemediği için sade Runtime yeterlidir.

**Çıkarım yapıldı.** `Shared.pak`'tan seçmeli çıkarım (762 dosya, 11,5 MB — pak'ın tamamı 497 MB), `english.loca` ve `turkish.loca` XML'e çevrildi. `RawData/` 138 MB, `Tools/` 20 MB; ikisi de `src/BG3/.gitignore` ile sürüm kontrolü dışında ve `git status` temiz.

**Sınıf ailesinin kaynak eşlemesi çözüldü.** 12 sınıf, 46 alt sınıf, 494 seviye kaydı, 194 pasif — hepsi çözülüyor. Alan karşılıkları, üç birleştirme kuralı ve Türkçe kapsama ölçümleri `Decisions/VeriŞeması.md` içindedir.

**Karar 6 kanıtlandı.** Tanıtıcı eşleştirmesi uçtan uca çalışıyor: `Barbarian → Barbar`, `Berserker → Başıbozuk`, `Rage → Hiddet`. Sınıf verisindeki 124 tanıtıcının 124'ü Türkçe dosyada bulunuyor.

**Öngörülmemiş üç bulgu** — ayrıntı `VeriŞeması.md`'de: `Shared`/`SharedDev` ikiliği ve düzensiz bölünmesi; aynı `UUID`'de `SharedDev`'in üstyazması; her sınıfta `IsMulticlass` işaretli fazladan bir 1. seviye kaydı.

**Planda düşen adım:** `.lsf` → `.lsx` dönüşümü gereksiz çıktı; ihtiyacımız olan dosyaların hepsi zaten düz XML.

**Araç notu:** `convert-loca` biçimi dosya uzantısından anlar, `--input-format` / `--output-format` bayraklarını kabul etmez.

**Üretici betikleri yazıldı.** Dört dosya, `src/BG3/Scripts/` altında:

| Dosya | İşi |
| --- | --- |
| `oyunVerisiÇıkar.mjs` | Oyunu Steam kaydından bulur, `.pak`'lardan seçmeli çıkarır, `.loca`'yı XML'e çevirir |
| `oyunVerisi.mjs` | Ortak okuma katmanı: `.lsx` düğümleri, `.loca` sözlüğü, `using` zincirini çözen stats okuyucusu |
| `birleştirici.mjs` | Karar 28a — alan sahipliğiyle birleştirme ve kararlı alan sırası |
| `sınıfÜret.mjs` | Sınıf ailesini üretir |

**Üretim sonucu:** 12 sınıf, 46 alt sınıf, 493 seviye kaydı, 188 kazanım. `npm run build` 34 sayfa, içerik hatası yok; `ilişkiDenetimi.mjs` geçiyor.

**Tamamlanma koşulunun ikinci yarısı kanıtlandı.** `barbar.json`'a elle yorum yazılıp `hitZarı` kasten `d4` yapıldı ve betik yeniden çalıştırıldı: `avantaj`, `dezavantaj`, `özet` ve `sıra` korundu, `hitZarı` `d12`'ye düzeltildi, diğer 550 kayıt "değişmedi" olarak raporlandı. Birleştirme kararlıdır.

**Üretim sırasında bulunan ve düzeltilen dört hata** — ayrıntı `VeriŞeması.md`: aynı tablo+seviyede birden fazla ilerleme kaydı (kopyalar tekilleştirilmezse büyü yuvaları ikiye katlanıyor); "Wild Magic" adının iki alt sınıfta birden geçmesi (karar 29); `Hidden` bayrağının süzme ölçütü olarak fazla geniş olması; `.loca` metinlerindeki gömülü `LSTag` işaretlemesi.

**Büyü üreticisi yazıldı.** `src/BG3/Scripts/büyüÜret.mjs` — 212 büyü kaydı. Ölçüt, kaydın bir büyü listesinde geçmesi ve `seviye` ile `okul` taşımasıdır; varyantlar `using` zinciriyle tek kayda iner. Ayrıntı `VeriŞeması.md`.

Kapsam kararı: ad çakışmasında kimliğe okul eklenir (karar 30). Seviyesi olmayan 111 yetenek (Vahşi Suret, manevralar, Channel Divinity) Faz 5'e bırakıldı.

**Yer tutucu çözücüsü.** Açıklamalardaki `[1]`, `[2]` yer tutucuları oyunun tooltip ifadelerinden dolduruluyor; hasar türü adları oyunun kendi çevirisinden geliyor. Yer tutucu taşıyan kayıt 55'ten 4'e indi.

**Faz 2 çıktısı toplam 763 kayıt:** 12 sınıf, 46 alt sınıf, 493 seviye kaydı, 212 büyü. `npm run build` içerik hatasız, `ilişkiDenetimi.mjs` geçiyor, her iki üretici de ikinci çalıştırmada hiçbir dosyayı değiştirmiyor.

**Hattın kullanımı:** `Documentation/HatKullanımı.md` — kurulum, çalıştırma sırası, çıktının okunması ve bilinen sınırlar.

### Kapanış denetimi — 22 Ağustos 2026

| Koşul | Kanıt |
| --- | --- |
| Betik şemayı geçen JSON üretiyor | Klasörler silinip sıfırdan üretildi: 763 kayıt. `npm run build` → `[ERROR]` satırı 0, 34 sayfa |
| İki dilli | 763 kaydın tüm `{tr,en}` alanları tarandı; **tek taraflı dolu alan yok**. İki dilde de boş 464 alan insana aittir |
| Doğrulanabilir | `ilişkiDenetimi.mjs` geçiyor; üreticiler eksik çeviriyi, çözülemeyen ifadeyi ve bağlanamayan listeyi raporluyor |
| Yeniden çalıştırma bozmuyor | İkinci çalıştırmada 763/763 "değişmedi" |
| Elle yazılan alanlar korunuyor | İki negatif sınama: `barbar.json`'da `hitZarı` `d4` yapıldı, `ateş-topu.json`'da `seviye`/`okul`/`konsantrasyon` bozuldu. Hepsi düzeltildi, elle yazılan alanlar korundu, diğer kayıtlara dokunulmadı |

Faz 2 çıkış koşullu `TODO:` / `FIXME:` etiketi kalmadı.

**Denetimin bulduğu iki kusur düzeltildi.** `Levels/keşiş-1.json`'da bir kazanım açıklaması geliştirici notu (`%%% Tech…`) taşıyordu — süzgeç yalnızca ada bakıyordu. 26 seviye kaydında yer tutucu çözülmemişti — çözücü yalnızca büyü üreticisindeydi. İkisi de tooltip mantığının iki üreticide kopyalanmış olmasından geliyordu; ortak `tooltipMetni.mjs` modülüne taşındı. Yer tutuculu dosya 30'dan 9'a indi.

### Fazda alınan kararlar

- **Karar 28** — hattın dört belirleyici kararı: alan sahipliğiyle birleştirme, Node betiği, depo içinde gitignore'lu ham veri, sınıf ailesi + büyülerle sınırlı kapsam.
- **Karar 29** — alt sınıf kimlikleri üst sınıfla öneklenir. "Wild Magic" hem barbarın hem sihirbazın alt sınıfının adıdır.
- **Karar 30** — çeviri çakışmasında kimliğe okul eklenir. Kuralın koşullu olması ve karar 29'dan farkı orada yazılıdır.
- **Dosya adları Türkçe karakter taşır.** Standart §10 bunu zaten istiyordu; Faz 1 fixture'ları (`buyucu.json`) aykırıydı ve kaldırıldı.
- **`Hidden` bayrağı süzme ölçütü değildir.** Oyun `RageUnlock`'u da gizli işaretler; bayrak oyunun arayüz düzenine aittir, içeriğin önemine değil.

### Kapsam sapmaları

- **`.lsf` → `.lsx` dönüşümü düştü.** İhtiyacımız olan dosyaların hepsi zaten düz XML.
- **Hotfix katmanlaması gerekmedi.** `Patch8_HotFix9.pak` 87 giriş taşıyor ve hiçbiri okuduğumuz dosyalara dokunmuyor; denetimde doğrulandı.
- **`Gustav.pak` ve `Icons.pak` çıkarılmadı.** Karar 28d kapsamı sınıf ailesi ve büyülerle sınırladı; eşyalar Faz 6'nın, ikonlar Faz 9'un işidir.
- **.NET 8 kurulmadı.** `DOTNET_ROLL_FORWARD=Major` yeterli oldu.

### Reddedilen yaklaşımlar

- **İki katman, iki dosya** (üretilen ve elle yazılan alanları ayrı dosyalarda tutmak). Betiğin yorumları silmesini imkânsız kılardı ama ~2000 kaydı 4000 dosyaya çıkarır, şemayı ikiye böler ve Astro tarafında birleştirme kodu gerektirirdi.
- **Tek seferlik üretim.** Birleştirme riski sıfır olurdu ama "oyun güncellenirse yeniden çalıştırılabilmeli" koşulunu elle diff işine çevirirdi.
- **Python veya C# betikleri.** Projeye ikinci bir çalışma zamanı ya da derleme adımı sokardı.
- **12 türün hepsini bu fazda üretmek.** Daha tek tür sayfada görünmeden hattı sonuna kadar yazmak, dikey dilim yaklaşımına terstir.
- **Koşullu alt sınıf öneki** (yalnızca çakışma olunca). İleride yeni bir çakışma doğduğunda var olan bir kaydın kimliğini sessizce değiştirirdi.
- **Büyüleri alanlarına bakarak ayırt etmek.** Stats dosyalarında binlerce büyü-biçimli kayıt var; ölçüt oyunun kendi büyü listeleri oldu.
- **Ad benzerliğiyle varyant birleştirme.** `using` zinciri seçildi: "Yıldırım Oku" iki farklı büyünün resmî çevirisidir ama aralarında miras bağı yoktur.

### Sonraki fazlara dağıtılan borç

Faz 1'den devralınan borçlar karar 28d'nin kapsam daraltması yüzünden bu fazda tümüyle çözülmedi. Sahipsiz kalmasınlar diye türlerine göre dağıtıldı:

| Borç | Gittiği faz |
| --- | --- |
| Irk, geçmiş ve feat fixture'larının Türkçe metinleri; ırkların yetenek bonusu ve geçmişlerin yeterlilikleri varsayımları | Faz 4 |
| Eşya fixture'ları; uyum (attunement), silah eylemleri ve hasar alanı biçimi varsayımları | Faz 6 |
| Origin karakterlerin ırk/sınıf/geçmiş eşleşmeleri; güçlendirme fixture'ları; başarım fixture'ları ve **başarım metinlerinin kaynağı kararı (karar 27)**; onur modu farkları ve zorluk adları | Faz 7 |
| Build önerisi fixture'ları | Faz 8 |
| `Selectors` çözümlemesi ve `büyüOkulu` / `hasarTürü` gösterim metinlerinin oyunun terimlerine hizalanması | Faz 5 |

Bu türlerin fazları geldiğinde aynı hat tekrarlanır; `sınıfÜret.mjs` ve `büyüÜret.mjs` desen olarak kullanılır.

**Risk:** Stats dosyalarının yapısı beklenenden dağınık çıkabilir. Bu durumda bazı alanlar wiki doğrulamasına veya elle girişe kayar; faz kapsamı buna göre daraltılır ve durum belgeye yazılır. Eşya konumunun (`nerede`) oyun verisinden çıkarılamaması ayrıca olasıdır; çıkarsa o alan kalıcı olarak insan sahipliğine geçer.

**Kapsam dışı:** İkonların web formatına dönüştürülmesi Faz 9'un işidir. Bu faz yalnızca `ikon` alanına yazılacak yolu üretir.

**Tamamlanma koşulu:** Betik çalıştırıldığında şemayı geçen, iki dilli, doğrulanabilir JSON üretiyor; ikinci kez çalıştırıldığında elle yazılmış alanlar bozulmuyor.

---

## Faz 3 — Dikey Dilim: Sınıflar — **tamamlandı (23 Ağustos 2026)**

**Amaç:** Tek bir içerik türünü uçtan uca bitirerek deseni kanıtlamak.

**İlk adım:** Sınıf liste ve detay sayfalarının rotaya bağlanması. Veri hazır — Faz 2 kayıtları üretti; bu faz onları ekrana çıkarır.

**Bağlı olduğu iş yok.** Faz 2 kapandı, veri yerinde. Bu fazın hiçbir adımı dış hazırlık beklemiyor.

**Faz 2'den devralınanlar:**

- **Alt sınıf adres yapısı kararı.** `adresParçası` önek taşımıyor; iki alt sınıf ("Yabani Büyü") aynı adres parçasını paylaşıyor. Adresler sınıfın altına yuvalanırsa ayrım kendiliğinden doğar — karar bu fazda verilir.
- **Oyunun gizli işaretlediği hâlde alınan 5 pasif** sınıf sayfaları yazılırken gözden geçirilir.
- **13 tanıtıcının Türkçe karşılığı yok** ve İngilizceye düşürüldü; sınıf verisinde hangileri olduğu üretici çıktısında raporlanıyor.

**İşler:**

- 12 sınıf ve 46 alt sınıfın veri kayıtları — **Faz 2'de üretildi**, bu fazda doğrulanır
- Seviye 1–12 ilerleme tabloları — **493 kayıt üretildi**
- Sınıf liste sayfası ve detay sayfası
- Seviye ilerleme tablosunun arayüz bileşeni
- İki dilli yönlendirmenin gerçek veriyle sınanması
- Avantaj/dezavantaj yorumlarının sınıflar için yazılması

### Fazın yaptıkları

**Sayfalar açıldı.** 34 sayfadan **176 sayfaya** çıkıldı: dil başına 1 liste + 12 sınıf + 58 alt sınıf. Adres yapısı ve birleşik tablo kararı karar 31'dedir.

**Faz 2'nin verisi eksikmiş — `GustavX` katmanı bulundu.** Sayfalara bakılırken Sehhar'ın alt sınıflarından **Kem Silahşör**'ün eksik olduğu fark edildi. Sebep: Patch 8'in eklediği 12 alt sınıf `Shared.pak`'ta değil ayrı bir `GustavX.pak` paketinde duruyor ve çıkarma deseni onu kapsamıyordu. Katman eklendi; alt sınıf 46→58, seviye kaydı 493→574, büyü 212→215.

Hatanın türü kayda değer: **eksik veri derlemeyi kırmadı, şemayı geçti, ilişki denetiminden geçti.** Yalnızca oyunu bilen birinin sayfaya bakmasıyla ortaya çıktı. Ayrıntı `VeriŞeması.md`.

**Katman eklemek ikinci bir hata ortaya çıkardı.** GustavX geldiğinde büyü sayısı 212'den 215'e çıkacağına 203'e **düştü**: stats kayıtları katmanlar arasında komple değiştiriliyordu, oysa sonraki katmanın yeniden tanımı bir genişletmedir. Counterspell, Wall of Stone ve Animate Dead dahil 12 büyü sessizce elendi. Birleştirme alan bazına çevrildi. Ayrıntı `VeriŞeması.md`.

**`oyunVerisiÇıkar.mjs` hiç çalışmıyormuş.** `Divine.exe` göreli yol kabul etmiyor; Faz 2'deki çıkarımlar elle mutlak yolla yapıldığı için betiğin kendisi sınanmamıştı. Kök artık `resolve()` ile mutlaklaştırılıyor ve hat baştan sona tek komutla çalışıyor.

**Bileşenler:** `SınıfListesi`, `SınıfSayfası`, `AltSınıfSayfası`, `SeviyeTablosu`, `YorumBloğu`. Adres haritası `sınıfListesi`, `sınıf` ve `altSınıf` konumlarını kazandı; rota dosyası hâlâ tek (karar 21).

**Arayüz metinleri oyunun terminolojisinden.** Yetenek ve zırh adları `.loca`'dan doğrulandı: oyun **Kuvvet** ve **İrfan** derken şemanın enum'ları `güç` ve `bilgelik` diyor. Enum değerleri iç kimliktir; gösterim metinleri rehberin çeviri dosyalarındadır.

**İki dilli yönlendirme gerçek veriyle sınandı.** `/tr/…/sınıflar/sihirbaz/yabani-büyü` ↔ `/en/…/classes/sorcerer/wild-magic` geçişi ve `hreflang` etiketleri doğru. Çakışan iki "Yabani Büyü" ayrı adreslerde ayrı içerik veriyor.

**Boş seviyeler dolduruldu.** Tabloda kazanımsız görünen seviye 71'den 36'ya indi; kalanların 12'si alt sınıf seçim seviyesidir ve tabloda ayrı satır olarak işaretlenir. `Selectors` yönergeleri sayı düzeyinde çözüldü — "4 bazbüyü seç", "2 büyü seç". Bazbüyü ayrımı liste adına değil listedeki büyülerin kendi `Level` alanına bakılarak yapılır. Büyü adlarının listelenmesi ve büyü sayfalarına bağlanması hâlâ Faz 5'tedir.

**Warlock büyü yapmıyor sanılıyordu.** Sayfalara bakılırken Sehhar'ın künyesinde "Büyü yapmaz" yazdığı görüldü. İki sebep vardı: pakt yuvaları `SpellSlot` değil **`WarlockSpellSlot`** adını kullanıyor, ve `ActionResourceOverride` değeri artırmıyor **atıyor** — pakt yuvaları birikmez, en yüksek seviyeye taşınır. İkisi de modellendi; Sehhar artık Karizma büyücüsü ve tablosu doğru.

**Alt sınıfın büyü yeteneği şemaya eklendi.** Üç alt sınıf büyü yapmayan bir sınıfa büyü kazandırıyor: Mistik Şövalye ve Mistik Düzenbaz (Zekâ), Dört Element Ekolü (İrfan). Alt sınıf şeması `büyüYeteneği` alanı kazandı; sınıf sayfasındaki "Büyü yapmaz" ifadesi, alt sınıflarından biri büyü sağlıyorsa **"Sınıfın kendisi yapmaz; bazı alt sınıflar sağlar"** oluyor.

**Büyü yapan sınıfı belirleme ölçütü üç kez daraltıldı**, her seferinde bir sınıf yanlış tarafta kaldığı için: yuvaya bakmak Warlock'u ve Dört Element Ekolü'nü kaçırdı; "büyü kazanıyor mu" Keşiş'in sınıf yeteneklerini büyü saydı; `AddSpells` ile `SelectSpells` ayrılmayınca Vahşiyürek büyücü göründü. Nihai ölçüt ve her adımın gerekçesi `VeriŞeması.md`'de.

**Terminoloji oyunun sözlüğüne göre düzeltildi.** Arayüz metinleri masaüstü D&D alışkanlığıyla yazılmıştı ve iki terim **birbirinin yerine** kullanılıyordu: oyun "Yetenek" derken Skill'i kastediyor, biz onu Ability için kullanmıştık. `Kabiliyet`, `Ana Kabiliyet`, `Büyü Kullanma Kabiliyeti`, `Sağlık Zarı`, `Zırh/Silah Yeterliliği` karşılıkları `.loca`'dan alındı. Şemadaki enum adları değişmedi — iç kimliktir — ama kodu oyunla yan yana okuyanlar için tuzak olduğu `VeriŞeması.md`'ye yazıldı.

**Seçim etiketleri okunmaya başlandı.** `SelectSpells`'in dördüncü argümanı seçilenin ne olduğunu söylüyor. `ArcaneShot`, `MysticArcanum` ve `Reaper` büyü değildir; okunmadığı için Mistik Okçu'nun sayfası "3 büyü seç" diyordu ve o alt sınıfın büyü yaptığı izlenimi veriyordu. Artık "3 Mistik Atış seç" yazıyor.

**Astro'nun içerik önbelleği tuzağı.** Şemaya alan eklendikten sonra dev sunucusu Mistik Okçu sayfasında boş bir künye satırı gösterdi; `npm run build` çıktısı doğruydu. `.astro/data-store.json` sunucu yeniden başlatılınca da temizlenmiyor. Kural `HatKullanımı.md`'ye yazıldı: şema değiştiyse `.astro/` silinir, şüphede kalınca derlenmiş çıktıya bakılır.

**Yorum taslakları yazıldı.** 12 sınıfın avantaj/dezavantaj maddeleri oyun mekaniğine dayanan taslak olarak dolduruldu; kullanıcının kendi deneyimiyle düzeltmesi bekleniyor. Üretici bu alanlara dokunmuyor — taslaklar yazıldıktan sonra çalıştırıldı ve 12 sınıfı da "değişmedi" saydı.

**Bulunan kısıt — Astro bileşen adları.** `İlerlemeTablosu` etiketi sayfaya düz metin olarak basıldı: Astro bir etiketi bileşen sayarken ilk harfin büyüklüğüne bakıyor ve kontrol ASCII. Hata sessiz — derleme geçiyor, uyarı çıkmıyor. Bileşen `SeviyeTablosu` oldu; kısıt standart §9'a ve web kurallarına yazıldı.

**Neden burada:** Sınıflar hem yapısal olarak en karmaşık tür (iç içe seviye kayıtları) hem de rehberin omurgası. Burada çalışan desen, kalan türlerde tekrarlanır.

**Tamamlanma koşulu:** Bir oyuncu siteye girip herhangi bir sınıfın tüm seviye ilerlemesini iki dilde okuyabiliyor.

### Kapanış denetimi — 23 Ağustos 2026

Denetim **derlenmiş çıktı üzerinde** yapıldı; bu fazda dev sunucusunun derlemeden ayrışabildiği görüldüğü için dev sunucusu kanıt sayılmadı.

| Koşul | Kanıt |
| --- | --- |
| Sayfalar iki dilde var | `dist` altında her dilde 12 sınıf + 58 alt sınıf sayfası |
| Tam ilerleme okunuyor | 140 sayfanın tamamında tablo **tam 12 satır**; eksik satırlı tablo yok |
| İki dilde ayrı içerik | Barbar/Barbarian, Sehhar/Warlock, Keşiş/Monk ayrı; her sayfada 2 `hreflang` |
| Sayfa gövdesi dolu | `<h1>` olmayan sayfa yok; künye 6–7 satır |
| Derleme temiz | `[ERROR]` satırı 0, 176 sayfa |
| Atıflar sağlam | `ilişkiDenetimi.mjs` geçiyor |
| Üretim kararlı | İki üretici de ikinci çalıştırmada 859 kaydın hiçbirine dokunmuyor |

Faz 3 çıkış koşullu `TODO:` / `FIXME:` etiketi kalmadı.

**Devralınan iki madde denetimde tamamlandı.** Gizli işaretli 5 pasif gözden geçirildi — Hiddet, Darbe Yağmuru, Ejder Dayanıklılığı, Kaos Gelgitleri ve Ay İyileştirmesi; beşi de gerçek özellik, sayfada kalmaları doğru. Çevirisi eksik tanıtıcılar incelendi: üretici 27 raporluyor ama 644 kaydın taranmasında iki dilde aynı kalan metin yalnızca 4 çıktı ve dördü de Türkçede aynı yazılan kelimeler (`Druid`, `Paladin` ve adres parçaları). **Hiçbir İngilizce yedek sayfaya sızmamış.**

### Fazda alınan kararlar

- **Karar 31** — alt sınıf adresleri sınıfın altına yuvalanır; ilerleme tablosu alt sınıf sayfasında birleşir; adres parçaları konumun içinde taşınır.
- **Alt sınıf şemasına `büyüYeteneği` eklendi.** Üç alt sınıf büyü yapmayan bir sınıfa büyü kazandırıyor. Alan yalnızca üst sınıf büyü yapmıyorsa doldurulur.
- **Arayüz metinleri oyunun sözlüğüne bağlandı.** Karar 6 yalnızca içerik metinlerini değil arayüz etiketlerini de kapsıyor.
- **Astro bileşen adları ASCII büyük harfle başlar** — standart §9'a ve web kurallarına yazıldı.

### Sayfaya bakmadan bulunamayan altı hata

Bu fazın en önemli çıktısı sayfalar değil, sayfaların ortaya çıkardığı veri hatalarıdır. **Altısı da otomatik denetimden geçiyordu:** derleme başarılı, şema doğrulaması temiz, ilişki denetimi geçiyor. Hepsi ancak oyunu bilen birinin sayfaya bakmasıyla görüldü.

| Hata | Nasıl görüldü |
| --- | --- |
| `GustavX` katmanı hiç okunmamış — 12 alt sınıf eksik | Sehhar'ın alt sınıf listesinde Kem Silahşör yoktu |
| Stats katman birleştirmesi değiştiriyordu, genişletmiyordu — 12 büyü elendi | Katman eklenince büyü sayısı artacağına düştü |
| `oyunVerisiÇıkar.mjs` hiç çalışmamış (mutlak yol) | Katman eklerken betik ilk kez çalıştırıldı |
| Warlock büyü yapmıyor sanılıyordu (`WarlockSpellSlot`, `ActionResourceOverride`) | Sehhar künyesinde "Büyü yapmaz" yazıyordu |
| Terminoloji ters — oyun "Yetenek" derken Skill'i kastediyor | Künyedeki "Yetenek" başlığı sorgulandı |
| Astro bileşen adı ASCII başlamalı — etiket düz metin basılıyordu | Tablo sayfada `<İlerlemeTablosu … />` diye göründü |

**Alınan ders yol haritasına yazılıyor:** veri fazlarında "üretici çalıştı, derleme geçti" yeterli kanıt değildir. Kalan tür fazlarında (4–7) her tür için sayfalara bakılarak gözden geçirme adımı zorunludur.

### Reddedilen yaklaşımlar

- **Alt sınıfları düz bir bölümde tutmak** (`/alt-sınıflar/yabani-büyü`). Adresler kısalırdı ama çakışmayı çözmek için adres parçasına önek eklemek gerekirdi.
- **Alt sınıfa kendi sayfasını vermemek.** En az sayfayı verirdi ama Faz 1 şeması alt sınıfı sayfalı tür olarak tasarlamıştı ve 58 alt sınıf tek sayfaya yığılırdı.
- **Açılır kutuyla alt sınıf seçici.** Tek ekranda toplardı ama istemci JavaScript'i gerektirir ve alt sınıfların paylaşılabilir adresi olmazdı.
- **`Hidden` bayrağını kazanım süzgeci yapmak.** Oyun `RageUnlock`'u da gizli işaretliyor; barbarın 1. seviyesinden Hiddet düşerdi.
- **Şemadaki enum adlarını oyunun terimlerine çevirmek** (`yetenek` → `kabiliyet`). Gerekçesi güçlü ama 12 sınıf kaydını, üreticiyi ve bileşenleri etkiler; açık konu olarak `VeriŞeması.md`'ye yazıldı.
- **Bileşen adını takma adla kullanmak** (`import SeviyeTablosu from "./İlerlemeTablosu.astro"`). Dosya adı en doğru kelimeyi korurdu ama "dosya adı bileşen adıyla aynıdır" kuralını delerdi.

### Sonraki fazlara taşınan

- **58 alt sınıfın avantaj/dezavantaj yorumları boş.** Sınıflarınki yazıldı ve gözden geçirildi; alt sınıflar Faz 8'in yorum katmanına bırakıldı.
- **Çevirisiz tanıtıcı sayacı yanıltıcı.** Sonradan elenen kayıtlar için yapılan aramaları da sayıyor. Faz 4'te yalnızca yazılan kayıtları sayacak biçimde düzeltilir.
- **Sınıf kaynakları tabloda gösterilmiyor.** Hiddet, Ki puanı, Mistik Atış, Üstünlük Zarı gibi kaynaklar `ActionResource` ile veriliyor ama tablo yalnızca büyü yuvasını gösteriyor. Faz 9'un arayüz olgunlaştırma işine bırakıldı.

---

## Faz 4 — Irklar, Geçmişler, Feat'ler ← **sıradaki**

**Amaç:** Karakter oluşturma verisini tamamlamak.

**İlk adım:** `ırkÜret.mjs` — sınıf üreticisi desen olarak kullanılır. Ham veri yerinde (`Races.lsx`, `Backgrounds.lsx`, `Feats.lsx` çıkarıldı); dış hazırlık gerekmiyor.

**Faz 3'ten devralınan zorunluluk:** Üretici çalıştıktan sonra **sayfalara bakılarak gözden geçirme** yapılır. Faz 3'te altı veri hatasının altısı da otomatik denetimden geçmişti; hiçbiri derlemeyi kırmadı. Bu adım atlanamaz.

**İşler:** ~40 ırk ve alt ırk, ~11 geçmiş, ~40 feat kaydı ve sayfaları.

**Faz 2'den devralınan borç:** Irk, geçmiş ve feat fixture'larının Türkçe metinleri bize aittir ve oyunun `.loca` karşılıklarıyla değişecektir. Ayrıca iki şema varsayımı burada sınanır — ırkların yetenek puanı bonusu (BG3 puan dağıtımını ırktan ayırdığı için şemaya alan konmadı) ve geçmişlerin hem beceri yeterliliği hem ilham hedefi verdiği varsayımı.

**Tamamlanma koşulu:** Karakter oluşturma ekranında karşılaşılan her seçenek rehberde karşılığını buluyor.

---

## Faz 5 — Büyü Veritabanı

**Amaç:** Büyü ve cantrip kayıtlarının doğrulanması, sayfalanması ve yorumlanması.

**Kayıtlar Faz 2'de üretildi: 212 büyü** (21 cantrip, kalanı 1–6. seviye). Bu belge önceden "600+" diyordu; o tahmin, oyunun stats dosyalarındaki büyü biçimli tüm kayıtları sayıyordu. Şemanın büyü türünü karşılayan — yani bir büyü listesinde geçen ve `seviye` ile `okul` taşıyan — gerçek sayı 212'dir.

**İşler:**

- Büyü kayıtlarının çıkarılması
- Seviye, okul, hasar türü, konsantrasyon, ritüel filtreleri
- Sınıf ilerleme tablolarından büyü sayfalarına bağlantı kurulması
- **Faz 2'den devralınan:** İlerleme kayıtlarındaki `Selectors` çözümlemesi. 493 seviye kaydının 271'i boştur çünkü kazanımların bir kısmı pasif olarak değil `SelectSpells(<büyüListesiUUID>, adet, seviye)` biçiminde verilir; çözmek büyü listelerini gerektirir.
- **Faz 3'ten devralınan:** BG3'te büyü parşömenlerini **her sınıf kullanabilir** — masaüstü kuralından ayrılan bir nokta. Rehber bunu hiçbir yerde söylemiyor ve büyü kayıtlarındaki `sınıflar` alanı "yalnızca bu sınıflar kullanabilir" izlenimi veriyor. Açıklama büyü sayfalarıyla birlikte yazılır.
- **Faz 2'den devralınan:** `büyüOkulu` enum'unun gösterim metinleri oyunun resmî terimleriyle değiştirilir — sekiz okulun altısı tutmuyor (oyun "Oluşturma" derken şema `yıkım` diyor). Enum değerleri iç kimliktir, değişmez; değişen çeviri dosyalarıdır.

**Tamamlanma koşulu:** Sınıf sayfasında "bu seviyede şu büyüleri seçebilirsin" satırındaki her büyü tıklanabilir ve kendi sayfasına gidiyor.

---

## Faz 6 — Eşya Veritabanı

**Amaç:** Build'e etki eden tüm eşyalar, konum ve edinme bilgisiyle.

**İşler:**

- Mekanik verinin oyun dosyalarından çıkarılması
- Konum, nasıl alınır ve koşul bilgisinin bg3.wiki üzerinden **doğrulanması** — metin kendi cümlelerimizle yazılır (bkz. `LisansPolitikası.md`)
- Act, tür, nadirlik ve sınıf uygunluğu filtreleri
- Avantaj/dezavantaj yorumları

**Faz 2'den devralınan borç:** Eşya fixture'larının Türkçe metinleri değişecektir. Üç şema varsayımı burada sınanır — uyum (attunement) gerekmediği varsayımı, BG3'e özgü silah eylemlerinin ayrı alan gerektirip gerektirmediği, ve hasarın tek bir zar ifadesi olmayabileceği. `Gustav.pak` bu fazda çıkarılır; Faz 2 kapsamı dışındaydı.

**Uyarı:** Bu faz en uzun sürecek olandır. Act bazında alt fazlara bölünmesi (6a: Act 1, 6b: Act 2, 6c: Act 3) uygulama sırasında değerlendirilecek.

**Tamamlanma koşulu:** Her eşya kaydı altı ortak alanı da dolu olarak taşıyor.

---

## Faz 7 — Güçlendirmeler ve Origin Karakterler

**Amaç:** Eşya olmayan kalıcı güçlendirmeler ve karaktere özel içerik.

**İşler:** Kalıcı güçlendirmeler (~40), Origin karakterlerin kişisel questlerinden gelen ödüller ve karar dallanmaları (~11 karakter).

**Faz 2'den devralınan borç:**

- **Origin karakterlerin ırk/sınıf/geçmiş eşleşmeleri yanlış.** Faz 1'de yalnızca mevcut fixture kümesinden seçilebildiler; `gale` dışındakiler yapısal olarak geçerli ama gerçeği yansıtmıyor.
- **Güçlendirme ve başarım fixture'ları** gerçek veriye göre yeniden yazılır; başarım adları örnektir.
- **Başarım metinlerinin kaynağı hâlâ açık karardır (karar 27).** `.loca` dosyalarında bulunuyorsa mevcut hattan iki dilli gelir; bulunmuyorsa tek yol Steam Web API'sidir ve o bir API anahtarı ister — karar 9'un öngörmediği bir bağımlılık. Bu fazda çözülür.
- **Onur modu farkları ve zorluk adları** oyunun resmî çevirisinden doğrulanır.

**Not:** Bu fazın verisi oyun dosyalarından büyük ölçüde çıkarılamaz; quest mantığına bağlı olduğu için ağırlıklı olarak araştırma ve kişisel deneyimle yazılır.

**Tamamlanma koşulu:** Kalıcı güçlendirmelerin tamamı, koşulları ve dallanmalarıyla kayıtlı.

---

## Faz 8 — Yorum Katmanı

**Amaç:** Rehberi bir veri dökümünden ayıran kısmı yazmak.

**İşler:** Multiclass rehberi (sınıf kombinasyonları, seçim sırası, tuzaklar), hazır build önerileri (seviye seviye kurulum).

**Faz 2'den devralınan borç:** Build önerisi fixture'ları Faz 1'de elle yazıldı ve atıfları üretilen kayıtların yeni kimliklerine güncellendi; içerikleri gerçek build önerileri değildir ve bu fazda yeniden yazılır.

**Not:** Bu fazın tamamı elle yazılır; otomatik veri kaynağı yoktur. Diğer tüm veri fazlarına bağımlıdır çünkü build önerileri eşya, büyü ve sınıf kayıtlarına bağlantı verir.

**Tamamlanma koşulu:** Her build önerisi, kullandığı her eşya ve büyü için rehberin kendi sayfasına bağlantı veriyor.

---

## Faz 9 — Görseller ve Arayüz

**Amaç:** İkonların yerleştirilmesi ve arayüzün olgunlaştırılması.

**İşler:**

- İkon atlaslarının oyun dosyalarından çıkarılması ve web formatına dönüştürülmesi
- Arama altyapısı (iki dilde eşleşen)
- Filtre bileşenlerinin olgunlaştırılması
- Karanlık/aydınlık tema uyumu
- Mobil düzen

**Not:** Bu faz 3'ten sonra herhangi bir noktada paralel yürütülebilir; sıralamada burada durması zorunluluk değil, varsayılan.

**Açık karar:** Ekran görüntüsü ve harita görseli politikası bu fazda karara bağlanır.

**Tamamlanma koşulu:** Her kayıt ikonuyla görünüyor, arama iki dilde çalışıyor, mobilde okunabilir.

---

## Faz 10 — Yayın

**Amaç:** Rehberi topluluğa açmak.

**İşler:**

- Lisans bildiriminin doğrulanması
- Sitemap ve meta etiketleri
- İçerik denetimi: eksik alan taraması
- Topluluk paylaşımı

**Tamamlanma koşulu:** Rehber paylaşıldı ve dış bağlantılarla erişilebiliyor.

---

## Süre hakkında

Faz süreleri bilinçli olarak yazılmadı. Bu proje bir kişinin boş zamanında yürüttüğü bir iş ve gerçekçi olmayan tarihler yol haritasını değersizleştirir. Fazlar sırayla ilerler; her fazın tamamlanma koşulu karşılandığında bir sonrakine geçilir.

Ölçek hakkında gerçekçi beklenti: veri fazlarının (3–7) her biri, otomatik çıkarma çalıştıktan sonra bile ciddi bir doğrulama ve yorum yazma emeği gerektirir. Faz 6 tek başına diğerlerinin toplamı kadar sürebilir.
