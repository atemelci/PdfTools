# PDF Tools

**EN** — A standalone, offline PDF toolkit for Windows. Merge, split, rotate, edit, extract, and convert PDFs. Just double-click one `.exe` — no install, no browser, no internet needed for the core tools.

**TR** — Bağımsız, çevrimdışı çalışan bir PDF aracı. PDF birleştir, böl, döndür, düzenle, metin çıkar ve dönüştür. Tek bir `.exe`'ye çift tıkla — kurulum yok, tarayıcı yok, çekirdek araçlar için internet gerekmez.

## Use in your browser — Linux, macOS & Windows (no install)

**EN** — Use the web version in any modern browser (Chrome, Firefox, Edge, Safari). Nothing to install:

**➡️ [Open PDF Tools in your browser](https://atemelci.github.io/PdfTools/)**

**EN** — The tools run entirely in your browser.

**TR** — Tüm araçlar tamamen varsayılan tarayıcınızda çalışır.
## Download for Windows

Download the ready-to-run Windows application:

[Download PDF Tools for Windows](https://github.com/atemelci/PdfTools/releases/latest/download/PDF-Tools.exe)

**EN** — Download the `.exe` file and double-click it. It is a single portable file — no installation, nothing to extract.

**TR** — `.exe` dosyasını indirin ve çift tıklayın. Tek, taşınabilir bir dosyadır — kurulum yok, çıkarma yok.

### Microsoft Defender SmartScreen Warning

**EN** — When you run the application for the first time, Microsoft Defender SmartScreen may display an **“Unrecognized app”** warning. This warning may appear because the application is not digitally signed.

To continue:

1. Click **More info**.
2. Click **Run anyway**.

**TR** — Uygulamayı ilk kez çalıştırdığınızda Microsoft Defender SmartScreen tarafından **“Tanınmayan uygulama”** uyarısı görüntülenebilir. Bu uyarı, uygulamanın dijital olarak imzalanmamış olmasından kaynaklanabilir.

Devam etmek için:

1. **Ek bilgi** seçeneğine tıklayın.
2. **Yine de çalıştır** seçeneğine tıklayın.

## Download for Linux

Two ways to run PDF Tools on Linux — pick whichever you prefer:

### Option 1 — AppImage (no install, one click)

[Download the AppImage](https://github.com/atemelci/PdfTools/releases/latest/download/PDF-Tools.AppImage)

**EN** — A single portable file, just like the Windows `.exe`. After downloading, make it executable and run it:

```bash
chmod +x PDF-Tools.AppImage
./PDF-Tools.AppImage
```

Or right-click the file → **Properties → Permissions → Allow executing**, then double-click it. If it doesn't start, install FUSE (`sudo apt install libfuse2`) or run it with `./PDF-Tools.AppImage --appimage-extract-and-run`.

**TR** — Windows'taki `.exe` gibi tek taşınabilir dosya. İndirdikten sonra çalıştırılabilir yapıp açın:

Ya da dosyaya sağ tıklayın → **Özellikler → İzinler → Çalıştırılmasına izin ver**, sonra çift tıklayın. Açılmazsa FUSE kurun (`sudo apt install libfuse2`) veya `./PDF-Tools.AppImage --appimage-extract-and-run` ile çalıştırın.

### Option 2 — .deb (install on Debian/Ubuntu)

[Download the .deb package](https://github.com/atemelci/PdfTools/releases/latest/download/PDF-Tools.deb)

```bash
sudo apt install ./PDF-Tools.deb
```

**EN** — Installs "PDF Tools" into your applications menu. Launch it like any other app.

**TR** — "PDF Tools"u uygulama menünüze kurar. Diğer uygulamalar gibi başlatabilirsiniz.

## Features

**Offline :** PDF Editor (with page rotation) · Merge · Split · Extract Text · Images ⇄ PDF

**Online :** AI Translate — Claude (API key), or Google: free, Cloud Basic (API key) or Cloud Advanced (Translation LLM; can translate a whole PDF and keep its layout — needs a Google Cloud project)

**Word ⇄ PDF :** uses the free [LibreOffice](https://www.libreoffice.org/download/) suite.
- **Windows / Linux app:** just install LibreOffice — the app converts directly, no other setup.
- **Browser version:** browsers can't run LibreOffice, so start the included server once: `node server/convert-server.js`, then keep its address (`http://localhost:3000`) in the tool.

**EN** — PDF Editor highlights: Acrobat-style comments, sticky notes (with images), symbols (α β → ✓ …) in notes and text, type a page number to jump to it, zoom with −/+ or Ctrl+wheel, rotate one page or all pages (Ctrl+Shift+Plus / Minus) — comments and edits turn with the page and the rotation is saved.

**TR** — PDF düzenleyici: Acrobat benzeri yorumlar, görsel eklenebilen yapışkan notlar, not ve metinlerde semboller (α β → ✓ …), sayfa numarası yazıp doğrudan gitme, −/+ veya Ctrl+tekerlek ile yakınlaştırma, tek sayfayı veya tüm sayfaları döndürme (Ctrl+Shift+Artı / Eksi) — yorumlar ve eklemeler sayfayla birlikte döner, döndürme PDF'e kaydedilir.

**Your work stays open / Çalışmanız açık kalır :** the PDF open in the editor stays open while you use other tools; switching away or closing it with unsaved edits asks whether to save first. **Save PDF** keeps the file's own name — in the Windows / Linux app the save dialog opens right at the original file. / Düzenleyicide açık PDF, başka araçlara geçince de açık kalır; kaydedilmemiş değişiklik varsa çıkmadan önce sorulur. **Save PDF** dosyanın kendi adını kullanır; masaüstü uygulamada kaydetme penceresi doğrudan orijinal dosyada açılır.

**Settings / Ayarlar :** English or Türkçe interface · Light, Dark or System theme · Crimson, Violet, Ocean or Teal colour · four text & icon sizes. The layout adapts to the window: full sidebar, icon rail, or a menu on small screens and phones. / Açık, Koyu veya Sistem teması · dört renk · dört yazı-simge boyutu; düzen pencere boyutuna göre uyarlanır.

## Build it with

**EN** — Requires [Node.js 18+](https://nodejs.org):

```bash
npm install

# Windows (build on Windows):
npm run dist:win       # -> release/PDF-Tools.exe

# Linux (build on Linux):
npm run dist:linux     # -> release/PDF-Tools.AppImage  +  PDF-Tools.deb
```

Each platform's package must be built on that platform. Built with React + Vite + Electron. Core PDF libraries (`pdf-lib`, `pdf.js`, `fontkit`) and the DejaVu Sans font (used for Turkish characters and symbols in saved text; see `public/vendor/fonts/LICENSE-DejaVu.txt`) are bundled locally under `public/vendor/`, so the app works fully offline.
