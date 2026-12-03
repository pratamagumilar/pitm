# Kebutuhan Fitur — MVP 1

**Status:** Draf untuk review

Dokumen ini merinci kemampuan yang perlu tersedia dan kriteria penerimaannya. ID `BR` dan `Q` merujuk ke [aturan bisnis dan pertanyaan terbuka](business-rules.md).

## F-01 — Pembuatan dan revisi RAB

**Aktor:** Admin.  
**Masukan:** Data umum RAB, jenis pekerjaan/layanan, rincian Fixed Cost per pekerjaan, dan Variable Cost untuk seluruh RAB (`BR-018`, `BR-019`). Validasi akhir dan perhitungan resmi masih terbuka (`Q-001`).  
**Keluaran:** Draf yang dapat dilanjutkan atau versi RAB yang diajukan. Keluaran report RAB mengikuti format yang masih perlu disepakati.

**Implementasi saat ini:** Login akun internal serta buat, simpan, edit, dan hapus draf, dengan informasi pekerjaan, Fixed Cost per layanan, Variable Cost, dan PPN persentase. Pilihan layanan awal dari contoh: Pemeriksaan dan Pengujian Instalasi, Komisioning Instalasi, dan Audit Energi Instalasi. Draf lama tetap bisa dibuka dan diedit di bagian **Rincian draf lama** tanpa dikategorikan otomatis. Subtotal sementara menjumlahkan volume × harga satuan; PPN dihitung dari subtotal. Tampilan saat ini tidak membulatkan pecahan Rupiah karena aturan resmi belum disepakati. Untuk sementara, draf hanya terlihat oleh Admin pembuatnya (`Q-004`).

**Status:** Pengajuan, persetujuan atau penolakan, serta edit dan pengajuan ulang setelah penolakan atau revisi sudah tersedia. Report RAB dan layar riwayat approval lengkap belum tersedia.

| ID | Kriteria penerimaan |
| --- | --- |
| AC-01.1 | Saat Admin memilih tindakan pembuatan dokumen, opsi **RAB** tersedia dan membuka form. Opsi **Job Order** tetap terlihat, tetapi tidak memulai pembuatan dokumen. |
| AC-01.2 | Admin dapat menyimpan draf dan melanjutkannya di sesi berikutnya. Menyimpan draf tidak membuatnya tersedia untuk disetujui. |
| AC-01.3 | Admin dapat memilih **Ajukan** secara terpisah, tanpa persyaratan kelengkapan isian. Isian yang diberikan tetap divalidasi. Setelah berhasil, RAB menampilkan status **On Review** dan tidak dapat diedit; jika gagal, draf yang tersimpan tetap tersedia. |
| AC-01.4 | Admin dapat mengedit RAB yang ditolak melalui form yang sama dan mengajukannya kembali. |
| AC-01.5 | Jika negosiasi mengubah RAB, Admin dapat membuka revisi dari Riwayat Penawaran. Versi revisi tidak dapat dipakai untuk menerbitkan penawaran baru sampai disetujui. |
| AC-01.6 | Identitas pembuat RAB tercatat. |
| AC-01.7 | Admin dapat mencari jenis pekerjaan/layanan dalam dropdown. Setiap pekerjaan yang dipilih menampilkan satu blok Fixed Cost tersendiri; menambah pekerjaan lain tidak mengubah isi blok yang sudah ada. |
| AC-01.8 | Admin dapat mencari dan menambahkan baris rincian dari katalog yang sama di tiap blok Fixed Cost. Baris yang tidak dipilih tidak muncul; tipe rincian yang sama dapat ditambahkan sebagai baris terpisah, misalnya dua PLTD dengan kapasitas berbeda. |
| AC-01.9 | Variable Cost tampil sekali per RAB. Admin dapat menambahkan rincian NIDI. Baris IUPTLS dan Suket ESDM < 500 kW opsional. Poin 4 Transportasi dan Akomodasi selalu tampil dan boleh tanpa rincian. |
| AC-01.10 | Admin dapat menambahkan dan mengisi rincian NIDI meskipun belum ada item Fixed Cost. Menambah, mengubah, atau menghapus item Fixed Cost tidak mengubah rincian NIDI. |
| AC-01.11 | Dropdown rincian Fixed Cost dan NIDI memakai katalog di bawah. Opsi **Lainnya** membuka isian uraian bebas dan menampilkan isian rincian yang sama seperti pilihan katalog di bagian tersebut. Uraian yang disimpan pada baris Lainnya tidak menambah pilihan baru ke katalog. |
| AC-01.12 | Setiap baris rincian NIDI, termasuk Lainnya, memiliki isian harga satuan sendiri. Harga pada satu baris dapat berbeda dari harga pada baris lain. |
| AC-01.13 | Jika isian draf belum disimpan, navigasi dari form ke halaman lain di aplikasi menawarkan **Simpan Draf** atau **Keluar tanpa simpan**; `Esc` membatalkan dialog. Saat refresh atau meninggalkan aplikasi, browser dapat menampilkan konfirmasi bawaan, bukan tombol simpan. Jika pengguna melanjutkan refresh atau keluar, perubahan yang belum disimpan hilang. Setelah draf tersimpan atau tidak ada perubahan, konfirmasi tidak diperlukan. |
| AC-01.14 | Pada tabel Daftar RAB, Admin dapat memilih **Edit** untuk draf atau RAB miliknya yang ditolak. **Hapus** hanya tersedia sebelum RAB pernah diajukan agar riwayat pengajuan tetap tersimpan. Edit langsung membuka form; penghapusan meminta konfirmasi dan mencakup rincian draf. Jika draf sudah berubah sejak daftar dimuat, penghapusan ditolak sampai Admin meninjau ulang. |
| AC-01.15 | Daftar RAB menampilkan maksimal 10 draf per halaman. Kolom **No.** melanjutkan urutan antarhalaman, misalnya 1–10 pada halaman pertama dan mulai dari 11 pada halaman kedua. Admin dapat berpindah dengan nomor halaman atau tombol **Sebelumnya** dan **Berikutnya**. |
| AC-01.16 | Ringkasan biaya menampilkan Subtotal, isian opsional **PPN (%)**, nilai PPN, dan Jumlah Total. Nilai PPN adalah subtotal × persentase PPN; Jumlah Total adalah subtotal ditambah nilai PPN. Jika PPN kosong, jumlah total sama dengan subtotal. Implementasi menerima 0–100% dengan maksimal dua desimal; pembulatan resmi masih terbuka. |
| AC-01.17 | Form meminta konfirmasi sebelum menyimpan draf atau menghapus pekerjaan/rincian; pemilihan pada dropdown tidak meminta konfirmasi. Setelah penyimpanan berhasil, Admin kembali ke Daftar RAB dan melihat pesan keberhasilan. Jika gagal, form tetap terbuka dengan isiannya. |
| AC-01.18 | Di bawah poin 4, Admin dapat menambah dan menghapus baris transportasi dengan uraian bebas, volume, harga satuan, dan keterangan opsional. Jumlah per baris dan total transportasi dihitung otomatis. Operasional dan Direksi melihat rincian dan keterangan pada halaman Persetujuan tanpa dapat mengeditnya. Nominal transportasi draf lama tetap terbaca sebagai satu baris awal. |

**Standar dropdown:** Semua dropdown pilihan di aplikasi harus bisa dicari. Pengguna dapat mengetik untuk memfilter opsi, memilih dengan keyboard, dan melihat pesan jika hasilnya kosong. Ini berlaku untuk pilihan jenis pekerjaan dan rincian biaya.

**Usulan UI:** satu tombol **Buat Baru** membuka dialog. **Job Order** diberi label **Belum tersedia**.  
**Terkait:** `BR-002`, `BR-003`, `BR-010`–`BR-012`, `BR-015`, `BR-016`, `BR-018`–`BR-022`; `Q-001`, `Q-004`.

### Katalog rincian Fixed Cost dan NIDI

19 pilihan awal dari baris kuning Fixed Cost pada contoh form RAB (gambar kedua):

1. Pembangkit Listrik Tenaga Diesel (PLTD)
2. Pembangkit Listrik Tenaga Surya (PLTS)
3. Pembangkit Listrik Tenaga Air Skala Kecil dan Menengah (PLTMH)
4. Pembangkit Listrik Tenaga Uap (PLTU)
5. Pembangkit Listrik Tenaga Gas (PLTG)
6. Pembangkit Listrik Tenaga Biomassa (PLTBM)
7. Pembangkit Listrik Tenaga Biogas (PLTBG)
8. Pembangkit Listrik Tenaga Bayu (PLTB)
9. Battery Energy Storage System (BESS)
10. Instalasi Gardu Distribusi Pasangan Luar
11. Instalasi Gardu Distribusi Pasangan Dalam
12. Instalasi Saluran Kabel Laut Tegangan Menengah (SKLTM)
13. Instalasi Saluran Kabel Tegangan Menengah (SKTM)
14. Instalasi Saluran Kabel Udara Tegangan Menengah (SKUTM)
15. Instalasi Saluran Kabel Tegangan Menengah (SUTM)
16. Instalasi Saluran Kabel Tegangan Rendah (SKTR)
17. Instalasi Saluran Udara Tegangan Rendah (SUTR)
18. Instalasi Stasiun Pengisian Listrik Umum (SPLU)
19. Instalasi Pemanfaatan Tenaga Listrik Tegangan Menengah

Pilihan tambahan: **Lainnya**. Nama SUTM mengikuti teks pada contoh form dan perlu verifikasi bila ada koreksi nama resmi.

## F-02 — Approval RAB

**Aktor:** Operasional dan Direksi dapat menyetujui dan menolak.

**Masukan:** Versi RAB yang diajukan dan keputusan atas versi tersebut; alasan penolakan opsional.  
**Keluaran:** RAB yang disetujui dapat digunakan untuk penawaran saat fitur tersebut tersedia; RAB yang ditolak dapat diedit dan diajukan kembali melalui form yang sama.

**Penyimpanan versi:** versi yang diajukan dan keputusannya disimpan terpisah dari data kerja yang dapat diedit. Layar riwayat approval lengkap belum tersedia.

| ID | Kriteria penerimaan |
| --- | --- |
| AC-02.1 | Persetujuan dari Operasional saja atau Direksi saja sudah cukup. Tanpa satu pun persetujuan, Admin belum dapat membuat penawaran dari versi tersebut. |
| AC-02.2 | Permintaan persetujuan terhadap draf, dari pengguna tanpa kewenangan, atau yang masih merujuk ke versi lama tidak boleh menyetujui versi yang sedang diajukan. |
| AC-02.3 | Jika Operasional dan Direksi menyetujui versi yang sama hampir bersamaan, sistem hanya melakukan satu transisi menjadi disetujui dan tidak menimpa identitas pemberi persetujuan yang berhasil melakukan transisi. |
| AC-02.4 | Jika pengajuan ditolak oleh pengguna yang berwenang, penolakan dapat disimpan dengan atau tanpa alasan; Admin dapat mengedit dan mengajukannya kembali. |
| AC-02.5 | Operasional dan Direksi melihat antrean **On Review** yang sama. Draf yang belum diajukan tidak terlihat di antrean. |
| AC-02.6 | Pengajuan ulang setelah penolakan mencatat versi baru tanpa menimpa versi dan keputusan sebelumnya. |
| AC-02.7 | Aksi **Setujui** atau **Tolak** pada pengajuan yang sama hanya dapat menghasilkan satu keputusan sah. RAB **On Review** tidak dapat diedit, dihapus, atau ditarik. |
| AC-02.8 | Dari antrean **Persetujuan RAB**, reviewer memilih **Tinjau** untuk melihat versi yang diajukan dan ringkasan biaya. Tombol **Tolak** dan **Setujui** berdampingan di kanan bawah ringkasan, dengan **Setujui** di paling kanan. Kedua aksi membuka dialog konfirmasi; isian alasan opsional ada di dialog **Tolak**. Setelah keputusan tersimpan, reviewer kembali ke antrean dan RAB tersebut tidak lagi tampil di sana. |

**Terkait:** `BR-004`–`BR-008`, `BR-010`–`BR-012`, `BR-015`, `BR-024`–`BR-027`; `Q-004`, `Q-006`.

## F-03 — Surat Penawaran Harga

**Aktor:** Admin pemilik RAB untuk membuat, melihat, dan mengunduh penawaran; perluasan hak akses masih terbuka (`Q-004`).

**Masukan:** Versi RAB yang disetujui serta penerima, alamat, pemilik instalasi, redaksi pembuka/penutup, penandatangan, dan persentase DP. Acuan: [contoh Surat Penawaran Harga](https://docs.google.com/document/d/1uk7mzMOmiXJVNmZhzeVqYjwU6L1B3Ztc/edit). Format nomor masih sementara (`Q-005`).

**Keluaran:** PDF Surat Penawaran Harga yang dapat dilihat dan diunduh ulang setelah terbit.

| ID | Kriteria penerimaan |
| --- | --- |
| AC-03.1 | Admin dapat membuat penawaran dari versi RAB yang sudah disetujui dan mengisi data tambahan. Data inti mengikuti versi RAB sumber; perubahan data inti dilakukan melalui revisi RAB dan persetujuan ulang. |
| AC-03.2 | PDF yang sudah terbit terhubung ke versi RAB sumber dan identitas pembuat penawaran tercatat. Jika pembuatan PDF gagal, aplikasi tidak menampilkan penawaran tersebut sebagai sudah terbit. |
| AC-03.3 | Setelah Admin menerbitkan penawaran kedua dari revisi yang disetujui, PDF pertama dan kedua dapat dilihat dan diunduh ulang oleh pengguna berwenang. Isi PDF pertama tetap sama. |
| AC-03.4 | Pengguna tidak perlu mengisi status respons pelanggan untuk merevisi RAB atau membuat penawaran baru. |
| AC-03.5 | Pratinjau tampil saat form dibuka dan mengikuti perubahan isian tanpa menyimpan draf. Nomor dan tanggal terbit ditandai dengan kurung siku hingga PDF diterbitkan. Tabel pratinjau dapat digeser horizontal di panel sempit. **Terbitkan PDF** memakai draf yang sudah disimpan; penerima, alamat, dan nama penandatangan wajib saat menerbitkan. |
| AC-03.6 | PPN terisi, termasuk `0%`, menghasilkan keterangan **sudah termasuk PPN**. PPN kosong menghasilkan **belum termasuk PPN**. |
| AC-03.7 | Nomor diterbitkan setelah konfirmasi dengan format sementara `nomor/11/PITM-BDG/bulan-romawi/tahun` berdasarkan tanggal WIB. Urutan naik tanpa reset dan tidak ganda saat penerbitan bersamaan. |
| AC-03.8 | Admin dapat membuat koreksi dari surat yang sudah terbit tanpa approval ulang selama versi sumber masih merupakan versi yang disetujui. Koreksi mendapat nomor baru dan surat lama tetap dapat diunduh. |
| AC-03.9 | Pada setiap halaman PDF, kop PITM berada di margin atas, watermark PITM tampil di belakang isi, dan nama serta kontak perusahaan berada di margin bawah. Bagian **Catatan** dimulai di halaman baru setelah tanda tangan, dengan daftar bernomor: keterangan PPN otomatis, DP dan pelunasan, kewajiban pemberi pekerjaan, serta biaya pemeriksaan ulang. PDF lama tetap dapat diunduh dalam bentuk aslinya. |
| AC-03.10 | Admin dapat mengubah DP dalam rentang 0–100% dengan maksimal dua desimal. Pelunasan dihitung otomatis sebagai sisanya dan tidak memiliki isian tersendiri. Pratinjau mengikuti perubahan; PDF memakai persentase yang terakhir disimpan. Draf yang belum punya nilai DP memakai 50%. |
| AC-03.11 | Pembuatan, koreksi, dan riwayat penawaran diakses dari menu **Penawaran Harga**. Daftar RAB tetap digunakan untuk aksi RAB, seperti **Ajukan** dan **Ajukan Ulang**. |
| AC-03.12 | Pada pratinjau dan PDF, rincian transportasi dari RAB diringkas menjadi satu baris Transportasi dan Akomodasi dengan satuan `Ls`, volume `1`, dan total yang sama di harga satuan dan jumlah. Uraian dan keterangan internal tidak tampil. Penawaran dari versi RAB lama tetap memakai data versi tersebut, dan PDF yang sudah terbit tetap utuh. |

**Contoh pengujian lintas fitur:** simpan draf → lanjutkan dan ajukan → tolak tanpa alasan → revisi dan ajukan ulang → Operasional setujui → terbitkan PDF pertama → revisi karena negosiasi → pastikan PDF baru belum bisa dibuat → Direksi setujui → terbitkan PDF kedua → buka dan unduh kedua PDF.

**Terkait:** `BR-004`, `BR-009`, `BR-012`–`BR-015`, `BR-017`, `BR-028`–`BR-031`; `Q-004`, `Q-005`.

**Dokumen terkait:** [PRD](prd.md) · [Proses bisnis](business-process.md)
