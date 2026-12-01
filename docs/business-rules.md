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
| BR-011 | RAB yang ditolak dapat direvisi dan diajukan kembali oleh Admin. Alasan penolakan opsional. |
| BR-012 | Jika negosiasi mengubah RAB, Admin dapat mengembalikannya ke tahap revisi. Persetujuan melekat pada versi yang disetujui; versi revisi harus diajukan dan disetujui kembali sebelum dipakai membuat penawaran baru. |
| BR-013 | Data inti penawaran berasal dari versi RAB yang disetujui. Admin melengkapi data penawaran tambahan, misalnya lokasi dan pemilik. Surat Penawaran Harga dihasilkan sebagai PDF. |
| BR-014 | PDF penawaran yang sudah terbit tetap dapat dilihat dan diunduh ulang. PDF tetap utuh dan terhubung ke versi RAB yang digunakan untuk membuatnya meskipun ada revisi dan penawaran baru. |
| BR-015 | Sistem mencatat identitas pembuat RAB, pemberi persetujuan, dan pembuat penawaran. |
| BR-016 | Job Order tetap terlihat sebagai pilihan pembuatan dokumen. Form dan alur Job Order belum tersedia pada MVP 1. |
| BR-017 | Pelanggan/Mitra tidak menggunakan aplikasi pada MVP 1. Aplikasi tidak perlu menyimpan status respons pelanggan atas penawaran. |
| BR-018 | Satu RAB dapat memuat lebih dari satu pekerjaan/layanan. Setiap pekerjaan yang ditambahkan memiliki tepat satu blok Fixed Cost; Admin menambahkan sendiri baris rincian yang dibutuhkan. Semua jenis pekerjaan memakai katalog rincian Fixed Cost yang sama untuk MVP 1. |
| BR-019 | Variable Cost berlaku sekali untuk seluruh RAB. Rincian NIDI dapat ditambahkan sesuai kebutuhan. Baris IUPTLS, Suket ESDM < 500 kW, serta Transportasi dan Akomodasi selalu tampil dan opsional diisi. |
| BR-020 | Rincian NIDI adalah isian mandiri di Variable Cost. Admin dapat menambahkan dan mengisinya tanpa membuat atau memilih baris Fixed Cost terlebih dahulu. Perubahan pada Fixed Cost tidak mengubah rincian NIDI. |
| BR-021 | Fixed Cost dan NIDI memakai katalog rincian yang sama, yaitu 19 jenis instalasi dari contoh form RAB, ditambah opsi **Lainnya**. Saat memilih Lainnya, Admin mengisi uraian sendiri dan mendapat isian rincian yang sama seperti untuk item katalog. Uraian tersebut berlaku untuk baris itu saja. |
| BR-022 | Harga satuan NIDI dicatat pada setiap baris rincian, termasuk baris Lainnya. Tidak ada isian satu harga untuk seluruh NIDI. |
| BR-023 | Draf RAB dapat memuat persentase PPN opsional. Nilai PPN dihitung dari subtotal × persentase PPN, lalu ditambahkan ke subtotal untuk menghasilkan Jumlah Total. Tarif otomatis dan pembulatan resmi belum ditetapkan. |

## Belum diputuskan

| ID | Pertanyaan |
| --- | --- |
| Q-001 | Apa daftar jenis pekerjaan final, field wajib saat pengajuan, tarif PPN otomatis dan pembulatan resmi, format report, dan penomoran RAB? |
| Q-002 | Siapa yang boleh menolak pengajuan? Apa yang berlaku bila aksi Setujui dan Tolak bertemu pada pengajuan yang sama? |
| Q-003 | Bolehkah pengajuan ditarik atau diubah saat menunggu keputusan? Selain negosiasi, adakah alasan lain untuk membuka revisi setelah approval? |
| Q-004 | Siapa yang boleh melihat RAB dan melihat atau mengunduh penawaran? Apakah akses dibatasi berdasarkan kepemilikan atau tanggung jawab? |
| Q-005 | Apa field tambahan yang wajib untuk penawaran, template dan penomoran PDF, serta tindakan yang menandakan PDF terbit? Apakah satu versi RAB dapat menghasilkan beberapa penawaran? |
| Q-006 | Apakah persetujuan perlu catatan, tenggat, atau notifikasi? Apa saja yang harus tersedia dalam riwayat lengkap pada tahap berikutnya? |

Saat pertanyaan diputuskan, perbarui aturan dan dokumen terdampak. Pertahankan ID aturan lama agar referensi pada kebutuhan fitur tetap dapat ditelusuri.

**Dokumen terkait:** [PRD](prd.md) · [Proses bisnis](business-process.md) · [Kebutuhan fitur](features.md)
