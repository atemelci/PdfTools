// UI language (English / Türkçe).
//
// The interface is written in English. When Turkish is selected, every
// visible UI text and tooltip / placeholder / aria-label that has an entry
// below is shown in Turkish — live, including text that appears later
// (menus, dialogs, results). User content (PDF pages, notes, file names) is
// never touched: only exact UI strings are translated, and SVG, text boxes
// and anything marked data-i18n-skip are left alone.

const TR = {
  // ── App shell / settings ──
  "Document Studio": "Belge Stüdyosu",
  "PDF Toolkit": "PDF Araç Takımı",
  "Ready": "Hazır",
  "PDF engine ready": "PDF motoru hazır",
  "Loading engine": "Motor yükleniyor",
  "Loading PDF engine": "PDF motoru yükleniyor",
  "Loading PDF engine…": "PDF motoru yükleniyor…",
  "PDF engine loading…": "PDF motoru yükleniyor…",
  "Settings": "Ayarlar",
  "Settings — language, theme, colour, text size": "Ayarlar — dil, tema, renk, yazı boyutu",
  "Language": "Dil",
  "Theme": "Tema",
  "Light": "Açık",
  "Dark": "Koyu",
  "System": "Sistem",
  "Colour": "Renk",
  "Crimson": "Kırmızı",
  "Violet": "Mor",
  "Ocean": "Okyanus",
  "Teal": "Turkuaz",
  "Crimson colour": "Kırmızı renk",
  "Violet colour": "Mor renk",
  "Ocean colour": "Okyanus rengi",
  "Teal colour": "Turkuaz renk",
  "Text & icon size": "Yazı ve simge boyutu",
  "Small": "Küçük",
  "Default": "Varsayılan",
  "Large": "Büyük",
  "Extra large": "Çok büyük",
  "Small text": "Küçük yazı",
  "Default text": "Varsayılan yazı",
  "Large text": "Büyük yazı",
  "Extra large text": "Çok büyük yazı",
  "· adapts to your screen size automatically.": "· ekran boyutunuza göre otomatik uyarlanır.",
  "Menu": "Menü",
  "Open menu": "Menüyü aç",
  "Close menu": "Menüyü kapat",
  "Tools": "Araçlar",
  "Images": "Görseller",
  "Documents": "Belgeler",

  // ── Tool names / descriptions ──
  "PDF Editor": "PDF Düzenleyici",
  "Editor": "Düzenleyici",
  "Merge PDFs": "PDF Birleştir",
  "Merge": "Birleştir",
  "Split PDF": "PDF Böl",
  "Split": "Böl",
  "Translate PDF": "PDF Çevir",
  "Translate": "Çevir",
  "Extract Text": "Metin Çıkar",
  "Extract": "Çıkar",
  "Images → PDF": "Görseller → PDF",
  "Img → PDF": "Görsel → PDF",
  "PDF → Images": "PDF → Görseller",
  "PDF → Img": "PDF → Görsel",
  "Word → PDF": "Word → PDF",
  "PDF → Word": "PDF → Word",
  "Add text, shapes & redact visually": "Metin, şekil ekleyin ve görsel olarak karartın",
  "Add text, shapes, images & redactions visually": "Metin, şekil, görsel ekleyin ve karartma yapın",
  "Combine multiple PDFs into one": "Birden çok PDF'i tek dosyada birleştirin",
  "Extract pages or split into parts": "Sayfaları ayırın veya parçalara bölün",
  "Translate PDF text between languages": "PDF metnini diller arasında çevirin",
  "Pull text content from PDF": "PDF'teki metni çıkarın",
  "Convert/merge JPG, PNG, JPEG into one PDF": "JPG, PNG, JPEG görsellerini tek PDF'e dönüştürün",
  "Export PDF pages as JPG or PNG images": "PDF sayfalarını JPG veya PNG olarak dışa aktarın",
  "Convert DOCX/DOC/ODT to PDF (LibreOffice)": "DOCX/DOC/ODT dosyalarını PDF'e dönüştürün (LibreOffice)",
  "Convert PDF to editable DOCX (LibreOffice)": "PDF'i düzenlenebilir DOCX'e dönüştürün (LibreOffice)",

  // ── Editor toolbar & modes ──
  "Editing tools": "Düzenleme araçları",
  "Add Text": "Metin Ekle",
  "Add Image": "Görsel Ekle",
  "Wipe (Out)": "Kapat (Sil)",
  "Wipe out": "Kapat",
  "Highlight": "Vurgula",
  "Comment": "Yorum",
  "Markers": "İşaretler",
  "Signature": "İmza",
  "Select/Move": "Seç/Taşı",
  "Undo": "Geri al",
  "Redo": "Yinele",
  "Undo (Ctrl+Z)": "Geri al (Ctrl+Z)",
  "Redo (Ctrl+Y)": "Yinele (Ctrl+Y)",
  "Delete": "Sil",
  "Delete selected": "Seçileni sil",
  "Delete selected (Del)": "Seçileni sil (Del)",
  "Text": "Metin",
  "Shape": "Şekil",
  "Drop a PDF here, or": "Bir PDF'i buraya bırakın veya",
  "browse files": "dosyalara göz atın",
  "Loading PDF": "PDF yükleniyor",
  "Click anywhere on the page to open the text editor": "Metin eklemek için sayfada herhangi bir yere tıklayın",
  "Click anywhere on the page to open the signature drawing pad": "İmza çizim alanını açmak için sayfada bir yere tıklayın",
  "Click an annotation to select it, drag to move, use Delete button to remove": "Seçmek için bir öğeye tıklayın, taşımak için sürükleyin, kaldırmak için Sil'i kullanın",
  "Click on the page to add a comment (sticky note). Drag a note to move it; hover to read it; add an image inside the note.": "Yorum (yapışkan not) eklemek için sayfaya tıklayın. Taşımak için notu sürükleyin; okumak için üzerine gelin; notun içine görsel ekleyebilirsiniz.",
  "Drag to highlight — then click the red note button on it (or double-click) to add a comment. Notes appear in the panel on the right.": "Vurgulamak için sürükleyin — sonra yorum eklemek için üzerindeki kırmızı not düğmesine tıklayın (veya çift tıklayın). Notlar sağdaki panelde görünür.",
  "Drag to draw a black redaction box (hides content permanently)": "Siyah bir karartma kutusu çizmek için sürükleyin (içeriği kalıcı olarak gizler)",
  "Drag to draw a Rectangle": "Dikdörtgen çizmek için sürükleyin",
  "Step 1 — click on the page to mark where you want the image": "Adım 1 — görselin konulacağı yeri sayfada işaretleyin",
  "Click on the PDF page to set position": "Konumu belirlemek için PDF sayfasına tıklayın",
  "Click here to set image position": "Görsel konumunu belirlemek için buraya tıklayın",
  "Annotations on page": "Sayfadaki öğeler",

  // Text options
  "Bold": "Kalın",
  "Italic": "İtalik",
  "Underline": "Altı çizili",
  "Color": "Renk",
  "Aa Preview": "Aa Önizleme",
  "Preview…": "Önizleme…",
  "ADD TEXT": "METİN EKLE",
  "Add Text ↵": "Metni Ekle ↵",
  "Type your text here… (Enter to confirm, Shift+Enter for new line)": "Metninizi buraya yazın… (onay için Enter, yeni satır için Shift+Enter)",
  "Cancel": "İptal",
  "Insert": "Ekle",
  "Insert symbol": "Sembol ekle",
  "Insert a Greek / science symbol": "Yunan harfi / bilim sembolü ekle",
  "Greek letters": "Yunan harfleri",
  "Math": "Matematik",
  "Arrows": "Oklar",
  "Marker symbols": "İşaret sembolleri",
  "Super/subscript": "Üst/alt simge",
  "Symbols": "Semboller",

  // Wipe / highlight / shapes
  "Cover color:": "Örtü rengi:",
  "Black": "Siyah",
  "White": "Beyaz",
  "Standard redaction": "Standart karartma",
  "Invisible cover": "Görünmez örtü",
  "Custom:": "Özel:",
  "Yellow": "Sarı",
  "Green": "Yeşil",
  "Blue": "Mavi",
  "Red": "Kırmızı",
  "Orange": "Turuncu",
  "Purple": "Mor",
  "Yellow highlight": "Sarı vurgu",
  "Green highlight": "Yeşil vurgu",
  "Blue highlight": "Mavi vurgu",
  "Red highlight": "Kırmızı vurgu",
  "Orange highlight": "Turuncu vurgu",
  "Purple highlight": "Mor vurgu",
  "White highlight": "Beyaz vurgu",
  "Rectangle": "Dikdörtgen",
  "Circle": "Daire",
  "Triangle": "Üçgen",
  "Arrow →": "Ok →",
  "Arrow ↑": "Ok ↑",
  "Star": "Yıldız",
  "Diamond": "Baklava",
  "Line": "Çizgi",
  "Double Arrow": "Çift ok",
  "Callout": "Konuşma balonu",
  "Checkmark": "Onay işareti",
  "Cross": "Çarpı",
  "Width": "Kalınlık",
  "Outline only": "Yalnız çerçeve",
  "Filled": "Dolgulu",

  // Image tool
  "Lock ratio": "Oranı kilitle",
  "Remove image": "Görseli kaldır",
  "Replace…": "Değiştir…",
  "When you place your image, you can still change its dimensions or location however you want — select it, then drag the red corner handles to resize or drag the image itself to move it.": "Görseli yerleştirdikten sonra da boyutunu ve yerini değiştirebilirsiniz — seçin, boyutlandırmak için kırmızı köşe tutamaçlarını, taşımak için görselin kendisini sürükleyin.",
  "Placed on the page in the current color — drag to position, corner-handles to resize.": "Sayfaya geçerli renkte yerleştirilir — konumlandırmak için sürükleyin, köşe tutamaçlarıyla boyutlandırın.",
  "JPG · PNG · GIF · WEBP": "JPG · PNG · GIF · WEBP",

  // Signature
  "SIGNATURE": "İMZA",
  "Draw": "Çiz",
  "Type name": "Ad yaz",
  "Draw your signature here": "İmzanızı buraya çizin",
  "Your signature": "İmzanız",
  "Name": "Ad",
  "Surname": "Soyad",
  "Signature style": "İmza stili",
  "Ink": "Mürekkep",
  "Clear": "Temizle",
  "Place signature": "İmzayı yerleştir",
  "Formal": "Resmi",
  "Elegant": "Zarif",
  "Casual": "Gündelik",
  "Flowing": "Akıcı",
  "Brush": "Fırça",
  "Round": "Yuvarlak",
  "Relaxed": "Rahat",

  // Navigation / zoom / rotate / document
  "Pages": "Sayfalar",
  "Page": "Sayfa",
  "Page number": "Sayfa numarası",
  "Previous page": "Önceki sayfa",
  "Next page": "Sonraki sayfa",
  "Previous page (PgUp at the top)": "Önceki sayfa (en üstteyken PgUp)",
  "Next page (PgDn at the bottom)": "Sonraki sayfa (en alttayken PgDn)",
  "Go to page — type a number and press Enter": "Sayfaya git — numara yazıp Enter'a basın",
  "Zoom": "Yakınlaştırma",
  "Zoom in (Ctrl +)": "Yakınlaştır (Ctrl +)",
  "Zoom out (Ctrl −)": "Uzaklaştır (Ctrl −)",
  "Zoom presets": "Yakınlaştırma seçenekleri",
  "Zoom level — type a value and press Enter": "Yakınlaştırma — değer yazıp Enter'a basın",
  "Fit width": "Genişliğe sığdır",
  "Fit page": "Sayfaya sığdır",
  "Rotate pages": "Sayfaları döndür",
  "Rotate options": "Döndürme seçenekleri",
  "Rotate pages — more options": "Sayfaları döndür — diğer seçenekler",
  "Rotate page left": "Sayfayı sola döndür",
  "Rotate page right": "Sayfayı sağa döndür",
  "Rotate this page left (Ctrl+Shift+−)": "Bu sayfayı sola döndür (Ctrl+Shift+−)",
  "Rotate this page right (Ctrl+Shift++)": "Bu sayfayı sağa döndür (Ctrl+Shift++)",
  "This page": "Bu sayfa",
  "Rotate left 90°": "Sola 90° döndür",
  "Rotate right 90°": "Sağa 90° döndür",
  "Rotate 180°": "180° döndür",
  "Reset this page": "Bu sayfayı sıfırla",
  "Rotate all left 90°": "Tümünü sola 90° döndür",
  "Rotate all right 90°": "Tümünü sağa 90° döndür",
  "Reset all pages": "Tüm sayfaları sıfırla",
  "Rotation is saved into the PDF; comments and edits turn with the page.": "Döndürme PDF'e kaydedilir; yorumlar ve eklemeler sayfayla birlikte döner.",
  "Document": "Belge",
  "Open": "Aç",
  "Close": "Kapat",
  "Open another PDF": "Başka bir PDF aç",
  "Close PDF": "PDF'i kapat",
  "Close this PDF": "Bu PDF'i kapat",
  "File name": "Dosya adı",
  "filename": "dosya adı",
  "Save PDF": "PDF'i Kaydet",
  "Save the edited PDF": "Düzenlenen PDF'i kaydet (aynı adla)",
  "Saving": "Kaydediliyor",
  "Download": "İndir",
  "PDF ready": "PDF hazır",
  "Saved to": "Kaydedildi:",

  // Unsaved-changes dialogs
  "Save changes to this PDF?": "Bu PDF'teki değişiklikler kaydedilsin mi?",
  "Save your PDF edits first?": "Önce PDF düzenlemelerinizi kaydetmek ister misiniz?",
  "Don't save": "Kaydetme",
  "Continue without saving": "Kaydetmeden devam et",
  "Save PDF & continue": "Kaydet ve devam et",

  // Comments panel / notes
  "Comments": "Yorumlar",
  "Show comments": "Yorumları göster",
  "Show comments panel": "Yorum panelini göster",
  "Hide panel": "Paneli gizle",
  "Search comments…": "Yorumlarda ara…",
  "Sticky note": "Yapışkan not",
  "Sticky note · image": "Yapışkan not · görsel",
  "Image": "Görsel",
  "Symbol": "Sembol",
  "Text box": "Metin kutusu",
  "Strikethrough": "Üstü çizili",
  "Squiggly": "Dalgalı çizgi",
  "Oval": "Oval",
  "Drawing": "Çizim",
  "Polygon": "Çokgen",
  "Polyline": "Çoklu çizgi",
  "Stamp": "Damga",
  "Attachment": "Ek",
  "Insert text": "Metin ekleme",
  "Note": "Not",
  "Write a note…": "Bir not yazın…",
  "Empty note — click to write": "Boş not — yazmak için tıklayın",
  "(empty note)": "(boş not)",
  "(empty)": "(boş)",
  "Done": "Tamam",
  "Delete comment": "Yorumu sil",
  "Delete this comment": "Bu yorumu sil",
  "Reply": "Yanıtla",
  "Write a reply…": "Bir yanıt yazın…",
  "Add image": "Görsel ekle",
  "— or paste / drop one": "— veya yapıştırın / bırakın",
  "Show on page": "Sayfada göster",
  "Click to enlarge": "Büyütmek için tıklayın",
  "Close (Esc)": "Kapat (Esc)",
  "Text box — its text is part of the page and can't be edited here.": "Metin kutusu — metni sayfanın parçasıdır, burada düzenlenemez.",

  // Tool pages (common)
  "Options": "Seçenekler",
  "No additional options needed.": "Ek seçenek gerekmiyor.",
  "Output filename": "Çıktı dosya adı",
  "Output filename prefix": "Çıktı dosya adı öneki",
  "Drop PDF here, or": "PDF'i buraya bırakın veya",
  "Drop PDFs here, or": "PDF'leri buraya bırakın veya",
  "Drop images (JPG, PNG, JPEG), or": "Görselleri (JPG, PNG, JPEG) bırakın veya",
  "Drop a Word file (DOCX, DOC, ODT), or": "Bir Word dosyası (DOCX, DOC, ODT) bırakın veya",
  "— drag to reorder": "— sıralamak için sürükleyin",
  "Run": "Çalıştır:",
  "Processing": "İşleniyor",
  "✓ DONE": "✓ TAMAMLANDI",
  "Click to save your file": "Dosyanızı kaydetmek için tıklayın",
  "Click to save the image": "Görseli kaydetmek için tıklayın",
  "Click to save translated PDF": "Çevrilmiş PDF'i kaydetmek için tıklayın",
  "Preview translated text…": "Çevrilmiş metni önizle…",
  "Download all (.zip)": "Tümünü indir (.zip)",
  "Preparing…": "Hazırlanıyor…",
  "Remove": "Kaldır",
  "Reset": "Sıfırla",
  "✕ Reset": "✕ Sıfırla",

  // Split
  "Every page → separate file": "Her sayfa → ayrı dosya",
  "Custom ranges": "Özel aralıklar",
  "Split in half": "İkiye böl",
  "Each comma-separated range becomes its own PDF file.": "Virgülle ayrılan her aralık ayrı bir PDF olur.",
  "Each page will be saved as a separate PDF file.": "Her sayfa ayrı bir PDF dosyası olarak kaydedilir.",
  "Splits the PDF into two equal halves.": "PDF'i iki eşit parçaya böler.",
  "e.g. 1-3, 4-6, 7 — each group → separate file": "örn. 1-3, 4-6, 7 — her grup → ayrı dosya",
  "Enter page ranges, e.g. 1-3, 4-6": "Sayfa aralıklarını girin, örn. 1-3, 4-6",

  // Images
  "Page sizing": "Sayfa boyutu",
  "Page matches image": "Sayfa görsele uyar",
  "Fit onto A4 page": "A4 sayfaya sığdır",
  "Orientation": "Yönlendirme",
  "Auto (match image)": "Otomatik (görsele göre)",
  "Portrait": "Dikey",
  "Landscape": "Yatay",
  "Each image becomes one page, in the order shown above. Drag the chips to reorder.": "Her görsel, yukarıdaki sırayla bir sayfa olur. Sıralamak için kartları sürükleyin.",
  "Image format": "Görsel biçimi",
  "PNG (lossless)": "PNG (kayıpsız)",
  "JPG (smaller)": "JPG (daha küçük)",
  "Resolution": "Çözünürlük",
  "1× (screen)": "1× (ekran)",
  "2× (sharp)": "2× (keskin)",
  "3× (print)": "3× (baskı)",
  "Pages e.g. 1-3, 5 (blank = all)": "Sayfalar örn. 1-3, 5 (boş = tümü)",
  "Each selected page is exported as its own image file.": "Seçilen her sayfa ayrı bir görsel dosyası olarak dışa aktarılır.",

  // Word ⇄ PDF
  "LibreOffice conversion server": "LibreOffice dönüştürme sunucusu",
  "Test connection": "Bağlantıyı sına",
  "Check again": "Tekrar kontrol et",
  "Can't reach the conversion server at this address.": "Bu adresteki dönüştürme sunucusuna ulaşılamıyor.",
  "Converts DOCX/DOC/ODT/RTF to PDF with full layout fidelity.": "DOCX/DOC/ODT/RTF dosyalarını düzeni koruyarak PDF'e dönüştürür.",
  "Converts a PDF into an editable Word document (best for text-based PDFs; scanned pages stay images).": "PDF'i düzenlenebilir bir Word belgesine dönüştürür (metin tabanlı PDF'lerde en iyisi; taranmış sayfalar görsel kalır).",
  "It uses the free": "Ücretsiz",
  "installed on this computer — no other setup needed. Not installed? Get it from": "kullanır; bu bilgisayarda kuruluysa başka ayar gerekmez. Kurulu değil mi? Şuradan indirin:",
  ", then press “Check again”.": ", sonra “Tekrar kontrol et”e basın.",
  ", which can't run inside a browser: install LibreOffice, then start the included": "kullanır; bu bir tarayıcıda çalışamaz: LibreOffice'i kurun, ardından birlikte gelen",
  "and keep the address above. Easier: the Windows / Linux app converts directly, without a server.": "sunucusunu başlatın ve yukarıdaki adresi koruyun. Daha kolayı: Windows / Linux uygulaması sunucu olmadan doğrudan dönüştürür.",

  // Translate
  "Translation Direction": "Çeviri yönü",
  "From": "Kaynak",
  "To": "Hedef",
  "Swap languages": "Dilleri değiştir",
  "Translation Engine": "Çeviri motoru",
  "Claude AI": "Claude AI",
  "Best quality · needs API key": "En iyi kalite · API anahtarı gerekir",
  "Google Translate": "Google Çeviri",
  "Free, or Google Cloud Basic / Advanced": "Ücretsiz veya Google Cloud Basic / Advanced",
  "Google mode": "Google modu",
  "Free": "Ücretsiz",
  "Cloud Basic": "Cloud Basic",
  "Cloud Advanced": "Cloud Advanced",
  "No key · may be rate-limited": "Anahtarsız · hız sınırına takılabilir",
  "API key · official, reliable": "API anahtarı · resmi, güvenilir",
  "Translation LLM · keeps PDF layout": "Çeviri LLM'i · PDF düzenini korur",
  "Google Cloud API key": "Google Cloud API anahtarı",
  "(Cloud Translation API enabled)": "(Cloud Translation API etkin)",
  "Service-account key (.json) — role “Cloud Translation API User”": "Servis hesabı anahtarı (.json) — rol: “Cloud Translation API User”",
  "Choose key file…": "Anahtar dosyası seç…",
  "Replace key…": "Anahtarı değiştir…",
  "or paste an access token below": "veya aşağıya bir erişim belirteci yapıştırın",
  "Access token": "Erişim belirteci",
  "(gcloud auth print-access-token · valid ~1 hour)": "(gcloud auth print-access-token · ~1 saat geçerli)",
  "Project ID": "Proje kimliği",
  "Location": "Konum",
  "Output": "Çıktı",
  "Translated PDF": "Çevrilmiş PDF",
  "Translated text": "Çevrilmiş metin",
  "Same layout, images & fonts · ≤ 20 MB": "Aynı düzen, görseller ve yazı tipleri · ≤ 20 MB",
  "Readable HTML page, any length": "Okunabilir HTML sayfası, her uzunlukta",
  "Model": "Model",
  "Translation LLM (best quality)": "Çeviri LLM'i (en iyi kalite)",
  "NMT (standard, faster)": "NMT (standart, daha hızlı)",
  "Remember on this computer": "Bu bilgisayarda hatırla",
  "Google Cloud setup guide ↗": "Google Cloud kurulum rehberi ↗",
  "Google Cloud bills your project for Cloud Translation (text per character, documents per page). Keys stay on this computer and are only sent to Google.": "Google Cloud, Cloud Translation için projenizi ücretlendirir (metin karakter başına, belgeler sayfa başına). Anahtarlar bu bilgisayarda kalır ve yalnızca Google'a gönderilir.",
  "Anthropic API Key": "Anthropic API anahtarı",
  "sk-ant-… (leave blank if not required)": "sk-ant-… (gerekmiyorsa boş bırakın)",
  "No key needed here. Paste your key only when running this file elsewhere.": "Burada anahtar gerekmez. Anahtarınızı yalnızca bu dosyayı başka yerde çalıştırırken yapıştırın.",
  "Show": "Göster",
  "Hide": "Gizle",
  "Show key": "Anahtarı göster",
  "Clear key": "Anahtarı temizle",
  "Use this key": "Bu anahtarı kullan",
  "Remove saved key": "Kayıtlı anahtarı kaldır",
  "Name (e.g. Work)": "Ad (örn. İş)",
  "Save": "Kaydet",
  "Clear all": "Tümünü temizle",
  "Reset translate tool": "Çeviri aracını sıfırla",
  "Long documents are split into chunks and translated sequentially.": "Uzun belgeler parçalara bölünür ve sırayla çevrilir.",
  "Works best with text-based PDFs. Scanned (image-only) PDFs cannot be translated.": "En iyi metin tabanlı PDF'lerde çalışır. Taranmış (yalnızca görsel) PDF'ler çevrilemez.",
  "Translation is streaming live below": "Çeviri aşağıda canlı olarak akıyor",
  "Google is translating the document…": "Google belgeyi çeviriyor…",
  "Cancel translation": "Çeviriyi iptal et",
  "English": "İngilizce",
  "Turkish": "Türkçe",
  "German": "Almanca",
  "French": "Fransızca",
  "Spanish": "İspanyolca",
  "Italian": "İtalyanca",
  "Portuguese": "Portekizce",
  "Russian": "Rusça",
  "Arabic": "Arapça",
  "Chinese": "Çince",
  "Japanese": "Japonca",
  "Korean": "Korece",
  "Dutch": "Felemenkçe",
  "Polish": "Lehçe",
  "Greek": "Yunanca",

  // Messages
  "Need at least 2 PDFs to merge.": "Birleştirmek için en az 2 PDF gerekir.",
  "Please upload at least one PDF file.": "Lütfen en az bir PDF dosyası yükleyin.",
  "Please upload at least one image.": "Lütfen en az bir görsel yükleyin.",
  "Please upload a Word document (DOCX, DOC, ODT or RTF).": "Lütfen bir Word belgesi yükleyin (DOCX, DOC, ODT veya RTF).",
  "No valid pages found in the ranges entered.": "Girilen aralıklarda geçerli sayfa bulunamadı.",
  "No text found — PDF may be image-based.": "Metin bulunamadı — PDF görsel tabanlı olabilir.",
  "No text found in this PDF. It may be a scanned image-only PDF which cannot be translated.": "Bu PDF'te metin bulunamadı. Çevrilemeyen, taranmış (yalnızca görsel) bir PDF olabilir.",
  "Translation returned empty result. Please try again.": "Çeviri boş sonuç döndürdü. Lütfen tekrar deneyin.",
  "That file is not a JSON key.": "Bu dosya bir JSON anahtarı değil.",
  "Could not read that image.": "Bu görsel okunamadı.",
};

// Strings with a changing part: [regex on the whole (trimmed) text, Turkish replacement]
const TR_PATTERNS = [
  [/^Replies \((\d+)\)$/, "Yanıtlar ($1)"],
  [/^Replies \($/, "Yanıtlar ("],
  [/^All (\d+) pages$/, "Tüm $1 sayfa"],
  [/^(\d+) (images|files) ready to download$/, (m, n, k) => `${n} ${k === "images" ? "görsel" : "dosya"} indirmeye hazır`],
  [/^Translating (.+) → (.+)…$/, "Çevriliyor: $1 → $2…"],
  [/^Save error: (.*)$/s, "Kaydetme hatası: $1"],
  [/^Could not load PDF: (.*)$/s, "PDF yüklenemedi: $1"],
  [/^Could not read PDF: (.*)$/s, "PDF okunamadı: $1"],
  [/^Error: (.*)$/s, "Hata: $1"],
  [/^Translation error: (.*)$/s, "Çeviri hatası: $1"],
  [/^Translation failed: (.*)$/s, "Çeviri başarısız: $1"],
  [/^Google Translate error: (.*)$/s, "Google Çeviri hatası: $1"],
  [/^Google Cloud error: (.*)$/s, "Google Cloud hatası: $1"],
  [/^Extract error: (.*)$/s, "Çıkarma hatası: $1"],
  [/^Could not create the ZIP: (.*)$/s, "ZIP oluşturulamadı: $1"],
  [/^Undo \(Ctrl\+Z\) — (\d+) steps?$/, "Geri al (Ctrl+Z) — $1 adım"],
  [/^(\S+) colour$/, null],
  [/^Drag to draw an? (.+)$/, (m, s) => `${TR[s] || s} çizmek için sürükleyin`],
  [/^LibreOffice ready · (.*)$/, "LibreOffice hazır · $1"],
  [/^Connected · (.*)$/, "Bağlandı · $1"],
  [/^Sticky note · Page (\d+)$/, "Yapışkan not · Sayfa $1"],
  [/^Page (\d+)$/, "Sayfa $1"],
  [/^You have edits, comments or notes that are not saved yet\. If you (close it|open another PDF) without saving, they will be lost\.$/,
    (m, v) => `Henüz kaydedilmemiş düzenlemeleriniz, yorumlarınız veya notlarınız var. Kaydetmeden ${v === "close it" ? "kapatırsanız" : "başka bir PDF açarsanız"} bunlar kaybolur.`],
  [/^You have unsaved changes in the PDF Editor\. The PDF stays open there either way — come back any time — but you can save a copy now before opening$/,
    "PDF Düzenleyici'de kaydedilmemiş değişiklikleriniz var. PDF her durumda orada açık kalır — istediğiniz zaman dönebilirsiniz — ama şimdi bir kopyasını kaydedebilirsiniz. Açılacak araç:"],
];

function translateText(text) {
  const core = text.trim();
  if (!core) return null;
  if (Object.prototype.hasOwnProperty.call(TR, core)) return text.replace(core, TR[core]);
  for (const [re, rep] of TR_PATTERNS) {
    if (!rep) continue;
    if (re.test(core)) return text.replace(core, core.replace(re, rep));
  }
  return null;
}

const ATTRS = ["title", "placeholder", "aria-label"];
let lang = "en";
let observer = null;
const textOrig = new WeakMap();   // text node → { en, tr }
const attrOrig = new WeakMap();   // element → { attr: { en, tr } }

const skip = (el) => !el || !!el.closest("svg, pre, textarea, script, style, [data-i18n-skip], [contenteditable='true']");

function doText(n) {
  const el = n.parentElement;
  if (skip(el)) return;
  const v = n.nodeValue;
  const rec = textOrig.get(n);
  if (lang === "en") { if (rec && v === rec.tr) n.nodeValue = rec.en; return; }
  if (rec && v === rec.tr) return;            // already ours
  const tr = translateText(v);
  if (tr == null || tr === v) { textOrig.delete(n); return; }
  textOrig.set(n, { en: v, tr });
  n.nodeValue = tr;
}
function doAttrs(el) {
  if (el.closest && el.closest("svg")) return;
  let recs = attrOrig.get(el);
  for (const a of ATTRS) {
    if (!el.hasAttribute || !el.hasAttribute(a)) continue;
    const v = el.getAttribute(a);
    const rec = recs && recs[a];
    if (lang === "en") { if (rec && v === rec.tr) el.setAttribute(a, rec.en); continue; }
    if (rec && v === rec.tr) continue;
    const tr = translateText(v);
    if (tr == null || tr === v) continue;
    if (!recs) { recs = {}; attrOrig.set(el, recs); }
    recs[a] = { en: v, tr };
    el.setAttribute(a, tr);
  }
}
function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  if (root.tagName === "svg" || root.tagName === "SCRIPT" || root.tagName === "STYLE") return;
  doAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n.nodeType === 1 && (n.tagName === "svg" || n.tagName === "SCRIPT" || n.tagName === "STYLE") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (w.nextNode()) { const n = w.currentNode; if (n.nodeType === 3) doText(n); else doAttrs(n); }
}

export function setUiLanguage(next) {
  lang = next === "tr" ? "tr" : "en";
  document.documentElement.lang = lang;
  walk(document.body);
  if (lang === "tr" && !observer) {
    observer = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  } else if (lang === "en" && observer) {
    observer.disconnect();
    observer = null;
  }
}

export function detectLanguage() {
  try { return /^tr\b/i.test(navigator.language || "") ? "tr" : "en"; } catch (_) { return "en"; }
}
