# Zaman Hırsızı — The Time Thief

Tek sayfalık, Türkçe/İngilizce, ücretsiz ve mobil uyumlu matematik bulmaca oyunu.

## Dosyalar
- `index.html` — sayfa iskeleti
- `style.css` — tasarım ve responsive düzen
- `game.js` — 100 bölüm, oyun mantığı, sayaç, puan, ipucu ve tarayıcıda rekor kaydı
- `favicon.svg` — site simgesi
- `vercel.json` — Vercel için temel yönlendirme ayarları

## Bilgisayarda deneme
`index.html` dosyasına çift tıklayarak tarayıcıda açabilirsin. İnternet bağlantısı olmadan da oyun çalışır; Google Fonts bağlantısı olmazsa sistem yazı tipleri kullanılır.

## GitHub'a yükleme
1. https://github.com adresinde giriş yap.
2. Sağ üstte **New repository** seç.
3. Repository name alanına `zaman-hirsizi` yaz.
4. Public seçili kalabilir ve **Create repository** düğmesine bas.
5. Bu ZIP dosyasını bilgisayarında aç.
6. Açtığın klasörün içindeki dosyaların tamamını (klasörün kendisini değil) GitHub deposuna sürükleyip bırak.
7. **Commit changes** ile kaydet.

## Vercel'de yayınlama
1. https://vercel.com adresine git.
2. **Continue with GitHub** ile giriş yap ve GitHub erişim iznini onayla.
3. **Add New → Project** seç.
4. `zaman-hirsizi` deposunun yanında **Import** düğmesine bas.
5. Framework Preset: **Other** seç (Vercel boş bırakırsa da sorun değil).
6. Build Command ve Output Directory alanlarını boş bırak. Bu proje statik HTML/CSS/JS'dir; derleme gerektirmez.
7. **Deploy** düğmesine bas.
8. Vercel sana `...vercel.app` ile biten canlı site adresini verecek.

## Güncelleme
Dosyalarda değişiklik yaptığında GitHub deposuna yeniden yükleyip commit et. Vercel, bağlı depodaki yeni commit'i otomatik yayınlar.

## Oyun notu
100 bölüm bu pakette kodla üretilir; her bölümün işlem sırası tanımlı ve çözümü garantilidir. Puan ve rekor aynı tarayıcıda `localStorage` ile saklanır. Çevrimiçi oyuncu hesabı veya ortak liderlik tablosu bu sürümde bulunmaz.
