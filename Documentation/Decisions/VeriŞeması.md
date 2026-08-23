# Veri Şeması

Baldur's Gate 3 Rehberi'nin 12 içerik türü, alan listeleri ve enum değerleri. Faz 1'in çıktısıdır.

Kararlar için `ProjeKararları.md`, faz planı için `../Roadmap/YolHaritası.md`.

**Kayıt tarihi:** 22 Ağustos 2026

---

## Ortak taban

Kendi sayfası olan her tür şu beş alanı taşır:

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `ad` | `{ tr, en }` | Oyunun resmî çevirisinden gelir (karar 6) |
| `adresParçası` | `{ tr, en }` | Adres parçası; dile göre ayrışır (karar 7) |
| `özet` | `{ tr, en }` | Tek cümle. Desenin "Ne" parçası; kart ve liste sayfalarında görünür |
| `ikon` | metin | Oyunun `.pak` arşivinden çıkarılan ikonun yolu (karar 13) |
| `patchSürümü` | enum | Kaydın hangi yamaya karşı doğrulandığı |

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

Yol haritasındaki _Ne / Nerede / Nasıl alınır / Koşullar / Avantaj / Dezavantaj_ deseni her türde geçerli değildir — bir sınıfın "nerede bulunur"u, bir eşyanın "hangi seviyede açılır"ı yoktur. Desen zorunlu bir kalıp değil, türlerin seçtiği bir menüdür.

| Blok | Tür | Hangi türlerde |
| --- | --- | --- |
| `nerede` | `{ tr, en }` | eşya, güçlendirme |
| `nasılAlınır` | `{ tr, en }` | eşya, güçlendirme, feat, büyü, başarım |
| `koşullar` | `{ tr, en }` | eşya, feat, büyü, ırk, geçmiş, başarım |
| `kaçırılabilir` | boolean | eşya, güçlendirme, başarım |
| `ilişkiler` | nesne[] | eşya, feat, büyü, güçlendirme, alt sınıf |
| `avantaj` | `{ tr: string[], en: string[] }` | başarım dışında hepsi |
| `dezavantaj` | `{ tr: string[], en: string[] }` | başarım dışında hepsi |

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

| Sınır | Karar | Gerekçe |
| --- | --- | --- |
| Jenerik silah ve zırh (Longsword, Chain Mail) | **Girmez** | Yol haritasının ~600-800 eşya tahmini bunu var sayıyor. Temel ekipman bilgisi sınıf sayfalarındaki yeterlilik anlatımında verilir |
| Tüketilebilirler | **Yalnızca build'i şekillendirenler** | Yetenek puanını sabitleyen elixir bir build'in tamamını değiştirir ve 1. maddeyi karşılar. İyileştirme iksiri ve sıradan parşömen girmez |

---

## Tür alan listeleri

Aşağıdaki tablolarda ortak taban tekrar edilmez. `→` işareti başka bir kaydın kimliğine atıf demektir.

### 1. Sınıf (12 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `hitZarı` | enum | `d6` / `d8` / `d10` / `d12` |
| `birincilYetenek` | yetenek[] | |
| `kurtarmaYeterlilikleri` | yetenek[] | İki değer |
| `zırhYeterlilikleri` | zırhTürü[] | Boş olabilir |
| `silahYeterlilikleri` | silahYeterliliği[] | |
| `büyüYeteneği` | yetenek \| `null` | Büyü yapmayan sınıflarda `null` |
| `altSınıfSeviyesi` | sayı | Alt sınıfın seçildiği seviye |
| `avantaj` / `dezavantaj` | liste | |
| `sıra` | sayı | Görüntüleme sırası |

### 2. Alt sınıf (58 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `sınıf` | → sınıf | |
| `büyüYeteneği` | yetenek \| `null` | Alt sınıf büyü kazandırıyorsa dolu (Faz 3'te eklendi) |
| `avantaj` / `dezavantaj` | liste | |

### 3. Seviye kaydı (574 kayıt, gömülü)

Kendi sayfası yoktur; sınıf sayfasındaki ilerleme tablosunu besler. `adresParçası` ve `özet` taşımaz.

| Alan | Tür | Not |
| --- | --- | --- |
| `sınıf` | → sınıf | |
| `altSınıf` | → altSınıf \| `null` | Kazanım sınıfın tamamına aitse `null` |
| `seviye` | sayı | 1–12 |
| `kazanımlar` | nesne[] | Her biri `{ ad, açıklama, tür }` |
| `büyüYuvaları` | sayı[] \| `null` | Seviye başına yuva sayısı; büyü yapmayan sınıflarda `null` |

### 4. Feat (~40 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `koşullar` | `{ tr, en }` | Ön koşul |
| `yetenekPuanıVerir` | boolean | |
| `tekrarlanabilir` | boolean | |
| `avantaj` / `dezavantaj` | liste | |

### 5. Büyü (215 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `seviye` | sayı | 0 = cantrip |
| `okul` | büyüOkulu | |
| `kullanımSüresi` | kullanımSüresi | |
| `menzil` | `{ tr, en }` | |
| `konsantrasyon` | boolean | |
| `ritüel` | boolean | |
| `bileşenler` | bileşen[] | |
| `hasarTürü` | hasarTürü \| `null` | |
| `kurtarmaZarı` | yetenek \| `null` | |
| `üstSeviyeEtkisi` | `{ tr, en }` \| `null` | |
| `sınıflar` | → sınıf[] | Kimlerin öğrenebildiği |
| `nasılAlınır`, `koşullar` | `{ tr, en }` | |
| `avantaj` / `dezavantaj` | liste | |

### 6. Eşya (~600-800 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `tür` | eşyaTürü | |
| `nadirlik` | nadirlik | |
| `bulunduğuAct` | sayı | 1–3 |
| `nerede`, `nasılAlınır`, `koşullar` | `{ tr, en }` | |
| `kaçırılabilir` | boolean | |
| `etkiler` | `{ tr, en }`[] | Ölçütü karşılayan etkiler |
| `ilişkiler` | nesne[] | |
| `avantaj` / `dezavantaj` | liste | |

### 7. Kalıcı güçlendirme

| Alan | Tür | Not |
| --- | --- | --- |
| `bulunduğuAct` | sayı | |
| `kaçırılabilir` | boolean | Geri dönüşü olmayan seçimler |
| `nerede`, `nasılAlınır`, `koşullar` | `{ tr, en }` | |
| `etki` | `{ tr, en }` | |
| `ilişkiler` | nesne[] | |
| `avantaj` / `dezavantaj` | liste | |

### 8. Irk (~40 kayıt, alt ırklar dahil)

| Alan | Tür | Not |
| --- | --- | --- |
| `üstIrk` | → ırk \| `null` | Alt ırksa üstünü gösterir |
| `hız` | sayı | |
| `boyut` | boyut | |
| `karanlıkGörüş` | sayı \| `null` | |
| `özellikler` | nesne[] | `{ ad, açıklama }` |
| `koşullar` | `{ tr, en }` | |
| `avantaj` / `dezavantaj` | liste | |

### 9. Geçmiş (~11 kayıt)

| Alan | Tür | Not |
| --- | --- | --- |
| `beceriYeterlilikleri` | beceri[] | |
| `ilhamHedefleri` | nesne[] | `{ ad, açıklama }` |
| `koşullar` | `{ tr, en }` | |
| `avantaj` / `dezavantaj` | liste | |

### 10. Origin karakter

| Alan | Tür | Not |
| --- | --- | --- |
| `ırk` | → ırk | |
| `başlangıçSınıfı` | → sınıf | |
| `geçmiş` | → geçmiş | |
| `benzersizÖzellik` | `{ ad, açıklama }` \| `null` | |
| `oynanabilir` | boolean | Baş karakter olarak seçilebilir mi |
| `avantaj` / `dezavantaj` | liste | |

### 11. Build önerisi

| Alan | Tür | Not |
| --- | --- | --- |
| `sınıfDağılımı` | nesne[] | `{ sınıf, altSınıf, seviye }` — multiclass dahil |
| `ırk`, `geçmiş` | → ırk, → geçmiş | |
| `anahtarEşyalar` | → eşya[] | |
| `anahtarFeatler` | → feat[] | |
| `oynanışTarzı` | `{ tr, en }` | |
| `avantaj` / `dezavantaj` | liste | |

### 12. Başarım (~54 kayıt)

Platformdan bağımsızdır — Steam, GOG ve PS5'te aynı küme, PS5 yalnızca "kupa" der. Bu yüzden tür adı platform taşımaz.

Ana sitedeki `başarılar` koleksiyonuyla karışmaz: Türkçe "başarı" (kişisel ödül) ile "başarım" (oyun içi hedef) ayrımını zaten yapıyor.

| Alan | Tür | Not |
| --- | --- | --- |
| `gizli` | boolean | Oyun içinde açıklaması gizlenen başarımlar |
| `kaçırılabilir` | boolean | Tek oynanışta kalıcı olarak kaçırılabilir mi |
| `bulunduğuAct` | sayı \| `null` | Belirli bir act'e bağlı değilse `null` |
| `zorlukGerektirir` | zorluk \| `null` | Bazıları Tactician veya Honour Mode ister |
| `nasılAlınır`, `koşullar` | `{ tr, en }` | |

`avantaj` ve `dezavantaj` **taşımaz**.

---

## Enum değerleri

Standart §10 gereği enum değerleri Türkçe `kebab-case`'dir.

| Enum | Değerler |
| --- | --- |
| `patchSürümü` | `patch-8` — her yeni yamada bir değer eklenir |
| `yetenek` | `güç`, `çeviklik`, `dayanıklılık`, `zeka`, `bilgelik`, `karizma` |
| `nadirlik` | `sıradan`, `nadir-olmayan`, `nadir`, `çok-nadir`, `efsanevi`, `hikâye` |
| `büyüOkulu` | `koruma`, `çağırma`, `kehanet`, `büyüleme`, `yıkım`, `yanılsama`, `ölü-büyüsü`, `dönüşüm` |
| `kullanımSüresi` | `eylem`, `bonus-eylem`, `tepki`, `uzun-hazırlık` |
| `bileşen` | `sözel`, `hareket`, `malzeme` |
| `boyut` | `küçük`, `orta` |
| `eşyaTürü` | `silah`, `zırh`, `kalkan`, `miğfer`, `pelerin`, `eldiven`, `bot`, `yüzük`, `kolye`, `tüketilebilir` |
| `hasarTürü` | `kesici`, `delici`, `ezici`, `ateş`, `soğuk`, `yıldırım`, `asit`, `zehir`, `ışıma`, `nekrotik`, `güç`, `gök-gürültüsü`, `psişik` |
| `kazanımTürü` | `özellik`, `büyü`, `yeterlilik`, `yetenek-puanı` |
| `ilişkiTürü` | `sinerji`, `alternatif` |
| `zorluk` | `gezgin`, `dengeli`, `taktik`, `onur` |
| `türAdı` | `ilişkiler` bloğunun hedefleyebildiği türler: `sınıf`, `alt-sınıf`, `feat`, `büyü`, `eşya`, `güçlendirme`, `ırk`, `geçmiş` |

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
- `reference()` atıfları çözülüyor: alt sınıf → sınıf, seviye kaydı → sınıf, build → sınıf/alt sınıf/ırk/geçmiş/eşya/feat.
- `.refine()` çalışıyor. `avantaj` listesinden bir İngilizce madde silindiğinde derleme şu hatayla durdu: `sınıflar → barbar ... avantaj: Madde sayısı iki dilde eşit olmalı`.

---

## Oyun verisi karşılıkları — sınıf ailesi

Bu bölüm Faz 2'de, oyunun kendi dosyaları okunarak yazıldı (22 Ağustos 2026). Sınıf, alt sınıf ve seviye kaydı türlerini kapsar; kalan türler kendi fazlarında eklenecektir.

### Kaynak dosyalar

Hepsi `Shared.pak` içinden çıkar ve **düz `.lsx` (XML) biçimindedir** — `.lsf` dönüşümü gerekmez.

| Dosya | Verdiği |
| --- | --- |
| `Public/*/ClassDescriptions/ClassDescriptions.lsx` | Sınıf ve alt sınıf tanımları |
| `Public/*/Progressions/Progressions.lsx` | Seviye seviye kazanımlar, yeterlilikler, büyü yuvaları |
| `Public/*/Progressions/ProgressionDescriptions.lsx` | Kazanımların gösterim kuralları ve gizlenenler |
| `Public/*/Stats/Generated/Data/Passive.txt` | Pasif yeteneklerin adı ve açıklaması |

### Üç birleştirme kuralı

Bunlar öngörülmemişti ve hattın doğruluğu için zorunludur.

**1 — Veri üç mod katmanına bölünmüştür ve üçü de okunur.** Bölünme düzenli değildir: geçmişler yalnızca `Shared`'da, feat'ler yalnızca `SharedDev`'de, sınıflar ikisine dağılmıştır. `SharedDev`'in kendi `Stats` klasörü de vardır ve `Spell_Wall.txt` gibi yalnızca orada bulunan dosyalar içerir.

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

**3 — `IsMulticlass="true"` kayıtları süzülür.** Her sınıfın fazladan bir 1. seviye kaydı vardır; bu, o sınıfa multiclass ile *girildiğinde* uygulanan ilerlemedir ve normal 1. seviyeden farklıdır (başlangıç yeterlilikleri ve beceri seçimleri yoktur). Süzülmezse her sınıf 12 yerine 13 seviye kaydı verir.

Sınıf ile ilerlemesi arasındaki bağ **`ProgressionTableUUID` ↔ `TableUUID`** üzerinden kurulur; sınıf adı benzersiz anahtar değildir.

### Alan karşılıkları

| Şema alanı | Kaynak | Durum |
| --- | --- | --- |
| `ad`, `özet` | `DisplayName` / `Description` tanıtıcıları | ✅ iki dilli |
| `hitZarı` | `BaseHp`: 12/10/8/6 → d12/d10/d8/d6 | ✅ |
| `birincilYetenek` | `PrimaryAbility` (1=güç … 6=karizma, 0=yok) | ✅ |
| `altSınıfSeviyesi` | `SubClasses` düğümünü taşıyan ilerleme kaydının `Level`'ı | ✅ |
| `kurtarmaYeterlilikleri` | Seviye 1 `Boosts` → `ProficiencyBonus(SavingThrow,X)` | ✅ |
| `zırhYeterlilikleri`, `silahYeterlilikleri` | Seviye 1 `Boosts` → `Proficiency(X)` | ✅ |
| `büyüYuvaları` | `Boosts` → `ActionResource(SpellSlot,adet,seviye)`, kümülatif | ✅ |
| `kazanımlar` | `PassivesAdded` → `Passive.txt` → tanıtıcı → iki dil | ✅ |
| `büyüYeteneği` | `SpellCastingAbility` | ⚠️ **güvenilmez**, aşağıya bakınız |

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

| İngilizce | Oyunun Türkçesi | Önce yazılan |
| --- | --- | --- |
| Abilities (Kuvvet, Çeviklik…) | **Kabiliyetler** | "Yetenekler" |
| Primary Ability | **Ana Kabiliyet** | "Birincil yetenek" |
| Spellcasting Ability | **Büyü Kullanma Kabiliyeti** | "Büyü yeteneği" |
| **Skills** (Atletizm, Gizlenme…) | **Yetenekler** | "beceri" |
| Hit Dice | **Sağlık Zarı** | "Can zarı" |
| Armour / Weapon Proficiency | **Zırh / Silah Yeterliliği** | "Zırh" / "Silahlar" |

Oyun **"Yetenek" derken Skill'i** kastediyor; biz onu Ability için kullanmıştık. Bir oyuncu "2 beceri seç" satırını okuyup oyunda "Beceri" diye bir şey aradığında hiçbir şey bulamazdı.

Gösterim metinleri düzeltildi. **Şemadaki enum ve alan adları değişmedi** — `yetenek` enum'u hâlâ Ability'yi, `beceri` enum'u Skill'i gösteriyor. Bunlar iç kimliktir ve ekranda görünmez, ama kodu oyunla yan yana okuyan biri için tuzaktır; yeniden adlandırma açık bir konudur.

### Seçim etiketleri her zaman büyü göstermez

`SelectSpells` yönergesinin dördüncü argümanı seçilen şeyin ne olduğunu söyler. Çoğu etiket gerçekten büyüdür (`BardSpells`, `SorcererCantrip`), ama üçü değildir:

| Etiket | Oyunun adı |
| --- | --- |
| `ArcaneShot` | Mistik Atış |
| `MysticArcanum` | Mistik Muamma |
| `Reaper` | Hasatçı |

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

Şemaya `büyüYeteneği` alanı eklendi (Faz 3). Üç alt sınıf, büyü yapmayan bir sınıfa büyü kazandırır: **Mistik Şövalye** ve **Mistik Düzenbaz** Zekâ ile, **Dört Element Ekolü** İrfan ile. Sınıf kaydında alan `null`'dır ve alt sınıf onu geçersiz kılar.

Alan yalnızca **üst sınıf büyü yapmıyorsa** doldurulur. Ruhban âlemleri ya da büyücü okulları için tekrar yazmak, sınıf sayfasının zaten söylediğini bir daha söylemekten başka bir şey yapmaz.

Sınıf sayfasındaki "Büyü yapmaz" ifadesi tek başına yanıltıcıydı. Artık sınıfın alt sınıflarından biri büyü sağlıyorsa metin **"Sınıfın kendisi yapmaz; bazı alt sınıflar sağlar"** olur. Barbar gibi hiçbir alt sınıfı büyü yapmayan sınıflarda ifade değişmez.

**`SpellCastingAbility` doğrudan kullanılamaz.** Fighter ve Rogue bu alana düzgünce `0` yazarken Barbarian `6` (karizma) taşır — barbarın büyüsü yoktur. Alan temizlenmemiş veri içerir. Doğru değer, sınıfın gerçekten büyü yuvası kazanıp kazanmadığına (`ActionResource(SpellSlot,…)`) bakılarak belirlenir.

### Doğrulanan sayılar

| Ne | Sayı |
| --- | --- |
| Ana sınıf | 12 — hepsi 1–12 seviyeyi eksiksiz ve tekrarsız veriyor |
| Alt sınıf | 58 — hepsinin ilerleme kaydı var (12'si Patch 8 ile GustavX katmanından) |
| Seviye kaydı | **574** |
| Kazanım | 188 |
| Tekil pasif | 194 — hepsi çözülüyor |
| Multiclass girişi | 13 (süzülür) |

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

### `Selectors` — sayı düzeyinde çözülür, adlar Faz 5'te

Kazanımların bir kısmı `PassivesAdded` ile değil "seç" yönergesiyle verilir: `SelectSpells(<liste>, 2, …)` iki büyü seçtirir. Faz 2'de bunlar hiç okunmuyordu ve 144 sınıf seviyesinin 71'i sayfada boş görünüyordu — Sorcerer'da 12 seviyenin 9'u.

Faz 3'te **sayı düzeyinde** çözüldü: "4 bazbüyü seç", "2 büyü seç", "1 özellik seç". Boş seviye 71'den 36'ya indi ve kalanların 12'si alt sınıf seçim seviyesidir; o da tabloda ayrı bir satır olarak işaretlenir.

**Bazbüyü ayrımı listenin adına değil içeriğine bakılarak yapılır.** Yönergenin argümanları bunu söylemez: üçüncü argüman büyü seviyesi değildir ve dördüncü çoğu zaman boştur. Bu yanlış varsayım önce Ranger'a bazbüyü verdirdi. Doğru ölçüt listedeki büyülerin kendi `Level` alanıdır — hepsi sıfırsa liste bazbüyü listesidir.

Metinler oyunun çevirisinden gelmez, bizimdir; üretilen içerikte oyuna ait olmayan tek metin budur. **"Bazbüyü" terimi ise oyunundur** (`Cantrip` → Bazbüyü).

Büyü **adlarının** listelenmesi ve büyü sayfalarına bağlanması hâlâ Faz 5'tedir.

### `büyüOkulu` enum'u oyunun terminolojisiyle örtüşmüyor

Şemadaki `büyüOkulu` değerleri sekiz okulun **altısında** oyunun resmî Türkçesinden farklı:

| Oyun | Şema |
| --- | --- |
| Sakınma | `koruma` |
| Efsun | `büyüleme` |
| **Oluşturma** | `yıkım` |
| İllüzyon | `yanılsama` |
| Ölüm Büyüsü | `ölü-büyüsü` |
| Dönüştürme | `dönüşüm` |

Enum değerleri iç kimliktir ve ekranda görünmez, bu yüzden şema bozuk değildir. Ama rehberin çeviri dosyalarındaki **gösterim metinleri** oyunun terimlerini kullanmak zorundadır (karar 6). Faz 5'te düzeltilecek.

### Türkçe kapsama

| Küme | Kapsama |
| --- | --- |
| Tüm oyun metni | 218.242 / 232.878 = **%93,7** |
| Sınıf verisi tanıtıcıları | 124 / 124 = **%100** |
| Pasif adları | 174 iki dilli, 12 yalnız İngilizce, 8 metinsiz |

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
- **Kırılgan yol:** parşömen listeleri ilerlemelerden çağrılmaz ("Wizard spell scroll list") ama o büyüler de sınıfa aittir. Liste adı İngilizce sınıf adıyla eşleştirilir. Eşleşmeyen 36 liste raporlanır; hepsi ırk veya feat listesidir.

Alt sınıfın büyüsü üst sınıfa yazılır — rehberde büyü sınıf düzeyinde listelenir. Bu yüzden Ateş Topu'nun sınıfları arasında keşiş de vardır: Dört Element Ekolü 11. seviyede alır ve o alt sınıf BG3'te oynanabilir.

### Alan karşılıkları

| Şema alanı | Kaynak |
| --- | --- |
| `seviye` | `Level` — cantrip'ler `"0"` taşır |
| `okul` | `SpellSchool` |
| `kullanımSüresi` | `UseCosts` → `ReactionActionPoint` / `BonusActionPoint` / `ActionPoint` |
| `menzil` | `TargetRadius` — metre ya da simgesel sabit |
| `konsantrasyon` | `SpellFlags` → `IsConcentration` |
| `ritüel` | `RitualCosts` alanının dolu olması |
| `bileşenler` | `SpellFlags` → `HasVerbalComponent`, `HasSomaticComponent` |
| `hasarTürü` | `DamageType` |
| `kurtarmaZarı` | `TooltipAttackSave` — yetenek adıysa alınır, saldırı türüyse `null` |
| `üstSeviyeEtkisi` | `TooltipUpcastDescription` → şablon tablosu → tanıtıcı |

**`üstSeviyeEtkisi` doğrudan tanıtıcı taşımaz.** Alan bir `UUID` tutar ve `TooltipExtras/TooltipUpcastDescriptions.lsx` tablosundaki şablona işaret eder; çeviri tanıtıcısı orada durur. Şablonlar paylaşılır — onlarca büyü aynı "ek hasar" metnini kullanır.

**BG3'te malzeme bileşeni yoktur.** Veride yalnızca sözel ve hareket bileşeni bulunur; şemadaki `bileşen` enum'unun `malzeme` değeri hiçbir kayıtta üretilmez.

### Yer tutucuların çözülmesi

Açıklamalar metnin içine `[1]`, `[2]` yer tutucuları koyar; karşılıkları `DescriptionParams` alanındaki ifadelerdir. Dört biçim çözülür: `DealDamage(zar,tür)`, `Distance(n)`, `RegainHitPoints(n)`, `GainTemporaryHitPoints(n)`, artı düz sayı ve zar ifadeleri.

Terimler oyunun kendi çevirisinden gelir, bağlayıcı sözcükler bizden: `DealDamage(5,Cold)` → "5 Soğuk hasarı". Çözüm 55 kayıttan 4'e indirdi. Kalanlar silaha bağlı ifadeler (`DealDamage(MainMeleeWeapon,…)`) ve `LevelMapValue(…)`; ikisi de çalışma anında belirlenir ve çıkarma anında çözülemez.

### Üretilen sayılar

| Ne | Sayı |
| --- | --- |
| Büyü kaydı | **215** |
| Konsantrasyon gerektiren | 93 |
| Ritüel | 10 |
| Hiçbir sınıfa bağlanmayan | 4 (ırk ve feat büyüleri) |
| Üst seviye etkisi olan | 125 |

Seviye dağılımı 21/56/43/35/21/17/19 (cantrip'ten 6. seviyeye), okul dağılımında yıkım 56 ile başta. Yol haritası "600+ büyü" diyordu; şema ölçütlerini karşılayan gerçek sayı 215'tir (GustavX katmanı dahil).

### Enum değerleri oyunun terminolojisiyle örtüşmüyor

`büyüOkulu` gibi `hasarTürü` enum'u da oyunun resmî Türkçesinden ayrılıyor:

| Oyun | Şema |
| --- | --- |
| Işıltı | `ışıma` |
| Çürüme | `nekrotik` |
| Ses | `gök-gürültüsü` |
| Kesme / Delme / Ezme | `kesici` / `delici` / `ezici` |

Enum değerleri iç kimliktir, şema bozuk değildir. Ama rehberin çeviri dosyalarındaki gösterim metinleri oyunun terimlerini kullanmak zorundadır (karar 6). Üretici yer tutucu metinlerinde zaten oyunun adlarını kullanıyor; **arayüz metinleri Faz 5'te hizalanacak.**

---

## Faz 2'de doğrulanacaklar

Aşağıdaki alanlar oyunun kendi verisine bakılmadan tasarlandı ve çıkarma hattı çalıştığında sınanmalıdır. Yanlış çıkarlarsa şema düzeltilir; bu, Faz 1'in beklediği bir sonuçtur.

- **Irkların yetenek puanı bonusu.** BG3 puan dağıtımını ırktan ayırdığı için ırk şemasına yetenek bonusu alanı konmadı. Doğrulanmalı.
- ~~**Büyü seviyesi tavanı.**~~ **Doğrulandı (22 Ağustos 2026).** Wizard'ın ilerlemesi 11. seviyede `ActionResource(SpellSlot,1,6)` veriyor ve daha yükseği hiç geçmiyor. Şemadaki `z.number().min(0).max(6)` doğrudur.
- **Uyum (attunement) yok.** BG3'ün masaüstü kuralından ayrıldığı ve uyum gerektirmediği varsayıldı; eşya şemasında karşılığı yok.
- **Geçmişlerin verdiği yeterlilikler.** Geçmişin hem beceri yeterliliği hem ilham hedefi verdiği varsayıldı.
- **Silah eylemleri.** BG3'e özgü silah eylemleri (Pommel Strike gibi) ayrı bir alan gerektirebilir; jenerik silahlar kapsam dışı olduğu için şimdilik `etkiler` içinde anlatılıyor.
- **Hasar alanının biçimi.** Hasar tek bir zar ifadesi olmayabilir (koşullu hasar, yetenek düzeltmesi). Şimdilik yalnızca `hasarTürü` tutuluyor, sayısal hasar `etkiler` metnine bırakıldı.
- **Başarım metinlerinin kaynağı.** Başarım adları ve açıklamaları `.loca` dosyalarında bulunuyorsa mevcut hattan iki dilli olarak gelir. Bulunmuyorsa tek yol Steam Web API'sidir (`GetSchemaForGame`) — o da bir API anahtarı ister ve yalnızca İngilizce döner. Anahtar gerekiyorsa kaynak kararı yeniden açılır, çünkü statik derlemeye CI'da saklanan bir gizli değer eklemek karar 9'un öngörmediği bir bağımlılıktır.
- **Zorluk adlarının resmî Türkçe karşılıkları.** `zorluk` enum'unun değerleri (`gezgin`, `dengeli`, `taktik`, `onur`) oyunun resmî çevirisinden doğrulanmalıdır; karar 6 terminolojiyi oyuna bağlıyor.
- **Onour Mode farkları.** Ayrı bir `onurModuFarkı` alanı açılmadı. Oyun verisi bu farkları ayrı tutuyorsa alan sonradan eklenebilir; şimdilik farklar `etkiler` metninde anlatılır.
