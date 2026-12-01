# Proses Bisnis — MVP 1

**Status:** Draf untuk review

Proses dalam aplikasi dimulai ketika Admin membuat RAB. Permintaan SLO dan komunikasi penawaran dengan pelanggan terjadi di luar aplikasi. Job Order terlihat sebagai pilihan pembuatan, tetapi belum menjalankan alur.

**Status implementasi:** saat ini baru pembuatan, pengeditan, dan penghapusan draf yang tersedia. Pengajuan dan tahap setelahnya pada diagram adalah proses MVP yang direncanakan, belum fungsi yang dapat dijalankan.

```mermaid
flowchart TD
    A["Admin membuat atau melanjutkan draf RAB"]
    B["Admin mengajukan RAB"]
    C{"Keputusan atas pengajuan"}
    D["Ditolak; alasan opsional"]
    E["Satu persetujuan dari Operasional atau Direksi"]
    F["Admin membuat Surat Penawaran Harga PDF"]
    G["Negosiasi di luar aplikasi mengubah RAB"]
    H["Admin mengembalikan RAB ke tahap revisi"]
    A --> B --> C
    C --> D --> H
    C --> E --> F
    F --> G --> H --> A
```

## 1. Buat dan ajukan RAB

1. Admin membuka pilihan pembuatan dokumen, lalu memilih **RAB**.
2. Admin menambahkan jenis pekerjaan/layanan yang dibutuhkan. Untuk setiap pekerjaan yang ditambahkan, sistem menampilkan satu blok **Fixed Cost**. Admin memilih dan menambahkan rincian yang diperlukan ke masing-masing blok.
3. Di bagian **Variable Cost** yang tampil sekali untuk seluruh RAB, Admin dapat menambahkan dan mengisi rincian NIDI secara mandiri, tanpa memilih baris dari Fixed Cost. Harga satuan NIDI diisi per rincian. Admin juga dapat mengisi baris biaya lainnya bila diperlukan.

   Saat menambah rincian Fixed Cost atau NIDI, Admin dapat mencari jenis instalasi di katalog yang sama atau memilih **Lainnya** dan menulis uraian sendiri.

4. Admin dapat mengisi persentase PPN pada ringkasan biaya lalu mengonfirmasi penyimpanan draf. Setelah berhasil, Admin kembali ke Daftar RAB dan dapat membuka kembali draf pada sesi berikutnya. Menyimpan draf tidak mengirim RAB untuk ditinjau.
5. Saat siap, Admin memilih **Ajukan**. Versi yang diajukan masuk tahap persetujuan.

## 2. Putuskan pengajuan

1. Operasional atau Direksi dapat menyetujui pengajuan. Persetujuan pertama yang sah membuka tahap penawaran. Pemberi persetujuan dicatat.
2. Jika pengajuan ditolak, alasan boleh kosong. Admin dapat memperbaiki RAB dan mengajukannya kembali melalui tahap persetujuan yang sama. Hak untuk menolak masih perlu dikonfirmasi.

## 3. Buat penawaran

1. Sistem mengambil data dari versi RAB yang sudah disetujui. Admin melengkapi data tambahan penawaran, misalnya lokasi atau pemilik.
2. Sistem menghasilkan PDF Surat Penawaran Harga dan mencatat pembuatnya. PDF yang telah terbit bisa dilihat dan diunduh ulang oleh pihak yang berwenang.
3. Komunikasi dengan pelanggan berlangsung di luar aplikasi. MVP 1 tidak mencatat status respons pelanggan.

## 4. Revisi karena negosiasi

1. Jika negosiasi mengharuskan perubahan RAB, Admin mengembalikan RAB ke tahap revisi dan melakukan perubahan.
2. Admin mengajukan versi revisi. Persetujuan sebelumnya tidak berlaku untuk versi baru.
3. Setelah salah satu pihak berwenang menyetujui revisi, Admin dapat membuat penawaran baru. PDF yang sudah terbit tetap terhubung ke versi RAB yang digunakan saat pembuatannya dan tetap bisa dilihat serta diunduh.

## Hal yang masih terbuka

Hak untuk menolak, penarikan atau perubahan pengajuan yang masih menunggu keputusan, benturan antara persetujuan dan penolakan, serta akses per dokumen belum ditetapkan. Istilah tahap pada diagram menggambarkan alur bisnis, bukan daftar final status di antarmuka.

**Dokumen terkait:** [PRD](prd.md) · [Aturan bisnis](business-rules.md) · [Kebutuhan fitur](features.md)
