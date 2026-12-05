# PRD · Pemisahan pintu masuk pelanggan dan Superadmin "portal-rtrw"

Versi 13 · 5 Des 2026 · Revisi dari PRD Versi 12, 4 Des 2026 (tersimpan sebagai PRD-v12.md; PRD v11 di PRD-v11.md, PRD v10 di PRD-v10.md) atas keputusan Masdan 5 Des 2026: pelanggan masuk sebagai pengurus dari halaman publik slug wilayah pelanggan sendiri, dan link login Superadmin hanya untuk Masdan — tidak boleh bocor, tidak boleh dikasih ke pelanggan, tidak boleh tampil di tombol publik/perkenalan/demo. Semua isi PRD v12 tetap berlaku; tambahan v13 adalah bab 27 di akhir dokumen ini (pemisahan pintu masuk). PRD v12 disimpan, tidak dihapus dan tidak diubah.

Yang TIDAK berubah dari v12: logika keuangan v7/v8 terkunci, Fase 2 data operasional per kesatuan di Supabase (bab 26), slug kota (bab 23), halaman perkenalan (bab 22/24), revisi usaha v11 (bab 25), RPC `verifikasi_pin` di server, skema Supabase, peran server, warna/font/kredit Maliki Saputra, deploy Cloudflare Pages + Supabase DB-web-rtrw akun kujang. Bab 27 hanya mengubah pintu masuk di web (halaman masuk, tombol Pengurus, Lupa PIN); tidak ada RPC, tabel, atau peran yang diubah.

---

## 27. Pemisahan pintu masuk pelanggan dan Superadmin (baru di v13)

### 27A. Tujuan

1. Pelanggan (pengurus RT/RW) masuk panel hanya dari halaman publik slug wilayahnya sendiri, lewat tombol Pengurus di halaman itu.
2. Halaman masuk pelanggan tidak menampilkan daftar wilayah lain dan tidak menampilkan pintu Superadmin, supaya pelanggan tidak melihat wilayah lain dan link Superadmin tidak bocor.
3. Superadmin (Masdan) masuk lewat link terpisah `#/masuk-superadmin` yang hanya Masdan yang tahu. Link itu tidak tampil di tombol publik, halaman perkenalan, atau demo.

### 27B. Alur pelanggan (via slug)

1. Pengunjung membuka halaman publik wilayahnya: halaman RT lewat slug di URL (`?slug=` / `?rw=`) atau halaman RW lewat `#/rw/<slug>`.
2. Pengunjung klik tombol Pengurus. Web membawa slug halaman itu ke `#/masuk?slug=<slug>`. Mode demo dan sesi yang masih aktif tetap langsung ke `#/panel/ringkas` tanpa PIN (tidak berubah).
3. Halaman `#/masuk?slug=<slug>` menampilkan form Pengurus saja dengan dropdown KESATUAN (penajaman Masdan 5 Des 2026 08:53): slug diterjemahkan ke wilayah awal, RW induk kesatuan ditentukan (wilayah awal RW → dirinya; wilayah awal RT → RW induknya bila ketemu), dan dropdown hanya berisi RW induk itu + semua RT yang sudah mendaftar di dalam kesatuan itu (urut RW dulu lalu RT nomor naik) — bukan semua wilayah terdaftar di seluruh web, dan bukan hanya 1 wilayah bila kesatuan punya lebih dari 1. RT yatim (RW induk tidak ketemu) hanya dirinya sendiri. Pilihan awal adalah wilayah slug; bila opsi lebih dari 1 select bisa diganti (dengan pencarian select yang hanya menyaring opsi kesatuan itu), bila opsi hanya 1 select tidak bisa diganti. Label select pendek RT/RW + kelurahan supaya muat di layar kecil, label lengkap kecamatan + slug tampil sebagai teks kecil di bawah select mengikuti wilayah terpilih. Daftar nama hanya pengurus aktif wilayah terpilih, lalu PIN; masuk memakai RPC `verifikasi_pin` dengan wilayah terpilih, sama seperti sebelumnya. Slug dari segmen `#/rw/<slug>` hanya dipakai tombol Pengurus dan halaman auth; sumber data halaman publik/RW tetap membaca slug dari query `?slug=`/`?rw=` seperti sebelumnya. Halaman ini juga punya tombol Daftarkan Wilayah yang jelas ke formulir `#/daftar-wilayah` yang sama dengan pendaftaran dari perkenalan (satu formulir, bukan formulir kedua).
4. Bila slug tidak ketemu di server, halaman menampilkan pesan wilayah tidak ditemukan, tanpa daftar wilayah lain.
5. Bila `#/masuk` dibuka tanpa slug, halaman hanya menampilkan petunjuk: pengurus masuk lewat halaman wilayahnya sendiri, klik Pengurus di halaman slug-nya, tombol kembali ke perkenalan (`#/`), dan tombol Daftarkan Wilayah ke formulir `#/daftar-wilayah` yang sama dengan pendaftaran dari perkenalan. Tidak ada form wilayah, tidak ada tab Superadmin.
6. Sesi habis dan gerbang panel mengarahkan pengurus sah kembali ke pintunya sendiri (perbaikan reviewer segar 5 Des 2026): sebelum sesi dibersihkan, web mengambil `wilayah_id` sesi lama dan mencari slug-nya dari daftar wilayah bila termuat (fallback `wilayah_id` itu sendiri, karena halaman masuk cocokkan slug atau id), lalu mengarahkan ke `#/masuk?slug=<slug sesi>` supaya pengurus bisa masuk lagi lewat dropdown kesatuan yang terpilih ke wilayah sesinya, tanpa mengetik alamat. Sesi Superadmin yang habis diarahkan ke `#/masuk-superadmin`. Bila sesi tidak punya wilayah jelas, tetap ke `#/masuk` (petunjuk). Slug yang dipakai adalah slug wilayah sesi itu sendiri — bukan daftar wilayah lain — jadi tidak ada wilayah lain yang bocor.

### 27C. Alur Superadmin (link terpisah)

1. Masdan membuka `#/masuk-superadmin` langsung (link hanya untuk Masdan).
2. Halaman itu hanya berisi form Superadmin: nama dari `daftar_superadmin_aktif` + PIN. Tidak ada dropdown wilayah, tidak ada tab.
3. Masuk memakai RPC `verifikasi_pin` dengan `wilayah_id` dari baris Superadmin terpilih, sama persis tab Superadmin lama. Sesudah masuk, sesi disimpan dan panel dibuka seperti sebelumnya (termasuk muat potret server Fase 2).

### 27D. Lupa PIN terkunci slug / super

1. Link Lupa PIN dari halaman masuk pelanggan membawa slug: `#/lupa-pin?slug=<slug>`. Di halaman Lupa PIN berlaku dropdown kesatuan yang sama seperti halaman masuk (hanya RW/RT kesatuan slug itu, pilihan awal wilayah slug), daftar nama hanya wilayah terpilih, WA reset dan kode pemulihan (`pakai_kode_pemulihan_wilayah`) tetap seperti sebelumnya. Sesudah PIN baru berhasil dibuat, tombol Masuk panel kembali ke `#/masuk?slug=<slug>`.
2. Link Lupa PIN dari halaman masuk Superadmin memakai `#/lupa-pin?super=1`. Jalur itu hanya menampilkan nama Superadmin + kode pemulihan, tanpa dropdown wilayah dan tanpa WA reset; `wilayah_id` untuk RPC diambil dari baris Superadmin terpilih. Sesudah berhasil, tombol Masuk panel kembali ke `#/masuk-superadmin`.
3. Bila `#/lupa-pin` dibuka tanpa slug dan tanpa penanda super, halaman hanya menampilkan petunjuk yang sama seperti halaman masuk (lewat halaman wilayah sendiri), tanpa daftar wilayah.
4. Link Lupa PIN di panel Akun saya mengikuti sesi: Superadmin ke `#/lupa-pin?super=1`, pengurus lain ke `#/lupa-pin?slug=<slug wilayah sesi>`.

### 27E. Yang TIDAK berubah

1. RPC `verifikasi_pin`, `daftar_pengurus_aktif`, `daftar_superadmin_aktif`, `wilayah_dari_slug`, dan `pakai_kode_pemulihan_wilayah` tidak diubah; tidak ada RPC baru.
2. Skema Supabase, peran server, sesi/token, dan aturan data per wilayah (bab 26) tidak diubah.
3. Logika keuangan, halaman publik, halaman perkenalan, pendaftaran wilayah, dan pendaftaran usaha tidak diubah.
4. Mode demo (`?demo`) tidak berubah: Pengurus tetap langsung ke panel tanpa PIN, dan demo tetap tidak menyentuh Supabase.

### 27F. Kriteria sukses

1. Dari halaman publik slug RT dan slug RW, klik Pengurus membuka halaman masuk dengan dropdown hanya berisi RW/RT kesatuan slug itu (pilihan awal wilayah slug), tanpa tab Superadmin dan tanpa wilayah di luar kesatuan.
2. `#/masuk` tanpa slug menampilkan petunjuk saja, tanpa daftar wilayah dan tanpa tab Superadmin.
3. `#/masuk-superadmin` menampilkan hanya form Superadmin (nama + PIN), tanpa dropdown wilayah dan tanpa tab.
4. Alur demo bolak-balik tidak berubah: `?demo` → panel → keluar ke publik → Pengurus → panel lagi, tanpa PIN.
5. Lupa PIN dengan slug memakai dropdown kesatuan yang sama; Lupa PIN super (`?super=1`) tanpa dropdown wilayah; keduanya tanpa wilayah di luar kesatuan.
6. Tidak ada tombol/tab/link rujukan ke `#/masuk-superadmin` di halaman publik, perkenalan, login pengurus, atau demo (hanya route internal, halaman Superadmin itu sendiri, pengalihan sesi Superadmin habis, dan tombol sukses Lupa PIN super); kredit Maliki tetap utuh; cache service worker naik versi.
7. Halaman login pengurus (dengan slug dan petunjuk tanpa slug) punya tombol Daftarkan Wilayah yang jelas ke formulir `#/daftar-wilayah` yang sama dengan pendaftaran dari perkenalan.

### 27G. Catatan penerapan

1. Pekerjaan v13 ini lokal saja: kode diubah di repo lokal, diuji di server lokal, TIDAK push dan TIDAK deploy. Push hanya lewat browser Masdan sesudah Masdan menilai preview (keputusan Masdan 5 Des 2026).
2. Login PIN asli dan sesi server nyata sesudah login belum teruji oleh pekerja (PIN Masdan tidak diisi dan tidak dicatat pekerja); uji itu menunggu Masdan sendiri sesudah preview dinilai.
