# PRD · Ubah template Website RT/RW: Warga, Iuran, Kas & Surat "portal-rtrw"

Versi 12 · 4 Des 2026 · Revisi dari PRD Versi 11, 4 Des 2026 (tersimpan sebagai PRD-v11.md; PRD v10 di PRD-v10.md, PRD v9 di PRD-v9.md, PRD v8 di PRD-v8.md, PRD v7 di PRD-v7.md, PRD v6.1 di PRD-v6.1.md, PRD v6 di PRD-v6.md, PRD v1 di PRD-v1.md, PRD v2 di PRD.md, PRD v3 di PRD-v3.md, PRD v4 di PRD-v4.md, PRD v5 di PRD-v5.md) atas perintah kerja Fase 2 Masdan (gerbang server yang sudah ditetapkan sejak PRD v6.1 bagian 9H dan PRD v8 bagian 9E): pindahkan data operasional dari localStorage per perangkat ke Supabase per kesatuan wilayah, supaya data satu wilayah sama di semua perangkat pengurus wilayah itu dan tidak tercampur dengan wilayah lain. Semua isi PRD v11 tetap berlaku; tambahan v12 adalah bab 26 di akhir dokumen ini (Fase 2: data operasional per kesatuan di Supabase). PRD v11 disimpan, tidak dihapus dan tidak diubah.

Yang TIDAK berubah dari v11: logika keuangan v7/v8 terkunci (tagihan, pembayaran, alokasi hutang lama paling dulu, kredit per sumber, tarikan, riwayat nominal, satu buku kas, ringkasan dari sisa nyata), hirarki 5 level dan batas panel RT/RW, slug kota (bab 23), halaman perkenalan (bab 22/24), revisi usaha v11 (bab 25), warna/font/kredit Maliki Saputra, deploy Cloudflare Pages + Supabase DB-web-rtrw akun kujang. Fase 2 hanya mengganti TEMPAT SIMPAN data operasional (dari localStorage per perangkat menjadi Supabase per wilayah); tidak ada rumus, alur bendahara, atau tampilan yang diubah oleh bab 26.

---

## 26. Fase 2: data operasional per kesatuan di Supabase (baru di v12)

### 26A. Tujuan dan ukuran berhasil

1. Tujuan: data operasional tiap wilayah (warga/KK, keuangan, info, usaha, surat, pengaturan wilayah) tersimpan di Supabase dan terpisah per wilayah, sehingga bendahara/pengurus wilayah yang sama melihat data yang sama dari perangkat mana pun, dan pengurus wilayah lain tidak bisa membaca atau mengubah data itu.
2. Ukuran berhasil (bisa dicek): pengurus wilayah A masuk dari 2 perangkat berbeda melihat data wilayah A yang sama; token sesi wilayah B ditolak/kosong saat mencoba membaca data wilayah A lewat RPC; warga publik hanya melihat info, usaha aktif, dan nomor telepon penting wilayah yang halamannya dibuka; pendaftaran usaha publik masuk ke daftar pengurus wilayah itu saja; data localStorage lama RT 07/RW 13 berpindah sekali jalan tanpa dobel dan saldo kas sesudah pindah sama persis dengan sebelum pindah.

### 26B. Keadaan live yang menjadi titik awal (terverifikasi 4 Des 2026)

1. Tabel public yang sudah ada: `pengaturan, pengurus, kk, anggota_kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat, wilayah, log_riwayat, sesi`. Tabel operasional (`kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat, pengaturan`) masih kosong (0 baris) dan belum punya kolom `wilayah_id`; `usaha` belum punya kolom `link`; tabel `pendaftaran_usaha` belum ada.
2. Wilayah aktif live ada 3: `rt07-rw13-pagelaran`, `rw12-pagelaran`, `rw13-pagelaran`. Pengurus live 3 baris, sesi 3 baris, log_riwayat 52 baris. Data ini TIDAK boleh diubah atau dihapus oleh migrasi Fase 2.
3. Policy anon live hanya: SELECT `info`, SELECT `usaha`, SELECT `telp_penting`, SELECT `wilayah` status aktif. Tidak ada policy tulis anon. `supabase.js` masih memakai anon key placeholder sehingga sinkron tabel publik dari web masih nonaktif; panel memakai RPC bertoken `p_token` lewat `sbRpc` di `app.js`.
4. Pola sesi yang sudah ada dan WAJIB diikuti: tabel `sesi` (token disimpan sebagai hash SHA-256, berlaku 8 jam), helper internal `_sesi_valid(p_token)` yang mengembalikan `(pengurus_id, peran, wilayah_id)`, dan `_boleh_wilayah(p_peran, p_wilayah_sesi, p_wilayah_target)`. Semua RPC admin memakai `p_token` sebagai parameter pertama, `SECURITY DEFINER`, peran selalu diambil dari baris sesi, dan `GRANT EXECUTE` ke anon hanya supaya PostgREST bisa memanggil RPC — pengaman ada di dalam fungsi.

### 26C. Tabel per kesatuan (kolom wilayah pemilik)

Prinsip: setiap baris data operasional milik tepat 1 wilayah. Kolom pemiliknya bernama `wilayah_id` (text, berisi id/slug baris `wilayah`, mengikuti pola `pengurus.wilayah_id` yang sudah ada tanpa foreign key supaya slug lama tetap cocok).

| Tabel | Kolom wilayah | Catatan Fase 2 |
|---|---|---|
| `kk` | `wilayah_id` baru | Tambah juga `hutang_awal_nominal` (integer, bawaan 0), `hutang_awal_ket` (text, bawaan kosong), `bulan_mulai` (text `YYYY-MM`, boleh kosong) dari model v8 (`kk.hutangAwalNominal/hutangAwalKet/bulanMulai`) |
| `anggota_kk` | lewat `kk` | Tidak punya `wilayah_id` sendiri; akses selalu lewat `kk_id` ke `kk.wilayah_id` |
| `iuran` | `wilayah_id` baru | Tabel lama dipertahankan, tidak dihapus. Sumber kebenaran status iuran v7/v8 adalah `pembayaran`; peta `D.iuran` di web adalah turunan (`sinkronIuranLama`) dan tidak ditulis sebagai sumber utama di Fase 2 |
| `kas` | `wilayah_id` baru | Tambah `wilayah` (buku logis `rt`/`rw` dari `kas.wilayah` lokal, bawaan `rt`) dan `pembayaran_id` (penghubung 1-ke-1 ke `pembayaran`, dari `kas.pembayaranId`) |
| `pembayaran` (baru) | `wilayah_id` wajib | Model v7/v8: `kk_id, jenis (iuran/tarikan), tarikan_id, jumlah, tgl, ket, alokasi (jsonb daftar {bulan,jumlah}), alokasi_hutang_lama, kredit, wilayah (rt/rw), kas_id, ref, batal, sumber, dibuat` |
| `tarikan` (baru) | `wilayah_id` wajib | `nama, target_per_kk (boleh kosong), tgl_mulai, status (terbuka/ditutup), ket, wilayah (rt/rw)` |
| `riwayat_nominal` (baru) | `wilayah_id` wajib | `berlaku (YYYY-MM), nominal`, unik per (`wilayah_id`, `berlaku`) |
| `info` | `wilayah_id` baru | Publik per wilayah |
| `usaha` | `wilayah_id` baru | Tambah `link` (text, bawaan kosong, dari `migrasi-v11-usaha.sql` bab 25A) |
| `telp_penting` | `wilayah_id` baru | Publik per wilayah; nomor nasional bawaan tetap diisi web bila wilayah belum punya baris sendiri (keputusan kode, bukan data server) |
| `surat` | `wilayah_id` baru | Data pengurus wilayah pemiliknya |
| `nomor_surat` | `wilayah_id` baru | 1 baris per wilayah; `id` baris = `wilayah_id` (menggantikan baris tunggal `utama` untuk data baru) |
| `pengaturan` | `wilayah_id` baru | 1 baris per wilayah; `id` baris = `wilayah_id` untuk data baru. Tambah `kategori_tambahan` (jsonb, bawaan `[]`) untuk `D.kategoriTambahan` lokal. Kolom `pin` lama tidak dipakai Fase 2 (PIN pengurus tetap di `pengurus.pin_hash`) dan tidak dikembalikan ke publik |
| `pendaftaran_usaha` (baru) | `wilayah_id` WAJIB | Dari `migrasi-v11-usaha.sql` + `wilayah_id` wajib: `jenis_pendaftaran (usaha_baru/tambah_link), usaha_id, nama, pemilik, wa_pendaftar, wa, jenis, alamat, jam, ket, link, status, kode, dibuat` |
| `data_wilayah_meta` (baru) | `wilayah_id` kunci | Penanda versi data per wilayah untuk anti-timpa: `versi, diperbarui_pada, diperbarui_oleh` |
| `migrasi_lokal_log` (baru) | `wilayah_id` | Catatan migrasi localStorage sekali jalan anti-dobel: `kunci_migrasi, pengurus_id, waktu, ringkasan (jsonb)`, unik per (`wilayah_id`, `kunci_migrasi`) |

Aturan kolom: migrasi memakai `ADD COLUMN IF NOT EXISTS` dan `CREATE TABLE IF NOT EXISTS` supaya aman dijalankan ulang. Tidak ada tabel/kolom lama yang di-DROP. Baris lama tabel operasional berjumlah 0 sehingga tidak ada backfill data; `wilayah_id` dibiarkan boleh kosong di tingkat kolom pada migrasi pertama (RPC selalu mengisinya), dan pengetatan menjadi `NOT NULL` adalah langkah lanjutan sesudah data nyata terverifikasi per wilayah.

### 26D. Helper cakupan data: `_boleh_data_wilayah` (baru, beda dari `_boleh_wilayah`)

1. `_boleh_wilayah` yang sudah ada mengizinkan Admin RW mengelola RT di bawahnya (untuk urusan wilayah/pengurus). Helper itu TIDAK boleh dipakai untuk data operasional, karena PRD v8 melarang Admin RW membaca keuangan RT dengan alasan apa pun.
2. Fase 2 menambah helper internal baru `_boleh_data_wilayah(p_peran, p_wilayah_sesi, p_wilayah_target)`: `superadmin` boleh semua wilayah; `admin_rt`, `admin_rw`, dan `pengurus` hanya boleh wilayahnya sendiri (`p_wilayah_target = p_wilayah_sesi`); peran lain ditolak. Helper ini tidak diberi GRANT ke siapa pun, sama seperti helper sesi lain.
3. Semua RPC data operasional Fase 2 memeriksa `_sesi_valid(p_token)` lalu `_boleh_data_wilayah(...)`. Token tidak valid, kadaluarsa, atau wilayah tidak cocok menghasilkan kosong/`false`/exception `token sesi tidak valid` mengikuti pola RPC yang sudah ada — tidak pernah data wilayah lain.

### 26E. RPC bertoken untuk baca/tulis data operasional per wilayah

Bentuk data yang dipertukarkan adalah satu potret JSON per wilayah dengan kunci yang sama persis dengan objek `D` di `app.js` (`pengaturan, kk` dengan `anggota` bersarang, `pembayaran, tarikan, riwayatNominal, kas, info, usaha, telpPenting, surat, nomorSurat, kategoriTambahan`), supaya logika keuangan v7/v8 di web tidak berubah — web hanya mengganti sumber `muat()`/`simpan()`.

| RPC | Parameter | Kembalian | Aturan |
|---|---|---|---|
| `baca_data_wilayah` | `p_token text, p_wilayah_id text` | `jsonb` berisi `{versi, data}` | Token + `_boleh_data_wilayah` wajib. `data` adalah potret `D` wilayah itu; wilayah tanpa data mengembalikan potret kosong yang aman + `versi` 0 |
| `simpan_data_wilayah` | `p_token text, p_wilayah_id text, p_data jsonb, p_versi integer` | `integer` (versi baru) | Token + `_boleh_data_wilayah` wajib. Menulis ulang baris operasional wilayah itu dari `p_data` dalam 1 transaksi (upsert per `id`, baris wilayah itu yang tidak ada di potret dihapus). `p_versi` wajib sama dengan versi server; bila beda, exception `data berubah di perangkat lain` supaya tidak saling menimpa diam-diam |
| `migrasi_data_lokal` | `p_token text, p_wilayah_id text, p_data jsonb, p_kunci_migrasi text` | `jsonb` berisi `{status, versi, jumlah}` | Migrasi localStorage sekali jalan (26H). `status` = `baru` bila data ditulis, `sudah` bila kunci yang sama sudah pernah dimigrasikan (tanpa menulis ulang) |

Catatan untuk pekerja kode: `D.iuran` tidak dikirim sebagai sumber utama; web menurunkan `D.iuran` dari `pembayaran` lewat `sinkronIuranLama` seperti sekarang. `D.logMigrasi` dan mode demo tetap lokal. `D.pengurus` lokal (daftar nama/jabatan/WA untuk tampilan) tidak dimigrasikan sebagai data operasional — pengurus server tetap di tabel `pengurus` lewat RPC auth yang sudah ada; tampilan kontak pengurus publik memakai data server itu.

### 26F. Akses anon (publik) per wilayah

1. Anon hanya boleh membaca data yang memang tampil publik, dan hanya untuk wilayah yang halamannya dibuka: `info` wilayah itu, `usaha` wilayah itu yang `aktif = true`, `telp_penting` wilayah itu, dan identitas publik wilayah dari `pengaturan` (tanpa `pin`).
2. RPC publik `baca_publik_wilayah(p_wilayah_id text)` mengembalikan `jsonb` `{info, usaha, telpPenting, pengaturan}` dengan saringan wilayah di server. Ini jalur utama halaman publik Fase 2.
3. Policy SELECT anon lama atas `info`/`telp_penting` dipertahankan (isinya memang publik), policy `usaha` diperketat menjadi hanya baris `aktif = true`. Tidak ada policy SELECT anon untuk `kk, anggota_kk, iuran, kas, pembayaran, tarikan, riwayat_nominal, surat, nomor_surat, pengaturan, pendaftaran_usaha, data_wilayah_meta, migrasi_lokal_log` — anon ditolak untuk keuangan dan data warga (deny by default).
4. Anon tidak punya INSERT/UPDATE/DELETE langsung ke tabel mana pun. Satu-satunya tulis anon adalah lewat RPC pendaftaran usaha publik (26G).

### 26G. Pendaftaran usaha publik di server (meneruskan bab 25)

Alur bab 25 tidak berubah; yang berubah hanya tempat simpan (dari `D.pendaftaranUsaha` per perangkat menjadi tabel `pendaftaran_usaha` per wilayah). Kode 6 digit dibuat di server, disimpan di baris pendaftaran, dan tidak pernah bisa dibaca anon.

| RPC | Parameter | Kembalian | Aturan |
|---|---|---|---|
| `daftar_usaha_publik` | `p_wilayah_id text, p_jenis_pendaftaran text, p_usaha_id text, p_nama text, p_pemilik text, p_wa_pendaftar text, p_wa text, p_jenis text, p_alamat text, p_jam text, p_ket text, p_link text` | `text` (id pendaftaran) | Anon. Wilayah wajib ada dan aktif. `usaha_baru`: simpan baris status `menunggu_kode`. `tambah_link`: `p_usaha_id` wajib menunjuk usaha aktif di wilayah itu, bila tidak ketemu exception. Kode 6 digit dibuat server |
| `cocok_kode_usaha` | `p_wilayah_id text, p_wa_pendaftar text, p_kode text` | `jsonb` ringkasan pendaftaran atau `null` | Anon. Cocok hanya bila nomor WA pendaftar + kode sama persis dan status `menunggu_kode`. Kembalian tidak memuat kode. Kode salah mengembalikan `null` dan status tidak berubah |
| `kirim_verifikasi_usaha` | `p_id text, p_wa_pendaftar text, p_kode text` | `boolean` | Anon. Bila WA + kode cocok dan status `menunggu_kode`, status menjadi `menunggu_persetujuan` dan kode dikosongkan (sekali pakai). Bila tidak cocok `false` |
| `daftar_pendaftaran_usaha` | `p_token text, p_wilayah_id text` | daftar baris `pendaftaran_usaha` | Bertoken + `_boleh_data_wilayah`. Untuk 3 daftar panel (Permintaan Kode, Persetujuan, Tambah Link) termasuk kode dan WA pendaftar yang hanya boleh dilihat pengurus wilayah itu |
| `setujui_pendaftaran_usaha` | `p_token text, p_id text` | `text` (id usaha) | Bertoken + `_boleh_data_wilayah` atas wilayah pendaftaran. Hanya status `menunggu_persetujuan`. `usaha_baru` membuat 1 baris `usaha` aktif; `tambah_link` memasang `link` ke usaha yang ditunjuk. Status pendaftaran menjadi `disetujui` |
| `tolak_pendaftaran_usaha` | `p_token text, p_id text` | `boolean` | Bertoken + `_boleh_data_wilayah`. Status menjadi `ditolak`; usaha tidak dibuat/diubah |

Keterangan cocok KK (bab 25E) tetap dihitung web dari data KK wilayah itu yang dibaca pengurus lewat `baca_data_wilayah`; server tidak menyetujui/menolak otomatis. Nomor WA pendaftar tetap tidak tampil di publik (bab 25F).

### 26H. Migrasi data localStorage lama sekali jalan anti-dobel

1. Migrasi hanya jalan dari sesi pengurus yang sah untuk wilayah sesi itu (atau Superadmin untuk wilayah yang dipilih), lewat `migrasi_data_lokal` dengan `p_kunci_migrasi` yang stabil per perangkat/wilayah (dibuat web sekali dan disimpan lokal; contoh bentuk: `lokal-v1-<wilayah_id>`).
2. Server mencatat (`wilayah_id`, `kunci_migrasi`) di `migrasi_lokal_log` dengan batas unik. Panggilan kedua dengan kunci yang sama mengembalikan `status: sudah` tanpa menulis ulang — data tidak dobel walau tombol ditekan dua kali atau jaringan putus di tengah.
3. Bila wilayah itu sudah punya data operasional di server dari kunci lain, migrasi ditolak dengan exception yang jelas (tidak menimpa data server diam-diam); bendahara memeriksa dulu data mana yang benar.
4. Isi migrasi adalah potret `D` yang sama dengan `simpan_data_wilayah` sesudah `migrasi()` lokal berjalan (termasuk `migrasiKeuanganV7/V8`), sehingga hutang lama, alokasi, kredit, dan saldo kas berpindah apa adanya. Sesudah migrasi berhasil, web menandai lokal sudah dimigrasikan dan berhenti memakai localStorage sebagai sumber utama untuk wilayah itu.
5. Mode demo (`?demo`) tidak pernah dimigrasikan dan tidak menyentuh Supabase.

### 26I. Urutan penerapan (gerbang terpisah, tidak digabung)

1. Berkas `migrasi-fase2.sql` disiapkan dan diuji kering di skema uji terpisah (`uji_fase2`) tanpa menyentuh skema `public` live. Hasil uji dicatat di LOG.
2. Reviewer segar memeriksa PRD-v12 + SQL + hasil uji kering. Budi melapor ke Masdan.
3. Penerapan ke `public` live hanya atas perintah eksplisit Masdan di gerbang Fase 2, sesudah cadangan skema/data diperiksa. Penerapan SQL dan push kode web yang memakai RPC baru berjalan berurutan rapat (SQL dulu, lalu kode), tanpa pendaftaran wilayah/usaha baru di jedanya.
4. Sesudah SQL live, pekerja kode mengganti `muat()`/`simpan()`/`supabase.js` memakai RPC bab 26E/26F/26G, mengisi anon key asli (bukan service_role), dan menaikkan cache service worker. Itu pekerjaan terpisah dari bab ini.
5. Migrasi data nyata RT 07/RW 13 dari perangkat bendahara jalan terakhir, sekali, diawasi, sesudah 1–4 terverifikasi.

### 26J. Yang TIDAK diubah dan yang TIDAK dibuat di Fase 2

1. Logika keuangan v7/v8 terkunci tidak diubah: rumus tagihan/alokasi/kredit/hutang lama/tarikan/riwayat nominal, laporan, dan CSV tetap dihitung web dari potret data yang sama. Fase 2 hanya tempat simpan.
2. Login/PIN/sesi, slug, pendaftaran wilayah, dan RPC auth/admin yang sudah ada tidak diubah. `_sesi_valid` dan `_boleh_wilayah` tidak diubah; Fase 2 hanya menambah `_boleh_data_wilayah`.
3. Data live `wilayah`, `pengurus`, `sesi`, dan `log_riwayat` tidak diubah/dihapus oleh migrasi. Tidak ada DROP tabel/kolom lama.
4. Tidak dibuat: pembayaran online, pengiriman WhatsApp otomatis, persetujuan otomatis pendaftaran usaha, sinkron Google Sheet, dan kunci service_role di frontend. Anon key asli boleh di frontend karena RLS + RPC bertoken yang menjaga data.
5. Berkas ini (PRD-v12) dan `migrasi-fase2.sql` tidak dengan sendirinya menerapkan apa pun ke live. `supabase-schema.sql` tidak diubah oleh pekerjaan ini; sinkronisasi skema acuan dilakukan sesudah SQL live diterapkan.

### 26K. Kriteria selesai Fase 2 (tahap rancangan + uji kering)

1. `PRD-v12.md` bab 26 ada dan memuat: tujuan, tabel per kesatuan, RPC bertoken, akses anon, migrasi sekali jalan anti-dobel, urutan penerapan, dan yang tidak diubah.
2. `migrasi-fase2.sql` adalah 1 berkas utuh idempoten sebisa mungkin (`IF NOT EXISTS` / `CREATE OR REPLACE`), tanpa DROP tabel/kolom lama, tanpa menyentuh data `wilayah`/`pengurus`/`sesi` yang ada.
3. Uji kering di skema `uji_fase2` membuktikan: data wilayah A tidak terbaca token wilayah B; anon tidak bisa SELECT `pendaftaran_usaha`; cocok kode benar diterima dan kode salah ditolak; setujui/tolak pendaftaran bekerja per wilayah. Skema uji di-DROP sesudah uji dan hasil uji dicatat di LOG.
4. Tanda tangan persis semua RPC baru (nama, parameter, kembalian) tertulis di PRD ini dan di kepala `migrasi-fase2.sql` supaya pekerja kode bisa memakai tanpa menebak.
5. Tidak ada SQL yang diterapkan ke skema `public` live, tidak ada push GitHub, dan `app.js`/`supabase.js` tidak diubah oleh pekerjaan tahap ini.
