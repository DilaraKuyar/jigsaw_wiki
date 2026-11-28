# Jigsaw Wiki

React ve Vite ile geliştirilmiş Saw film serisi wiki uygulaması.

## Kurulum ve çalıştırma

Windows ve macOS için Node.js 24 LTS önerilir. Node.js ile gelen npm yeterlidir. Terminalde proje klasörünü açın.

**Windows PowerShell**

```powershell
npm.cmd ci
npm.cmd run dev
```

**macOS Terminal**

```bash
npm ci
npm run dev
```

Terminalin gösterdiği adresi tarayıcıda açın. Varsayılan adres `http://localhost:5173/`. Sunucuyu durdurmak için `Ctrl+C` kullanın.

Projeyi diğer işletim sistemine taşırken `node_modules/` ve `dist/` klasörlerini kopyalamayın. Hedef sistemde `npm ci` çalıştırın. Tailwind, Rollup ve esbuild kendi platformlarına uygun bağımlılıkları bu adımda kurar. Windows'ta `npm.cmd`, PowerShell'in `npm.ps1` betiğine uyguladığı yürütme ilkesiyle karşılaşmadan npm'i çalıştırır.

## TMDB

Canlı film ve oyuncu verileri için proje kökündeki `.env.local` dosyasına TMDB **Read Access Token** değerini ekleyin.

```dotenv
TMDB_READ_TOKEN=your_tmdb_read_access_token
```

Dosya Git tarafından yok sayılır. Değeri değiştirdiğinizde Vite sunucusunu yeniden başlatın. Ana arayüz yerel içerikle açılır. TMDB verileri ve uzaktaki görseller için internet bağlantısı gerekir.

## Üretim derlemesi ve yayınlama

**Windows PowerShell**

```powershell
npm.cmd run build
npm.cmd run preview
```

**macOS Terminal**

```bash
npm run build
npm run preview
```

Çıktı `dist/` klasörüne yazılır. Yerel önizleme, geliştirme sunucusu gibi `.env.local` üzerinden TMDB proxy'sini çalıştırır. Önizlemenin varsayılan adresi `http://localhost:4173/`.

Vercel'de proje kökünü dağıtın ve ortam değişkenlerine `TMDB_READ_TOKEN` ekleyin. Böylece repodaki `api/` fonksiyonları da dağıtıma dahil olur. Yalnızca `dist/` klasörünü bir statik sunucuya yüklerseniz doğrudan film ve karakter bağlantıları için SPA yönlendirmesi, canlı TMDB verileri için de çalışan bir API proxy gerekir.
