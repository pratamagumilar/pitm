# Tech Stack — MVP 1

Dokumen ini menjadi acuan pilihan teknis MVP 1. Scope, aturan bisnis, dan kriteria penerimaan tetap mengacu ke [PRD](prd.md), [aturan bisnis](business-rules.md), dan [kebutuhan fitur](features.md).

## Pilihan yang sudah ditetapkan

| Area | Pilihan |
| --- | --- |
| Aplikasi | **Nuxt full-stack.** UI Vue dan backend Nitro berada dalam satu proyek Nuxt. Endpoint dan logika yang hanya boleh berjalan di server ditempatkan di `server/`. |
| Data | **PostgreSQL + Prisma ORM.** Prisma mengelola skema, migrasi, dan akses dari sisi server. |
| Autentikasi | **`nuxt-auth-utils`** mengelola sesi di aplikasi Nuxt yang sama. Pengguna masuk dengan email dan kata sandi; akun internal dibuat lewat CLI. Server memeriksa role pengguna dari database saat mengakses API RAB. |
| Build dan deployment | **Satu build dan satu deployment aplikasi Nuxt/Nitro** untuk UI dan API. Tidak ada aplikasi backend terpisah seperti Express. Database terhubung ke aplikasi melalui konfigurasi runtime dan tidak menjadi bagian dari bundel. |

## Implementasi dan batas sementara

- `RabDraft` menyimpan data umum, persentase PPN, pembuat, dan versi untuk mendeteksi perubahan bersamaan. `RabWork` menyimpan blok layanan; `RabItem` menyimpan rincian Fixed Cost, NIDI, Variable Cost, dan rincian draf lama. Simpan perubahan rincian dalam transaksi.
- Katalog 19 jenis instalasi dan tiga pilihan layanan awal masih berada dalam kode (`shared/rab.ts`); pengelolaan katalog lewat aplikasi belum tersedia. Daftar RAB memakai pagination 10 baris dan urutan stabil.
- Migrasi `20261202000200_rab_ppn_percentage` mempertahankan nominal PPN lama di `legacyPpn` dan **tidak mengonversinya** menjadi persentase. Form menampilkan peringatan untuk nominal lama; nilai itu tidak dimasukkan ke total baru dan persentase perlu diisi ulang. Jangan menghapus nominal lama tanpa rencana migrasi yang disepakati.
- Akun demo berkata sandi `1234` hanya dibuat dengan mode demo dan koneksi PostgreSQL loopback; jangan gunakan akun demo untuk produksi. Petunjuk setup dan akun ada di [README](../README.md).

## Detail yang masih terbuka

- **Deployment:** Hosting dan konfigurasi produksi belum dipilih. Pembatas percobaan login saat ini berjalan pada satu proses Nitro; pindahkan ke ingress tepercaya sebelum menjalankan beberapa replika.
- **PDF penawaran:** Library pembuat PDF dan media penyimpanan belum dipilih. PDF lama harus tetap tersedia setelah aplikasi dibangun atau dideploy ulang.

## Skill teknis

Muat `prisma-database-setup` saat menyiapkan database dan `prisma-client-api` saat menulis query. Gunakan `prisma-postgres` bila memakai layanan Prisma Postgres. Pilih skill UI yang kompatibel dengan Nuxt/Vue.

Jika stack diganti, perbarui pilihan teknis dan daftar skill di sini. Ubah dokumen bisnis hanya jika keputusan bisnisnya ikut berubah.
