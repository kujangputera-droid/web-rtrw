# PRD · Ubah template Website RT/RW: Warga, Iuran, Kas & Surat "portal-rtrw"

Versi 11 · 4 Des 2026 · Revisi dari PRD Versi 10, 2 Des 2026 (tersimpan sebagai PRD-v10.md; PRD v9 di PRD-v9.md, PRD v8 di PRD-v8.md, PRD v7 di PRD-v7.md, PRD v6.1 di PRD-v6.1.md, PRD v6 di PRD-v6.md, PRD v1 di PRD-v1.md, PRD v2 di PRD.md, PRD v3 di PRD-v3.md, PRD v4 di PRD-v4.md, PRD v5 di PRD-v5.md) atas perintah kerja eksplisit Masdan 4 Des 2026 08:41 WIB: revisi usaha v11 — pemilik usaha mendaftarkan usahanya sendiri dari halaman publik dengan verifikasi kode WhatsApp dari pengurus, usaha tampil sesudah pengurus menyetujui, dan kartu usaha bisa memuat link web usaha (web UMKM) dengan tombol Lihat Menu & Harga. Semua isi PRD v10 tetap berlaku; tambahan v11 adalah bab 25 di akhir dokumen ini (revisi usaha: link usaha, pendaftaran usaha publik + kode verifikasi, 3 daftar panel usaha, tambah link web). PRD v10 disimpan, tidak dihapus dan tidak diubah.

Perubahan dari PRD sebelumnya (v7 → v8) — keputusan Masdan 1 Des 2026 19:35 WIB (Pilihan B hutang lama) dan perintah kerja 19:37 WIB (sekalian 4 usulan kecil):
(0) HUTANG LAMA MENGGANTIKAN TUNGGAKAN AWAL BERBASIS BULAN (Pilihan B, Masdan 1 Des 2026 19:35 WIB): isian hutang lama sebelum web dipakai diganti dari "Bulan mulai ditagih" dan "Jumlah bulan nunggak awal" menjadi nominal rupiah + keterangan saja (contoh keterangan "tunggakan iuran selama 1 tahun"). Kedua isian bulan itu DIHAPUS dari UI. Alasan Masdan: hutang lama 1 tahun dengan kenaikan iuran di tengah (6 bulan 40rb + 6 bulan 50rb) susah diisi hanya dengan jumlah bulan; bendahara cukup tulis total dari buku manual; warga yang mau rekonsiliasi rincian per bulan ditunjukkan buku manual bendahara. Aturan data, alokasi, dan migrasi v7→v8 ditetapkan di bagian 9B/9C/9D v8 ini. Sekalian 4 usulan kecil yang disetujui Masdan 19:37 WIB: (i) bayar sebagian khusus bulan pilihan di Iuran per bulan, (ii) peringatan sebelum impor CSV/data lama, (iii) teks pengingat di formulir hutang lama, (iv) judul formulir identitas dinamis "Identitas RT"/"Identitas RW" sesuai sesi. CSV iuran tambah 2 kolom hutang_awal_sisa + hutang_awal_keterangan. Ketentuan v7 di bawah tetap berlaku kecuali yang bertentangan dengan (0) ini (yang bertentangan sudah diubah bedah presisi di bagian terkait).
(1) PANEL KEUANGAN RT vs RW DIPISAH: Panel RT ada Iuran + Kas masuk/keluar. Panel RW TIDAK ada Iuran, ada Kas masuk/keluar sendiri (Kas RW baru). RW tidak lihat dan tidak periksa keuangan RT (keuangan RT bukan dari RW; pemeriksaan RW di luar alur web ini). Superadmin tetap kontrol semua kesatuan.
(2) IURAN RT DUA JALUR: nominal tetap fleksibel diisi pengurus sendiri per wilayah, boleh berubah, tagihan bulan lama tetap pakai nominal lama (wajib riwayat nominal). Warga rajin bayar penuh per SOP = catat cepat lunas. Warga menunggak = report tersendiri + bayar dinamis dari jumlah uang (bukan per bulan), sistem alokasi ke bulan tertua dulu, sisa jelas. Contoh terkunci: total Rp75.000 bayar Rp35.000 sisa Rp40.000. Termasuk bayar sebagian dalam 1 bulan dan bayar 1 bulan dulu dari tunggakan 3 bulan. Wajib input hutang lama (KK sudah nunggak sebelum web dipakai; di v8 berupa nominal rupiah + keterangan, Pilihan B) dan saldo awal untuk bendahara yang sudah punya laporan manual.
(3) TARIKAN LAIN: fitur buat tarikan baru di luar iuran tetap (contoh urunan kematian), catat bayar per KK, masuk laporan kas utama dengan label nama tarikan.
(4) DUA LAPORAN, SATU BUKU UANG: (a) Laporan iuran tersendiri = status lunas/tunggakan per KK per bulan + sisa. (b) Laporan kas utama = satu buku uang berisi semua transaksi termasuk iuran + tarikan + kas lain, format keuangan umum (tanggal, keterangan, kategori, masuk, keluar, saldo berjalan) + ringkasan di dalam laporan (total masuk, total keluar, saldo akhir). Sekarang CSV kas + CSV iuran terpisah tanpa ringkasan di file; v7 menetapkan bentuk baru ini. Download CSV manual dulu (file lama tidak berubah sendiri, harus download ulang). Otomatis perbarui Google Sheet = pengembangan nanti sesudah Fase 2, BUKAN v7 tahap lokal.
(5) RINGKASAN DARI SISA NYATA: Dashboard Ringkasan menampilkan saldo, persen lunas, total tunggakan, masuk/keluar bulan ini, grafik kas 6 bulan, daftar perlu diingatkan; semua angka dihitung dari laporan kas utama + laporan iuran berdasarkan sisa nyata, bukan jumlah bulan × nominal sekarang.
(6) INPUT MANUAL TETAP: bendahara isi form manual tiap transaksi masuk/keluar (uang tunai/transfer di luar web). Sumber kas dicatat sendiri oleh pengurusnya; web hanya sistem informasi, tidak bertanggung jawab atas isi/sumber. Form tetap wajib keterangan + kategori agar laporan jelas. Kartu Bayar iuran publik tetap ada (info nominal/cara bayar/Hubungi Bendahara).
(7) TAHAP DIPISAH DENGAN GERBANG: tahap lokal (logika + preview, data masih per perangkat) vs gerbang server Fase 2 (migrasi + RPC + RLS per kesatuan) vs gerbang push/deploy. Ketiganya tidak digabung jadi satu langkah. Perbaikan sesudah launching dilakukan sebagai revisi (PRD naik versi lagi bila perlu).

Yang TIDAK berubah dari v7: kesatuan RW Arti A (1 RW = 1 kesatuan, 1 sistem pusat, slug per kesatuan), batas dashboard tidak lintas RW (pemilih wilayah khusus Superadmin), reset PIN per tier, alur pendaftaran wilayah gabung + PIN via WA, kartu awal dari kolom pendaftaran + upload gambar, pencarian di semua tempat, tampilan Kelola Wilayah, warna/font/kredit Maliki Saputra, deploy Cloudflare Pages + Supabase DB-web-rtrw akun kujang, panel RT/RW terpisah, tarikan lain, satu laporan kas utama, ringkasan dari sisa nyata, input manual, gerbang Fase 2 dan gerbang push terpisah (tidak dikerjakan di v8 tahap lokal). Cache service worker naik saat kode v8 tayang (nomor ditentukan saat rilis, bukan di PRD ini; rencana kode T8.1 memakai sw.js v32).

---

## 1. Ringkasan

Web RTRW v8 melanjutkan model v7 "tagihan + pembayaran + buku kas" (bayar tetap penuh, bayar sebagian, dan cicil dari jumlah uang) dengan satu perubahan logika: hutang lama sebelum web dipakai dicatat sebagai satu nominal rupiah + keterangan per KK (Pilihan B), bukan lagi sebagai bulan-bulan tagihan pra-dasar. Panel RT mengelola iuran warga RT-nya dan kas RT. Panel RW mengelola kas RW saja tanpa iuran dan tanpa melihat keuangan RT. Semua uang yang tercatat (iuran, tarikan lain, kas lain) bermuara ke satu laporan kas utama per wilayah, sedangkan status lunas/tunggakan per KK tetap dibaca dari laporan iuran tersendiri. Bendahara yang sudah punya laporan manual bisa mulai dari saldo awal dan hutang lama tanpa mengarang riwayat per bulan.

## 2. Tujuan & ukuran berhasil

| # | Tujuan | Ukuran berhasil (bisa dicek) |
|---|---|---|
| T1 | Semua fitur lama v6.1 tetap berfungsi | Buka web: tampil tanpa error di Console; fitur v6.1 (publik, pendaftaran, Kelola Wilayah/Pengurus, Info, Usaha, Surat, No Telp Penting) dicoba satu per satu tetap jalan |
| T2 | Rapi di HP & laptop | Tidak ada scroll ke samping di lebar 375 px; QC screenshot 320/390/768/1280px lolos penilaian proporsi |
| T3 | Warga rajin bisa dicatat lunas cepat per SOP | Bendahara catat bayar penuh 1 bulan dalam ≤2 langkah dari daftar iuran; status KK jadi lunas bulan itu; kas bertambah tepat nominal bulan itu |
| T4 | Warga menunggak bisa bayar dinamis dari jumlah | Input bayar Rp35.000 untuk KK bertunggakan Rp75.000 (3 bulan) → sistem alokasi bulan tertua lunas penuh + bulan berikut sebagian; sisa tampil Rp40.000 di laporan iuran, Ringkasan, dan detail KK dengan angka yang sama |
| T5 | Bayar sebagian 1 bulan tercatat benar | Input bayar sebagian untuk 1 bulan tagihan → status bulan itu "Sebagian", sisa bulan itu tampil; kas bertambah tepat jumlah yang diterima (bukan nominal penuh) |
| T6 | Nominal fleksibel tanpa mengubah tagihan lama | Ubah nominal iuran di Pengaturan → tagihan bulan berjalan memakai nominal baru; tagihan dan tunggakan bulan lama tetap memakai nominal lama; laporan iuran bulan lama tidak berubah angkanya |
| T7 | Hutang lama & saldo awal bisa diinput lewat UI biasa | Tambah KK dengan hutang lama nominal + keterangan → sisa hutang lama tampil di Report Tunggakan, Ringkasan, Rekap, detail KK, teks WA, dan CSV iuran; isi saldo awal kas → saldo Ringkasan dan laporan kas utama mulai dari angka itu |
| T8 | Tarikan lain tercatat per KK dan masuk buku uang | Buat tarikan "Urunan kematian" → catat bayar per KK → laporan kas utama menampilkan baris berlabel nama tarikan; laporan tarikan menampilkan siapa sudah/belum bayar |
| T9 | Panel RW hanya kas, tidak melihat keuangan RT | Masuk sebagai Admin RW → menu Iuran tidak ada, menu Kas RW ada; coba buka data iuran/kas RT kesatuan yang sama lewat panel/RPC → ditolak/kosong; Superadmin tetap bisa melihat semua |
| T10 | Satu laporan kas utama dengan ringkasan di file | Download laporan kas → file berisi semua transaksi (iuran+tarikan+kas lain) urut tanggal dengan kolom masuk/keluar/saldo berjalan + baris ringkasan total masuk, total keluar, saldo akhir; angka ringkasan sama dengan Ringkasan web |
| T11 | Laporan iuran tersendiri tetap ada | Download/buka laporan iuran → per KK per bulan terlihat lunas/sebagian/belum + sisa tunggakan per KK; transaksi uangnya tetap muncul juga di laporan kas utama (tidak dobel hitung saldo) |
| T12 | Ringkasan & grafik dari sisa nyata | Ringkasan menampilkan saldo, persen lunas, total tunggakan (rupiah sisa), masuk/keluar bulan ini, grafik kas 6 bulan, daftar perlu diingatkan; ubah 1 pembayaran dinamis → semua angka ikut berubah konsisten |

## 3. Pengguna (hirarki 5 level — rincian lengkap di bagian 5)

1. L1 Superadmin — Masdan, pemilik web.
2. L2 Admin RW — Ketua RW / admin satu RW, membawahi beberapa RT.
3. L3 Admin RT — Ketua RT / admin satu RT.
4. L4 Pengurus — Sekretaris, Bendahara, Sie, dan jabatan lain sesuai peran yang ditentukan Admin RT/Admin RW.
5. L5 Warga — hanya halaman publik, tanpa masuk.

Aturan reset PIN per tier tetap dari v6.1 (bagian 8 dan UI 9 v6.1). Bendahara adalah jabatan L4 (atau dirangkap Admin RT/Admin RW); v7 tidak membuat level login baru untuk bendahara. Siapa yang boleh mencatat/mengubah/menghapus transaksi keuangan diatur di bagian 5 dan 10 v7 ini.

## 4. Lingkup

**Masuk (v8 tahap lokal — logika + preview, gerbang sendiri):**
- Model data keuangan baru di perangkat (localStorage): tagihan per bulan dengan nominal berversi, pembayaran per transaksi, alokasi ke bulan tertua, status lunas/sebagian/belum, sisa per KK dan per bulan (bagian 9A–9C).
- Panel RT: Ringkasan keuangan RT, Iuran (jalur tetap cepat + jalur dinamis + bayar sebagian bulan pilihan), Report Tunggakan, Tarikan Lain, Kas RT, Laporan Kas Utama, Pengaturan nominal + riwayat nominal + hutang lama + saldo awal (bagian 6).
- Panel RW: Ringkasan keuangan RW, Kas RW, Laporan Kas Utama RW. Tanpa Iuran, tanpa Report Tunggakan, tanpa Tarikan berbasis KK RT (tarikan RW bila ada dicatat sebagai kas masuk biasa berlabel — lihat pertanyaan gerbang Q3).
- Laporan iuran tersendiri + laporan kas utama + ekspor CSV bentuk baru + impor awal (saldo awal, hutang lama, kas lama) + peringatan sebelum impor CSV/data lama (bagian 8).
- Migrasi data lama v6.1 di perangkat ke model v7 tanpa menghilangkan riwayat lunas/kas yang sudah ada (bagian 9D), ditambah migrasi v7→v8 yang mengonversi tunggakan awal berbasis bulan menjadi hutang lama nominal + keterangan tanpa mengubah jumlah/tanggal pembayaran dan saldo kas (bagian 9D v8).
- Kartu Bayar iuran publik tetap; teks pengingat WA dihitung dari sisa nyata.

**Masuk (gerbang server Fase 2 — terpisah, TIDAK dimulai di tahap lokal v8):**
- Data operasional per kesatuan ke Supabase untuk keuangan: kolom wilayah per baris keuangan, RPC bertoken yang memeriksa peran + wilayah sesi, RLS/GRANT, kunci localStorage per kesatuan, migrasi data lokal RT 07/RW 13 (bagian 9E, meneruskan 9H v6.1). Cakupan urutan (publik dulu vs keuangan sekalian) tetap keputusan gerbang Masdan (Q5).

**Tidak masuk (jangan dibuat di v8 tahap lokal):**
- Otomatis perbarui Google Sheet dari transaksi web (pengembangan nanti sesudah Fase 2).
- Pembayaran online / payment gateway / cek mutasi bank otomatis (uang tetap di luar web, bendahara mencatat).
- Web keuangan terpisah dengan login sendiri (gagasan 19 Nov 2026 diparkir; v7 keuangan tetap di web ini sesuai rancangan dikunci 1 Des 2026).
- Menghapus Iuran/Kas dari web ini (dilarang; aturan 20 Nov 2026 tetap: jangan hapus tanpa instruksi hapus eksplisit — v7 justru membongkar logikanya di tempat).
- Deploy/database terpisah per RW (Arti B ditolak di v6).
- Mengganti id/slug wilayah lama, menghapus kredit Maliki Saputra, memasukkan data warga asli di luar trial (data contoh tetap fiktif).
- Semua yang tertulis di bagian 16 v6.1 (verifikasi email, reset lewat email, pendaftaran pengurus publik, dll.) tetap tidak dibuat.

## 5. Hirarki 5 level — fungsi, peran, dan batas (keuangan v8)

Ketentuan kesatuan, slug, pendaftaran, dan batas lintas RW dari PRD v6.1 bagian 5/5A tetap berlaku. Bagian ini hanya menetapkan batas keuangan v7.

### 5A. Kesatuan RW (tetap dari v6 — Arti A)
- 1 kesatuan = 1 RW + semua RT di bawahnya, 1 sistem pusat (1 deploy Cloudflare Pages + 1 proyek Supabase DB-web-rtrw), link publik per kesatuan `#/rw/<slug>`. Dashboard tidak bisa lintas RW; yang bisa lintas hanya Superadmin. Frontend publik kesatuan lain hanya menampilkan data publik (termasuk kartu Bayar iuran sebagai info), tidak pernah data KK/iuran/kas/log.
- Keuangan adalah data per wilayah pemiliknya: keuangan RT milik baris wilayah RT itu; keuangan RW milik baris wilayah RW itu. RT yatim (belum punya RW induk) tetap punya keuangan RT sendiri; saat RT yatim resmi masuk kesatuan, keuangan RT-nya tidak berpindah menjadi keuangan RW.

### L1 — Superadmin (Masdan, pemilik web)
- Melihat dan mengelola keuangan semua RT dan semua RW (lewat pemilih wilayah khusus Superadmin). Bisa mencatat/mengoreksi transaksi di wilayah yang dipilih, mengubah nominal, dan membaca semua laporan.
- Aksi Superadmin atas wilayah lain tercatat di log wilayah target (aturan v6.1 bagian 19 poin 9 tetap).

### L2 — Admin RW (Ketua RW / admin satu RW)
- Menu keuangan: Ringkasan RW, Kas RW, Laporan Kas Utama RW, Pengaturan (kartu awal + identitas RW; tanpa field nominal iuran RT). Judul formulir identitas dinamis: "Identitas RW" untuk sesi RW di semua kemunculan (judul halaman, judul formulir, toast, teks konfirmasi).
- TIDAK ada menu Iuran, Report Tunggakan, atau Tarikan per KK. TIDAK bisa membuka, membaca, atau mengubah iuran/kas RT mana pun — termasuk RT di bawah RW-nya sendiri. Penegakan bukan hanya sembunyi menu: di tahap lokal menu tidak dirender untuk peran ini; di gerbang server RPC menolak wilayah yang bukan milik sesi (bagian 9E).
- Ketua RW tetap bisa mengangkat pengurus untuk wilayah RW-nya sendiri (v6) dan memverifikasi RT yatim yang cocok (UI 6 v6.1). Pengurus RW (L4 wilayah RW) yang diangkatnya hanya bekerja di keuangan RW.

### L3 — Admin RT (Ketua RT / admin satu RT)
- Menu keuangan: Ringkasan RT, Iuran, Report Tunggakan, Tarikan Lain, Kas RT, Laporan Kas Utama RT, Pengaturan (nominal + riwayat nominal + cara bayar + saldo awal). Judul formulir identitas dinamis: "Identitas RT" untuk sesi RT di semua kemunculan (judul halaman, judul formulir, toast, teks konfirmasi).
- Hanya RT-nya sendiri. Tidak bisa melihat keuangan RT lain atau keuangan RW induknya. Bisa mengangkat pengurus RT-nya (termasuk Bendahara RT) dan menyetujui pengurus di RT-nya (aturan v6.1).

### L4 — Pengurus (Sekretaris, Bendahara, Sie, dan lain-lain)
- Pengurus wilayah RT: menu keuangan RT sama seperti Admin RT, sebatas wilayah RT tempat ia terdaftar. Pengurus wilayah RW: menu keuangan RW sama seperti Admin RW, sebatas RW-nya.
- v7 tidak membedakan hak catat per jabatan secara rinci (tetap di luar lingkup, seperti v6.1 bagian 16): semua pengurus wilayah itu bisa mencatat transaksi; penghapusan/koreksi transaksi mengikuti aturan bagian 10 (konfirmasi + log). Pembatasan khusus "hanya Bendahara yang boleh catat uang" adalah pertanyaan gerbang Q4 — bila Masdan menghendakinya, itu perubahan peran tersendiri.

### L5 — Warga (publik)
- Hanya halaman publik. Kartu Bayar iuran tetap tampil sebagai info: nominal berlaku, cara bayar (tunai/transfer), tombol Hubungi Bendahara (WA). Warga tidak melihat status lunas/tunggakan KK lain, saldo kas rinci, atau laporan keuangan di halaman publik. Warga membayar di luar web; bendahara yang mencatat.

## 6. Fitur / layar

### 6A. Fitur lama (tetap berfungsi, dari v6.1)
Semua fitur v6.1 bagian 6A dan 12 UI v6.1 tetap berfungsi, kecuali menu Iuran dan Kas RT yang dibongkar logikanya oleh v7 (bagian 6B di bawah menggantikan perilaku lama kedua menu itu). Kredit Maliki Saputra, warna/font bawaan, dan pola pencarian v6.1 (kotak cari di Iuran nama KK, Kas keterangan) tetap.

### 6B. Layar keuangan v8 — Panel RT

| # | Layar | Yang bisa dilakukan bendahara/pengurus RT | Catatan |
|---|---|---|---|
| RT-1 | Ringkasan RT | Melihat saldo kas RT, persen KK lunas bulan berjalan, total tunggakan (Rp sisa termasuk sisa hutang lama), masuk/keluar bulan ini, grafik kas 6 bulan, daftar perlu diingatkan (maks 5 + tombol Ingatkan WA), aksi cepat Catat iuran/Catat kas | Angka dari sisa nyata (bagian 8). Kartu KK/jiwa/agenda v6.1 tetap |
| RT-2 | Iuran — Per bulan (jalur tetap) | Pilih bulan, cari KK, saring Semua/Belum/Sebagian/Lunas, catat bayar penuh 1 bulan dengan 1 klik "Lunas", bayar sebagian khusus bulan pilihan lewat modal (jumlah + tanggal + pratinjau bulan itu saja; kelebihan di atas sisa bulan itu jadi kredit), batalkan dengan konfirmasi, salin daftar belum bayar untuk grup WA | Pengganti tombol Tandai lunas lama; di belakang layar membuat 1 pembayaran penuh (bagian 7). Bayar sebagian bulan pilihan memakai jalur bulan tujuan dan TIDAK menyentuh hutang lama |
| RT-3 | Iuran — Bayar dinamis | Pilih KK, input jumlah uang diterima + tanggal bayar + keterangan (opsional), lihat pratinjau alokasi sebelum simpan (hutang lama dilunasi paling dulu, lalu bulan tertua), simpan | Untuk menunggak/cicil/sebagian. Pratinjau wajib (anti salah alokasi) |
| RT-4 | Report Tunggakan (tersendiri) | Daftar KK menunggak urut sisa terbesar: bulan tertunggak, sudah dibayar, sisa Rp (termasuk sisa hutang lama), keterangan hutang lama bila ada, tombol Ingatkan WA (teks dari sisa nyata termasuk keterangan hutang lama), tombol Bayar dinamis langsung dari baris | Menu tersendiri (Q2 terjawab). Bukan sekadar saringan di RT-2 |
| RT-5 | Rekap Iuran | Tabel per KK × bulan (Lunas/Sebagian Rp/Belum), kolom sisa tunggakan termasuk sisa hutang lama, baris total terkumpul per bulan dari pembayaran nyata, ekspor CSV laporan iuran | Pengganti tab Rekap lama yang hanya ✓/– |
| RT-6 | Tarikan Lain | Buat tarikan (nama, nominal target per KK atau bebas, tanggal, keterangan), daftar tarikan, catat bayar per KK (penuh/sebagian bila nominal target ada), lihat siapa sudah/belum, tutup tarikan | Tiap pembayaran tarikan masuk laporan kas utama berlabel nama tarikan |
| RT-7 | Kas RT | Daftar transaksi kas RT (termasuk baris otomatis dari iuran/tarikan, ditandai sumbernya), catat transaksi manual masuk/keluar (jumlah, tanggal, kategori, keterangan wajib), ubah/hapus transaksi manual dengan konfirmasi + log, cari keterangan, saring masuk/keluar | Baris otomatis tidak diedit langsung; koreksi lewat pembayaran asalnya (bagian 9C) |
| RT-8 | Laporan Kas Utama RT | Tabel satu buku uang urut tanggal: tanggal, keterangan, kategori/sumber, masuk, keluar, saldo berjalan; saring periode (bulan/tahun/semua); ringkasan total masuk, total keluar, saldo akhir; ekspor CSV + cetak | Bentuk di bagian 8. Ini laporan uang utama RT |
| RT-9 | Pengaturan keuangan RT | Ubah nominal iuran (berlaku mulai bulan yang dipilih), lihat riwayat nominal, ubah cara bayar, isi saldo awal (sekali di awal / koreksi berlog), atur bulan mulai tagihan | Nominal contoh Rp50.000 dari data lama hanya contoh, bukan ketetapan v7 |
| RT-10 | Warga / Detail KK (turunan) | Lencana tunggakan menampilkan sisa Rp nyata termasuk sisa hutang lama (bukan bulan × nominal sekarang); detail KK menampilkan sisa + keterangan hutang lama dan riwayat pembayaran KK itu | Perubahan turunan, bukan menu baru |
| RT-11 | Tambah/Ubah KK (turunan) | Bagian "Hutang lama iuran (boleh kosong)": Nominal hutang lama (Rp) + Keterangan hutang lama (placeholder "tunggakan iuran selama 1 tahun", wajib bila nominal diisi) + teks pengingat "Isi total hutang lama dari buku manual. Rincian per bulan tidak perlu diisi di sini." Validasi: nominal >= 0; nominal > 0 tanpa keterangan ditolak pesan jelas. Isian lama "Bulan mulai ditagih" dan "Jumlah bulan nunggak awal" DIHAPUS dari UI | Agar KK yang sudah nunggak sebelum web dipakai bisa diinput lewat UI biasa tanpa rincian per bulan (Pilihan B) |

### 6C. Layar keuangan v8 — Panel RW

| # | Layar | Yang bisa dilakukan bendahara/pengurus RW | Catatan |
|---|---|---|---|
| RW-1 | Ringkasan RW | Melihat saldo kas RW, masuk/keluar bulan ini, grafik kas RW 6 bulan, aksi cepat Catat kas RW. Tanpa persen iuran, tanpa daftar tunggakan | Halaman RW v6.1 (kartu RT, verifikasi) tetap; ringkasan keuangan RW adalah bagian baru di panel RW |
| RW-2 | Kas RW | Sama seperti RT-7 tetapi hanya transaksi RW: catat manual masuk/keluar (jumlah, tanggal, kategori, keterangan wajib), cari, saring, ubah/hapus manual dengan konfirmasi + log | Tidak ada baris otomatis iuran. Tidak ada fitur setoran RT→RW khusus (keputusan Masdan 1 Des 2026 11:06 WIB, Q1 terjawab): isi kas terserah pengguna, web hanya fundamental sistem informasi; bila ada pembayaran RT ke RW, bendahara RT mencatatnya sebagai kas keluar biasa berketerangan pembayaran ke RW, dan bendahara RW mencatat kas masuknya sendiri bila ada |
| RW-3 | Laporan Kas Utama RW | Sama seperti RT-8 untuk buku uang RW: urut tanggal, masuk/keluar/saldo berjalan, ringkasan di file, ekspor CSV + cetak | Terpisah total dari laporan RT |
| RW-4 | Pengaturan RW | Kartu awal + identitas RW seperti v6.1; saldo awal kas RW | Tanpa field nominal iuran. Judul formulir identitas dinamis "Identitas RW" untuk sesi RW (semua kemunculan: judul halaman, judul formulir, toast, teks konfirmasi) |

Superadmin membuka layar RT atau RW sesuai wilayah yang dipilih di pemilih wilayah (khusus Superadmin). Judul layar dan laporan wajib menyebut wilayahnya (mis. "Kas RT 07 / RW 13" vs "Kas RW 13") agar tidak tertukar.

### 6D. Halaman publik (tetap)
- Kartu "Bayar iuran bulanan" tetap: nominal berlaku bulan berjalan per wilayah RT yang halamannya dibuka, teks tunai/transfer, tombol Hubungi Bendahara. Nominal yang tampil adalah nominal berlaku (bagian 9B), bukan nominal lama.
- Tidak ada status tunggakan, saldo, atau laporan keuangan di publik.

## 7. Alur bendahara (langkah demi langkah)

### 7A. Warga rajin — bayar tetap penuh (SOP)
1. Bendahara buka Iuran — Per bulan, pastikan bulan yang dipilih benar.
2. Cari nama KK, klik Lunas pada baris KK itu.
3. Sistem membuat 1 pembayaran sebesar nominal berlaku bulan itu, tanggal bayar = hari ini (bisa diubah sebelum simpan bila bendahara mencatat susulan — lihat Q6), mengalokasikan penuh ke bulan itu, dan membuat 1 baris masuk di laporan kas utama (kategori Iuran, keterangan berisi bulan + nama KK). Bayar per bulan/bulan tujuan TIDAK menyentuh hutang lama. Bayar sebagian khusus bulan pilihan (modal jumlah + tanggal + pratinjau bulan itu saja) memakai jalur bulan tujuan yang sama; kelebihan di atas sisa bulan itu jadi kredit (Q11), tidak dialihkan ke hutang lama atau bulan lain.
4. Status KK bulan itu menjadi Lunas. Ringkasan, Rekap, dan lencana Warga ikut berubah.
5. Batal lunas: klik lagi → konfirmasi → pembayaran itu dibatalkan, baris kas terkait ikut dibatalkan, status kembali Belum/Sebagian sesuai pembayaran lain yang masih ada. Semua tercatat di log.

### 7B. Warga menunggak — bayar dinamis dari jumlah
1. Bendahara buka Report Tunggakan atau Iuran — Bayar dinamis, pilih KK.
2. Sistem menampilkan rincian tagihan KK: sisa hutang lama + keterangannya (bila ada) dan per bulan nominal tagihan, sudah dibayar, sisa; total sisa di atas (termasuk sisa hutang lama).
3. Bendahara input jumlah uang diterima (contoh Rp35.000), tanggal bayar, keterangan opsional.
4. Sistem menampilkan pratinjau alokasi: uang dipakai melunasi hutang lama PALING DULU (bila masih ada sisa), lalu ke bulan tertua yang masih ada sisa sampai habis (contoh: bulan tertua lunas penuh, bulan berikut sebagian, bulan terakhir belum), sisa sesudah bayar ditampilkan.
5. Bendahara konfirmasi → 1 pembayaran tersimpan dengan rincian alokasinya, 1 baris masuk di laporan kas utama sebesar jumlah yang diterima (bukan nominal penuh), status per bulan diperbarui (Lunas/Sebagian/Belum).
6. Bayar sebagian dalam 1 bulan dan bayar 1 bulan dulu dari tunggakan 3 bulan adalah kasus khusus alur ini (jumlah = sebagian nominal 1 bulan, atau jumlah = nominal 1 bulan tertua).

### 7C. Tarikan lain
1. Bendahara buat tarikan: nama (contoh "Urunan kematian"), nominal target per KK (boleh kosong = bebas/sukarela), tanggal mulai, keterangan.
2. Daftar KK tampil dengan status tarikan itu: Belum/Sebagian/Lunas (bila ada target) atau jumlah terkumpul per KK (bila bebas).
3. Catat bayar per KK: input jumlah diterima → baris masuk laporan kas utama berlabel nama tarikan; status tarikan KK diperbarui.
4. Tutup tarikan: tarikan tidak menerima pembayaran baru, riwayatnya tetap terbaca. Tarikan yang sudah ditutup tidak dihapus.

### 7D. Kas manual (RT dan RW)
1. Bendahara buka Kas RT/Kas RW → Catat transaksi.
2. Pilih Masuk/Keluar, isi jumlah (>0), tanggal, kategori, keterangan (wajib). Kategori masuk/keluar memakai daftar yang ada ditambah label tarikan untuk baris tarikan; kategori baru bebas hanya lewat keterangan, bukan menambah daftar tetap tanpa revisi (Q7).
3. Simpan → baris tampil di Kas dan di Laporan Kas Utama wilayah itu; saldo dan grafik ikut berubah; log tercatat.
4. Ubah/hapus hanya untuk baris manual, selalu lewat konfirmasi dan tercatat di log. Baris otomatis (dari pembayaran iuran/tarikan) tidak diubah di Kas; koreksinya di pembayaran asalnya.

### 7E. Mulai memakai web (bendahara sudah punya laporan manual)
1. Isi saldo awal kas wilayah (1 baris saldo awal bertanggal mulai, berlog) — bukan mengarang riwayat transaksi lama.
2. Untuk tiap KK yang sudah menunggak: isi hutang lama lewat Tambah/Ubah KK bagian "Hutang lama iuran (boleh kosong)" — nominal rupiah total dari buku manual + keterangan (contoh "tunggakan iuran selama 1 tahun"). Teks pengingat di formulir: "Isi total hutang lama dari buku manual. Rincian per bulan tidak perlu diisi di sini." KK yang tidak diisi dianggap mulai ditagih dari bulan mulai wilayah / bulan KK dibuat, mana yang lebih akhir (bagian 9B); bulan mulai per KK yang lebih akhir dari bulan dasar tetap dihormati (hasil migrasi v8).
3. Sesudah itu bendahara mencatat transaksi baru lewat web; laporan lama di luar web tetap milik bendahara, web tidak mengimpornya kecuali lewat impor CSV kas yang formatnya sama (bagian 8).

### 7F. Laporan & unduh
1. Bendahara buka Laporan Kas Utama → pilih periode → periksa ringkasan di layar → Ekspor CSV (atau Cetak).
2. File yang diunduh adalah potret saat itu juga. Transaksi sesudah unduh tidak masuk file lama; unduh ulang untuk file terbaru. Teks bantuan ini wajib tampil di dekat tombol ekspor.
3. Laporan iuran diunduh terpisah dari Rekap/Report Tunggakan untuk keperluan menagih; uangnya tetap terbaca juga di laporan kas utama.

## 8. Laporan, CSV & Ringkasan

### 8A. Laporan kas utama (satu buku uang per wilayah)
- Isi: SEMUA transaksi uang wilayah itu — pembayaran iuran (tetap + dinamis), pembayaran tarikan, kas manual masuk/keluar, saldo awal. Tidak ada uang tercatat di luar buku ini.
- Kolom tampil & CSV: `tanggal, keterangan, kategori, masuk, keluar, saldo` (+ kolom bantu `sumber` di CSV: Iuran/Tarikan/Kas manual/Saldo awal, dan `ref` pembayaran bila ada, agar bisa ditelusur). Baris urut tanggal naik, lalu urutan catat untuk tanggal yang sama. Saldo berjalan dihitung dari saldo awal + akumulasi masuk − keluar.
- Ringkasan di dalam laporan (layar + file): saldo awal periode, total masuk periode, total keluar periode, saldo akhir. Di CSV ringkasan ditulis sebagai baris penutup yang jelas labelnya sesudah baris transaksi (bukan dicampur sebagai transaksi), agar bendahara tidak perlu menjumlah sendiri. Bentuk persis baris penutup (baris TOTAL vs blok ringkasan terpisah di bawah) ditetapkan saat Gerbang Desain/preview (Q8) — isinya wajib keempat angka itu.
- Saring periode tidak mengubah saldo awal hitungan: saldo berjalan selalu dari awal buku; ringkasan periode dihitung dari baris dalam periode + saldo sebelum periode.

### 8B. Laporan iuran tersendiri
- Isi: per KK per bulan tagihan — nominal tagihan bulan itu, sudah dibayar (akumulasi alokasi), sisa, status (Lunas/Sebagian/Belum), tanggal bayar terakhir. Kolom sisa total per KK (termasuk sisa hutang lama) + total tunggakan semua KK. Sisa hutang lama dan keterangannya tampil sebagai bagian dari laporan ini (bukan data terpisah).
- CSV laporan iuran: 1 baris per KK dengan kolom per bulan berisi sisa/status yang bisa dibaca manusia (bukan hanya "lunas <tanggal>" seperti sekarang), ditutup baris total terkumpul per bulan dari pembayaran nyata. Tambah 2 kolom `hutang_awal_sisa` + `hutang_awal_keterangan` (kolom, bukan baris terpisah, supaya 1 baris per KK tetap). `total_sisa_tunggakan` termasuk sisa hutang lama.
- Report Tunggakan adalah tampilan saring dari laporan ini (hanya KK bersisa > 0), bukan data terpisah.

### 8C. Ekspor/impor CSV
- Ekspor: Laporan Kas Utama (8A), Laporan Iuran (8B), Warga (tetap dari v6.1). Nama berkas menyebut wilayah + tanggal unduh agar file RT dan RW tidak tertukar.
- Impor: Impor CSV kas tetap (kolom tanggal, jenis/kategori, keterangan, jumlah) untuk membawa catatan lama bendahara sebagai baris manual; impor tidak membuat status lunas iuran (status hanya dari pembayaran tercatat). Impor warga tetap; hutang lama lewat impor warga adalah Q9 (bila tidak dibuat, hutang lama diisi per KK lewat UI). Peringatan sebelum impor CSV/data lama (impor warga, impor kas, pulihkan cadangan): konfirmasi bahwa file format lama bisa dobel hitung, bendahara wajib cek dulu, impor hanya jalan sesudah setuju.
- Cadangan JSON tetap berfungsi; format cadangan v8 harus bisa dibaca kembali oleh v8 (bagian 9D). Pulihkan cadangan termasuk dalam peringatan sebelum impor di atas.

### 8D. Dashboard Ringkasan & grafik
- RT: saldo kas RT (dari buku RT), persen KK lunas bulan berjalan (KK berstatus Lunas bulan itu ÷ total KK yang ditagih bulan itu), total tunggakan Rp (jumlah sisa semua KK termasuk sisa hutang lama), masuk/keluar bulan berjalan (dari buku RT), grafik kas 6 bulan (batang masuk/keluar + garis saldo akhir bulan, dari buku RT), daftar perlu diingatkan (KK bersisa > 0 termasuk hutang lama, urut sisa terbesar, teks WA dari sisa nyata).
- RW: saldo kas RW, masuk/keluar bulan berjalan, grafik kas RW 6 bulan — semua dari buku RW. Tanpa persen iuran dan tanpa daftar tunggakan.
- Semua angka Ringkasan harus sama dengan angka laporan pada periode yang sama. Bila beda, itu bug penghenti rilis (kriteria bagian 17).

## 9. Aturan data

### 9A. Entitas (tahap lokal)
- **Tagihan**: 1 baris logis per (KK, bulan) untuk iuran tetap. Nominalnya diambil dari riwayat nominal yang berlaku pada bulan itu (9B). Tagihan tidak disimpan sebagai uang; ia adalah kewajiban yang dihitung.
- **Pembayaran**: 1 transaksi uang dari 1 KK pada 1 tanggal, sebesar jumlah yang diterima, untuk 1 keperluan (iuran tetap / tarikan tertentu). Menyimpan rincian alokasi: daftar (bulan, jumlah dialokasikan) untuk iuran, atau (tarikan, jumlah) untuk tarikan. Alokasi ke hutang lama disimpan terpisah dari alokasi bulan pada field pembayaran `alokasiHutangLama` supaya bulan tagihan tidak tercampur kunci palsu. Pembayaran adalah sumber kebenaran status.
- **Hutang lama**: 1 baris hutang lama per KK: `kk.hutangAwalNominal` (angka rupiah >= 0) + `kk.hutangAwalKet` (teks, wajib bila nominal > 0). Bukan tagihan per bulan; sisa hutang lama = nominal − akumulasi `alokasiHutangLama` semua pembayaran KK itu.
- **Kas (buku uang)**: 1 baris per kejadian uang wilayah: pembayaran (masuk, terhubung ke pembayaran), kas manual (masuk/keluar), saldo awal (masuk pembuka). Setiap baris kas pembayaran terhubung 1-ke-1 ke pembayarannya (anti dobel, 9C).
- **Tarikan**: 1 kejadian tarikan per wilayah RT: nama, nominal target per KK (boleh kosong), tanggal mulai, status terbuka/ditutup.
- **Riwayat nominal**: daftar (berlaku mulai bulan, nominal) per wilayah RT. Nominal berlaku bulan X = baris riwayat terakhir yang mulai ≤ X.

### 9B. Tagihan, hutang lama & nominal
- Bulan tagihan KK = dari bulan mulai KK sampai bulan berjalan. Bulan mulai KK = yang paling akhir di antara: bulan mulai wilayah (pengaturan iuranMulai), bulan KK dibuat, dan bulan mulai per KK (`bulanMulai`) bila bulan itu lebih akhir dari bulan dasar (KK mulai ditagih belakangan; dihormati sebagai bulan mulai, tidak dikonversi — lihat migrasi 9D v8). Bulan-bulan pra-dasar tidak lagi menjadi tagihan per bulan di v8; hutang sebelum bulan dasar dicatat sebagai hutang lama nominal + keterangan.
- Hutang lama (Pilihan B): bendahara mengisi total nominal rupiah hutang sebelum web dipakai dari buku manual + keterangan (contoh "tunggakan iuran selama 1 tahun") lewat Tambah/Ubah KK bagian "Hutang lama iuran (boleh kosong)". Field: `kk.hutangAwalNominal` (angka rupiah >= 0) + `kk.hutangAwalKet` (teks, wajib bila nominal > 0). Satu baris hutang lama per KK. Isian lama "Bulan mulai ditagih" dan "Jumlah bulan nunggak awal" dihapus dari UI; field lama `bulanNunggakAwal` sesudah migrasi tidak dipakai lagi hitungan (field lama tidak dihapus dari data, hanya tidak dibaca). Validasi: nominal >= 0; nominal > 0 tanpa keterangan ditolak pesan jelas.
- Ubah nominal hanya menambah baris riwayat baru berlaku mulai bulan yang dipilih (tidak boleh berlaku surut mengubah tagihan yang sudah ada pembayaran alokasinya — bila bendahara memilih bulan surut yang sudah ada pembayaran, sistem menolak dan meminta bulan berikutnya; Q10).
- KK baru tanpa isian hutang lama tidak ditagih bulan sebelum ia dibuat (perilaku sekarang dipertahankan sebagai bawaan).

### 9C. Pembayaran, alokasi, sisa & anti hitung ganda
- Alokasi iuran dinamis (tanpa bulan tujuan): jumlah pembayaran dipakai melunasi hutang lama PALING DULU (maksimal sebesar sisa hutang lama, disimpan pada `alokasiHutangLama`), lalu berurutan ke bulan tertua yang masih bersisa > 0, tiap bulan maksimal sebesar sisa bulan itu, sampai uang habis. Bayar per bulan/bulan tujuan (termasuk bayar sebagian khusus bulan pilihan) TIDAK menyentuh hutang lama. Kelebihan uang sesudah hutang lama + semua tagihan sampai bulan berjalan lunas = titipan/kelebihan: tampil sebagai sisa negatif (lebih bayar) per KK dan otomatis dipakai untuk tagihan bulan berikutnya saat bulan itu tiba (Q11 tidak berubah). Kelebihan di atas sisa bulan pilihan pada bayar sebagian bulan pilihan jadi kredit dengan aturan yang sama.
- Status per (KK, bulan): Lunas bila alokasi = nominal tagihan; Sebagian bila 0 < alokasi < nominal; Belum bila alokasi = 0. Sisa per bulan = nominal − alokasi. Sisa hutang lama = `hutangAwalNominal` − akumulasi `alokasiHutangLama`. Sisa per KK = sisa hutang lama + jumlah sisa semua bulan tagihannya dikurangi kelebihan bila ada. Sisa hutang lama masuk total tunggakan di semua tempat: Report Tunggakan, Ringkasan (total tunggakan + Perlu diingatkan), Rekap sisa total, detail KK, teks WA, CSV iuran. Keterangan hutang lama tampil di Report, detail KK, teks WA, CSV.
- 1 pembayaran = tepat 1 baris kas masuk sebesar jumlah diterima. Membatalkan/mengoreksi pembayaran membatalkan/mengoreksi baris kasnya dalam langkah yang sama. Tidak ada jalan mencatat cicilan sebagai kas manual kategori Iuran tanpa pembayaran (jalan darurat lama yang berisiko dobel ditutup: kas manual kategori Iuran tanpa KK/pembayaran ditolak atau diarahkan ke Bayar dinamis — Q12).
- Koreksi pembayaran yang sudah dialokasikan: ubah jumlah/tanggal hanya lewat batal + catat ulang (riwayat alokasi lama tidak ditimpa diam-diam); semua tercatat di log. Hapus KK: pembayaran dan alokasinya ikut terhapus dari laporan iuran, baris kas terkait ikut dibatalkan, dengan konfirmasi yang menyebut akibatnya (menggantikan perilaku lama "transaksi kas tetap tersimpan" untuk baris iuran otomatis).
- Jumlah uang selalu bilangan bulat rupiah > 0. Tanggal bayar tidak boleh di masa depan melebihi hari ini tanpa konfirmasi (Q6).

### 9D. Migrasi data lama (v6.1 → v7, lalu v7 → v8, tahap lokal)
- Data lama per perangkat: `D.iuran[bulan][kkId] = tanggal` dan `D.kas[]` (termasuk baris otomatis ber-`ref` iuran). Migrasi berjalan sekali saat v7 pertama dibuka, di dalam `migrasi()` mengikuti urutan AGENTS repo (data.js → migrasi() → form → render → CSV), tanpa menghapus data pengguna.
- Tiap entri lunas lama menjadi 1 pembayaran penuh: jumlah = jumlah pada baris kas ber-`ref` pasangannya bila ada; bila baris kas pasangannya tidak ada, jumlah = nominal pengaturan saat migrasi dan ditandai "migrasi" di keterangan. Alokasi penuh ke bulan entri itu. Baris kas lama ber-`ref` menjadi baris kas pembayaran itu (tidak digandakan).
- Baris kas manual lama (tanpa ref) tetap sebagai kas manual. Riwayat nominal awal dibuat 1 baris: berlaku mulai bulan mulai wilayah, nominal = nominal pengaturan saat migrasi. `kk.dibuat` lama dipertahankan.
- Cadangan JSON lama (format v6.1) yang dipulihkan ke v7 harus melewati migrasi yang sama. Cadangan v7 tidak wajib bisa dibaca v6.1 (sekali jalan naik).
- Bila migrasi menemukan entri lunas tanpa KK (KK sudah dihapus di v6.1), entri itu dilewati dan dicatat di log migrasi lokal (tidak membuat KK hantu).
- Migrasi v7→v8 (`versiKeuangan` 7→8, sekali jalan, idempoten): KK yang punya `bulanMulai`/`bulanNunggakAwal` yang membuat tagihan mulai SEBELUM bulan dasar baru (yang lebih akhir di antara `iuranMulai` wilayah dan bulan KK dibuat) dikonversi: `hutangAwalNominal` = jumlah nominal riwayat per bulan-bulan pra-dasar itu; alokasi pembayaran lama yang menunjuk bulan pra-dasar dipindah jadi `alokasiHutangLama` pada pembayaran yang sama (pembayaran + baris kas TIDAK berubah jumlah/tanggal, saldo kas sama persis); `hutangAwalKet` = "Tunggakan awal (migrasi dari isian bulan)". `bulanMulai` yang LEBIH AKHIR dari bulan dasar (KK mulai ditagih belakangan) tetap dihormati sebagai bulan mulai, tidak dikonversi. `bulanNunggakAwal` sesudah migrasi tidak dipakai lagi hitungan (field lama tidak dihapus dari data, hanya tidak dibaca). Cadangan JSON format v7 yang dipulihkan ke v8 harus melewati migrasi yang sama. Cadangan v8 tidak wajib bisa dibaca v7 (sekali jalan naik).

### 9E. Gerbang server Fase 2 (terpisah — rancangan saja di v8, tidak dikerjakan di tahap lokal)
- Meneruskan PRD v6.1 bagian 9H: tabel operasional Supabase yang sekarang (`pengaturan, kk, anggota_kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat` — terverifikasi di supabase-schema.sql) belum punya kolom wilayah dan belum dipakai web untuk keuangan (web masih localStorage; sinkron hanya info/usaha/telp). Skema lama `iuran(bulan, kk_id, tgl_bayar, unique(bulan,kk_id))` dan `kas(tgl, jenis, kategori, ket, jumlah, ref)` TIDAK cukup untuk v7 (tidak ada jumlah terbayar, alokasi, tarikan, riwayat nominal, wilayah).
- Rancangan Fase 2 keuangan (untuk PRD/migrasi tersendiri di gerbangnya): kolom wilayah pemilik pada semua baris keuangan, tabel pembayaran + alokasi, tabel tarikan, tabel riwayat nominal, RPC bertoken per operasi keuangan yang memeriksa `_boleh_wilayah` + peran (Admin RW ditolak untuk wilayah RT), RLS/GRANT anon ditolak untuk keuangan, kunci localStorage per kesatuan + migrasi data lokal berlabel wilayah sesi pertama.
- Tidak ada SQL/RPC live yang diubah atas dasar PRD v8 tahap lokal. Berkas migrasi Fase 2 disiapkan dan diuji kering dulu, lalu berhenti di gerbang Masdan sebelum diterapkan (bagian 20). Rancangan Fase 2 kelak wajib membawa hutang lama (`hutangAwalNominal`/`hutangAwalKet`/`alokasiHutangLama`) sebagai bagian dari model pembayaran.

## 10. Aturan keamanan

Aturan keamanan v6.1 bagian 10 tetap berlaku. Tambahan keuangan v8:
- Semua teks pengguna (nama KK, keterangan transaksi, nama tarikan) di-escape dengan `e()` saat dirender (aturan repo). Angka rupiah diformat dari bilangan, bukan dari teks bebas.
- Aksi hapus/batal (pembayaran, transaksi manual, tarikan, KK) selalu lewat `konfirmasi()` dan tercatat di log histori wilayah (siapa, kapan, apa, jumlah). Log tidak bisa diubah peran wilayah (v6.1).
- Data keuangan tidak pernah tampil di halaman publik dan tidak pernah lintas wilayah di panel. Di tahap lokal pemisahan ditegakkan lewat menu per peran + data per perangkat; keterbatasan jujurnya ditulis di bagian 18 (perangkat yang sama dipakai bergantian oleh 2 wilayah bisa melihat data lokal wilayah lain sampai Fase 2 — sama seperti batas MVP v6.1).
- Tidak ada PIN, kode pemulihan, atau nomor WA asli di berkas uji/laporan. Data uji selalu fiktif.
- Nominal, jumlah pembayaran, dan saldo tidak boleh negatif lewat input biasa; kelebihan bayar hanya lewat aturan 9C.

## 11. Arah desain (tetap dari v3, diperbarui v6.1)

Tetap: warna bawaan template (utama #2c6e49, aksen #e2723b), font Nunito, radius 18px, token via `color-mix`, kontras AA terang & gelap, `prefers-reduced-motion`, layout HP nav bawah & desktop sidebar (DESIGN.md repo). Status baru "Sebagian" memakai token peringatan yang sudah ada (bukan warna mentah baru). Layar keuangan baru (Bayar dinamis, Report Tunggakan, Tarikan, Laporan Kas Utama, Kas RW) wajib lewat Gerbang Desain sebelum kode UI: UI UX Pro Max Langkah 2 (--design-system) → sistem desain + preview HTML + 1 layar emas dinilai Masdan → baru kode UI. Kritik Impeccable atas desain dulu, baru atas hasil kode.

## 12. Persyaratan

- Statis murni HTML/CSS/JS tanpa build tool/npm/framework (AGENTS repo). Berkas: index.html, tema.css/tema.js (jangan diisi hal lain), style.css, data.js, app.js, sw.js, supabase.js.
- Field baru mengikuti urutan repo: data.js → migrasi() → form → render → CSV. Jangan pernah menghapus data pengguna.
- Uji: buka index.html / index.html?demo di 1280px & ≤500px, terang & gelap, konsol bersih; `node --check app.js` lolos; uji logika mock node untuk alokasi/sisa/migrasi (pola qc-shot/uji-*-mock.js); QC visual screenshot 320/390/768/1280px dinilai proporsi/selera, nama berkas screenshot unik tiap kirim.
- Navigasi kode lewat codebase-memory-mcp (project home-hatch-workspace-web-rtrw-website-rt-main) sebelum membaca manual; index ulang sesudah perubahan struktur.
- Semua selector wajib PRD lama dan kredit Maliki Saputra dipertahankan. Mode demo tetap lokal murni dan tidak menyentuh Supabase.

## 13. Aturan akses data (gerbang privasi)

Tetap dari v6.1 bagian 13, ditambah:
- Laporan iuran, report tunggakan, tarikan per KK, dan laporan kas adalah data pengurus wilayah pemiliknya. Warga tidak mengaksesnya lewat publik. RW tidak mengakses keuangan RT dengan alasan apa pun di web (pemeriksaan RW di luar web).
- Ekspor CSV keuangan hanya dari panel wilayah pemiliknya (atau Superadmin untuk wilayah yang dipilih). Nama berkas ekspor menyebut wilayah agar tidak tertukar saat dibagikan.
- Teks pengingat WA hanya dikirim bendahara sendiri lewat tombol WA (web tidak mengirim WA otomatis); isinya dari sisa nyata KK itu saja.

## 14. Fakta yang boleh dipakai

- Rancangan dikunci Masdan 1 Des 2026 10:54 WIB dan persetujuan gerbang PRD v7 dulu 11:01 WIB (catatan MEMORY.md + LOG.md 1 Des 2026).
- Keadaan kode sekarang terverifikasi dari berkas final 1 Des 2026: model lunas biner `D.iuran[bulan][kkId]=tanggal`, `setLunas()` membuat kas nominal penuh ber-`ref`, CSV kas/iuran terpisah tanpa ringkasan, data keuangan localStorage per perangkat, menu Kas/Iuran tidak untuk admin_rw, skema Supabase operasional tanpa kolom wilayah (rincian bedah di WRITING-PLANS-V7.md).
- Contoh angka yang boleh dipakai sebagai contoh uji: total tunggakan Rp75.000 dibayar Rp35.000 sisa Rp40.000 (contoh Masdan); hutang lama 1 tahun 6×40rb + 6×50rb = Rp540.000 (kasus Masdan 1 Des 2026); nominal contoh data lama Rp50.000 (data.js/supabase-schema.sql) dan Rp25.000 (default migrasi app.js) — keduanya contoh lama, bukan ketetapan nominal v8.
- Wilayah trial: RT 07 RW 13, Kelurahan Pagelaran, Kecamatan Ciomas (STATUS.md). Nama lingkungan RT 07 sekarang Perumahan Nusa Indah (footer alamat sekretariat masih isian terpisah).

## 15. Larangan (penting)

- DILARANG mengubah kode, menerapkan SQL ke Supabase live, push GitHub, atau deploy atas dasar tahap dokumen ini. Tahap PRD v8 berhenti sesudah dokumen terverifikasi.
- DILARANG menghapus/menyembunyikan kredit Maliki Saputra (footer, komentar kepala berkas, LICENSE).
- DILARANG mengarang nominal, SOP, sumber kas, atau aturan setoran RT→RW di luar rancangan dikunci; yang belum diputuskan ditulis sebagai pertanyaan gerbang (bagian 19), bukan diputuskan diam-diam oleh pekerja.
- DILARANG membuat jalan pintas kas manual kategori Iuran tanpa pembayaran yang menghidupkan lagi risiko hitung ganda (9C).
- DILARANG menampilkan data keuangan wilayah lain di panel (termasuk lewat pemilih wilayah untuk non-Superadmin) dan DILARANG menaruh laporan keuangan di halaman publik.
- DILARANG menghapus PRD lama (v1–v7 disimpan) dan DILARANG menyentuh repo master-web-rtrw.

## 16. Yang TIDAK dibuat di v8 tahap lokal (eksplisit)

1. Otomatis perbarui Google Sheet / koneksi akun Google per wilayah (nanti sesudah Fase 2).
2. Pembayaran online, QRIS/payment gateway, baca mutasi bank, pengingat WA otomatis terjadwal.
3. Web keuangan terpisah / login bendahara tersendiri di luar PIN panel yang ada.
4. Batas hak catat per jabatan secara rinci (mis. hanya jabatan Bendahara) — kecuali Masdan memutuskan Q4.
5. Setoran RT→RW terhubung otomatis (1 klik membuat keluar RT + masuk RW) dan fitur setoran khusus apa pun — TIDAK dibuat (keputusan Masdan 1 Des 2026 11:06 WIB, Q1 terjawab): pembayaran RT ke RW bila ada cukup dicatat sebagai kas keluar biasa di RT dan kas masuk biasa di RW oleh bendahara masing-masing.
6. Bukti bayar foto per pembayaran, tanda tangan digital, kwitansi PDF resmi (boleh diusulkan sebagai revisi sesudah launching).
7. Denda/keterlambatan, bunga, atau potongan iuran (tidak ada di rancangan dikunci; jangan dikarang).
8. Verifikasi email, reset PIN lewat email, pendaftaran pengurus publik (tetap tidak dibuat dari v6.1).

## 17. Kriteria selesai

### 17A. Kriteria umum (lanjutan v6.1)
- Semua kriteria v6.1 bagian 17A tetap lolos (fitur lama, konsol bersih, rapi HP/laptop, kredit utuh, log tercatat).
- `node --check` lolos untuk app.js/data.js/sw.js yang berubah; uji mock node alokasi + migrasi lolos; QC visual 4 lebar dinilai reviewer segar.

### 17B. Kriteria selesai keuangan v8 (apa yang harus bisa diuji; poin 1–14 v7 tetap berlaku kecuali poin 6 diganti hutang lama, ditambah poin 15–20 v8)
1. Bayar tetap: catat lunas 1 KK 1 bulan → status Lunas, kas +nominal bulan itu, laporan kas utama +1 baris, Ringkasan persen naik. Batal → semua kembali.
2. Bayar dinamis contoh terkunci: KK nunggak 3 bulan total Rp75.000, bayar Rp35.000 → bulan tertua Lunas, bulan tengah Sebagian, bulan terakhir Belum, sisa Rp40.000 sama di Report Tunggakan, Rekap, detail KK, teks WA, dan total tunggakan Ringkasan; kas hanya +Rp35.000.
3. Bayar sebagian 1 bulan: bayar kurang dari nominal 1 bulan → status Sebagian dengan sisa benar; lunasi sisanya → status Lunas tanpa baris kas dobel.
4. Bayar 1 bulan dulu: bayar tepat nominal bulan tertua dari tunggakan 3 bulan → sisa 2 bulan.
5. Riwayat nominal: ubah nominal berlaku bulan depan → tunggakan bulan lama tidak berubah rupiahnya; tagihan bulan depan memakai nominal baru; kartu publik menampilkan nominal baru.
6. Hutang lama: KK baru diisi hutang lama nominal + keterangan → sisa hutang lama tampil di Report Tunggakan, Ringkasan, Rekap, detail KK, teks WA, dan CSV iuran (kolom hutang_awal_sisa + hutang_awal_keterangan, total_sisa_tunggakan termasuk hutang lama); KK baru tanpa isian tidak ditagih bulan sebelum dibuat; nominal > 0 tanpa keterangan ditolak; isian "Bulan mulai ditagih"/"Jumlah bulan nunggak awal" tidak ada lagi di UI.
7. Saldo awal: isi saldo awal → saldo Ringkasan dan saldo berjalan laporan mulai dari angka itu; saldo awal tidak dihitung sebagai pemasukan bulan berjalan di grafik.
8. Tarikan: buat tarikan, catat bayar 2 KK (1 penuh, 1 sebagian) → status tarikan benar; laporan kas utama menampilkan 2 baris berlabel tarikan; tutup tarikan → tidak bisa catat baru.
9. Kas RW: masuk Admin RW → tidak ada menu Iuran/Report/Tarikan; Kas RW bisa catat masuk/keluar; laporan RW terpisah; data RT tidak terlihat. Masuk Admin RT → tidak melihat kas RW.
10. Laporan kas utama: unduh CSV periode tertentu → semua transaksi wilayah itu ada (iuran+tarikan+manual), saldo berjalan benar per baris, ringkasan total masuk/keluar/saldo akhir sama dengan layar; file lama tidak berubah sesudah transaksi baru (unduh ulang berisi transaksi baru).
11. Laporan iuran: unduh/buka → per KK per bulan status + sisa benar; total terkumpul per bulan = jumlah pembayaran nyata bulan itu (bukan KK lunas × nominal sekarang).
12. Migrasi: data v6.1 contoh (lunas lama + kas manual lama) dibuka di v7 → status lunas lama tetap Lunas, saldo sama dengan sebelum migrasi, tidak ada baris kas dobel, cadangan JSON lama bisa dipulihkan.
13. Anti dobel: coba catat cicilan lewat Kas manual kategori Iuran → ditolak/diarahkan ke Bayar dinamis; batal pembayaran → baris kasnya ikut batal (saldo kembali).
14. Kelebihan bayar: bayar melebihi total sisa → perlakuan sesuai keputusan Q11 tampil jelas (lebih bayar tercatat / ditolak), tidak hilang diam-diam.
15. Hutang lama didahulukan bayar dinamis: KK hutang lama Rp540.000, bayar dinamis Rp200.000 → sisa hutang lama Rp340.000, tagihan bulanan belum tersentuh; kas hanya +Rp200.000 (1 baris, anti dobel).
16. Bayar sebagian bulan pilihan tidak menyentuh hutang lama: KK punya hutang lama + tagihan bulan berjalan, bayar sebagian khusus bulan pilihan lewat modal → hanya bulan itu yang berkurang (Sebagian/Lunas), sisa hutang lama tetap; kelebihan di atas sisa bulan itu jadi kredit.
17. Cicil bulan berjalan tetap: nominal Rp50.000, bayar Rp10.000 → sisa Rp40.000 status Sebagian; bulan berikut total sisa Rp90.000 (Rp40.000 + Rp50.000).
18. Migrasi v7→v8: data v7 dengan bulanNunggakAwal=3 (dan/atau bulanMulai pra-dasar) dibuka di v8 → hutangAwalNominal = jumlah nominal riwayat bulan pra-dasar, alokasi pra-dasar menjadi alokasiHutangLama, hutangAwalKet = "Tunggakan awal (migrasi dari isian bulan)", saldo kas sama persis dan sisa per KK sama dengan sebelum migrasi; bulanMulai lebih akhir dari bulan dasar tetap jadi bulan mulai (tidak dikonversi); migrasi dijalankan 2 kali hasilnya sama (idempoten).
19. Lebih bayar sesudah hutang lama lunas: bayar dinamis melebihi sisa hutang lama + semua tagihan → hutang lama lunas dulu, tagihan lunas, kelebihan jadi kredit Q11 (tidak hilang).
20. Regresi iuran berjalan: contoh terkunci 75/35/40 (tunggakan 3 bulan Rp75.000, bayar Rp35.000, sisa Rp40.000) tetap lolos sesudah perubahan v8; peringatan sebelum impor (warga/kas/cadangan) muncul dan impor hanya jalan sesudah setuju; judul identitas tampil "Identitas RT" di sesi RT dan "Identitas RW" di sesi RW di semua kemunculan.

### 17C. Hal yang harus diuji reviewer (segar)
- Reviewer bukan pekerja: baca diff, jalankan mock alokasi (termasuk contoh 75rb/35rb, sebagian, kelebihan, batal, hutang lama 540rb/200rb, bayar sebagian bulan pilihan, cicil 10rb/50rb), mock migrasi v6.1→v7 dan v7→v8 (saldo sama + sisa sama + idempoten), periksa angka Ringkasan = laporan (termasuk hutang lama), screenshot 320/390/768/1280 untuk Iuran, Bayar dinamis (pratinjau alokasi hutang lama dulu), Report Tunggakan, formulir KK hutang lama, Tarikan, Kas RT/RW, Laporan Kas Utama, Pengaturan nominal, peringatan impor, judul identitas RT/RW; nilai proporsi/selera + kontras terang/gelap; periksa peran admin_rw tidak melihat keuangan RT; periksa kredit utuh, tidak ada PIN/WA asli, tidak ada sentuhan live/push di tahap lokal.

## 18. Catatan jujur — batas tahap lokal v8

- Tahap lokal v8 masih menyimpan keuangan di localStorage per perangkat (satu kunci per perangkat sampai Fase 2). Dua pengurus di perangkat berbeda tidak otomatis melihat data yang sama; perangkat yang dipakai bergantian antar wilayah bisa membuka data lokal wilayah sebelumnya. Ini batas yang sama seperti MVP v6.1 dan hanya selesai di gerbang server Fase 2 — wajib ditulis di catatan rilis tahap lokal, bukan disembunyikan.
- Hutang lama adalah satu total dari buku manual bendahara; web tidak menyimpan rincian per bulan hutang lama. Warga yang mau rekonsiliasi rincian per bulan ditunjukkan buku manual bendahara (keputusan Pilihan B).
- File CSV unduhan adalah potret manual; tidak ada sinkron otomatis ke Sheet/Excel sesudah unduh.
- Web tidak memeriksa kebenaran sumber uang; keterangan/kategori adalah tulisan bendahara. Laporan yang rapi tidak membuktikan uangnya ada — pemeriksaan fisik tetap urusan pengurus/RW di luar web.
- Tanggal bayar adalah tanggal yang dicatat bendahara; sistem tidak tahu tanggal uang sebenarnya diterima bila bendahara mencatat susulan.

## 19. Yang masih perlu diputuskan (pertanyaan gerbang untuk Masdan)

Ditulis sebagai pertanyaan gerbang, bukan keputusan pekerja. Tahap lokal boleh jalan dengan asumsi kerja yang ditandai, tetapi gerbang yang ditandai "sebelum kode" harus dijawab sebelum tugas terkait dimulai. Keputusan v8 yang sudah terjawab (bukan pertanyaan lagi): hutang lama Pilihan B (Masdan 1 Des 2026 19:35 WIB) dan 4 usulan kecil (Masdan 19:37 WIB: bayar sebagian bulan pilihan, peringatan sebelum impor, teks pengingat formulir hutang lama, judul identitas dinamis) — semuanya sudah ditulis sebagai aturan di bagian terkait PRD v8 ini.

- Q1. TERJAWAB (Masdan 1 Des 2026 11:06 WIB): tidak ada fitur setoran RT→RW khusus. Isi kas terserah pengguna; web hanya menyiapkan fundamental sistem informasi. Masdan sendiri tidak tahu apakah selama ini ada setoran RT ke RW; seandainya ada, bendahara RT mencatatnya sebagai pengeluaran kas biasa berketerangan pembayaran ke RW, dan bendahara RW mencatat pemasukannya sendiri. Sesimpel itu. Alternatif catatan terhubung ditolak.
- Q2. Report Tunggakan jadi menu sendiri atau tab di dalam Iuran? Rancangan dikunci menyebut "report tersendiri"; bentuk menu/tab diputuskan di Gerbang Desain dengan preview. (Di Gerbang Desain.) TERJAWAB 1 Des 2026 11:33 WIB: Masdan menyetujui desain T7.1, Report Tunggakan jadi menu sendiri di panel RT.
- Q3. Tarikan di RW: apakah RW juga butuh fitur tarikan per KK, atau tarikan RW cukup dicatat sebagai kas masuk biasa? Rancangan dikunci hanya menyebut tarikan RT. Asumsi kerja: RW tanpa tarikan per KK. (Sebelum kode Tarikan.)
- Q4. Siapa yang boleh mencatat/mengoreksi uang: semua pengurus wilayah, atau hanya jabatan Bendahara + Admin wilayah? Asumsi kerja: semua pengurus wilayah (seperti sekarang), semua berlog. (Sebelum kode peran.)
- Q5. Cakupan Fase 2: keuangan sekalian ke server, atau data publik (info/usaha/telp) dulu seperti saran lama Budi di 9H v6.1? PRD v8 tahap lokal tidak menunggu jawaban ini; gerbang server menunggunya. (Di gerbang server.)
- Q6. Tanggal bayar boleh diisi mundur (catat susulan) dan bolehkah tanggal masa depan? Asumsi kerja: boleh mundur, masa depan ditolak. (Sebelum kode pembayaran.)
- Q7. Kategori kas: daftar tetap sekarang dipertahankan, atau bendahara boleh menambah kategori sendiri? Asumsi kerja: daftar tetap + label tarikan otomatis. (Di Gerbang Desain.) TERJAWAB 1 Des 2026 11:33 WIB: Masdan menyetujui desain T7.1, kategori dasar tetap + pengurus boleh tambah kategori sendiri + keterangan bebas wajib (termasuk insidentil seperti perbaikan jalan rusak).
- Q8. Bentuk ringkasan di CSV laporan kas utama: baris TOTAL penutup vs blok ringkasan terpisah di bawah tabel? Isi wajib sama (saldo awal periode, total masuk, total keluar, saldo akhir). (Di Gerbang Desain/preview CSV.) TERJAWAB 1 Des 2026 11:33 WIB: Masdan menyetujui desain T7.1, ringkasan CSV jadi blok terpisah di bawah tabel dengan judul RINGKASAN.
- Q9. Hutang lama lewat impor CSV warga (kolom tambahan nominal + keterangan) dibuat sekarang atau cukup per KK lewat UI? Asumsi kerja: UI per KK dulu, impor menyusul bila dibutuhkan. (Sebelum kode impor.)
- Q10. Ubah nominal berlaku surut: ditolak total bila bulan itu sudah ada pembayaran (asumsi PRD 9B), atau boleh dengan hitung ulang yang berlog? (Sebelum kode riwayat nominal.)
- Q11. Kelebihan bayar (bayar melebihi total sisa): disimpan sebagai lebih bayar untuk bulan berikut (asumsi 9C) atau ditolak/dikembalikan catatannya? (Sebelum kode pembayaran.)
- Q12. Kas manual kategori "Iuran" tanpa pembayaran: ditolak dan diarahkan ke Bayar dinamis (asumsi 9C), atau tetap boleh untuk kasus khusus dengan peringatan dobel? (Sebelum kode Kas.)

## 20. Langkah kerja (ikuti berurutan, jangan berhenti di tengah)

1. Baca seluruh PRD ini dan WRITING-PLANS-V8. Bila ada yang tidak jelas atau pertanyaan gerbang "sebelum kode" belum dijawab untuk tugasmu, tanyakan dulu ke koordinator. Jangan menebak.
2. Kerjakan tahap lokal per WRITING-PLANS-V8 (tugas kecil, tidak tumpang tindih, satu pekerja satu tugas; berkas sama jalan berurutan). Gerbang Desain wajib sebelum kode UI keuangan baru.
3. GERBANG BERHENTI: sebelum mengubah skema/RPC di Supabase live DB-web-rtrw (Fase 2), dan sebelum push ke GitHub / deploy Cloudflare, pekerja/koordinator BERHENTI dan lapor ke Budi dulu (push akan memunculkan kartu persetujuan untuk Masdan; Budi yang memberi tahu Masdan lebih dulu). SQL Fase 2 disiapkan sebagai berkas migrasi dan diuji kering dulu.
4. Setelah tiap tugas, jalankan lagi uji fitur + mock terkait. Bila ada yang rusak, kembalikan dulu sebelum lanjut.
5. QC visual wajib 320/390/768/1280px dinilai sendiri, nama berkas screenshot unik, kondisi browser ditulis (baru kosong vs browser Masdan berisi localStorage).
6. Cek kriteria bagian 17 (termasuk 17C), reviewer segar (bukan pekerja) untuk review akhir, lalu laporkan berkas yang diubah dan hasil uji ke Budi. Fase 2 hanya dimulai sesudah gerbang Fase 2; push hanya sesudah gerbang push.

## 21. Halaman Petunjuk Penggunaan (baru di v9)

Perubahan v8 → v9 (perintah kerja eksplisit Masdan 2 Des 2026 08:12 WIB): satu halaman dokumen baru di panel pengurus. Tidak ada perubahan logika keuangan, data, login, atau migrasi.

- **Tujuan:** catatan cara pakai web bagian uang untuk bendahara tinggal di dalam panel pengurus sebagai halaman "Petunjuk Penggunaan" (rute `#/panel/petunjuk`), bukan berkas terpisah, supaya bendahara membacanya di tempat yang sama dengan pekerjaannya.
- **Siapa bisa buka:** semua peran panel yang sudah login — Superadmin, Ketua/Admin RT, Ketua/Admin RW, dan pengurus biasa. Menu "Petunjuk" tidak membawa buku RT/RW, jadi tampil untuk sesi wilayah RT maupun RW. Halaman hanya bisa dibuka sesudah masuk panel (gerbang sesi panel yang sudah ada berlaku).
- **Halaman publik:** tidak punya menu atau tautan ke halaman ini. Warga tidak melihatnya.
- **Isi:** 8 topik persis dari `DRAF-CEKLIS-BENDAHARA-V8-2026-12-02.md` (di folder web-rtrw): (1) Urutan Awal, Jangan Dibalik; (2) Cara Isi Hutang Lama; (3) Cara Catat Bayaran Warga; (4) Bayar Setahun Dan Uang Sumbangan; (5) Cara Lihat Total Tunggakan Warga; (6) Cara Ingatkan Warga Lewat WA; (7) Kas, File CSV, Dan Impor File Lama; (8) Hal Yang Perlu Bendahara Tahu. Bahasa sehari-hari dengan subjek jelas (bendahara, warga), angka contoh tidak diubah, tidak ada aturan baru di luar draf itu.
- **Bentuk:** daftar topik yang bisa dibuka-tutup (accordion `<details>`) di dalam kartu panel, mengikuti pola router `#/panel/<menu>` dan `HAL.<id>` yang sudah ada; rapi di HP 320px; ikut token gaya panel dan mode gelap. Halaman statis: tidak ada field data baru, `data.js` dan `migrasi()` tidak berubah. Kredit Maliki Saputra tetap.
- **Kriteria selesai v9:** menu Petunjuk tampil untuk keempat peran panel (sesi RT dan RW) dan tidak tampil di halaman publik; halaman terbuka sesudah masuk panel; 8 topik tampil dan bisa dibuka-tutup dengan isi sama persis draf; `node --check` lolos; QC screenshot 320/390/768/1280px dinilai rapi tanpa scroll horizontal; cache service worker naik satu versi saat kode v9 tayang. Push/deploy tetap gerbang terpisah (bagian 20 poin 3).

## 22. Halaman perkenalan + alur daftar lewat tombol perkenalan (baru di v10)

Perubahan v9 → v10 (perintah kerja eksplisit Masdan 2 Des 2026 14:34 WIB): satu halaman awal perkenalan web untuk pengunjung yang membuka alamat utama, dengan PRD-nya sendiri (bab ini). Tidak ada perubahan logika keuangan, data, login, atau migrasi. Konsep Masdan: seperti web-umkm — wilayah yang baru mau daftar tidak melihat daftar wilayah lain; wilayah baru mulai dari data kosong, bukan data bersama.

- **Tujuan:** orang yang membuka alamat utama web (tanpa slug wilayah) melihat halaman perkenalan web dulu — web ini apa dan fitur apa saja — lalu bisa daftar wilayahnya lewat tombol di halaman itu. Halaman perkenalan adalah pintu masuk untuk RT/RW baru yang belum terdaftar.
- **Pemakai:** (1) pengunjung umum / calon pengurus RT/RW baru yang belum punya wilayah di web ini; (2) pengurus yang sudah terdaftar tetap masuk lewat tombol Masuk (halaman masuk yang sudah ada, tidak berubah); (3) warga wilayah yang sudah terdaftar tetap membuka halaman publik wilayahnya lewat slug wilayahnya.
- **Rute:** alamat utama tanpa slug (hash kosong atau `#/`) menampilkan halaman perkenalan (rute `perkenalan`, juga bisa dibuka langsung lewat `#/perkenalan`). Halaman publik wilayah tetap bisa dibuka lewat slug wilayahnya seperti sekarang (`#/?slug=<slug-wilayah>` / `#/?rw=<slug>`; halaman RW kesatuan tetap `#/rw/<slug>`). Mode demo (`?demo`) tetap menampilkan halaman publik RT contoh seperti sekarang, karena demo dipakai untuk presentasi dan latihan klik.
- **Isi halaman perkenalan (bahasa Indonesia sehari-hari, subjek jelas):**
  1. Judul + kalimat pembuka: web ini adalah web untuk RT dan RW — pengurus mencatat data warga dan uang warga di satu tempat, warga melihat pengumuman dan agenda wilayahnya.
  2. Fitur web (kartu per fitur, memakai komponen yang sudah ada): Data warga (KK dan anggota keluarga); Iuran (catatan bayar iuran tiap KK, siapa lunas siapa belum); Kas (catatan uang masuk dan keluar RT/RW); Pengumuman dan agenda (kabar untuk warga); Surat pengantar (warga minta surat lewat WA ke sekretaris); Usaha warga (daftar usaha warga lingkungan); Nomor telepon penting.
  3. Cara daftar singkat (langkah bernomor): (1) Ketua RT atau Ketua RW klik tombol Daftar; (2) Ketua isi formulir pendaftaran wilayah (nomor RT/RW, kelurahan, kecamatan, kota/kabupaten, nama dan nomor WA Ketua); (3) alamat web wilayah (slug) terbentuk dari isian itu (format bab 23: dimulai dari kota); (4) pendaftaran menunggu persetujuan Superadmin (Masdan); (5) sesudah disetujui, Ketua menerima PIN sementara dan bisa masuk panel wilayahnya sendiri.
  4. Tombol utama "Daftar" (label jelas, mis. "Daftarkan wilayah RT/RW") menuju halaman pendaftaran wilayah yang sudah ada (`#/daftar-wilayah`). Formulir pendaftaran tidak diubah di v10.
  5. Tombol "Masuk" untuk pengurus yang sudah terdaftar menuju halaman masuk yang sudah ada (`#/masuk`). Tombol Pengurus di kepala halaman tetap ada seperti sekarang.
- **Alur sampai slug + PIN (tetap, tidak diubah v10 bab 22):** pengunjung klik Daftar di halaman perkenalan → formulir `#/daftar-wilayah` → isi kolom → slug terbentuk dari isian (format bab 23: kota-kecamatan-kelurahan-rwNN untuk RW, kota-kecamatan-kelurahan-rwNN-rtNN untuk RT) → kirim → pendaftaran berstatus menunggu → Superadmin (Masdan) menyetujui di Kelola Wilayah (atau Ketua RW untuk RT di bawahnya, aturan v6) → wilayah aktif + Ketua menerima PIN sementara (wajib ganti PIN saat pertama masuk) → Ketua masuk panel lewat alamat web + slug wilayahnya. Wilayah baru mulai dari data kosong: pengurus wilayah itu mengisi data warganya sendiri dari awal.
- **Yang tidak dibuat di v10:** perubahan formulir pendaftaran wilayah; perubahan halaman masuk dan dropdown wilayah di halaman masuk (usulan menyembunyikan daftar wilayah lain di dropdown adalah pekerjaan terpisah, menunggu perintah Masdan); perubahan slug wilayah lama; halaman publik per wilayah baru; perubahan logika keuangan/login/data.js; push/deploy (gerbang terpisah, bagian 20 poin 3).
- **Bentuk:** halaman publik statis mengikuti pola `HALPUB` dan komponen yang sudah ada (`.kartu`, `.btn`, ikon `ik()`), token gaya dan mode gelap yang sama; rapi di HP 320px; tidak ada field data baru; `data.js` dan `migrasi()` tidak berubah. Kredit Maliki Saputra tetap.
- **Kriteria selesai v10:** alamat utama tanpa slug menampilkan halaman perkenalan (bukan halaman publik RT 07); halaman publik RT 07 tetap terbuka lewat slug wilayahnya; tombol Daftar di halaman perkenalan membuka formulir `#/daftar-wilayah`; tombol Masuk membuka `#/masuk`; mode demo tetap menampilkan halaman publik contoh; halaman panel dan keuangan tidak berubah perilakunya; `node --check` lolos; QC screenshot 320/390/768/1280px dinilai rapi tanpa scroll horizontal; cache service worker naik satu versi saat kode v10 tayang. Push/deploy tetap gerbang terpisah (bagian 20 poin 3).

## 23. Format slug baru dimulai dari kota + kartu wilayah satu kesatuan (baru di v10, perintah Masdan 2 Des 2026 14:45 WIB)

Perubahan sesudah bab 22 (perintah kerja eksplisit Masdan 2 Des 2026 14:45 WIB): dua hal — (A) format slug wilayah baru dimulai dari KOTA, dan (B) kartu RW + semua RT satu kesatuan tampil di halaman utama publik tiap wilayah. Tidak ada perubahan logika keuangan, login, atau data.js.

### 23A. Format slug baru

- **Alasan Masdan:** nama kelurahan dan kecamatan bisa mirip atau sama antarwilayah di kota yang berbeda, jadi slug dimulai dari kota supaya alamat tiap wilayah tetap unik dan terbaca urut dari wilayah besar ke kecil.
- **Urutan slug baru:** `kota-kecamatan-kelurahan-rwNN` untuk RW dan `kota-kecamatan-kelurahan-rwNN-rtNN` untuk RT. Contoh terkunci Masdan: RW 13 Pagelaran, Ciomas, Bogor → `bogor-ciomas-pagelaran-rw13`; RT 07 di bawah RW 13 itu → `bogor-ciomas-pagelaran-rw13-rt07`.
- **Segmen kosong dilewati** (pola lama dipertahankan): kota kosong → segmen kota tidak ditulis; kecamatan kosong → segmen kecamatan tidak ditulis; RT tanpa RW induk terpilih dan tanpa nomor RW diketik → segmen `rwNN` tidak ditulis (slug RT menjadi `kota-kecamatan-kelurahan-rtNN`). Kelurahan tetap wajib diisi (validasi lama tidak berubah). Nomor tetap di-pad 2 digit (7 → 07) dan teks tetap dinormalisasi huruf kecil + tanda hubung lewat helper server `_kunci_teks` / `_nomor_norm` yang sudah ada.
- **Slug dibuat di server** seperti sekarang: RPC `public.daftar_wilayah_pengurus` (parameter `p_kota` sudah ada). Formula baru disiapkan sebagai berkas migrasi `migrasi-v10-slug.sql` (create or replace fungsi yang sama, jalur klaim/bentrok dipertahankan persis, `v_id := v_slug`) dan disalin ke `supabase-schema.sql` supaya skema acuan sinkron. Berkas SQL itu TIDAK dijalankan ke database live di pekerjaan ini — penerapan ke live tetap gerbang terpisah (bagian 20 poin 3). Slug format baru baru berlaku untuk pendaftaran yang masuk sesudah SQL diterapkan live.
- **Pratinjau di web** (`slugDariIsian()` di formulir `#/daftar-wilayah`) mengikuti formula baru yang sama persis dengan server, memakai isian kota (`f.kota`) yang sudah ada di formulir; teks pratinjau menyebut kota, kecamatan, dan kelurahan. Web tetap tidak mengirim slug — server yang membuat slug.
- **Slug lama tetap berlaku (grandfather):** baris wilayah lama tidak diubah (slug = id lama, contoh `rt07-rw13-pagelaran`, `rw13-pagelaran`, `rw12-pagelaran`). Pencocokan slug tetap menerima slug ATAU id lama (`wilayah_dari_slug` dan pencocokan klien `w.slug === slug || w.id === slug`), jadi tautan lama tetap membuka halaman wilayah yang benar selama baris lama tidak diubah.

### 23B. Kartu wilayah satu kesatuan di halaman utama publik tiap wilayah

- **Tempat:** halaman utama publik tiap wilayah (halaman publik yang dibuka lewat slug wilayah, `#/?slug=<slug-wilayah>`), di bawah bagian "Yang bisa Anda lakukan".
- **Isi:** kartu RW induk + kartu semua RT aktif dalam satu kesatuan yang sama (RT yang `rw_induk_id`-nya sama dengan RW itu; bila halaman yang dibuka adalah halaman RW, kesatuannya adalah RW itu sendiri + semua RT aktif di bawahnya). Wilayah tidak aktif (menunggu/nonaktif) tidak ditampilkan.
- **Isi tiap kartu:** lencana RT/RW, nama wilayah (nama lingkungan bila terisi, kalau kosong "RT 07 — Kel. Pagelaran"), nama Ketua, kecamatan/kota, dan alamat slug wilayah itu. Kartu wilayah yang sedang dibuka ditandai "Wilayah ini". Semua teks pengguna di-escape dengan `e()`.
- **Klik kartu** membuka halaman publik wilayah itu lewat slugnya: kartu RT membuka `#/?slug=<slug-rt>` (pola `?slug=` yang sudah dipakai `slugPublikDariUrl`), kartu RW membuka halaman RW kesatuan `#/rw/<slug-rw>` yang sudah ada.
- **RT yatim** (RT aktif yang belum punya RW induk): bagian ini menampilkan kartu RT itu sendiri saja, tanpa mengarang RW induk. (Keputusan pekerja, dicatat di sini: satu kartu jujur lebih baik daripada bagian kosong atau kesatuan karangan.)
- **Bentuk:** memakai komponen kartu yang sudah ada (`.kartu`, `.info-kartu`, `.grid-2`, `.lencana`, `.btn`) tanpa CSS baru besar; rapi di HP 320px dan mode gelap; tidak ada field data baru; `data.js` dan `migrasi()` tidak berubah. Kredit Maliki Saputra tetap.
- **Data:** dari daftar wilayah aktif yang sudah dimuat klien (`daftarWilayah`). Bila daftar wilayah gagal dimuat (offline/server belum diperbarui), bagian ini tidak tampil dan halaman publik tetap tampil seperti sebelumnya — halaman tidak pernah kosong atau error.

### 23C. Kriteria selesai bab 23

1. Pratinjau slug di formulir pendaftaran menghasilkan format baru: isian kota Bogor, kecamatan Ciomas, kelurahan Pagelaran, RW 13 → `bogor-ciomas-pagelaran-rw13`; RT 07 dengan RW induk 13 → `bogor-ciomas-pagelaran-rw13-rt07`; kota kosong → segmen kota dilewati.
2. Berkas `migrasi-v10-slug.sql` ada dan memuat formula yang sama persis dengan pratinjau klien (termasuk segmen kosong dilewati dan jalur klaim/bentrok utuh); `supabase-schema.sql` sinkron dengan komentar v10; tidak ada baris wilayah lama yang diubah oleh berkas itu; SQL belum diterapkan live (gerbang terpisah).
3. Halaman publik wilayah menampilkan kartu RW induk + semua RT aktif satu kesatuan; klik kartu RT membuka halaman publik RT itu lewat `?slug=`; klik kartu RW membuka halaman RW kesatuan; slug lama (contoh `rt07-rw13-pagelaran`) tetap membuka halaman wilayah yang benar.
4. `node --check` lolos untuk app.js/data.js/sw.js; QC screenshot 320/390/768/1280px dinilai rapi tanpa scroll horizontal; cache service worker naik satu versi (v34 → v35) saat kode ini tayang. Push/deploy dan penerapan SQL live tetap gerbang terpisah (bagian 20 poin 3).

## 24. Batch betulkan 4 hal sebelum push v10 (baru di v10, perintah Masdan 4 Des 2026 07:32 WIB)

Perubahan sesudah bab 23 (perintah kerja eksplisit Masdan 4 Des 2026 07:32 WIB "Oke kerjakan", sesudah Laporan Awal Batch Betulkan 4 Hal 3 Des 2026): empat perbaikan kecil dalam satu batch lokal, sesudah Masdan menilai hasil batch ini baru push atas perintah Masdan. Bab 1–23 tidak diubah isinya. Tidak ada perubahan logika keuangan, login/sesi, skema data, atau SQL. Tidak ada field data baru. Kredit Maliki Saputra tetap. Push/deploy tetap gerbang terpisah (bagian 20 poin 3); batch ini dikerjakan dan diuji di lokal saja.

### 24A. Web Asli mulai kosong

- **Aturan lama:** HP baru yang membuka Web Asli (tanpa `?demo`) tanpa data tersimpan langsung diisi data contoh (`muat()` memanggil `buatDataContoh()` bila `localStorage` kosong atau tanpa `pengaturan`). Itu tidak sesuai maksud Masdan: Web Asli harus mulai kosong, hanya Web Demo (`?demo`) yang berisi data contoh.
- **Aturan baru:** mode demo tetap `buatDataContoh()`; mode asli tanpa data tersimpan (mentah null / tanpa `pengaturan`) mulai dari data kosong yang aman lewat `migrasi({})` — `migrasi()` sudah memberi bawaan (pengurus/kk/kas/info/surat/usaha kosong, nomor telepon penting nasional bawaan, pengaturan bawaan). Data lama yang sudah tersimpan di `localStorage` (punya `pengaturan`) tidak berubah jalurnya sama sekali — data bendahara yang sudah ada tidak hilang dan tidak tertimpa.
- **Halaman publik dengan data kosong:** judul wilayah dan menu tetap tampil; pengumuman, agenda, dan usaha tampil keadaan kosong yang wajar (tulisan "Belum ada …") tanpa error. Galeri berasal dari konfigurasi `GAMBAR` di `data.js` (bukan data wilayah), jadi galeri tetap tampil dari konfigurasi — `data.js` tidak diubah untuk galeri; mengganti foto galeri tetap pekerjaan terpisah atas perintah Masdan.

### 24B. Tulisan KK di halaman Petunjuk

- **Tulisan lama** (topik "Cara Isi Hutang Lama") bilang bendahara memilih Tambah KK atau Ubah KK. Itu salah pembagian tugas.
- **Tulisan baru:** Ketua RT buat KK dulu di menu Warga; bendahara membuka KK itu lewat Ubah KK, lalu mengisi hutang lama di bagian Hutang lama iuran. Topik Petunjuk lain tidak diubah.

### 24C. Formulir daftar wilayah tanpa daftar RW lain

- **Aturan Masdan (2 Des 2026):** pendaftar wilayah baru tidak boleh melihat daftar dan nama wilayah lain saat pertama mendaftar; wilayah baru mulai dari data kosong, bukan data bersama.
- **Perubahan:** pilihan RW induk berbentuk daftar (dropdown) RW terdaftar di formulir `#/daftar-wilayah` dihapus. RT baru hanya mengetik nomor RW induknya sendiri (satu input nomor, label jelas "Nomor RW induk"). Pratinjau slug memakai nomor ketikan itu saja. Pengiriman ke RPC `daftar_wilayah_pengurus` tetap kompatibel dengan tanda tangan RPC yang ada tanpa mengubah SQL: `p_rw_induk_id` dikirim kosong (null) dan nomor ketikan dikirim lewat `p_rw_nomor_diminta` seperti jalur ketik yang sudah ada. Logika tampil/sembunyi wadah RW induk menurut jenis wilayah tetap jalan.
- **Tidak diubah:** halaman masuk pengurus (`#/masuk`) tetap memilih wilayah (pengurus lama sudah terdaftar, tidak perlu hafal slug). Pemberitahuan RT calon (`rtCalon`) untuk pendaftar RW di luar cakupan batch ini — tidak dihapus, tidak diubah; dicatat sebagai catatan untuk keputusan Masdan berikutnya.

### 24D. Kepala halaman perkenalan umum

- **Keadaan lama:** kepala halaman (header merek) di halaman perkenalan masih bermerek RT 07 / RW 13 dari tema kerangka lama (`TEMA.nama` di `tema.js`).
- **Aturan baru:** hanya saat rute perkenalan, kepala halaman menampilkan tulisan umum web RT/RW tanpa nama wilayah tertentu (merek "Web RT/RW", sub "Layanan warga"). Halaman publik wilayah dan halaman lain tetap memakai nama wilayah/tema seperti sekarang. Perubahan terkecil di `render()`; `index.html` dan `tema.js` tidak diubah.

### 24E. Kriteria selesai bab 24

1. Browser bersih (localStorage kosong) membuka Web Asli tanpa `?demo`: halaman publik tampil tanpa data contoh (tidak ada nama KK contoh dan pengumuman contoh), tanpa pageerror; screenshot 320/390/768/1280px dinilai rapi tanpa scroll horizontal.
2. Mode `?demo` tetap berisi data contoh.
3. Data lama yang sudah tersimpan di `localStorage` tetap terbaca di mode asli, tidak tertimpa kosong.
4. Halaman Petunjuk menampilkan tulisan KK yang benar (Ketua RT buat KK, bendahara Ubah KK); kalimat lama tidak ada lagi.
5. Formulir `#/daftar-wilayah`: tidak ada pilihan daftar RW dan tidak ada nama RW terdaftar yang tampil; input nomor RW induk tampil; pratinjau slug tetap terbentuk dari ketikan (contoh `bogor-ciomas-pagelaran-rw13-rt07`).
6. Halaman perkenalan: kepala tidak bertuliskan RT 07 / RW 13; halaman publik wilayah tetap bernama wilayahnya.
7. `node --check` lolos untuk app.js/data.js/sw.js; cache service worker naik satu versi (v35 → v36). Push/deploy dan penerapan SQL live tetap gerbang terpisah (bagian 20 poin 3).

## 25. Revisi usaha: link usaha, pendaftaran usaha publik + kode verifikasi, 3 daftar panel, tambah link web (baru di v11, perintah Masdan 4 Des 2026 08:41 WIB)

Perubahan v10 → v11 (perintah kerja eksplisit Masdan 4 Des 2026 08:41 WIB, sesudah alur dikumpulkan dan disetujui Masdan 4 Des 2026 08:10–08:39 WIB): pemilik usaha bisa mendaftarkan usahanya sendiri dari halaman publik, pengurus memverifikasi pemilik usaha lewat kode WhatsApp, pengurus menyetujui atau menolak pendaftaran itu di panel, dan usaha yang sudah tampil bisa ditambahi link web usaha (web UMKM). Bab 1–24 tidak diubah isinya. Tidak ada perubahan logika keuangan, login/PIN, slug, atau data KK (data KK hanya dibaca untuk keterangan cocok). Kredit Maliki Saputra tetap. Push/deploy dan penerapan SQL live tetap gerbang terpisah (bagian 20 poin 3); revisi ini dikerjakan dan diuji di lokal saja.

### 25A. Kolom Link usaha

- **Field baru:** `usaha.link` (teks, bawaan kosong). Urutan repo tetap: `data.js` → `migrasi()` → form → render → CSV. CSV usaha tidak ada di web ini (ekspor CSV yang ada hanya warga, kas, dan iuran), jadi tidak ada perubahan CSV untuk field ini.
- **Form panel:** formulir Tambah/Ubah usaha di panel pengurus (`formUsaha`) tambah satu kolom "Link usaha (opsional)". Kolom ini boleh kosong. Link yang diketik tanpa `https://` di depannya dilengkapi web menjadi `https://…` supaya tombolnya membuka alamat yang benar.
- **Formulir publik:** formulir pendaftaran usaha publik (25C) juga punya kolom link usaha yang boleh kosong.
- **Data lama:** usaha lama yang belum punya field `link` diberi bawaan kosong oleh `migrasi()`; tidak ada data pengguna yang dihapus.

### 25B. Tombol menu di kartu usaha publik

- Bila `usaha.link` terisi, kartu usaha publik menampilkan tombol besar "Lihat Menu & Harga" yang membuka link itu di tab baru. Untuk jenis usaha "Jasa", tulisan tombolnya "Lihat Layanan & Harga". Di sebelah tombol besar itu ada tombol kecil "Chat WA" yang membuka WhatsApp usaha.
- Bila link kosong, kartu usaha hanya menampilkan tombol "Chat WA" seperti sekarang.
- Tombol Chat WA memakai nomor WA usaha (`usaha.wa`), bukan nomor WA pendaftar (25F).

### 25C. Tiga tombol di halaman publik list usaha + halaman Daftar Usaha

- Halaman publik list usaha (`#/usaha`) tambah 3 tombol di atas daftar usaha: "Daftarkan Usaha" (membuka halaman `#/daftar-usaha`), "Buat Web Usaha" (membuka web UMKM, 25G), dan "Tambahkan Link Web" (membuka halaman `#/tambah-link-usaha`, 25H). Tiga tombol ini beda tugas dan namanya tidak ditukar (dikunci Masdan 4 Des 2026 08:28 WIB).
- **Halaman `#/daftar-usaha`** berisi formulir publik: nama usaha (wajib), nama pemilik (wajib), nomor WA pendaftar (wajib, untuk verifikasi kode), nomor WA usaha (wajib, yang tampil di kartu), jenis usaha (pilihan dari daftar jenis yang sudah ada), alamat (wajib), jam buka (opsional), keterangan (opsional), dan link usaha (opsional).
- **Kirim formulir:** isian tersimpan sebagai satu baris pendaftaran usaha (`D.pendaftaranUsaha`) berstatus `menunggu_kode`, lengkap dengan kode sekali pakai 6 digit yang dibuat web dan disimpan di baris pendaftaran itu. Kode tidak pernah tampil di halaman publik. Usaha belum tampil di list usaha.
- **Bagian "Sudah Terima Kode?"** ada di bawah formulir yang sama. Warga mengisi nomor WA pendaftar + kode yang diterima dari pengurus lewat WhatsApp. Web mencocokkan nomor WA + kode itu dengan baris pendaftaran yang tersimpan. Bila cocok, web menampilkan ringkasan formulir yang sudah diisi warga itu dan tombol "Kirim untuk Diverifikasi"; warga mengklik tombol itu dan status pendaftaran berubah menjadi `menunggu_persetujuan`. Bila kode salah, web menampilkan pesan yang jelas dan status tidak berubah. Warga tidak mengisi ulang formulir (dikunci Masdan 4 Des 2026 08:37 WIB).
- **Cara kode sampai ke warga (dikoreksi Masdan 4 Des 2026 08:32 WIB):** web tidak bisa mengirim WhatsApp sendiri. Pengurus membuka daftar Permintaan Kode di panel, mengklik tombol Kirim Kode, WhatsApp pengurus terbuka ke nomor WA pendaftar dengan kode sudah terisi, pengurus mengetuk kirim, lalu warga mengisi kode itu di bagian "Sudah Terima Kode?".

### 25D. Tiga daftar di panel pengurus menu Usaha

Menu Usaha di panel pengurus tambah 3 daftar di atas daftar usaha aktif:

1. **Permintaan Kode** — pendaftaran usaha baru berstatus `menunggu_kode`. Pengurus melihat data pendaftaran, kode 6 digitnya, dan keterangan cocok KK (25E). Tombol "Kirim Kode" membuka WhatsApp pengurus ke nomor WA pendaftar dengan teks berisi kode itu (pola tautan wa.me yang sudah ada di web ini).
2. **Persetujuan** — pendaftaran usaha baru berstatus `menunggu_persetujuan` (warga sudah mengisi kode yang benar). Tombol "Setujui" membuat satu baris usaha aktif dari data pendaftaran dan mengubah status pendaftaran menjadi `disetujui`. Tombol "Tolak" mengubah status pendaftaran menjadi `ditolak`. Kedua aksi lewat dialog konfirmasi yang sudah ada dan tercatat di log histori lewat pola log yang sudah ada (`catatLog`).
3. **Tambah Link** — permintaan tambah link web (25H) berstatus `menunggu_kode` (dengan kode + tombol Kirim Kode) dan berstatus `menunggu_persetujuan` (dengan tombol Setujui/Tolak). Setujui memasang link baru ke usaha yang dimaksud; Tolak mengubah status permintaan menjadi `ditolak`. Aksi Setujui/Tolak lewat konfirmasi dan tercatat di log.

### 25E. Keterangan cocok KK

- Web mencocokkan nama pemilik dan nomor WA pendaftar dengan data KK yang sudah ada (`D.kk`): nama pemilik dicocokkan dengan nama kepala KK dan nama anggota KK, nomor WA pendaftar dicocokkan dengan nomor WA KK.
- Di daftar panel tampil tulisan "Cocok dengan data KK: <nama>" bila cocok, atau "Tidak ditemukan di data KK" bila tidak cocok. Keterangan ini hanya bahan pertimbangan pengurus; web tidak menyetujui atau menolak pendaftaran secara otomatis.
- Web hanya membaca data KK untuk keterangan ini. Data KK tidak diubah oleh revisi ini.

### 25F. Nomor WA pendaftar tidak tampil di publik

- Nomor WA pendaftar hanya dipakai untuk verifikasi kode dan hanya terlihat pengurus di panel. Nomor WA pendaftar tidak pernah tampil di halaman publik.
- Nomor WA usaha adalah nomor yang tampil di kartu usaha publik dan dipakai tombol Chat WA. Nomor WA usaha boleh berbeda dari nomor WA pendaftar.

### 25G. Tombol Buat Web Usaha

- Tombol "Buat Web Usaha" membuka konstanta `URL_WEB_UMKM` yang ditaruh di `data.js` dekat konfigurasi lain supaya mudah diganti: `https://web-umkm-1o1.pages.dev/`. Tautan dibuka di tab baru.
- Pemilik usaha yang belum punya link web membuat web usahanya di web UMKM itu, lalu menaruh linknya lewat tombol "Tambahkan Link Web" (25H).

### 25H. Halaman Tambahkan Link Web

- **Halaman `#/tambah-link-usaha`** berisi formulir: nama usaha, nomor WA pendaftar, dan link web UMKM.
- **Kirim formulir:** web mencari usaha aktif dengan nama yang cocok (tidak membedakan huruf besar/kecil). Bila tidak ketemu, web menampilkan pesan yang jelas dan tidak menyimpan apa pun. Bila ketemu, web menyimpan satu baris pendaftaran jenis `tambah_link` yang menunjuk usaha itu, berstatus `menunggu_kode`, lengkap dengan kode 6 digit.
- Bagian "Sudah Terima Kode?" di halaman ini sama seperti 25C: kode cocok → ringkasan + tombol "Kirim untuk Diverifikasi" → status `menunggu_persetujuan`. Pengurus menyetujui di daftar Tambah Link panel (25D) dan link baru terpasang ke usaha itu, sehingga tombol Lihat Menu & Harga tampil di kartu usaha (25B).

### 25I. Aturan data, migrasi, dan demo

- **Entitas baru:** `D.pendaftaranUsaha` (daftar baris pendaftaran). Satu baris berisi: id, jenis pendaftaran (`usaha_baru` atau `tambah_link`), usahaId (khusus tambah_link), nama usaha, nama pemilik, nomor WA pendaftar, nomor WA usaha, jenis usaha, alamat, jam, keterangan, link, status (`menunggu_kode` / `menunggu_persetujuan` / `disetujui` / `ditolak`), kode 6 digit, dan tanggal dibuat.
- **Migrasi:** `migrasi()` memberi bawaan `pendaftaranUsaha` kosong dan `usaha.link` kosong untuk data lama, tanpa menghapus data pengguna.
- **Demo:** mode demo (`?demo`) tetap lokal murni di kunci demo dan tidak menyentuh Supabase; pendaftaran usaha di demo tersimpan lokal sama seperti data demo lain.
- **Tahap lokal:** pendaftaran usaha tahap ini tersimpan di perangkat (localStorage) sama seperti data operasional lain sampai Fase 2. Berkas rancangan server `migrasi-v11-usaha.sql` (tabel pendaftaran_usaha + kolom link pada tabel usaha) disiapkan sebagai rancangan Fase 2 dan TIDAK diterapkan ke database live di revisi ini.

### 25J. Yang tidak dibuat di v11

1. Pengiriman WhatsApp otomatis dari web (web tidak bisa; kode dikirim pengurus sendiri lewat tombol Kirim Kode).
2. Persetujuan otomatis dari keterangan cocok KK (pengurus tetap memutuskan Setujui/Tolak).
3. Penerapan SQL ke Supabase live, push GitHub, atau deploy (gerbang terpisah, bagian 20 poin 3).
4. Perubahan logika keuangan, login/PIN, slug wilayah, dan data KK.
5. Ekspor CSV usaha (tidak ada di web ini; tidak dibuat di revisi ini).

### 25K. Kriteria selesai v11

1. Formulir Tambah/Ubah usaha di panel dan formulir pendaftaran publik punya kolom Link usaha yang boleh kosong; usaha lama tanpa field link tetap tampil normal sesudah migrasi.
2. Kartu usaha publik berlink menampilkan tombol besar "Lihat Menu & Harga" (jenis Jasa: "Lihat Layanan & Harga") yang membuka link di tab baru, dengan tombol kecil Chat WA di sebelahnya; kartu tanpa link hanya menampilkan Chat WA.
3. Halaman `#/usaha` menampilkan 3 tombol Daftarkan Usaha, Buat Web Usaha, dan Tambahkan Link Web di atas daftar. Buat Web Usaha membuka `URL_WEB_UMKM` di tab baru.
4. Alur daftar usaha utuh bisa diuji klik lokal: warga isi formulir `#/daftar-usaha` → pendaftaran tersimpan `menunggu_kode` dan usaha belum tampil → pengurus melihat kode di daftar Permintaan Kode panel → warga isi kode benar di "Sudah Terima Kode?" → ringkasan tampil → Kirim untuk Diverifikasi → status `menunggu_persetujuan` → pengurus Setujui → usaha tampil di list publik. Kode salah menampilkan pesan jelas dan status tidak berubah.
5. Panel menu Usaha menampilkan 3 daftar (Permintaan Kode, Persetujuan, Tambah Link) di atas daftar usaha aktif, lengkap dengan kode, keterangan cocok KK ("Cocok dengan data KK: <nama>" / "Tidak ditemukan di data KK"), dan tombol Kirim Kode / Setujui / Tolak. Tolak mengubah status menjadi `ditolak` dan usaha tidak tampil.
6. Alur tambah link utuh bisa diuji klik lokal: pemilik isi `#/tambah-link-usaha` untuk usaha aktif yang namanya cocok → kode → persetujuan panel → tombol Lihat Menu & Harga tampil di kartu usaha itu. Nama usaha yang tidak ketemu menampilkan pesan jelas.
7. Nomor WA pendaftar tidak tampil di halaman publik mana pun; tombol Chat WA di kartu memakai nomor WA usaha.
8. `node --check` lolos untuk app.js/data.js/sw.js; uji klik lokal Playwright lolos untuk alur 4 dan 6; QC screenshot 320/390/768/1280px halaman list usaha publik, formulir daftar, dan panel 3 daftar dinilai rapi tanpa scroll horizontal; cache service worker naik satu versi (v36 → v37). Push/deploy dan penerapan SQL live tetap gerbang terpisah (bagian 20 poin 3).
