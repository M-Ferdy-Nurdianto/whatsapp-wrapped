# WhatsApp Wrapped

Aplikasi web *client-side* untuk merangkum riwayat export chat WhatsApp (`.txt` atau `.zip` beserta media) menjadi kilas balik bergaya story yang responsif di desktop maupun mobile.

## Fitur Utama

- **Privasi penuh**: Semua pemrosesan file, ekstraksi ZIP, dan perhitungan statistik berjalan lokal di browser menggunakan Web Worker. Tidak ada data chat yang dikirim ke server.
- **Dukungan Media ZIP**: Mengekstrak foto dan video dari file export WhatsApp (`.zip`) untuk ditampilkan di galeri kenangan beserta pratinjau layar penuh.
- **Kustomisasi Konten & Tema**: Pilih slide, filter tahun, dan ganti tema tampilan (`Tinta`, `Kertas`, `Signal`, `Senja`).
- **Ekspor Gambar**: Simpan ringkasan atau slide tertentu sebagai gambar PNG.
- **Responsif Mobile**: Mendukung navigasi sentuh (tap kiri/kanan) di layar ponsel serta pintasan keyboard di desktop.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build & Test

```bash
npm test
npm run build
```

## Hosting di GitHub Pages

Repository ini sudah dilengkapi workflow `.github/workflows/deploy.yml` dan `base: './'` di `vite.config.ts`.
Aktifkan **Settings > Pages > Source: GitHub Actions** pada repository GitHub Anda, lalu setiap push ke branch `main` akan otomatis di-deploy.
