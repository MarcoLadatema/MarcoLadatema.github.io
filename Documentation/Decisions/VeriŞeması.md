# Veri Şeması

Baldur's Gate 3 Rehberi'nin 12 içerik türü, alan listeleri ve enum değerleri. Faz 1'in çıktısıdır.

Kararlar için `ProjeKararları.md`, faz planı için `../Roadmap/YolHaritası.md`.

**Kayıt tarihi:** 22 Ağustos 2026

---

## Ortak taban

Kendi sayfası olan her tür şu beş alanı taşır:

| Alan           | Tür          | Açıklama                                                            |
| -------------- | ------------ | ------------------------------------------------------------------- |
| `ad`           | `{ tr, en }` | Oyunun resmî çevirisinden gelir (karar 6)                           |
| `adresParçası` | `{ tr, en }` | Adres parçası; dile göre ayrışır (karar 7)                          |
| `özet`         | `{ tr, en }` | Tek cümle. Desenin "Ne" parçası; kart ve liste sayfalarında görünür |
| `ikon`         | metin        | Oyunun `.pak` arşivinden çıkarılan ikonun yolu (karar 13)           |
| `patchSürümü`  | enum         | Kaydın hangi yamaya karşı doğrulandığı                              |

Dosya adı standart §10 gereği Türkçe `kebab-case`'dir ve **kaydın iç kimliğidir**. Kayıtlar birbirine bu kimlikle atıf verir; adresler `adresParçası`'ndan üretilir. İkisi ayrı tutulur çünkü oyunun Türkçe adı yamayla değişirse dosya adı değişir ama kaydın adresi korunabilir.

### `slug` alan adı kullanılamaz

Alan önce `slug` diye adlandırıldı ve derleme kırıldı. **Astro'nun içerik katmanı `slug` adını kendisi için ayırmıştır** — kaydın kimliği olarak kullanır. Alan `{ tr, en }` nesnesi olduğu için Astro hepsini `[object Object]` diye yorumladı, bütün kayıtlar aynı kimliği aldı ve `reference()` atıfları çözülemez oldu.

Doğru ad `adresParçası`'dır. Kısıt yalnızca ada uygulanır; alanın içeriği ve amacı değişmedi.

Ana sitenin blog koleksiyonu `slug: z.string()` kullanır ve çalışır — çünkü düz metin, Astro'nun beklediği türdür. Sorun ad ile tür birlikte kullanıldığında doğuyor.

### Çok dilli alan biçimi

Alan-öncelikli: `"ad": { "tr": "...", "en": "..." }`. Dil-öncelikli biçim (`"tr": { "ad": ... }`) reddedildi.

**Gerekçe:** Fazlar 3–7'de işin ağırlığı veri doğrulamadır. Alan-öncelikli biçimde bir alanın iki dili yan yana durur ve çeviri tek bakışta karşılaştırılır; dil-öncelikli biçimde iki blok arasında gezmek gerekir. Ayrıca dile bağlı olmayan alanlar (seviye, nadirlik, act) metinlerin arasında kalır ve kayıt tek parça okunur.

**Bedeli:** Ana sitenin 7 içerik kaydı ve onları okuyan bileşenler bu biçime taşınır. Standart §10 zaten bu biçimi tarif ediyordu; taşıma çelişkiyi kapatır.

### Sayfası olan ve gömülü türler

Her tür kendi sayfasını almaz. **Seviye kaydı** sınıf sayfasının içinde bir ilerleme tablosu satırıdır; kendi adresi yoktur, bu yüzden `adresParçası` ve `özet` taşımaz.

---

## Desen blokları

Yol haritasındaki _Ne / Nerede / Nasıl alınır / Gereklilikler / Avantaj / Dezavantaj_ deseni her türde geçerli değildir — bir sınıfın "nerede bulunur"u, bir eşyanın "hangi seviyede açılır"ı yoktur. Desen zorunlu bir kalıp değil, türlerin seçtiği bir menüdür.

| Blok            | Tür                              | Hangi türlerde                                                                                               |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `nerede`        | `{ tr, en }`                     | eşya, güçlendirme                                                                                            |
| `nasılAlınır`   | `{ tr, en }`                     | eşya, güçlendirme, büyü, başarım. **Marifette yoktur** — edinme kuralı bütün marifetlerde aynıdır (karar 54) |
| `gereklilikler` | `{ tr, en }`                     | eşya, büyü, ırk, geçmiş, başarım, marifet. Adı Faz 4'te `koşullar`dan geçti (karar 39)                       |
| `kaçırılabilir` | boolean                          | eşya, güçlendirme, başarım                                                                                   |
| `ilişkiler`     | nesne[]                          | eşya, marifet, büyü, güçlendirme, alt sınıf                                                                  |
| `avantaj`       | `{ tr: string[], en: string[] }` | başarım dışında hepsi                                                                                        |
| `dezavantaj`    | `{ tr: string[], en: string[] }` | başarım dışında hepsi                                                                                        |

`avantaj` ve `dezavantaj` madde listesidir, tek metin bloğu değil — rehberde okunma biçimi budur. İki dilin madde sayısı `.refine()` ile eşitlenir; aksi halde bir dilde eksik madde sessizce kalır.

**Başarımın avantajı ya da dezavantajı yoktur.** Desenin gerçekten bir menü olduğunu gösteren tür budur; zorunlu kalıp olsaydı başarıma boş iki alan yazmak gerekirdi.

`kaçırılabilir` yalnızca kalıcı güçlendirmelere değil eşyalara da uygulanır — BG3'te bir görevin başarısız olması, bir NPC'nin ölmesi veya bir nesnenin yok edilmesi eşyayı kalıcı olarak erişilmez kılabiliyor. Rehberin en çok işe yarayan uyarısı bu.

### `ilişkiler` bloğunun biçimi

```
{ tür: türAdı, kimlik: metin, ilişkiTürü: ilişkiTürü, açıklama: { tr, en } }[]
```

Sinerji ve alternatif tek blokta toplanır; `ilişkiTürü` ikisini ayırır. Ayrı iki alan açmak aynı yapıyı iki kez tanımlamak olurdu.

**Bilinen sınırı:** Astro'nun `reference()` yardımcısı tek bir koleksiyonu hedefler, bu yüzden türler arası atıf elle `{ tür, kimlik }` çifti olarak tutulur. Zod bu çiftin gerçek bir kayda karşılık geldiğini doğrulayamaz.

Boşluğu `src/BG3/Scripts/ilişkiDenetimi.mjs` kapatır:

```bash
node src/BG3/Scripts/ilişkiDenetimi.mjs
```

Betik bütün kayıtları tarar, her bağın hedefini kimlik tablosunda arar ve eksik hedefte sıfırdan farklı çıkış kodu döner.

**Açık nokta:** Betik şimdilik elle çalıştırılıyor. `package.json`'a bir npm betiği eklemek onu CI'a bağlardı ama ayırma izini bir dosya daha büyütür (karar 23'ün listesi). Otomatikleştirme kararı Faz 10'un içerik denetimi işiyle birlikte verilecek.

---

## "Build'e etki eder" ölçütü

Karar 10 eşya seçimini nadirliğe değil oynanışa etkisine bağladı ve ölçütün yazılı kurala bağlanmasını Faz 1'e bıraktı. Ölçüt şudur:

Bir eşya, kuşanıldığında veya kullanıldığında şunlardan **en az birini** yapıyorsa rehbere girer:

1. **Bir sayıyı değiştirir** — yetenek puanı, AC, kurtarma zarı, saldırı zarı, hasar, hız, inisiyatif, büyü zorluk sınıfı
2. **Yeni bir yetenek verir** — karakterin başka türlü sahip olmadığı bir eylem, bonus eylem, tepki veya büyü
3. **Bir kural durumunu değiştirir** — direnç, bağışıklık, avantaj/dezavantaj, yeterlilik, bir koşuldan muafiyet
4. **Kaynak ekonomisini değiştirir** — ek büyü yuvası, bir sınıf yeteneğinin ek kullanımı, kısa dinlenmede yenilenme

Hiçbirini yapmıyorsa girmez: hikâye eşyaları, satış eşyaları, üretim malzemeleri, kozmetik.

### Ölçütün sınır noktaları

| Sınır                                         | Karar                                 | Gerekçe                                                                                                                                  |
| --------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Jenerik silah ve zırh (Longsword, Chain Mail) | **Girmez**                            | Yol haritasının ~600-800 eşya tahmini bunu var sayıyor. Temel ekipman bilgisi sınıf sayfalarındaki yeterlilik anlatımında verilir        |
| Tüketilebilirler                              | **Yalnızca build'i şekillendirenler** | Yetenek puanını sabitleyen elixir bir build'in tamamını değiştirir ve 1. maddeyi karşılar. İyileştirme iksiri ve sıradan parşömen girmez |

---

## Tür alan listeleri

Aşağıdaki tablolarda ortak taban tekrar edilmez. `→` işareti başka bir kaydın kimliğine atıf demektir.

### 1. Sınıf (12 kayıt)

| Alan                     | Tür                 | Not                             |
| ------------------------ | ------------------- | ------------------------------- |
| `hitZarı`                | enum                | `d6` / `d8` / `d10` / `d12`     |
| `birincilKabiliyet`      | kabiliyet[]         |                                 |
| `kurtarmaYeterlilikleri` | kabiliyet[]         | İki değer                       |
| `zırhYeterlilikleri`     | zırhTürü[]          | Boş olabilir                    |
| `silahYeterlilikleri`    | silahYeterliliği[]  |                                 |
| `büyüKabiliyeti`         | kabiliyet \| `null` | Büyü yapmayan sınıflarda `null` |
| `altSınıfSeviyesi`       | sayı                | Alt sınıfın seçildiği seviye    |
| `avantaj` / `dezavantaj` | liste               |                                 |
| `sıra`                   | sayı                | Görüntüleme sırası              |

### 2. Alt sınıf (58 kayıt)

| Alan                     | Tür                 | Not                                                   |
| ------------------------ | ------------------- | ----------------------------------------------------- |
| `sınıf`                  | → sınıf             |                                                       |
| `büyüKabiliyeti`         | kabiliyet \| `null` | Alt sınıf büyü kazandırıyorsa dolu (Faz 3'te eklendi) |
| `avantaj` / `dezavantaj` | liste               |                                                       |

### 3. Seviye kaydı (574 kayıt, gömülü)

Kendi sayfası yoktur; sınıf sayfasındaki ilerleme tablosunu besler. `adresParçası` ve `özet` taşımaz.

| Alan           | Tür                  | Not                                                        |
| -------------- | -------------------- | ---------------------------------------------------------- |
| `sınıf`        | → sınıf              |                                                            |
| `altSınıf`     | → altSınıf \| `null` | Kazanım sınıfın tamamına aitse `null`                      |
| `seviye`       | sayı                 | 1–12                                                       |
| `kazanımlar`   | nesne[]              | Her biri `{ ad, açıklama, tür }`                           |
| `büyüYuvaları` | sayı[] \| `null`     | Seviye başına yuva sayısı; büyü yapmayan sınıflarda `null` |

### 4. Marifet (41 kayıt)

| Alan                     | Tür          | Not                                                                |
| ------------------------ | ------------ | ------------------------------------------------------------------ |
| `gereklilikler`          | `{ tr, en }` | `Requirements` alanından çözülür; 5 marifet (karar 54)             |
| `kabiliyetPuanıVerir`    | boolean      | Seçtirerek ya da sabit; 12 marifet                                 |
| `tekrarlanabilir`        | boolean      | İki marifet                                                        |
| `seçimler`               | nesne[]      | `{ ad, seçenekler }`; `Selectors` alanından, 19 marifet (karar 54) |
| `aile`                   | nesne[]      | `{ marifet, bağ }`; bağ `önkoşul` / `açar` / `kardeş` (karar 37)   |
| `ilişkiler`              | ilişki[]     | İnsana ait editoryal bağ                                           |
| `avantaj` / `dezavantaj` | liste        |                                                                    |

### 5. Büyü (216 kayıt)

| Alan                           | Tür                    | Not                    |
| ------------------------------ | ---------------------- | ---------------------- |
| `seviye`                       | sayı                   | 0 = cantrip            |
| `okul`                         | büyüOkulu              |                        |
| `kullanımSüresi`               | kullanımSüresi         |                        |
| `menzil`                       | `{ tr, en }`           |                        |
| `konsantrasyon`                | boolean                |                        |
| `ritüel`                       | boolean                |                        |
| `bileşenler`                   | bileşen[]              |                        |
| `hasarTürü`                    | hasarTürü \| `null`    |                        |
| `kurtarmaZarı`                 | yetenek \| `null`      |                        |
| `üstSeviyeEtkisi`              | `{ tr, en }` \| `null` |                        |
| `sınıflar`                     | → sınıf[]              | Kimlerin öğrenebildiği |
| `nasılAlınır`, `gereklilikler` | `{ tr, en }`           |                        |
| `avantaj` / `dezavantaj`       | liste                  |                        |

### 6. Eşya (~600-800 kayıt)

| Alan                                     | Tür            | Not                       |
| ---------------------------------------- | -------------- | ------------------------- |
| `tür`                                    | eşyaTürü       |                           |
| `nadirlik`                               | nadirlik       |                           |
| `bulunduğuAct`                           | sayı           | 1–3                       |
| `nerede`, `nasılAlınır`, `gereklilikler` | `{ tr, en }`   |                           |
| `kaçırılabilir`                          | boolean        |                           |
| `etkiler`                                | `{ tr, en }`[] | Ölçütü karşılayan etkiler |
| `ilişkiler`                              | nesne[]        |                           |
| `avantaj` / `dezavantaj`                 | liste          |                           |

### 7. Kalıcı güçlendirme

| Alan                                     | Tür          | Not                          |
| ---------------------------------------- | ------------ | ---------------------------- |
| `bulunduğuAct`                           | sayı         |                              |
| `kaçırılabilir`                          | boolean      | Geri dönüşü olmayan seçimler |
| `nerede`, `nasılAlınır`, `gereklilikler` | `{ tr, en }` |                              |
| `etki`                                   | `{ tr, en }` |                              |
| `ilişkiler`                              | nesne[]      |                              |
| `avantaj` / `dezavantaj`                 | liste        |                              |

### 8. Irk (41 kayıt, alt ırklar dahil)

| Alan                     | Tür             | Not                                                              |
| ------------------------ | --------------- | ---------------------------------------------------------------- |
| `üstIrk`                 | → ırk \| `null` | Alt ırksa üstünü gösterir; ikiden derin yuvalanabilir (karar 34) |
| `hız`                    | sayı            | Metre; soy zinciri boyunca **toplanır**                          |
| `boyut`                  | boyut           |                                                                  |
| `karanlıkGörüş`          | sayı \| `null`  |                                                                  |
| `özellikler`             | nesne[]         | `{ ad, açıklama }`; üç ayrı kaynaktan toplanır                   |
| `hikâyeyeÖzgü`           | boolean         | Karakter yaratımında seçilemez (karar 33)                        |
| `gereklilikler`          | `{ tr, en }`    |                                                                  |
| `avantaj` / `dezavantaj` | liste           |                                                                  |

### 9. Geçmiş (22 kayıt)

| Alan                     | Tür          | Not                                                |
| ------------------------ | ------------ | -------------------------------------------------- |
| `yetenekYeterlilikleri`  | yetenek[]    | İki değer                                          |
| `ilhamHedefleri`         | nesne[]      | `{ ad, açıklama, ödülSeviyesi }`; toplam 542 hedef |
| `hikâyeyeÖzgü`           | boolean      | Origin karakterin geçmişi, seçilemez (karar 33)    |
| `gereklilikler`          | `{ tr, en }` |                                                    |
| `avantaj` / `dezavantaj` | liste        |                                                    |

### 10. Origin karakter

| Alan                     | Tür                          | Not                                |
| ------------------------ | ---------------------------- | ---------------------------------- |
| `ırk`                    | → ırk                        |                                    |
| `başlangıçSınıfı`        | → sınıf                      |                                    |
| `geçmiş`                 | → geçmiş                     |                                    |
| `benzersizÖzellik`       | `{ ad, açıklama }` \| `null` |                                    |
| `oynanabilir`            | boolean                      | Baş karakter olarak seçilebilir mi |
| `avantaj` / `dezavantaj` | liste                        |                                    |

### 11. Build önerisi

| Alan                     | Tür             | Not                                              |
| ------------------------ | --------------- | ------------------------------------------------ |
| `sınıfDağılımı`          | nesne[]         | `{ sınıf, altSınıf, seviye }` — multiclass dahil |
| `ırk`, `geçmiş`          | → ırk, → geçmiş |                                                  |
| `anahtarEşyalar`         | → eşya[]        |                                                  |
| `anahtarMarifetler`      | → marifet[]     |                                                  |
| `oynanışTarzı`           | `{ tr, en }`    |                                                  |
| `avantaj` / `dezavantaj` | liste           |                                                  |

### 12. Başarım (~54 kayıt)

Platformdan bağımsızdır — Steam, GOG ve PS5'te aynı küme, PS5 yalnızca "kupa" der. Bu yüzden tür adı platform taşımaz.

Ana sitedeki `başarılar` koleksiyonuyla karışmaz: Türkçe "başarı" (kişisel ödül) ile "başarım" (oyun içi hedef) ayrımını zaten yapıyor.

| Alan                           | Tür              | Not                                          |
| ------------------------------ | ---------------- | -------------------------------------------- |
| `gizli`                        | boolean          | Oyun içinde açıklaması gizlenen başarımlar   |
| `kaçırılabilir`                | boolean          | Tek oynanışta kalıcı olarak kaçırılabilir mi |
| `bulunduğuAct`                 | sayı \| `null`   | Belirli bir act'e bağlı değilse `null`       |
| `zorlukGerektirir`             | zorluk \| `null` | Bazıları Tactician veya Honour Mode ister    |
| `nasılAlınır`, `gereklilikler` | `{ tr, en }`     |                                              |

`avantaj` ve `dezavantaj` **taşımaz**.

---

## Enum değerleri

Standart §10 gereği enum değerleri Türkçe `kebab-case`'dir.

| Enum             | Değerler                                                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `patchSürümü`    | `patch-8` — her yeni yamada bir değer eklenir                                                                                    |
| `yetenek`        | `güç`, `çeviklik`, `dayanıklılık`, `zeka`, `bilgelik`, `karizma`                                                                 |
| `nadirlik`       | `sıradan`, `nadir-olmayan`, `nadir`, `çok-nadir`, `efsanevi`, `hikâye`                                                           |
| `büyüOkulu`      | `koruma`, `çağırma`, `kehanet`, `büyüleme`, `yıkım`, `yanılsama`, `ölü-büyüsü`, `dönüşüm`                                        |
| `kullanımSüresi` | `eylem`, `bonus-eylem`, `tepki`, `uzun-hazırlık`                                                                                 |
| `bileşen`        | `sözel`, `hareket`, `malzeme`                                                                                                    |
| `boyut`          | `küçük`, `orta`                                                                                                                  |
| `eşyaTürü`       | `silah`, `zırh`, `kalkan`, `miğfer`, `pelerin`, `eldiven`, `bot`, `yüzük`, `kolye`, `tüketilebilir`                              |
| `hasarTürü`      | `kesici`, `delici`, `ezici`, `ateş`, `soğuk`, `yıldırım`, `asit`, `zehir`, `ışıma`, `nekrotik`, `güç`, `gök-gürültüsü`, `psişik` |
| `kazanımTürü`    | `özellik`, `büyü`, `yeterlilik`, `marifet`                                                                                       |
| `ilişkiTürü`     | `sinerji`, `alternatif`                                                                                                          |
| `zorluk`         | `gezgin`, `dengeli`, `taktik`, `onur`                                                                                            |
| `türAdı`         | `ilişkiler` bloğunun hedefleyebildiği türler: `sınıf`, `alt-sınıf`, `marifet`, `büyü`, `eşya`, `güçlendirme`, `ırk`, `geçmiş`    |

---

## Örnek kayıtlar (fixture)

Her tür için `src/content/BG3/` altında en az üç kayıt bulunur. Bunlar **rehber içeriği değil, şemayı sınayan fixture'lardır**; hiçbir sayfa henüz onları render etmez.

Türkçe adlar ve açıklamalar bize aittir. Karar 6 terminolojiyi oyunun resmî yerelleştirmesine bağladığı için bu metinler Faz 2'de `.loca` dosyalarından gelen karşılıklarla **tamamen değiştirilecektir**.

Oyun verisine bakmadan doldurulamayan alanlar uydurulmadı; açık bir işaret taşıyorlar:

> "Faz 2'de oyun verisinden doldurulacak." / "To be filled from game data in Phase 2."

İki fixture kümesi ayrıca dikkat ister:

- **Origin karakterlerin ırk/sınıf/geçmiş eşleşmeleri** yalnızca mevcut fixture kümesinden seçilebildi. `gale` doğrudur; diğer ikisi yapısal olarak geçerli ama oyundaki gerçek eşleşmeleri yansıtmaz. Faz 3'te düzeltilecek.
- **Başarım adları** gerçek başarım adları değildir. Doğru adlar kaynak kararı verilmeden yazılamazdı, bu yüzden açıkça örnek olduğu belli adlar kullanıldı.

### Sınamanın gösterdikleri

- 12 koleksiyonun tamamı şemayı geçiyor, derleme uyarısız.
- `reference()` atıfları çözülüyor: alt sınıf → sınıf, seviye kaydı → sınıf, build → sınıf/alt sınıf/ırk/geçmiş/eşya/marifet.
- `.refine()` çalışıyor. `avantaj` listesinden bir İngilizce madde silindiğinde derleme şu hatayla durdu: `sınıflar → barbar ... avantaj: Madde sayısı iki dilde eşit olmalı`.

---

## Oyun verisi karşılıkları — sınıf ailesi

Bu bölüm Faz 2'de, oyunun kendi dosyaları okunarak yazıldı (22 Ağustos 2026). Sınıf, alt sınıf ve seviye kaydı türlerini kapsar; kalan türler kendi fazlarında eklenecektir.

### Kaynak dosyalar

Hepsi `Shared.pak` içinden çıkar ve **düz `.lsx` (XML) biçimindedir** — `.lsf` dönüşümü gerekmez.

| Dosya                                               | Verdiği                                                |
| --------------------------------------------------- | ------------------------------------------------------ |
| `Public/*/ClassDescriptions/ClassDescriptions.lsx`  | Sınıf ve alt sınıf tanımları                           |
| `Public/*/Progressions/Progressions.lsx`            | Seviye seviye kazanımlar, yeterlilikler, büyü yuvaları |
| `Public/*/Progressions/ProgressionDescriptions.lsx` | Kazanımların gösterim kuralları ve gizlenenler         |
| `Public/*/Stats/Generated/Data/Passive.txt`         | Pasif yeteneklerin adı ve açıklaması                   |

### Üç birleştirme kuralı

Bunlar öngörülmemişti ve hattın doğruluğu için zorunludur.

**1 — Veri BEŞ mod katmanına bölünmüştür ve beşi de okunur** (karar 32; Faz 2'de üç sanılıyordu). Bölünme düzenli değildir: temel geçmişler yalnızca `Shared`'da, marifetler yalnızca `SharedDev`'de, ilham hedefleri yalnızca `Gustav`/`GustavDev`'de, sınıflar ikisine dağılmıştır. `SharedDev`'in kendi `Stats` klasörü de vardır ve `Spell_Wall.txt` gibi yalnızca orada bulunan dosyalar içerir.

**Üçüncü katman `GustavX`'tir ve ayrı bir pakettedir** — `Shared.pak` değil `GustavX.pak`. Patch 8'in eklediği 12 alt sınıf yalnızca orada durur; kendi `ClassDescriptions`, `Progressions`, `SpellLists`, `Passive.txt` ve büyü dosyalarını taşır.

Bu katman Faz 2'de gözden kaçtı ve Faz 3'te sayfalara bakılırken fark edildi: Sehhar'ın dört alt sınıfından biri (**Kem Silahşör**) listede yoktu. Hatanın türü öğreticidir — **eksik veri derlemeyi kırmaz, şema doğrulamasına takılmaz, ilişki denetiminden geçer.** Yalnızca oyunu bilen birinin sayfaya bakması onu ortaya çıkarır. Katman eklendiğinde alt sınıf sayısı 46'dan 58'e, seviye kaydı 493'ten 574'e çıktı.

Tek katmana bakan betik veriyi **sessizce eksik** toplar.

**Stats kayıtları katmanlar arasında alan bazında birleşir, değiştirilmez.** Sonraki katman var olan bir adı yeniden tanımladığında bu bir genişletmedir; Larian'ın deyimi kaydı **kendi adıyla** `using` etmektir:

```
new entry "Target_Counterspell"
using "Target_Counterspell"
data "Sheathing" "Sheathed"
```

Kayıt komple değiştirilirse taban alanlar (`Level`, `SpellSchool`) kaybolur. Bu, GustavX eklendiğinde Counterspell, Wall of Stone ve Animate Dead dahil **12 büyüyü sessizce eledi** — üretilen dosya sayısı düşerken hiçbir denetim uyarı vermedi. Birleştirme alan bazına çevrildi; kendine işaret eden `using` yok sayılır.

**2 — Aynı `UUID` iki dosyada birden görünürse `SharedDev` üstyazar.** 50 kayıt ortaktır; 41'inde içerik farklıdır ve `SharedDev` sürümü her zaman genişletilmiş olandır (örnek: Cleric seviye 1'e `DomainSpells` pasifini ekler). Birleştirme UUID anahtarlı olmalı, dosya sırası `Shared` → `SharedDev` olmalıdır.

**3 — `IsMulticlass="true"` kayıtları süzülür.** Her sınıfın fazladan bir 1. seviye kaydı vardır; bu, o sınıfa multiclass ile _girildiğinde_ uygulanan ilerlemedir ve normal 1. seviyeden farklıdır (başlangıç yeterlilikleri ve yetenek seçimleri yoktur). Süzülmezse her sınıf 12 yerine 13 seviye kaydı verir.

Sınıf ile ilerlemesi arasındaki bağ **`ProgressionTableUUID` ↔ `TableUUID`** üzerinden kurulur; sınıf adı benzersiz anahtar değildir.

### Alan karşılıkları

| Şema alanı                                  | Kaynak                                                        | Durum                              |
| ------------------------------------------- | ------------------------------------------------------------- | ---------------------------------- |
| `ad`, `özet`                                | `DisplayName` / `Description` tanıtıcıları                    | ✅ iki dilli                       |
| `hitZarı`                                   | `BaseHp`: 12/10/8/6 → d12/d10/d8/d6                           | ✅                                 |
| `birincilKabiliyet`                         | `PrimaryAbility` (1=güç … 6=karizma, 0=yok)                   | ✅                                 |
| `altSınıfSeviyesi`                          | `SubClasses` düğümünü taşıyan ilerleme kaydının `Level`'ı     | ✅                                 |
| `kurtarmaYeterlilikleri`                    | Seviye 1 `Boosts` → `ProficiencyBonus(SavingThrow,X)`         | ✅                                 |
| `zırhYeterlilikleri`, `silahYeterlilikleri` | Seviye 1 `Boosts` → `Proficiency(X)`                          | ✅                                 |
| `büyüYuvaları`                              | `Boosts` → `ActionResource(SpellSlot,adet,seviye)`, kümülatif | ✅                                 |
| `kazanımlar`                                | `PassivesAdded` → `Passive.txt` → tanıtıcı → iki dil          | ✅                                 |
| `büyüKabiliyeti`                            | `SpellCastingAbility`                                         | ⚠️ **güvenilmez**, aşağıya bakınız |

### Büyü yuvası kaynağı sınıfa göre değişir

`ActionResource(SpellSlot, …)` deseni Warlock'u **kaçırır**: pakt yuvaları `WarlockSpellSlot` adını kullanır. Yalnızca `SpellSlot` arayan bir üretici Sehhar'ı büyü yapmayan bir sınıf sanar — nitekim sandı ve sayfa "Büyü yapmaz" yazdı.

İkinci incelik `ActionResourceOverride`'dır: değeri **artırmaz, atar**. Warlock'un pakt yuvaları birikmez; yeni seviye açıldığında alt seviye sıfırlanır ve yuvalar hep en yüksek seviyede toplanır:

```
sv1  1×sv1        sv5  2×sv3        sv 9  2×sv5
sv2  2×sv1        sv7  2×sv4        sv11  3×sv5
sv3  2×sv2
```

Bu davranışı yalnızca Warlock kullanır ama modellenmezse tablosu tamamen yanlış çıkar. Sıfırlanmış seviyeler veride korunur — dizideki konum büyü seviyesidir — ama tabloda gösterilmez.

### Oyunun terim sözlüğü — "Kabiliyet" ve "Yetenek" ters kullanılmıştı

Arayüz metinleri önce masaüstü D&D alışkanlığıyla yazıldı ve oyunun terimleriyle örtüşmüyordu. En ağırı, iki terimin **birbirinin yerine** kullanılmasıydı:

| İngilizce                        | Oyunun Türkçesi              | Önce yazılan        |
| -------------------------------- | ---------------------------- | ------------------- |
| Abilities (Kuvvet, Çeviklik…)    | **Kabiliyetler**             | "Yetenekler"        |
| Primary Ability                  | **Ana Kabiliyet**            | "Birincil yetenek"  |
| Spellcasting Ability             | **Büyü Kullanma Kabiliyeti** | "Büyü yeteneği"     |
| **Skills** (Atletizm, Gizlenme…) | **Yetenekler**               | "beceri"            |
| Hit Dice                         | **Sağlık Zarı**              | "Can zarı"          |
| Armour / Weapon Proficiency      | **Zırh / Silah Yeterliliği** | "Zırh" / "Silahlar" |

Oyun **"Yetenek" derken Skill'i** kastediyor; biz onu Ability için kullanmıştık. Bir oyuncu "2 beceri seç" satırını okuyup oyunda "Beceri" diye bir şey aradığında hiçbir şey bulamazdı.

Gösterim metinleri Faz 3'te düzeltildi ama **şemadaki enum ve alan adları o zaman değişmedi**; `yetenek` enum'u Ability'yi, `beceri` enum'u Skill'i göstermeye devam etti. Belge bunu "açık bir konu" diye bıraktı.

**Faz 4'te kapatıldı (karar 36).** Adlar oyunun terimlerine hizalandı: `yetenek` → `kabiliyet` (Ability), `beceri` → `yetenek` (Skill), `yetenek-puanı` → `marifet`, `feat` → `marifet`. Alan adları izledi: `birincilKabiliyet`, `büyüKabiliyeti`, `yetenekYeterlilikleri`, `kabiliyetPuanıVerir`, marifetlerde `gereklilikler`.

Zincir dikkat ister: `beceri → yetenek → kabiliyet` biçiminde bir zincirdir ve **kuyruktan başa** uygulanmalıdır. Ters sırada yapılırsa ikinci adım birincinin ürettiği adları da yakalar; bu bir kez yaşandı ve iki enum aynı adı aldı.

### Seçim etiketleri her zaman büyü göstermez

`SelectSpells` yönergesinin dördüncü argümanı seçilen şeyin ne olduğunu söyler. Çoğu etiket gerçekten büyüdür (`BardSpells`, `SorcererCantrip`), ama üçü değildir:

| Etiket          | Oyunun adı    |
| --------------- | ------------- |
| `ArcaneShot`    | Mistik Atış   |
| `MysticArcanum` | Mistik Muamma |
| `Reaper`        | Hasatçı       |

Mistik Okçu'nun okları motorda büyü olarak tanımlıdır ama oyuncu için ayrı bir kaynaktır. Etiket okunmadan üretilen "3 büyü seç" satırı, o alt sınıfın büyü yaptığı izlenimi veriyordu.

**Mistik Okçu yine de bir bazbüyü alır** (Rehberlik / Işık / İsabetli Vuruş arasından) ama büyü yuvası almaz ve `SpellCastingAbility` alanı sıfırdır — bu yüzden künyesinde büyü kabiliyeti satırı yoktur. Veri ne diyorsa o yazılır; eksik bilgi uydurulmaz.

### Büyü yapan sınıfı belirleme ölçütü

Bu ölçüt üç kez daraltıldı; her seferinde bir sınıf yanlış tarafta kalmıştı.

**1. Yuvaya bakmak yetmez.** İlk hâli `ActionResource(SpellSlot,…)` arıyordu. Warlock'u kaçırdı (`WarlockSpellSlot`) ve **Dört Element Ekolü**'nü kaçırdı — o büyü yuvası değil Ki puanı harcar ama gerçek büyü yapar.

**2. `SpellCastingAbility` alanına güvenilemez.** Keşiş ve Barbar temizlenmemiş değer taşır: Barbar'ın alanında Karizma yazar ama barbar büyü yapmaz.

**3. "Büyü kazanıyor mu" da yetmez.** Sınıf yetenekleri motorda büyü olarak tanımlıdır — Keşiş'in Sabırlı Savunma ve Rüzgâr Adımı yetenekleri büyü listesinde durur. Onları ayıran şey `Level` ve `SpellSchool` alanlarının **boş** olmasıdır.

**4. `AddSpells` ile `SelectSpells` aynı şey değildir.** Vahşiyürek barbar 3. seviyede Hayvanlarla Konuş büyüsünü **verilir** ve başka büyü almaz; Dört Element Ekolü 3'ten 12'ye her seviyede listeden büyü **seçer**. İkisi de gerçek büyü kazandırır ama yalnızca ikincisi büyü yapan bir alt sınıftır — birincisi bir yetenektir, dağarcık değil.

Nihai ölçüt: **büyü yuvası kazanmak, ya da gerçek büyü içeren bir listeden `SelectSpells` ile seçim yaptırmak.**

Sonuç doğrulandı: Keşiş "Sınıfın kendisi yapmaz; bazı alt sınıflar sağlar", Dört Element Ekolü "İrfan", Barbar "Büyü yapmaz", Vahşiyürek'te satır yok.

### Alt sınıf kendi büyü yeteneğini getirebilir

Şemaya `büyüKabiliyeti` alanı eklendi (Faz 3; o tarihte adı `büyüYeteneği`ydi, karar 36 ile değişti). Üç alt sınıf, büyü yapmayan bir sınıfa büyü kazandırır: **Mistik Şövalye** ve **Mistik Düzenbaz** Zekâ ile, **Dört Element Ekolü** İrfan ile. Sınıf kaydında alan `null`'dır ve alt sınıf onu geçersiz kılar.

Alan yalnızca **üst sınıf büyü yapmıyorsa** doldurulur. Ruhban âlemleri ya da büyücü okulları için tekrar yazmak, sınıf sayfasının zaten söylediğini bir daha söylemekten başka bir şey yapmaz.

Sınıf sayfasındaki "Büyü yapmaz" ifadesi tek başına yanıltıcıydı. Artık sınıfın alt sınıflarından biri büyü sağlıyorsa metin **"Sınıfın kendisi yapmaz; bazı alt sınıflar sağlar"** olur. Barbar gibi hiçbir alt sınıfı büyü yapmayan sınıflarda ifade değişmez.

**`SpellCastingAbility` doğrudan kullanılamaz.** Fighter ve Rogue bu alana düzgünce `0` yazarken Barbarian `6` (karizma) taşır — barbarın büyüsü yoktur. Alan temizlenmemiş veri içerir. Doğru değer, sınıfın gerçekten büyü yuvası kazanıp kazanmadığına (`ActionResource(SpellSlot,…)`) bakılarak belirlenir.

### Doğrulanan sayılar

| Ne                | Sayı                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| Ana sınıf         | 12 — hepsi 1–12 seviyeyi eksiksiz ve tekrarsız veriyor                   |
| Alt sınıf         | 58 — hepsinin ilerleme kaydı var (12'si Patch 8 ile GustavX katmanından) |
| Seviye kaydı      | **574**                                                                  |
| Kazanım           | 188                                                                      |
| Tekil pasif       | 194 — hepsi çözülüyor                                                    |
| Multiclass girişi | 13 (süzülür)                                                             |

Yol haritası seviye kaydı sayısını ~550 diye tahmin ediyordu; gerçek sayı 574'tür (GustavX katmanı eklendikten sonra).

### Aynı tablo ve seviyede birden fazla kayıt

17 tablo+seviye çiftinde birden fazla ilerleme kaydı bulunuyor. Çoğu birebir kopyadır ama **hepsi değil**: bir çiftte kayıtlardan biri boşken diğeri `LandsStride` pasiflerini veriyor. Son yazan kazanırsa ikinci durumda veri sessizce kaybolur.

Doğru davranış ikisini de hesaba katmaktır: **birebir kopyalar tekilleştirilir, kalanlar birleştirilir.** Tekilleştirme atlanırsa `ActionResource(SpellSlot,…)` iki kez sayılır ve büyü yuvaları ikiye katlanır. Ham sayım 494 verirken gerçek kayıt sayısının 493 olmasının sebebi budur.

### Alt sınıf kimlikleri üst sınıfla öneklenir

"Wild Magic" **iki ayrı alt sınıfın** adıdır — barbarın ve sihirbazın — ve Türkçesi de ikisinde "Yabani Büyü"dür. Kimlik yalnızca addan türetilseydi iki kayıt aynı dosyaya düşer, üç seviye kaydı kaybolurdu.

Bu yüzden alt sınıf kimlikleri `<üstSınıf>-<altSınıf>` biçimindedir: `barbar-yabani-büyü`, `sihirbaz-yabani-büyü`. Karar 29.

`adresParçası` önek taşımaz; adres yapısı Faz 3'te kararlaştırılacak ve alt sınıf adresleri sınıfın altında yuvalanırsa ayrım kendiliğinden doğar.

### Kazanım süzme ölçütü — `Hidden` bayrağı kullanılmaz

`ProgressionDescriptions.lsx` bazı pasifleri `Hidden` diye işaretler. Bu bayrak **süzme ölçütü olarak kullanılamaz**: oyun `RageUnlock`'u da gizli işaretler, çünkü Hiddet kendi seviye ekranında zaten eylem olarak görünür. Bizim rehberimizde ise barbarın 1. seviyesinin en önemli kazanımıdır. Bayrak oyunun arayüz düzenine aittir, içeriğin önemine değil.

Süzme bunun yerine iki ölçüte bakar:

- **Geliştirici yer tutucuları.** Gösterim adı `%%%` ile başlayan kayıtlar (`%%% Empty`) çevrilmemiş iç veridir.
- **Büyü yuvası işaretleyicileri.** `^Unlocked\w*SpellSlotLevel\d+$` desenine uyan pasifler altyapıdır; gösterim adları bir arayüz uyarısının ortasına bağlıdır ve kazanım listesine girerlerse cümle kırıntısı olarak görünürler. Ortadaki serbest parça sınıfa göre değişir — Warlock `UnlockedWarlockSpellSlotLevel1` kullanır.

Oyunun gizli işaretlediği hâlde alınan 5 pasif var; Faz 3'te sınıf sayfaları yazılırken gözden geçirilecekler.

### Metinlerdeki gömülü işaretleme

`.loca` metinleri `&lt;LSTag Tooltip="..."&gt;Movement Speed&lt;/LSTag&gt;` biçiminde arayüz etiketleri taşır. Etiket oyunun tooltip altyapısına aittir ve JSON'a sızmamalıdır; içindeki metin korunur, etiket atılır.

`[1]`, `[2]` gibi yer tutucular çalışma anında doldurulur ve çıkarma anında çözülemez. Oldukları gibi bırakılır ve üretim sonunda sayılırlar.

### `Selectors` — sayı Faz 3'te, adlar Faz 4'te çözüldü

Kazanımların bir kısmı `PassivesAdded` ile değil "seç" yönergesiyle verilir: `SelectSpells(<liste>, 2, …)` iki büyü seçtirir. Faz 2'de bunlar hiç okunmuyordu ve 144 sınıf seviyesinin 71'i sayfada boş görünüyordu — Sorcerer'da 12 seviyenin 9'u.

Faz 3'te **sayı düzeyinde** çözüldü: "4 bazbüyü seç", "2 büyü seç", "1 özellik seç". Boş seviye 71'den 36'ya indi ve kalanların 12'si alt sınıf seçim seviyesidir; o da tabloda ayrı bir satır olarak işaretlenir.

**Bazbüyü ayrımı listenin adına değil içeriğine bakılarak yapılır.** Yönergenin argümanları bunu söylemez: üçüncü argüman büyü seviyesi değildir ve dördüncü çoğu zaman boştur. Bu yanlış varsayım önce Ranger'a bazbüyü verdirdi. Doğru ölçüt listedeki büyülerin kendi `Level` alanıdır — hepsi sıfırsa liste bazbüyü listesidir.

Metinler oyunun çevirisinden gelmez, bizimdir; üretilen içerikte oyuna ait olmayan tek metin budur. **"Bazbüyü" terimi ise oyunundur** (`Cantrip` → Bazbüyü).

Büyü **adlarının** listelenmesi Faz 4'te yapıldı: yönergenin gösterdiği liste açılıyor ve adaylar kazanımın `seçenekler` alanına yazılıyor — 315 kazanım seçenek listesi taşıyor. Faz 5'e kalan yalnızca bu adları büyü sayfalarına **bağlamaktır**.

### `büyüOkulu` enum'u oyunun terminolojisiyle örtüşmüyor

Şemadaki `büyüOkulu` değerleri sekiz okulun **altısında** oyunun resmî Türkçesinden farklı:

| Oyun          | Şema         |
| ------------- | ------------ |
| Sakınma       | `koruma`     |
| Efsun         | `büyüleme`   |
| **Oluşturma** | `yıkım`      |
| İllüzyon      | `yanılsama`  |
| Ölüm Büyüsü   | `ölü-büyüsü` |
| Dönüştürme    | `dönüşüm`    |

Enum değerleri iç kimliktir ve ekranda görünmez, bu yüzden şema bozuk değildir. Ama rehberin çeviri dosyalarındaki **gösterim metinleri** oyunun terimlerini kullanmak zorundadır (karar 6). Faz 5'te düzeltilecek.

### Türkçe kapsama

| Küme                      | Kapsama                                        |
| ------------------------- | ---------------------------------------------- |
| Tüm oyun metni            | 218.242 / 232.878 = **%93,7**                  |
| Sınıf verisi tanıtıcıları | 124 / 124 = **%100**                           |
| Pasif adları              | 174 iki dilli, 12 yalnız İngilizce, 8 metinsiz |

Genel orandaki boşluk büyük ölçüde diyalog metnidir. **Her tür için bu ölçüm ayrı yapılır** — eşya ve büyülerde aynı sonucun çıkacağının garantisi yoktur. Eksik karşılıklar sessizce İngilizceye düşürülmez, raporlanır.

### Yeni açık nokta — multiclass kayıtları

13 multiclass ilerleme kaydı şemada karşılıksızdır; `seviyeKayıtları` bunları temsil edemez. Faz 8'in multiclass rehberi bu veriye ihtiyaç duyacaktır. Seçenek, `seviyeKayıtları`'na bir bayrak eklemek ya da ayrı bir tür açmaktır; karar Faz 8'e bırakıldı, veri o zamana kadar çıkarılmaz.

---

## Oyun verisi karşılıkları — büyüler

Faz 2'de yazıldı (22 Ağustos 2026).

### Bir kaydın büyü sayılma ölçütü

Stats dosyalarında büyü biçiminde tutulan binlerce kayıt var: silah saldırıları, yapay zekâ yardımcıları, tuzaklar, canavar yetenekleri. Bunları alanlarına bakarak ayırt etmek güvenilir değildir.

Ölçüt şudur: **bir büyü listesinde geçmek.** `Lists/SpellLists.lsx` oyunun kendi "bunu biri öğrenebilir" beyanıdır. 274 liste, 399 tekil aday veriyor.

Ayrıca `seviye` (0–6) ve `okul` alanları zorunludur. Bu ikisini taşımayan 111 yetenek atlanır — Vahşi Suret formları, Savaş Ustası manevraları, Channel Divinity. Motor açısından büyüdürler, rehber açısından değil; nereye ait oldukları Faz 5'te kararlaşacak.

### Varyantlar `using` zinciriyle birleşir

Aynı büyünün birden fazla sürümü vardır: `Target_Darkness` sınıf büyüsüdür, `Target_Darkness_DrowMagic` drow ırkının yuva harcamadan kullandığı hâlidir ve `using Target_Darkness` ile tanımlanmıştır. Rehberde ikisi tek sayfadır.

Ölçüt `using` zinciridir, **ad benzerliği değil**. Bu ayrım önemlidir: "Yıldırım Oku" hem `Zone_LightningBolt` hem `Projectile_LightningArrow` için resmî çeviridir ama bunlar farklı büyülerdir ve aralarında miras bağı yoktur — ayrı kalırlar.

399 aday, birleşmeden sonra 324 kayda iner. Varyantların sınıf kümeleri birleştirilir; bir büyü hem sınıf listesinden hem ırk listesinden gelebilir.

### Büyü → sınıf bağı

İki yoldan kurulur:

- **Sağlam yol:** sınıfın ilerleme tablosu bir listeyi `SelectSpells` veya `AddSpells` ile çağırıyorsa o listedeki büyüler o sınıfındır. Bağ `UUID` üzerinden kurulur.
- **Kırılgan yol:** parşömen listeleri ilerlemelerden çağrılmaz ("Wizard spell scroll list") ama o büyüler de sınıfa aittir. Liste adı İngilizce sınıf adıyla eşleştirilir. Eşleşmeyen 36 liste raporlanır; hepsi ırk veya marifet listesidir.

Alt sınıfın büyüsü üst sınıfa yazılır — rehberde büyü sınıf düzeyinde listelenir. Bu yüzden Ateş Topu'nun sınıfları arasında keşiş de vardır: Dört Element Ekolü 11. seviyede alır ve o alt sınıf BG3'te oynanabilir.

### Alan karşılıkları

| Şema alanı        | Kaynak                                                                  |
| ----------------- | ----------------------------------------------------------------------- |
| `seviye`          | `Level` — cantrip'ler `"0"` taşır                                       |
| `okul`            | `SpellSchool`                                                           |
| `kullanımSüresi`  | `UseCosts` → `ReactionActionPoint` / `BonusActionPoint` / `ActionPoint` |
| `menzil`          | `TargetRadius` — metre ya da simgesel sabit                             |
| `konsantrasyon`   | `SpellFlags` → `IsConcentration`                                        |
| `ritüel`          | `RitualCosts` alanının dolu olması                                      |
| `bileşenler`      | `SpellFlags` → `HasVerbalComponent`, `HasSomaticComponent`              |
| `hasarTürü`       | `DamageType`                                                            |
| `kurtarmaZarı`    | `TooltipAttackSave` — yetenek adıysa alınır, saldırı türüyse `null`     |
| `üstSeviyeEtkisi` | `TooltipUpcastDescription` → şablon tablosu → tanıtıcı                  |

**`üstSeviyeEtkisi` doğrudan tanıtıcı taşımaz.** Alan bir `UUID` tutar ve `TooltipExtras/TooltipUpcastDescriptions.lsx` tablosundaki şablona işaret eder; çeviri tanıtıcısı orada durur. Şablonlar paylaşılır — onlarca büyü aynı "ek hasar" metnini kullanır.

**BG3'te malzeme bileşeni yoktur.** Veride yalnızca sözel ve hareket bileşeni bulunur; şemadaki `bileşen` enum'unun `malzeme` değeri hiçbir kayıtta üretilmez.

### Yer tutucuların çözülmesi

Açıklamalar metnin içine `[1]`, `[2]` yer tutucuları koyar; karşılıkları `DescriptionParams` alanındaki ifadelerdir. Dört biçim çözülür: `DealDamage(zar,tür)`, `Distance(n)`, `RegainHitPoints(n)`, `GainTemporaryHitPoints(n)`, artı düz sayı ve zar ifadeleri.

Terimler oyunun kendi çevirisinden gelir, bağlayıcı sözcükler bizden: `DealDamage(5,Cold)` → "5 Soğuk hasarı". Çözüm 55 kayıttan 4'e indirdi. Kalanlar silaha bağlı ifadeler (`DealDamage(MainMeleeWeapon,…)`) ve `LevelMapValue(…)`; ikisi de çalışma anında belirlenir ve çıkarma anında çözülemez.

### Üretilen sayılar

| Ne                        | Sayı                        |
| ------------------------- | --------------------------- |
| Büyü kaydı                | **216**                     |
| Konsantrasyon gerektiren  | 93                          |
| Ritüel                    | 10                          |
| Hiçbir sınıfa bağlanmayan | 4 (ırk ve marifet büyüleri) |
| Üst seviye etkisi olan    | 125                         |

Seviye dağılımı 21/56/43/35/21/17/19 (cantrip'ten 6. seviyeye), okul dağılımında yıkım 56 ile başta. Yol haritası "600+ büyü" diyordu; şema ölçütlerini karşılayan gerçek sayı 215'tir (GustavX katmanı dahil).

### Enum değerleri oyunun terminolojisiyle örtüşmüyor

`büyüOkulu` gibi `hasarTürü` enum'u da oyunun resmî Türkçesinden ayrılıyor:

| Oyun                 | Şema                          |
| -------------------- | ----------------------------- |
| Işıltı               | `ışıma`                       |
| Çürüme               | `nekrotik`                    |
| Ses                  | `gök-gürültüsü`               |
| Kesme / Delme / Ezme | `kesici` / `delici` / `ezici` |

Enum değerleri iç kimliktir, şema bozuk değildir. Ama rehberin çeviri dosyalarındaki gösterim metinleri oyunun terimlerini kullanmak zorundadır (karar 6). Üretici yer tutucu metinlerinde zaten oyunun adlarını kullanıyor; **arayüz metinleri Faz 5'te hizalanacak.**

---

## Oyun verisi karşılıkları — ırklar, geçmişler, marifetler

Faz 4'te çıkarıldı. Üreticiler: `ırkÜret.mjs`, `geçmişÜret.mjs`, `marifetÜret.mjs`.

### Oynanabilir ırkın ölçütü

`Races.lsx` 156 `Race` düğümü taşır ve çoğu NPC türüdür (Goblin, Gnol, Harpi, Kurt-adam). Ölçüt **`ProgressionTableUUID` alanının varlığıdır** — seviye atlayabilen ırklarda bulunur, NPC türlerinde bulunmaz.

Ölçüt ilk denemede tuttu: 41 kayıt geçiyor, yanlış pozitif yok, yanlış negatif yok. Büyü ölçütü üç kez daraltılmak zorunda kalmıştı; buradaki sinyal temiz.

Sonuç: 11 kök ırk, 28 alt ırk, 2 hikâyeye özgü (karar 33).

### Irk özellikleri ÜÇ kaynaktan gelir

En önemli bulgu. Tek kaynağa bakmak özelliklerin yarısını kaybettirir:

| Kaynak                                        | Örnek                                                       | Kaç ırkta   |
| --------------------------------------------- | ----------------------------------------------------------- | ----------- |
| `PassivesAdded`                               | Elf → `FeyAncestry` (Peri Soyu)                             | çoğunda     |
| `Selectors` içindeki `AddSpells(listeUUID,…)` | Ejderdoğan → nefes silahı, Tiefling → Cehennemî Azar        | 32 örnek    |
| `ProgressionDescriptions.lsx`                 | Orman Elfi → "Yabanın Maskesi", Cüce → "Cüce Dayanıklılığı" | 28 açıklama |

Üçüncüsü en sinsi olanı: bu özellikler oyunda **boost olarak** verilir (`ProficiencyBonus(Skill,Stealth)`, `IncreaseMaxHP(Level)`) ve `PassivesAdded` listesinde hiç görünmezler — ama oyun onları adlandırır ve oyuncuya gösterir. Yalnızca ilk iki kaynağa bakıldığında 14 ırk özelliksiz kalıyordu; üçü birlikte okununca 8'e indi.

**Açıklamalar üç kapsamda bağlanır ve üçü de okunmalıdır** (karar 45). Uzun süre yalnızca `ProgressionId` okundu; `ProgressionTableId` ile bağlı 188 ve hiç bağlı olmayan 182 açıklama düşüyordu. Altın Cüce'nin Cüce Dayanıklılığı ile Orman Elfi'nin Çabuk Ayaklar'ı bu yüzden görünmüyordu.

**Dördüncü kaynak sonradan eklendi.** "Kalan 8 ırk beklenen boşluktur" denmişti; değildi. Bunların ikisi (Yüce Elf, Yüce Yarı-Elf) `SelectSpells` ile bir sihirbaz bazbüyüsü seçtiriyor ve bu, alt ırkın **tek ayırt edici özelliği**. Seçim yönergesi artık bir özellik satırına çevrilir (karar 41) ve özelliksiz ırk sayısı 4'e iner.

Kalan 4 — iki Drow alt ırkı, Altın Cüce, Ejderdoğan kökü — hâlâ doğrulanmayı bekliyor. "Beklenen boşluk" demek, bir kez daha kanıtsız varsayım olur.

Aynı özellik iki kaynaktan gelebilir — Elf'in Peri Soyu hem pasiftir hem ilerleme açıklaması — bu yüzden ada göre teklenir.

### Alan karşılıkları — ırk

| Şema alanı            | Kaynak                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `hız`                 | Soy zincirindeki tüm `ActionResource(Movement,n,0)` değerlerinin **toplamı**               |
| `boyut`               | Soy zincirinin herhangi birinde `SHORT` etiketi (`50e7beca-…`) varsa `küçük`, yoksa `orta` |
| `karanlıkGörüş`       | Pasifin `Boosts` alanındaki `DarkvisionRangeMin(n)`                                        |
| `üstIrk`              | `ParentGuid` süzülmüş kümedeyse; değilse kök ırk                                           |
| `hikâyeyeÖzgü`        | Alt ırkın alt ırkı mı (karar 33)                                                           |
| `özellikler[].seviye` | İlerleme kaydının `Level` alanı (karar 52)                                                 |

**`hız` toplanır, atanmaz.** Kök ırk 9 m verir; Orman Elfi kendi kaydında 1.5 ekler ve 10.5 olur. `ActionResourceOverride` ile karıştırılmamalıdır — o değeri artırmaz, atar.

**`karanlıkGörüş` ada bakılarak tahmin edilmez.** `Darkvision` 12 m, `SuperiorDarkvision` 24 m verir ama değer pasifin kendi `Boosts` alanından okunur; yeni bir karanlık görüş pasifi gelirse kendiliğinden çalışır.

**`SHORT` etiketi boyut kategorisi DEĞİLDİR** (karar 44). Bedenin kısalığını işaretler ve 7,5 m adımın kaynağıdır. Etiketi üç ırk taşır ama oyunda yalnızca ikisi Küçük'tür: **Cüce Orta boyuttur** ve büyütme, taşınma, kavrama mekanikleri buna göre işler. Cüce soyu üreticide adıyla dışlanır.

**`boyut` için ham veride açık bir `Size` alanı YOKTUR** — ne `Races.lsx`'te, ne `Character.txt`'te, ne ilerleme kayıtlarında, ne etiket adlarında. Tek sinyal `SHORT` etiketidir ve etiketin kendi açıklaması `Is a small humanoid.` der. Tam üç ırkı işaretler: Cüce, Gnom, Buçukluk. Oyunda doğrulandı — Cüce gerçekten Küçük.

**Etiket yalnızca kök ırkta durur ve boyut MİRAS ALINIR** (karar 40). Yalnızca ırkın kendi etiketlerine bakmak sekiz alt ırkı yanlış boyutta gösteriyordu: Cüce "Küçük" derken Altın Cüce "Orta" diyordu. `hız` ve `karanlıkGörüş` zaten soy zincirini geziyordu; `boyut` gezmiyordu. Küçük ırk sayısı 3 → 11.

Ejderdoğan'ın on renk varyantı hiçbir etiket taşımaz ve "orta" varsayılır. Bu bir **varsayımdır** ve üretici raporunda ayrıca bildirilir; oyunda doğrulanmadı.

Etiketler ikili `.lsf` dosyalarındadır ve hat onları çevirmez; tek bir alan için 1104 dosyalık çeviri adımı eklemek yerine etiketin kimliği üreticide sabittir. Faz 6 eşya etiketleri için geniş çözüm gerekirse çevirici o zaman eklenir.

### Alan karşılıkları — geçmiş

| Şema alanı              | Kaynak                                                                    |
| ----------------------- | ------------------------------------------------------------------------- |
| `yetenekYeterlilikleri` | `Passives` → `Passive.txt` → `Boosts` → `ProficiencyBonus(Skill,X)`       |
| `ilhamHedefleri`        | `Backgrounds/BackgroundGoals.lsx` — `Title`, `Description`, `RewardLevel` |
| `hikâyeyeÖzgü`          | Kayıt `Gustav`/`GustavDev` katmanından mı geliyor                         |

Yetenek yeterlilikleri geçmiş düğümünde **değildir**; işaret ettiği pasifin `Boosts` alanındadır. Mürit → `Background_Acolyte` → `ProficiencyBonus(Skill,Insight);ProficiencyBonus(Skill,Religion)`.

**542 ilham hedefi** bulundu, 542'sinin de Türkçe başlığı ve açıklaması çözüldü, çözülmemiş yer tutucu yok, geçmişi eşleşmeyen kayıt yok. Temel geçmişlerin her biri 42–47 hedef taşır; "Avlanan" 55 taşır; diğer 10 Origin geçmişi sıfır taşır.

`InspirationPoints` alanı 542 kaydın 542'sinde **1**'dir — sabit olduğu için şemaya alan açılmadı. `RewardLevel` 2–12 arasında dağılır ve `ödülSeviyesi` olarak şemaya girdi; 45 hedefi düz liste hâlinde dökmek okunmaz bir sayfa üretiyordu.

### Alan karşılıkları — marifet

| Şema alanı                     | Kaynak                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `ad`, `özet`                   | `FeatDescriptions.lsx`, `FeatId` ile bağlanır                                           |
| `kabiliyetPuanıVerir`          | `Selectors` içinde `SelectAbilities(` **ya da** eklenen pasifin `Ability(X, n)` boost'u |
| `tekrarlanabilir`              | `CanBeTakenMultipleTimes`                                                               |
| `gereklilikler`, `nasılAlınır` | **İnsana ait** (karar 35)                                                               |

`Feats.lsx` hiçbir metin tanıtıcısı taşımaz; ad ve açıklama ayrı dosyadadır. 41 kaydın 41'inin açıklaması eşleşti, Türkçesi eksik olan yok.

### Yetenek ve kabiliyet adları oyunun kendi terimleridir

`büyüOkulu` enum'unda görülen ayrım burada da geçerli ve daha keskin. Enum değerleri iç kimliktir; gösterim metni oyunun resmî çevirisinden gelir:

| Enum            | Oyunun terimi     |
| --------------- | ----------------- |
| `algı`          | **Tespit**        |
| `gizemler`      | **Mistik Kültür** |
| `gizlenme`      | **Gizlilik**      |
| `hayatta-kalma` | **Yaban İrfanı**  |
| `el-çabukluğu`  | **El Becerisi**   |
| `araştırma`     | **İnceleme**      |
| `sindirme`      | **Gözdağı**       |
| `tıp`           | **Sıhhiye**       |
| `doğa`          | **Tabiat**        |
| `tarih`         | **Tarih Bilgisi** |
| `din`           | **Din Kültürü**   |

Onsekiz becerinin onbirinde ayrım var. Adlar `çeviriDeposu().ingilizceMetinden()` ile İngilizce terimden bulunup Türkçesi okunarak çıkarıldı; `beceriler` bölümü olarak `tr.json`/`en.json`'a yazıldı.

---

## Kapsam denetimi — dört katman

Aynı hata dört kez tekrarlandı: veri tam sanıldı, oysa okunmayan bir paket, bir mod katmanı, bir dosya ya da bir yönerge vardı. Eksik veri hiçbir kontrolü tetiklemez — derleme geçer, şema geçer, ilişki denetimi geçer.

**Bu yüzden kapsam ayrı ayrı sayılır.** Her veri fazında, veriyi "tamam" ilan etmeden önce dört katman da sayılmalıdır:

| Katman         | Soru                                                            | Nasıl sayılır                                                                                                    |
| -------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1. Paket       | Oyunun `Data/` klasöründeki hangi `.pak` dosyalarını açmıyoruz? | Dosyaları listele, açtıklarımızla karşılaştır; açılmayanın içinde `Public/<Mod>/<hedef klasör>/` var mı diye bak |
| 2. Mod katmanı | Açtığımız paketlerde hangi `Public/<Mod>/` klasörleri var?      | Paket içeriğini `Public/[^/]+/<hedef>/` deseniyle say; okuduğumuz katman listesiyle karşılaştır                  |
| 3. Dosya       | Ham veriye çıkan dosyaların hangileri hiç açılmıyor?            | `RawData` altındaki dosya adlarını topla, betik kaynaklarında ara                                                |
| 4. Yönerge     | Verideki hangi ifade türleri işlenmiyor?                        | İlgili tabloların `Selectors` ve `Boosts` alanlarındaki tüm `Ad(` adlarını say, işlenenlerle karşılaştır         |

**25 Ağustos 2026 sayımının sonucu:**

- **Katman 1 temiz.** 48 paketten yalnızca `Patch8_HotFix9.pak` açılmıyordu; içinde 17 `Public/` girdisi var ve hepsi arayüz. Veri yok.
- **Katman 2 temiz.** Hedef veriyi taşıyan tüm katmanlar okunuyor. Dışarıda kalan `Honour` (18 dosya), `HonourX` (4) ve `PhotoMode` (1) — ilk ikisi bilerek, üçüncüsü ilgisiz.
- **Katman 3'te kayıp vardı.** 73 benzersiz dosya adının 22'si okunuyordu. Ayrıca `ActionResourceDefinitions/` klasörü hiç çıkarılmıyordu (karar 48).
- **Katman 4'te kayıp vardı.** `AddSpells` (225), `ReplacePassives` (18), `SelectEquipment` (3), `Savant` (8) işlenmiyordu (kararlar 46, 49); üç seçim yönergesi ise listelerini açmıyordu (karar 47).

**Katman 3'te hâlâ okunmayan dosyalar** ilgili fazda ele alınacak: `Weapon.txt`, `Armor.txt`, `Object.txt`, `Generated/Equipment.txt`, `TreasureTable.txt` (Faz 6); `Origins.lsx` (Faz 7); `Status_*.txt`, `Interrupt.txt`, `Gods.lsx`.

`LevelMapValues.lsx` bu listedeydi ve **okundu** (karar 50): beş büyünün açıklamasındaki çözülmemiş `[1]` yer tutucusunun sebebi oydu. `ExperienceRewards.lsx` de okundu (karar 53): ilham hedeflerinin "seviye" sanılan alanı aslında o tablodaki satır numarasıydı.

**Hikâye betikleri de artık çıkarılıyor** — `Mods/*/Story/RawFiles/Goals/*.txt`, 19 MB. Rehber senaryo anlatmaz; bu dosyalar iki şey için okunur: ilham hedefinin **kayıt adı** (öneki Act'ı verir) ve hedefin **kaydının olup olmadığı** (kaydı yoksa oyunda tetiklenemez).

`Story/Dialogs/` (1,7 GB) çıkarılmaz ve gerekmez: diyaloglar hedeflere değil **bayraklara** başvurur, hedefe bağlanma bayrak üzerinden olur. Flind diyalogları örneklenerek doğrulandı — hiçbirinde hedef kimliği geçmiyor.

**Hiç çıkarılmayan klasörler:** `Shapeshift/Rulebook.lsx` (Vahşi Suret kuralları), `Ruleset/` (zorluk ve Onur farkları), `RootTemplates/` (Faz 6).

---

## Dış doğrulama kaynakları

Oyun verisi tek otoritedir; aşağıdakiler **verinin doğru okunup okunmadığını** sınamak için kullanılır. Rehberden metin alınmaz — karar 6 ve lisans politikası gereği olgular doğrulanır, cümleler bize aittir.

Faz 4'ün üçüncü gözden geçirmesinde kullanılanlar:

| Kaynak                                                                                                            | Ne için                                                       |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `bg3.wiki/wiki/Feats`                                                                                             | Marifet listesi, kabiliyet puanı ve önkoşullar                |
| `bg3.wiki/wiki/Creature_size`                                                                                     | Boyut kategorileri — Cüce'nin Orta olduğu buradan çıktı       |
| `bg3.wiki` ırk sayfaları (Dwarf, Elf, Half-Elf, Gnome, Halfling, Drow, Dragonborn, Tiefling, Githyanki, Half-Orc) | Irk özellikleri, hız, karagörü                                |
| `bg3.wiki/wiki/Backgrounds` ve `Backgrounds_(Legacy)`                                                             | Geçmiş listesi; kesilmiş Origin geçmişleri buradan doğrulandı |
| `bg3.wiki` sınıf sayfaları                                                                                        | Seviye ilerlemesi — Paladin'in eksikleri buradan çıktı        |
| `baldursgate3.wiki.fextralife.com`, `game8.co`                                                                    | Sayı doğrulaması için ikinci kaynak                           |

**Kaynaklar da yanılır.** bg3.wiki'nin marifet sayfası kabiliyet puanı veren marifetler arasında Heavy Armour Master'ı atlamıştı; bizim veriden çıkardığımız 12'lik liste doğruydu. Kaynak ile veri çeliştiğinde **ham veriye dönülür**, kaynak otomatik kazanmaz.

---

## Faz 2'de doğrulanacaklar

Aşağıdaki alanlar oyunun kendi verisine bakılmadan tasarlandı ve çıkarma hattı çalıştığında sınanmalıdır. Yanlış çıkarlarsa şema düzeltilir; bu, Faz 1'in beklediği bir sonuçtur.

- **Irkların yetenek puanı bonusu.** BG3 puan dağıtımını ırktan ayırdığı için ırk şemasına yetenek bonusu alanı konmadı. Doğrulanmalı.
- ~~**Büyü seviyesi tavanı.**~~ **Doğrulandı (22 Ağustos 2026).** Wizard'ın ilerlemesi 11. seviyede `ActionResource(SpellSlot,1,6)` veriyor ve daha yükseği hiç geçmiyor. Şemadaki `z.number().min(0).max(6)` doğrudur.
- **Uyum (attunement) yok.** BG3'ün masaüstü kuralından ayrıldığı ve uyum gerektirmediği varsayıldı; eşya şemasında karşılığı yok.
- **Geçmişlerin verdiği yeterlilikler.** Geçmişin hem yetenek yeterliliği hem ilham hedefi verdiği varsayıldı.
- **Silah eylemleri.** BG3'e özgü silah eylemleri (Pommel Strike gibi) ayrı bir alan gerektirebilir; jenerik silahlar kapsam dışı olduğu için şimdilik `etkiler` içinde anlatılıyor.
- **Hasar alanının biçimi.** Hasar tek bir zar ifadesi olmayabilir (koşullu hasar, yetenek düzeltmesi). Şimdilik yalnızca `hasarTürü` tutuluyor, sayısal hasar `etkiler` metnine bırakıldı.
- **Başarım metinlerinin kaynağı.** Başarım adları ve açıklamaları `.loca` dosyalarında bulunuyorsa mevcut hattan iki dilli olarak gelir. Bulunmuyorsa tek yol Steam Web API'sidir (`GetSchemaForGame`) — o da bir API anahtarı ister ve yalnızca İngilizce döner. Anahtar gerekiyorsa kaynak kararı yeniden açılır, çünkü statik derlemeye CI'da saklanan bir gizli değer eklemek karar 9'un öngörmediği bir bağımlılıktır.
- **Zorluk adlarının resmî Türkçe karşılıkları.** `zorluk` enum'unun değerleri (`gezgin`, `dengeli`, `taktik`, `onur`) oyunun resmî çevirisinden doğrulanmalıdır; karar 6 terminolojiyi oyuna bağlıyor.
- **Onour Mode farkları.** Ayrı bir `onurModuFarkı` alanı açılmadı. Oyun verisi bu farkları ayrı tutuyorsa alan sonradan eklenebilir; şimdilik farklar `etkiler` metninde anlatılır.
