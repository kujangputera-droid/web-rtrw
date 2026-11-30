# PRD · Ubah template Website RT/RW: Warga, Iuran, Kas & Surat "portal-rtrw"

Versi 6.1 · 30 Nov 2026 · Revisi dari PRD Versi 6, 30 Nov 2026 (tersimpan sebagai PRD-v6.md; PRD v1 di PRD-v1.md, PRD v2 di PRD.md, PRD v3 di PRD-v3.md, PRD v4 di PRD-v4.md, PRD v5 di PRD-v5.md) atas perintah kerja eksplisit Masdan 30 Nov 2026 19:32 WIB ("Kerjakan sekarang, Budi"), Jalur CD Penuh (keputusan Budi: tambah kolom database + formulir + upload + tampilan publik + pencarian banyak halaman). Rencana kerja: WRITING-PLANS-V6.1.md. Semua isi PRD v6 tetap berlaku kecuali yang diubah di bawah ini.

Perubahan dari PRD sebelumnya (v6 → v6.1) — keputusan Masdan 30 Nov 2026 19:13–19:29 WIB:
(1) KARTU AWAL DARI KOLOM PENDAFTARAN: semua yang muncul di kartu awal (hero) halaman publik diambil dari kolom pendaftaran wilayah — nomor RW, nomor RT, kelurahan/desa, kecamatan, provinsi, deskripsi, placeholder image, dan nama di atas image. Kolom baru di tabel wilayah: `nama_lingkungan` (boleh kosong; kosong = tampil "RT 07 · RW 13" sesuai wilayah), `deskripsi` (boleh kosong; kosong = slogan bawaan), `gambar_url` (boleh kosong; kosong = placeholder ilustrasi kampung bawaan). Tulisan tetap "Perumahan Bukit Asri" yang hardcoded di hero DIHAPUS. Tiap RW dan tiap RT punya isian dan gambar sendiri-sendiri (per baris wilayah). Backfill: nama_lingkungan RT 07 = 'Perumahan Bukit Asri', RW 13 kosong, deskripsi/gambar lama kosong (keputusan koordinator, dicatat di WRITING-PLANS-V6.1.md).
(2) UPLOAD GAMBAR + KOMPRES: pengurus bebas upload gambar apa pun untuk wilayahnya; gambar dikompres di browser sebelum upload (maks lebar 1600px, JPEG kualitas 0.8, tolak berkas awal di atas 10 MB, hanya gambar, pratinjau + ukuran hasil tampil). Simpan di bucket Supabase Storage `rtrw-foto` yang sudah ada, folder per slug wilayah, nama berkas baru tiap upload, policy insert anon khusus bucket itu + batas bucket 2 MB/mime gambar, tanpa policy update/delete anon. Tempat upload: formulir pendaftaran wilayah (opsional), panel Pengaturan (Ketua wilayahnya sendiri), form Ubah Wilayah Superadmin. Gambar lama tidak dihapus dari storage; URL baru menggantikan.
(3) PENCARIAN DI SEMUA TEMPAT: setiap daftar data wajib ada pencarian (perintah Masdan 19:13 WIB; audit di TEMUAN-PENCARIAN-V6.md). Ditambah: Iuran (nama KK), Kas (keterangan), Kelola Pengurus (nama/jabatan), Daftar Periksa (nomor/kelurahan/kecamatan/slug), Halaman RW panel+publik (RT), Info panel (judul), Usaha panel (nama/pemilik/jenis), Surat (riwayat + dropdown Pilih warga bisa dicari), Log Histori (isi log dari baris termuat), Pengaturan (pengurus lokal + telp penting). Pola sama dengan pencarian Warga/Usaha publik yang sudah ada.
(4) TAMPILAN KELOLA WILAYAH BARU (disetujui Masdan 19:18 WIB, contoh mockup-kelola-wilayah-v6.html): 4 kartu ringkasan angka besar yang bisa diklik sebagai saringan cepat (Kesatuan RW = semua tertutup; Total RT = semua terbuka; Menunggu = hanya yang minta persetujuan, kartu berisi yang menunggu terbuka sendiri; RT yatim = hanya RT yatim), kotak cari + chip status, kartu kesatuan dilipat dengan kotak nomor RW besar dan angka jumlah RT besar, baris RT ringkas saat dibuka, RT yatim berbingkai merah muda, tampil bertahap 10 kesatuan. Perilaku cari: cocok RT membuka kartu induk sendiri + RT cocok ditandai; cocok RW saja tampil tertutup; cari dihapus kembali tertutup.
(5) Yang TIDAK berubah dari v6: kesatuan RW Arti A, slug + pencocokan, batas lintas RW, reset PIN per tier, alur pendaftaran + PIN via WA, Fase 2 tetap gerbang terpisah (data operasional warga/iuran/kas/surat tetap localStorage), warna/font/kredit Maliki Saputra, deploy Cloudflare Pages + Supabase DB-web-rtrw akun kujang. Cache service worker naik v28 → v29.

---

Versi 6 · 30 Nov 2026 · Revisi dari PRD Versi 5, 25 Nov 2026 (tersimpan sebagai PRD-v5.md; PRD v1 di PRD-v1.md, PRD v2 di PRD.md, PRD v3 di PRD-v3.md, PRD v4 di PRD-v4.md) atas perintah kerja eksplisit Masdan 30 Nov 2026 13:53 WIB ("oke sekarang kerjakan bud"), Jalur CD Penuh (keputusan Budi: ubah logika/peran/database + PRD naik versi + banyak berkas). Diskusi arah 30 Nov 2026 13:37–13:52 WIB dirangkum di bagian "Perubahan dari PRD sebelumnya (v5 → v6)" di bawah.

Perubahan dari PRD sebelumnya (v5 → v6) — keputusan Masdan 30 Nov 2026:
(1) KESATUAN RW (Arti A): 1 sistem pusat, tiap RW punya link/slug sendiri, data terpisah per kesatuan, Superadmin 1 panel pusat. Satu RW + RT di bawahnya = 1 kesatuan (seperti 1 UMKM di web-umkm yang punya web/slug sendiri). Hirarki tertinggi DI DALAM kesatuan adalah Ketua RW; Superadmin tetap ada dan berkuasa penuh atas semua kesatuan (bagian 5A).
(2) SLUG dari kolom isian nomor RW, nomor RT, kelurahan, kecamatan — contoh rw13-pagelaran-ciomas, rt07-rw13-pagelaran-ciomas. Slug lama di kode baru memakai kelurahan saja (rw13-pagelaran), jadi formula slug direvisi (bagian 7A). Slug disimpan di kolom baru `wilayah.slug` yang unik; `wilayah.id` tetap kunci internal supaya baris lama (RW 13, RT 07) dan semua rujukan pengurus/sesi/log tidak rusak — slug baris lama = id lamanya (grandfather).
(3) FUNGSI PENCOCOKAN: isian RW/RT/kelurahan/kecamatan adalah kunci pencocokan supaya banyak user tidak berantakan. Pencocokan otomatis HANYA untuk yang persis sama sesudah normalisasi (huruf kecil, spasi dirapikan, nomor diseragamkan 7 = 07); yang hampir sama masuk daftar periksa Superadmin (UI 12), sistem tidak menggabung sendiri (bagian 7A).
(4) BATAS LINTAS RW: dashboard pengurus TIDAK bisa lintas RW — yang bisa lintas RW hanya Superadmin. Lintas RW hanya boleh lihat frontend publik. Pemilih wilayah (UI 7) menjadi khusus Superadmin; Ketua RW tidak lagi pindah-pindah wilayah di panel (bagian 5A, UI 7).
(5) RT BOLEH DAFTAR DULUAN dengan nomor RW induk yang diklaim dicatat (kolom baru `rw_nomor_diminta` — di v5 nomor RW yang diklaim RT yatim HILANG karena formulir hanya memilih RW aktif); saat RW didaftarkan dengan kunci yang sama, RT itu muncul di daftar verifikasi Halaman RW sesudah Ketua RW memverifikasi (bagian 7).
(6) Batch 6 butir 25 Nov 2026 tetap hidup dan masuk v6: (1) Ketua RW angkat pengurus sendiri dari panel khusus wilayah RW-nya; (2) search wilayah auto-pilih bila tinggal 1 hasil; (3) data operasional pindah ke Supabase per kesatuan — FASE 2 terpisah, lihat (7); (4) kolom input nomor HP/WA di panel; (5) pendaftaran bisa klaim wilayah yang sudah ada tapi belum punya Ketua; (6) RW baru daftar, RT yang sudah ada di wilayah itu muncul otomatis.
(7) FASE TERPISAH: v6 dibagi Fase 1 (kesatuan, slug+pencocokan, batas lintas RW, alur pendaftaran 3 skenario, batch butir 1/2/4/5/6) dan Fase 2 (data operasional warga/iuran/kas/surat/info/usaha/telp/pengaturan/nomor_surat yang sekarang masih localStorage dipindah ke Supabase per kesatuan, batch butir 3). Fase 2 TIDAK dikerjakan bersama Fase 1; Fase 2 butuh gerbang tersendiri sesudah Fase 1 lulus QC dan keputusan privasi Masdan (info/usaha/telp dulu atau semua data sekaligus — saran Budi: info, usaha, telp penting dulu). Rincian Fase 2 di bagian 9H.
(8) Reset PIN TIDAK berubah: Tier 3 ke Tier 2, Tier 2 ke Tier 1 Superadmin, Tier 1 pakai kode pemulihan (bagian 8 tetap).
(9) Semua fungsi v5 lain tetap sama, hanya disesuaikan ke batas kesatuan RW. Yang TIDAK berubah dari v5: halaman publik + 8 menu Panel Pengurus, tampilan/warna (#2c6e49 / #e2723b)/font Nunito/arah desain bagian 11, deploy Cloudflare Pages + Supabase DB-web-rtrw, localStorage sebagai cadangan, kredit Template oleh Maliki Saputra, data contoh fiktif.

Perubahan dari PRD sebelumnya (v4 → v5): (1) formulir pendaftaran wilayah dan pendaftaran pengurus DIGABUNG menjadi satu formulir gabung (UI 3): data wilayah + data Ketua diajukan bersamaan, Ketua TIDAK membuat PIN sendiri — PIN sementara + kode pemulihan dibuat server saat penyetuju menyetujui, lalu dikirim lewat WA; (2) pendaftaran pengurus publik DIHAPUS — pengurus Tier 3 hanya ditambah dari dalam panel oleh Ketua/Admin RT (UI 4), langsung aktif; (3) halaman masuk (UI 1) mendapat kartu Superadmin sendiri (tanpa pilih wilayah) + tab peran + pencarian di pilihan wilayah, dan tautan "Daftar sebagai pengurus" dihapus; (4) persetujuan wilayah menjadi atomik lewat RPC setujui_wilayah (wilayah + Ketua aktif bersamaan) dan penolakan menghapus baris wilayah + pengajuan Ketua sehingga pendaftar bisa daftar ulang; (5) kode verifikasi RW DIHAPUS (lihat bagian 7 dan 19); (6) lupa PIN ditulis ulang per tier (Tier 3 → WA ke Admin RT, Tier 2 → WA ke Superadmin, Tier 1 → hanya kode pemulihan); (7) Disclaimer (UI 10) mendapat tombol close/silang.

Perubahan dari PRD sebelumnya (v3 → v4): (1) gerbang privasi v3 bagian 12–13 diputuskan sebagian: PIN panel tidak lagi hanya cek di browser — PIN dicek lewat server (RPC di Supabase) dan disimpan sebagai hash, jadi web boleh mulai dipakai dengan data pengurus nyata di trial RT Masdan; (2) hirarki 5 level ditetapkan: L1 Superadmin (Masdan, pemilik web), L2 Admin RW, L3 Admin RT, L4 Pengurus sesuai peran, L5 Warga (halaman publik saja); 1 RW berisi beberapa RT; (3) pendaftaran wilayah RT/RW baru + pendaftaran pengurus dengan status menunggu dan persetujuan berlapis; (4) 11 UI baru: Masuk baru, Pendaftaran pengurus, Pendaftaran wilayah, Kelola Pengurus, Kelola Wilayah, Halaman RW, Pilih wilayah, Akun saya, Lupa PIN via WA, Disclaimer, Log histori per wilayah; (5) skema database baru: tabel pengurus tambah 8 kolom, tabel wilayah baru, tabel log_riwayat baru, tabel sesi baru, 20 RPC SECURITY DEFINER bertoken (lihat bagian 9E–9G); (6) MVP hibrid: RT boleh daftar dulu baru RW atau sebaliknya, dengan verifikasi RW dan kode verifikasi RW; flow tetap nanti RW dulu baru RT.

Perubahan di dalam v4 (perbaikan Pekerja 1 + Pekerja 2, 24 Nov 2026, tanpa naik versi — PRD tetap v4): semua RPC admin kini memakai token sesi (verifikasi_pin mengembalikan token 64 hex berlaku 8 jam; token disimpan sebagai hash di tabel sesi; peran + wilayah diambil server dari sesi, bukan dari parameter browser). Tanda tangan lama tanpa token DIHAPUS di server. Daftar lengkap RPC ada di bagian 9E.

Yang TIDAK berubah dari v3: (a) halaman publik + 8 menu Panel Pengurus tetap seperti sekarang; (b) tampilan, warna (#2c6e49 / #e2723b), font Nunito, dan arah desain bagian 11 tetap; (c) deploy Cloudflare Pages (proyek web-rtrw, https://web-rtrw.pages.dev) dan Supabase proyek DB-web-rtrw tetap; (d) localStorage tetap cadangan saat tidak ada internet; (e) kredit Template oleh Maliki Saputra tetap dipertahankan; (f) data warga asli di luar data pengurus/wilayah trial tetap belum dimasukkan — data contoh di data.js tetap fiktif.

## 1. Ringkasan
Ubah template "Website RT/RW: Warga, Iuran, Kas & Surat" agar sesuai usahaku [portal-rtrw], tanpa merusak fitur yang sudah ada — lalu tayangkan lewat Cloudflare Pages dan simpan datanya di Supabase, supaya data tidak hanya tersimpan di browser masing-masing. Di v4, web menjadi bisa dipakai banyak RT/RW: tiap pengurus punya PIN sendiri yang dicek server, tiap wilayah mendaftar dan disetujui berlapis, dan semua kejadian penting dicatat di log histori per wilayah. Di v5, pendaftaran disederhanakan: wilayah dan Ketuanya diajukan bersamaan dalam satu formulir gabung, Ketua tidak lagi membuat PIN sendiri (PIN sementara + kode pemulihan dibuat server saat disetujui dan dikirim lewat WA), pendaftaran pengurus publik dihapus (pengurus ditambah dari dalam panel), dan lupa PIN diatur per tier. Di v6, web ditata sebagai kesatuan-kesatuan RW dalam 1 sistem pusat (Arti A): tiap RW punya slug/link sendiri, data terpisah per kesatuan, Superadmin memegang 1 panel pusat atas semua kesatuan; dashboard pengurus tidak bisa lintas RW (lintas RW hanya frontend publik); slug dibuat dari isian nomor RW, nomor RT, kelurahan, kecamatan dan berfungsi sebagai kunci pencocokan; RT boleh daftar duluan dan muncul di bawah RW-nya sesudah RW didaftarkan dan Ketua RW memverifikasi.

## 2. Tujuan & ukuran berhasil
| # | Tujuan | Ukuran berhasil (bisa dicek) |
|---|---|---|
| T1 | Tampilan baru sesuai gaya usahaku | Pola tata letak di bagian 11 terlihat jelas |
| T2 | Semua fitur lama tetap berfungsi | Buka index.html: tampil tanpa error di Console; Semua fitur di daftar fitur dicoba satu per satu |
| T3 | Rapi di HP & laptop | Tidak ada scroll ke samping di lebar 375 px |
| T4 | Web tayang di Cloudflare Pages dan otomatis tayang tiap ada push ke main | Buka https://web-rtrw.pages.dev: tampil tanpa error; push ke main lalu alamat itu ikut berubah tanpa langkah manual |
| T5 | Data tersimpan di Supabase, web tetap bisa dibuka saat tidak ada internet, foto kegiatan bisa diunggah | Tabel ada di Supabase; matikan internet lalu buka web: data cadangan dari localStorage tetap tampil; unggah foto kegiatan: foto tersimpan di bucket rtrw-foto dan tampil di galeri |
| T6 | Pengurus masuk dengan PIN sendiri yang dicek server, bukan PIN bersama 1234 di browser | Masuk dengan PIN salah ditolak server; masuk dengan PIN benar berhasil; anon tidak bisa membaca PIN/hash dari database |
| T7 | Wilayah RT/RW baru bisa mendaftar dan disetujui berlapis (formulir gabung v5) | RT/RW daftar lewat satu formulir gabung (wilayah + Ketua, tanpa PIN) → penyetuju menyetujui di panel (Superadmin untuk RW dan RT yang RW-nya belum ada; Ketua RW untuk RT di bawahnya) → wilayah + Ketua aktif bersamaan, Ketua menerima PIN sementara + kode pemulihan lewat WA; wilayah yang ditolak terhapus sehingga pendaftar bisa daftar ulang |
| T8 | Kejadian penting tercatat di log histori per wilayah dan tidak bisa diubah RT | Tambah/ubah data lalu cek log: ada baris waktu + siapa + apa; coba ubah/hapus log sebagai Admin RT: gagal |
| T9 | Satu RW = 1 kesatuan dengan slug sendiri; dashboard tidak bisa lintas RW | Daftar RW baru → slug rw<nomor>-<kelurahan>-<kecamatan> terbentuk dan link publik RW itu tampil; masuk sebagai Ketua RW/RT kesatuan A lalu coba baca data kesatuan B lewat panel/RPC → ditolak/kosong; Superadmin bisa melihat semua kesatuan; warga membuka frontend publik kesatuan lain → hanya data publik yang tampil |
| T10 | Pencocokan RT yatim ke RW yang baru didaftarkan | RT daftar duluan (RW belum ada) → tersimpan dengan nomor RW yang diklaim; RW didaftarkan dengan kunci persis sama → RT muncul di daftar verifikasi Halaman RW; Ketua RW konfirmasi → RT resmi di bawah RW itu; kunci hampir sama (ejaan beda) → masuk daftar periksa Superadmin, TIDAK tergabung sendiri |

## 3. Pengguna (hirarki 5 level — rincian lengkap di bagian 5)
1. L1 Superadmin — Masdan, pemilik web.
2. L2 Admin RW — Ketua RW / admin satu RW, membawahi beberapa RT.
3. L3 Admin RT — Ketua RT / admin satu RT.
4. L4 Pengurus — Sekretaris, Bendahara, Sie, dan jabatan lain sesuai peran yang ditentukan Admin RT.
5. L5 Warga — hanya halaman publik, tanpa masuk.

Aturan reset PIN per tier (v5, lihat bagian 8 dan UI 9): Tier 1 Superadmin — tidak minta reset ke siapa pun, memakai kode pemulihan sendiri (bila kode hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard); Tier 2 = Ketua RT + Ketua RW — minta reset ke Tier 1 (Superadmin) lewat WA; Tier 3 = admin/pengurus yang diangkat Ketua (L4) — minta reset ke Tier 2 (Ketua/Admin RT wilayahnya) lewat WA.

## 4. Lingkup
**Masuk (v6 Fase 1):**
- Kesatuan RW (bagian 5A): definisi kesatuan, slug per kesatuan (kolom `wilayah.slug` unik, formula baru, slug lama grandfather), link publik per kesatuan `#/rw/<slug>`, panel pusat Superadmin atas semua kesatuan.
- 12 UI di bagian 6 (11 UI v5 disesuaikan + UI 12 Daftar Periksa Pencocokan untuk Superadmin): Masuk baru (masuk lewat link kesatuan), Pendaftaran wilayah gabung (slug tampil langsung, nomor RW induk bisa diketik, RT calon muncul saat RW daftar), Kelola Pengurus (Ketua RW bisa tambah pengurus wilayah RW-nya + kolom WA bisa diubah), Kelola Wilayah (dikelompokkan per kesatuan + daftar RT yatim + daftar periksa), Halaman RW (verifikasi RT yatim yang cocok), Pilih wilayah (KHUSUS Superadmin), Akun saya (WA/email bisa diubah sendiri), Lupa PIN via WA per tier (tetap), Disclaimer (tetap), Log histori per wilayah (tetap).
- Skema database v6 Fase 1 di bagian 9: kolom baru wilayah (slug, kelurahan_kunci, kecamatan_kunci, rw_nomor_diminta), RPC diubah (daftar_wilayah_pengurus formula slug + pencocokan + klaim, tambah_pengurus untuk admin_rw, daftar_rt_menunggu_rw untuk RT yatim, ubah_wilayah menjaga slug), RPC baru (cari_rt_calon, daftar_periksa_cocok, setujui_klaim_wilayah, ubah_kontak_saya, ubah_kontak_pengurus, wilayah_dari_slug). Semua perubahan skema/RPC live HANYA sesudah gerbang Budi/Masdan (lihat bagian 20).
- Batch 6 butir 25 Nov 2026 butir 1, 2, 4, 5, 6 (butir 3 masuk Fase 2).
- PIN dicek lewat server (RPC verifikasi_pin); PIN lama bersama 1234 hanya berlaku sebagai PIN awal Superadmin seed sampai diganti (lihat bagian 10 dan 18)
- Email tetap hanya kolom simpanan — TIDAK dipakai mengirim apa pun di v6 (lihat bagian 16)

**Masuk (v6 Fase 2 — terpisah, gerbang sendiri):**
- Data operasional per kesatuan (bagian 9H): kolom wilayah_id + rw_id pada kk, anggota_kk, iuran, kas, surat, nomor_surat, pengaturan, info, usaha, telp_penting; RPC bertoken untuk panel; RPC publik per slug untuk info/usaha/telp; kunci localStorage per kesatuan; migrasi data lokal RT 07/RW 13. Fase 2 TIDAK dimulai sebelum Fase 1 lulus QC dan Masdan memutuskan cakupan privasi (saran Budi: info, usaha, telp penting dulu).

**Tidak masuk (jangan dibuat di v6):**
- Mengubah tampilan, warna, font, atau fitur halaman publik dan 8 menu Panel Pengurus di luar 12 UI di bagian 6
- Deploy/database terpisah per RW (Arti B) — ditolak Masdan 30 Nov 2026, yang dipakai Arti A (1 sistem pusat)
- Mengganti id wilayah lama (rw13-pagelaran, rt07-rw13-pagelaran) — slug lama dipertahankan sebagai grandfather, id tidak diubah
- Penggabungan otomatis untuk pencocokan yang hampir sama — yang hampir sama selalu lewat daftar periksa Superadmin
- Menghapus atau menyembunyikan kredit Template oleh Maliki Saputra (footer, komentar kepala berkas, LICENSE)
- Memasukkan data warga asli di luar data pengurus/wilayah trial — data contoh tetap fiktif dari data.js
- Semua yang tertulis di bagian 16 (verifikasi email, reset lewat email, batas menu per jabatan secara rinci, email/SMTP apa pun, pendaftaran pengurus publik)

## 5. Hirarki 5 level — fungsi, peran, dan batas

Aturan umum: 1 RW berisi beberapa RT. Berlaku sama untuk RW lain yang mau pakai web ini. Data ditandai per wilayah (wilayah_id). Sesudah Superadmin menyetujui sebuah RT, persetujuan selanjutnya (pengurus baru, peran, dan urusan dalam RT itu) adalah urusan RT itu sendiri tanpa Superadmin lagi — ditulis juga di Disclaimer (bagian 6, UI 10).

### 5A. Kesatuan RW (BARU di v6 — Arti A)
- Definisi: 1 kesatuan = 1 RW + semua RT di bawahnya. Kesatuan diidentifikasi oleh baris wilayah jenis 'rw' (id internal) dan slug publiknya (kolom `wilayah.slug`). RT menjadi anggota kesatuan lewat `rw_induk_id` = id RW itu. RT yang RW-nya belum terdaftar adalah RT yatim: `rw_induk_id` NULL, tetapi nomor RW yang diklaim tersimpan di `rw_nomor_diminta` beserta kunci kelurahan/kecamatan ternormalisasi, sehingga bisa dicocokkan saat RW-nya didaftarkan.
- Satu sistem pusat: semua kesatuan hidup di 1 deploy Cloudflare Pages + 1 proyek Supabase DB-web-rtrw yang sama. Tiap kesatuan punya link publik sendiri `#/rw/<slug>` (dan halaman RT di bawahnya). Ini sama seperti web-umkm: 1 web untuk semua, dibedakan slug, data terpisah per slug, hanya Super Admin yang bisa melihat semua.
- Hirarki di dalam kesatuan: tertinggi adalah Ketua RW (L2). Di atas semua kesatuan ada Superadmin (L1) dengan 1 panel pusat: melihat semua kesatuan, menyetujui RW baru dan RT yatim, membaca log semua kesatuan, mereset PIN Tier 2.
- Batas lintas RW (keputusan Masdan 30 Nov 2026 13:46 WIB): di dashboard/panel pengurus, data TIDAK bisa lintas RW — Ketua RW hanya kesatuannya, Ketua RT/pengurus hanya RT-nya; penegakan di server lewat sesi + `_boleh_wilayah` (bagian 9G), bukan hanya sembunyi menu. Yang bisa lintas RW di dashboard hanya Superadmin. Lintas RW untuk peran lain hanya boleh lihat frontend publik (info/pengumuman, List Usaha, No Telp Penting, galeri, kartu Bayar iuran sebagai info, kartu RT di Halaman RW) — data warga/KK, iuran, kas, surat, log TIDAK pernah lintas RW.
- Slug dikunci sesudah wilayah aktif: slug tidak berubah bila nomor/kelurahan/kecamatan diubah lewat ubah_wilayah (link yang sudah dibagikan tidak rusak); perubahan slug hanya oleh Superadmin lewat jalur khusus di luar v6 (tidak dibuat di v6).

### L1 — Superadmin (Masdan, pemilik web)
- Fungsi: pemilik web; menyetujui wilayah RT/RW baru hanya bila RW-nya belum ada (RW baru dan RT yang RW-nya belum ada) lewat setujui_wilayah — wilayah + Ketua aktif bersamaan, PIN sementara + kode pemulihan dibuat server dan dikirim lewat WA; mengangkat Admin (Admin RW / Admin RT) dan menonaktifkan wilayah; cadangan terakhir bila Admin RT lupa PIN (WA ke Superadmin); bisa membaca log histori semua wilayah.
- Yang BOLEH: setujui/tolak wilayah baru yang RW-nya belum ada (setujui_wilayah / tolak_wilayah); angkat Admin; nonaktifkan wilayah; reset PIN siapa pun sebagai cadangan (bukan SOP sehari-hari); baca log semua wilayah.
- Yang TIDAK BOLEH: ikut campur persetujuan pengurus di dalam RT yang sudah disetujui (itu urusan RT sendiri); memakai web untuk menindak warga — penindakan tetap offline lewat musyawarah.

### L2 — Admin RW (Ketua RW / admin satu RW)
- Fungsi: membawahi beberapa RT di bawah RW-nya (1 kesatuan); memverifikasi RT yang mengaku di bawah RW-nya (memastikan PAK/BU RT-nya memang benar orangnya) lewat setujui_wilayah di Halaman RW (wilayah + Ketua aktif bersamaan), termasuk RT yatim yang cocok kuncinya; melihat halaman RW berisi kartu-kartu RT di bawahnya; mengangkat pengurus untuk wilayah RW-nya sendiri (batch butir 1, v6).
- Yang BOLEH: verifikasi atau tolak RT yang mengaku di bawah RW-nya (setujui_wilayah / tolak_wilayah); melihat data publik tiap RT di bawahnya, sama seperti warga; menambah/mengelola pengurus HANYA untuk wilayah RW-nya sendiri (tambah_pengurus dengan p_wilayah_id = wilayah RW sesi).
- Yang TIDAK BOLEH: intervensi ke dalam RT (tidak bisa menyetujui/menolak pengurus RT, tidak bisa menambah pengurus untuk RT, tidak bisa mengubah data RT, tidak bisa menonaktifkan RT); memeriksa keuangan RT (keuangan RT bukan dari RW; pemeriksaan RW di luar alur web ini); melihat log histori RT (log RT hanya Admin RT-nya + Superadmin); melihat/mengelola kesatuan RW lain di dashboard (lintas RW hanya frontend publik); pindah wilayah di panel (UI 7 khusus Superadmin di v6); mengakses database langsung; menindak warga lewat web.

### L3 — Admin RT (Ketua RT / admin satu RT)
- Fungsi: admin satu RT; menambah pengurus dari dalam panel (langsung aktif, PIN sementara + kode pemulihan dibuat server); menentukan peran tiap pengurus (akses tidak sama semua); mengaktifkan/menonaktifkan pengurus; mereset PIN pengurus lewat panel; menyetujui warga yang mau listing usaha, dengan syarat warga itu sudah terdaftar sebagai warga di RT tersebut; membaca log histori RT-nya sendiri.
- Yang BOLEH: tambah pengurus baru di RT-nya dari dalam panel (UI 4); ubah jabatan/peran pengurus; aktif/nonaktif pengurus; reset PIN pengurus (menghasilkan PIN sementara + kode pemulihan baru, dikirim lewat WA); setujui listing usaha warga terdaftar; baca log RT-nya sendiri.
- Yang TIDAK BOLEH: menyetujui pengurus dari daftar publik — pendaftaran pengurus publik DIHAPUS di v5 (pengurus hanya ditambah dari dalam panel); menyetujui wilayah baru (itu L1 bila RW belum ada, atau L2 bila RW sudah ada); melihat log RT lain; mengubah/menghapus log (log tidak bisa diubah/dihapus oleh RT); mengakses database langsung; menindak warga lewat web.

### L4 — Pengurus (Sekretaris, Bendahara, Sie, dan lain-lain)
- Fungsi: membantu Admin RT sesuai peran yang ditentukan Admin RT.
- Yang BOLEH: memakai menu Panel Pengurus sesuai peran yang diberikan Admin RT; mengganti PIN sendiri; memakai kode pemulihan sendiri.
- Yang TIDAK BOLEH: menyetujui pengurus baru; mengubah peran sendiri atau pengurus lain; mereset PIN pengurus lain; melihat log histori; melihat data wilayah lain di luar wilayahnya; mengakses database langsung.

### L5 — Warga (publik)
- Fungsi: hanya memakai halaman publik.
- Yang BOLEH: melihat halaman publik RT mana pun (info/pengumuman, List Usaha, No Telp Penting, galeri kegiatan, kartu Bayar iuran sebagai info); melihat halaman RW (kartu-kartu RT beserta data publik tiap RT).
- Yang TIDAK BOLEH: masuk Panel Pengurus tanpa PIN; melihat data warga & KK, iuran, kas, surat, dan log histori; mengakses database langsung; mendaftar sebagai pengurus lewat web (pendaftaran pengurus publik DIHAPUS di v5 — pengurus hanya ditambah Ketua/Admin RT dari dalam panel).

Catatan batas yang disetujui Masdan: RW hanya lihat data publik berarti RW tidak bisa periksa keuangan RT. Warga bisa lihat RT lain berarti pengumuman jangan berisi data pribadi. Web ini hanya memudahkan informasi antar warga, bukan menindak; penindakan tetap offline lewat musyawarah.

## 6. Fitur / layar

### 6A. Fitur lama (tetap berfungsi, dari v3)
| # | Fitur | Yang bisa dilakukan pengguna | Teks persis |
|---|---|---|---|
| 1 | Halaman publik | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 2 | Panel pengurus berkunci PIN | Tetap berfungsi, dengan Masuk baru (UI 1 di bawah); tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 3 | Data warga & KK | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 4 | Iuran per KK | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 5 | Pengingat iuran via WhatsApp berformat rapi | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 6 | Kas RT | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 7 | Surat pengantar A4 dengan kop & nomor otomatis | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 8 | Ekspor/impor CSV + cadangan JSON | Tetap berfungsi; tampilannya mengikuti gaya baru | (tulis singkat, netral, tanpa klaim) |
| 9 | List Usaha | Tetap berfungsi; hanya usaha warga lingkungan ini; dikelola pengurus lewat Panel Pengurus; warga yang mau listing harus sudah terdaftar sebagai warga di RT itu dan disetujui Admin RT | (tulis singkat, netral, tanpa klaim) |
| 10 | No Telp Penting | Tetap berfungsi; tampil di halaman publik, terlihat jelas, nomor bisa ditekan untuk menelepon (tel:); nomor nasional 112, 110, 113, 118/119, 115, 123; nomor lokal [ISI: nomor dari Masdan] | (tulis singkat, netral, tanpa klaim) |

### 6B. 12 UI (v6) — alur langkah demi langkah

#### UI 1 — Masuk baru
1. Pengguna membuka halaman masuk.
2. Di atas formulir ada dua tab peran: "Superadmin" dan "Pengurus RT/RW" (default aktif: Pengurus).
3. Tab Pengurus: pengguna memilih wilayah (daftar wilayah aktif saja — anon hanya bisa SELECT wilayah status='aktif', lihat bagian 9; pilihan wilayah bisa dicari dengan mengetik di kotak pencarian di atas select; bila hasil saringan tinggal 1 wilayah, wilayah itu langsung terpilih dan daftar nama langsung dimuat — batch butir 2). Bila halaman masuk dibuka dari link kesatuan (slug di URL, mis. `#/masuk?rw=<slug>` atau dari halaman RW kesatuan itu), wilayah kesatuan itu terpilih lebih dulu. Pilihan wilayah di halaman masuk BUKAN lintas RW di dashboard: sesudah masuk, sesi terkunci ke wilayah akun itu di server (bagian 5A).
4. Pengguna memilih namanya dari daftar pengurus aktif wilayah itu (daftar diambil lewat RPC daftar_pengurus_aktif — hanya id, nama, jabatan, peran, wilayah_id, status; tanpa hash).
5. Pengguna mengetik PIN 4–6 angka.
6. Web memanggil RPC verifikasi_pin (nama + PIN + wilayah_id); RPC hanya mengembalikan baris bila status='aktif' dan PIN cocok; bila tidak cocok, kembalikan kosong — web menampilkan pesan "PIN salah, coba lagi" tanpa memberi tahu apakah nama atau PIN-nya yang salah. Bila PIN cocok, RPC juga mengembalikan token sesi (64 karakter hex, berlaku 8 jam); web WAJIB menyimpan token itu di sessionStorage dan mengirimnya sebagai p_token pertama di semua RPC admin berikutnya (lihat bagian 9G). Token kadaluarsa / ditolak server → web melempar pengguna ke halaman masuk dengan pesan "Sesi habis, masuk lagi".
7. Bila PIN cocok dan pin_sementara=true, pengguna wajib ganti PIN dulu sebelum bisa memakai panel (lihat UI 8).
8. Halaman masuk menampilkan tautan "Lupa PIN" (ke UI 9) dan "Daftarkan wilayah RT/RW" (ke UI 3). Tautan "Daftar sebagai pengurus" DIHAPUS di v5 — pendaftaran pengurus publik tidak ada lagi (lihat UI 2).
9. Tab Superadmin: kartu Superadmin sendiri — pengguna memilih nama superadmin dari daftar (diambil lewat RPC daftar_superadmin_aktif — hanya superadmin status='aktif', tanpa hash) lalu mengetik PIN, tanpa memilih wilayah. Sesudah masuk, Superadmin memilih wilayah yang mau dikelola lewat UI 7 bila memegang banyak wilayah.
10. PIN lama bersama 1234 tidak lagi dipakai sebagai pintu masuk umum; 1234 hanya PIN awal Superadmin seed (lihat bagian 9) sampai Superadmin menggantinya.

#### UI 2 — Pendaftaran pengurus
**DIHAPUS di v5.** Alasan: pendaftaran pengurus publik (calon pengurus mendaftar sendiri dari halaman masuk, membuat PIN sendiri, menunggu disetujui Admin RT) diganti dua jalur yang lebih sederhana dan terkendali: (1) Ketua wilayah diajukan bersamaan dengan wilayahnya lewat formulir gabung UI 3 dan diaktifkan oleh penyetuju; (2) pengurus Tier 3 ditambah langsung dari dalam panel oleh Ketua/Admin RT lewat UI 4 (langsung aktif, PIN sementara + kode dibuat server). Penggantinya: UI 3 (formulir gabung) + "Tambah pengurus" di UI 4. RPC daftar_pengurus DIHAPUS di server (lihat bagian 9E). Nomor UI 2 dipertahankan di PRD ini supaya nomor UI 3–11 tidak bergeser.

#### UI 3 — Pendaftaran wilayah (formulir GABUNG, v6)
1. Pendaftar membuka halaman daftar wilayah.
2. Formulir gabung dalam satu kartu, tiga bagian: (1) "Data wilayah" — jenis wilayah (RT atau RW), nomor (contoh: RT 07 / RW 13), kelurahan, kecamatan, kota, provinsi, dan RW induk bila jenis = RT (pilih dari daftar RW aktif yang bisa dicari, ATAU ketik nomor RW induk bila RW-nya belum terdaftar — nomor itu disimpan sebagai `rw_nomor_diminta` untuk pencocokan, lihat bagian 7A); (2) "Data Ketua (yang mengajukan)" — nama Ketua + nomor WA Ketua + email Ketua; (3) centang Disclaimer (tanpa centang, pendaftaran tidak bisa dikirim).
3. Formulir TIDAK punya field PIN dan TIDAK punya field kode verifikasi RW — Ketua TIDAK membuat PIN sendiri (keputusan Masdan 25 Nov 2026 10:42 WIB). Kode verifikasi RW DIHAPUS di v5 (lihat bagian 7).
4. Bila jenis = RW, pendaftar tidak memilih RW induk (RW tidak punya induk di web ini). Saat nomor RW + kelurahan + kecamatan terisi, formulir menampilkan daftar RT yang sudah terdaftar dengan kunci yang sama (RPC cari_rt_calon, hanya nama RT + nama Ketua) supaya pendaftar RW tahu RT-nya sudah ada yang daftar duluan (batch butir 6). Daftar itu hanya pemberitahuan — penggabungan tetap lewat verifikasi di Halaman RW sesudah RW aktif.
5. Slug yang akan terbentuk ditampilkan langsung di formulir (pratinjau slug dari isian nomor/kelurahan/kecamatan, formula bagian 7A). Bila slug sudah dipakai wilayah lain, server menolak dengan pesan wilayah sudah terdaftar — kecuali wilayah itu belum punya Ketua (klaim, langkah 9).
6. Web menyimpan dulu ke database lewat RPC daftar_wilayah_pengurus: wilayah dengan status='menunggu' dan baris pengurus Ketua (jabatan 'Ketua RT'/'Ketua RW', peran admin_rt/admin_rw, status='menunggu', pin_hash NULL — Ketua belum bisa masuk sebelum disetujui). Server menghitung slug + kunci ternormalisasi; web tidak mengirim slug.
7. Sesudah tersimpan, web menampilkan lencana "Menunggu persetujuan" dan tombol WA ke penyetuju dengan format pesan yang sudah disiapkan web: bila jenis = RT dan RW induk sudah ada → WA ke Ketua RW; bila jenis = RW, atau RT yang RW-nya belum ada → WA ke Superadmin. WA dibuka sesudah simpan, bukan sebelum — WA hanya pemberitahuan, persetujuan tetap tombol di panel. Bila nomor WA penyetuju kosong, pengajuan tetap tersimpan dan penyetuju melihatnya di panel.
8. TIDAK ada PIN atau kode apa pun yang ditampilkan di layar ini — PIN sementara + kode pemulihan baru dibuat server saat penyetuju menyetujui (UI 5/UI 6), lalu dikirim penyetuju lewat WA.
9. Klaim wilayah tanpa Ketua (batch butir 5): bila slug/id wilayah sudah ada, wilayah itu aktif, tetapi belum ada Ketua aktif/menunggu (kasus baris sisa seed), pendaftaran TIDAK ditolak duplikat — server membuat baris pengurus Ketua 'menunggu' yang menempel ke wilayah yang sudah ada itu (wilayah tidak dibuat ulang, slug tidak berubah). Persetujuan klaim lewat RPC setujui_klaim_wilayah oleh Superadmin (UI 5): Ketua menjadi aktif + PIN sementara + kode pemulihan dibuat server. Bila wilayah sudah punya Ketua, pendaftaran ditolak 'wilayah sudah terdaftar'.
10. Persetujuan mengikuti bagian 7: RW belum ada → Superadmin menyetujui (UI 5); RW sudah ada → Ketua RW memverifikasi (UI 6). Wilayah baru tampil di daftar pilih wilayah dan halaman RW hanya sesudah status='aktif'. Slug aktif sebagai link publik sesudah status='aktif'.

#### UI 4 — Kelola Pengurus (Admin RT + Admin RW untuk wilayah RW-nya + Superadmin)
1. Admin RT membuka Kelola Pengurus di wilayahnya (Superadmin bisa membuka di wilayah mana pun sebagai cadangan). Admin RW membuka Kelola Pengurus HANYA untuk wilayah RW-nya sendiri (batch butir 1) — menu ini tampil untuk admin_rw di v6, dan server menolak p_wilayah_id di luar wilayah RW sesi untuk admin_rw (tidak bisa menambah/mengelola pengurus RT, sesuai batas tidak intervensi bagian 5).
2. Daftar menampilkan pengurus dengan status 'menunggu', 'aktif', dan 'nonaktif' di wilayah itu.
3. Admin RT dapat: mengaktifkan/menonaktifkan pengurus aktif; mengubah jabatan/peran pengurus.
4. Admin RT (dan Admin RW untuk wilayah RW-nya) dapat menambah pengurus baru dari dalam panel ("Tambah pengurus"): mengisi nama, jabatan (Sekretaris / Bendahara / Sie Keamanan / Lainnya), nomor WA, email — lalu panel memanggil RPC tambah_pengurus. Pengurus baru LANGSUNG AKTIF (status='aktif'), PIN sementara + kode pemulihan dibuat server dan ditampilkan sekali ke penambah dengan tombol "Kirim lewat WA" (format pesan siap). Ini satu-satunya jalan menambah pengurus Tier 3 — pendaftaran publik dihapus (lihat UI 2). Formulir ubah pengurus di UI ini juga memuat kolom nomor WA + email yang bisa diubah (batch butir 4, RPC ubah_kontak_pengurus) — sebelumnya WA hanya tampil sebagai tulisan di Akun saya.
5. Baris Ketua yang masih menunggu (peran admin_rt/admin_rw + status='menunggu') TIDAK bisa disetujui/ditolak dari UI ini: tombol Setujui/Tolak disembunyikan, diganti teks "Disetujui lewat Kelola Wilayah / Halaman RW." Ketua hanya disetujui/ditolak lewat setujui_wilayah/tolak_wilayah (UI 5/UI 6) — guard server di setujui_pengurus dan tolak_pengurus menolak target Ketua yang masih menunggu (lihat bagian 9E).
6. Admin RT dapat mereset PIN seorang pengurus: panel membuat PIN sementara baru + kode pemulihan baru, lalu menampilkan tombol "Kirim lewat WA" dengan format pesan yang sudah disiapkan web (PIN sementara + kode pemulihan baru).
7. Setiap tindakan di UI ini dicatat ke log_riwayat (persetujuan, penolakan, aktif/nonaktif, reset PIN, ganti peran, tambah pengurus) — lihat UI 11.
8. Pengurus biasa (L4) TIDAK bisa membuka UI ini.

#### UI 5 — Kelola Wilayah (Superadmin saja — panel pusat semua kesatuan)
1. Superadmin membuka Kelola Wilayah.
2. Daftar menampilkan semua kesatuan RW beserta RT di bawahnya dan statusnya (menunggu / aktif / nonaktif), dikelompokkan per kesatuan (kartu RW + daftar RT anaknya), ditambah bagian RT yatim (RT aktif/menunggu tanpa rw_induk_id) dan tautan ke Daftar Periksa Pencocokan (UI 12). Slug tiap wilayah tampil di kartunya.
3. Superadmin dapat menyetujui wilayah baru yang RW-nya belum ada lewat RPC setujui_wilayah — SATU klik, atomik: wilayah menjadi 'aktif' DAN Ketua pengaju menjadi 'aktif' bersamaan; server membuat PIN sementara + kode pemulihan untuk Ketua dan mengembalikannya sekali ke Superadmin, lalu Superadmin mengirim keduanya ke Ketua lewat WA dengan format pesan yang disiapkan web. Ketua masuk dengan PIN sementara dan wajib ganti PIN saat pertama masuk (UI 8).
4. Superadmin dapat menolak wilayah lewat RPC tolak_wilayah — baris wilayah DAN baris pengajuan Ketua yang masih menunggu DIHAPUS (bukan dinonaktifkan), supaya pendaftar bisa mendaftar ulang. Panel meminta konfirmasi dulu dengan teks: "Wilayah dan pengajuan Ketuanya dihapus. Pendaftar bisa mendaftar ulang."
5. Superadmin dapat: mengangkat Admin (Admin RW / Admin RT) untuk sebuah wilayah; menonaktifkan wilayah aktif (status flip lewat ubah_status_wilayah — bisa diaktifkan lagi, berbeda dengan tolak yang menghapus baris).
6. Wilayah yang dinonaktifkan tidak tampil di daftar pilih wilayah dan halaman masuk.
7. Setiap tindakan di UI ini dicatat ke log_riwayat.
8. Admin RW dan Admin RT TIDAK bisa membuka UI ini.

#### UI 6 — Halaman RW
1. Warga/pengurus membuka halaman satu RW.
2. Halaman menampilkan banyak kartu RT di bawah RW itu; tiap kartu berisi data publik RT tersebut (info/pengumuman, List Usaha, galeri — tanpa data pribadi, tanpa data warga/KK, tanpa iuran/kas/surat, tanpa log).
3. Halaman memuat bagian verifikasi: daftar RT yang mengaku berada di bawah RW ini dan masih menunggu verifikasi (lihat bagian 7), TERMASUK RT yatim yang kuncinya persis sama (rw_nomor_diminta + kelurahan_kunci + kecamatan_kunci cocok dengan RW ini) walau rw_induk_id-nya masih NULL — RT yang sudah aktif sebagai yatim tampil sebagai "sudah aktif, belum terhubung" dan cukup dikonfirmasi untuk dihubungkan (rw_induk_id diisi), tanpa PIN baru.
4. Admin RW dapat menyetujui (verifikasi) atau menolak RT dari bagian verifikasi ini, lewat RPC setujui_wilayah / tolak_wilayah (sama seperti UI 5, tetapi hanya untuk RT yang rw_induk_id-nya = RW-nya sendiri ATAU RT yatim yang kuncinya persis sama dengan RW-nya). Setujui RT menunggu = wilayah + Ketua aktif bersamaan, PIN sementara + kode pemulihan dibuat server dan dikirim Admin RW ke Ketua RT lewat WA. Konfirmasi RT yatim yang sudah aktif = rw_induk_id diisi ke RW ini (RPC hubungkan_rt_yatim), tanpa mengubah status/PIN RT. Tolak = baris wilayah + pengajuan Ketua dihapus (untuk RT menunggu), pendaftar bisa daftar ulang; untuk RT yatim aktif, tolak hanya menolak hubungan (RT tetap yatim). Verifikasi RW hanya memastikan PAK/BU RT-nya memang benar orangnya; apa yang dilakukan di dalam RT sesudah itu tanggung jawab RT masing-masing.
5. RW TIDAK bisa mengubah isi kartu RT, data RT, atau log RT dari halaman ini.

#### UI 7 — Pilih wilayah (KHUSUS Superadmin di v6)
1. UI ini HANYA dipakai Superadmin untuk memilih kesatuan/wilayah mana yang dikelola di panel pusat. Admin RW TIDAK lagi melihat pemilih ini (di v5 admin_rw bisa pindah ke RT anaknya lewat pemilih ini — dihapus di v6 sesuai batas lintas RW bagian 5A; Ketua RW mengelola RT anaknya lewat Halaman RW, bukan dengan pindah sesi ke RT).
2. Pengguna selain Superadmin langsung masuk ke wilayah akunnya tanpa layar ini, dan server mengunci sesi ke wilayah itu.
3. Pilihan wilayah menentukan data mana yang tampil di panel Superadmin dan log mana yang ditulis (log selalu per wilayah_id, dengan p_wilayah_target untuk aksi lintas wilayah seperti v5).

#### UI 8 — Akun saya
1. Pengurus yang sudah masuk membuka Akun saya.
2. Halaman menampilkan: nama, jabatan, wilayah, nomor WA, email. Nomor WA + email bisa diubah sendiri dari halaman ini (batch butir 4, RPC ubah_kontak_saya — hanya akun pemilik token, validasi format WA/email sama seperti pendaftaran).
3. Ganti PIN (pindah dari Pengaturan ke halaman ini): pengurus memasukkan PIN lama, PIN baru 4–6 angka, dan PIN baru sekali lagi. PIN baru dicek lewat RPC atur_pin_baru (PIN lama harus cocok; bila cocok, pin_sementara dimatikan).
4. PIN sementara: bila pengurus masuk dengan pin_sementara=true, web langsung mengarahkan ke ganti PIN di halaman ini dan panel tidak bisa dipakai sebelum PIN diganti.
5. Kode pemulihan: halaman ini TIDAK menampilkan kode pemulihan lama (kode hanya disimpan sebagai hash dan tidak bisa dibalik — lihat bagian 19, poin 3). Yang ditampilkan: apakah kode pemulihan masih ada atau sudah dipakai, dan tombol "Buat kode pemulihan baru" — kode baru ditampilkan satu kali di layar, lalu hanya hash-nya yang disimpan.
6. Pengurus memakai kode pemulihan lewat RPC pakai_kode_pemulihan_wilayah (nama + wilayah_id + kode + PIN baru); kode yang cocok langsung dikosongkan (sekali pakai) dan hanya berlaku bila status='aktif'. RPC lama pakai_kode_pemulihan (nama saja, tanpa wilayah_id) SUDAH DIHAPUS di server — jangan dipakai.

#### UI 9 — Lupa PIN (via WA, per tier)
1. Pengguna di halaman masuk mengklik "Lupa PIN".
2. Halaman lupa PIN menampilkan judul netral: "Minta reset lewat WhatsApp, atau pakai kode pemulihan Anda." — tulisan di halaman berubah sesuai peran yang dipilih (lihat langkah 3–5).
3. Tier 3 — pengurus biasa (peran 'pengurus'): web membuka WhatsApp ke Pak RT (Admin RT wilayah itu, nomor ketua_wa wilayah) dengan format pesan yang sudah disiapkan web (nama pengurus + wilayah + permintaan reset PIN). WA dikirim dari WA masing-masing pengurus — gratis, bukan WA Business API dari server (lihat bagian 10).
4. Tier 2 — Ketua RT / Ketua RW (peran 'admin_rt'/'admin_rw'): web membuka WhatsApp ke Superadmin (nomor diambil lewat RPC wa_superadmin) dengan format pesan yang sudah disiapkan web. Bila nomor WA Superadmin kosong, halaman menampilkan pesan "Nomor WA Superadmin belum diisi — hubungi Masdan langsung" (bukan tombol WA ke nomor karangan).
5. Tier 1 — Superadmin (peran 'superadmin'): TIDAK ada WA — halaman menampilkan catatan "Superadmin tidak bisa minta reset ke siapa pun. Pakai kode pemulihan di bawah ini. Bila kode hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard."
6. Pak RT / Superadmin membuka Kelola Pengurus (UI 4), memilih pengurus itu, dan mereset PIN: panel membuat PIN sementara baru + kode pemulihan baru.
7. Pak RT / Superadmin mengirim PIN sementara + kode pemulihan baru ke pengurus lewat WA dengan format pesan yang disiapkan web.
8. Pengurus masuk dengan PIN sementara, lalu WAJIB mengganti PIN saat pertama masuk (UI 8, langkah 4). PIN sementara tidak boleh dipakai seterusnya.
9. Di bawah bagian WA, halaman selalu menyediakan formulir kode pemulihan (nama + wilayah + kode + PIN baru) sebagai jalan lain. Catatan kaki halaman: "Kode pemulihan hanya tampil sekali saat dibuat. Bila kode sudah dipakai, minta reset lewat WhatsApp di atas."
10. Alur ini dinyatakan disetujui Masdan 24 Nov 2026 13:27 WIB ("sudah beres ini urusan lupa password") — rancangan selesai di v4, dan v5 ini menulis ulangnya per tier. Perilaku bila ketua_wa wilayah kosong: halaman menampilkan peringatan jelas dan tetap menyediakan formulir kode pemulihan di bawah sebagai jalan lain.

#### UI 10 — Disclaimer
1. Halaman Disclaimer berisi 6 aturan. Isi yang sudah disepakati Masdan (kata-kata sama persis dengan yang tampil di web, app.js ATURAN_DISCLAIMER):
   1. Superadmin hanya menyetujui wilayah masuk.
   2. Isi dan kebenaran data tanggung jawab RT/RW masing-masing.
   3. PIN dan email tanggung jawab pemilik akun, jangan dibagikan ke orang lain.
   4. Pengumuman publik jangan berisi data pribadi seperti NIK atau nama warga yang nunggak.
   5. Superadmin berhak menonaktifkan wilayah yang menyalahgunakan web.
   6. Penindakan tetap offline lewat musyawarah, web ini hanya memudahkan informasi antar warga.
2. Pendaftar wilayah wajib mencentang "Saya setuju dengan Disclaimer" saat daftar wilayah gabung (UI 3); tanpa centang, pendaftaran tidak bisa dikirim.
3. Tautan ke Disclaimer ada di footer web, bisa dibuka siapa saja tanpa masuk.
4. Isi Disclaimer di atas SUDAH final di v4 — jangan diubah tanpa keputusan Masdan (bagian 19, poin 5 sudah terjawab). Di v5, halaman Disclaimer mendapat tombol close/silang (rata kanan di atas daftar, aria-label "Tutup disclaimer"): diklik → kembali ke halaman sebelumnya (bila ada) atau ke beranda.

#### UI 11 — Log histori per wilayah
1. Log mencatat per wilayah: waktu, pelaku_nama, pelaku_peran, aksi, rincian.
2. Isi yang dicatat: tambah/ubah/hapus warga, iuran, kas, surat, pengumuman, persetujuan, reset PIN, ganti peran (tambah/ubah/hapus warga, iuran, kas, surat dicatat bila aksi itu dilakukan lewat panel; data lama localStorage sebelum v4 tidak punya log).
3. Yang bisa membaca log satu wilayah: Admin RT wilayah itu sendiri dan Superadmin. RW TIDAK bisa lihat log RT. Warga TIDAK bisa lihat log.
4. Log TIDAK bisa diubah atau dihapus oleh RT — log adalah bahan musyawarah offline bila ada selisih.
5. Penulisan log hanya lewat fungsi server (lihat bagian 9); anon tidak punya akses baca/tulis apa pun atas tabel log_riwayat.

#### UI 12 — Daftar Periksa Pencocokan (BARU di v6, Superadmin saja)
1. Superadmin membuka Daftar Periksa dari Kelola Wilayah (UI 5).
2. Daftar menampilkan pasangan yang HAMPIR sama: RT yatim (atau pendaftaran menunggu) yang kunci ternormalisasinya tidak persis sama dengan RW mana pun, tetapi dekat — aturan dekat yang dipakai: nomor RW yang diklaim sama DAN (kelurahan_kunci sama tetapi kecamatan_kunci beda, ATAU kecamatan_kunci sama tetapi kelurahan_kunci beda). Tiap baris menampilkan isian RT dan isian RW calonnya berdampingan supaya Superadmin bisa menilai ejaan mana yang benar.
3. Superadmin dapat: (a) hubungkan RT ke RW calon itu (rw_induk_id diisi; bila RT masih menunggu, lanjut ke persetujuan biasa UI 5/UI 6); (b) abaikan pasangan itu (RT tetap yatim, pasangan tidak tampil lagi — dicatat di log). Sistem TIDAK PERNAH menghubungkan pasangan hampir-sama sendiri.
4. Setiap tindakan di UI ini dicatat ke log_riwayat. Admin RW/RT dan warga tidak bisa membuka UI ini.

## 7A. Slug & pencocokan (BARU di v6)
- Formula slug (dihitung server di daftar_wilayah_pengurus, web hanya menampilkan pratinjau dengan formula yang sama): RW → `rw<nomor>-<kelurahan>-<kecamatan>`; RT dengan RW induk terpilih → `rt<nomor>-rw<nomorRW>-<kelurahan>-<kecamatan>`; RT yatim (nomor RW diketik) → `rt<nomor>-rw<nomorRWdiminta>-<kelurahan>-<kecamatan>`. Nomor dinormalisasi: hanya angka, nilai numerik di-pad 2 digit (7 → 07, 13 → 13, 007 → 07). Kelurahan/kecamatan dinormalisasi: huruf kecil, spasi tepi dibuang, rangkaian bukan huruf/angka menjadi satu tanda hubung, tanda hubung tepi dibuang (sama seperti slug kelurahan v5, diperluas ke kecamatan). Contoh: RW 13 Pagelaran Ciomas → rw13-pagelaran-ciomas; RT 07 di bawahnya → rt07-rw13-pagelaran-ciomas.
- Slug disimpan di kolom baru `wilayah.slug` (unik). `wilayah.id` tetap kunci internal dan TIDAK diubah untuk baris lama; baris lama slug-nya = id lamanya (rw13-pagelaran, rt07-rw13-pagelaran). Baris baru id-nya boleh sama dengan slug-nya (seperti v5) supaya kode lama yang memakai id sebagai slug tetap jalan. Link publik memakai slug: `#/rw/<slug>`; RPC wilayah_dari_slug menerjemahkan slug → baris wilayah aktif.
- Kunci pencocokan disimpan terpisah supaya pencocokan tidak bergantung pada parsing slug: `kelurahan_kunci` + `kecamatan_kunci` (hasil normalisasi di atas) dan untuk RT `rw_nomor_diminta` (nomor RW ternormalisasi yang diklaim; untuk RT dengan RW induk terpilih, diisi nomor RW induk itu). Pencocokan persis = rw_nomor_diminta sama + kelurahan_kunci sama + kecamatan_kunci sama. Pencocokan persis hanya membuat RT MUNCUL sebagai calon di Halaman RW — hubungan resmi tetap butuh konfirmasi Ketua RW (atau Superadmin). Hampir sama (aturan UI 12) hanya masuk daftar periksa Superadmin.
- Slug bentrok: bila slug hasil formula sudah dipakai baris lain, pendaftaran ditolak 'wilayah sudah terdaftar' (kecuali jalur klaim UI 3 langkah 9). Slug tidak diberi akhiran acak diam-diam — bentrok berarti wilayah yang sama sudah terdaftar, dan itu memang harus berhenti.
- Catatan jujur: normalisasi tidak memperbaiki salah eja (Pagelaran vs Pagelaraan tetap beda kunci). Karena itu formulir menampilkan pilihan kelurahan/kecamatan yang sudah ada saat mengetik (dari daftar wilayah aktif), dan pasangan hampir-sama ditangani manusia di UI 12.

## 7. Alur pendaftaran wilayah — formulir gabung (v6)

### Alur gabung (yang dibangun di v5 — menggantikan MVP hibrid v4)
- Satu formulir gabung (UI 3): pendaftar mengisi data wilayah + data Ketua yang mengajukan, tanpa PIN, tanpa kode verifikasi.
- Web menyimpan dulu ke database (RPC daftar_wilayah_pengurus): wilayah status='menunggu' + baris pengurus Ketua status='menunggu' (pin_hash NULL — Ketua belum bisa masuk).
- Sesudah tersimpan, web membuka WA ke penyetuju dengan format pesan siap: RT yang RW induknya sudah ada → WA ke Ketua RW; RW baru, atau RT yang RW-nya belum ada → WA ke Superadmin. WA hanya pemberitahuan — persetujuan tetap tombol di panel, karena balas WA tidak bisa membuktikan siapa yang membalas.
- Penyetuju menyetujui di panel lewat RPC setujui_wilayah (UI 5 untuk Superadmin, UI 6 untuk Ketua RW): SATU klik mengaktifkan wilayah + Ketua bersamaan; server membuat PIN sementara + kode pemulihan untuk Ketua, penyetuju mengirim keduanya lewat WA. Ketua masuk dengan PIN sementara dan wajib ganti PIN saat pertama masuk.
- Penyetuju menolak lewat RPC tolak_wilayah: baris wilayah + baris pengajuan Ketua DIHAPUS, sehingga pendaftar bisa mendaftar ulang dengan data yang sama.
- Bila RW baru mendaftar sesudah ada RT yang mengaku di bawahnya: RW mengonfirmasi daftar RT yang mengaku di bawahnya itu di Halaman RW (UI 6).
- Alasan gabung: Ketua yang mengajukan langsung tercatat sebagai pengurus wilayahnya dan langsung punya akses sesudah disetujui — tidak ada lagi dua formulir terpisah (daftar wilayah, lalu daftar pengurus) dan tidak ada lagi PIN yang dibuat pendaftar sendiri lalu harus diingat berhari-hari sambil menunggu persetujuan.

### Tiga skenario pendaftaran (v6)
- Skenario A — RW daftar duluan: Ketua RW daftar (UI 3) → slug kesatuan terbentuk, status menunggu → WA ke Superadmin → Superadmin setujui (UI 5) → kesatuan aktif, slug aktif sebagai link publik, Ketua RW terima PIN sementara + kode lewat WA → Ketua RW masuk, wajib ganti PIN → RT di bawahnya daftar lewat Skenario C.
- Skenario B — RT daftar duluan: Ketua RT daftar dengan nomor RW induk diketik (RW belum terdaftar) → RT tersimpan menunggu dengan rw_nomor_diminta + kunci ternormalisasi, slug RT terbentuk → WA ke Superadmin → Superadmin setujui → RT aktif sebagai yatim, Ketua RT terima PIN, RT bisa jalan sendiri → RW-nya didaftarkan (Skenario A) → RT yang kuncinya persis sama muncul di daftar verifikasi Halaman RW → Ketua RW konfirmasi → rw_induk_id terisi, RT resmi anggota kesatuan (slug/data RT tidak berubah). Bila kunci hanya hampir sama, pasangan masuk UI 12 untuk diputuskan Superadmin.
- Skenario C — RT daftar sesudah RW ada: Ketua RT daftar dan memilih RW induk aktif → WA ke Ketua RW → Ketua RW verifikasi di Halaman RW (UI 6) → RT + Ketua aktif bersamaan, PIN dikirim lewat WA.
- Klaim (batch butir 5) adalah varian Skenario A/B untuk wilayah yang barisnya sudah ada tetapi belum punya Ketua: lihat UI 3 langkah 9.

### Kode verifikasi RW: DIHAPUS di v5
- Kode verifikasi RW (yang di v4 diketik Ketua RT saat daftar wilayah/pengurus dan dicocokkan dengan kolom wilayah.kode_verifikasi) DIHAPUS seluruhnya: field kode dihapus dari formulir, RPC baca_kode_verifikasi di-DROP, kolom wilayah.kode_verifikasi dibiarkan NULL sebagai legacy dan tidak dipakai lagi (lihat bagian 9).
- Alasan hapus: (a) WA pemberitahuan + verifikasi di panel sudah membuktikan penyetuju mengenal yang mengajukan — kode tidak lagi menambah bukti; (b) kode disimpan sebagai teks biasa di database (PRD v4 K9), lebih lemah dari PIN yang di-hash; (c) membagikan kode di luar web adalah beban bagi Ketua RW.
- MVP hibrid v4 (RT boleh daftar dulu baru RW atau sebaliknya, dengan kode verifikasi RW) adalah riwayat — digantikan alur gabung v5 di atas.

### Flow tetap (nanti, BUKAN di v6)
- RW dulu yang mendaftar, baru RT-nya bisa daftar.
- RT tidak bisa daftar sebelum RW-nya ada dan aktif.
- Flow tetap ini dicatat di PRD sebagai arah, dan TIDAK dibangun di v6 — keputusan Masdan 30 Nov 2026: RT boleh daftar duluan (Skenario B). Perubahan ke flow tetap adalah revisi PRD naik versi berikutnya, bukan perubahan diam-diam di v6.

## 8. Alur lupa PIN — lengkap per tier (ringkasan alur ada di UI 9; bagian ini alur ujung-ke-ujung)
1. Tier 3 — pengurus lupa PIN → klik "Lupa PIN" di halaman masuk → WA ke Pak RT (format siap) → Pak RT reset di Kelola Pengurus → panel buat PIN sementara + kode pemulihan baru → Pak RT kirim keduanya lewat WA (format siap) → pengurus masuk dengan PIN sementara → wajib ganti PIN saat pertama masuk → PIN sementara mati, PIN baru berlaku.
2. Jalur darurat bila pengurus juga kehilangan kode pemulihan: tetap lewat Pak RT (reset dari panel, UI 4) — kode pemulihan bukan satu-satunya jalan; reset oleh Admin RT selalu tersedia.
3. Tier 2 — Ketua RT / Ketua RW lupa PIN → klik "Lupa PIN" → WA ke Superadmin (format siap, nomor lewat RPC wa_superadmin) → Superadmin reset dari Kelola Pengurus → kirim PIN sementara + kode pemulihan baru lewat WA → Ketua wajib ganti PIN saat pertama masuk.
4. Tier 1 — Superadmin lupa PIN: TIDAK ada WA dan tidak ada yang bisa meresetnya dari panel. Superadmin memakai kode pemulihan sendiri lewat formulir kode pemulihan di halaman lupa PIN (nama + wilayah + kode + PIN baru). Kode pemulihan Superadmin dibuatkan untuk seed Superadmin; bila kode itu hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard. Fallback ini DIPUTUSKAN di v5 (lihat bagian 19, poin 8 — sudah terjawab).
5. Yang TIDAK ada di alur ini: kirim tautan reset ke email, kirim kode 6 angka ke email, halaman buat PIN baru lewat email — semuanya TIDAK dibuat di v5 (lihat bagian 16).

## 9. Skema database (Supabase proyek DB-web-rtrw — dikerjakan Pekerja 1, dicatat di sini sebagai acuan)

### 9A. Tabel pengurus — tambah 8 kolom (kolom lama id, jabatan, nama, wa tidak diubah)
| Kolom | Jenis / aturan | Keterangan |
|---|---|---|
| pin_hash | text | Hash SHA-256 dari PIN; TIDAK PERNAH tulisan biasa |
| kode_pemulihan_hash | text | Hash SHA-256 dari kode pemulihan; null bila sudah dipakai / belum ada |
| status | text, NOT NULL, default 'menunggu', check ('menunggu', 'aktif', 'nonaktif') | Pendaftaran baru selalu 'menunggu' |
| peran | text, NOT NULL, default 'pengurus', check ('superadmin', 'admin_rw', 'admin_rt', 'pengurus') | Peran dasar v4; batas menu rinci per jabatan TIDAK di v4 |
| email | text, NOT NULL, default '' | Hanya disimpan; tidak dipakai kirim apa pun di v4 |
| wilayah_id | text | Wilayah pengurus (contoh seed: 'rt07-rw13-pagelaran') |
| pin_sementara | boolean, NOT NULL, default false | true = PIN dari reset, wajib diganti saat pertama masuk |
| dibuat | timestamptz, NOT NULL, default now() | Waktu pendaftaran |

### 9B. Tabel wilayah — baru
| Kolom | Jenis / aturan | Keterangan |
|---|---|---|
| id | text, primary key | Contoh seed: 'rt07-rw13-pagelaran' |
| jenis | text, NOT NULL, check ('rt', 'rw') | RT atau RW |
| nomor | text, NOT NULL | Contoh: '07' (RT) / '13' (RW) |
| kelurahan | text, NOT NULL, default '' | Contoh seed: 'Pagelaran' |
| kecamatan | text, NOT NULL, default '' | Contoh seed: 'Ciomas' |
| kota | text, NOT NULL, default '' | Contoh seed: 'Kabupaten Bogor' |
| provinsi | text, NOT NULL, default '' | Contoh seed: 'Jawa Barat' |
| ketua_nama | text, NOT NULL, default '' | Nama Ketua wilayah |
| ketua_wa | text, NOT NULL, default '' | Nomor WA Ketua |
| ketua_email | text, NOT NULL, default '' | Email Ketua; hanya disimpan di v4 |
| rw_induk_id | text | ID RW induk untuk RT; null bila RW belum terdaftar atau bila jenis = RW |
| kode_verifikasi | text | LEGACY di v5 — kolom dibiarkan NULL, tidak dipakai lagi dan tidak perlu migrasi hapus kolom. Kode verifikasi RW DIHAPUS di v5 (lihat bagian 7); jangan diisi, jangan dibaca |
| status | text, NOT NULL, default 'menunggu', check ('menunggu', 'aktif', 'nonaktif') | Wilayah baru selalu 'menunggu' |
| dibuat | timestamptz, NOT NULL, default now() | Waktu pendaftaran |
| slug | text, unik (BARU v6) | Slug publik kesatuan/wilayah (formula bagian 7A). Baris lama diisi slug = id lama (grandfather). Link publik memakai slug ini |
| kelurahan_kunci | text, NOT NULL default '' (BARU v6) | Kelurahan ternormalisasi untuk pencocokan (huruf kecil, bukan huruf/angka → '-') |
| kecamatan_kunci | text, NOT NULL default '' (BARU v6) | Kecamatan ternormalisasi untuk pencocokan |
| rw_nomor_diminta | text (BARU v6) | Untuk RT: nomor RW ternormalisasi yang diklaim (dari RW induk terpilih atau ketikan pendaftar). NULL untuk RW. Kunci pencocokan RT yatim ke RW |

### 9C. Tabel log_riwayat — baru
| Kolom | Jenis / aturan | Keterangan |
|---|---|---|
| id | text, primary key, default gen_random_uuid()::text | ID unik log |
| wilayah_id | text | Wilayah tempat kejadian |
| waktu | timestamptz, NOT NULL, default now() | Kapan kejadian |
| pelaku_nama | text, NOT NULL, default '' | Siapa yang berbuat |
| pelaku_peran | text, NOT NULL, default '' | Peran pelaku saat itu |
| aksi | text, NOT NULL | Apa yang dilakukan |
| rincian | text, NOT NULL, default '' | Rincian tambahan |

### 9D. Seed awal (sudah dimasukkan Pekerja 1)
- Wilayah (2 baris, sesudah perbaikan Pekerja 5, 24 Nov 2026): (1) RT 07 — id 'rt07-rw13-pagelaran', jenis 'rt', nomor '07', kelurahan 'Pagelaran', kecamatan 'Ciomas', kota 'Kabupaten Bogor', provinsi 'Jawa Barat', ketua_nama 'Masdan', ketua_wa '', ketua_email '', rw_induk_id 'rw13-pagelaran' (kini di bawah RW 13), kode_verifikasi null (legacy v5, tidak dipakai lagi), status 'aktif'. (2) RW 13 — id 'rw13-pagelaran', jenis 'rw', nomor '13', kelurahan 'Pagelaran', kecamatan 'Ciomas', kota 'Kabupaten Bogor', provinsi 'Jawa Barat', ketua_nama '', ketua_wa '', ketua_email '', rw_induk_id null, kode_verifikasi null (legacy v5), status 'aktif' (ketua kosong karena RW 13 di-seed hanya sebagai induk RT 07 supaya halaman RW bisa didemokan).
- Superadmin awal: nama 'Masdan', jabatan 'Superadmin', peran 'superadmin', status 'aktif', wa '', email '', wilayah_id 'rt07-rw13-pagelaran', pin_hash = hash SHA-256 dari PIN awal '1234' (PIN lama), kode_pemulihan_hash null, pin_sementara false. TIDAK ada pengurus contoh lain yang di-seed.

### 9E. RPC SECURITY DEFINER (hash dihitung di server; hash tidak pernah keluar ke browser)
Daftar LENGKAP semua RPC yang ada sekarang (sesudah revisi batch v5, 25 Nov 2026 — 6 RPC baru ditambah, 2 RPC di-DROP, guard ditambah di setujui/tolak_pengurus). Semua RPC admin memakai token sesi sebagai parameter pertama (p_token) — tanda tangan lama tanpa token DIHAPUS di server (DROP), jadi tidak bisa lagi dipanggil. Peran + wilayah pemohon SELALU diambil server dari baris sesi (tabel sesi, bagian 9G), bukan dari parameter browser. RPC yang tetap anon (tanpa token): daftar_wilayah_pengurus, daftar_pengurus_aktif, daftar_superadmin_aktif, wa_superadmin, verifikasi_pin (penerbit token), pakai_kode_pemulihan_wilayah.

Perubahan RPC di v6 Fase 1 (semua HANYA diterapkan ke DB live sesudah gerbang Budi/Masdan): (a) `daftar_wilayah_pengurus` — parameter baru p_rw_nomor_diminta; server menghitung slug formula baru + kunci ternormalisasi; jalur klaim bila slug/id sudah ada tetapi wilayah belum punya Ketua; (b) `tambah_pengurus` — peran admin_rw diizinkan HANYA bila p_wilayah_id = wilayah RW sesi; (c) `daftar_rt_menunggu_rw` — diperluas: RT menunggu dengan rw_induk_id = RW itu ATAU RT (menunggu/aktif) yatim yang kuncinya persis sama; (d) `setujui_wilayah` — admin_rw juga boleh menyetujui RT yatim yang kuncinya persis sama (sekalian mengisi rw_induk_id); (e) `ubah_wilayah` — slug TIDAK ikut berubah, kunci ternormalisasi dihitung ulang dari kelurahan/kecamatan baru; (f) RPC baru: `cari_rt_calon(p_rw_nomor, p_kelurahan, p_kecamatan)` anon (hanya id, nomor, kelurahan, ketua_nama RT yang kuncinya persis sama), `daftar_periksa_cocok(p_token)` khusus superadmin (pasangan hampir sama aturan UI 12), `hubungkan_rt_yatim(p_token, p_rt_id, p_rw_id)` untuk RT aktif yatim, `setujui_klaim_wilayah(p_token, p_wilayah_id)` khusus superadmin, `ubah_kontak_saya(p_token, p_wa, p_email)`, `ubah_kontak_pengurus(p_token, p_pengurus_id, p_wa, p_email)`, `wilayah_dari_slug(p_slug)` anon (baris wilayah aktif dari slug). Helper normalisasi server: `_kunci_teks(text)` + `_nomor_norm(text)` (internal, tanpa GRANT).

| Fungsi | Masukan | Keluaran / perilaku |
|---|---|---|
| verifikasi_pin(p_nama, p_pin, p_wilayah_id) | nama, PIN, wilayah_id | Kembalikan baris (id, nama, jabatan, peran, wilayah_id, status, pin_sementara, token) HANYA bila status='aktif' dan PIN cocok; bila tidak cocok kembalikan kosong. Token = 64 karakter hex acak, berlaku 8 jam (lihat 9G). TIDAK mengembalikan pin_hash / kode_pemulihan_hash. |
| keluar_sesi(p_token) | token | Hapus token dari tabel sesi (logout). Token tidak dikenal → false. |
| daftar_pengurus_aktif(p_wilayah_id) | wilayah_id | Daftar pengurus AKTIF di satu wilayah — hanya kolom non-sensitif (id, nama, jabatan, peran, wilayah_id, status), tanpa hash. Dipakai halaman masuk (UI 1) dan lupa PIN. Anon. |
| daftar_wilayah_pengurus(p_jenis, p_nomor, p_kelurahan, p_kecamatan, p_kota, p_provinsi, p_ketua_nama, p_ketua_wa, p_ketua_email, p_rw_induk_id) | data wilayah + data Ketua | BARU di v5. Mendaftar wilayah + Ketua bersamaan (formulir gabung UI 3). Validasi: jenis rt/rw; nomor 1–3 angka; kelurahan/Ketua/WA wajib; email format bila diisi; RT + rw_induk diisi → RW harus ada + aktif; RW → rw_induk harus null. Id wilayah dibangun seperti app.js v4 (slug huruf kecil). Id duplikat → exception 'wilayah sudah terdaftar'. Insert wilayah status='menunggu', kode_verifikasi NULL; insert pengurus Ketua (jabatan 'Ketua RT'/'Ketua RW', peran admin_rt/admin_rw, status='menunggu', pin_hash NULL, kode_pemulihan_hash NULL, pin_sementara false). Kembalikan id wilayah. Anon. |
| setujui_wilayah(p_token, p_wilayah_id) | token, id wilayah | BARU di v5. Superadmin: wilayah mana pun. admin_rw: hanya RT yang rw_induk_id-nya = wilayah sesi. Wilayah harus status='menunggu', bila tidak → kembalikan kosong. Cari Ketua (peran admin_rt/admin_rw, wilayah_id sama, status='menunggu'); bila tidak ada → exception (rollback atomik). Buat PIN sementara (4 angka acak) + kode pemulihan (8 karakter), update wilayah → 'aktif', update Ketua → 'aktif' + hash PIN + hash kode + pin_sementara=true. Kembalikan (pin, kode) sekali ke penyetuju untuk dikirim lewat WA. Dipakai UI 5 dan UI 6. |
| tolak_wilayah(p_token, p_wilayah_id) | token, id wilayah | BARU di v5. Cek peran sama seperti setujui_wilayah. Hanya bila wilayah status='menunggu'. Hapus pengurus Ketua yang masih menunggu (peran admin_rt/admin_rw, wilayah_id, status='menunggu'), lalu hapus baris wilayah. Kembalikan true bila terhapus. Pendaftar bisa mendaftar ulang. Dipakai UI 5 dan UI 6. |
| tambah_pengurus(p_token, p_nama, p_jabatan, p_wa, p_email, p_wilayah_id) | token, data pengurus | BARU di v5. Peran token HANYA superadmin/admin_rt; cakupan via _boleh_wilayah. Validasi: nama/WA wajib, email format bila diisi, wilayah ada + aktif. Duplikat (nama+wilayah, status menunggu/aktif) → exception. Buat PIN sementara (4 angka acak) + kode pemulihan (8 karakter), insert pengurus peran='pengurus', status='aktif', pin_sementara=true. Kembalikan (pin, kode). Dipakai UI 4. |
| daftar_superadmin_aktif() | — | BARU di v5. Daftar superadmin AKTIF — hanya kolom non-sensitif (id, nama, jabatan, wilayah_id), tanpa hash. Dipakai tab Superadmin halaman masuk (UI 1). Anon. |
| wa_superadmin() | — | BARU di v5. Nomor WA superadmin aktif pertama (order by dibuat), '' bila kosong/tidak ada. Dipakai lupa PIN Tier 2 (UI 9). Anon. Nomor WA Superadmin adalah data publik by design (lihat bagian 10, K14). |
| daftar_pengurus(p_nama, p_jabatan, p_wa, p_email, p_kode_verifikasi, p_pin, p_wilayah_id) | — | DIHAPUS di v5 (DROP). Pendaftaran pengurus publik tidak ada lagi (lihat UI 2). Pengurus Tier 3 hanya ditambah lewat tambah_pengurus dari dalam panel. |
| atur_pin_baru(p_token, p_pin_lama, p_pin_baru) | token, PIN lama, PIN baru | true bila PIN lama cocok dan PIN baru tersimpan (pin_sementara dimatikan); false bila PIN lama salah. PIN baru divalidasi server: harus 4–6 angka (^[0-9]{4,6}$). Hanya pemilik token itu sendiri. Dipakai ganti PIN (UI 8). |
| buat_kode_pemulihan_baru(p_token, p_pin) | token, PIN | Kembalikan kode pemulihan baru (sekali tampil) bila PIN cocok; hanya pemilik token itu sendiri. Dipakai UI 8. |
| profil_pengurus(p_token) | token | Hanya profil pemilik token (id, nama, jabatan, peran, wilayah_id, wa, email, ada_kode). Dipakai Akun saya (UI 8) dan validasi token di web. |
| pakai_kode_pemulihan_wilayah(p_nama, p_wilayah_id, p_kode, p_pin_baru) | nama, wilayah_id, kode, PIN baru | true bila kode cocok dan status='aktif'; kode langsung dikosongkan sesudah dipakai (sekali pakai); pin_sementara dimatikan. PIN baru divalidasi server: harus 4–6 angka (^[0-9]{4,6}$). Anon. RPC lama pakai_kode_pemulihan (nama saja) SUDAH DIHAPUS. |
| tulis_log(p_token, p_aksi, p_rincian, p_wilayah_target DEFAULT NULL) | token, aksi, rincian, wilayah target (opsional) | Menulis satu baris ke log_riwayat. wilayah_id + pelaku_nama + pelaku_peran diambil server dari baris sesi — TIDAK LAGI dari parameter, jadi log tidak bisa dipalsukan dari browser. Bila p_wilayah_target diisi (dan cakupan wilayah pemohon mengizinkan), log tercatat di wilayah TARGET — atribusi log lintas wilayah SUDAH diperbaiki (lihat §19 poin 9). Tanpa token valid → exception 'token sesi tidak valid'. |
| baca_log(p_token, p_wilayah_id) | token, wilayah_id | Daftar log satu wilayah. Superadmin boleh baca semua wilayah (p_wilayah_id kosong = semua); peran lain hanya wilayahnya sendiri (p_wilayah_id di luar wilayah sesi diabaikan). Dipakai UI 11. |
| daftar_semua_pengurus(p_token, p_wilayah_id) | token, wilayah_id | Daftar pengurus satu wilayah (menunggu / aktif / nonaktif). Masking kolom: wa/email HANYA untuk superadmin + admin_rt wilayah itu. Pengurus biasa (L4) mengembalikan [] — _boleh_wilayah('pengurus') = false, jadi tidak ada baris sama sekali, bukan baris tanpa kontak. DIUBAH di v6 (amendemen reviewer R5, 30 Nov 2026, mengikuti bagian 5 L2 + UI 4): admin_rw hanya mendapat baris wilayah RW-nya sendiri (p_wilayah_id harus = wilayah RW sesi) DENGAN wa/email (dibutuhkan form ubah UI 4); baris RT anak TIDAK lagi dikembalikan ke admin_rw (keputusan koordinator v4 yang memberi baris RT anak tanpa kontak DICABUT di v6 supaya batas kesatuan tegas). Kolom pengurus.kode_verifikasi SUDAH DI-DROP — RPC ini tidak lagi mengembalikan kode verifikasi pendaftar; UI tidak lagi menampilkannya. Dipakai UI 4. |
| setujui_pengurus(p_token, p_pengurus_id) | token, id pengurus | menunggu → aktif. Hanya bila cakupan wilayah sesi mengizinkan. GUARD v5: bila target peran IN ('admin_rt','admin_rw') AND target status='menunggu' → return false — Ketua hanya disetujui lewat setujui_wilayah (UI 5/UI 6). Target Superadmin DITOLAK bila pemohon bukan Superadmin itu sendiri (guard server N1; UI menyembunyikan tombol Setujui/Tolak pada kartu Superadmin bila sesi bukan Superadmin itu). Dipakai UI 4. |
| tolak_pengurus(p_token, p_pengurus_id) | token, id pengurus | Hapus pendaftaran menunggu. Hanya bila cakupan wilayah sesi mengizinkan. GUARD v5: bila target peran IN ('admin_rt','admin_rw') AND target status='menunggu' → return false — Ketua hanya ditolak lewat tolak_wilayah (UI 5/UI 6). Target Superadmin DITOLAK bila pemohon bukan Superadmin itu sendiri (guard server N1; UI menyembunyikan tombol). Dipakai UI 4. |
| ubah_pengurus(p_token, p_pengurus_id, p_jabatan, p_peran, p_status) | token, id, jabatan, peran, status | Ubah jabatan/peran/status. Pengangkatan ke admin_rt / admin_rw / superadmin HANYA bila peran token = superadmin; target Superadmin hanya boleh diubah dirinya sendiri. Dipakai UI 4 dan angkat Admin (UI 5). |
| reset_pin_admin(p_token, p_pengurus_id) | token, id pengurus | Kembalikan (pin sementara, kode pemulihan baru) untuk pengurus aktif; PIN lama langsung tidak berlaku. Target Superadmin DITOLAK bila pemohon bukan Superadmin itu sendiri (guard server N1; UI menyembunyikan tombol Reset PIN pada kartu Superadmin bila sesi bukan Superadmin itu). Dipakai UI 4. |
| daftar_semua_wilayah(p_token) | token | Semua RW + RT beserta statusnya. Hasil TANPA kolom kode_verifikasi (tidak pernah keluar lewat RPC ini). Masking: ketua_wa / ketua_email dikosongkan untuk peran pengurus (hanya superadmin + admin wilayah itu yang melihat kontak ketua). Dipakai UI 5 dan filter log Superadmin. |
| baca_kode_verifikasi(p_token, p_wilayah_id) | — | DIHAPUS di v5 (DROP). Kode verifikasi RW tidak ada lagi (lihat bagian 7). |
| ubah_wilayah(p_token, p_wilayah_id, p_nomor, p_kelurahan, p_kecamatan, p_kota, p_provinsi, p_ketua_nama, p_ketua_wa, p_ketua_email, p_kode_verifikasi, p_rw_induk_id) | token + 11 param | Ubah data wilayah. Cakupan wilayah via sesi (superadmin semua; admin_rt wilayahnya sendiri). admin_rw DITOLAK di RPC ini (perbaikan Pekerja 5) — admin_rw hanya boleh verifikasi RT lewat ubah_status_wilayah. Parameter p_kode_verifikasi di v5 tidak lagi dipakai (legacy; server men-null-kan-nya lewat nullif). Formulir ubah wilayah masih mengirim '' sebagai legacy dan param dipertahankan di tanda tangan supaya pemanggilan RPC tidak rusak. Dipakai UI 5. |
| ubah_status_wilayah(p_token, p_wilayah_id, p_status) | token, id wilayah, status | Ubah status wilayah. Superadmin: wilayah mana pun. admin_rw: hanya RT yang rw_induk_id-nya = wilayah sesi (verifikasi RT, UI 6). admin_rt / pengurus: tidak boleh. Dipakai UI 5 dan UI 6. |
| daftar_rt_menunggu_rw(p_token, p_rw_id) | token, id RW | Daftar RT berstatus 'menunggu' yang rw_induk_id-nya = RW itu. Superadmin: RW mana pun; admin_rw: hanya RW-nya sendiri; admin_rt: hanya RW induk wilayahnya. Dipakai UI 6. |

Semua fungsi di atas memakai SECURITY DEFINER dengan search_path = public, extensions; hash dihitung dengan extensions.digest(..., 'sha256') (pgcrypto terpasang di skema extensions, bukan public). Helper internal _sesi_valid / _boleh_wilayah TIDAK diberi GRANT ke siapa pun.

### 9G. Sistem token sesi (F1 — dikerjakan Pekerja 1, dipakai web oleh Pekerja 2)
- Tabel sesi: kolom pengurus_id, token_hash (SHA-256 dari token, bukan token aslinya), peran, wilayah_id, kadaluarsa (waktu terbit + 8 jam). RLS aktif TANPA kebijakan anon dan TANPA GRANT apa pun atas tabel sesi — tabel tidak bisa dibaca/ditulis langsung oleh anon.
- Penerbitan: verifikasi_pin yang berhasil membuat token acak 32 byte (64 karakter hex), menyimpan HASH-nya di sesi, dan mengembalikan token ASLI sekali ke browser. PIN salah / nama tidak ada / tidak aktif → kosong, tanpa token.
- Penyimpanan di web: token disimpan di sessionStorage bersama objek sesi (app.js simpanSesi); TIDAK PERNAH di localStorage. Tab ditutup = sesi hilang.
- Validasi: ada DI DALAM tiap fungsi (helper _sesi_valid: hash token cocok + belum kadaluarsa; _boleh_wilayah: superadmin semua wilayah, admin_rt wilayahnya sendiri, admin_rw wilayahnya sendiri + RT di bawahnya). GRANT EXECUTE saja tidak memberi akses — tanpa token valid fungsi mengembalikan false/kosong (tulis_log melempar exception 'token sesi tidak valid').
- Logout: tombol Keluar memanggil keluar_sesi(p_token) lalu menghapus sesi lokal. Token palsu / kadaluarsa di sessionStorage → web melempar pengguna ke halaman masuk dengan pesan "Sesi habis, masuk lagi" (cek sekali per muat halaman lewat profil_pengurus).
- Batasan yang diketahui: token yang bocor tetap berlaku sampai 8 jam / kadaluarsa (tidak ada daftar blokir token); pakai_kode_pemulihan_wilayah tetap anon tanpa rate limit (lihat bagian 18).

### 9F. RLS + GRANT (anon)
- Tabel pengurus: RLS aktif. GRANT INSERT anon ke tabel pengurus DICABUT (perbaikan Pekerja 5) — pendaftaran pengurus HANYA lewat RPC daftar_wilayah_pengurus + tambah_pengurus, bukan INSERT langsung. TIDAK ADA SELECT anon atas pengurus. TIDAK ADA GRANT SELECT atas pengurus untuk anon.
- Batas peran admin_rw (perbaikan Pekerja 5, DIUBAH di v6 amendemen reviewer R1–R5 30 Nov 2026 mengikuti bagian 5 L2 + UI 4): admin_rw DITOLAK di ubah_wilayah. Di setujui_pengurus, tolak_pengurus, ubah_pengurus, dan reset_pin_admin, admin_rw DIIZINKAN HANYA atas target yang wilayah_id-nya sama persis dengan wilayah RW sesi (kesetaraan ketat, bukan _boleh_wilayah yang ikut mengizinkan RT anak); guard Ketua menunggu, guard N1, dan aturan pengangkatan admin hanya Superadmin tetap berlaku. admin_rw juga boleh: ubah_status_wilayah (verifikasi RT anaknya), daftar_rt_menunggu_rw (RW-nya sendiri), tambah_pengurus + ubah_kontak_pengurus untuk wilayah RW-nya, dan tulis_log. daftar_semua_pengurus untuk admin_rw hanya baris wilayah RW-nya sendiri dengan wa/email (lihat 9E).
- Tabel wilayah: RLS aktif. Anon boleh SELECT hanya wilayah status='aktif' (untuk pilih wilayah + halaman RW). GRANT INSERT anon ke tabel wilayah DICABUT di v5 (REVOKE + DROP policy "daftar wilayah menunggu") — pendaftaran wilayah HANYA lewat RPC daftar_wilayah_pengurus, bukan INSERT langsung. GRANT: select atas wilayah untuk anon (insert dicabut).
- Tabel log_riwayat: RLS aktif. TIDAK ADA kebijakan anon sama sekali. TIDAK ADA GRANT select/insert/update/delete atas log_riwayat untuk anon. Baca/tulis log hanya lewat fungsi server (tulis_log / baca_log, bertoken).
- Tabel sesi: RLS aktif TANPA kebijakan anon dan TANPA GRANT apa pun (lihat 9G).
- GRANT EXECUTE atas semua RPC di bagian 9E diberikan ke anon dan authenticated. GRANT saja tidak memberi akses ke RPC admin — validasi token + peran ada DI DALAM fungsi (lihat 9G).
- Tabel lama v3 (pengaturan, kk, anggota_kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat) dan bucket rtrw-foto tetap seperti v3; aturan akses data warga (bagian 13) tetap berlaku.

### 9H. Fase 2 — data operasional per kesatuan (TERPISAH, gerbang sendiri)
- Kondisi sekarang (terverifikasi dari kode 30 Nov 2026): tabel operasional di Supabase (pengaturan, kk, anggota_kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat) TIDAK punya kolom wilayah; web menyimpan data operasional di localStorage satu kunci `website-rt-data` per perangkat (bukan per wilayah); supabase.js hanya menyinkronkan info/usaha/telp_penting dan itu pun masih satu untuk semua wilayah (tanpa label), dan kuncinya masih placeholder sehingga praktiknya offline. Catatan jujur di app.js barPilihWilayah mengakui hal yang sama.
- Rancangan Fase 2: tambah kolom `wilayah_id` (id RT pemilik data) + `rw_id` (id kesatuan) pada kk, iuran, kas, surat, info, usaha, telp_penting; anggota_kk ikut lewat kk_id; nomor_surat + pengaturan menjadi per RT (PK gabungan wilayah_id). Semua akses panel lewat RPC bertoken yang memeriksa `_boleh_wilayah` dari sesi (anon tetap ditolak total untuk kk/anggota_kk/iuran/kas/surat/nomor_surat/pengaturan). Data publik (info, usaha, telp_penting) dibaca anon HANYA lewat RPC publik per slug kesatuan, tidak lagi SELECT bebas satu tabel untuk semua.
- Kunci localStorage menjadi per kesatuan (`website-rt-data-<slug>`), dengan migrasi: data lokal lama tanpa label dianggap milik kesatuan dari sesi pertama yang masuk (RT 07/RW 13 untuk data Masdan sekarang) dan diberi label itu saat sinkron pertama. Mode `?demo` tetap lokal murni.
- Urutan yang disarankan Budi: (1) info, usaha, telp_penting per kesatuan dulu (data publik, risiko privasi paling kecil, langsung terasa di frontend per slug); (2) baru kk/anggota_kk/iuran/kas/surat/nomor_surat/pengaturan sesudah Masdan memutuskan gerbang privasi data warga. Fase 2 tidak dimulai sebelum Fase 1 lulus QC + keputusan itu.

## 10. Aturan keamanan
- K1. PIN dan kode pemulihan TIDAK PERNAH disimpan sebagai tulisan biasa — hanya hash SHA-256 (pin_hash, kode_pemulihan_hash). PIN awal seed '1234' pun disimpan sebagai hash.
- K2. Anon TIDAK BISA membaca hash PIN: tidak ada kebijakan SELECT apa pun atas tabel pengurus untuk anon, dan tidak ada GRANT SELECT atas pengurus untuk anon. Daftar nama untuk halaman masuk diambil lewat RPC daftar_pengurus_aktif (tanpa hash). Verifikasi PIN hanya lewat RPC verifikasi_pin.
- K3. Kunci rahasia Supabase (service_role) TIDAK BOLEH ditaruh di kode web; kode web hanya boleh memakai kunci publik anon lewat CDN.
- K4. PIN sementara WAJIB diganti saat pertama masuk (pin_sementara=true mengunci panel sampai PIN diganti lewat UI 8).
- K5. Kode pemulihan SEKALI PAKAI: begitu dipakai lewat pakai_kode_pemulihan, kode langsung dikosongkan (kode_pemulihan_hash = null) dan tidak bisa dipakai kedua kali. Kode pemulihan baru dibuat tiap kali reset PIN (UI 4) dan tiap kali pengurus membuat kode baru (UI 8).
- K6. Log tidak bisa diubah/dihapus RT: tidak ada kebijakan anon atas log_riwayat, dan tidak ada UPDATE/DELETE log untuk siapa pun kecuali pemilik proyek lewat service key.
- K7. WA gratis dari WA masing-masing, bukan dari server: semua WA di v5 (pengajuan wilayah, kirim PIN sementara, lupa PIN, pengingat iuran) dibuka dari WA pengirim sendiri lewat tautan wa.me dengan format pesan siap — TIDAK memakai WA Business API berbayar dari server, dan TIDAK ada pengiriman pesan otomatis dari server.
- K8. Email di v4 hanya kolom simpanan: email disimpan (pengurus + ketua wilayah) tetapi TIDAK dipakai mengirim apa pun — tidak ada verifikasi email, tidak ada tautan reset lewat email (lihat bagian 16).
- K9. [USANG di v5 — lihat K12] Catatan soal kode verifikasi RW sudah tidak berlaku di v5 — lihat K12.
- K10. Data contoh tetap fiktif dari data.js (semua nama, NIK, No. KK, dan nomor HP di data.js adalah fiktif). Data warga asli di luar trial pengurus/wilayah tetap belum dimasukkan.
- K11. Token sesi: token asli (64 hex) hanya ada sekali di tangan browser yang baru masuk dan sebagai hash di tabel sesi; token TIDAK PERNAH ditulis ke localStorage (hanya sessionStorage). Token yang bocor tetap berlaku sampai 8 jam / kadaluarsa — tidak ada daftar blokir token di v4. Tombol Keluar memanggil keluar_sesi untuk menghapus token di server.
- K12. Kode verifikasi RW DIHAPUS di v5 (K9 di atas tidak berlaku lagi): tidak ada lagi field kode di formulir, RPC baca_kode_verifikasi di-DROP, kolom wilayah.kode_verifikasi dibiarkan NULL sebagai legacy dan tidak dipakai lagi. Bukti pengajuan yang cukup di v5 adalah WA pemberitahuan + verifikasi di panel oleh penyetuju yang mengenal pengaju.
- K13. Ketua TIDAK membuat PIN sendiri (keputusan Masdan 25 Nov 2026 10:42 WIB): pin_hash Ketua NULL saat pengajuan (tidak bisa masuk — status juga 'menunggu'). PIN sementara + kode pemulihan dibuat SERVER saat penyetuju menyetujui (setujui_wilayah) atau saat Ketua/Admin RT menambah pengurus (tambah_pengurus) dan saat reset PIN (reset_pin_admin), lalu dikirim lewat WA. PIN sementara wajib diganti saat pertama masuk (K4).
- K14. Nomor WA Superadmin adalah data publik by design di v5 (sama seperti ketua_wa wilayah yang sudah bisa dibaca anon lewat SELECT wilayah aktif): RPC wa_superadmin() mengembalikannya ke anon untuk keperluan lupa PIN Tier 2. Bila kosong, halaman lupa PIN menampilkan pesan "Nomor WA Superadmin belum diisi — hubungi Masdan langsung".

## 11. Arah desain (tetap dari v3)
- **Pola tata letak (Hangat ramah HP):** tab bawah seperti aplikasi HP, kartu besar membulat, ikon garis, tombol tambah mengambang.
- **Nuansa:** Berani: kontras tinggi, blok warna penuh, judul sangat besar, sudut tegas.
- **Tata letak:** Tab bawah seperti aplikasi HP.
- **Warna & font:** warna bawaan template dulu atas perintah Masdan 19 Nov 2026 17:08 WIB: utama #2c6e49, aksen #e2723b, font Nunito, radius 18px
- **Tipografi:** skala ukuran jelas (48/32/20/16 px), isi 16–18 px, tinggi baris 1.5.
- **Animasi:**
  - elemen muncul (fade + naik 16 px, 400–600 ms) saat masuk layar, pakai IntersectionObserver.
  - kartu & tombol terangkat 2–4 px dengan bayangan saat disentuh kursor (200 ms).
  - Semua animasi mati bila pengguna memilih `prefers-reduced-motion`.
- **Hindari tampilan template:** jangan semua bagian rata tengah; jangan tiga kartu kembar tanpa variasi; jangan gradien ungu-biru acak; jangan emoji sebagai ikon; beri jarak antarbagian yang lega (minimal 96 px di laptop).
- 12 UI mengikuti pola yang sama (kartu besar membulat, tab bawah di HP, tombol jelas, pesan kesalahan yang bisa dimengerti warga).

## 12. Persyaratan
- R1. Buka index.html di browser
- R2. Klik Pengurus, pilih wilayah, pilih nama, masukkan PIN
- R3. Ubah identitas RT di Pengaturan; ubah PIN di Akun saya (bukan lagi di Pengaturan)
- R4. Buka https://web-rtrw.pages.dev di browser
- R5. Matikan internet, lalu buka web: data cadangan tetap tampil

**Wajib dipertahankan (jangan dihapus, diganti nama, atau dipindah ke elemen lain):**
- Kredit Template oleh Maliki Saputra (footer "Template oleh @malikisaputra", komentar kepala berkas, LICENSE)
- Berkas data (isinya boleh diganti, struktur & nama field jangan): data.js, tema.js
- #btnAtur #btnMode #btnPanel #cetak #fontTema #isi #merekSub #modal #modalIsi #navBawah #navSamping #toast [data-bagian] [data-tema-nama]
- Kelas yang dibuat oleh JavaScript tetap harus punya gaya di CSS.
- Kunci localStorage `website-rt-data` (dan `website-rt-demo` untuk mode `?demo`) tetap dipakai sebagai cadangan lokal.

**Cara uji fitur setelah diubah:**
1. Buka index.html: tampil tanpa error di Console
2. Semua fitur di daftar fitur dicoba satu per satu, termasuk 12 UI
3. HP 375 px tanpa scroll samping
4. Buka https://web-rtrw.pages.dev: tampil tanpa error di Console
5. Matikan internet, muat ulang web: data tetap tampil dari cadangan localStorage
6. Ubah satu data saat online, cek di Supabase: perubahan tersimpan di tabel
7. Ketua baru diajukan lewat formulir gabung (UI 3); sebelum disetujui, masuk ditolak; sesudah disetujui, Ketua masuk dengan PIN sementara dan wajib ganti PIN saat pertama masuk
8. Coba baca tabel pengurus langsung dengan kunci anon (tanpa RPC): ditolak / kosong — hash tidak bisa dibaca

## 13. Aturan akses data (gerbang privasi v3 — sebagian diputuskan di v4)
- Yang publik (boleh dilihat siapa saja tanpa login): info/pengumuman, List Usaha, No Telp Penting, galeri kegiatan, kartu Bayar iuran sebagai info, daftar wilayah aktif, kartu-kartu RT di Halaman RW (data publik saja). Di v6 ini berlaku LINTAS kesatuan (frontend publik boleh dilihat lintas RW), sedangkan dashboard/panel tidak pernah lintas RW kecuali Superadmin (bagian 5A).
- Yang TERTUTUP untuk pengunjung tanpa login (anon): data warga & KK (nama, NIK, No. KK, nomor HP), iuran, kas, dan surat. Data ini TIDAK BOLEH tampil di halaman publik.
- Yang TERTUTUP untuk anon dan hanya lewat RPC: PIN/hash PIN, kode pemulihan/hash-nya, daftar pengurus (nama pengurus aktif hanya tampil lewat RPC daftar_pengurus_aktif di halaman masuk), dan seluruh log_riwayat.
- Peringatan v3 yang SUDAH dijawab di v4: PIN tidak lagi hanya cek di browser — PIN dicek lewat server (RPC verifikasi_pin) dan disimpan sebagai hash. Namun PIN tetap PIN 4–6 angka (lihat bagian 18): jangan menulis di web bahwa data warga "aman" hanya karena ada PIN.
- Kunci rahasia Supabase (service_role) TIDAK BOLEH ditaruh di kode web; kode web hanya boleh memakai kunci publik anon lewat CDN.
- Data contoh tetap fiktif dari data.js (semua nama, NIK, No. KK, dan nomor HP di data.js adalah fiktif).

## 14. Fakta yang boleh dipakai
- Cloudflare Pages: proyek web-rtrw, alamat https://web-rtrw.pages.dev, repo https://github.com/kujangputera-droid/web-rtrw, tiap push ke main otomatis tayang; alamat GitHub Pages lama tetap jalan.
- Supabase: proyek DB-web-rtrw, id uoywhmhrlrvldigkhgfj, https://uoywhmhrlrvldigkhgfj.supabase.co, wilayah ap-southeast-1 (Singapura); bucket foto kegiatan rtrw-foto; tabel v3 cocok model data.js (pengaturan, pengurus, kk, anggota_kk, iuran, kas, info, usaha, telp_penting, surat, nomor_surat); galeri kegiatan BUKAN tabel — fotonya di bucket rtrw-foto.
- Seed v4: wilayah 2 baris — RT 07 'rt07-rw13-pagelaran' (di bawah RW 13) + RW 13 'rw13-pagelaran' (Pagelaran, Ciomas, Kabupaten Bogor, Jawa Barat, aktif) + Superadmin 'Masdan' dengan PIN awal '1234' (sebagai hash).
- Nomor darurat nasional Indonesia (terverifikasi dari beberapa sumber, 19 Nov 2026): 112 darurat terpadu, 110 polisi, 113 pemadam kebakaran, 118 dan 119 ambulans, 115 Basarnas, 123 PLN.
- Nomor lokal (Polsek, Puskesmas, RS terdekat, dan lain-lain): [ISI: nomor dari Masdan], jangan mengarang.
- Data usaha asli belum ada; pakai data dummy dulu yang jelas ditandai contoh.
- Fakta email dari riset Budi 24 Nov 2026 (dokumen Supabase): pengirim email bawaan Supabase gratis tapi hanya 2 email per jam dan hanya ke tim sendiri, tidak untuk produksi; SMTP sendiri bisa dipakai di paket gratis (mulai 30 email per jam); penyedia seperti Resend/SendGrid ada paket gratisnya. Fakta ini dicatat sebagai alasan email DITUNDA ke fase skala besar, bukan sebagai janji fitur.
- Bila butuh kontak, harga, atau angka lain, tulis tanda [ISI: …] dan jangan mengarang.

## 15. Larangan (penting)
- Jangan menambah angka (jumlah klien, tahun, rating, statistik) yang tidak tertulis di PRD.
- Jangan menulis harga atau promo yang tidak tertulis di PRD.
- Jangan membuat testimoni, ulasan, atau logo klien.
- Jangan menambah janji atau garansi ("24 jam", "pasti laku").
- Jangan mengarang nama orang, alamat, atau kontak.
- Jangan menambah fitur atau bagian di luar lingkup.
- Jangan memasukkan data warga asli ke web atau ke Supabase — hanya data contoh fiktif dari data.js (pengecualian: data pengurus/wilayah trial yang didaftarkan lewat UI v4).
- Jangan mengandalkan PIN panel sebagai pengaman data; jangan menulis di web bahwa data warga "aman" atau "terkunci" hanya karena ada PIN.
- Jangan menaruh kunci rahasia Supabase (service_role) di kode web.
- Jangan mengarang isi Disclaimer (bagian 6, UI 10 sudah final di v4) dan jangan mengarang nomor lokal (lihat bagian 14).

## 16. Yang TIDAK dibuat di v4 (eksplisit)
1. Verifikasi email — email yang diisi saat daftar TIDAK diverifikasi (tidak ada tautan/kode verifikasi ke email).
2. Reset PIN lewat email — tidak ada halaman lupa PIN lewat email, tidak ada tautan reset ke email, tidak ada kode 6 angka ke email.
3. Pengiriman email apa pun — tidak ada SMTP, tidak ada penyedia email (Resend/SendGrid/dll), tidak ada email sambutan, pemberitahuan, atau pengingat lewat email. Email hanya kolom simpanan, dipakai nanti saat skala besar.
4. Batas menu per jabatan secara rinci — v4 hanya memakai peran dasar (superadmin, admin_rw, admin_rt, pengurus). Menu mana yang boleh dibuka tiap jabatan di luar yang tertulis di bagian 5 dan 6 TIDAK dirinci di v4.
5. Flow tetap "RW dulu baru RT" — v5 memakai alur gabung (bagian 7); flow tetap dicatat sebagai arah nanti dan butuh PRD naik versi.
6. Penindakan lewat web — web tidak dipakai menindak warga; penindakan tetap offline lewat musyawarah.
7. Pemeriksaan keuangan RT oleh RW — RW tidak bisa memeriksa keuangan RT, dan tidak ada UI untuk itu.
8. Jalur laporan RW ke Superadmin di dalam web — dibahas saat diskusi 24 Nov 2026 sebagai kebutuhan, tetapi TIDAK ada UI-nya di 11 UI v4 (lihat bagian 19, poin 6).
9. Pendaftaran pengurus publik — DIHAPUS di v5: tidak ada lagi halaman daftar pengurus dari halaman masuk, tidak ada lagi calon pengurus yang membuat PIN sendiri dan menunggu disetujui. Pengurus Tier 3 hanya ditambah dari dalam panel oleh Ketua/Admin RT (UI 4), dan Ketua wilayah diajukan bersama wilayahnya lewat formulir gabung (UI 3).
10. Reset PIN lewat email — tetap TIDAK dibuat di v5 (lihat poin 2; ditegaskan lagi di sini karena alur lupa PIN ditulis ulang per tier di bagian 8 dan UI 9): tidak ada halaman lupa PIN lewat email, tidak ada tautan reset ke email, tidak ada kode 6 angka ke email.
11. Deploy/database terpisah per RW (Arti B) — TIDAK dibuat di v6; yang dipakai Arti A (1 sistem pusat, slug per kesatuan).
12. Penggabungan otomatis pencocokan hampir-sama — TIDAK dibuat di v6; selalu lewat daftar periksa Superadmin (UI 12).
13. Mengubah slug wilayah yang sudah aktif dari panel — TIDAK dibuat di v6 (slug dikunci sesudah aktif).

## 17. Kriteria selesai

### 17A. Kriteria umum (lanjutan v3)
1. Ketika hasil dicek untuk tujuan T1, maka pola tata letak di bagian 11 terlihat jelas.
2. Ketika hasil dicek untuk tujuan T2, maka buka index.html: tampil tanpa error di Console; Semua fitur di daftar fitur dicoba satu per satu.
3. Ketika hasil dicek untuk tujuan T3, maka tidak ada scroll ke samping di lebar 375 px.
4. Ketika pengguna menjalankan setiap fitur di tabel, maka fitur itu bekerja tanpa error di Console.
5. Ketika halaman dimuat ulang, maka data yang sudah dimasukkan tetap ada.
6. Ketika dibuka di HP lebar 375 px, maka semua tombol bisa ditekan dan tidak ada yang terpotong.
7. Ketika hasil dilihat sekilas, maka nuansa "Berani" terasa (sesuai ciri di bagian 11), bukan tampilan template umum.
8. Ketika seluruh hasil dibaca, maka tidak ada yang melanggar bagian 15 (Larangan).
9. Ketika dibuka https://web-rtrw.pages.dev, maka web tampil tanpa error di Console.
10. Ketika ada push ke main di repo GitHub, maka alamat Cloudflare Pages ikut berubah tanpa langkah manual.
11. Ketika dicek di Supabase, maka tabel v3 + tabel wilayah + tabel log_riwayat ada; kolom baru pengurus ada; seed wilayah + Superadmin ada.
12. Ketika internet dimatikan lalu web dimuat ulang, maka data tetap tampil dari cadangan localStorage.
13. Ketika foto kegiatan diunggah, maka foto tersimpan di bucket rtrw-foto dan tampil di galeri.
14. Ketika data contoh dicek, maka semua nama, NIK, No. KK, dan nomor HP tetap fiktif dari data.js (tidak ada data warga asli di luar trial pengurus/wilayah).

### 17B. Kriteria selesai per UI baru (apa yang harus bisa diuji)
| UI | Harus bisa diuji |
|---|---|
| UI 1 Masuk baru | Tab Pengurus: pilih wilayah aktif (bisa dicari dengan mengetik) → pilih nama → PIN benar masuk; PIN salah ditolak dengan pesan dan bisa coba lagi; tautan Lupa PIN dan "Daftarkan wilayah RT/RW" ada dan bisa diklik; tautan "Daftar sebagai pengurus" TIDAK ADA lagi; tab Superadmin: pilih nama superadmin → PIN benar masuk tanpa pilih wilayah; pengurus 'menunggu' tidak bisa masuk |
| UI 2 Pendaftaran pengurus | DIHAPUS di v5 — tidak ada lagi halaman ini; tautan daftar dari halaman masuk sudah dihapus; RPC daftar_pengurus sudah di-DROP |
| UI 3 Pendaftaran wilayah | Formulir gabung: isi data wilayah + data Ketua (tanpa PIN, tanpa kode verifikasi) + centang Disclaimer → tersimpan wilayah 'menunggu' + Ketua 'menunggu' (pin_hash NULL, Ketua belum bisa masuk); sesudah simpan tampil lencana "Menunggu persetujuan" + tombol WA ke penyetuju (RT → WA Ketua RW, RW → WA Superadmin); tanpa centang Disclaimer pendaftaran tidak terkirim; daftar RT tanpa RW → tersimpan 'menunggu'; id wilayah duplikat ditolak |
| UI 4 Kelola Pengurus | Admin RT menambah pengurus dari panel → langsung 'aktif', PIN sementara + kode pemulihan tampil sekali + tombol kirim WA; baris Ketua menunggu: tombol Setujui/Tolak TIDAK ADA, tampil teks "Disetujui lewat Kelola Wilayah / Halaman RW."; nonaktifkan pengurus aktif → tidak bisa masuk; ubah jabatan/peran tersimpan; reset PIN menghasilkan PIN sementara + kode pemulihan baru + tombol kirim WA tampil dengan format pesan |
| UI 5 Kelola Wilayah | Superadmin menyetujui wilayah menunggu (RW belum ada) → wilayah + Ketua jadi 'aktif' bersamaan, PIN sementara + kode pemulihan tampil sekali untuk dikirim lewat WA; menolak → baris wilayah + pengajuan Ketua terhapus, pendaftar bisa daftar ulang; menonaktifkan wilayah aktif → hilang dari pilih wilayah (bisa diaktifkan lagi); Admin RW/RT tidak bisa membuka UI ini |
| UI 6 Halaman RW | Tampil banyak kartu RT di bawah satu RW, tiap kartu hanya data publik; bagian verifikasi menampilkan RT yang mengaku di bawah RW itu; Admin RW menyetujui dari sini → RT + Ketua jadi aktif bersamaan, PIN sementara + kode tampil sekali untuk dikirim lewat WA; menolak → baris terhapus, bisa daftar ulang; RW tidak bisa mengubah isi kartu/data RT |
| UI 7 Pilih wilayah | Superadmin/Admin RW dengan banyak wilayah bisa pindah wilayah; pengguna satu wilayah langsung masuk tanpa layar ini |
| UI 8 Akun saya | Tampilkan nama, jabatan, wilayah, WA, email; ganti PIN dengan PIN lama benar berhasil, PIN lama salah ditolak; PIN sementara mengunci panel sampai diganti; kode pemulihan lama TIDAK tampil; buat kode baru menampilkan kode baru satu kali |
| UI 9 Lupa PIN | Tier 3 (pengurus): klik "Lupa PIN" membuka WA ke Pak RT dengan format pesan siap; Tier 2 (Ketua RT/RW): WA ke Superadmin; bila nomor WA Superadmin belum diisi tampil pesan "Nomor WA Superadmin belum diisi — hubungi Masdan langsung"; Tier 1 (Superadmin): TIDAK ada tombol WA, tampil catatan pakai kode pemulihan + "Bila kode hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard."; reset oleh Pak RT/Superadmin menghasilkan PIN sementara + kode pemulihan baru; pengurus masuk dengan PIN sementara lalu wajib ganti PIN; formulir kode pemulihan tetap tersedia di bawah sebagai jalan lain |
| UI 10 Disclaimer | Halaman bisa dibuka dari footer tanpa masuk; 6 aturan tampil, sama persis dengan app.js ATURAN_DISCLAIMER; centang wajib di pendaftaran wilayah gabung; tombol close/silang ada di atas daftar dan menutup halaman |
| UI 11 Log histori | Tiap aksi (persetujuan, reset PIN, ganti peran, tambah/ubah data) muncul di log dengan waktu + siapa + apa; Admin RT hanya bisa lihat log wilayahnya; RW dan warga tidak bisa lihat log; log tidak bisa diubah/dihapus oleh RT |
| UI 12 Daftar Periksa | Pasangan hampir-sama tampil berdampingan; hubungkan → rw_induk_id terisi; abaikan → pasangan hilang dari daftar dan tercatat di log; pasangan persis sama TIDAK muncul di sini (muncul di verifikasi Halaman RW); hanya Superadmin yang bisa membuka |
| Kesatuan & slug (v6) | Daftar RW baru → slug sesuai formula bagian 7A dan tampil sebagai pratinjau sebelum kirim; slug bentrok ditolak; link `#/rw/<slug>` membuka Halaman RW kesatuan itu; baris lama RW 13/RT 07 tetap bisa dibuka dengan slug lamanya; masuk sebagai pengurus kesatuan A lalu coba RPC data kesatuan B → ditolak/kosong; pemilih wilayah hanya tampil untuk Superadmin; RT daftar duluan → RW daftar dengan kunci sama → RT muncul di verifikasi Halaman RW → konfirmasi → RT terhubung; klaim wilayah tanpa Ketua → Ketua menunggu → Superadmin setujui klaim → Ketua aktif |

### 17C. Hal yang harus diuji reviewer (segar)
1. Uji keamanan anon: coba baca tabel pengurus dan log_riwayat langsung dengan kunci anon (tanpa RPC) — harus ditolak/kosong; coba panggil verifikasi_pin dengan PIN salah — harus kembalikan kosong, tanpa bocor hash.
2. Uji alur penuh ujung-ke-ujung (gabung v5): daftar wilayah RT baru lewat formulir gabung (wilayah + Ketua, tanpa PIN) → Superadmin setujui → wilayah + Ketua aktif bersamaan, PIN sementara + kode diterima lewat WA → Ketua masuk dengan PIN sementara → wajib ganti PIN → masuk dengan PIN baru → Ketua tambah pengurus Tier 3 dari panel → pengurus masuk dengan PIN sementara → wajib ganti PIN → lupa PIN via WA → reset oleh Ketua → masuk dengan PIN sementara → wajib ganti PIN → masuk dengan PIN baru.
3. Uji alur tolak dan daftar ulang: wilayah ditolak → baris wilayah + pengajuan Ketua terhapus → pendaftar bisa mendaftar ulang dengan data yang sama. Uji guard Ketua: coba setujui/tolak Ketua yang masih menunggu lewat setujui_pengurus/tolak_pengurus → ditolak server (return false); tombol Setujui/Tolak tidak tampil di baris Ketua di Kelola Pengurus.
4. Uji sekali pakai: pakai kode pemulihan sekali → berhasil ganti PIN; pakai kode yang sama kedua kali → gagal.
5. Uji batas peran: masuk sebagai Pengurus (L4) lalu coba buka Kelola Pengurus dan Kelola Wilayah — harus ditolak; masuk sebagai Admin RW lalu coba buka log RT dan Kelola Wilayah — harus ditolak.
6. Uji tampilan: 12 UI di lebar 320, 390, 768, dan 1280 px (screenshot dinilai proporsi/seleranya, bukan hanya cek teknis); HP 375 px tanpa scroll samping.
7. Uji regresi: halaman publik + 8 menu Panel Pengurus tetap berfungsi seperti v3; Ganti PIN sudah pindah dari Pengaturan ke Akun saya dan tidak ada lagi di Pengaturan.
8. Uji Disclaimer: 6 aturan tampil sama persis dengan app.js ATURAN_DISCLAIMER — reviewer membandingkan kata per kata; bila ada yang berbeda, itu cacat, bukan soal selera.
9. Uji batas kesatuan (v6): masuk sebagai Ketua RW kesatuan A → coba tambah pengurus untuk RT di kesatuan A (harus ditolak), coba buka Kelola Pengurus kesatuan B (harus ditolak/kosong), pemilih wilayah tidak tampil; masuk sebagai Superadmin → semua kesatuan terlihat; warga tanpa login membuka frontend publik kesatuan B → hanya data publik tampil, data warga/iuran/kas/surat tidak tampil.
10. Uji pencocokan (v6): RT daftar duluan dengan nomor RW diketik → RW daftar dengan ejaan persis sama → RT muncul di verifikasi; RW daftar dengan ejaan kelurahan beda 1 huruf → RT TIDAK muncul di verifikasi, pasangan muncul di UI 12; nomor 7 vs 07 → tetap cocok; slug bentrok → ditolak; klaim wilayah tanpa Ketua → berhasil jadi Ketua menunggu, klaim wilayah yang sudah punya Ketua → ditolak.

## 18. Catatan jujur — keamanan v5
- PIN 4–6 angka tetap BUKAN pengaman sekuat kata sandi panjang. PIN 4 angka hanya punya 10.000 kemungkinan; PIN 6 angka 1.000.000 kemungkinan. Seseorang yang tahu nama pengurus dan wilayahnya bisa mencoba menebak PIN.
- Keamanan v5 TIDAK bertumpu pada sulitnya menebak PIN, melainkan pada tiga lapis: (1) cek PIN di server (RPC) sehingga PIN/hash tidak bisa dibaca dari browser; (2) persetujuan berlapis — pendaftaran wilayah + Ketua harus disetujui Superadmin/RW, jadi akun tidak bisa dibuat sendiri lalu langsung dipakai; pengurus Tier 3 hanya ditambah Ketua/Admin RT dari dalam panel; (3) log histori per wilayah sehingga setiap persetujuan, reset PIN, dan ganti peran tercatat siapa dan kapan, dan bisa dibahas offline lewat musyawarah bila ada yang janggal.
- Yang BELUM ada di v5 dan harus diakui: tidak ada batas percobaan PIN yang salah (rate limit / kunci sesudah sekian kali salah), tidak ada verifikasi email, pakai_kode_pemulihan_wilayah tetap anon tanpa rate limit, dan token sesi yang bocor tetap berlaku sampai 8 jam / kadaluarsa (tidak ada daftar blokir token). Keempat hal ini dicatat sebagai risiko yang diketahui, bukan disembunyikan — perbaikan masing-masing adalah revisi PRD naik versi sesudah diputuskan Masdan. (Kode verifikasi RW yang dulu disimpan sebagai teks biasa SUDAH DIHAPUS di v5 — bukan lagi risiko.)
- Risiko BARU di v5 yang harus diakui: (1) kredensial sementara (PIN sementara + kode pemulihan Ketua) terlihat oleh penyetuju di pratinjau WA saat penyetuju mengirimnya — DITERIMA, karena PIN sementara wajib diganti saat pertama masuk, dan kode pemulihan bisa dibuat ulang lewat reset oleh Ketua/Admin RT; (2) kode pemulihan yang dikirim lewat WA bersifat tetap di chat — bisa dicari lagi di riwayat chat WA bila HP dipinjam atau hilang; mitigasi yang sama berlaku: PIN sementara wajib diganti saat pertama masuk, dan kode bisa dibuat ulang lewat reset oleh Ketua/Admin RT.
- Yang SUDAH diperbaiki di v4 (tidak lagi berlaku sebagai risiko): RPC pakai_kode_pemulihan lama (cocok nama saja, tanpa wilayah_id) SUDAH DIHAPUS dan diganti pakai_kode_pemulihan_wilayah (nama + wilayah_id); tulis_log SUDAH ADA (lihat 9E, bukan lagi "direncanakan"); RPC admin SUDAH bertoken (peran + wilayah dari sesi server, bukan dari parameter browser). (RPC daftar_pengurus yang disebut di kalimat v4 ini adalah RPC v4 — DIHAPUS di v5, diganti daftar_wilayah_pengurus + tambah_pengurus.)
- Risiko BARU di v6 yang harus diakui: (1) pencocokan persis bisa menghubungkan RT ke RW yang salah bila dua RW berbeda kebetulan punya nomor + kelurahan + kecamatan yang sama persis (mis. kelurahan sama nama di kota berbeda) — mitigasi: kota/provinsi ikut ditampilkan di daftar verifikasi dan Ketua RW/Superadmin tetap yang mengonfirmasi, tidak ada hubungan otomatis tanpa klik manusia; (2) slug memuat kelurahan+kecamatan sehingga link publik menebak-nebak wilayah lain menjadi mudah — diterima, karena frontend publik memang boleh dilihat lintas RW dan data tertutup tetap di belakang PIN server; (3) klaim wilayah tanpa Ketua bisa diajukan orang yang bukan Ketua sebenarnya — mitigasi: klaim tetap menunggu persetujuan Superadmin, tidak langsung aktif.
- Jangan menulis di web bahwa data "aman", "terkunci", atau "terenkripsi" hanya karena ada PIN. Bahasa yang benar di web: "PIN dicek di server" dan "masuk hanya untuk pengurus yang sudah disetujui".

## 19. Yang masih perlu diputuskan / bentrok yang ditemukan saat menulis PRD ini (untuk koordinator dan Masdan)
1. Reset PIN lewat email — bentrok antar catatan diskusi. Catatan 24 Nov 2026 12:45 WIB menulis "reset PIN bisa mandiri lewat email (Masdan tetap bisa, tapi bukan SOP)", tetapi keputusan akhir 24 Nov 2026 13:25 WIB yang dinyatakan "sudah beres" adalah lupa PIN lewat WA dan email TIDAK dipakai di MVP. PRD v4 ini mengikuti keputusan akhir (WA saja, bagian 16 poin 2–3). Bila Masdan maksud email tetap jadi jalan mandiri, itu butuh PRD naik versi.
2. Siapa yang menyetujui pengurus baru — catatan 24 Nov 2026 09:43 WIB menulis persetujuan oleh Superadmin, sedangkan rekap 13:28 WIB menulis status menunggu sampai Admin RT setujui, dan Disclaimer menulis sesudah Superadmin menyetujui sebuah RT, persetujuan selanjutnya urusan RT sendiri. PRD v4 ini mengikuti rekap 13:28 WIB (Admin RT menyetujui pengurus di RT-nya; Superadmin hanya menyetujui wilayah baru bila RW belum ada, dan sebagai cadangan reset PIN). Mohon koordinator pastikan ini yang dimaksud Masdan. Catatan v5: pendaftaran pengurus publik DIHAPUS di v5 — Admin RT kini menambah pengurus dari dalam panel (UI 4), bukan menyetujui pendaftaran; Ketua wilayah disetujui lewat setujui_wilayah (UI 5/UI 6).
3. "Lihat kode pemulihan" di Akun saya (UI 8) — bentrok dengan penyimpanan hash. Rekap 13:28 WIB menulis Akun saya bisa "lihat kode pemulihan", tetapi kode pemulihan hanya disimpan sebagai hash (bagian 9) sehingga kode lama TIDAK BISA ditampilkan lagi — hash tidak bisa dibalik. PRD v4 ini menulis Akun saya hanya menampilkan status kode (ada/sudah dipakai) + tombol buat kode baru yang ditampilkan satu kali. Bila Masdan memang mau kode lama bisa dilihat lagi, skema harus diubah (kode disimpan sebagai tulisan biasa) — itu menurunkan keamanan dan butuh keputusan eksplisit Masdan.
4. RPC tulis_log dan daftar_pengurus — TERJAWAB di v4: kedua fungsi itu SUDAH ADA di supabase-schema.sql (lihat bagian 9E) dan sudah dipakai web. Catatan lama "direncanakan" di PRD ini sudah diperbaiki.
5. Isi Disclaimer poin 3–6 — TERJAWAB di v4: keenam aturan kini tertulis lengkap di bagian 6, UI 10, sama persis dengan app.js ATURAN_DISCLAIMER (aturan yang tampil di web). PRD lama menandai poin 3–6 [ISI] karena rekap hanya menyebut "isi 6 poin"; kata-kata yang dipakai sekarang adalah yang sudah ada di app.js dari rekap yang disetujui Masdan 24 Nov 2026 — bukan karangan baru.
6. Jalur laporan RW ke Superadmin — catatan diskusi 24 Nov 2026 menyebut RW verifikasi tapi tidak bisa intervensi sehingga "perlu jalur laporan RW ke Superadmin", tetapi tidak ada UI laporan di antara 11 UI. PRD v4 mencatatnya di bagian 16 poin 8 sebagai TIDAK dibuat di v4. Bila dibutuhkan, itu UI tambahan di versi berikut (UI 12 di v6 adalah Daftar Periksa Pencocokan, bukan jalur laporan).
7. Pencocokan berdasarkan nama saja — TERJAWAB di v4: RPC pakai_kode_pemulihan lama (nama saja) SUDAH DIHAPUS dan diganti pakai_kode_pemulihan_wilayah (nama + wilayah_id). verifikasi_pin tetap mencocokkan nama + wilayah_id. Risiko dua pengurus bernama sama di wilayah berbeda lewat kode pemulihan sudah tidak ada.
8. Jalur bila Superadmin lupa PIN — TERJAWAB di v5 (bagian 8, poin 4): Superadmin memakai kode pemulihan sendiri lewat formulir kode pemulihan di halaman lupa PIN; kode pemulihan Superadmin dibuatkan untuk seed Superadmin; bila kode itu hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard. Fallback ini DIPUTUSKAN di v5 — tidak ada lagi alur mandiri lewat dashboard Supabase di web, dan tidak ada WA untuk Tier 1.
9. Atribusi log Superadmin lintas wilayah — SUDAH DIPERBAIKI di v4 (perbaikan Pekerja 5, 24 Nov 2026): tulis_log kini menerima parameter keempat p_wilayah_target (DEFAULT NULL); bila diisi dan cakupan wilayah pemohon mengizinkan, log tercatat di wilayah TARGET, bukan wilayah sesi. Temuan lama Pekerja 2 (aksi Superadmin atas RT 99 tercatat di wilayah sesi 'rt07-rw13-pagelaran') sudah tidak berlaku — app.js catatLog sudah mengirim wilayah target untuk aksi lintas wilayah (setujui/tolak/reset/ubah pengurus, ubah wilayah, verifikasi RT).
10. Kode verifikasi RW dihapus — DIPUTUSKAN di v5 (koordinator, 25 Nov 2026, dicatat di WRITING-PLANS-V5 §2): WA pemberitahuan + verifikasi di panel sudah membuktikan penyetuju mengenal yang mengajukan; kode disimpan sebagai teks biasa (lebih lemah dari PIN hash); membagikan kode di luar web adalah beban bagi Ketua RW. Dampak: field kode dihapus dari formulir, RPC baca_kode_verifikasi di-DROP, kolom wilayah.kode_verifikasi legacy NULL.
11. Tolak wilayah = hapus baris — DIPUTUSKAN di v5 (koordinator, 25 Nov 2026): janji v4 "pendaftar bisa mendaftar ulang" tidak bisa dipenuhi bila baris wilayah tetap nonaktif (id duplikat memblokir daftar ulang). Maka tolak_wilayah menghapus baris wilayah + baris pengurus Ketua yang masih menunggu. Nonaktifkan wilayah aktif tetap lewat ubah_status_wilayah (status flip, bisa diaktifkan lagi).
12. Ketua tidak membuat PIN sendiri — DIPUTUSKAN Masdan 25 Nov 2026 10:42 WIB: PIN sementara + kode pemulihan dibuat server saat penyetuju klik setuju, disertakan dalam format WA persetujuan; penerima langsung ganti PIN sendiri, kode pemulihan tersimpan di WA jadi bisa dipakai sewaktu-waktu kalau lupa. Catatan Budi: kode di chat WA bersifat tetap (bisa dicari di riwayat chat) — risikonya kalau HP dipinjam/hilang, kode bisa dibaca orang lain; mitigasi: PIN sementara wajib diganti saat pertama masuk, dan kode bisa dibuat ulang lewat reset oleh Ketua/Admin RT.
13. Arti A vs Arti B — DIPUTUSKAN Masdan 30 Nov 2026 13:46 WIB: Arti A (1 sistem pusat, slug per kesatuan). Usulan awal Budi yang menghapus Superadmin dan pendaftaran RW baru DITOLAK Masdan 13:43 WIB.
14. Ketua RW angkat pengurus hanya untuk wilayah RW sendiri atau termasuk RT di bawahnya — DIPUTUSKAN koordinator di v6 mengikuti saran Budi yang sudah tercatat (RW sendiri saja, supaya RW tidak intervensi RT, bagian 5 L2). Bila Masdan mau termasuk RT, itu perubahan PRD.
15. Cakupan Fase 2 — MASIH PERLU KEPUTUSAN MASDAN sebelum Fase 2 dimulai: info/usaha/telp penting dulu (saran Budi) atau semua data operasional sekaligus. Fase 1 tidak menunggu keputusan ini.
16. Slug baris lama — DIPUTUSKAN koordinator di v6: grandfather (slug = id lama), id tidak diubah, supaya RW 13/RT 07 yang sudah aktif dan semua rujukan sesi/log tidak rusak. Formula baru hanya untuk pendaftaran baru.

## 20. Langkah kerja (ikuti berurutan, jangan berhenti di tengah)
1. Baca seluruh PRD ini dan WRITING-PLANS-V6. Bila ada [ISI: …] atau yang tidak jelas, tanyakan dulu ke koordinator. Jangan menebak.
2. Pelajari template asli dan jalankan cara uji di bagian 12 sebelum mengubah apa pun.
3. Kerjakan tugas Fase 1 per WRITING-PLANS-V6 (tugas kecil, tidak tumpang tindih, satu pekerja satu tugas) — hanya di berkas yang aman; jaga semua selector di bagian 12 dan kredit Maliki Saputra.
4. GERBANG BERHENTI: sebelum mengubah skema/RPC di Supabase live DB-web-rtrw, dan sebelum push ke GitHub / deploy Cloudflare, pekerja/koordinator BERHENTI dan lapor ke Budi dulu (push akan memunculkan kartu persetujuan untuk Masdan; Budi yang memberi tahu Masdan lebih dulu). SQL Fase 1 disiapkan sebagai berkas migrasi dan diuji lokal/dry-run dulu.
5. Setelah tiap task, jalankan lagi cara uji fitur. Bila ada yang rusak, kembalikan dulu sebelum lanjut.
6. QC visual wajib: screenshot dilihat sendiri di 320, 390, 768, dan 1280px, dinilai proporsi/seleranya (bukan hanya teknis), nama berkas screenshot unik tiap kirim, kondisi browser ditulis (baru kosong vs browser Masdan berisi localStorage).
7. Cek kriteria selesai bagian 17 (termasuk uji reviewer bagian 17C), reviewer segar (bukan pekerja) untuk review akhir, lalu laporkan berkas yang diubah dan hasil uji ke Budi. Fase 2 hanya dimulai sesudah gerbang Fase 2 (bagian 9H).
