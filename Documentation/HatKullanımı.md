# Veri Hattının Kullanımı

Baldur's Gate 3 rehberinin içerik kayıtları oyunun kendi dosyalarından üretilir. Bu belge hattı sıfırdan çalıştırmayı anlatır.

Tasarım gerekçeleri `Decisions/VeriŞeması.md` ve `Decisions/ProjeKararları.md` (kararlar 28–30) içindedir.

**Kayıt tarihi:** 22 Ağustos 2026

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

**Üç mod katmanı, iki paket.** `Shared.pak` içinden `Shared` ve `SharedDev`, `GustavX.pak` içinden `GustavX` çıkarılır. Sonuncusu Patch 8'in eklediği içeriği taşır — 12 alt sınıf dahil — ve atlanırsa **eksiklik sessiz kalır**: derleme geçer, şema doğrulaması geçer, ilişki denetimi geçer, kayıt yalnızca sayfada görünmez. Yeni bir yama gelirse yeni bir paket eklenip eklenmediği kontrol edilmelidir.

**Yol mutlak olmak zorunda.** `Divine.exe` göreli hedef yolu reddeder ve `Cannot proceed without absolute path` der. Betik kökü `resolve()` ile mutlaklaştırıyor; elle çağırırken siz de mutlak yol vermelisiniz.

```bash
node src/BG3/Scripts/sınıfÜret.mjs
node src/BG3/Scripts/büyüÜret.mjs
```

İçerik kayıtlarını `src/content/BG3/` altına üretir. İkisi bağımsızdır, sıraları önemsizdir.

```bash
node src/BG3/Scripts/ilişkiDenetimi.mjs
npm run build
```

Doğrulama. `ilişkiDenetimi.mjs` türler arası `{ tür, kimlik }` atıflarını sınar — Zod bunları doğrulayamaz. `npm run build` şemanın kendisini uygular.

---

## Betikler ne yapar

| Betik | İşi |
| --- | --- |
| `oyunVerisiÇıkar.mjs` | Oyunu bulur, `Divine.exe` ile seçmeli çıkarım yapar, `.loca` → XML |
| `oyunVerisi.mjs` | Ortak okuma katmanı — `.lsx`, `.loca`, `using` zincirini çözen stats okuyucusu |
| `tooltipMetni.mjs` | Geliştirici artıklarını eler, `[1]` yer tutucularını oyunun ifadelerinden doldurur |
| `birleştirici.mjs` | Alan sahipliğiyle birleştirme, kararlı alan sırası, çift yazma koruması |
| `sınıfÜret.mjs` | Sınıf, alt sınıf ve seviye kayıtları |
| `büyüÜret.mjs` | Büyü kayıtları |
| `ilişkiDenetimi.mjs` | Türler arası atıf denetimi |

`oyunVerisi.mjs`, `tooltipMetni.mjs` ve `birleştirici.mjs` doğrudan çalıştırılmaz; diğerleri onları kullanır.

---

## Çıktının okunması

Üreticiler her çalıştırmada üç sayı basar: **yeni**, **güncellendi**, **değişmedi**.

Veri değişmediyse ikinci çalıştırma her kaydı "değişmedi" saymalıdır. Saymıyorsa ya oyun güncellenmiştir ya da üreticide belirlenimci olmayan bir davranış vardır — ikincisi hatadır.

Ayrıca raporlanan uyarılar:

- **Türkçe karşılığı olmayan tanıtıcı** — metin İngilizceye düşürülmüştür, elle gözden geçirilmelidir. Sessizce yapılmaz.
- **Çözülmemiş yer tutucu** — `[1]`, `[2]` metinde kalmıştır; ifade silaha bağlıdır ve çıkarma anında çözülemez.
- **Sınıfa bağlanamayan büyü listesi** — liste adı hiçbir sınıfla eşleşmemiştir; ırk ve feat listeleri için beklenen durumdur.
- **Ad çakışması** — iki kayıt aynı kimliğe düşerse üretici **durur**. Sessiz üstyazma mümkün değildir.

---

## Şema değiştiyse `.astro/` temizlenir

Astro içerik koleksiyonlarını `.astro/data-store.json` içinde önbelleğe alır ve bu önbellek **geliştirme sunucusunun yeniden başlatılmasıyla temizlenmez**. Şemaya alan eklendikten sonra dev sunucusu eski veriyi okumaya devam eder ve **derlemenin üretmediği bir şeyi gösterebilir** — yeni alan `undefined` gelir, `null` kontrolleri yanlış tarafa düşer, sayfada boş satırlar belirir.

Şema değiştirildiğinde:

```bash
rm -rf .astro
```

Bu bir kez yaşandı: alt sınıf şemasına `büyüYeteneği` eklendikten sonra Mistik Okçu sayfasında boş bir künye satırı göründü. `npm run build` çıktısı doğruydu; yalnızca dev sunucusu yanlıştı. **Şüphede kalınca derlenmiş çıktıya bakılır**, dev sunucusuna değil.

## Bilinen sınırlar

- **`Selectors` çözümlenmiyor.** Seviye kayıtlarının bir kısmı boştur çünkü kazanım `SelectSpells(<listeUUID>, …)` biçiminde verilir. Faz 5'e bırakıldı.
- **Seviyesi olmayan yetenekler atlanır.** Vahşi Suret formları, Savaş Ustası manevraları ve Channel Divinity büyü listelerinde geçer ama `seviye` ve `okul` taşımaz; şemanın büyü türü onları kabul etmez.
- **İkon dosyaları üretilmez.** Hat yalnızca `ikon` alanına yazılacak yolu üretir; görsellerin çıkarılması Faz 9'un işidir.
