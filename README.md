# KieeraFest — Event & Conference Management Platform

Platform manajemen event dan konferensi end-to-end berbasis **Next.js App Router**, **TypeScript (strict)**, **Tailwind CSS**, **Framer Motion**, dan **MySQL 8.4 + Prisma ORM**. Peserta dapat menjelajah event, mendaftar secara multi-langkah, memilih kursi interaktif dengan penguncian sementara, dan mendapatkan tiket QR digital. Panitia dapat mengelola event (draft/publish), memantau statistik kehadiran, mengekspor CSV peserta, dan memindai tiket QR langsung dari browser.

---

## Fitur Utama

### Peserta
- **Landing Page & Pencarian Cepat**: Hero beranimasi Framer Motion, event unggulan, dan filter kategori instan.
- **Katalog Event**: Filter berdasarkan kategori, lokasi/kota, harga (gratis/berbayar), rentang tanggal, pencarian teks, dan sorting (`Terdekat`, `Paling Populer`, `Harga Terendah/Tertinggi`).
- **Detail Event**: Deskripsi lengkap, daftar pembicara, tab jadwal sesi per hari, sisa kuota real-time, dan kategori tiket.
- **Pendaftaran Multi-Langkah & Denah Kursi Interaktif**:
  - 3 langkah tervalidasi Zod (Data Diri → Pilih Tiket, Sesi & Kursi → Konfirmasi).
  - Denah kursi per zona/baris dengan penguncian sementara selama 10 menit di level database (`SELECT ... FOR UPDATE`) agar tidak bentrok.
- **Tiket QR Digital & "Tiket Saya"**: Kode QR unik (`qrcode`), unduh PNG, cetak tiket (`window.print()`), serta pembatalan pendaftaran yang otomatis mengembalikan kuota & melepas kursi.

### Panitia / Organizer
- **Dashboard Analitik**: KPI pendaftar, tingkat kehadiran, okupansi kuota, pendapatan, serta grafik pendaftaran 10 hari terakhir.
- **CRUD Event**: Buat, edit, hapus, serta toggle cepat status `Draft` ↔ `Published` lengkap dengan tier tiket dinamis, jadwal sesi, dan pembuatan denah kursi otomatis.
- **Daftar Peserta & Ekspor CSV**: Pencarian, filter per event/status, dan unduh CSV ber-UTF-8 BOM.
- **Check-in QR Kamera**: Pemindai QR langsung di browser (`html5-qrcode`) + fallback input manual kode tiket, lengkap dengan deteksi tiket ganda, tiket dibatalkan, event lain, atau tidak valid beserta log audit.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (`strict`)
- **Styling & Animasi**: Tailwind CSS v4 + Framer Motion + Lucide Icons
- **Database & ORM**: MySQL 8.4 + Prisma ORM (`@prisma/adapter-mariadb`)
- **Auth & Keamanan**: `bcryptjs` + Signed JWT (`jose`) pada `HttpOnly` cookie + Middleware role-based access
- **Validasi & State**: Zod + React Hook Form + TanStack Query
- **QR Code**: `qrcode` (generator) + `html5-qrcode` (browser camera scanner)
- **Testing**: Vitest + Playwright

---

## Menjalankan di Lokal (Laragon / MySQL 8.4)

1. **Siapkan database kosong di MySQL (HeidiSQL / Laragon):**
   ```sql
   CREATE DATABASE IF NOT EXISTS kieerafest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Konfigurasi environment:**
   Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL` serta `JWT_SECRET`:
   ```env
   DATABASE_URL="mysql://root:@localhost:3306/kieerafest_db"
   JWT_SECRET="ganti-dengan-secret-minimal-32-karakter"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. **Instal dependensi, sinkronisasi skema, dan isi seed data:**
   ```powershell
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Jalankan server development:**
   ```powershell
   npm run dev
   ```
   Buka `http://localhost:3000`.

### Akun Demo (Password semua akun: `KieeraDemo123!`)
- **Panitia**: `organizer1@kieerafest.id` / `organizer2@kieerafest.id`
- **Peserta**: `peserta01@example.com` s.d. `peserta32@example.com`

---

## Pengujian

- **Unit Test (Vitest):**
  ```powershell
  npm test
  ```
- **E2E Smoke Test (Playwright)** *(jalankan saat server `npm run dev` atau `npm start` aktif)*:
  ```powershell
  npx playwright install chromium
  npm run test:e2e
  ```
- **Typecheck & Lint:**
  ```powershell
  npx tsc --noEmit
  npm run lint
  ```

---

## Deploy ke Vercel

1. Sediakan database MySQL cloud (seperti **TiDB Cloud Serverless**, **Aiven MySQL**, atau **Railway MySQL**) dan jalankan `npx prisma db push` serta `npm run db:seed` ke database tersebut.
2. Push repository ke GitHub (`main`), lalu import project di **Vercel**.
3. Tambahkan Environment Variables di Vercel Project Settings:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_APP_URL`
4. Klik **Deploy**. Build command default (`next build`) akan men-generate aplikasi secara otomatis (pastikan `prisma generate` dijalankan via `postinstall` atau build command `npx prisma generate && npm run build`).
