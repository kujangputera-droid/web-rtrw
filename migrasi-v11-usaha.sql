-- =====================================================================
-- MIGRASI v11 USAHA — Web RTRW link usaha + pendaftaran usaha publik
-- (PRD-v11.md bab 25, perintah Masdan 4 Des 2026 08:41 WIB)
-- Dibuat: 4 Des 2026. Acuan: PRD-v11.md bab 25A-25I.
--
-- PERINGATAN GERBANG (PRD bagian 20 poin 3):
-- Berkas ini HANYA rancangan Fase 2. JANGAN diterapkan ke Supabase
-- live DB-web-rtrw (uoywhmhrlrvldigkhgfj) sebelum gerbang
-- Budi/Masdan. Revisi v11 tahap lokal berjalan penuh di localStorage
-- (D.pendaftaranUsaha + usaha.link lewat migrasi() di app.js);
-- berkas ini disiapkan supaya gerbang server Fase 2 tinggal
-- memeriksa dan menjalankan, bukan merancang dari nol.
--
-- Isi rancangan (2 perubahan):
-- 1) Kolom link pada tabel usaha yang sudah ada (bab 25A/25B):
--    link web usaha (web UMKM), boleh kosong. Kartu usaha publik
--    menampilkan tombol Lihat Menu & Harga bila link terisi.
-- 2) Tabel baru pendaftaran_usaha (bab 25C-25H): baris pendaftaran
--    dari halaman publik (#/daftar-usaha dan #/tambah-link-usaha)
--    dengan status menunggu_kode -> menunggu_persetujuan ->
--    disetujui/ditolak, kode verifikasi 6 digit sekali pakai, dan
--    nomor WA pendaftar yang HANYA untuk verifikasi (tidak pernah
--    tampil di publik, bab 25F).
--
-- Catatan gerbang Fase 2 (belum diputuskan di berkas ini):
-- - Kolom wilayah pemilik per baris (wilayah_id) mengikuti rancangan
--   Fase 2 keuangan (PRD bagian 9E): pendaftaran masuk ke pengurus
--   wilayah itu saja, usaha tampil hanya di wilayah itu (bab 25C,
--   arahan Masdan 4 Des 2026 08:10 WIB). Di bawah ini wilayah_id
--   ditulis sebagai text nullable mengikuti pola id wilayah yang
--   sudah ada; penegakan per wilayah (RPC bertoken + RLS) dirancang
--   bersama gerbang Fase 2, bukan di berkas ini.
-- - Kode verifikasi disimpan di baris pendaftaran (pola yang sama
--   dengan tahap lokal). Di server, kode TIDAK boleh bisa dibaca
--   anon: SELECT anon ditolak untuk tabel ini; warga hanya bisa
--   INSERT pendaftaran baru dan memanggil RPC cocok-kode yang
--   memeriksa (wa_pendaftar + kode) di sisi server. RPC itu
--   dirancang di gerbang Fase 2.
-- - supabase.js (sinkron tabel publik) perlu kolom link ditambah ke
--   peta kolom usaha saat berkas ini diterapkan; di tahap lokal
--   sinkron usaha tetap tanpa link (server belum punya kolomnya).
-- =====================================================================

-- 1) Link usaha (bab 25A). Bawaan kosong: usaha lama tidak berubah.
alter table public.usaha
  add column if not exists link text not null default '';

-- 2) Pendaftaran usaha publik (bab 25C-25H). Satu baris per
--    pendaftaran; jenis_pendaftaran membedakan usaha baru dan
--    tambah link untuk usaha yang sudah tampil.
create table if not exists public.pendaftaran_usaha (
  id text primary key,
  wilayah_id text,                              -- Fase 2: wilayah pemilik (lihat catatan gerbang)
  jenis_pendaftaran text not null default 'usaha_baru'
    check (jenis_pendaftaran in ('usaha_baru', 'tambah_link')),
  usaha_id text references public.usaha (id) on delete set null,  -- khusus tambah_link
  nama text not null,
  pemilik text not null default '',
  wa_pendaftar text not null default '',        -- verifikasi saja, TIDAK tampil publik (bab 25F)
  wa text not null default '',                  -- WA usaha, tampil di kartu (Chat WA)
  jenis text not null default '',
  alamat text not null default '',
  jam text,
  ket text not null default '',
  link text not null default '',
  status text not null default 'menunggu_kode'
    check (status in ('menunggu_kode', 'menunggu_persetujuan', 'disetujui', 'ditolak')),
  kode text not null default '',                -- kode 6 digit sekali pakai, jangan bisa dibaca anon
  dibuat date
);

-- RLS rancangan: tabel ini memuat nomor WA pendaftar + kode, jadi
-- anon TIDAK boleh SELECT. Kebijakan rinci (INSERT anon terbatas,
-- baca/ubah hanya pengurus wilayah pemilik lewat RPC bertoken)
-- dirancang dan diuji kering di gerbang Fase 2 sebelum diterapkan.
alter table public.pendaftaran_usaha enable row level security;
