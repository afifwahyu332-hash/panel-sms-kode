# Panel SMS Kode

Aplikasi web untuk membeli nomor virtual, menerima kode SMS, membuat data acak lokasi, menyimpan catatan, dan melihat riwayat pembelian nomor — semuanya dalam satu panel utama.

**Berjalan lokal, tanpa unduh data.** Semua file statis (HTML + CSS + JS dalam satu file `index.html`, tanpa library dari internet). Data — API key, catatan, riwayat — tersimpan di browser perangkatmu sendiri (localStorage).

## Fitur

| Panel | Isi |
|---|---|
| **Pengaturan API** | Pilih layanan SMS (SMSCode, SMS-Activate, 5sim), tempel API key, URL proxy Vercel (opsional), Google Maps API key (opsional) |
| **Beli Nomor** | Cek saldo, pilih layanan (WhatsApp, Telegram, Google, TikTok, dll) & negara, lihat harga, beli nomor |
| **Nomor Aktif** | Nomor yang dibeli + kode SMS yang masuk (dicek otomatis tiap 15 detik), tombol Salin Kode, Selesai, Batalkan |
| **Data Acak — Google Maps** | Tombol acak lokasi (Indonesia / dunia) → alamat asli + koordinat + tombol Salin & Buka di Google Maps |
| **Catatan** | Tambah catatan, tiap catatan ada tombol Salin |
| **Riwayat Pembelian** | Tabel otomatis setiap pembelian nomor: tanggal, layanan, nomor, status, tombol Salin |

## Menjalankan di perangkat lokal (macOS)

**Cara 1 — klik dua kali:** buka file `jalankan.command`. Aplikasi terbuka di `http://localhost:8080`.

**Cara 2 — terminal:**
```bash
cd sms-code-app
python3 -m http.server 8080
```
Lalu buka `http://localhost:8080` di browser.

**Cara 3 — buka langsung:** klik dua kali `index.html`. Aplikasi jalan, tapi service worker & install sebagai aplikasi tidak aktif lewat `file://`.

### Menjadikannya aplikasi native (PWA)

1. Jalankan lewat Cara 1 atau 2 (harus lewat `http://localhost`, bukan `file://`).
2. Di Chrome/Edge: menu ⋮ → **Install aplikasi** / **Save and share → Create shortcut** (centang "Open as window").
3. Di Android (Chrome): menu → **Tambahkan ke layar utama**.
4. Setelah ter-install, aplikasi terbuka seperti aplikasi biasa dan bisa dibuka offline (panggilan API tetap butuh internet).

## Publikasi ke GitHub + Vercel

### GitHub
```bash
cd sms-code-app
git init
git add .
git commit -m "Panel SMS Kode v1"
git branch -M main
git remote add origin https://github.com/USERNAME/panel-sms-kode.git
git push -u origin main
```

### Vercel (disarankan — supaya API SMS bisa dipakai dari browser)
1. Buka [vercel.com](https://vercel.com) → **Add New → Project** → **Import** repositori GitHub di atas.
2. Tidak perlu mengatur apa pun — Vercel mendeteksi situs statis + fungsi `api/sms.js` otomatis.
3. Setelah deploy, buka URL Vercel kamu, masuk ke **Pengaturan API** di aplikasi, isi kolom **URL Proxy** dengan:
   ```
   https://namadomainmu.vercel.app/api/sms
   ```
4. Simpan. Sekarang cek saldo, beli nomor, dan cek kode berjalan lewat proxy itu.

> **Kenapa perlu proxy?** Browser memblokir panggilan langsung dari halaman web ke API SMS (CORS). Proxy Vercel meneruskan panggilan itu dari sisi server, jadi browser tidak diblokir. Tanpa proxy, aplikasi tetap bisa dipakai untuk catatan, riwayat, dan data acak.

### GitHub Pages (alternatif, tanpa proxy)
Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` → Save. Aplikasi tampil di `https://USERNAME.github.io/panel-sms-kode/` — tapi panggilan API SMS langsung dari browser kemungkinan besar diblokir CORS, jadi tetap isi URL proxy Vercel di Pengaturan bila ingin fitur SMS jalan.

## Layanan SMS yang didukung

- **SMSCode (smscode.gg) — bawaan.** API di `https://api.smscode.gg/v1`, autentikasi `Authorization: Bearer <token>`, saldo dan harga dalam Rupiah (IDR). Token dibuat di dashboard SMSCode → **Pengaturan Akun**. Dokumentasi: https://smscode.gg/id/docs
- **SMS-Activate** (`api.sms-activate.ae`) dan **5sim** (`5sim.net`) — tetap didukung, pilih di Pengaturan API.

## API key yang dipakai

- **Layanan SMS (SMSCode):** buat token di dashboard SMSCode → Pengaturan Akun. Ada dua cara memakainya:
  1. **Simpan di Vercel (disarankan):** di dashboard Vercel → Project `panel-sms-kode` → **Settings → Environment Variables** → tambah `SMS_API_KEY` = token kamu, centang **Production**, Save, lalu **Redeploy**. Proxy menyuntikkan key itu otomatis ke tiap panggilan, jadi kolom API key di aplikasi boleh dikosongkan dan key tidak tersimpan di browser.
  2. **Isi di aplikasi:** tempel di **Pengaturan API**. API key hanya tersimpan di perangkatmu.
- **SMS-Activate / 5sim:** buka akun masing-masing (menu profil → API key), lalu pakai cara 1 atau 2 yang sama di atas.
- **Google Maps (opsional):** untuk data acak, tanpa key aplikasi memakai OpenStreetMap (gratis, tanpa key) sebagai sumber alamat. Kalau mau sumber Google Maps, buat key di Google Cloud Console → aktifkan **Geocoding API** → tempel di Pengaturan, dan isi URL proxy Vercel (panggilan Google juga butuh proxy dari browser).

## Catatan

- Endpoint mengikuti dokumentasi publik SMS-Activate (`api.sms-activate.ae/stubs/handler_api.php`) dan 5sim (`5sim.net/v1`). Kalau layananmu berbeda (misal SMSPool, smspva, dll), beri tahu — endpointnya bisa ditambahkan.
- Saldo SMS-Activate tampil dalam Rubel (₽), 5sim dalam Dollar ($), sesuai mata uang masing-masing layanan.
- Gunakan sesuai ketentuan layanan SMS yang kamu pakai.
