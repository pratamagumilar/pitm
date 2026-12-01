# Aturan Kerja Proyek

## Mulai dari keputusan yang sudah disepakati

- Baca [PRD](docs/prd.md), [proses bisnis](docs/business-process.md), [aturan bisnis](docs/business-rules.md), dan [kebutuhan fitur](docs/features.md) yang relevan sebelum mengubah perilaku aplikasi.
- Untuk pekerjaan teknis, baca [tech stack aktif](docs/tech-stack.md). Catat pilihan framework, database, autentikasi, dan deployment di sana agar aturan kerja serta dokumen bisnis tetap bisa dipakai saat stack berubah.
- Sebelum memulai fitur atau membuat keputusan yang berdampak pada scope, UX, data, atau arsitektur, berikan **tiga opsi yang layak**: jelaskan trade-off, tandai satu rekomendasi, lalu minta keputusan jika belum ada pilihan yang disetujui. Sertakan pendekatan paling sederhana yang memenuhi kebutuhan. Jika hanya ada satu atau dua opsi layak, jelaskan singkat alasannya. Untuk perubahan rutin atau keputusan yang sudah disepakati, langsung kerjakan.
- Bedakan keputusan bisnis, usulan desain, dan pertanyaan terbuka. Jika pertanyaan terbuka menghalangi implementasi yang benar, konfirmasikan sebelum menetapkan perilakunya. Saat keputusan dibuat, perbarui PRD, aturan bisnis, dan kebutuhan fitur yang terdampak, serta proses bisnis bila alurnya berubah.
- Mulai dari solusi sederhana. Gunakan fasilitas bawaan atau dependensi yang sudah ada jika mencukupi. Tambahkan abstraksi, dependensi, atau infrastruktur saat kebutuhan konkret membenarkannya.

## Standar engineering

- **Frontend:** Gunakan elemen semantik, label form, dan navigasi keyboard. Beri umpan balik yang jelas ketika sedang memuat, berhasil, gagal, atau data kosong. Pertahankan isian pengguna ketika aksi gagal dan memungkinkan untuk dicoba ulang.
  - **Dropdown pilihan:** Semua dropdown untuk memilih nilai harus bisa dicari. Pengguna harus bisa mengetik untuk memfilter opsi, memilih dengan keyboard, dan melihat pesan saat tidak ada hasil.
  - **Desain anti-AI slop:** Hindari tampilan generik ala template AI, seperti dekorasi tanpa fungsi atau deretan kartu seragam yang mengaburkan prioritas. Sebelum membuat atau merombak UI, wajib muat dan terapkan skill anti-slop dari `.agents/skills/` yang tercantum di bagian **Skills (project-local)**. Sesuaikan hierarki visual, tipografi, dan layout dengan alur kerja pengguna.
- **Backend:** Validasi input dan izin pada server untuk setiap operasi yang relevan, termasuk akses PDF. Gunakan transaksi dan constraint database jika dibutuhkan untuk menjaga konsistensi. Tangani klik ganda, percobaan ulang, dan request bersamaan pada aksi yang mengubah data. Dua persetujuan hampir bersamaan pada RAB yang sama hanya boleh menghasilkan satu transisi sah; tindakan terhadap versi lama tidak boleh menyetujui revisi yang baru.
- **Database:** Batasi hasil daftar dengan pagination dan urutan yang stabil. Ambil data yang diperlukan, hindari query N+1, dan tambahkan indeks sesuai pola filter, pengurutan, atau relasi yang dipakai. Pertimbangkan data lama dan risiko kehilangan data saat mengubah skema.
- **Performa:** Anggap data akan tumbuh bertahun-tahun meskipun perkiraan awal penggunanya sekitar lima orang. Ukur waktu respons dan biaya query pada data yang representatif, terutama untuk daftar, pencarian, dan akses dokumen. Tentukan target dari kebutuhan dan pengukuran. Tambahkan cache, antrean, atau layanan terpisah hanya bila kebutuhan atau hasil pengukuran jelas.
- **Keamanan dan operasional:** Jangan simpan rahasia di repo. Hindari membocorkan data sensitif melalui error dan log; catat konteks yang cukup untuk menelusuri kegagalan. Pastikan perubahan yang gagal tidak meninggalkan data seolah proses telah berhasil.
- **Verifikasi:** Jalankan pemeriksaan yang tersedia di repo untuk bagian yang diubah. Untuk logika yang tidak trivial, tinggalkan minimal satu pemeriksaan yang bisa dijalankan. Prioritaskan kriteria penerimaan dan risiko utama, seperti izin yang salah, pengajuan ulang, approval bersamaan, dan akses ke PDF lama setelah RAB direvisi.

## Skills (project-local)

Under `.agents/skills/` — load when relevant:

- **Taste (anti-slop UI):** `design-taste-frontend`, `high-end-visual-design`, `full-output-enforcement` — load first when building or reshaping UI
- **UI umum:** `web-design-guidelines`, `frontend-design`
- **Khusus stack:** lihat [tech stack aktif](docs/tech-stack.md#skill-teknis).
- Design (Stitch): `stitch-*`, `design-md`, `enhance-prompt`, `taste-design`, etc.
