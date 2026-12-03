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
- Migrasi `20261203000000_rab_transport_details` mengizinkan beberapa `RabItem` berjenis `TRANSPORT` per RAB dan menambah `remark` opsional. Baris transportasi lama tetap dapat dibaca; snapshot pengajuan dan PDF terbit tidak ditulis ulang.
- Katalog 19 jenis instalasi dan tiga pilihan layanan awal masih berada dalam kode (`shared/rab.ts`); pengelolaan katalog lewat aplikasi belum tersedia. Daftar RAB memakai pagination 10 baris dan urutan stabil.
- `RabSubmission` terhubung ke RAB dan reviewer, dengan kunci `(draftId, version)`. Setiap pengajuan menyimpan salinan isi RAB yang tidak berubah saat draf diedit. Keputusan dan status RAB diperbarui dalam satu transaksi; operasi mensyaratkan versi dan status yang cocok agar keputusan bersamaan tidak saling menimpa.
- `Offer` merujuk ke `RabSubmission` yang disetujui. Koreksi merujuk ke surat sebelumnya tanpa mengubahnya. Pratinjau dan PDF memakai template HTML server yang sama; Chromium merender tanpa JavaScript atau jaringan. PDF terbit disimpan sebagai `BYTEA` di PostgreSQL, maksimal 4 MB per file. Daftar tidak mengambil isi PDF.
- Pratinjau memuat HTML sekali saat form dibuka, lalu memperbarui teks surat di browser setelah jeda sekitar 400 ms tanpa memuat ulang iframe atau menyimpan draf. Saat mencetak PDF, Chromium memakai margin khusus untuk kop dan footer, serta lapisan watermark di belakang isi pada setiap halaman. Bagian **Catatan** dimulai di halaman baru melalui aturan cetak.
- Isi draf penawaran menyimpan persentase DP; pelunasan dihitung dari sisa persentasenya. Draf yang dibuat sebelum ada isian DP memakai nilai awal 50%. Perubahan template tidak mengubah PDF yang sudah terbit.
- Penerbitan mengunci versi RAB dan menaikkan `OfferSequence` dalam transaksi yang menyimpan nomor dan PDF. Jika render gagal, transaksi dibatalkan. Penerbitan memakai ulang hasil yang sudah tersimpan bila permintaan yang sama diulang. Pindahkan file ke object storage bila penyimpanan database menjadi kendala.
- Migrasi `20261202000200_rab_ppn_percentage` mempertahankan nominal PPN lama di `legacyPpn` dan **tidak mengonversinya** menjadi persentase. Form menampilkan peringatan untuk nominal lama; nilai itu tidak dimasukkan ke total baru dan persentase perlu diisi ulang. Jangan menghapus nominal lama tanpa rencana migrasi yang disepakati.
- Akun demo berkata sandi `1234` hanya dibuat dengan mode demo dan koneksi PostgreSQL loopback; jangan gunakan akun demo untuk produksi. Petunjuk setup dan akun ada di [README](../README.md).

## Detail yang masih terbuka

- **Deployment:** Hosting dan konfigurasi produksi belum dipilih. Pembatas percobaan login saat ini berjalan pada satu proses Nitro; pindahkan ke ingress tepercaya sebelum menjalankan beberapa replika.
- **Penomoran produksi:** nomor urut dimulai dari 1 pada database baru. Sebelum penggunaan resmi, cocokkan nomor awal dan format dengan pencatatan surat perusahaan.

## Skill teknis

Muat `prisma-database-setup` saat menyiapkan database dan `prisma-client-api` saat menulis query. Gunakan `prisma-postgres` bila memakai layanan Prisma Postgres. Pilih skill UI yang kompatibel dengan Nuxt/Vue.

Jika stack diganti, perbarui pilihan teknis dan daftar skill di sini. Ubah dokumen bisnis hanya jika keputusan bisnisnya ikut berubah.
