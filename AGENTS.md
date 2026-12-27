# Website — Proje Yönergesi

Marka yönergesi (`../AGENTS.md`) ve web kuralları (`../.claude/rules/web.md`) burada da geçerlidir. Aşağıdakiler yalnızca bu projeye özgü eklerdir.

Oturum başında `C:/MarcoLadatema/AGENTS.md` bağlamda yoksa oku.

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

Kod, stil ve Markdown için `.prettierrc.json` içindeki Prettier yapılandırmasını kullan (`printWidth: 100`). `src/content/` biçimlendirme kapsamı dışındadır. İstisnaların tam listesi `.prettierignore` dosyasındadır.

Denetim CI'a bağlı **değildir**; bozuk biçim yayını durdurmaz.

**Push öncesi `npm run build` çalıştır.** Site tek bir derlemeden çıkar; rehberdeki bozuk bir içerik kaydı şema doğrulamasına takılırsa tüm sitenin yayını durur. Hatayı yerelde yakalamak, GitHub Actions'ta yakalamaktan ucuzdur.

`main` dalına push, GitHub Actions ile otomatik yayınlar. Depo da herkese açıktır; bu yüzden push'tan önce kullanıcıya sorulur.

## Yapı

- **i18n:** `defaultLocale: "tr"`, `prefixDefaultLocale: true` — her sayfa `/tr/` veya `/en/` önekiyle yayınlanır
- **Yönlendirme:** `src/pages/[dil]/[sayfa].astro` (bölüm), `[sayfa]/[kimlik].astro` (proje kategorisi ya da blog yazısı) ve `[sayfa]/[kategori]/[kimlik].astro` (proje). Bölüm gövdeleri `src/components/Sections/` altındadır
- **Adres:** Bölüm segmentleri dile göre değişir (`/tr/iletişim` ↔ `/en/contact`) ve tek otorite `src/i18n/adresHaritası.ts`'dir. Hiçbir dosya kendi yolunu elle yazmaz; dil değiştirme ve `hreflang` de haritadan geçer
- **İçerik:** `src/content/` altında JSON ve Markdown, şemalar `src/content.config.ts` içinde Zod ile
- **Çeviri:** `src/i18n/tr.json`, `en.json` ve `çeviriAraçları.ts`
- **Sahne:** Ana sayfa, Projeler, kategori, proje ve Hakkımda sayfaları çizilmiş bir dünyada geçer (`TemelDüzen`'in `dünya` seçeneği, `src/styles/dünya.css`). Görüntüler `src/assets/` altındadır ve proje kimliğiyle bulunur (`src/projeGörselleri.ts`); bütün yazılar HTML'dir. Çizim betikleri marka deposunda, `Documentation/SiteTasarımları/2026-12-26/Taslaklar3/Kaynak/` altındadır
- **Belgeler:** `Documentation/` — proje kararları, lisans politikası, yol haritası

## Oyun rehberleri — ayrılabilirlik kuralı

Rehber kendi deposuna taşınacak, site yayınlanırken ikisi tek derlemede birleşecektir (karar 2 ve 4); taşınana kadar bu projede yaşar. Yeni rehber bu depoya eklenmez. Tek yönlü bağımlılık: **rehber ana siteye bağımlı olabilir, ana site rehbere ASLA bağımlı olmaz.**

- Rehberin **kendi kök klasörü** vardır: `src/BG3/` — şema, adres haritası, çeviriler, bileşenler ve stiller buradadır. Bileşenler `src/components/` altında DEĞİLDİR; bu bilinçli bir sapmadır (karar 23).
- Ortak klasörlerde yalnızca kaçınılmaz iki iz bulunur: `src/content/BG3/` (Astro şartı) ve `src/pages/[dil]/[rehberler]/[...yol].astro` (tek rota dosyası, karar 21)
- `content.config.ts` rehber şemalarını içine YAZMAZ — `src/BG3/` içindeki dosyadan `import` eder. Ayırma anında silinecek şey tek bir import satırı olmalıdır.
- Rehber çevirileri ana `tr.json`/`en.json` dosyalarına karışmaz; rehberin kendi kökünde durur
- Rehber adresleri ana `adresHaritası.ts` dosyasına girmez; rehber kendi haritasını taşır (karar 20)
- Ana siteden rehbere giden bağlantı tek bir kapıdan geçer: `src/BG3/anaSiteBağlantısı.ts`. Ana site rehberin ne adresini ne adını kendi dosyalarında tutar; `Gezinti.astro`, `ProjelerBölümü.astro`, `RehberKartı.astro` ve `[dil]/index.astro` yalnızca bu dosyayı tanır (karar 24)

**Ayırma işleminin tamamı** — bu liste dışında hiçbir dosyaya dokunulmaz:

1. `src/BG3/` ve `src/content/BG3/` klasörleri silinir
2. `src/pages/[dil]/[rehberler]/[...yol].astro` silinir
3. `content.config.ts`: bir `import` satırı ve koleksiyon listesindeki `...rehberKoleksiyonları` yayılımı silinir
4. `Gezinti.astro`: bir `import` satırı ve `bağlantılar` dizisindeki `rehberBağlantısı(dil)` satırı silinir
5. `RehberKartı.astro` silinir; `ProjelerBölümü.astro`, `cepheDüzeni.ts` ve `[dil]/index.astro` içindeki `öneÇıkanRehber` ve `REHBER_PENCERESİ` kullanımları kalkar (S5'te rehber bir proje kaydı olunca bu madde de silinir)

`TemelDüzen`, `Gezinti` ve `AltBilgi`'nin rehber için kazandığı isteğe bağlı prop ve slot GERİ ALINMAZ — bunlar rehbere özgü değildir, düzenin "her sayfa bir ana site bölümüdür" varsayımını kaldırır (karar 20).

## Terminoloji — oyunun sözlüğü tek kaynaktır

Oyun rehberlerinde ekranda görünen **hiçbir terim uydurulmaz.** Oyunun resmî yerelleştirmesi elimizdedir; bir terimin Türkçesi yazılmadan önce oradan doğrulanır.

| Örnek yanlış kullanım         | Oyunun terimi                  |
| ----------------------------- | ------------------------------ |
| Yetenek (kabiliyet anlamında) | **Kabiliyet**                  |
| Featler                       | **Marifetler**                 |
| Beceri Yeterlilikleri         | **Yetenek Yeterlilikleri**     |
| Karanlıkta Görüş              | **Karagörü**                   |
| Koşullar                      | **Gereklilikler**              |
| Karakter Oluşturma            | **Karakter Yaratımı**          |
| Büyü Yuvaları                 | **Büyü Haneleri**              |
| Yıkım, Koruma, Büyüleme…      | **Oluşturma, Sakınma, Efsun…** |

Yeni bir metin türü eklendiğinde `terimDenetimi` kapsamını denetle. Kapsam dışındaki terimleri oyunun sözlüğünden doğrula.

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

Terim değiştiren her işten sonra bu denetimi çalıştır.

Ayrıntı: `Documentation/Decisions/ProjeKararları.md` karar 6, 36 ve 39.

## Lisans zorunluluğu

Oyun rehberi sayfaları fan içeriğidir ve üç katmanlı bir politikaya tabidir. Alt bilgide WotC/Larian bildirimi **zorunlu**; bağış, reklam veya Patreon bağlantısı **yasak**. bg3.wiki'den metin kopyalanmaz — bilgi doğrulanır, cümle bize aittir.

Ayrıntı: `Documentation/Decisions/LisansPolitikası.md`
