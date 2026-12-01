# PITM — Aplikasi Pengelolaan Pekerjaan

Implementasi awal MVP 1 mencakup login akun internal serta pembuatan, pengeditan, dan penghapusan draf RAB. Pengajuan, approval, report RAB, dan PDF penawaran belum tersedia. [PRD](docs/prd.md) · [Kebutuhan fitur](docs/features.md) · [Tech stack](docs/tech-stack.md)

## Jalankan lokal

Siapkan Node.js 22.22.3+ (seri 22), 24.15.0+ (seri 24) atau 26+, dan satu database PostgreSQL kosong. Salin `.env.example` ke `.env`, sesuaikan `DATABASE_URL`, lalu isi `NUXT_APP_SECRET` dengan nilai dari `openssl rand -base64 32`.

```sh
npm ci
npm run db:migrate
```

Buat akun Admin. Dengan `PITM_DEMO_ACCOUNTS=true` dari `.env.example` dan koneksi PostgreSQL ke `localhost` atau alamat loopback, semua akun demo baru memakai kata sandi `1234`, termasuk role `ADMIN`, `OPERASIONAL`, dan `DIREKSI`:

```sh
npm run user:create -- admin@example.test 'Admin PITM'
```

Jalankan `npm run dev` dan buka [localhost:3000](http://localhost:3000). Setelah masuk, Admin bisa memilih **Buat Baru → RAB → Simpan Draf** dari Beranda atau **Daftar RAB** di sidebar. Draf tetap tersedia setelah keluar dan masuk kembali.

Form menyediakan Fixed Cost per layanan, Variable Cost, dan PPN persentase. Konfirmasi penyimpanan untuk kembali ke daftar. Jika refresh dengan perubahan yang belum disimpan, pilih tetap di halaman lalu simpan terlebih dahulu; melanjutkan refresh akan membuang perubahan tersebut.

## Verifikasi dan build

```sh
npm run typecheck
npm run build
```

Dengan server lokal berjalan, `npm test` memverifikasi login, izin, dan siklus draf. Test membuat dan membersihkan akun/datanya sendiri; `DATABASE_URL` harus menunjuk ke database lokal yang sama dengan server. Atur `PITM_TEST_URL` bila portnya berbeda.

Build produksi dijalankan dengan `node .output/server/index.mjs`; sediakan `DATABASE_URL` dan `NUXT_APP_SECRET` di environment runtime dan gunakan HTTPS. Saat membuat akun produksi, gunakan `NODE_ENV=production` dan pasok `PITM_USER_PASSWORD` (12–128 karakter) lewat environment yang aman.
