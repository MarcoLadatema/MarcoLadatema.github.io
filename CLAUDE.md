# Website — Proje Yönergesi

Marka yönergesi (`../CLAUDE.md`) ve web kuralları (`../.claude/rules/web.md`) burada da geçerlidir. Aşağıdakiler yalnızca bu projeye özgü eklerdir.

## Ne olduğu

Astro tabanlı kişisel site ve oyun rehberleri. GitHub Pages üzerinden `marcoladatema.com` adresinde yayınlanır.

## Komutlar

| Komut                  | İş                       |
| ---------------------- | ------------------------ |
| `npm run dev`          | Geliştirme sunucusu      |
| `npm run build`        | Üretim derlemesi         |
| `npm run preview`      | Derlenmiş çıktıyı önizle |
| `npm run format`       | Prettier ile biçimlendir |
| `npm run format:check` | Biçim denetimi, yazmadan |

**Biçimlendirme Prettier'a bırakılmıştır** — `printWidth: 100`, yapılandırma `.prettierrc.json`. Kod, stil ve markdown kapsanır. **`src/content/` kapsam dışıdır ve bu kasıtlıdır:** Prettier kısa dizileri tek satıra toplar (`"büyüHaneleri": [2]`), üreticiler ise `JSON.stringify` ile yazar ve toplamaz — ikisi de dokunursa 977 kayıt her üretici çalıştırmasında ileri geri değişir ve "üretim ikinci çalıştırmada hiçbir dosyaya dokunmuyor" güvencesi çöker. Tam liste `.prettierignore` içindedir.

Denetim CI'a bağlı **değildir**; bozuk biçim yayını durdurmaz.

**Push öncesi `npm run build` çalıştır.** Site tek bir derlemeden çıkar; rehberdeki bozuk bir içerik kaydı şema doğrulamasına takılırsa tüm sitenin yayını durur. Hatayı yerelde yakalamak, GitHub Actions'ta yakalamaktan ucuzdur.

`main` dalına push, GitHub Actions ile otomatik yayınlar.

## Yapı

- **i18n:** `defaultLocale: "tr"`, `prefixDefaultLocale: true` — her sayfa `/tr/` veya `/en/` önekiyle yayınlanır
- **Yönlendirme:** `src/pages/[dil]/[sayfa].astro` ve `src/pages/[dil]/[sayfa]/[kimlik].astro` — bölüm gövdeleri `src/components/Sections/` altındadır
- **Adres:** Bölüm segmentleri dile göre değişir (`/tr/iletişim` ↔ `/en/contact`) ve tek otorite `src/i18n/adresHaritası.ts`'dir. Hiçbir dosya kendi yolunu elle yazmaz; dil değiştirme ve `hreflang` de haritadan geçer
- **İçerik:** `src/content/` altında JSON ve Markdown, şemalar `src/content.config.ts` içinde Zod ile
- **Çeviri:** `src/i18n/tr.json`, `en.json` ve `çeviriAraçları.ts`
- **Belgeler:** `Documentation/` — proje kararları, lisans politikası, yol haritası

## Oyun rehberleri — ayrılabilirlik kuralı

Rehberler bu projeye entegre edilir ama ileride temiz ayrılabilmelidir. Tek yönlü bağımlılık: **rehber ana siteye bağımlı olabilir, ana site rehbere ASLA bağımlı olmaz.**

- Rehberin **kendi kök klasörü** vardır: `src/BG3/` — şema, adres haritası, çeviriler, bileşenler ve stiller buradadır. Bileşenler `src/components/` altında DEĞİLDİR; bu bilinçli bir sapmadır (karar 23).
- Ortak klasörlerde yalnızca kaçınılmaz iki iz bulunur: `src/content/BG3/` (Astro şartı) ve `src/pages/[dil]/[rehberler]/[...yol].astro` (tek rota dosyası, karar 21)
- `content.config.ts` rehber şemalarını içine YAZMAZ — `src/BG3/` içindeki dosyadan `import` eder. Ayırma anında silinecek şey tek bir import satırı olmalıdır.
- Rehber çevirileri ana `tr.json`/`en.json` dosyalarına karışmaz; rehberin kendi kökünde durur
- Rehber adresleri ana `adresHaritası.ts` dosyasına girmez; rehber kendi haritasını taşır (karar 20)
- Ana siteden rehbere giden bağlantı tek bir kapıdan geçer: `src/BG3/anaSiteBağlantısı.ts`. Ana site rehberin ne adresini ne adını kendi dosyalarında tutar; `Gezinti.astro` yalnızca bu dosyayı tanır (karar 24)

**Ayırma işleminin tamamı** — bu liste dışında hiçbir dosyaya dokunulmaz:

1. `src/BG3/` ve `src/content/BG3/` klasörleri silinir
2. `src/pages/[dil]/[rehberler]/[...yol].astro` silinir
3. `content.config.ts`: bir `import` satırı ve koleksiyon listesindeki `...rehberKoleksiyonları` yayılımı silinir
4. `Gezinti.astro`: bir `import` satırı ve `bağlantılar` dizisindeki `rehberBağlantısı(dil)` satırı silinir

`TemelDüzen`, `Gezinti` ve `AltBilgi`'nin rehber için kazandığı isteğe bağlı prop ve slot GERİ ALINMAZ — bunlar rehbere özgü değildir, düzenin "her sayfa bir ana site bölümüdür" varsayımını kaldırır (karar 20).

## Terminoloji — oyunun sözlüğü tek kaynaktır

Oyun rehberlerinde ekranda görünen **hiçbir terim uydurulmaz.** Oyunun resmî yerelleştirmesi elimizdedir; bir terimin Türkçesi yazılmadan önce oradan doğrulanır.

Kural defalarca çiğnendi ve her seferinde yanlış terim yayına girdi:

| Uydurulan                     | Oyunun terimi                  |
| ----------------------------- | ------------------------------ |
| Yetenek (kabiliyet anlamında) | **Kabiliyet**                  |
| Featler                       | **Marifetler**                 |
| Beceri Yeterlilikleri         | **Yetenek Yeterlilikleri**     |
| Karanlıkta Görüş              | **Karagörü**                   |
| Koşullar                      | **Gereklilikler**              |
| Karakter Oluşturma            | **Karakter Yaratımı**          |
| Büyü Yuvaları                 | **Büyü Haneleri**              |
| Yıkım, Koruma, Büyüleme…      | **Oluşturma, Sakınma, Efsun…** |

Hepsinin oyunda karşılığı vardı; hiçbiri aranmamıştı.

**Son ikisi denetim varken kaçtı.** `terimDenetimi` "Büyü Yuvaları"nı KESİN değil ŞÜPHELİ saydı, çünkü İngilizce eşleşmesi harfe duyarlıydı: bizim etiketimiz `"Spell slots"`, oyunun sözlüğü `"Spell Slots"`. Enum değerleri ise denetimin kapsamı dışındaydı. İkisi de düzeltildi — ama ders şudur: **denetimin geçmesi terimin doğru olduğunu kanıtlamaz;** kapsamı dışında kalan her yeni metin türü için kapsam yeniden sorgulanır.

**Uygulama:**

```bash
node src/BG3/Scripts/terimDenetimi.mjs
```

Betik `tr.json` ve `en.json`'daki her kısa etiketi oyunun `.loca` sözlüğüne karşı sınar. **KESİN** bulgu varsa çıkış kodu 1'dir — düzeltilmeden ilerlenmez. **ŞÜPHELİ** bulgular rehbere özgü ifadelerdir ve elle gözden geçirilir; doğrulananlar betikteki istisna listesine eklenir.

Yeni arayüz metni eklendiğinde bu betik çalıştırılır.

**Enum değerleri ve alan adları da oyunun terimini izler** (karar 36, 56). Betiğin kapsamı dışındalar — denetim yalnızca `tr.json`/`en.json`'a bakar — ama kural onlar için de geçerlidir: kodu oyunla yan yana okuyan kişi aynı karışıklığa düşer. `büyüOkulu`, `kullanımSüresi`, `hasarTürü` ve `büyüHaneleri` bu yüzden yeniden adlandırıldı.

**İkinci denetim — içerik kayıtları:**

```bash
node src/BG3/Scripts/metinDenetimi.mjs
```

`terimDenetimi` yalnızca arayüz etiketlerine bakar. Bu betik **içerik kayıtlarındaki** her Türkçe metni oyunun sözlüğünde arar; bulamazsa terim eşlemesini geri alıp yeniden arar. Geri alınmış hâli sözlükte varsa metni bozan bizizdir. **BOZUK** bulgu varsa çıkış kodu 1'dir.

Bu denetim, terim kaydırmasının oyunun kendi cümlelerinin içine girdiği dokuz kaydı yakaladı — `becerikli` sözcüğü iki kez kaydırılıp `kabiliyetkli` olmuştu. Terim değiştiren her işten sonra çalıştırılır.

Ayrıntı: `Documentation/Decisions/ProjeKararları.md` karar 6, 36 ve 39.

## Lisans zorunluluğu

Oyun rehberi sayfaları fan içeriğidir ve üç katmanlı bir politikaya tabidir. Alt bilgide WotC/Larian bildirimi **zorunlu**; bağış, reklam veya Patreon bağlantısı **yasak**. bg3.wiki'den metin kopyalanmaz — bilgi doğrulanır, cümle bize aittir.

Ayrıntı: `Documentation/Decisions/LisansPolitikası.md`
