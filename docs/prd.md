# PRD — Aplikasi Pengelolaan Pekerjaan, MVP 1

**Status:** Draf untuk review · **Bahasa:** Indonesia

## Latar belakang dan tujuan

Aplikasi internal ini mendigitalisasi pembuatan Rencana Anggaran Biaya (RAB), persetujuan internal, dan pembuatan Surat Penawaran Harga. MVP 1 mendukung pengajuan ulang ketika RAB ditolak atau perlu berubah setelah negosiasi, serta menjaga penawaran lama tetap dapat diakses.

## Pengguna

| Pengguna | Tanggung jawab dalam MVP 1 |
| --- | --- |
| Admin | Membuat, menyimpan, merevisi, dan mengajukan RAB; membuat Surat Penawaran Harga. |
| Operasional | Dapat menyetujui RAB yang diajukan. |
| Direksi | Dapat menyetujui RAB yang diajukan. |

Operasional dan Direksi adalah dua role internal. Satu persetujuan dari salah satunya cukup. Pelanggan/Mitra berinteraksi di luar aplikasi.

## Scope MVP 1

| Area | Hasil yang dibutuhkan |
| --- | --- |
| RAB | Admin dapat menyimpan, membuka kembali, dan merevisi draf. Satu RAB dapat memuat beberapa jenis pekerjaan/layanan, masing-masing dengan satu blok Fixed Cost dan item yang ditambahkan sesuai kebutuhan. Satu bagian Variable Cost berlaku untuk seluruh RAB: NIDI punya rincian dinamis; baris lain tampil tetap dan opsional. Format report RAB masih terbuka. |
| Approval RAB | RAB yang diajukan dapat disetujui atau ditolak. Alasan penolakan opsional. RAB yang ditolak dapat direvisi dan diajukan ulang. |
| Penawaran | Admin membuat PDF Surat Penawaran Harga dari versi RAB yang disetujui dan melengkapi informasi penawaran. Bila negosiasi mengubah RAB, versi revisi harus disetujui sebelum penawaran baru dibuat. PDF yang telah terbit tetap bisa dilihat dan diunduh ulang. |
| Pilihan Job Order | Job Order tetap terlihat pada pilihan pembuatan dokumen. Form, pengajuan, dan mekanisme bypass Job Order ditunda karena alurnya belum disepakati. |
| Identitas pelaku | Catat pembuat RAB, pemberi persetujuan, dan pembuat penawaran. |

## Di luar scope dan roadmap

- **Di luar aplikasi:** Permintaan SLO dan interaksi dengan Pelanggan/Mitra, termasuk penerimaan, penolakan, dan negosiasi penawaran. Status respons pelanggan belum dicatat di MVP 1.
- **Kandidat berikutnya:** verifikasi kelengkapan persyaratan, invoice DP dan kwitansi, penjadwalan dan penugasan tenaga teknik, pengelolaan alat, Surat Tugas, RLB, monitoring laporan pekerjaan, invoice pelunasan dan kwitansi, approval pembayaran lunas, serta Summary Report Project.
- **Dashboard ditunda:** jumlah pekerjaan selesai dan dalam proses, piutang, pendapatan, biaya operasional, monitoring alat dan tenaga teknik, serta kalender. Definisi pekerjaan selesai, mekanisme keranjang PNBP, dan rumus metrik belum disepakati.
- **Riwayat penuh adalah kebutuhan jangka panjang:** kronologi lengkap revisi RAB, pengajuan, penolakan, persetujuan, dan respons pelanggan. Akses ke PDF penawaran terdahulu sudah masuk MVP 1.

## Kriteria keberhasilan

1. Admin dapat mengerjakan RAB lebih dari satu sesi tanpa mengirimkannya untuk persetujuan sebelum siap.
2. Operasional atau Direksi dapat membuka tahap penawaran dengan satu persetujuan; draf atau revisi yang belum disetujui tidak bisa menjadi sumber penawaran baru.
3. Penolakan internal, termasuk tanpa alasan, dapat ditindaklanjuti dengan revisi dan pengajuan ulang.
4. Setelah penawaran baru dibuat dari RAB hasil negosiasi, pengguna yang berwenang dapat membuka dan mengunduh PDF lama dan baru. Perubahan RAB tidak mengubah PDF yang sudah terbit.

Perkiraan awal sekitar **lima pengguna**. Data diperkirakan tumbuh selama bertahun-tahun. Volume data representatif dan target performa belum ditetapkan.

## Status implementasi saat ini

MVP 1 belum selesai. Yang sudah tersedia adalah login akun internal, Beranda dan navigasi, serta pembuatan, pengeditan, dan penghapusan **draf RAB**. Form mencakup Fixed Cost, Variable Cost, dan PPN persentase. Pengajuan RAB, persetujuan atau penolakan, revisi setelah keputusan, report RAB, dan PDF penawaran **belum tersedia**.

Untuk sementara, Admin hanya dapat melihat dan mengelola draf yang dibuatnya sendiri. Ini adalah pembatasan implementasi awal, bukan keputusan final hak akses (`Q-004`). Beranda saat ini hanya menampilkan draf terbaru dan alur; metrik dashboard roadmap tetap ditunda.

## Ringkasan keputusan

| ID | Keputusan |
| --- | --- |
| DEC-001–DEC-009 | Keputusan dasar dari brief: fokus pada MVP 1, SLO di luar aplikasi, alur dimulai dari RAB, dua pihak berwenang menyetujui dengan aturan OR, alat dan keuangan ditunda, definisi selesai masih terbuka, dan dokumentasi diperbarui seiring keputusan bisnis. MVP terdekat sekarang dibatasi pada form dan alur RAB. |
| DEC-010 | Job Order setara dengan RAB secara bisnis, tetapi memiliki form yang berbeda. Pilihannya tetap ditampilkan; implementasi ditunda. |
| DEC-011 | Simpan Draf dan Ajukan terpisah. RAB yang ditolak bisa direvisi dan diajukan ulang; alasan penolakan opsional. |
| DEC-012 | Jika negosiasi mengubah RAB, versi revisi harus disetujui ulang. PDF lama tetap dapat dilihat dan diunduh. Status respons pelanggan di luar MVP 1. |
| DEC-013 | Penawaran mengambil data dari RAB yang disetujui, dapat dilengkapi dengan data tambahan, dan dihasilkan sebagai PDF. Identitas pembuat RAB, pemberi persetujuan, dan pembuat penawaran dicatat. |
| DEC-014 | Pemilihan satu jenis pekerjaan/layanan membuat satu blok Fixed Cost. Semua jenis pekerjaan menggunakan katalog detail yang sama untuk MVP 1. Variable Cost muncul sekali, dengan rincian dinamis untuk NIDI dan baris tetap opsional untuk biaya lainnya. |
| DEC-015 | NIDI punya isian mandiri di Variable Cost. Isinya tidak diambil dari baris Fixed Cost yang sudah dimasukkan. |
| DEC-016 | Fixed Cost dan NIDI memakai 19 pilihan rincian instalasi dari contoh form RAB dan opsi Lainnya untuk uraian yang belum ada di katalog. |
| DEC-017 | Harga satuan NIDI diisi per baris rincian. |
| DEC-018 | Draf mendukung isian PPN opsional berupa persentase yang memengaruhi total. Setelah penyimpanan berhasil, Admin kembali ke Daftar RAB dan melihat pesan keberhasilan. |

## Keputusan terbuka

- **RAB:** daftar jenis pekerjaan final, field wajib saat pengajuan, tarif PPN otomatis dan pembulatan resmi, format report, dan penomoran jika diperlukan.
- **Penawaran:** contoh PDF resmi, daftar field tambahan dan sumbernya, format penomoran, serta kapan PDF dianggap terbit.
- **Hak akses:** siapa yang boleh menolak serta siapa yang dapat melihat setiap RAB dan melihat atau mengunduh penawaran.
- **Perilaku alur:** perubahan saat RAB menunggu keputusan, tindakan internal yang saling bertentangan, dan apakah satu versi RAB boleh dipakai untuk beberapa penawaran.

Contoh dokumen dibutuhkan untuk memfinalkan form dan keluaran. Alur yang sudah dikonfirmasi dapat direview lebih dulu.

**Dokumen terkait:** [Proses bisnis](business-process.md) · [Aturan bisnis](business-rules.md) · [Kebutuhan fitur](features.md)
