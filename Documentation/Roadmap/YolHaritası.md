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

| Faz | Ad                               | Bağımlılık | Çıktı                                        |
| --- | -------------------------------- | ---------- | -------------------------------------------- |
| 0   | Kuruluş ✅                       | —          | Website içinde ayrılabilir rehber iskeleti   |
| 1   | Veri Şeması ✅                   | 0          | Doğrulanmış şema tanımları                   |
| 2   | Veri Çıkarma Altyapısı ✅        | 1          | Ham oyun verisinden JSON üreten hat          |
| 3   | Dikey Dilim — Sınıflar ✅        | 2          | Uçtan uca çalışan sınıf bölümü               |
| 4   | Irklar, Geçmişler, Marifetler ✅ | 3          | Karakter yaratımı verisi tamam               |
| 5   | Büyü Veritabanı 🔶               | 3          | Büyü ve sınıf hareketi kayıtları, sayfaları  |
| 6   | Eşya Veritabanı                  | 3          | Build'e etki eden eşyalar                    |
| 7   | Güçlendirmeler ve Origin         | 6          | Kalıcı güçlendirmeler, karaktere özel içerik |
| 8   | Yorum Katmanı                    | 4, 5, 6, 7 | Multiclass rehberi ve build önerileri        |
| 9   | Görseller ve Arayüz              | 3          | İkonlar, filtre, arama                       |
| 10  | Yayın                            | Tümü       | Topluluğa açık rehber                        |

---

## Faz 0 — Kuruluş ✅ **kapandı (20 Ağustos 2026)**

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

## Faz 1 — Veri Şeması ✅ **kapandı (22 Ağustos 2026)**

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

| Koşul                                             | Kanıt                                                                                                                                    |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `content.config.ts` tüm koleksiyonları tanımlıyor | Tek `import` satırı + `...rehberKoleksiyonları` yayılımı; `src/BG3/şema.ts` 13 koleksiyon dışa aktarıyor (12 tür + rehber tanıtım kaydı) |
| Her tür için en az üç örnek kayıt şemayı geçiyor  | 12 klasörde toplam 38 kayıt; `npm run build` 34 sayfa, sıfır hata, sıfır uyarı                                                           |
| Ölçüt belgesi yazılmış                            | `Decisions/VeriŞeması.md` — dört maddelik sınama ve iki sınır noktası                                                                    |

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

## Faz 2 — Veri Çıkarma Altyapısı ✅ **kapandı (22 Ağustos 2026)**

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

| Dosya                 | İşi                                                                                             |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `oyunVerisiÇıkar.mjs` | Oyunu Steam kaydından bulur, `.pak`'lardan seçmeli çıkarır, `.loca`'yı XML'e çevirir            |
| `oyunVerisi.mjs`      | Ortak okuma katmanı: `.lsx` düğümleri, `.loca` sözlüğü, `using` zincirini çözen stats okuyucusu |
| `birleştirici.mjs`    | Karar 28a — alan sahipliğiyle birleştirme ve kararlı alan sırası                                |
| `sınıfÜret.mjs`       | Sınıf ailesini üretir                                                                           |

**Üretim sonucu:** 12 sınıf, 46 alt sınıf, 493 seviye kaydı, 188 kazanım. `npm run build` 34 sayfa, içerik hatası yok; `ilişkiDenetimi.mjs` geçiyor.

**Tamamlanma koşulunun ikinci yarısı kanıtlandı.** `barbar.json`'a elle yorum yazılıp `hitZarı` kasten `d4` yapıldı ve betik yeniden çalıştırıldı: `avantaj`, `dezavantaj`, `özet` ve `sıra` korundu, `hitZarı` `d12`'ye düzeltildi, diğer 550 kayıt "değişmedi" olarak raporlandı. Birleştirme kararlıdır.

**Üretim sırasında bulunan ve düzeltilen dört hata** — ayrıntı `VeriŞeması.md`: aynı tablo+seviyede birden fazla ilerleme kaydı (kopyalar tekilleştirilmezse büyü yuvaları ikiye katlanıyor); "Wild Magic" adının iki alt sınıfta birden geçmesi (karar 29); `Hidden` bayrağının süzme ölçütü olarak fazla geniş olması; `.loca` metinlerindeki gömülü `LSTag` işaretlemesi.

**Büyü üreticisi yazıldı.** `src/BG3/Scripts/büyüÜret.mjs` — 212 büyü kaydı. Ölçüt, kaydın bir büyü listesinde geçmesi ve `seviye` ile `okul` taşımasıdır; varyantlar `using` zinciriyle tek kayda iner. Ayrıntı `VeriŞeması.md`.

Kapsam kararı: ad çakışmasında kimliğe okul eklenir (karar 30). Seviyesi olmayan 111 yetenek (Vahşi Suret, manevralar, Channel Divinity) Faz 5'e bırakıldı.

**Yer tutucu çözücüsü.** Açıklamalardaki `[1]`, `[2]` yer tutucuları oyunun tooltip ifadelerinden dolduruluyor; hasar türü adları oyunun kendi çevirisinden geliyor. Yer tutucu taşıyan kayıt 55'ten 4'e indi.

**Faz 2 çıktısı toplam 763 kayıt:** 12 sınıf, 46 alt sınıf, 493 seviye kaydı, 212 büyü. `npm run build` içerik hatasız, `ilişkiDenetimi.mjs` geçiyor, her iki üretici de ikinci çalıştırmada hiçbir dosyayı değiştirmiyor.

**Hattın kullanımı:** `Documentation/HatKullanımı.md` — kurulum, çalıştırma sırası, çıktının okunması ve bilinen sınırlar.

### Kapanış denetimi — 22 Ağustos 2026

| Koşul                            | Kanıt                                                                                                                                                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Betik şemayı geçen JSON üretiyor | Klasörler silinip sıfırdan üretildi: 763 kayıt. `npm run build` → `[ERROR]` satırı 0, 34 sayfa                                                                                                        |
| İki dilli                        | 763 kaydın tüm `{tr,en}` alanları tarandı; **tek taraflı dolu alan yok**. İki dilde de boş 464 alan insana aittir                                                                                     |
| Doğrulanabilir                   | `ilişkiDenetimi.mjs` geçiyor; üreticiler eksik çeviriyi, çözülemeyen ifadeyi ve bağlanamayan listeyi raporluyor                                                                                       |
| Yeniden çalıştırma bozmuyor      | İkinci çalıştırmada 763/763 "değişmedi"                                                                                                                                                               |
| Elle yazılan alanlar korunuyor   | İki negatif sınama: `barbar.json`'da `hitZarı` `d4` yapıldı, `ateş-topu.json`'da `seviye`/`okul`/`konsantrasyon` bozuldu. Hepsi düzeltildi, elle yazılan alanlar korundu, diğer kayıtlara dokunulmadı |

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

| Borç                                                                                                                                                                                         | Gittiği faz |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Irk, geçmiş ve feat fixture'larının Türkçe metinleri; ırkların yetenek bonusu ve geçmişlerin yeterlilikleri varsayımları                                                                     | Faz 4       |
| Eşya fixture'ları; uyum (attunement), silah eylemleri ve hasar alanı biçimi varsayımları                                                                                                     | Faz 6       |
| Origin karakterlerin ırk/sınıf/geçmiş eşleşmeleri; güçlendirme fixture'ları; başarım fixture'ları ve **başarım metinlerinin kaynağı kararı (karar 27)**; onur modu farkları ve zorluk adları | Faz 7       |
| Build önerisi fixture'ları                                                                                                                                                                   | Faz 8       |
| `Selectors` çözümlemesi ve `büyüOkulu` / `hasarTürü` gösterim metinlerinin oyunun terimlerine hizalanması                                                                                    | Faz 5       |

Bu türlerin fazları geldiğinde aynı hat tekrarlanır; `sınıfÜret.mjs` ve `büyüÜret.mjs` desen olarak kullanılır.

**Risk:** Stats dosyalarının yapısı beklenenden dağınık çıkabilir. Bu durumda bazı alanlar wiki doğrulamasına veya elle girişe kayar; faz kapsamı buna göre daraltılır ve durum belgeye yazılır. Eşya konumunun (`nerede`) oyun verisinden çıkarılamaması ayrıca olasıdır; çıkarsa o alan kalıcı olarak insan sahipliğine geçer.

**Kapsam dışı:** İkonların web formatına dönüştürülmesi Faz 9'un işidir. Bu faz yalnızca `ikon` alanına yazılacak yolu üretir.

**Tamamlanma koşulu:** Betik çalıştırıldığında şemayı geçen, iki dilli, doğrulanabilir JSON üretiyor; ikinci kez çalıştırıldığında elle yazılmış alanlar bozulmuyor.

---

## Faz 3 — Dikey Dilim: Sınıflar ✅ **kapandı (23 Ağustos 2026)**

**Amaç:** Tek bir içerik türünü uçtan uca bitirerek deseni kanıtlamak.

**İlk adım:** Sınıf liste ve detay sayfalarının rotaya bağlanması. Veri hazır — Faz 2 kayıtları üretti; bu faz onları ekrana çıkarır.

**Bağlı olduğu iş yok.** Faz 2 kapandı, veri yerinde. Bu fazın hiçbir adımı dış hazırlık beklemiyor.

**Faz 2'den devralınanlar:**

- **Alt sınıf adres yapısı kararı.** `adresParçası` önek taşımıyor; iki alt sınıf ("Yabani Büyü") aynı adres parçasını paylaşıyor. Adresler sınıfın altına yuvalanırsa ayrım kendiliğinden doğar — karar bu fazda verilir.
- **Oyunun gizli işaretlediği hâlde alınan 5 pasif** sınıf sayfaları yazılırken gözden geçirilir.
- **13 tanıtıcının Türkçe karşılığı yok** ve İngilizceye düşürüldü; sınıf verisinde hangileri olduğu üretici çıktısında raporlanıyor.

**İşler:**

- 12 sınıf ve 58 alt sınıfın veri kayıtları — **Faz 2'de üretildi**, bu fazda doğrulanır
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

**Boş seviyeler dolduruldu.** Tabloda kazanımsız görünen seviye 71'den 36'ya indi; kalanların 12'si alt sınıf seçim seviyesidir ve tabloda ayrı satır olarak işaretlenir. `Selectors` yönergeleri sayı düzeyinde çözüldü — "4 bazbüyü seç", "2 büyü seç". Bazbüyü ayrımı liste adına değil listedeki büyülerin kendi `Level` alanına bakılarak yapılır. Büyü adlarının listelenmesi ve büyü sayfalarına bağlanması o tarihte Faz 5'e bırakıldı; **adlar Faz 4'te listelendi** (315 kazanım seçenek listesi taşıyor) ve Faz 5'e kalan yalnızca o adları büyü sayfalarına bağlamaktır.

**Warlock büyü yapmıyor sanılıyordu.** Sayfalara bakılırken Sehhar'ın künyesinde "Büyü yapmaz" yazdığı görüldü. İki sebep vardı: pakt yuvaları `SpellSlot` değil **`WarlockSpellSlot`** adını kullanıyor, ve `ActionResourceOverride` değeri artırmıyor **atıyor** — pakt yuvaları birikmez, en yüksek seviyeye taşınır. İkisi de modellendi; Sehhar artık Karizma büyücüsü ve tablosu doğru.

**Alt sınıfın büyü yeteneği şemaya eklendi.** Üç alt sınıf büyü yapmayan bir sınıfa büyü kazandırıyor: Mistik Şövalye ve Mistik Düzenbaz (Zekâ), Dört Element Ekolü (İrfan). Alt sınıf şeması büyü kabiliyeti alanı kazandı (o tarihteki adı `büyüYeteneği`, karar 36 ile `büyüKabiliyeti` oldu); sınıf sayfasındaki "Büyü yapmaz" ifadesi, alt sınıflarından biri büyü sağlıyorsa **"Sınıfın kendisi yapmaz; bazı alt sınıflar sağlar"** oluyor.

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

| Koşul                  | Kanıt                                                                       |
| ---------------------- | --------------------------------------------------------------------------- |
| Sayfalar iki dilde var | `dist` altında her dilde 12 sınıf + 58 alt sınıf sayfası                    |
| Tam ilerleme okunuyor  | 140 sayfanın tamamında tablo **tam 12 satır**; eksik satırlı tablo yok      |
| İki dilde ayrı içerik  | Barbar/Barbarian, Sehhar/Warlock, Keşiş/Monk ayrı; her sayfada 2 `hreflang` |
| Sayfa gövdesi dolu     | `<h1>` olmayan sayfa yok; künye 6–7 satır                                   |
| Derleme temiz          | `[ERROR]` satırı 0, 176 sayfa                                               |
| Atıflar sağlam         | `ilişkiDenetimi.mjs` geçiyor                                                |
| Üretim kararlı         | İki üretici de ikinci çalıştırmada 859 kaydın hiçbirine dokunmuyor          |

Faz 3 çıkış koşullu `TODO:` / `FIXME:` etiketi kalmadı.

**Devralınan iki madde denetimde tamamlandı.** Gizli işaretli 5 pasif gözden geçirildi — Hiddet, Darbe Yağmuru, Ejder Dayanıklılığı, Kaos Gelgitleri ve Ay İyileştirmesi; beşi de gerçek özellik, sayfada kalmaları doğru. Çevirisi eksik tanıtıcılar incelendi: üretici 27 raporluyor ama 644 kaydın taranmasında iki dilde aynı kalan metin yalnızca 4 çıktı ve dördü de Türkçede aynı yazılan kelimeler (`Druid`, `Paladin` ve adres parçaları). **Hiçbir İngilizce yedek sayfaya sızmamış.**

### Fazda alınan kararlar

- **Karar 31** — alt sınıf adresleri sınıfın altına yuvalanır; ilerleme tablosu alt sınıf sayfasında birleşir; adres parçaları konumun içinde taşınır.
- **Alt sınıf şemasına büyü kabiliyeti alanı eklendi** (o tarihteki adı `büyüYeteneği`; karar 36 ile `büyüKabiliyeti`). Üç alt sınıf büyü yapmayan bir sınıfa büyü kazandırıyor. Alan yalnızca üst sınıf büyü yapmıyorsa doldurulur.
- **Arayüz metinleri oyunun sözlüğüne bağlandı.** Karar 6 yalnızca içerik metinlerini değil arayüz etiketlerini de kapsıyor.
- **Astro bileşen adları ASCII büyük harfle başlar** — standart §9'a ve web kurallarına yazıldı.

### Sayfaya bakmadan bulunamayan altı hata

Bu fazın en önemli çıktısı sayfalar değil, sayfaların ortaya çıkardığı veri hatalarıdır. **Altısı da otomatik denetimden geçiyordu:** derleme başarılı, şema doğrulaması temiz, ilişki denetimi geçiyor. Hepsi ancak oyunu bilen birinin sayfaya bakmasıyla görüldü.

| Hata                                                                             | Nasıl görüldü                                      |
| -------------------------------------------------------------------------------- | -------------------------------------------------- |
| `GustavX` katmanı hiç okunmamış — 12 alt sınıf eksik                             | Sehhar'ın alt sınıf listesinde Kem Silahşör yoktu  |
| Stats katman birleştirmesi değiştiriyordu, genişletmiyordu — 12 büyü elendi      | Katman eklenince büyü sayısı artacağına düştü      |
| `oyunVerisiÇıkar.mjs` hiç çalışmamış (mutlak yol)                                | Katman eklerken betik ilk kez çalıştırıldı         |
| Warlock büyü yapmıyor sanılıyordu (`WarlockSpellSlot`, `ActionResourceOverride`) | Sehhar künyesinde "Büyü yapmaz" yazıyordu          |
| Terminoloji ters — oyun "Yetenek" derken Skill'i kastediyor                      | Künyedeki "Yetenek" başlığı sorgulandı             |
| Astro bileşen adı ASCII başlamalı — etiket düz metin basılıyordu                 | Tablo sayfada `<İlerlemeTablosu … />` diye göründü |

**Alınan ders yol haritasına yazılıyor:** veri fazlarında "üretici çalıştı, derleme geçti" yeterli kanıt değildir. Kalan tür fazlarında (4–7) her tür için sayfalara bakılarak gözden geçirme adımı zorunludur.

### Reddedilen yaklaşımlar

- **Alt sınıfları düz bir bölümde tutmak** (`/alt-sınıflar/yabani-büyü`). Adresler kısalırdı ama çakışmayı çözmek için adres parçasına önek eklemek gerekirdi.
- **Alt sınıfa kendi sayfasını vermemek.** En az sayfayı verirdi ama Faz 1 şeması alt sınıfı sayfalı tür olarak tasarlamıştı ve 58 alt sınıf tek sayfaya yığılırdı.
- **Açılır kutuyla alt sınıf seçici.** Tek ekranda toplardı ama istemci JavaScript'i gerektirir ve alt sınıfların paylaşılabilir adresi olmazdı.
- **`Hidden` bayrağını kazanım süzgeci yapmak.** Oyun `RageUnlock`'u da gizli işaretliyor; barbarın 1. seviyesinden Hiddet düşerdi.
- ~~**Şemadaki enum adlarını oyunun terimlerine çevirmek**~~ (`yetenek` → `kabiliyet`). Gerekçesi güçlü ama 12 sınıf kaydını, üreticiyi ve bileşenleri etkiler; açık konu olarak `VeriŞeması.md`'ye yazıldı. **Ret Faz 4'te bozuldu (karar 36)** — iş yapıldı; artık `kabiliyet` Ability'yi, `yetenek` Skill'i karşılıyor. Reddin gerekçesi maliyetti, doğruluk değildi; Faz 4 zaten aynı kayıtlara dokunduğu için maliyet düştü.
- **Bileşen adını takma adla kullanmak** (`import SeviyeTablosu from "./İlerlemeTablosu.astro"`). Dosya adı en doğru kelimeyi korurdu ama "dosya adı bileşen adıyla aynıdır" kuralını delerdi.

### Sonraki fazlara taşınan

Üç madde devredildi. Akıbetleri 25 Ağustos 2026'da, Faz 4 kapandıktan sonra tek tek doğrulandı.

- **58 alt sınıfın avantaj/dezavantaj yorumları boş.** Sınıflarınki yazıldı ve gözden geçirildi; alt sınıflar Faz 8'in yorum katmanına bırakıldı. **Hâlâ açık** — 58 kaydın 58'i boş. Faz 8 yalnızca Faz 4'ün 92 kaydını sayıyordu; alt sınıflar o listeye işlendi ve fazın gerçek yükü 150 kayda çıktı.
- **Çevirisiz tanıtıcı sayacı yanıltıcı.** Sonradan elenen kayıtlar için yapılan aramaları da sayıyor. Çıkış koşulu Faz 4'tü ve **Faz 4 bu işi yapmadan kapandı; madde hiçbir faza devrolmadan sahipsiz kaldı.** Kapanışın ardından düzeltildi: `metin()` işarete tanıtıcıyı yazıyor, `kaydıBirleştir` işareti kayıt dosyaya yazılırken topluyor ve siliyor. Tek yazma hunisi orası olduğu için altı üretici de kapsanır. Rapor `birleştirici.mjs`'in `çeviriRaporuMetni()` işlevine taşındı ve **üç sayıyı ayrı basıyor:** yazılan kayıtlara giren (bugün 0), yalnızca aranan (27), hiçbir dilde bulunamayan (0).

  Aynı düzeltmede ikinci bir sessizlik kapandı: raporu **yalnızca `sınıfÜret` ve `büyüÜret` basıyordu.** Diğer dördünde Türkçesi olmayan bir tanıtıcı bir kayda girse hiçbir yerde görünmezdi. Artık altısı da aynı raporu veriyor.

  **Ders:** çıkış koşulu bir faz olan madde, o faz kapanırken tek tek gözden geçirilmezse buharlaşır; kapanış denetimi devralınan maddeleri de kapsamalıdır.

- **Sınıf kaynakları tabloda gösterilmiyor.** Hiddet, Ki puanı, Mistik Atış, Üstünlük Zarı gibi kaynaklar `ActionResource` ile veriliyor ama tablo yalnızca büyü yuvasını gösteriyor. Faz 9'a bırakılmıştı; **Faz 4'te yapıldı.** Seviye kayıtları `kaynaklar` alanı kazandı ve tablo, kaynak taşıyan sınıflarda koşullu bir sütun basıyor.

---

## Faz 4 — Irklar, Geçmişler, Marifetler ✅ **kapandı (25 Ağustos 2026)**

**Amaç:** Karakter oluşturma verisini tamamlamak.

**Tamamlanma koşulu:** Karakter oluşturma ekranında karşılaşılan her seçenek rehberde karşılığını buluyor.

### Kapanış denetimi

Koşul, bg3.wiki'nin karakter yaratımı adım listesine karşı tek tek sınandı:

| Yaratım adımı                        | Karşılığı                                    |
| ------------------------------------ | -------------------------------------------- |
| Irk (11 kök + 28 alt ırk)            | 40 kayıt                                     |
| Sınıf (12) ve alt sınıf (58)         | Faz 3'te üretildi, bu fazda doğrulandı       |
| Geçmiş (11)                          | 12 kayıt (11 seçilebilir + Avlanan)          |
| **Kabiliyet puanı dağıtımı**         | Kabiliyet Puanları sayfası (karar 55)        |
| **Tanrı seçimi** (Ruhban, 1. seviye) | 24 tanrı kaydı (karar 55)                    |
| Yetenek seçimi                       | Sınıf sayfalarında seçenekleriyle (karar 47) |
| Origin seçimi                        | Faz 7'ye tanımlı                             |
| Görünüm                              | Kozmetik, kapsam dışı                        |

Son iki adım denetimin kendisinde bulundu: kabiliyet dağıtımı ile tanrı seçimi yaratım ekranındaydı ve rehberde karşılıkları yoktu. Faz onlar eklenmeden kapatılmadı.

**Doğrulama:** altı üretici, üç denetim, `astro sync` ve `npm run build` — hepsi çıkış kodu 0; **372 sayfa**. Fazın kapsamındaki dosyalarda açık `TODO:`/`FIXME:` etiketi yok.

### Reddedilen yaklaşımlar

Bunlar denendi ya da önerildi ve gerekçeleriyle bırakıldı; yeniden tartışılmasın:

- **Tanrılara detay sayfası açmak.** Kayıt ad ve açıklamadan ibaret; 48 ince sayfa üretmek yerine liste sayfasında tam metin gösterilir.
- **Kabiliyetleri koleksiyon yapmak.** Altı kabiliyet bir kayıt kümesi değil, tek bir yaratım adımıdır. Oyun ayrıca kabiliyet açıklamalarını okunabilir veride tutmuyor; sayfa puan alım kurallarını ve sınıf başına önerilen dağıtımı anlatır.
- **Yorum bloklarını bu fazda yazmak.** Faz 8'e ertelendi — dört gözden geçirme turu boyunca her turda yeni veri eksiği çıktı; yorumu veri oturmadan yazmak yanlış veriye dayanan yorum yazmaktır.
- **`Story/Dialogs/` (1,7 GB) çıkarmak.** İlham hedeflerinin Act'ını bulmak için düşünüldü; örnekleme gösterdi ki diyaloglar hedeflere değil bayraklara başvuruyor. Gerekmiyor.
- **`Act0` önekini "önsöz" saymak.** Ad öneki tek başına ölçüt değil; o üç hedef global dosyada kayıtlı ve savaş sayacına bağlı (karar 53).

### Yapılanlar (23 Ağustos 2026)

| İş                 | Sonuç                                                                  |
| ------------------ | ---------------------------------------------------------------------- |
| `ırkÜret.mjs`      | **41 kayıt** — 11 kök, 28 alt ırk, 2 hikâyeye özgü                     |
| `geçmişÜret.mjs`   | **22 kayıt** — 11 seçilebilir, 11 Origin'e özgü, **542 ilham hedefi**  |
| `marifetÜret.mjs`  | **41 kayıt**                                                           |
| Sayfalar           | 176 → **390**                                                          |
| Faz 1 fixture'ları | 7 dosya silindi; `elf` ve `insan` silinip üreticiye yeniden yazdırıldı |

Alınan kararlar: **32** (Gustav katmanları), **33** (hikâyeye özgü kayıtlar), **34** (ırk adres zinciri), **35** (feat koşulları insana ait). Ayrıntı `Decisions/ProjeKararları.md`.

### İki şema varsayımı sınandı

**"Irklar yetenek puanı bonusu vermez" — doğrulandı.** Tüm ilerleme kayıtlarında `Ability(` araması 14 sonuç verdi ve hiçbiri ırk değil; Origin karakterler ve NPC'ler. Patch 5 sonrası BG3 puan dağıtımını gerçekten ırktan ayırmış, şemada alan olmaması doğruydu.

**"Geçmişler beceri yeterliliği ve ilham hedefi verir" — yarısı doğrulandı.** Beceri yeterlilikleri pasif üzerinden çözüldü. İlham hedefleri `Shared` katmanında **yoktu**; `Gustav.pak` araştırılınca `Backgrounds/BackgroundGoals.lsx` içinde eksiksiz çeviriyle bulundu (karar 32).

### Faz 3'ün dersi burada da işledi

Sayfalara bakmadan bulunamayacak üç şey çıktı ve üçü de otomatik denetimden geçiyordu:

- **Irk özellikleri üç kaynaktan geliyor.** Yalnızca `PassivesAdded`'a bakmak 14 ırkı özelliksiz bırakıyordu; `AddSpells` ve `ProgressionDescriptions` eklenince 8'e indi. Ayrıntı `Decisions/VeriŞeması.md`.
- **Astro, hiçbir sayfanın okumadığı koleksiyonu doğrulamıyor.** Şemaya alan eklendikten sonra derleme geçiyordu ama eski fixture'lar o alanı taşımıyordu; hata ancak ırk sayfaları eklenince görünecekti.
- **İlişki denetimi silinen feat'e yapılan atfı yakaladı.** Bir eşya kaydı `yetenek-gelistirme` feat'ine bağlıydı; resmî karşılığı `kabiliyet-artırımı`.

### Terminoloji düzeltmesi (kullanıcı denetimi)

Sayfalar açıldıktan sonra yapılan gözden geçirme, **karar 6'nın uygulanmadığını** ortaya çıkardı. Yedi arayüz terimi elle uydurulmuştu ve hepsinin oyunda karşılığı vardı:

| Uydurulan             | Oyunun terimi                |
| --------------------- | ---------------------------- |
| Featler               | **Marifetler**               |
| Beceri Yeterlilikleri | **Yetenek Yeterlilikleri**   |
| Karanlıkta Görüş      | **Karagörü**                 |
| Irk Özellikleri       | **Özellikler**               |
| Koşullar              | **Gereklilikler**            |
| Karakter Oluşturma    | **Karakter Yaratımı**        |
| Orta Zırh / Kalkan    | **Orta Zırhlar / Kalkanlar** |

Şema enum'ları da izledi: `beceri` → `yetenek`, `yetenek` → `kabiliyet`, `yetenek-puanı` → `marifet`, `feat` → `marifet`.

Önlem olarak `terimDenetimi.mjs` yazıldı ve `CLAUDE.md`'ye kural eklendi (karar 36). Betik son dört hatayı kendisi buldu.

Aynı gözden geçirmede üç işlevsel hata daha düzeltildi:

- **Kabiliyet puanı ölçütü eksikti.** `Ability(Strength, 1, 20)` yazımındaki boşluk yüzünden sabit puan veren marifetler kaçıyordu; 7 yerine **12** marifet işaretleniyor artık (karar 36).
- **Kardeş marifetler kopuk listeleniyordu.** Zırh zinciri ve altı Büyü Acemisi varyantı için `aile` alanı eklendi (karar 37).
- **Ana sayfa dört bölümü eşit gösteriyordu.** Marifet karakter yaratımında seçilmez; bölümler iki başlık altında gruplandı (karar 38).

### Bu fazda yapılan uygulama hataları

Veri bulguları yukarıda; bunlar **çalışma biçiminden** doğan hatalardır ve ayrı tutulur çünkü önlemleri de farklıdır.

| Hata                                          | Ne oldu                                                                                                                                                                                                                      | Önlem                                                                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Zincirleme yeniden adlandırma ters sırada** | `beceri → yetenek` ve `yetenek → kabiliyet` bu sırayla uygulandı; ikinci adım birincinin ürettiği adları da yakaladı ve iki enum aynı adı aldı. Depo derlenmez hâle geldi.                                                   | Zincir **kuyruktan başa** uygulanır. Yer tutucu çözüm değildir — `§yetenek` içindeki `yetenek` hâlâ eşleşir. `VeriŞeması.md` terminoloji bölümüne yazıldı. |
| **Toplu metin değiştirmenin kapsam taşması**  | `feat → marifet` kaydırması içerik klasörü adını (`Feats` → `Marifets`) ve **oyunun kendi dosya yollarını** (`Feats/Feats.lsx`) da değiştirdi. Sıralamayla ilgisi yok; sorun dokunulmaması gereken bölgelerde çalıştırmaktı. | Birden fazla dosyayı tek seferde değiştiren betik yazılmaz; düzenleme araçlarıyla dosya dosya ilerlenir. Onarım da öyle yapıldı.                           |
| **Doğrulama çıktısının süzülmesi**            | `npm run build 2>&1 \| grep … \| tail -3` kullanıldı; hata satırı listenin başındaydı ve kesildi, yalnızca "Complete" satırları göründü. Derleme başarısızken üç kez "temiz" bildirildi.                                     | Sonuç **çıkış kodundan** okunur. `HatKullanımı.md`'ye yazıldı.                                                                                             |
| **Denetim betiğinin sessiz yanlış sonucu**    | Hasar türü denetimi "0 bulgu" dedi; betikteki bir kaçış hatası yüzünden hiçbir metni taramamıştı. Gerçek sayı 3 çelişki + 17 boş alandı.                                                                                     | Bir denetim **sıfır bulgu** raporluyorsa önce betiğin gerçekten çalıştığı doğrulanır — taranan kayıt sayısı da basılır.                                    |

Dördü de aynı kökten geliyor: **sonucu kanıtlamadan doğru varsaymak.** Üçü kullanıcı tarafından, biri betik tarafından yakalandı.

### Beşinci hata: onarımın tamamlandığı varsayıldı

Yukarıdaki ilk iki hata "onarıldı" diye kapatılmıştı. Kapatılmamıştı. Sayfalara ikinci kez bakıldığında Yarı-Elf açıklamasında **"kabiliyetkli"** diye bir kelime duruyordu — `becerikli` iki kez kaydırılmıştı.

İzi sürülünce kapsam çıktı:

| Bulgu                                                                      | Sayı                          |
| -------------------------------------------------------------------------- | ----------------------------- |
| Oyunun kendi cümlesi bizim kaydımızda bozulmuş                             | **9 kayıt**                   |
| `sınıfÜret.mjs`'de yanlış etiket kalıbı (`SelectSkills` → "kabiliyet seç") | 2 kalıp, **19 etiket**        |
| Elle yazılmış yorumda karışan terim                                        | 4 metin                       |
| Yeniden adlandırmadan kalan öksüz alan                                     | 1 (`kabiliyetYeterlilikleri`) |

Kalıbın kendi dosyasında çelişki görünüyordu: Türkçesi "kabiliyet seç" derken İngilizcesi "Choose {adet} skill" diyordu. Kimse bakmamıştı.

**Neden hiçbir denetim yakalamadı:** `terimDenetimi.mjs` yalnızca `tr.json` ve `en.json`'a bakıyor. İçerik kayıtlarına, üretici kalıplarına ve elle yazılan yorumlara bakan bir denetim yoktu.

**Önlem — `metinDenetimi.mjs`:** her içerik kaydındaki Türkçe metin oyunun sözlüğünde aranır; bulunamayanın terim eşlemesi geri alınıp yeniden aranır. Geri alınmış hâli sözlükte varsa metni bozan biziz. Betik 2273 metin tarar, dokuz bozulmanın dokuzunu da buldu. **BOZUK bulgu varsa çıkış kodu 1'dir.**

**Ders:** "onarıldı" demek için onarımın kendisi de kanıtlanmalıdır. Dört hatanın ortak kökü buradaki beşincide bir kez daha tekrarlandı.

### İkinci gözden geçirmenin veri bulguları

Terim bozulmasının yanında üç veri hatası daha çıktı ve üçü de yine otomatik denetimden geçiyordu:

- **Irk boyutu miras alınmıyordu.** Cüce "Küçük", Altın Cüce "Orta" diyordu. Küçük boyut etiketi yalnızca kök ırkta durur; sekiz alt ırk yanlıştı (karar 40).
- **Yüce Elf'in tek özelliği sayfada yoktu.** `SelectSpells` rapor edilip atlanıyordu; sayfa "bu alt ırk kendi özelliği eklemez" diyordu (karar 41).
- **İki "Yüce Elf" sayfası vardı.** Astarion'un gizlenme kaydı ayrı bir ırk gibi görünüyordu (karar 42).

Bu turda ayrıca `koşullar` alan adı altı koleksiyonda da `gereklilikler` yapıldı (karar 39). Irk sayısı 41 → **40**, sayfa sayısı 390 → **388**.

### Üçüncü gözden geçirme: dış kaynaklarla karşılaştırma

Rehberdeki İngilizce metinler kullanılarak sınıflar, ırklar, geçmişler ve marifetler bg3.wiki ve diğer kaynaklarla karşılaştırıldı.

**Temiz çıkanlar.** 41 marifetin adı birebir tuttu; kabiliyet puanı veren 12 marifet doğru — bg3.wiki'nin kendi listesi Heavy Armour Master'ı atlamış, bizimki doğruydu. Önkoşullu marifet sayısı 5'te doğrulandı (Spell Sniper, War Caster ve Ritual Caster'ın önkoşulu yok). 12 sınıf ve 58 alt sınıfın adları, hit zarları, alt sınıf seviyeleri, kurtarma ve zırh yeterlilikleri tam. Seçilebilir 11 geçmişin yetenek yeterlilikleri tam. Drow, Ejderdoğan, Tiefling ve Githyanki eksiksiz.

**Bulunan hatalar ve kapatılma biçimleri:**

| Bulgu                                                                  | Karar |
| ---------------------------------------------------------------------- | ----- |
| Cüce soyu Küçük gösteriliyordu; oyunda Orta                            | 44    |
| On "Origin geçmişi" oyuna hiç girmemişti                               | 43    |
| Altın Cüce, Orman Elfi, Orman Yarı-Elfi, Yarı-Ork özellik kaybediyordu | 45    |
| 177 sınıf seviyesi toplam 442 kazanımını göstermiyordu                 | 46    |

**Ders:** ilk iki gözden geçirme veriyi kendi içinde tutarlı buldu; bu tur onu **dışarıdan** sınadı ve en büyük iki eksiği o buldu. Üretici raporları ikisini de söylüyordu — "tanınmayan seçim yönergesi: AddSpells" satırı aylardır çıktının içindeydi. **Üretici raporunun her satırı okunmalıdır; "bilinen gürültü" diye geçilen satır bir eksiklik bildirimidir.**

Karşılaştırma yapılan kaynaklar `Decisions/VeriŞeması.md` içinde listelidir.

### Dördüncü gözden geçirme: kapsam denetimi

Kullanıcının sorusu doğrudandı: _"defalarca kez yanıldık… şu anda da eksik bilgi veriyor muyuz?"_ Cevap evetti ve bu kez tahminle değil **sayarak** bulundu.

Kapsam dört katmanda sayıldı — paket, mod katmanı, dosya, yönerge. Yordamın tamamı `Decisions/VeriŞeması.md` içindedir ve her veri fazında tekrarlanmalıdır.

| Katman          | Sonuç                                                                             |
| --------------- | --------------------------------------------------------------------------------- |
| Paket (48 adet) | Temiz — açılmayan tek paket `Patch8_HotFix9.pak`, içinde veri yok                 |
| Mod katmanı     | Temiz — hedef veriyi taşıyan tüm katmanlar okunuyor                               |
| Dosya           | **Kayıp vardı** — 73 dosya adının 22'si okunuyordu; bir klasör hiç çıkarılmıyordu |
| Yönerge         | **Kayıp vardı** — dört yönerge işlenmiyor, üçü listesini açmıyordu                |

Kapatılanlar: kararlar **47** (seçim listeleri), **48** (kaynak ilerlemesi), **49** (kalan iki yönerge), **50** (tooltip ifadeleri). Bunlarla birlikte sınıf ve ırk tablolarındaki **her** yönerge işleniyor; üreticinin "tanınmayan seçim yönergesi" satırı artık hiç basılmıyor ve 216 büyünün hiçbirinde çözülmemiş yer tutucu kalmadı.

Bu 12 pasif de kapatıldı: çözücü toplama, çarpma, bölme ve `max()` taşıyan ifadeleri anlayan küçük bir dilbilgisine dönüştü. **Sınıf ve büyü kayıtlarının hiçbirinde çözülmemiş yer tutucu kalmadı.**

### Beşinci gözden geçirme: sayfaya dört soru

Kullanıcı dört somut soru sordu ve dördü de gerçek bir kusura işaret etti. Üçü veriyi yanlış gösteriyordu, biri gösterim koduydu.

| Soru                                            | Bulgu                                                                  | Karar             |
| ----------------------------------------------- | ---------------------------------------------------------------------- | ----------------- |
| "Sinsi Saldırı Yükü" diye bir kaynak var mı?    | Var ama oyun onu **gizliyor**; 87 kaynağın 59'u iç sayaç               | 51                |
| Çabuk Ayaklar'ın açıklaması neden boş?          | `[3]` yer tutucusu dolmuyordu; indeksleme kuralı çözüldü               | 45 (genişletildi) |
| Alt sınıf seçimleri neden görünmüyor?           | Veri vardı; **alt sınıf sütunu** `seçenekler` bloğunu render etmiyordu | —                 |
| Irklar özelliklerini seviye seviye vermiyor mu? | Veriyor; üretici `Level` alanını hiç okumuyordu                        | 52                |

### Altıncı gözden geçirme: "seviye" neyin seviyesi?

Kullanıcı ilham hedeflerindeki "seviye" başlıklarını sorguladı: _"oyunda ilham hedeflerinin seviyeleri ile ilgili bir şey görmemiştim."_ Görmemişti çünkü **öyle bir kavram yok** — alan tecrübe tablosundaki satır numarasıydı (karar 53).

Ardından dört hedefin Act'ı belirlenemedi diye işaretlenince şunu söyledi: _"bu hedeflerin mutlaka Act'leri belli olmalı, prosedürel olmayan hikâyeli bir oyunda her şey mutlaka bir yerde kayıtlıdır."_

**Haklıydı ve aramayı sürdürmek doğru sonucu verdi** — ama beklenenden farklı bir sonuç. Hedefler `DB_GLO_Backgrounds_Goal` yüklemiyle bir **ada** kaydediliyor ve adın öneki Act'ı veriyor. İlk desenim kayıtların dördüncü argümanlı biçimini kaçırdığı için 9 hedefi "kayıtsız" sanmıştı; desen düzeltilince sayı 4'e indi ve orada durdu.

O dördünün kaydı gerçekten yok — çünkü **oyunda tetiklenmiyorlar.** bg3.wiki üçünü doğruladı. Kullanıcının hatırladığı şey doğruydu: hedefler karakter ekranındaki listede görünüyor; görünmeyen şey tamamlanabilmeleri.

**Ders:** "veride yok" ile "oyunda yok" aynı şey değildir; ama ikisi de bir bulgudur. Aramayı bırakmadan önce arama deseninin kendisi sınanmalıdır — ilk desen %98 doğruydu ve kalan %2 yanlış sonuca götürüyordu.

### Yedinci gözden geçirme: tek sinyale güvenmek

Kullanıcı Avlanan geçmişinde üç hedefin "Giriş" bölümünde görünmesini sorguladı: _"bu ilham hedefleri giriş bölümünde tamamlanabilecek gibi durmuyorlar."_

Durmuyorlardı. Kapsamı **yalnızca kayıt adının önekinden** okuyordum ve o üç hedefin adı `Act0_HauntedOne_…` diye başlıyordu. Ama kayıtları `GLO_Backgrounds.txt`'in _global_ bölümündeydi ve tetikleyicileri `HauntedOne_RoundKillTracking` — bir savaş sayacı. `Act0` adda kalmış bir artıktı.

İki sinyali karşılaştırınca tablo çıktı: 538 kaydın 526'sında ad ve dosya aynı şeyi söylüyor, 12'sinde ayrışıyorlar ve **ayrışma iki farklı türde** — üçünde dosya doğru, dokuzunda ad doğru (yama dosyaları). Kural üç adıma çıktı (karar 53).

**Ders:** iki sinyal varsa ikisi de okunur. Biri seçilip diğeri atılacaksa, önce **nerede ayrıştıkları** sayılır — bu turda ayrışma oranı %2'ydi ve o %2 yanlış cevabı veriyordu. "Çoğunlukla doğru" bir ölçüt, ölçüt değildir.

Aynı ders bu fazda üçüncü kez çıktı: `SHORT` etiketi (karar 44), `RewardLevel` (karar 53) ve şimdi kayıt adı öneki. Üçünde de tek bir alan okunmuş, doğruladığı sanılmış, doğrulanmamıştı.

Üçüncüsü ayrı bir dersi taşır: `seçenekler` bloğu bileşenin **iki** kazanım sütunundan yalnızca birine eklenmişti. Toplu düzenleme "hepsi değişti" dedi, ama ikinci sütunun biçimlendirmesi farklı olduğu için eşleşmemişti. **Aynı işi yapan iki blok varsa ikisi de tek tek doğrulanır.**

**Ders:** "veri tam" demek bir ölçüm sonucudur, izlenim değil. Ölçüm dört katmanı da saymadan yapılmış sayılmaz.

### Sekizinci gözden geçirme: marifetler

Sınıf, ırk ve geçmiş bölümlerine uygulanan denetim marifetlere de uygulandı. Üç eksik çıktı, üçü de veride hazır duruyordu:

| Bulgu                                                      | Kapsam                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| `Requirements` alanı hiç okunmuyordu                       | 5 marifet — karar 35 çürüdü                                             |
| `Selectors` alanı hiç okunmuyordu                          | 19 marifet; "seçtiğin dört silah" yazıyordu ama hangi dört olduğu yoktu |
| `nasılAlınır` 41 kaydın 41'inde boş ve hiç gösterilmiyordu | Alan kaldırıldı; kural liste sayfasına taşındı                          |

Ayrıca liste sayfası "sınıfların çoğu 4., 8. ve 12. seviyede" diyerek Dövüşçü'nün 6. ve Düzenbaz'ın 10. seviyesini gizliyordu; düzeltildi.

**Doğrulanıp değişmeyenler:** tekrarlanabilir marifet sayısı (2 — Ritüelci'nin `CanBeTakenMultipleTimes` alanı tanımlı ama `false`), çoklu pasif veren 12 marifetin özetleri (pasifleri zaten anlatıyorlar).

**Ders:** karar 35 kendi içinde tutarlıydı ve yanlıştı. "Bu veriden okunamaz" hükmü, veriyi okumanın yolu bulunduğunda **yeniden açılmalıdır** — karar 50 o yolu bulmuştu ama karar 35 kimse bakmadığı için ayakta kaldı. Kapatılmış bir karar, dayandığı varsayım çürüdüğünde kendiliğinden çürümez; birinin bağlantıyı kurması gerekir.

### Kalan işler

- [x] ~~**Yorum blokları.**~~ **Faz 8'e ertelendi (25 Ağustos 2026).** 92 kaydın `avantaj`/`dezavantaj` alanları boş (40 ırk, 11 geçmiş, 41 marifet). Gerekçe: bu alanlar veri değil yorumdur ve Faz 8 zaten yorum katmanıdır. Ayrıca dört fazdır her turda yeni veri eksiği çıkıyor; yorumu veri oturmadan yazmak, yanlış veriye dayanan yorum yazmak olur. Faz 8'de büyü ve eşya verisi de elde olacağı için karşılaştırmalı yorum yazmak da mümkün olur.
- [x] ~~**Marifet gereklilikleri.**~~ **Veriden çözüldü (25 Ağustos 2026, karar 54)** — elle yazılması gerekmiyordu. Karar 35'in "uydurma metin gerektirir" gerekçesi karar 50 ile çürüdü: terim oyunun sözlüğünden, bağlaç bizden.
- [x] ~~**Sayfaların oyun bilgisiyle gözden geçirilmesi.**~~ **Sekiz turda tamamlandı.** Boyut mirası (40), Yüce Elf'in bazbüyüsü (41), çift sayfa (42), kesilmiş geçmişler (43), Cüce boyutu (44), açıklama kapsamları (45), `AddSpells` (46), seçim listeleri (47), kaynaklar (48), kalan yönergeler (49), tooltip ifadeleri (50), kaynak görünürlüğü (51), ırk özellik seviyesi (52), ilham hedefleri (53), marifet verisi (54), yaratımın eksik iki adımı (55).

  Denetimde açık bırakılan üç madde kanıtla kapandı:
  - **Ejderdoğan boyutu:** bg3.wiki Dragonborn sayfası "Size: Medium" diyor; "orta" varsayımı doğruymuş.
  - **Özelliksiz ırklar:** 4'ten 3'e indi (Altın Cüce düzeldi). Kalan üçü beklenen — bg3.wiki iki Drow alt ırkı için _"No additional mechanical features"_ diyor, Ejderdoğan kökünün özellikleri renk alt ırklarında.
  - **Origin geçmişlerinin hedefleri:** konu düştü; o 10 geçmiş kesilmiş içerikti ve üretimden çıkarıldı (karar 43).

  **Faz 7'ye devredilen tek not:** Vampir (Astarion) kaydının tek özelliği miras aldığı bazbüyü seçimi; ısırık ve ölümsüz dirençleri görünmüyor. Hikâyeye özgü olduğu için yaratım koşulunun dışındadır.

---

## Faz 5 — Büyü Veritabanı 🔶 **sürüyor** — 5a–5e kapandı, 5f gözden geçirmesi açık

**Amaç:** Büyü ve cantrip kayıtlarının doğrulanması, sayfalanması ve yorumlanması.

**İlk adım:** kapsam denetimi. Fazın açılışında yapılan denetim **sayfa açılmadan** üç veri hatası buldu (aşağıda); kayıtlar tamamlanmadan sayfa açmak, eksik büyüleri bağlanamaz durumda ekrana koymak olurdu.

**Faz 4'ten devralınan iş:** büyü sayfaları açıldığında **kapsam denetimi büyülere de uygulanmalı** (`Decisions/VeriŞeması.md` → "Kapsam denetimi"). Dört faz üst üste aynı desen çıktı: kayıt sayısı doğru göründü, okunmayan bir alan ya da dosya vardı. Büyülerde `Interrupt.txt`, `Status_*.txt` ve `TooltipExtraTexts.lsx` hâlâ okunmuyor.

**Kayıtlar Faz 2'de üretildi: 216 büyü.** Bu belge önceden "600+" diyordu; o tahmin, oyunun stats dosyalarındaki büyü biçimli tüm kayıtları sayıyordu. Şemanın büyü türünü karşılayan — yani bir büyü listesinde geçen ve `seviye` ile `okul` taşıyan — gerçek sayı 215'ti; Faz 4'te `Gustav` katmanı eklenince Gölge Bıçağı da ölçütü karşılayıp 216'ya çıktı. **216 da eksiktir** — açılış denetimi bunu gösterdi.

### Açılış denetimi — 26 Ağustos 2026

Seviye kayıtlarındaki büyü seçenekleri (202 benzersiz ad) büyü kayıtlarıyla eşleştirildi; **19'u hiçbir kayda karşılık gelmiyordu.** Sebepleri ayrı ayrı çıkarıldı:

| Sebep                                                                  | Kaç ad | Örnek                                                                                  |
| ---------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| `Level` alanı yok ama `IsSpell` bayrağı ve okul var — bazbüyü eleniyor | 2      | Gözbağı (Thaumaturgy), Gürültülü Kılıç (Booming Blade)                                 |
| **Varyant birleştirmesi kendi adı olan kaydı yutuyor**                 | 13     | `Projectile_RayOfFrost_Monk` = "Dağ Soğuğu", ana kayda birleşip Buz Işını'na dönüşüyor |
| Gerçekten büyü değil — seviye yok, okul yok, `IsSpell` yok             | 4      | Su Kırbacı, Ateş Yılanın Dişleri                                                       |

**Varyant birleştirmesinin ölçütü fazla geniş.** Karanlık'ın drow varyantı ile ana kaydı **aynı adı** taşır; birleşmeleri doğrudur. Dört Element disiplinleri ise ana büyüden `using` ile türetilmiştir ama oyunda **kendi adları** vardır. Ölçüt "aynı `using` kökü" değil, "aynı `using` kökü **ve** aynı gösterim adı" olmalıdır.

**`IsSpell` bayrağı temiz bir ayraçtır.** Seviyesiz 181 adayın 177'si bu bayrağı taşımıyor ve hepsi sınıf yeteneği: Vahşi Suret, Savaş Ustası manevraları, Kurnaz Aksiyon, Channel Divinity, Gizli Saldırı. Faz 2'nin "seviyesiz 111 yetenek" maddesi bu kümedir; ayrı koleksiyonun sınırı bu bayraktır.

**Yayında bir terim hatası bulundu.** Sınıf tablosu "Büyü yuvaları" diyor; oyun **Büyü Haneleri** diyor. 140 sayfayı etkiliyor. `terimDenetimi.mjs` bunu KESİN değil ŞÜPHELİ saymış: bizim İngilizce etiketimiz `"Spell slots"`, sözlükte `"Spell Slots"` — eşleşme büyük harf farkında kaçmış. Betiğin karşılaştırması harf duyarsız yapılacak.

### Fazda alınan kararlar

- **Karar 56 — okul, kullanım süresi ve hasar türü enum'ları oyunun terimlerine çevrilir.** Yalnızca gösterim metni değil enum değerleri de değişir. Gerekçe karar 36'nın aynısıdır ve burada ek bir dayanak var: alt sınıf kimlikleri (`büyücü-oluşturma`, `büyücü-sakınma`, `büyücü-efsun`, `büyücü-illüzyon`, `büyücü-ölüm-büyüsü`, `büyücü-dönüştürme`) **zaten oyunun terimlerini kullanıyor**, büyü şeması ise aynı sekiz okula başka adlar veriyordu. Tek kod tabanında iki adlandırma bırakmak, her yeni dosyada aynı kararı yeniden tartıştırır.
- **Karar 57 — büyü bağları üretim anında çözülür.** İlerleme kayıtlarındaki `seçenekler` hedef alanı kazanır; üretici büyü listesi UUID'sinden kayda çözer ve dosyaya yazar. Bileşenin ada bakarak eşleştirmesi reddedildi: "Yıldırım Oku" iki ayrı büyünün resmî çevirisidir ve ada bakan yöntem yanlış sayfaya gider; ayrıca bir ad değişirse bağ sessizce kopar ve hiçbir denetim yakalamaz. Çözülemeyen seçenek bağsız düz metin kalır ve üretici raporlar — ada düşen yedek yol yoktur.
- **Karar 58 — sınıf yetenekleri kendi koleksiyonunda toplanır.** Vahşi Suret, manevralar, Channel Divinity, Kurnaz Aksiyon ve Dört Element disiplinlerinin büyü olmayanları büyü şemasına sokulmaz. Büyü şeması `seviye` (0–6) ve `okul` alanlarını zorunlu tutar; bu kayıtların ikisi de yoktur ve alanları nullable yapmak şemanın büyü tanımını çözerdi.
- **Karar 59 — büyü listesi istemci JS'i ile canlı filtrelenir.** 216+ kayıtta seviye, okul, hasar türü, konsantrasyon ve ritüel eksenleri statik gruplamayla karşılanamaz. Rehberin ilk istemci JS'idir; filtre durumu adres satırına yazılır, böylece filtrelenmiş görünüm paylaşılabilir kalır ve JS kapalıyken liste tam hâliyle görünür.

### Alt fazlar

| Alt faz | İş                                                  |
| ------- | --------------------------------------------------- |
| **5a**  | ✅ **kapandı** — kapsam denetimi ve veri boşlukları |
| **5b**  | ✅ **kapandı** — terminoloji                        |
| **5c**  | ✅ **kapandı** — büyü sayfaları ve süzgeç           |
| **5d**  | ✅ **kapandı** — sınıf hareketleri koleksiyonu      |
| **5e**  | ✅ **kapandı** — seçeneklerin kayıtlara bağlanması  |
| **5f**  | 🔶 **sürüyor** — sayfalara bakarak gözden geçirme   |

Sıra gerekçesi: veri tamamlanmadan bağlama yapılırsa Gürültülü Kılıç neredeyse her büyücü sayfasında bağsız kalır; terminoloji sayfalardan önce oturmazsa 432 sayfa yanlış terimle doğar.

### 5a — kapandı (26 Ağustos 2026)

**Büyü sayısı 216 → 224.** Gelen 10 kaydın ikisi denetimin bulduğu eksik bazbüyü (Gözbağı, Gürültülü Kılıç), sekizi oyunda kendi adı olan doğuştan biçim (karar 60). Düşen 2 kayıt `IsSpell` taşımadığı için sınıf yeteneği sayıldı ve dosyaları silindi; 5d'de kendi koleksiyonlarında üretilecekler (karar 58). Büyü koleksiyonunda insan yazımı alan yoktu, silmede kayıp olmadı.

**Okuyucunun iptal kusuru düzeltildi (karar 61).** `data "X" ""` bir yokluk değil iptaldir. Etkisi dardı ve tamamı düzeltmeydi: Gölge Bıçağı'nın hasar türü ateşten psişiğe döndü, doğuştan Kavurucu Çarpma'dan üst seviye etkisi kalktı (doğuştan büyü üst seviyeye çıkarılamaz), ve **12 büyüden keşiş sınıfı düştü** — keşiş Ateş Topu öğrenemez, karşılığı olan disiplini alır.

**`hasarTürü` → `hasarTürleri` dizisi (karar 56'nın kapsamı dışında, ayrı gerekçe).** Alan tek değer tutuyordu ve 8 büyü iki tür veriyor. Türler artık üç kaynaktan birleşiyor: `DamageType` alanı, `TooltipDamageList` ve `DescriptionParams`. Yol haritasının "doğrulanmalı" dediği Böcek Sürüsü çözüldü — zehir ve delme verir.

**`Interrupt.txt` okunmaya başlandı.** Reaksiyon bedeli büyüde yazmıyor: Şeytani Sitem'in `UseCosts` alanı yalnızca büyü hanesi der. Bedeli ayrı bir `InterruptData` kaydı taşır ve büyü ona `InterruptPrototype` ile işaret eder. Tepki büyüsü 2'den 4'e çıktı; Şeytani Sitem "Aksiyon" görünecekti.

**`Status_*.txt` ve `TooltipExtraTexts.lsx` okundu, gerek çıkmadı.** İlki durum tanımlarıdır; şemanın hiçbir alanı onlara bakmıyor. İkincisi hasar ifadelerine ve `TooltipOnSave` alanına iliştirilen niteleyici metinlerdir ("kurtarırsa yarı hasar"). Şemada karşılığı yok; **`kurtarmaZarı` alanının yanına bir "kurtarırsa ne olur" alanı 5c'de değerlendirilecek** — sayfa kurtarma zarını söyleyip sonucunu söylememeli.

**Birleştirici artık şema dışı alanları buduyor.** `alanSırası` kaydın tam alan listesidir; dışında kalan anahtar artık üretilmeyen eski bir alandır. Budama olmadan bir şema alanını yeniden adlandırmak imkânsızdı — eski ad dosyada kalıyordu ve ancak içerik klasörü silinerek temizleniyordu. Budanan her ad altı üreticinin de raporunda görünür; sessiz olsaydı `alanSırası`'na yazılmayı unutulan bir alan her kayıttan silinirdi.

**Doğrulama:** altı üretici ikinci çalıştırmada 924 kaydın hiçbirine dokunmuyor; `ilişkiDenetimi`, `terimDenetimi`, `metinDenetimi` çıkış kodu 0; `npm run build` 372 sayfa.

### 5b — kapandı (26 Ağustos 2026)

**Üç enum oyunun terimlerine çevrildi (karar 56).** Sekiz okulun altısı, üç kullanım süresinin üçü ve on üç hasar türünün altısı tutmuyordu. Kimlikler okul eki taşıdığı için iki kayıt yeniden adlandı: `yıldırım-oku-yıkım` → `yıldırım-oku-oluşturma`, `yıldırım-oku-dönüşüm` → `yıldırım-oku-dönüştürme`. Kullanılmayan `uzun-hazırlık` değeri silindi.

**`büyüYuvaları` → `büyüHaneleri`.** Oyun "Hane" der; kod ve ekran "yuva" diyordu ve etiket **140 yayındaki sayfada** yanlış duruyordu. Değişen yalnızca etiket değil, kavramın kod içindeki bütün adları — şema alanı, iki işlev, iki değişken, bir desen sabiti, CSS sınıfları ve 12 yorum. Birleştiricinin yeni budaması sayesinde eski anahtar 574 kayıttan kendiliğinden düştü ve bunu raporladı.

**Denetimin kendi kusuru düzeltildi.** `terimDenetimi` bu hatayı KESİN değil ŞÜPHELİ saymıştı — İngilizce eşleşme harfe duyarlıydı ve `"Spell slots"` ile `"Spell Slots"` tutmuyordu. Ters dizin artık birebir bulamazsa harfe duyarsız arıyor. Düzeltme ilk çalıştırmada **ikinci bir gerçek hata** buldu: kabiliyet tablosunun "büyü" rozeti; oyun "spellcasting" için "Büyü Yapmak" diyor. Rozet "büyü kullanma" oldu ve istisna listesinin sözleşmesi netleşti — liste artık doğrulanmış terimlerin kısaltmalarını da kapsıyor, ama yalnızca tam terim rehberde bir yerde geçiyorsa.

**Doğrulama:** üreticiler ikinci çalıştırmada 949 kaydın hiçbirine dokunmuyor; üç denetim çıkış kodu 0; `npm run build` 372 sayfa; derlenmiş çıktıda sihirbaz sayfası "Büyü Haneleri" ve 42 hane hücresi basıyor, eski `yuva` sınıfı hiçbir sayfada kalmadı.

### 5c — kapandı (26 Ağustos 2026)

**Sayfa sayısı 372 → 822.** Dil başına 1 liste + 224 büyü sayfası. Adres haritası `büyüListesi` ve `büyü` konumlarını, rota dosyası iki satır kazandı; rehber ana sayfasına Büyüler bölümü eklendi.

**Süzgeç istemci JS'i ile çalışıyor (karar 59) ama liste sunucuda tam basılıyor.** Form `hidden` doğar ve betik onu açar: JavaScript çalışmazsa süzgeç hiç görünmez, 224 büyü olduğu gibi okunur. Beş eksen — seviye, okul, hasar türü, konsantrasyon, ritüel — eksen içinde VEYA, eksenler arasında VE ile birleşir. Süzgeç durumu adres satırına yazılır, böylece `?seviye=0&hasar=ateş` paylaşılabilir bir görünümdür.

**İki alan eklendi (karar 62).** `kurtarmaBaşarısı` ve `ekKural`; kaynakları Faz 5a'nın "gerek çıkmadı" dediği `TooltipExtraTexts.lsx` ile `ExtraDescription`. Aynı geçişte `kurtarmaZarı` → `kurtarmaAtışı`, menzilin "Kendine" değeri → "Kendin", ve kullanılmayan `malzeme` bileşeni silindi.

**Parşömen kuralı yazıldı** — Faz 3'ten devralınan madde. Sınıf listesinin altında duruyor, çünkü asıl yanlış izlenimi o liste veriyor.

**Sayfa yazarken çıkan iki hata:**

- `define:vars` Türkçe değişken adını istemci betiğine taşımıyor; `süz()` her çağrıda `ReferenceError` veriyordu. Metin `data-` özniteliğine taşındı. Hata sessiz değildi ama yalnızca tarayıcı konsolunda görünüyordu — derleme temiz geçti.
- Süzgeci temizleme düğmesi kutuları boşaltıyor ama listeyi güncellemiyordu: `reset` olayı kutular temizlenmeden önce tetikleniyor ve sonrasına ertelemek için kullanılan `requestAnimationFrame` **arka plan sekmesinde hiç çalışmıyor.** Sıfırlama artık elle yapılıyor; zamanlamaya bağlı değil.

**Doğrulama:** üreticiler ikinci çalıştırmada hiçbir kayda dokunmuyor; üç denetim çıkış kodu 0; `npm run build` 822 sayfa. Süzgeç tarayıcıda sınandı: adres satırından kurulum, beş eksenin birlikte süzmesi, boş sonuç durumu ve temizleme düğmesi çalışıyor; iki dilde de etiketler doğru.

### 5d — kapandı (27 Ağustos 2026)

**182 sınıf hareketi üretildi** ve sahibine göre gruplanmış tek liste sayfasında toplandı (karar 63). Faz 2'nin "seviyesiz 111 yetenek" maddesi böylece kapandı; 5a'da silinen iki kayıt (Küçük Çağırım: Su Yarat, Mantar İstilası) burada geri geldi.

**Sahiplik için üçüncü bir yol açıldı: pasif zinciri.** İlerleme bir pasif seçtirir, pasif hareketi `UnlockSpell(...)` ile açar. Bu yol olmadan 15 hareket sahipsiz kalıyordu ve **Savaş Ustası manevralarının tamamı** onların arasındaydı.

**Okuma katmanı `büyüVerisi.mjs`'e ayrıldı.** İki üretici aynı kaynağı okuyor; Faz 2'de aynı mantık kopyalanınca her kopyada ayrı bir hata doğmuştu. Ayırmanın yan kazancı: pasif yolu büyülere de uygulandı ve **16 büyünün sınıf listesi düzeldi** — Sehhar'ın Kadim Cilt Paktı bazbüyüleri, Kolcu'nun Gözde Düşman seçenekleri, Ejder Kökenli'nin ata rengine göre verdiği büyüler.

**Kapsam dışı kalan 9 kayıt adıyla raporlanıyor:** beş ejderdoğan nefesi ve Astral Kültür ırktan, iki Hücum hareketi marifetten gelir. Dokuzuncusu Kutsal Eller: Güçlü Şifa — yalnızca Minthara'nın NPC listesinde geçiyor ve oyuncuya bağlanamıyor. **Bilinen bir boşluktur;** sessiz kalmaması için üretici her çalıştırmada adını basar.

**Sayfa yazarken çıkan hata:** bir hareket birden fazla sahibin altında görünüyor (182 kayıt, 209 görünüm) ve her görünüş aynı `id` çapasını basıyordu. Geçersiz HTML ve 5e'nin bağlayacağı çapayı belirsiz kılan bir kusur; çapa artık yalnızca ilk görünüşe veriliyor. Derleme bunu da yakalamıyordu.

**Doğrulama:** yedi üretici ikinci çalıştırmada **1131 kaydın hiçbirine dokunmuyor**; üç denetim çıkış kodu 0; `npm run build` 824 sayfa; derlenmiş çıktıda 12 sınıf bölümü, 54 alt sınıf başlığı, 209 hareket kaydı ve 182 benzersiz çapa var.

### 5e — kapandı (27 Ağustos 2026)

**Seviye tablosundaki 10.882 büyü seçeneğinin tamamı bağlandı** — 10.826'sı büyü sayfasına, 56'sı sınıf hareketleri listesindeki çapasına. Bağsız kalan seçenek yok; Faz 5'in tamamlanma koşulu karşılandı.

**Bağ üretim anında çözülüyor (karar 57).** `seçenekler` artık düz metin dizisi değil; her seçenek `metin` ile birlikte `hedefBüyü` ve `hedefHareket` alanlarını taşıyor. İkisi ayrı çünkü Astro'nun `reference()` yardımcısı tek koleksiyon hedefler; ikisi de `null` ise seçenek düz metindir — yetenek, marifet ve Büyüötesi seçenekleri böyledir. Çözülemeyen büyü seçeneği raporlanır ve **ada düşen yedek yol yoktur**; yedek yol eksik bir kaydı "bağlanmış" gösterip kapsam hatasını gizlerdi.

**Kimlik ataması ortak katmana taşındı.** Bağ kurmak kayıt kimliğini bilmeyi gerektiriyor ve kimliği iki üretici ayrı ayrı hesaplıyordu; `sınıfÜret` de hesaplasaydı üç kopya olurdu. Artık `büyüVerisi.mjs` "hangi kayıt var, hangi koleksiyona ait ve kimliği ne" sorusunun tek otoritesi — üreticiler kimliği hesaplamaz, okur. Katmanın "büyüye özgü alan yorumlamam" kuralının bilinçli istisnasıdır: `seviye` ve `okul` yalnızca kaydın **var olup olmadığını** belirlediği için orada okunur.

**Dördüncü okuyucu kopyası da kalktı.** `sınıfÜret` dokuz stats dosyasını ve büyü listelerini kendi başına okuyordu; o da ortak katmana bağlandı.

**Doğrulama:** yedi üretici ikinci çalıştırmada 1131 kaydın hiçbirine dokunmuyor — kimlik ataması taşındıktan sonra büyü ve hareket çıktısı **bit düzeyinde aynı**. Üç denetim çıkış kodu 0; `npm run build` 824 sayfa. Derlenmiş çıktıda sihirbaz sayfası 689 büyü bağı, Dört Element Ekolü sayfası 56 hareket çapası basıyor ve **çapaların tamamı hedef sayfada mevcut**.

### 5f — sürüyor (27 Ağustos 2026'da başladı)

Gözden geçirme **kullanıcının sayfaları gezmesiyle** yürüyor; Faz 3'ün dersi gereği "üretici çalıştı, derleme geçti" kanıt sayılmıyor. İlk turda ana sayfalarda 22 nokta işaretlendi ve her birinin ne tür bir sorun olduğu tek tek soruldu.

**Bulunan kusurların ortak deseni: metinlerin geliştiriciye göre yazılmış olması.** Ana sayfa girişi veri hattını anlatıyordu, bölüm kartları site mekaniğini ("filtreler şuna göre süzer"), geçmiş sayfası "hiçbir betikte kaydı yok" diyordu. Bunlar tek tek yanlış değil, **yanlış okuyucuya** yazılmıştı.

**Kapanan 19 madde:**

- **Metin:** ana giriş, dört bölüm kartı, iki bölüm girişi, "Rehber büyüyor" kutusu ve sürüm satırı yeniden yazıldı ya da kaldırıldı. Kart özeti artık bölüm sayfasının girişinden **ayrı bir alandır** (`kartÖzeti`) — aynı metnin iki bağlamda kullanılması kusurun kaynağıydı. Sayılar koleksiyondan geliyor, metne elle yazılmıyor.
- **Ana sayfa yapısı:** "Oyun Evreni" grubu açıldı ve Tanrılar oraya taşındı — her karakterin önüne çıkan bir yaratım adımı değil. "Seviye İlerlemesi" başlığı **"Karakter Kazanımları"** oldu; büyülerin bir kısmı 1. seviyede gelir, başlık yanıltıcıydı.
- **Sağlık zarı açıklandı.** Oyuncu "d12 ne demek" diye sordu ve haklıydı: BG3'te seviye atlarken zar atılmaz, sağlık sabit gelir; zar yalnızca kısa dinlenmede harcanır. Şema `başlangıçSağlığı` ve `seviyeBaşınaSağlık` alanlarını kazandı (`BaseHp`, `HpPerLevel`), kart rozeti `d12` yerine **`12 / +7 sağlık`** gösteriyor.
- **Seviye tablosu.** Seçenekler virgülle dizilmek yerine satır satır duruyor ve **açıklamalarıyla** geliyor — açıklama zaten çözülüyor, `seçenekler()` onu atıyordu. Alt Sınıf Seçimi ve (Ruhban'da) Tanrı Seçimi satırları seçeneklerini listeliyor ve hepsi bağlı. Kazanımlar türe göre ayrıldı: Ruhban 1. seviye hücresi 12 satırdan 4 özellik + katlanan "11 büyü kazanılır" bloğuna indi.
- **Süzgeç ortak bileşene taşındı** (`Süzgeç.astro`): katlanabilir, ada göre arama var, "Hasar yok" ekseni ve kullanım süresi eksenleri eklendi, ve marifet ile tanrı sayfalarında da çalışıyor. Eksenler veri olarak verilir; Faz 2'nin kopyalama dersi tekrarlanmadı.

**Oyunun kendi metnindeki iki kusur ayırt edildi:**

- `</LSTag>` sınırında kaybolan boşluk ("Hızlandırve"). Sözlükte 41 yerde var, kayıtlarımıza **2'si** giriyor. Çözücü iki yanı da harfse boşluk koyuyor.
- Derin Pakt üç paktı tek paragrafta anlatıyor. Bütün içerikte **tek** kayıt; bölme veriyi bozmamak için **gösterimde** yapılıyor.

**Açıklama içindeki büyü adları bağlandı.** Oyun hangi sözcüğün hangi büyü olduğunu `<LSTag Type="Spell" Tooltip="Target_Haste">` ile söylüyor; bağ o etiketten kuruluyor, addan değil. Bu şart: açıklamada "Hızlandır" yazıyor ama büyünün kayıttaki adı **"İvmelen"** — ada bakan yöntem yanlış sayfaya giderdi ya da hiç bulamazdı.

**Yetenek enum'unun 12 anahtarı** oyunun terimlerine çevrildi (`gizlenme` → `gizlilik`, `algı` → `tespit`, `hayatta-kalma` → `yaban-irfanı`…); karar 56'nın aynısı.

**Irk özelliğindeki bazbüyü seçimi bağlandı (karar 69).** Doğrulama sırasında bulundu: 86 ırk özelliğinin 3'ü açıklamasız duruyordu ve üçü de aynı "1 bazbüyü seç" seçicisiydi. Oyunun açıklaması yok çünkü o bir kazanım değil seçim. Irk ilerlemelerinin tamamında tek bir `SelectSpells` listesi var — 16 bazbüyü, hepsi kayda bağlandı. Seçenek şekli tek tanıma indirildi ve `ırkÜret` ortak büyü katmanına bağlanınca **beşinci okuyucu kopyası** da kalktı.

**Yetenek sayfaları açıldı (karar 70).** 18 kayıtlık koleksiyon, liste ve detay sayfaları, ana sayfada kart; 824 → **862 sayfa**. Seviye tablosundaki yetenek seçenekleri artık bağlı (Ozan sayfasında 54 bağ, 18 benzersiz hedef, kırık yok).

**Bu fazın en önemli düzeltmesi burada yapıldı.** "Oyunda yetenek açıklaması yok, metni biz yazarız" diye kaydedilmişti — **yanlıştı.** Açıklama sözlükte terimi tekrar etmediği için ada göre arama onu bulamamıştı. Metin `Public/Game/GUI/Library/Tooltips.xaml` içinde duruyor ve 18 yeteneğin de 6 kabiliyetin de resmî Türkçesi var. Kabiliyet bağı da çıkarım değil: `GLO_Skillchecks.txt` her satırda açıkça yazıyor.

Kapsam denetiminin beşinci tekrarı: **veri "yok" demeden önce onu tutan dosya aranmalı.** Bu kez dosyayı bulan şey, `LSTag Tooltip="Acrobatics"` etiketinin nereye çözüldüğünü sormaktı.

**Irk hareketleri koleksiyonu açıldı (karar 71).** Ölçüm üç küme gösterdi: ırkların verdiği 24 kayıttan **15'i zaten büyüydü** — eksik olan tek şey ırk sayfasının onlara bağlanmasıydı — **9'u hiçbir koleksiyonda yoktu** ve **0'ı sınıf hareketiydi.** Dokuzu kendi koleksiyonunu, bölümünü ve sayfalarını aldı; 862 → **882 sayfa**. Irk sayfalarındaki 32 özellik bağının hepsi çalışıyor.

İki kayıt aynı adı taşıyordu ("Ateş Nefesi", sütun ve koni) ve **ayrı tutuldu** — birleştirmek Pirinç Ejderdoğan seçen oyuncudan gerçek bir mekanik farkı saklardı. Ek `Shape` alanından gelir, açıklama metninden değil: Asit ve Yıldırım kayıtları da `Square` olduğu hâlde metinleri onlara "koni" diyor.

**Bölüm girişine yanlış bir cümle yazılacaktı.** "Uzun dinlenmede tazelenirler" denecekti; `Cooldown` alanı üç ayrı değer taşıyor (kısa dinlenme, uzun dinlenme, savaş başına) ve birinde hiç yok. Cümle yerine `tazelenme` alanı eklendi.

### 5f — sıradaki oturumda yapılacaklar

Kullanıcının işaretlediği 22 maddenin tamamı kapandı. Kalan iş gözden geçirmenin kendisidir:

| İş                                          | Alınan karar                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Yetenek sayfaları** (işaret 5)            | ✅ **kapandı** — 18 kayıtlık koleksiyon, liste ve detay sayfaları, seviye tablosundaki seçenekler bağlandı. Ad, açıklama ve kabiliyetin üçü de oyundan gelir; tek kelime yazılmadı (karar 70).                                                                                                                                                                                    |
| **Irktan gelen hareketler** (işaret 19, 15) | ✅ **kapandı** — 9 kayıtlık `ırkHareketleri` koleksiyonu, kendi bölümü ve sayfaları; ırkların verdiği 15 gerçek büyü de büyü sayfalarına bağlandı (karar 71).                                                                                                                                                                                                                     |
| **Vampir'in yeri** (işaret 16, 17, 18)      | ✅ **kapandı** — kayıt kök düzeye çıkarıldı, adres `ırklar/vampir` oldu ve künyeye oyunun `DisplayTypeUUID` alanından `yaratıkTürü` geldi (karar 68). İşaret 18 bir veri eksiği değilmiş: `UndeadHighElfRevealed`'ın ilerleme tablosu Yüce Elf'inkiyle **birebir aynı** (`5fd1dfd5-…`), yani oyun bu ırka ırk düzeyinde hiçbir ek özellik vermiyor — vampirlik hikâyeden geliyor. |

**Gözden geçirme ana sayfaların ötesine geçmedi.** İşaretlenen 22 nokta ana sayfalarda bulunmuştu; sınıf, ırk, büyü, yetenek ve hareket sayfalarının tek tek gezilmesi sürüyor. Faz 3'ün dersi gereği fazı kapatan şey üretici çıktısı değil bu gezinti olacak.

**Çalışma notu:** şema her değiştiğinde **dev sunucusu yeniden başlatılmalı ve `.astro/` silinmelidir.** Bu oturumda üç kez `undefined` ve "0 sonuç" görüldü; üçünde de sebep eskimiş içerik önbelleğiydi, kod değildi. `dist` her seferinde doğruydu.

**Devralınan üç madde alt fazlara dağıtıldı ve üçü de kapandı:**

- **Faz 2'den — `Selectors` çözümlemesi ✅ (5e).** 574 seviye kaydının 212'si boş görünüyordu çünkü kazanımların bir kısmı pasif olarak değil `SelectSpells(<büyüListesiUUID>, adet, seviye)` biçiminde verilir. Faz 3 sayıyı, Faz 4 adları çözdü; boş kayıt **53'e** indi. Kalan tek iş adları büyü sayfalarına bağlamaktır — **5e**.
- **Faz 4'ten — `hasarTürü` miras zincirinden kirleniyor ✅ (5a).** Üretici `DamageType` alanını `using` zinciriyle yukarı yürüyerek buluyor. Bir kayıt üst kaydından türetilip hasar türünü yalnızca kendi `DescriptionParams` alanında değiştiriyorsa, üretici üst kaydın türünü yazıyor. Gölge Bıçağı `using "Shout_FlameBlade"` yüzünden **psişik** yerine **ateş** gösteriyor. Ölçülen kapsam: 216 büyünün 3'ünde alan metinle çelişiyor (Gölge Bıçağı kesin hata; Buz Fırtınası hem soğuk hem ezici verdiği için şema sınırı; Böcek Sürüsü doğrulanmalı), 17'sinde alan boş olduğu hâlde metinde hasar türü geçiyor — bir kısmı doğru boştur (direnç büyüleri), bir kısmı gerçek eksiktir. Çözüm yönü: kayıt kendi `DescriptionParams`/`TooltipDamageList` alanında bir tür adlandırıyorsa miras yerine o kullanılır. `hasarTürü` tek değer tuttuğu için çift hasarlı büyüler ayrıca ele alınmalıdır — **5a**.
- **Faz 3'ten — parşömen kuralı ✅ (5c).** BG3'te büyü parşömenlerini **her sınıf kullanabilir**; masaüstü kuralından ayrılan bir noktadır. Rehber bunu hiçbir yerde söylemiyor ve büyü kayıtlarındaki `sınıflar` alanı "yalnızca bu sınıflar kullanabilir" izlenimi veriyor — **5c**.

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

**Devralınan yorum işi — 150 kayıt.** İki fazdan geliyor:

- **Faz 3'ten, 58 kayıt:** alt sınıfların `avantaj`/`dezavantaj` yorumları. 12 sınıfınki Faz 3'te yazıldı ve gözden geçirildi; alt sınıflar bu faza bırakıldı.
- **Faz 4'ten, 92 kayıt:** 40 ırk, 11 geçmiş, 41 marifet. Faz 4'te yazılmadı çünkü altındaki veri hâlâ oturuyordu; yanlış veriye dayanan yorum, yorumun kendisini de yanlış yapar. Marifet gereklilikleri bu listedeydi ama veriden çözüldü (karar 54).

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
