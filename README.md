# Fun Run Ramadhan 2027

Portal pendaftaran peserta dan dashboard check-in QR panitia untuk **Fun Run Ramadhan 2027** (*Berlari Menjemput Berkah, Melangkah Menuju Ramadhan*) dengan dua halaman terpisah dan koneksi langsung ke **Google Spreadsheet** via **Google Apps Script (`google-apps-script/Kode.gs`)**.

## Link Halaman Terpisah

- **Halaman Pendaftaran Peserta (Karyawan)**: `/` (`index.html`) — menggunakan verifikasi NIP Karyawan (maks. 2 peserta/NIP), tanpa tautan ke Dashboard Panitia.
- **Halaman Pendaftaran Peserta Umum (Non-Karyawan)**: `/umum.html` (atau `/?page=umum`) — pendaftaran peserta umum **tanpa perlu memasukkan NIP**.
- **Halaman Dashboard Panitia**: `/panitia.html` (atau `/?page=panitia`) — dilindungi PIN Panitia (default `1234`, dapat diubah lewat `PANITIA_PIN` di `Kode.gs` atau env `VITE_PANITIA_PIN`).

## Struktur Repositori

```text
├── google-apps-script/
│   └── Kode.gs              # Backend Google Apps Script (JSON + JSONP + POST API)
├── .github/workflows/
│   └── deploy.yml           # Auto-deploy ke GitHub Pages saat push ke branch main
├── index.html               # Entry point khusus Peserta Karyawan
├── umum.html                # Entry point khusus Peserta Umum (Tanpa NIP)
├── panitia.html             # Entry point khusus Panitia
├── src/
│   ├── PesertaApp.tsx       # Shell halaman Pendaftaran Peserta Karyawan
│   ├── UmumApp.tsx          # Shell halaman Pendaftaran Peserta Umum
│   ├── PanitiaApp.tsx       # Shell halaman Dashboard Panitia
│   ├── components/          # Komponen modular Peserta, Umum, Panitia, QR Scanner, E-Ticket
│   ├── services/gasApi.ts   # Klien langsung Google Apps Script (POST + JSONP + GAS Run)
│   ├── config.ts            # Konfigurasi event & URL Web App Google Apps Script
│   └── types.ts             # Definisi TypeScript
├── .env.example             # Template environment variable
└── README.md
```

## Deploy ke GitHub Pages (Langsung Terkoneksi Tanpa Atur Koneksi di UI)

1. Buka Google Spreadsheet Anda (`1TFSy5crjYzA2UXdSoB1U1lR-jSCDfPP1eCnJ8R2fBr8`) > **Ekstensi** > **Apps Script**.
2. Ganti isi `Code.gs` dengan `google-apps-script/Kode.gs`, lalu klik **Deploy** > **New deployment** > **Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
3. Salin Web App URL (`https://script.google.com/macros/s/.../exec`), lalu pilih salah satu:
   - Isi di **GitHub Settings > Secrets and variables > Actions** sebagai variable `VITE_GAS_WEBAPP_URL`, **atau**
   - Tempel langsung pada `GAS_WEBAPP_URL` di `src/config.ts`.
4. Di GitHub **Settings > Pages**, pilih **Source: GitHub Actions**. Push ke branch `main` akan mempublikasikan kedua halaman secara otomatis.

## Notifikasi WhatsApp Otomatis (QR Code + Nomor BIB)

Setelah `google-apps-script/Kode.gs` diperbarui dan di-deploy sebagai **New version**, atur **Script Properties** di editor Google Apps Script (**Project Settings > Script Properties**):

- `WA_TOKEN`: Token API gateway WhatsApp Anda (disimpan aman di sisi server, jangan ditaruh di repo GitHub).
- `WA_PROVIDER` *(opsional)*: `fonnte` (default), `wablas`, atau `meta`.
- `WA_DOMAIN` *(opsional)*: Domain server Wablas (mis. `https://solo.wablas.com`) atau Phone Number ID untuk Meta Cloud API.

Untuk uji coba langsung dari editor Apps Script, jalankan fungsi `testWhatsAppSetup('0812xxxx')`. Selama `WA_TOKEN` belum diisi, pendaftaran tetap berjalan normal dan peserta dapat menggunakan tombol **Kirim ke WhatsApp** atau **Unduh E-Ticket (PNG)** pada kartu E-Ticket.

