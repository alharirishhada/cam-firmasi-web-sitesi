# Vitrea Glass Works — Kurumsal Web Sitesi ve Yönetim Paneli

Mimari cam üreten **kurgusal** bir firma için geliştirilmiş, üç dilli (Türkçe, İngilizce, Arapça) kurumsal web sitesi ve yönetim paneli. Bitirme projesi olarak hazırlanmıştır.

Ziyaretçiler ürün ve aksesuar kataloğunu inceleyebilir, tamamlanmış projeleri görebilir, dosya ekleyerek **teklif talebi** gönderebilir ve iletişim formu ile mesaj bırakabilir. Yönetici, panel üzerinden tüm içeriği yönetir; gelen teklif ve mesajları takip eder.

> Firma adı, adres ve iletişim bilgileri örnek amaçlıdır. Proje şu an yalnızca yerel ortamda (localhost) çalışacak şekilde hazırlanmıştır.

---

## İçindekiler

1. [Özellikler](#özellikler)
2. [Kullanılan Teknolojiler](#kullanılan-teknolojiler)
3. [Gereksinimler](#gereksinimler)
4. [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
5. [Ortam Değişkenleri](#ortam-değişkenleri)
6. [Klasör Yapısı](#klasör-yapısı)
7. [Veritabanı](#veritabanı)
8. [API Uç Noktaları](#api-uç-noktaları)
9. [Güvenlik](#güvenlik)
10. [Test](#test)
11. [Sık Karşılaşılan Sorunlar](#sık-karşılaşılan-sorunlar)

---

## Özellikler

### Ziyaretçi tarafı
- **Üç dil:** Türkçe, İngilizce ve Arapça. Arapça seçildiğinde sayfa düzeni otomatik olarak sağdan sola (RTL) döner.
- **Ürün ve aksesuar kataloğu:** kategoriye, kalınlığa göre filtreleme ve arama. Filtreler adres çubuğunda tutulur, böylece filtrelenmiş sayfa paylaşılabilir.
- **Proje portföyü:** her proje için kapak görseli, galeri, kullanılan malzemeler ve ilgili ürünler.
- **Çok adımlı teklif formu:** cam tipi, ölçüler, montaj bilgisi, iletişim bilgileri ve dosya eki (PDF, DWG, DXF, JPG, PNG, WebP).
- **Teklif listesi:** katalogdaki ürünler listeye eklenip tek seferde teklif istenebilir.
- **İletişim formu**, sık sorulan sorular, hizmetler ve hakkımızda sayfaları.
- Mobil, tablet ve masaüstü uyumlu tasarım.

### Yönetim paneli (`/admin`)
- E-posta ve şifre ile güvenli giriş.
- Ürün, aksesuar, kategori, hizmet ve proje ekleme, düzenleme ve silme. Taslak (draft) olarak kaydedilen içerik ziyaretçilere gösterilmez.
- Görsel yükleme.
- Gelen teklif talepleri: durum takibi, iç not ve müşteri dosyalarını indirme.
- Gelen mesajlar: okundu ve arşiv durumu.
- Site metinleri ve firma bilgileri (adres, telefon, sosyal medya vb.) düzenleme.
- **E-posta bildirimi:** yeni teklif veya mesaj geldiğinde yöneticiye otomatik e-posta gönderilir.

---

## Kullanılan Teknolojiler

| Katman | Teknoloji |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Framer Motion |
| Backend | Node.js, Express 5 |
| Veritabanı | PostgreSQL |
| Kimlik doğrulama | JWT (httpOnly cookie içinde), bcryptjs |
| Dosya yükleme | multer |
| E-posta | nodemailer (geliştirme ortamında Ethereal test kutusu) |
| Görsel depolama | Yerel disk; isteğe bağlı Cloudinary desteği |

---

## Gereksinimler

- **Node.js** 20 veya üzeri (proje Node.js 24 ile test edilmiştir)
- **PostgreSQL** 14 veya üzeri (proje PostgreSQL 18 ile test edilmiştir)
- İnternet bağlantısı yalnızca `npm install` ve test e-postaları için gereklidir.

---

## Kurulum ve Çalıştırma

Proje iki bölümden oluşur ve **iki ayrı terminalde** çalıştırılır:

| Bölüm | Klasör | Adres |
| --- | --- | --- |
| API sunucusu (backend) | `backend/` | http://localhost:5000 |
| Web sitesi (frontend) | `frontend/` | http://localhost:5173 |

### 1. Paketleri yükleyin

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Veritabanını oluşturun

PostgreSQL'de boş bir veritabanı oluşturun, ardından tabloları kurun:

```bash
psql -U postgres -c "CREATE DATABASE cam_firmasi"
psql -U postgres -d cam_firmasi -f backend/db/schema.sql
```

> `psql` komutu bulunamazsa aynı işlem **pgAdmin 4** ile de yapılabilir: yeni bir veritabanı oluşturun, *Query Tool* içinde `backend/db/schema.sql` dosyasını açıp çalıştırın.

### 3. Backend ayarlarını yapın

`backend/.env.example` dosyasını kopyalayıp adını `backend/.env` yapın ve değerleri doldurun:

```env
DATABASE_URL=postgresql://postgres:VERITABANI_SIFRENIZ@localhost:5432/cam_firmasi
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=uzun-rastgele-bir-metin
```

`JWT_SECRET` için rastgele bir değer üretmek isterseniz:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Diğer değişkenler isteğe bağlıdır (bkz. [Ortam Değişkenleri](#ortam-değişkenleri)).

### 4. Örnek verileri yükleyin

`backend` klasöründe:

```bash
npm run seed
```

Bu komut ürünleri, aksesuarları, kategorileri, hizmetleri, projeleri, sık sorulan soruları ve site ayarlarını veritabanına yükler. Yönetici hesaplarına dokunmaz.

### 5. Yönetici hesabı oluşturun

```bash
npm run create-admin -- yonetici@ornek.com "en-az-10-karakterli-sifre"
```

Şifre en az 10 karakter olmalıdır. Aynı e-posta ile tekrar çalıştırılırsa şifre güncellenir.

### 6. Frontend ayarlarını yapın

`frontend/.env.example` dosyasını kopyalayıp adını `frontend/.env.local` yapın ve API adresini yazın:

```env
VITE_API_URL=http://localhost:5000/api
```

> `VITE_API_URL` boş bırakılırsa site backend olmadan, tarayıcı içindeki **demo verileriyle** çalışır. Bu mod yalnızca arayüzü hızlıca incelemek içindir.

### 7. Çalıştırın

Birinci terminal:

```bash
cd backend
npm run dev
```

İkinci terminal:

```bash
cd frontend
npm run dev
```

Ardından tarayıcıda açın:

- Web sitesi: **http://localhost:5173**
- Yönetim paneli: **http://localhost:5173/admin** (5. adımda oluşturulan hesapla giriş yapılır)

---

## Ortam Değişkenleri

### `backend/.env`

| Değişken | Zorunlu | Açıklama |
| --- | --- | --- |
| `DATABASE_URL` | Evet | PostgreSQL bağlantı adresi |
| `PORT` | Hayır | API portu (varsayılan `5000`) |
| `CLIENT_URL` | Evet | Web sitesinin adresi. Yalnızca bu adresten gelen isteklere izin verilir (CORS ve CSRF koruması) |
| `JWT_SECRET` | Evet | Giriş token'larını imzalamak için kullanılan gizli anahtar |
| `CLOUDINARY_URL` | Hayır | Doluysa görseller Cloudinary'ye, boşsa `backend/uploads/images` klasörüne kaydedilir |
| `SMTP_URL` | Hayır | Gerçek e-posta sunucusu. Boşsa **Ethereal** test kutusu kullanılır |
| `MAIL_FROM` | Hayır | Bildirim e-postalarının gönderen adı ve adresi |
| `MAIL_ENABLED` | Hayır | `false` yapılırsa e-posta gönderimi tamamen kapatılır |

**Test e-postaları hakkında:** `SMTP_URL` boş olduğunda e-postalar gerçek bir kişiye ulaşmaz. Her gönderimde backend terminaline aşağıdaki gibi bir bağlantı yazılır; bu bağlantı tarayıcıda açılarak e-posta görüntülenebilir:

```
Email preview (Ethereal): https://ethereal.email/message/...
```

E-postanın alıcısı, yönetim panelindeki **Ayarlar → teklif bildirim e-postası** alanıdır; bu alan boşsa firmanın genel e-posta adresi kullanılır.

### `frontend/.env.local`

| Değişken | Açıklama |
| --- | --- |
| `VITE_API_URL` | API adresi. Boşsa site demo verileriyle çalışır |
| `VITE_MOCK_LATENCY` | Yalnızca demo modunda yapay gecikme (ms) |

> `.env` ve `.env.local` dosyaları gizli bilgiler içerdiği için Git'e eklenmez.

---

## Klasör Yapısı

```
cam-firmasi-web-sitesi/
├── backend/
│   ├── server.js            # Express uygulaması: ayarlar, rotalar, hata yönetimi
│   ├── db.js                # PostgreSQL bağlantı havuzu (Pool)
│   ├── db/
│   │   ├── schema.sql       # Tablolar
│   │   ├── seed.js          # Örnek verileri yükler
│   │   ├── seed-data.json   # Örnek veriler (frontend verilerinden üretilir)
│   │   └── create-admin.js  # Yönetici hesabı oluşturur
│   ├── middleware/
│   │   └── auth.js          # JWT doğrulama, giriş kontrolü
│   ├── routes/              # API uç noktaları (her kaynak için bir dosya)
│   │   ├── crud.js          # Ortak CRUD rotası (listele, getir, ekle, güncelle, sil)
│   │   ├── singleton.js     # Tek satırlı tablolar için rota (site metinleri, ayarlar)
│   │   └── ...              # products, quotes, messages, auth, uploads ...
│   ├── utils/
│   │   ├── mapper.js        # Veritabanı <-> API alan dönüşümü ve izin verilen alanlar
│   │   ├── validate.js      # Sunucu tarafı doğrulama
│   │   ├── storage.js       # Görsel kaydetme (yerel disk / Cloudinary)
│   │   ├── mailer.js        # E-posta gönderimi
│   │   └── notify.js        # Teklif ve mesaj bildirim e-postaları
│   └── uploads/             # Yüklenen dosyalar (Git'e eklenmez)
│
└── frontend/
    ├── public/              # Statik dosyalar (proje fotoğrafları, aksesuar çizimleri)
    ├── scripts/
    │   └── export-seed.mjs  # Frontend verilerini backend/db/seed-data.json dosyasına aktarır
    └── src/
        ├── components/      # Ortak arayüz bileşenleri
        ├── data/            # Ürün, proje vb. başlangıç verileri
        ├── features/        # Özellik modülleri (katalog, teklif, yönetim paneli ...)
        ├── layouts/         # Sayfa iskeletleri (site, yönetim paneli)
        ├── locales/         # Dil dosyaları: tr.ts, en.ts, ar.ts
        ├── pages/           # Sayfalar
        ├── routes/          # Sayfa yönlendirmeleri
        ├── services/        # API istemcisi ve veri servisleri
        └── types/           # TypeScript tipleri
```

---

## Veritabanı

| Tablo | İçerik |
| --- | --- |
| `categories` | Ürün ve aksesuar kategorileri |
| `products` | Cam ürünleri |
| `accessories` | Cam aksesuarları (menteşe, kulp vb.) |
| `services` | Hizmetler |
| `projects` | Tamamlanmış projeler |
| `quotes` | Teklif talepleri |
| `messages` | İletişim formu mesajları |
| `faqs` | Sık sorulan sorular |
| `site_content` | Sitedeki metinler (tek satır) |
| `site_settings` | Firma bilgileri ve ayarlar (tek satır) |
| `admins` | Yönetici hesapları (şifreler bcrypt ile şifrelenmiş olarak) |

- Her tablonun **Primary Key**'i `UUID` tipindedir (`site_content` ve `site_settings` hariç; bunlar `id = 1` olan tek satırdır).
- Çok dilli alanlar (ad, açıklama vb.) `JSONB` tipinde `{"en": "...", "tr": "...", "ar": "..."}` biçiminde saklanır.
- Teklif numaraları (`VQ-2026-0001` gibi) bir PostgreSQL `SEQUENCE` ile üretilir; aynı anda gelen iki talep aynı numarayı alamaz.

---

## API Uç Noktaları

Tüm adresler `http://localhost:5000/api` ile başlar.
**Herkes:** giriş gerektirmez · **Yönetici:** giriş yapılmış olmalıdır (aksi halde `401`).

### Katalog ve içerik

| Kaynak | Herkes | Yönetici |
| --- | --- | --- |
| `/products` | `GET /`, `GET /:id veya slug` | `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/accessories` | `GET /`, `GET /:id veya slug` | `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/categories` | `GET /`, `GET /:id veya slug` | `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/services` | `GET /`, `GET /:id veya slug` | `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/projects` | `GET /`, `GET /:id veya slug` | `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/content` | `GET /` | `PUT /` |
| `/settings` | `GET /` | `PUT /` |
| `/faqs` | `GET /` | — |

Ziyaretçiler yalnızca yayınlanmış (`published`) ürün, aksesuar, hizmet ve projeleri ve görünür kategorileri görür; yönetici taslaklar dahil hepsini görür.

### Formlar ve gelen kutusu

| Uç nokta | Erişim | Açıklama |
| --- | --- | --- |
| `POST /quotes` | Herkes | Teklif talebi (`multipart/form-data`: `payload` JSON + en fazla 5 dosya, her biri en fazla 10 MB) |
| `GET /quotes`, `GET /quotes/:id` | Yönetici | Teklif talepleri |
| `PATCH /quotes/:id` | Yönetici | Durum ve iç not güncelleme |
| `DELETE /quotes/:id` | Yönetici | Talebi ve eklerini siler |
| `GET /quotes/:id/attachments/:file` | Yönetici | Müşteri dosyasını indirme |
| `POST /messages` | Herkes | İletişim formu |
| `GET /messages`, `PATCH /messages/:id`, `DELETE /messages/:id` | Yönetici | Mesajları görüntüleme, durum değiştirme, silme |

### Giriş ve dosya yükleme

| Uç nokta | Erişim | Açıklama |
| --- | --- | --- |
| `POST /auth/login` | Herkes | `{ email, password }` → giriş cookie'si |
| `POST /auth/logout` | Herkes | Çıkış |
| `GET /auth/me` | Yönetici | Giriş yapmış yönetici bilgisi |
| `POST /uploads` | Yönetici | Görsel yükleme (`images` alanı, en fazla 10 dosya) → `{ urls: [...] }` |
| `GET /health` | Herkes | Sunucu ve veritabanı durumu |

### Hata kodları

| Kod | Anlamı |
| --- | --- |
| `400` | Geçersiz veri (formda hangi alanların hatalı olduğu `errors` içinde döner) |
| `401` | Giriş gerekli |
| `403` | Başka bir web sitesinden gelen istek reddedildi |
| `404` | Kayıt bulunamadı |
| `409` | Aynı değer zaten var (ör. aynı slug) veya kayıt başka bir kayıt tarafından kullanılıyor |
| `413` | İstek çok büyük |
| `429` | Çok fazla istek, bir süre sonra tekrar deneyin |

---

## Güvenlik

| Önlem | Açıklama |
| --- | --- |
| Şifre saklama | Şifreler **bcrypt** (12 tur) ile hash'lenir; düz metin olarak saklanmaz |
| Oturum | **JWT**, JavaScript'in okuyamadığı **httpOnly** cookie içinde tutulur; 8 saat geçerlidir. Her istekte hesabın hâlâ var olduğu kontrol edilir |
| Giriş güvenliği | Yanlış e-posta ve yanlış şifre için aynı mesaj ve aynı yanıt süresi; böylece hangi e-postaların kayıtlı olduğu anlaşılamaz |
| Kaba kuvvet saldırısı | Giriş: 15 dakikada en fazla 10 deneme. Teklif ve mesaj formları: 10 dakikada en fazla 5 gönderim (**rate limiting**) |
| SQL Injection | Tüm sorgularda parametreli sorgular (`$1, $2 ...`) kullanılır |
| İzin verilen alanlar | API yalnızca tanımlı alanları kabul eder; `id`, teklif numarası, müşteri bilgileri gibi alanlar dışarıdan değiştirilemez |
| CORS ve CSRF | Yalnızca `CLIENT_URL` adresindeki site API'ye erişebilir; başka sitelerden gelen değişiklik istekleri `403` ile reddedilir |
| Dosya yükleme | Uzantı ve boyut sınırı; dosyalar rastgele (UUID) adlarla kaydedilir. Görsellerde dosyanın ilk byte'ları (magic bytes) kontrol edilir; SVG kabul edilmez |
| Müşteri dosyaları | Herkese açık klasörde değildir; yalnızca yönetici, ilgili teklifin dosyasını indirebilir |
| Sunucu tarafı doğrulama | Frontend'deki kurallar sunucuda tekrar kontrol edilir; metinler uzunluk sınırıyla kesilir |
| E-posta | Ziyaretçinin yazdığı metinler HTML e-postaya eklenmeden önce kaçış karakterlerine dönüştürülür (HTML escaping) |
| Hata mesajları | Veritabanı ayrıntıları kullanıcıya gösterilmez; yalnızca sunucu günlüğüne yazılır |

---

## Test

Proje geliştirme sürecinde şu kontrollerden geçirilmiştir:

- API testleri: kimlik doğrulama, yetki, doğrulama kuralları, dosya yükleme ve hata durumları.
- Güvenlik testleri: SQL injection, sahte ve süresi dolmuş token, yetkisiz erişim, zararlı dosya yükleme, dosya yolu saldırıları (path traversal), CSRF ve rate limiting.
- Tarayıcı testleri: tüm sayfalar üç dilde ve 320 px'den 1920 px'e kadar altı ekran genişliğinde; formlar ve yönetim paneli işlemleri gerçek arayüz üzerinden.
- Sıfırdan kurulum testi: boş bir veritabanında bu dosyadaki adımlar izlenerek.

Frontend kod kontrolü:

```bash
cd frontend
npm run lint     # kod standartları
npm run build    # TypeScript kontrolü + üretim derlemesi
```

---

## Sık Karşılaşılan Sorunlar

| Sorun | Çözüm |
| --- | --- |
| `JWT_SECRET is missing in .env` | `backend/.env` dosyasında `JWT_SECRET` değerini doldurun |
| `password authentication failed` | `DATABASE_URL` içindeki kullanıcı adı veya şifre yanlış |
| `database "cam_firmasi" does not exist` | Kurulumun 2. adımını yapın |
| `relation "products" does not exist` | `schema.sql` çalıştırılmamış (2. adım) |
| `Could not start server on port 5000` | Port başka bir programda açık; diğer backend terminalini kapatın veya `.env` içinde `PORT` değiştirin |
| Sitede veriler görünmüyor | Backend çalışıyor mu? `frontend/.env.local` içinde `VITE_API_URL` doğru mu? `.env.local` değiştirildiyse frontend'i yeniden başlatın |
| `http://localhost:5000` adresinde site açılmıyor | Bu adres yalnızca API'dir; web sitesi **http://localhost:5173** adresindedir |
| Yönetim paneline giriş yapılamıyor | 5. adımdaki `create-admin` komutuyla hesap oluşturun veya şifreyi yenileyin |
| Teklif bildirimi e-postası gelmiyor | Backend terminalindeki `Email preview` bağlantısını açın; e-postalar gerçek kutuya gitmez (Ethereal) |
