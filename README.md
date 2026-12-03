# PITM — Aplikasi Pengelolaan Pekerjaan

MVP 1 mencakup login akun internal, pengelolaan dan persetujuan RAB, serta penerbitan dan riwayat PDF penawaran. Report RAB terpisah belum tersedia. [PRD](docs/prd.md) · [Kebutuhan fitur](docs/features.md) · [Tech stack](docs/tech-stack.md)

## Jalankan lokal

Siapkan Node.js 22.22.3+ (seri 22), 24.15.0+ (seri 24) atau 26+, dan satu database PostgreSQL kosong. Salin `.env.example` ke `.env`, sesuaikan `DATABASE_URL`, lalu isi `NUXT_APP_SECRET` dengan nilai dari `openssl rand -base64 32`.

```sh
npm ci
npm run db:migrate
```

Buat akun Admin, Operasional, dan Direksi. Dengan `PITM_DEMO_ACCOUNTS=true` dari `.env.example` dan koneksi PostgreSQL ke `localhost` atau alamat loopback, akun demo baru memakai kata sandi `1234`:

```sh
npm run user:create -- admin@example.test 'Admin PITM'
npm run user:create -- operasional@example.test 'Operasional PITM' OPERASIONAL
npm run user:create -- direksi@example.test 'Direksi PITM' DIREKSI
```

Jalankan `npm run dev` dan buka [localhost:3000](http://localhost:3000). Setelah masuk, Admin bisa memilih **Buat Baru → RAB → Simpan Draf** dari Beranda atau **Daftar RAB** di sidebar. Draf tetap tersedia setelah keluar dan masuk kembali.

Form menyediakan Fixed Cost per layanan, Variable Cost, dan PPN persentase. Konfirmasi penyimpanan untuk kembali ke daftar. Jika refresh dengan perubahan yang belum disimpan, pilih tetap di halaman lalu simpan terlebih dahulu; melanjutkan refresh akan membuang perubahan tersebut.

Di **Daftar RAB**, Admin dapat memilih **Ajukan** untuk versi tersimpan. Masuk sebagai Operasional atau Direksi, buka **Persetujuan RAB → Tinjau**, lalu pilih **Tolak** atau **Setujui** di kanan bawah ringkasan biaya. Alasan penolakan opsional. RAB yang ditolak dapat diedit dan diajukan kembali oleh Admin.

Sebagai Admin, buka **Penawaran Harga → Buka penawaran → Buat Penawaran**. Pratinjau mengikuti isian, termasuk persentase DP dan pelunasan otomatis. Simpan draf sebelum memilih **Terbitkan PDF**. Setiap halaman PDF memuat kop, watermark PITM, dan footer kontak. Riwayat menyediakan PDF asli dan aksi **Koreksi**. Jika negosiasi mengubah rincian atau harga, gunakan **Revisi RAB**, ajukan ulang, dan tunggu persetujuan sebelum menerbitkan surat baru.

Penerbitan memakai Google Chrome lokal di macOS bila tersedia. Jika Chrome/Chromium diinstal di lokasi lain, sediakan `PITM_CHROME_EXECUTABLE` pada lingkungan proses server. Runtime Linux yang didukung dapat memakai Chromium bawaan.

## Verifikasi dan build

```sh
npm run typecheck
npm run build
```

Dengan server lokal berjalan, `npm test` memverifikasi login, izin, siklus draf, pengajuan ulang, dan keputusan bersamaan. Test membuat dan membersihkan akun/datanya sendiri; `DATABASE_URL` harus menunjuk ke database lokal yang sama dengan server. Atur `PITM_TEST_URL` bila portnya berbeda.

Untuk menguji penerbitan PDF dan urutan surat, jalankan server uji dengan database lokal terpisah bernama `pitm_test` atau `pitm_test_*` yang sudah dimigrasikan. Dengan `DATABASE_URL` dan `PITM_TEST_URL` yang sama, jalankan `PITM_TEST_OFFER=1 npm test`. Uji ini memakai nomor surat pada database uji.

Build produksi dijalankan dengan `node .output/server/index.mjs`; sediakan `DATABASE_URL` dan `NUXT_APP_SECRET` di environment runtime dan gunakan HTTPS. Saat membuat akun produksi, gunakan `NODE_ENV=production` dan pasok `PITM_USER_PASSWORD` (4–128 karakter) lewat environment yang aman. Password panjang dan unik tetap disarankan.
