# NIHONGOGACOR Belajar — Full-Stack Source (Private)

Repository **private** berisi seluruh source code lengkap **NIHONGOGACOR Belajar** (Build 26.0 Clean 2D Cobalt × Bunpo × Duolingo × Atum).

## Struktur Folder (identik dengan folder `belajar/` di cPanel)
- `index.html`, `sw.js`, `manifest.webmanifest` — Frontend PWA utama
- `assets/` — Tema Clean 2D (`assets/clean26/`), Koro/Momo/Yuki 2D, Kana Engine, N5 Harukaze, SFX, audio & visual
- `data/` — Bank data kana & materi N5 publik
- `api/` — Backend PHP (`auth.php`, `progress.php`, `duel.php`, `leaderboard.php`, `mastery_v115.php`, `n5_v130.php`, `config.example.php`)
- `private/` — Resource privat ujian/N5 (`.htaccess` diproteksi)
- `migrations/` & `schema.sql` — Skema & migrasi database MySQL
- `admin.php` — Panel admin
- `redirect-from-hirakata.htaccess` — Redirect warisan

## Setup Koneksi Database di cPanel / Laptop
1. Salin `api/config.example.php` menjadi `api/config.php`.
2. Isi `DB_HOST`, `DB_NAME`, `DB_USER`, dan `DB_PASS` (file `api/config.php` sudah masuk `.gitignore` agar aman).
3. Import `schema.sql` (dan file di `migrations/` jika perlu) ke MySQL / phpMyAdmin.

> Live preview static (tanpa PHP/MySQL) tersedia di repo publik: `nihongogacor-preview`.
