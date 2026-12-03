# Proses Bisnis — MVP 1

**Status:** Draf untuk review

Proses dalam aplikasi dimulai ketika Admin membuat RAB. Permintaan SLO dan komunikasi penawaran dengan pelanggan terjadi di luar aplikasi. Job Order terlihat sebagai pilihan pembuatan, tetapi belum menjalankan alur.

**Status implementasi:** alur tersedia sampai penerbitan PDF penawaran, termasuk koreksi surat dan pengajuan ulang setelah penolakan atau revisi RAB.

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
    F --> G
    G --> H --> A
```

## 1. Buat dan ajukan RAB

1. Admin membuka pilihan pembuatan dokumen, lalu memilih **RAB**.
2. Admin menambahkan jenis pekerjaan/layanan yang dibutuhkan. Untuk setiap pekerjaan yang ditambahkan, sistem menampilkan satu blok **Fixed Cost**. Admin memilih dan menambahkan rincian yang diperlukan ke masing-masing blok.
3. Di bagian **Variable Cost** yang tampil sekali untuk seluruh RAB, Admin dapat menambahkan dan mengisi rincian NIDI secara mandiri, tanpa memilih baris dari Fixed Cost. Harga satuan NIDI diisi per rincian. Admin juga dapat mengisi baris biaya lainnya bila diperlukan.

   Saat menambah rincian Fixed Cost atau NIDI, Admin dapat mencari jenis instalasi di katalog yang sama atau memilih **Lainnya** dan menulis uraian sendiri.

   Di bawah poin 4 **Transportasi dan Akomodasi**, Admin menambah atau menghapus baris biaya dengan uraian bebas, volume, harga satuan, dan keterangan opsional. Sistem menghitung jumlah per baris dan mengisi total poin 4.

4. Admin dapat mengisi persentase PPN pada ringkasan biaya lalu mengonfirmasi penyimpanan draf. Setelah berhasil, Admin kembali ke Daftar RAB dan dapat membuka kembali draf pada sesi berikutnya. Menyimpan draf tidak mengirim RAB untuk ditinjau.
5. Admin memilih **Ajukan**. Pengajuan tahap ini tidak mensyaratkan isian form yang lengkap. RAB berstatus **On Review** dan tidak bisa diedit selama menunggu keputusan.

## 2. Putuskan pengajuan

1. Operasional dan Direksi melihat antrean yang sama. Saat meninjau RAB, keduanya dapat membaca rincian dan keterangan di bawah poin 4 **Transportasi dan Akomodasi**, lalu memilih **Setujui** atau **Tolak**. Keputusan sah pertama yang tersimpan berlaku; identitas pemberi keputusan dicatat.
2. Jika pengajuan ditolak, alasan boleh kosong. Admin dapat mengedit RAB di form yang sama dan mengajukannya kembali. Versi dan keputusan sebelumnya tetap tersimpan.

## 3. Buat penawaran

1. Admin membuka menu **Penawaran Harga**, memilih RAB yang disetujui, lalu melengkapi penerima, alamat, pemilik instalasi, penandatangan, serta redaksi surat. Admin dapat mengubah DP dari nilai awal 50%; pelunasan dihitung otomatis sebagai sisanya. Lokasi, rincian, harga, dan PPN diambil dari versi RAB tersebut. Transportasi dan Akomodasi tampil sebagai satu baris total tanpa rincian internal.
2. Admin memeriksa pratinjau langsung saat mengisi surat, menyimpan draf, lalu menekan **Terbitkan PDF**. Sistem menetapkan nomor dan tanggal terbit, mencatat pembuatnya, dan menyimpan PDF untuk dilihat atau diunduh ulang.
3. Admin menyampaikan surat di luar aplikasi. DP dan pelunasan ditampilkan sebagai ketentuan pada surat; transaksi pembayaran dan respons klien tidak dicatat di menu ini.
4. Koreksi data atau redaksi surat dari versi RAB yang sama dapat diterbitkan tanpa approval ulang. PDF lama tetap ada di riwayat.

## 4. Revisi karena negosiasi

1. Jika negosiasi mengharuskan perubahan RAB, Admin mengembalikan RAB ke tahap revisi dan melakukan perubahan.
2. Admin mengajukan versi revisi. Persetujuan sebelumnya tidak berlaku untuk versi baru.
3. Setelah salah satu pihak berwenang menyetujui revisi, Admin dapat membuat penawaran baru. PDF yang sudah terbit tetap terhubung ke versi RAB yang digunakan saat pembuatannya dan tetap bisa dilihat serta diunduh.

## Hal yang masih terbuka

Akses reviewer ke pengajuan yang sudah diputuskan dan aturan penomoran final penawaran masih terbuka.

**Dokumen terkait:** [PRD](prd.md) · [Aturan bisnis](business-rules.md) · [Kebutuhan fitur](features.md)
