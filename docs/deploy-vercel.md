# Panduan deploy PITM ke Vercel

Panduan ini memakai satu aplikasi Nuxt di Vercel dan PostgreSQL terkelola eksternal. Aplikasi mendukung login, pengajuan dan approval RAB, serta penerbitan PDF penawaran. Penerbitan PDF pada runtime Vercel perlu diverifikasi dengan database Preview sebelum digunakan untuk produksi.

> **Sebelum produksi:** pembatas percobaan login saat ini hanya tersimpan di memori satu proses. Pada Vercel yang menjalankan banyak instance, pembatas ini tidak dapat diandalkan. Pasang dan uji rate limiting di Vercel Firewall atau ingress tepercaya sebelum membuka aplikasi untuk pengguna sungguhan. Ketersediaan fitur dan biaya bergantung paket Vercel. Jangan menganggap `noindex` atau URL acak sebagai perlindungan akses.

## 1. Persiapan

1. Siapkan akun GitHub/GitLab/Bitbucket, akun Vercel, dan database PostgreSQL terkelola yang dapat diakses dari Vercel dan komputer administrasi. Periksa biaya, batas koneksi, region, TLS, dan fasilitas backup penyedia.
   Pilih **Singapura** untuk region database jika tersedia, agar dekat dengan pengguna Indonesia dan Vercel Function. Jika tidak tersedia, pilih region Asia terdekat dan periksa latensi serta persyaratan lokasi data.
2. Siapkan Node.js yang memenuhi `engines` di `package.json` dan npm. Periksa dengan `node -v` dan `npm -v`.
3. Push repository beserta `package-lock.json` dan seluruh `prisma/migrations/` ke Git. Jangan commit `.env`, password, atau connection string.
4. Buat database **khusus production** yang kosong. Gunakan database terpisah untuk Preview agar deployment percobaan tidak mengubah data production. Aktifkan TLS sesuai petunjuk penyedia, misalnya parameter SSL yang diberikan penyedia.
5. Simpan connection string dan kredensial database di password manager. Sediakan koneksi langsung/non-pooler untuk migrasi jika penyedia mensyaratkannya; untuk runtime gunakan URL pooled bila direkomendasikan penyedia untuk serverless.

## 2. Jalankan migrasi dan buat admin

Jalankan dari komputer tepercaya pada folder proyek dengan Node dan akses ke database production. Pastikan alamat database benar sebelum setiap perintah; migrasi mengubah skema database target. Jangan jalankan `prisma migrate dev` atau `prisma db push` terhadap production.

```sh
npm ci
read -rs 'DATABASE_URL?Tempel URL database langsung untuk migrasi: '; export DATABASE_URL; echo
npm run db:migrate
```

Contoh di atas untuk terminal macOS **zsh**; input disembunyikan. Jika URL disimpan sementara di `.env`, lindungi file dan jangan pernah commit. Untuk database yang sudah berisi data, lakukan backup dan tinjau setiap migrasi terlebih dahulu; jangan menganggap migrasi otomatis aman untuk data lama.

Buat admin awal pada database yang sama. Gunakan email asli dan password unik 4–128 karakter; password panjang lebih aman dan input password tidak akan tampil di layar.

```sh
read -rs 'PITM_USER_PASSWORD?Password admin: '; export PITM_USER_PASSWORD; echo
NODE_ENV=production npm run user:create -- admin@example.com 'Admin PITM' ADMIN
unset PITM_USER_PASSWORD DATABASE_URL
```

Ganti email dan nama dalam perintah. Script membuat akun baru, bukan mengubah akun yang sudah ada. Jangan aktifkan `PITM_DEMO_ACCOUNTS` di production: mode demo hanya untuk database lokal dan memakai password `1234`.

## 3. Buat proyek Vercel

1. Di Vercel pilih **Add New → Project**, hubungkan penyedia Git, lalu import repository PITM. Pilih direktori root repository sebagai **Root Directory**.
2. Pastikan framework terdeteksi sebagai **Nuxt**. Install command default menggunakan lockfile; build command `npm run build`. Nuxt/Nitro memilih preset Vercel saat build di Vercel. Jika deteksi gagal, periksa log dan set environment `NITRO_PRESET=vercel`.
3. Pilih Node.js yang kompatibel pada **Settings → Build and Deployment → Node.js Version**. Vercel juga memperhitungkan `engines.node` di `package.json`; periksa versi aktual di log build. Gunakan versi LTS yang tersedia dan memenuhi batas minimum proyek.
   Di **Settings → Functions → Function Regions**, pilih **Singapore (`sin1`)**, bukan default Washington, D.C. (`iad1`). Gunakan region yang sama atau sedekat mungkin dengan database. Simpan pengaturan, redeploy bila diperlukan, dan periksa region pada deployment summary. Ini mengatur lokasi eksekusi Function, bukan menjamin seluruh CDN, log, backup, atau penyedia lain menyimpan data di Singapura.
4. Sebelum deploy, tambahkan environment variable berikut pada **Environment Variables**:

| Nama | Nilai | Environment |
| --- | --- | --- |
| `DATABASE_URL` | URL PostgreSQL runtime dengan TLS; pooled jika sesuai penyedia | Production |
| `NUXT_APP_SECRET` | Secret unik minimal 32 karakter, hasil `openssl rand -base64 32` | Production |

Untuk Preview, gunakan database dan secret **berbeda**, lalu migrasikan database Preview dan buat akun uji secara terpisah. Jangan membagikan secret kepada aplikasi lain. Tidak perlu mengatur `PITM_USER_PASSWORD` di Vercel; variabel ini hanya untuk CLI pembuatan akun. Perubahan environment variable berlaku pada deployment baru, jadi redeploy setelah mengubahnya. Mengganti `NUXT_APP_SECRET` akan mengeluarkan sesi yang ada.

5. Klik **Deploy**, lalu periksa build log dan status deployment. Jika proyek langsung ter-deploy sebelum variabel selesai diisi, simpan variabel lalu redeploy.
6. Jika memakai domain sendiri, tambahkan lewat **Settings → Domains** dan ikuti instruksi DNS serta tunggu sertifikat HTTPS aktif. Gunakan HTTPS untuk login.

## 4. Verifikasi sebelum dipakai

- Pastikan proteksi rate limiting login di ingress aktif dan sudah diuji; jangan mengandalkan limit dalam proses aplikasi. Tetapkan threshold yang sesuai agar tidak mengunci pengguna sah.
- Buka URL HTTPS, login sebagai admin, lalu logout dan login kembali. Uji password salah dan batas percobaan tanpa memakai akun/data nyata.
- Buat draf RAB uji, simpan, edit, keluar lalu masuk lagi dan pastikan data tetap ada. Hapus data uji bila sudah selesai.
- Uji akses sesuai role dengan akun uji dan pastikan pengguna tanpa izin tidak bisa mengakses data/API yang seharusnya dibatasi.
- Uji penerbitan dan unduh ulang PDF di Preview untuk memastikan Chromium bawaan bisa dijalankan dan ukuran respons memenuhi batas Vercel. Sebelum menerbitkan surat resmi, konfirmasi nomor pertama dan formatnya dengan perusahaan.
- Periksa **Runtime Logs** di Vercel dan log database untuk error; jangan menaruh password atau connection string di log atau tangkapan layar.
- Konfigurasikan backup database otomatis, retensi, dan uji restore ke database terpisah. Periksa limit koneksi: setiap instance aplikasi dapat membuka hingga 5 koneksi pool, sehingga jumlah koneksi meningkat seiring instance. Gunakan pooling sesuai dukungan penyedia dan pantau pemakaiannya.

## 5. Deployment selanjutnya dan pemulihan

1. Uji perubahan serta migrasi pada database non-production; backup production dan pastikan backup dapat dipulihkan.
2. Tinjau kompatibilitas migrasi dengan deployment lama dan baru. Jalankan `npm run db:migrate` sekali secara terkontrol menggunakan URL database production yang benar **sebelum** aplikasi yang membutuhkan skema baru menerima traffic. Jangan masukkan migrasi ke build otomatis setiap Preview/deployment.
3. Merge ke branch production dan pantau build serta runtime log. Ulangi pemeriksaan login dan draf RAB.
4. Jika gagal, rollback deployment di Vercel bila kode lama masih kompatibel dengan skema saat ini. Rollback aplikasi **tidak** mengembalikan migrasi atau data database; bila skema/data bermasalah, ikuti rencana pemulihan database dan perhitungkan potensi kehilangan perubahan setelah backup.

## Kendala umum

- **Build gagal:** periksa versi Node, lockfile, install command, dan log `prisma generate`/Nuxt. Tes lokal dengan `npm ci`, `npm run typecheck`, dan `NITRO_PRESET=vercel npm run build`.
- **Login atau API gagal dengan error database:** cek `DATABASE_URL`, TLS, izin user database, allowlist jaringan, region, batas koneksi, dan migrasi. `localhost` pada Vercel bukan PostgreSQL di komputer Anda.
- **Sesi login gagal atau sering hilang:** pastikan `NUXT_APP_SECRET` ada pada environment yang benar, sama untuk seluruh instance deployment tersebut, dan akses memakai HTTPS. Redeploy setelah mengganti variabel.
- **Tabel belum ada:** periksa database target lalu jalankan `npm run db:migrate` dari lingkungan administrasi yang aman; jangan membuat ulang database production secara sembarangan.

Referensi: [Vercel: Function regions](https://vercel.com/docs/functions/configuring-functions/region) · [Vercel: Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Vercel: environment variables](https://vercel.com/docs/environment-variables) · [Nuxt deployment](https://nuxt.com/docs/4.x/getting-started/deployment).
