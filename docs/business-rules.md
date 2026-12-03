# Aturan Bisnis — MVP 1

**Status:** Draf untuk review. Bagian **Dikonfirmasi** merangkum keputusan bisnis yang sudah disepakati.

## Dikonfirmasi

| ID | Aturan |
| --- | --- |
| BR-001 | Permintaan SLO berada di luar aplikasi. |
| BR-002 | Alur yang dapat dijalankan dalam aplikasi dimulai dari pembuatan RAB. |
| BR-003 | Admin membuat RAB. |
| BR-004 | RAB harus disetujui sebelum digunakan untuk membuat penawaran baru. |
| BR-005 | Operasional berwenang menyetujui RAB yang diajukan. |
| BR-006 | Direksi berwenang menyetujui RAB yang diajukan. |
| BR-007 | Persetujuan dari salah satu pihak yang berwenang cukup untuk melanjutkan ke penawaran. |
| BR-008 | Persetujuan dari kedua pihak tidak diwajibkan. |
| BR-009 | Admin membuat penawaran dari versi RAB yang disetujui. |
| BR-010 | Simpan Draf dan Ajukan adalah tindakan terpisah. Admin dapat melanjutkan draf yang tersimpan; draf belum masuk tahap persetujuan. |
| BR-011 | RAB yang ditolak dapat diedit dan diajukan kembali oleh Admin melalui form RAB yang sama. Alasan penolakan opsional. |
| BR-012 | Persetujuan melekat pada versi yang disetujui. Admin dapat membuka revisi pada RAB yang disetujui, misalnya karena negosiasi. Versi revisi harus diajukan dan disetujui kembali sebelum dipakai menerbitkan penawaran baru. |
| BR-013 | Data inti penawaran berasal dari versi RAB yang disetujui. Admin melengkapi data penawaran tambahan, misalnya lokasi dan pemilik. Surat Penawaran Harga dihasilkan sebagai PDF. |
| BR-014 | PDF penawaran yang sudah terbit tetap dapat dilihat dan diunduh ulang. PDF tetap utuh dan terhubung ke versi RAB yang digunakan untuk membuatnya meskipun ada revisi dan penawaran baru. |
| BR-015 | Sistem mencatat identitas pembuat RAB, pemberi persetujuan, dan pembuat penawaran. |
| BR-016 | Job Order tetap terlihat sebagai pilihan pembuatan dokumen. Form dan alur Job Order belum tersedia pada MVP 1. |
| BR-017 | Pelanggan/Mitra tidak menggunakan aplikasi pada MVP 1. Aplikasi tidak perlu menyimpan status respons pelanggan atas penawaran. |
| BR-018 | Satu RAB dapat memuat lebih dari satu pekerjaan/layanan. Setiap pekerjaan yang ditambahkan memiliki tepat satu blok Fixed Cost; Admin menambahkan sendiri baris rincian yang dibutuhkan. Semua jenis pekerjaan memakai katalog rincian Fixed Cost yang sama untuk MVP 1. |
| BR-019 | Variable Cost berlaku sekali untuk seluruh RAB. Rincian NIDI dan Transportasi dan Akomodasi dapat ditambahkan sesuai kebutuhan. Baris tetap IUPTLS dan Suket ESDM < 500 kW opsional diisi. Total Transportasi dan Akomodasi masuk ke poin 4 dan dihitung sekali dalam subtotal dan dasar PPN. Operasional dan Direksi dapat membaca rinciannya saat meninjau pengajuan; Penawaran hanya menampilkan total dalam satu baris dengan satuan `Ls` dan volume `1` untuk RAB dengan rincian. |
| BR-020 | Rincian NIDI adalah isian mandiri di Variable Cost. Admin dapat menambahkan dan mengisinya tanpa membuat atau memilih baris Fixed Cost terlebih dahulu. Perubahan pada Fixed Cost tidak mengubah rincian NIDI. |
| BR-021 | Fixed Cost dan NIDI memakai katalog rincian yang sama, yaitu 19 jenis instalasi dari contoh form RAB, ditambah opsi **Lainnya**. Saat memilih Lainnya, Admin mengisi uraian sendiri dan mendapat isian rincian yang sama seperti untuk item katalog. Uraian tersebut berlaku untuk baris itu saja. |
| BR-022 | Harga satuan NIDI dicatat pada setiap baris rincian, termasuk baris Lainnya. Tidak ada isian satu harga untuk seluruh NIDI. |
| BR-023 | Draf RAB dapat memuat persentase PPN opsional. Nilai PPN dihitung dari subtotal × persentase PPN, lalu ditambahkan ke subtotal untuk menghasilkan Jumlah Total. Tarif otomatis dan pembulatan resmi belum ditetapkan. |
| BR-024 | Setelah diajukan, RAB menampilkan status **On Review** dan tidak dapat diedit, dihapus, atau ditarik selama menunggu keputusan. |
| BR-025 | Operasional dan Direksi melihat antrean pengajuan yang sama. Draf yang belum diajukan tidak masuk antrean. |
| BR-026 | Seluruh isian form RAB tetap opsional untuk pengajuan tahap ini. Isian yang diberikan tetap harus mengikuti validasi format dan batas nilai yang berlaku. |
| BR-027 | Operasional dan Direksi sama-sama dapat menyetujui atau menolak. Keputusan sah pertama yang berhasil disimpan berlaku untuk versi pengajuan; keputusan berikutnya tidak menimpanya. |
| BR-028 | Jika persentase PPN di RAB sumber terisi, termasuk `0%`, surat menyatakan harga sudah termasuk PPN. Jika kosong, surat menyatakan harga belum termasuk PPN. |
| BR-029 | Nomor surat ditetapkan saat PDF berhasil diterbitkan. Format sementara: `nomor/11/PITM-BDG/bulan-romawi/tahun`. Nomor urut tidak direset saat bulan atau tahun berganti; tanggal menggunakan WIB. |
| BR-030 | Koreksi penerima, alamat, atau redaksi boleh diterbitkan tanpa approval ulang selama menggunakan versi RAB yang sama dan masih berlaku. Surat pengganti menerima nomor baru; PDF sebelumnya tetap tersimpan. |
| BR-031 | Admin dapat menentukan DP pada surat penawaran (0–100%, maksimal dua desimal), dengan nilai awal 50%. Pelunasan dihitung otomatis sebagai 100% dikurangi DP. Keduanya menjadi ketentuan pada halaman Catatan. Transaksi pembayaran, pengiriman surat, dan respons klien tidak dicatat dalam fitur Penawaran. |

## Belum diputuskan

| ID | Pertanyaan |
| --- | --- |
| Q-001 | Apa daftar jenis pekerjaan final, tarif PPN otomatis dan pembulatan resmi, format report, dan penomoran RAB? |
| Q-004 | Apakah approver perlu melihat pengajuan yang sudah diputuskan? Siapa yang boleh melihat atau mengunduh penawaran, dan apakah akses dibatasi berdasarkan kepemilikan atau tanggung jawab? |
| Q-005 | Apa format penomoran final dan nomor awal saat produksi? Apakah template PDF perlu penyesuaian setelah hasil terbit diperiksa? |
| Q-006 | Apakah persetujuan perlu catatan, tenggat, atau notifikasi? Apa saja yang harus tersedia dalam riwayat lengkap pada tahap berikutnya? |

Saat pertanyaan diputuskan, perbarui aturan dan dokumen terdampak. Pertahankan ID aturan lama agar referensi pada kebutuhan fitur tetap dapat ditelusuri.

**Dokumen terkait:** [PRD](prd.md) · [Proses bisnis](business-process.md) · [Kebutuhan fitur](features.md)
