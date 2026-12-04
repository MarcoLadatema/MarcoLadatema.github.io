# Veri Hattının Kullanımı

Baldur's Gate 3 rehberinin içerik kayıtları oyunun kendi dosyalarından üretilir. Bu belge hattı sıfırdan çalıştırmayı anlatır.

Tasarım gerekçeleri `Decisions/VeriŞeması.md` ve `Decisions/ProjeKararları.md` (kararlar 28–30, 32, 35–38) içindedir.

**Kayıt tarihi:** 22 Ağustos 2026 — Faz 4'te güncellendi (23 Ağustos 2026)

---

## Ne zaman çalıştırılır

Hat, oyun güncellendiğinde yeniden çalıştırılır. Normal geliştirmede gerekmez — üretilen JSON kayıtları depoda durur.

Üreticiler **elle yazılmış alanlara dokunmaz** (karar 28a), bu yüzden yeniden çalıştırmak yorumları silmez. Yine de her çalıştırmadan sonra `git diff` incelenmelidir.

---

## Bir kereye mahsus hazırlık

### 1. Oyun kurulu olmalı

Hat oyunun `.pak` arşivlerini okur. Kurulum Steam kaydından otomatik bulunur. Bulunamazsa yol elle verilir:

```bash
BG3_YOLU="D:/Games/SteamLibrary/steamapps/common/Baldurs Gate 3" node src/BG3/Scripts/oyunVerisiÇıkar.mjs
```

### 2. LSLib indirilmeli

`.pak`, `.lsf` ve `.loca` Larian'ın kendi ikili formatlarıdır; okumak için Norbyte'ın LSLib kütüphanesi gerekir.

- Kaynak: `github.com/Norbyte/lslib` → Releases
- 22 Ağustos 2026'da kullanılan sürüm: **v1.20.4**, dosya `ExportTool-v1.20.4.zip` (5.792.327 bayt)
- Arşiv şuraya açılır: `src/BG3/Tools/`
- Sonuç: `src/BG3/Tools/Packed/Tools/Divine.exe`

Klasör `src/BG3/.gitignore` ile sürüm kontrolü dışındadır; araç depoya girmez.

### 3. .NET sürümü

`Divine.exe` `net8.0` hedefler. .NET varsayılan olarak **ana sürüm sınırını geçmez**: makinede yalnızca 9 veya 10 varsa araç ".NET yüklü değil" der ve durur — yanıltıcı bir mesajdır, sürümler aslında kuruludur.

Çözüm betiklere gömülüdür:

```
DOTNET_ROLL_FORWARD=Major
```

Bu değişken `oyunVerisiÇıkar.mjs` içinde her çağrıya veriliyor. **Kaldırılmamalıdır.** Aracı elle çalıştıracaksanız siz de vermelisiniz.

Roll-forward yetmezse .NET 8 Runtime kurulur. `Divine.exe` masaüstü bileşenleri istemediği için sade Runtime yeterlidir; Desktop Runtime gerekmez.

---

## Çalıştırma sırası

```bash
node src/BG3/Scripts/oyunVerisiÇıkar.mjs
```

Oyunun paketlerinden gereken alt ağacı çıkarır ve `.loca` metinlerini XML'e çevirir. Çıktı `src/BG3/RawData/` altına yazılır (yaklaşık 140 MB, sürüm kontrolü dışında). Birkaç dakika sürer.

**Beş mod katmanı, beş paket.**

| Paket                | Çıkarılan katmanlar   | Ne taşır                                                         |
| -------------------- | --------------------- | ---------------------------------------------------------------- |
| `Shared.pak`         | `Shared`, `SharedDev` | Temel sınıf, ırk, geçmiş, marifet, büyü verisi, kaynak tanımları |
| `GustavX.pak`        | `GustavX`             | Patch 8 içeriği — 12 yeni alt sınıf                              |
| `Gustav.pak` (12 GB) | `Gustav`, `GustavDev` | İlham hedefleri, Origin geçmişleri, Origin karakterler           |
| `Game.pak`           | —                     | Arayüz sözlüğü: yetenek ve kabiliyet açıklamaları (karar 70)     |
| `Patch*_HotFix*.pak` | —                     | Arayüz sözlüğünün üstyazan sürümü; adı desenle bulunur           |

**Yetenek ve kabiliyet açıklamaları stats verisinde DEĞİLDİR.** Karakter sayfasının XAML'ında (`Public/Game/GUI/Library/Tooltips.xaml`) her yetenek için bir `DataTrigger` durur ve açıklamayı bir `.loca` tanıtıcısına bağlar. Ada göre aramak onları bulamaz — sözlükteki açıklama terimin kendisini tekrar etmez. Bu yüzden bir süre "oyunda açıklama yok" sanıldı; yoktu değil, yanlış yerde aranıyordu.

**Kapsam yılda bir değil, her veri fazında sayılır.** Paket, mod katmanı, dosya ve yönerge dörtlüsünün nasıl sayılacağı `Decisions/VeriŞeması.md` içindeki "Kapsam denetimi" bölümündedir. Dördü de sayılmadan "veri tam" denmez.

Bir katmanı atlamak **eksikliği sessiz bırakır**: derleme geçer, şema doğrulaması geçer, ilişki denetimi geçer, kayıt yalnızca sayfada görünmez. İki kez yaşandı — Faz 3'te `GustavX` atlandığı için 12 alt sınıf, Faz 4'te `Gustav` okunmadığı için 542 ilham hedefi ve 11 geçmiş görünmüyordu. **Yeni bir yama gelirse yeni bir paket eklenip eklenmediği kontrol edilmelidir.**

Katman sırası anlamlıdır: `Shared → SharedDev → Gustav → GustavDev → GustavX`. Aynı `UUID` birden fazla katmanda varsa sonraki üstyazar; `GustavX` en yeni içerik olduğu için sona gelir.

**`Honour` katmanı BİLEREK dışarıdadır.** `Gustav.pak` içinde durur ve Onur modunun stat üstyazımlarını taşır — bilerek farklı değerlerdir. Temel veriye karışırsa rehber yalnızca o zorluk düzeyinde geçerli sayılar gösterir. Çıkarma deseni `(Gustav|GustavDev)` ile sınırlıdır; genişletilmemelidir.

**Yol mutlak olmak zorunda.** `Divine.exe` göreli hedef yolu reddeder ve `Cannot proceed without absolute path` der. Betik kökü `resolve()` ile mutlaklaştırıyor; elle çağırırken siz de mutlak yol vermelisiniz.

```bash
node src/BG3/Scripts/sınıfÜret.mjs
node src/BG3/Scripts/büyüÜret.mjs
node src/BG3/Scripts/sınıfHareketiÜret.mjs
node src/BG3/Scripts/ırkÜret.mjs
node src/BG3/Scripts/geçmişÜret.mjs
node src/BG3/Scripts/marifetÜret.mjs
node src/BG3/Scripts/tanrıÜret.mjs
node src/BG3/Scripts/yetenekÜret.mjs
```

İçerik kayıtlarını `src/content/BG3/` altına üretir. Sekizi de bağımsızdır, sıraları önemsizdir.

```bash
node src/BG3/Scripts/ilişkiDenetimi.mjs
node src/BG3/Scripts/terimDenetimi.mjs
node src/BG3/Scripts/metinDenetimi.mjs
npx astro sync
npm run build
```

Doğrulama. `ilişkiDenetimi.mjs` türler arası `{ tür, kimlik }` atıflarını sınar — Zod bunları doğrulayamaz. `terimDenetimi.mjs` arayüz etiketlerini oyunun sözlüğüne karşı sınar ve **KESİN** bulguda 1 ile çıkar (karar 36). `metinDenetimi.mjs` aynı sınamayı **içerik kayıtlarına** uygular ve bozulmuş metinde 1 ile çıkar (karar 39). `npm run build` şemanın kendisini uygular.

**Sonuç ÇIKIŞ KODUNDAN okunur, çıktıdan değil.** Bir kez `npm run build 2>&1 | grep ... | tail -3` ile bakıldı; süzgeç hata satırını kesti ve yalnızca sondaki "Complete" satırları göründü. Derleme başarısız olduğu hâlde başarılı sanıldı ve hata ancak geliştirme sunucusu açılmayınca fark edildi. Doğru kullanım:

```bash
npm run build > /tmp/derleme.txt 2>&1; echo "çıkış: $?"
```

**Şema değiştikten sonra `astro sync` ayrıca çalıştırılır.** Derleme yalnızca bir sayfanın okuduğu koleksiyonları yükler; hiçbir sayfası olmayan koleksiyondaki bozuk kayıt sessiz kalabilir. `astro sync` bütün koleksiyonları senkronlar ve hepsini doğrular — geliştirme sunucusunun başlangıçta yaptığı işin aynısıdır. Sunucu açılmıyorsa ilk bakılacak yer burasıdır.

---

## Betikler ne yapar

| Betik                   | İşi                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `oyunVerisiÇıkar.mjs`   | Oyunu bulur, `Divine.exe` ile seçmeli çıkarım yapar, `.loca` → XML                 |
| `oyunVerisi.mjs`        | Ortak okuma katmanı — `.lsx`, `.loca`, `using` zinciri, arayüz sözlüğü             |
| `büyüVerisi.mjs`        | Büyü/hareket ayrımı, kök birleştirme ve kayıt kimliği — tek otorite                |
| `tooltipMetni.mjs`      | Geliştirici artıklarını eler, `[1]` yer tutucularını oyunun ifadelerinden doldurur |
| `birleştirici.mjs`      | Alan sahipliğiyle birleştirme, kararlı alan sırası, çift yazma koruması            |
| `sınıfÜret.mjs`         | Sınıf, alt sınıf ve seviye kayıtları                                               |
| `büyüÜret.mjs`          | Büyü kayıtları                                                                     |
| `sınıfHareketiÜret.mjs` | Sınıf hareketi kayıtları (büyü olmayan sınıf yetenekleri)                          |
| `ırkÜret.mjs`           | Irk, alt ırk **ve ırk hareketi** kayıtları (karar 71)                              |
| `geçmişÜret.mjs`        | Geçmiş kayıtları ve ilham hedefleri                                                |
| `marifetÜret.mjs`       | Marifet kayıtları, gereklilikler ve seçimler                                       |
| `tanrıÜret.mjs`         | Tanrı kayıtları (Ruhban 1. seviyede seçer)                                         |
| `yetenekÜret.mjs`       | Yetenek kayıtları; açıklama arayüz sözlüğünden, kabiliyet `GLO_Skillchecks`'ten    |
| `ilişkiDenetimi.mjs`    | Türler arası atıf denetimi                                                         |
| `terimDenetimi.mjs`     | Arayüz etiketlerini oyunun yerelleştirmesine karşı sınar                           |
| `metinDenetimi.mjs`     | İçerik kayıtlarındaki metinleri oyunun yerelleştirmesine karşı sınar               |

`oyunVerisi.mjs`, `büyüVerisi.mjs`, `tooltipMetni.mjs` ve `birleştirici.mjs` doğrudan çalıştırılmaz; diğerleri onları kullanır.

---

## Çıktının okunması

Üreticiler her çalıştırmada üç sayı basar: **yeni**, **güncellendi**, **değişmedi**.

Veri değişmediyse ikinci çalıştırma her kaydı "değişmedi" saymalıdır. Saymıyorsa ya oyun güncellenmiştir ya da üreticide belirlenimci olmayan bir davranış vardır — ikincisi hatadır.

Ayrıca raporlanan uyarılar:

- **Türkçe karşılığı olmayan tanıtıcı** — metin İngilizceye düşürülmüştür, elle gözden geçirilmelidir. Sessizce yapılmaz.
- **Çözülmemiş yer tutucu** — `[1]`, `[2]` metinde kalmıştır; ifade silaha bağlıdır ve çıkarma anında çözülemez.
- **Sınıfa bağlanamayan büyü listesi** — liste adı hiçbir sınıfla eşleşmemiştir; ırk ve marifet listeleri için beklenen durumdur.
- **Ad çakışması** — iki kayıt aynı kimliğe düşerse üretici **durur**. Sessiz üstyazma mümkün değildir.

---

## Şema değiştiyse `.astro/` temizlenir

Astro içerik koleksiyonlarını `.astro/data-store.json` içinde önbelleğe alır ve bu önbellek **geliştirme sunucusunun yeniden başlatılmasıyla temizlenmez**. Şemaya alan eklendikten sonra dev sunucusu eski veriyi okumaya devam eder ve **derlemenin üretmediği bir şeyi gösterebilir** — yeni alan `undefined` gelir, `null` kontrolleri yanlış tarafa düşer, sayfada boş satırlar belirir.

Şema değiştirildiğinde:

```bash
rm -rf .astro
```

Bu bir kez yaşandı: alt sınıf şemasına büyü kabiliyeti alanı eklendikten sonra Mistik Okçu sayfasında boş bir künye satırı göründü. `npm run build` çıktısı doğruydu; yalnızca dev sunucusu yanlıştı. **Şüphede kalınca derlenmiş çıktıya bakılır**, dev sunucusuna değil.

## Bilinen sınırlar

- **`Selectors` çözümlenmiyor.** Seviye kayıtlarının bir kısmı boştur çünkü kazanım `SelectSpells(<listeUUID>, …)` biçiminde verilir. Faz 5'e bırakıldı.
- **Seviyesi olmayan yetenekler atlanır.** Vahşi Suret formları, Savaş Ustası manevraları ve Channel Divinity büyü listelerinde geçer ama `seviye` ve `okul` taşımaz; şemanın büyü türü onları kabul etmez.
- **İkon dosyaları üretilmez.** Hat yalnızca `ikon` alanına yazılacak yolu üretir; görsellerin çıkarılması Faz 9'un işidir.
- **`hasarTürü` miras zincirinden kirlenebiliyor.** Üretici `DamageType` alanını `using` zinciriyle yukarı yürüyerek bulur; kayıt türü yalnızca kendi `DescriptionParams` alanında değiştiriyorsa üst kaydın türü yazılır. Gölge Bıçağı bu yüzden **psişik** yerine **ateş** gösteriyor. Ölçülen kapsam: 216 büyünün 3'ünde alan metinle çelişiyor, 17'sinde alan boş olduğu hâlde metinde tür geçiyor. Faz 5'e bırakıldı.
- **Irkların `SelectSpells` seçicileri çözülmüyor.** Yüce Elf ve Yüce Yarı-Elf bir cantrip seçer; bu bir kazanım değil seçim yönergesidir ve tek bir özelliğe karşılık gelmez. Beş ırkta rapor edilip atlanıyor.
- **Etiketler çevrilmiyor.** `Tags/*.lsf` dosyaları ikili biçimde kalır. Irk boyutu için gereken tek etiketin kimliği `ırkÜret.mjs` içinde sabittir. Faz 6 eşya etiketleri için geniş çözüm gerekirse `convert-resources --input-format lsf --output-format lsx` adımı hatta eklenir ve o sabit kaldırılır.
- **`Gustav`/`GustavDev` stats verisi çıkarılıyor ama etkisi Faz 6'ya kadar sınanmadı.** 6331 yeni kayıt gelir ve büyük kısmı eşyadır; `Spell_*` dosyalarında çakışma yoktur, `Passive.txt`'te dört `MAG_*_Technical_Passive` çakışır. Eşya fazında yeniden ölçülmelidir.
