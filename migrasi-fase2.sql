-- =====================================================================
-- MIGRASI FASE 2 — Web RTRW data operasional per kesatuan di Supabase
-- (PRD-v12.md bab 26; meneruskan PRD v6.1 9H, PRD v8 9E, PRD v11 bab 25)
-- Dibuat: 4 Des 2026. Acuan: PRD-v12.md bab 26A-26K.
--
-- PERINGATAN GERBANG (PRD bagian 20 poin 3 + PRD-v12 26I):
-- Berkas ini HANYA rancangan Fase 2 yang sudah diuji kering di skema
-- uji_fase2 (hasil uji di LOG.md). JANGAN diterapkan ke Supabase live
-- DB-web-rtrw (uoywhmhrlrvldigkhgfj) skema public sebelum gerbang
-- Budi/Masdan. Penerapan live berjalan berurutan rapat: SQL ini dulu,
-- lalu kode web yang memakai RPC baru, tanpa pendaftaran baru di jedanya.
--
-- Sifat berkas: 1 berkas utuh, idempoten sebisa mungkin
-- (ADD COLUMN IF NOT EXISTS / CREATE TABLE IF NOT EXISTS /
-- CREATE OR REPLACE FUNCTION). TIDAK ADA DROP tabel/kolom lama.
-- TIDAK menyentuh data wilayah/pengurus/sesi/log_riwayat yang ada.
-- _sesi_valid dan _boleh_wilayah yang sudah ada TIDAK diubah.
--
-- RPC BARU (tanda tangan persis untuk pekerja kode; semua SECURITY
-- DEFINER, GRANT EXECUTE ke anon+authenticated supaya PostgREST bisa
-- memanggil — pengaman ada DI DALAM fungsi):
--   baca_data_wilayah(p_token text, p_wilayah_id text) returns jsonb
--     -> {versi: int, data: <potret D>}
--   simpan_data_wilayah(p_token text, p_wilayah_id text,
--     p_data jsonb, p_versi integer) returns integer (versi baru)
--   migrasi_data_lokal(p_token text, p_wilayah_id text,
--     p_data jsonb, p_kunci_migrasi text) returns jsonb
--     -> {status: 'baru'|'sudah', versi: int, jumlah: {...}}
--   baca_publik_wilayah(p_wilayah_id text) returns jsonb
--     -> {info, usaha, telpPenting, pengaturan} (tanpa pin)
--   daftar_usaha_publik(p_wilayah_id text, p_jenis_pendaftaran text,
--     p_usaha_id text, p_nama text, p_pemilik text,
--     p_wa_pendaftar text, p_wa text, p_jenis text, p_alamat text,
--     p_jam text, p_ket text, p_link text) returns text (id pendaftaran)
--   cocok_kode_usaha(p_wilayah_id text, p_wa_pendaftar text,
--     p_kode text) returns jsonb (ringkasan tanpa kode, atau null)
--   kirim_verifikasi_usaha(p_id text, p_wa_pendaftar text,
--     p_kode text) returns boolean
--   daftar_pendaftaran_usaha(p_token text, p_wilayah_id text)
--     returns setof public.pendaftaran_usaha
--   setujui_pendaftaran_usaha(p_token text, p_id text)
--     returns text (id usaha)
--   tolak_pendaftaran_usaha(p_token text, p_id text) returns boolean
-- Helper internal baru (tanpa GRANT): _boleh_data_wilayah(text,text,text),
-- _tulis_potret_wilayah(text,jsonb) returns void.
--
-- Bentuk p_data (potret D, kunci sama persis dengan app.js):
--   {pengaturan:{rt,rw,kelurahan,kecamatan,kota,provinsi,alamat,
--     iuran,iuranMulai,caraBayar}, kk:[{id,noKK,kepala,alamat,status,
--     wa,dibuat,hutangAwalNominal,hutangAwalKet,bulanMulai,
--     anggota:[{nama,nik,jk,hubungan,tempatLahir,tglLahir,agama,
--     pekerjaan,kawin}]}], pembayaran:[{id,kkId,jenis,tarikanId,jumlah,
--     tgl,ket,alokasi:[{bulan,jumlah}],alokasiHutangLama,kredit,
--     wilayah,kasId,ref,batal,sumber,dibuat}], tarikan:[{id,nama,
--     targetPerKK,tglMulai,status,ket,wilayah}],
--     riwayatNominal:[{berlaku,nominal}], kas:[{id,tgl,jenis,kategori,
--     ket,jumlah,ref,pembayaranId,wilayah}], info:[{id,jenis,judul,isi,
--     tgl,jam,tempat,sematkan}], usaha:[{id,nama,pemilik,kkId,jenis,wa,
--     alamat,jam,ket,aktif,dibuat,link}], telpPenting:[{id,nama,nomor,
--     ket,jenis}], surat:[{id,no,tgl,nama,nik,jk,tempatLahir,tglLahir,
--     agama,pekerjaan,kawin,alamat,keperluan,ket}],
--     nomorSurat:{tahun,urut}, kategoriTambahan:[...]}
-- D.iuran TIDAK dikirim (turunan pembayaran di web). D.pengurus lokal
-- TIDAK dimigrasikan (pengurus server tetap tabel pengurus).
-- =====================================================================

-- ================= 1. KOLOM WILAYAH + KOLOM MODEL v7/v8/v11 =================
-- wilayah_id text mengikuti pola pengurus.wilayah_id (tanpa FK, supaya
-- slug lama tetap cocok). Boleh kosong di tingkat kolom pada migrasi
-- pertama; RPC Fase 2 selalu mengisinya. Baris operasional live = 0.

alter table public.pengaturan
  add column if not exists wilayah_id text,
  add column if not exists kategori_tambahan jsonb not null default '[]'::jsonb;

alter table public.kk
  add column if not exists wilayah_id text,
  add column if not exists hutang_awal_nominal integer not null default 0,
  add column if not exists hutang_awal_ket text not null default '',
  add column if not exists bulan_mulai text;

alter table public.iuran
  add column if not exists wilayah_id text;

alter table public.kas
  add column if not exists wilayah_id text,
  add column if not exists wilayah text not null default 'rt'
    check (wilayah in ('rt', 'rw')),
  add column if not exists pembayaran_id text;

alter table public.info
  add column if not exists wilayah_id text;

-- Link usaha (migrasi-v11-usaha.sql bab 25A) + wilayah pemilik.
alter table public.usaha
  add column if not exists wilayah_id text,
  add column if not exists link text not null default '';

alter table public.telp_penting
  add column if not exists wilayah_id text;

alter table public.surat
  add column if not exists wilayah_id text;

alter table public.nomor_surat
  add column if not exists wilayah_id text;

-- ================= 2. TABEL BARU MODEL KEUANGAN v7/v8 =================
-- Skema lama iuran(bulan,kk_id,tgl_bayar) tidak cukup untuk v7/v8
-- (tidak ada jumlah terbayar, alokasi, tarikan, riwayat nominal).
-- Tabel lama iuran dipertahankan; sumber kebenaran Fase 2 = pembayaran.

create table if not exists public.tarikan (
  id text primary key,
  wilayah_id text not null,
  nama text not null,
  target_per_kk integer,
  tgl_mulai date,
  status text not null default 'terbuka'
    check (status in ('terbuka', 'ditutup')),
  ket text not null default '',
  wilayah text not null default 'rt' check (wilayah in ('rt', 'rw'))
);

create table if not exists public.pembayaran (
  id text primary key,
  wilayah_id text not null,
  kk_id text not null references public.kk (id) on delete cascade,
  jenis text not null check (jenis in ('iuran', 'tarikan')),
  tarikan_id text references public.tarikan (id) on delete set null,
  jumlah integer not null default 0,
  tgl date not null,
  ket text not null default '',
  alokasi jsonb not null default '[]'::jsonb,
  alokasi_hutang_lama integer not null default 0,
  kredit integer not null default 0,
  wilayah text not null default 'rt' check (wilayah in ('rt', 'rw')),
  kas_id text,
  ref text,
  batal boolean not null default false,
  sumber text not null default '',
  dibuat date
);

create table if not exists public.riwayat_nominal (
  id text primary key default gen_random_uuid()::text,
  wilayah_id text not null,
  berlaku text not null,
  nominal integer not null default 0,
  unique (wilayah_id, berlaku)
);

-- ================= 3. TABEL PENDAFTARAN USAHA (v11 + wilayah wajib) =================
-- Dari migrasi-v11-usaha.sql; bedanya wilayah_id WAJIB (not null).
-- Kode 6 digit dibuat server, tidak pernah bisa dibaca anon.

create table if not exists public.pendaftaran_usaha (
  id text primary key,
  wilayah_id text not null,
  percobaan integer not null default 0,
  kode_kadaluarsa timestamptz,
  jenis_pendaftaran text not null default 'usaha_baru'
    check (jenis_pendaftaran in ('usaha_baru', 'tambah_link')),
  usaha_id text references public.usaha (id) on delete set null,
  nama text not null,
  pemilik text not null default '',
  wa_pendaftar text not null default '',
  wa text not null default '',
  jenis text not null default '',
  alamat text not null default '',
  jam text,
  ket text not null default '',
  link text not null default '',
  status text not null default 'menunggu_kode'
    check (status in ('menunggu_kode', 'menunggu_persetujuan', 'disetujui', 'ditolak')),
  kode text not null default '',
  dibuat date
);

-- ================= 4. META VERSI + LOG MIGRASI LOKAL =================

create table if not exists public.data_wilayah_meta (
  wilayah_id text primary key,
  versi integer not null default 0,
  versi_keuangan integer not null default 8,
  diperbarui_pada timestamptz not null default now(),
  diperbarui_oleh text not null default ''
);
-- Untuk skema yang sudah terlanjur dibuat tanpa kolom ini (uji kering):
alter table public.data_wilayah_meta
  add column if not exists versi_keuangan integer not null default 8;
alter table public.pendaftaran_usaha
  add column if not exists percobaan integer not null default 0,
  add column if not exists kode_kadaluarsa timestamptz;

create table if not exists public.migrasi_lokal_log (
  id text primary key default gen_random_uuid()::text,
  wilayah_id text not null,
  kunci_migrasi text not null,
  pengurus_id text not null default '',
  waktu timestamptz not null default now(),
  ringkasan jsonb not null default '{}'::jsonb,
  unique (wilayah_id, kunci_migrasi)
);

-- ================= 5. INDEKS WILAYAH =================

create index if not exists idx_kk_wilayah on public.kk (wilayah_id);
create index if not exists idx_anggota_kk on public.anggota_kk (kk_id);
create index if not exists idx_iuran_wilayah on public.iuran (wilayah_id);
create index if not exists idx_kas_wilayah on public.kas (wilayah_id);
create index if not exists idx_info_wilayah on public.info (wilayah_id);
create index if not exists idx_usaha_wilayah on public.usaha (wilayah_id);
create index if not exists idx_telp_wilayah on public.telp_penting (wilayah_id);
create index if not exists idx_surat_wilayah on public.surat (wilayah_id);
create index if not exists idx_pembayaran_wilayah on public.pembayaran (wilayah_id);
create index if not exists idx_pembayaran_kk on public.pembayaran (kk_id);
create index if not exists idx_tarikan_wilayah on public.tarikan (wilayah_id);
create index if not exists idx_riwayat_wilayah on public.riwayat_nominal (wilayah_id);
create index if not exists idx_pendaftaran_wilayah on public.pendaftaran_usaha (wilayah_id);
create unique index if not exists uq_pengaturan_wilayah
  on public.pengaturan (wilayah_id) where wilayah_id is not null;
create unique index if not exists uq_nomor_surat_wilayah
  on public.nomor_surat (wilayah_id) where wilayah_id is not null;

-- ================= 6. RLS =================
-- Tabel baru: RLS aktif, TANPA policy anon (deny by default).
-- Policy lama info/telp_penting dipertahankan. Policy usaha
-- diperketat: anon hanya usaha aktif. DROP POLICY di sini hanya
-- mengganti policy, bukan tabel/kolom/data.

alter table public.tarikan enable row level security;
alter table public.pembayaran enable row level security;
alter table public.riwayat_nominal enable row level security;
alter table public.pendaftaran_usaha enable row level security;
alter table public.data_wilayah_meta enable row level security;
alter table public.migrasi_lokal_log enable row level security;

drop policy if exists "baca publik usaha" on public.usaha;
create policy "baca publik usaha" on public.usaha
  for select to anon using (aktif = true);
-- GRANT SELECT usaha ke anon sudah ada sejak skema awal; tidak diubah.
-- TIDAK ADA grant select/insert/update/delete atas tabel baru untuk anon.

-- ================= 7. HELPER CAKUPAN DATA =================
-- Beda dari _boleh_wilayah: Admin RW TIDAK boleh data RT (PRD v8).
-- pengurus biasa BOLEH wilayahnya sendiri (data operasional).

create or replace function public._boleh_data_wilayah(p_peran text, p_wilayah_sesi text, p_wilayah_target text)
returns boolean
language sql security definer stable set search_path = public as $$
  select case
    when p_peran = 'superadmin'
      then p_wilayah_target is not null and p_wilayah_target <> ''
    when p_peran in ('admin_rt', 'admin_rw', 'pengurus')
      then p_wilayah_target is not null and p_wilayah_target <> ''
        and p_wilayah_target = p_wilayah_sesi
    else false
  end;
$$;
revoke execute on function public._boleh_data_wilayah(text, text, text) from public;

-- ================= 8. TULIS POTRET (internal) =================
-- Menulis ulang baris operasional 1 wilayah dari potret D.
-- Urutan: pengaturan -> kk -> anggota -> tarikan -> pembayaran ->
-- kas -> riwayat -> info/usaha/telp/surat/nomor. Baris wilayah itu
-- yang tidak ada di potret dihapus (potret = sumber kebenaran wilayah).
-- Baris wilayah lain tidak disentuh. Dipanggil hanya dari RPC bertoken.

create or replace function public._tulis_potret_wilayah(p_wilayah_id text, p_data jsonb)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v jsonb;
  v_ids text[];
begin
  -- pengaturan (1 baris per wilayah, id = wilayah_id)
  v := coalesce(p_data -> 'pengaturan', '{}'::jsonb);
  insert into public.pengaturan
    (id, wilayah_id, rt, rw, kelurahan, kecamatan, kota, provinsi,
     alamat, iuran, iuran_mulai, cara_bayar, kategori_tambahan)
  values
    (p_wilayah_id, p_wilayah_id,
     coalesce(v ->> 'rt', '01'), coalesce(v ->> 'rw', '01'),
     coalesce(v ->> 'kelurahan', ''), coalesce(v ->> 'kecamatan', ''),
     coalesce(v ->> 'kota', ''), coalesce(v ->> 'provinsi', ''),
     coalesce(v ->> 'alamat', ''),
     coalesce((v ->> 'iuran')::integer, 0),
     coalesce(v ->> 'iuranMulai', ''), coalesce(v ->> 'caraBayar', ''),
     coalesce(p_data -> 'kategoriTambahan', '[]'::jsonb))
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, rt = excluded.rt, rw = excluded.rw,
    kelurahan = excluded.kelurahan, kecamatan = excluded.kecamatan,
    kota = excluded.kota, provinsi = excluded.provinsi,
    alamat = excluded.alamat, iuran = excluded.iuran,
    iuran_mulai = excluded.iuran_mulai, cara_bayar = excluded.cara_bayar,
    kategori_tambahan = excluded.kategori_tambahan;

  -- kk + anggota
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'kk', '[]'::jsonb)) x), '{}');
  delete from public.kk where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.kk
    (id, wilayah_id, no_kk, kepala, alamat, status, wa, dibuat,
     hutang_awal_nominal, hutang_awal_ket, bulan_mulai)
  select x ->> 'id', p_wilayah_id, coalesce(x ->> 'noKK', ''),
         coalesce(x ->> 'kepala', ''), coalesce(x ->> 'alamat', ''),
         case when x ->> 'status' in ('tetap', 'kontrak') then x ->> 'status' else 'tetap' end,
         coalesce(x ->> 'wa', ''), nullif(x ->> 'dibuat', '')::date,
         coalesce((x ->> 'hutangAwalNominal')::integer, 0),
         coalesce(x ->> 'hutangAwalKet', ''), nullif(x ->> 'bulanMulai', '')
  from jsonb_array_elements(coalesce(p_data -> 'kk', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, no_kk = excluded.no_kk,
    kepala = excluded.kepala, alamat = excluded.alamat,
    status = excluded.status, wa = excluded.wa, dibuat = excluded.dibuat,
    hutang_awal_nominal = excluded.hutang_awal_nominal,
    hutang_awal_ket = excluded.hutang_awal_ket,
    bulan_mulai = excluded.bulan_mulai
  where kk.wilayah_id = excluded.wilayah_id;
  delete from public.anggota_kk a
  using public.kk k
  where a.kk_id = k.id and k.wilayah_id = p_wilayah_id;
  insert into public.anggota_kk
    (kk_id, nama, nik, jk, hubungan, tempat_lahir, tgl_lahir, agama, pekerjaan, kawin)
  select x ->> 'id', coalesce(a ->> 'nama', ''), coalesce(a ->> 'nik', ''),
         case when a ->> 'jk' in ('L', 'P') then a ->> 'jk' else 'L' end,
         coalesce(a ->> 'hubungan', ''), coalesce(a ->> 'tempatLahir', ''),
         nullif(a ->> 'tglLahir', '')::date, coalesce(a ->> 'agama', ''),
         coalesce(a ->> 'pekerjaan', ''), coalesce(a ->> 'kawin', '')
  from jsonb_array_elements(coalesce(p_data -> 'kk', '[]'::jsonb)) x,
       jsonb_array_elements(coalesce(x -> 'anggota', '[]'::jsonb)) a
  where coalesce(x ->> 'id', '') <> ''
    and exists (select 1 from public.kk k where k.id = x ->> 'id' and k.wilayah_id = p_wilayah_id);

  -- tarikan (sebelum pembayaran, FK tarikan_id)
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'tarikan', '[]'::jsonb)) x), '{}');
  delete from public.tarikan where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.tarikan (id, wilayah_id, nama, target_per_kk, tgl_mulai, status, ket, wilayah)
  select x ->> 'id', p_wilayah_id, coalesce(x ->> 'nama', ''),
         nullif(x ->> 'targetPerKK', '')::integer,
         nullif(x ->> 'tglMulai', '')::date,
         case when x ->> 'status' in ('terbuka', 'ditutup') then x ->> 'status' else 'terbuka' end,
         coalesce(x ->> 'ket', ''),
         case when x ->> 'wilayah' in ('rt', 'rw') then x ->> 'wilayah' else 'rt' end
  from jsonb_array_elements(coalesce(p_data -> 'tarikan', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, nama = excluded.nama,
    target_per_kk = excluded.target_per_kk, tgl_mulai = excluded.tgl_mulai,
    status = excluded.status, ket = excluded.ket, wilayah = excluded.wilayah
  where tarikan.wilayah_id = excluded.wilayah_id;

  -- pembayaran
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'pembayaran', '[]'::jsonb)) x), '{}');
  delete from public.pembayaran where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.pembayaran
    (id, wilayah_id, kk_id, jenis, tarikan_id, jumlah, tgl, ket, alokasi,
     alokasi_hutang_lama, kredit, wilayah, kas_id, ref, batal, sumber, dibuat)
  select x ->> 'id', p_wilayah_id, x ->> 'kkId',
         case when x ->> 'jenis' in ('iuran', 'tarikan') then x ->> 'jenis' else 'iuran' end,
         nullif(x ->> 'tarikanId', ''),
         coalesce((x ->> 'jumlah')::integer, 0),
         coalesce(nullif(x ->> 'tgl', '')::date, current_date),
         coalesce(x ->> 'ket', ''), coalesce(x -> 'alokasi', '[]'::jsonb),
         coalesce((x ->> 'alokasiHutangLama')::integer, 0),
         coalesce((x ->> 'kredit')::integer, 0),
         case when x ->> 'wilayah' in ('rt', 'rw') then x ->> 'wilayah' else 'rt' end,
         nullif(x ->> 'kasId', ''), nullif(x ->> 'ref', ''),
         coalesce((x ->> 'batal')::boolean, false),
         coalesce(x ->> 'sumber', ''), nullif(x ->> 'dibuat', '')::date
  from jsonb_array_elements(coalesce(p_data -> 'pembayaran', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
    and exists (select 1 from public.kk k where k.id = x ->> 'kkId' and k.wilayah_id = p_wilayah_id)
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, kk_id = excluded.kk_id,
    jenis = excluded.jenis, tarikan_id = excluded.tarikan_id,
    jumlah = excluded.jumlah, tgl = excluded.tgl, ket = excluded.ket,
    alokasi = excluded.alokasi,
    alokasi_hutang_lama = excluded.alokasi_hutang_lama,
    kredit = excluded.kredit, wilayah = excluded.wilayah,
    kas_id = excluded.kas_id, ref = excluded.ref, batal = excluded.batal,
    sumber = excluded.sumber, dibuat = excluded.dibuat
  where pembayaran.wilayah_id = excluded.wilayah_id;

  -- kas
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'kas', '[]'::jsonb)) x), '{}');
  delete from public.kas where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.kas (id, wilayah_id, tgl, jenis, kategori, ket, jumlah, ref, wilayah, pembayaran_id)
  select x ->> 'id', p_wilayah_id,
         coalesce(nullif(x ->> 'tgl', '')::date, current_date),
         case when x ->> 'jenis' in ('masuk', 'keluar') then x ->> 'jenis' else 'masuk' end,
         coalesce(x ->> 'kategori', ''), coalesce(x ->> 'ket', ''),
         coalesce((x ->> 'jumlah')::integer, 0), nullif(x ->> 'ref', ''),
         case when x ->> 'wilayah' in ('rt', 'rw') then x ->> 'wilayah' else 'rt' end,
         nullif(x ->> 'pembayaranId', '')
  from jsonb_array_elements(coalesce(p_data -> 'kas', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, tgl = excluded.tgl,
    jenis = excluded.jenis, kategori = excluded.kategori, ket = excluded.ket,
    jumlah = excluded.jumlah, ref = excluded.ref,
    wilayah = excluded.wilayah, pembayaran_id = excluded.pembayaran_id
  where kas.wilayah_id = excluded.wilayah_id;

  -- riwayat nominal
  delete from public.riwayat_nominal where wilayah_id = p_wilayah_id;
  insert into public.riwayat_nominal (wilayah_id, berlaku, nominal)
  select p_wilayah_id, x ->> 'berlaku', coalesce((x ->> 'nominal')::integer, 0)
  from jsonb_array_elements(coalesce(p_data -> 'riwayatNominal', '[]'::jsonb)) x
  where coalesce(x ->> 'berlaku', '') <> ''
  on conflict (wilayah_id, berlaku) do update set nominal = excluded.nominal;

  -- info
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'info', '[]'::jsonb)) x), '{}');
  delete from public.info where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.info (id, wilayah_id, jenis, judul, isi, tgl, jam, tempat, sematkan)
  select x ->> 'id', p_wilayah_id,
         case when x ->> 'jenis' in ('pengumuman', 'agenda') then x ->> 'jenis' else 'pengumuman' end,
         coalesce(x ->> 'judul', ''), coalesce(x ->> 'isi', ''),
         nullif(x ->> 'tgl', '')::date, nullif(x ->> 'jam', ''),
         nullif(x ->> 'tempat', ''), coalesce((x ->> 'sematkan')::boolean, false)
  from jsonb_array_elements(coalesce(p_data -> 'info', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, jenis = excluded.jenis,
    judul = excluded.judul, isi = excluded.isi, tgl = excluded.tgl,
    jam = excluded.jam, tempat = excluded.tempat, sematkan = excluded.sematkan
  where info.wilayah_id = excluded.wilayah_id;

  -- usaha (kk_id hanya bila KK-nya ada di server, selain itu null)
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'usaha', '[]'::jsonb)) x), '{}');
  delete from public.usaha where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.usaha
    (id, wilayah_id, nama, pemilik, kk_id, jenis, wa, alamat, jam, ket, aktif, dibuat, link)
  select x ->> 'id', p_wilayah_id, coalesce(x ->> 'nama', ''),
         coalesce(x ->> 'pemilik', ''),
         case when exists (select 1 from public.kk k where k.id = x ->> 'kkId' and k.wilayah_id = p_wilayah_id)
              then nullif(x ->> 'kkId', '') else null end,
         coalesce(x ->> 'jenis', ''), coalesce(x ->> 'wa', ''),
         coalesce(x ->> 'alamat', ''), nullif(x ->> 'jam', ''),
         coalesce(x ->> 'ket', ''), coalesce((x ->> 'aktif')::boolean, true),
         nullif(x ->> 'dibuat', '')::date, coalesce(x ->> 'link', '')
  from jsonb_array_elements(coalesce(p_data -> 'usaha', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, nama = excluded.nama,
    pemilik = excluded.pemilik, kk_id = excluded.kk_id,
    jenis = excluded.jenis, wa = excluded.wa, alamat = excluded.alamat,
    jam = excluded.jam, ket = excluded.ket, aktif = excluded.aktif,
    dibuat = excluded.dibuat, link = excluded.link
  where usaha.wilayah_id = excluded.wilayah_id;

  -- telp penting
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'telpPenting', '[]'::jsonb)) x), '{}');
  delete from public.telp_penting where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.telp_penting (id, wilayah_id, nama, nomor, ket, jenis)
  select x ->> 'id', p_wilayah_id, coalesce(x ->> 'nama', ''),
         coalesce(x ->> 'nomor', ''), coalesce(x ->> 'ket', ''),
         coalesce(x ->> 'jenis', '')
  from jsonb_array_elements(coalesce(p_data -> 'telpPenting', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, nama = excluded.nama,
    nomor = excluded.nomor, ket = excluded.ket, jenis = excluded.jenis
  where telp_penting.wilayah_id = excluded.wilayah_id;

  -- surat
  v_ids := coalesce(array(select x ->> 'id' from jsonb_array_elements(coalesce(p_data -> 'surat', '[]'::jsonb)) x), '{}');
  delete from public.surat where wilayah_id = p_wilayah_id and not (id = any (v_ids));
  insert into public.surat
    (id, wilayah_id, no, tgl, nama, nik, jk, tempat_lahir, tgl_lahir,
     agama, pekerjaan, kawin, alamat, keperluan, ket)
  select x ->> 'id', p_wilayah_id, coalesce(x ->> 'no', ''),
         coalesce(nullif(x ->> 'tgl', '')::date, current_date),
         coalesce(x ->> 'nama', ''), coalesce(x ->> 'nik', ''),
         case when x ->> 'jk' in ('L', 'P') then x ->> 'jk' else 'L' end,
         coalesce(x ->> 'tempatLahir', ''), nullif(x ->> 'tglLahir', '')::date,
         coalesce(x ->> 'agama', ''), coalesce(x ->> 'pekerjaan', ''),
         coalesce(x ->> 'kawin', ''), coalesce(x ->> 'alamat', ''),
         coalesce(x ->> 'keperluan', ''), coalesce(x ->> 'ket', '')
  from jsonb_array_elements(coalesce(p_data -> 'surat', '[]'::jsonb)) x
  where coalesce(x ->> 'id', '') <> ''
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, no = excluded.no, tgl = excluded.tgl,
    nama = excluded.nama, nik = excluded.nik, jk = excluded.jk,
    tempat_lahir = excluded.tempat_lahir, tgl_lahir = excluded.tgl_lahir,
    agama = excluded.agama, pekerjaan = excluded.pekerjaan,
    kawin = excluded.kawin, alamat = excluded.alamat,
    keperluan = excluded.keperluan, ket = excluded.ket
  where surat.wilayah_id = excluded.wilayah_id;

  -- nomor surat (1 baris per wilayah, id = wilayah_id)
  v := coalesce(p_data -> 'nomorSurat', '{}'::jsonb);
  insert into public.nomor_surat (id, wilayah_id, tahun, urut)
  values (p_wilayah_id, p_wilayah_id,
          coalesce((v ->> 'tahun')::integer, extract(year from current_date)::integer),
          coalesce((v ->> 'urut')::integer, 0))
  on conflict (id) do update set
    wilayah_id = excluded.wilayah_id, tahun = excluded.tahun, urut = excluded.urut;
end;
$$;
revoke execute on function public._tulis_potret_wilayah(text, jsonb) from public;

-- ================= 9. RPC BACA/TULIS DATA WILAYAH (bertoken) =================

create or replace function public.baca_data_wilayah(p_token text, p_wilayah_id text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_sesi record;
  v_versi integer;
  v_data jsonb;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then raise exception 'token sesi tidak valid'; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
    raise exception 'wilayah tidak boleh diakses sesi ini';
  end if;
  select versi into v_versi from public.data_wilayah_meta where wilayah_id = p_wilayah_id;
  v_versi := coalesce(v_versi, 0);
  select jsonb_build_object(
    'pengaturan', coalesce((
      select jsonb_build_object('rt', rt, 'rw', rw, 'kelurahan', kelurahan,
        'kecamatan', kecamatan, 'kota', kota, 'provinsi', provinsi,
        'alamat', alamat, 'iuran', iuran, 'iuranMulai', iuran_mulai,
        'caraBayar', cara_bayar)
      from public.pengaturan where wilayah_id = p_wilayah_id limit 1), '{}'::jsonb),
    'kk', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'noKK', k.no_kk,
        'kepala', k.kepala, 'alamat', k.alamat, 'status', k.status,
        'wa', k.wa, 'dibuat', k.dibuat,
        'hutangAwalNominal', k.hutang_awal_nominal,
        'hutangAwalKet', k.hutang_awal_ket, 'bulanMulai', k.bulan_mulai,
        'anggota', coalesce((
          select jsonb_agg(jsonb_build_object('nama', a.nama, 'nik', a.nik,
            'jk', a.jk, 'hubungan', a.hubungan, 'tempatLahir', a.tempat_lahir,
            'tglLahir', a.tgl_lahir, 'agama', a.agama,
            'pekerjaan', a.pekerjaan, 'kawin', a.kawin) order by a.nama)
          from public.anggota_kk a where a.kk_id = k.id), '[]'::jsonb))
        order by k.kepala)
      from public.kk k where k.wilayah_id = p_wilayah_id), '[]'::jsonb),
    'pembayaran', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'kkId', kk_id,
        'jenis', jenis, 'tarikanId', tarikan_id, 'jumlah', jumlah,
        'tgl', tgl, 'ket', ket, 'alokasi', alokasi,
        'alokasiHutangLama', alokasi_hutang_lama, 'kredit', kredit,
        'wilayah', wilayah, 'wilayahId', wilayah_id, 'kasId', kas_id,
        'ref', ref, 'batal', batal, 'sumber', sumber, 'dibuat', dibuat)
        order by tgl, id)
      from public.pembayaran where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'tarikan', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama,
        'targetPerKK', target_per_kk, 'tglMulai', tgl_mulai,
        'status', status, 'ket', ket, 'wilayah', wilayah,
        'wilayahId', wilayah_id) order by tgl_mulai, id)
      from public.tarikan where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'riwayatNominal', coalesce((
      select jsonb_agg(jsonb_build_object('berlaku', berlaku, 'nominal', nominal)
        order by berlaku)
      from public.riwayat_nominal where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'kas', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'tgl', tgl,
        'jenis', jenis, 'kategori', kategori, 'ket', ket, 'jumlah', jumlah,
        'ref', ref, 'pembayaranId', pembayaran_id, 'wilayah', wilayah,
        'wilayahId', wilayah_id) order by tgl, id)
      from public.kas where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'info', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'jenis', jenis,
        'judul', judul, 'isi', isi, 'tgl', tgl, 'jam', jam,
        'tempat', tempat, 'sematkan', sematkan) order by tgl desc, id)
      from public.info where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'usaha', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama,
        'pemilik', pemilik, 'kkId', kk_id, 'jenis', jenis, 'wa', wa,
        'alamat', alamat, 'jam', jam, 'ket', ket, 'aktif', aktif,
        'dibuat', dibuat, 'link', link) order by nama)
      from public.usaha where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'telpPenting', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama,
        'nomor', nomor, 'ket', ket, 'jenis', jenis) order by nama)
      from public.telp_penting where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'surat', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'no', no, 'tgl', tgl,
        'nama', nama, 'nik', nik, 'jk', jk, 'tempatLahir', tempat_lahir,
        'tglLahir', tgl_lahir, 'agama', agama, 'pekerjaan', pekerjaan,
        'kawin', kawin, 'alamat', alamat, 'keperluan', keperluan,
        'ket', ket) order by tgl, id)
      from public.surat where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'nomorSurat', coalesce((
      select jsonb_build_object('tahun', tahun, 'urut', urut)
      from public.nomor_surat where wilayah_id = p_wilayah_id limit 1),
      jsonb_build_object('tahun', extract(year from current_date)::integer, 'urut', 0)),
    'kategoriTambahan', coalesce((
      select kategori_tambahan from public.pengaturan
      where wilayah_id = p_wilayah_id limit 1), '[]'::jsonb),
    'versiKeuangan', coalesce((
      select versi_keuangan from public.data_wilayah_meta
      where wilayah_id = p_wilayah_id), 8)
  ) into v_data;
  return jsonb_build_object('versi', v_versi, 'data', v_data);
end;
$$;
grant execute on function public.baca_data_wilayah(text, text) to anon, authenticated;

create or replace function public.simpan_data_wilayah(p_token text, p_wilayah_id text, p_data jsonb, p_versi integer)
returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_sesi record;
  v_versi integer;
  v_nama text;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then raise exception 'token sesi tidak valid'; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
    raise exception 'wilayah tidak boleh diakses sesi ini';
  end if;
  insert into public.data_wilayah_meta (wilayah_id, versi)
  values (p_wilayah_id, 0) on conflict (wilayah_id) do nothing;
  select versi into v_versi from public.data_wilayah_meta
  where wilayah_id = p_wilayah_id for update;
  if coalesce(p_versi, -1) <> v_versi then
    raise exception 'data berubah di perangkat lain';
  end if;
  perform public._tulis_potret_wilayah(p_wilayah_id, coalesce(p_data, '{}'::jsonb));
  select nama into v_nama from public.pengurus where id = v_sesi.pengurus_id;
  update public.data_wilayah_meta
  set versi = v_versi + 1, diperbarui_pada = now(),
      diperbarui_oleh = coalesce(v_nama, ''),
      versi_keuangan = coalesce((p_data ->> 'versiKeuangan')::integer, 8)
  where wilayah_id = p_wilayah_id;
  return v_versi + 1;
end;
$$;
grant execute on function public.simpan_data_wilayah(text, text, jsonb, integer) to anon, authenticated;

create or replace function public.migrasi_data_lokal(p_token text, p_wilayah_id text, p_data jsonb, p_kunci_migrasi text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_sesi record;
  v_versi integer;
  v_jumlah jsonb;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then raise exception 'token sesi tidak valid'; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
    raise exception 'wilayah tidak boleh diakses sesi ini';
  end if;
  if p_kunci_migrasi is null or btrim(p_kunci_migrasi) = '' then
    raise exception 'kunci migrasi wajib diisi';
  end if;
  if exists (select 1 from public.migrasi_lokal_log
             where wilayah_id = p_wilayah_id and kunci_migrasi = p_kunci_migrasi) then
    select versi into v_versi from public.data_wilayah_meta where wilayah_id = p_wilayah_id;
    return jsonb_build_object('status', 'sudah', 'versi', coalesce(v_versi, 0),
      'jumlah', '{}'::jsonb);
  end if;
  -- Penjaga: wilayah yang sudah punya baris di tabel potret mana pun
  -- (atau versi data > 0) tidak boleh ditimpa migrasi perangkat lain.
  if exists (select 1 from public.kk where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.kas where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.pembayaran where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.tarikan where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.riwayat_nominal where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.info where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.usaha where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.telp_penting where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.surat where wilayah_id = p_wilayah_id)
     or exists (select 1 from public.data_wilayah_meta
                where wilayah_id = p_wilayah_id and versi > 0) then
    raise exception 'wilayah ini sudah punya data di server';
  end if;
  perform public._tulis_potret_wilayah(p_wilayah_id, coalesce(p_data, '{}'::jsonb));
  insert into public.data_wilayah_meta (wilayah_id, versi, diperbarui_oleh, versi_keuangan)
  values (p_wilayah_id, 1, v_sesi.pengurus_id,
          coalesce((p_data ->> 'versiKeuangan')::integer, 8))
  on conflict (wilayah_id) do update set
    versi = public.data_wilayah_meta.versi + 1, diperbarui_pada = now(),
    diperbarui_oleh = excluded.diperbarui_oleh,
    versi_keuangan = excluded.versi_keuangan
  returning versi into v_versi;
  v_jumlah := jsonb_build_object(
    'kk', jsonb_array_length(coalesce(p_data -> 'kk', '[]'::jsonb)),
    'pembayaran', jsonb_array_length(coalesce(p_data -> 'pembayaran', '[]'::jsonb)),
    'kas', jsonb_array_length(coalesce(p_data -> 'kas', '[]'::jsonb)),
    'info', jsonb_array_length(coalesce(p_data -> 'info', '[]'::jsonb)),
    'usaha', jsonb_array_length(coalesce(p_data -> 'usaha', '[]'::jsonb)),
    'surat', jsonb_array_length(coalesce(p_data -> 'surat', '[]'::jsonb)));
  insert into public.migrasi_lokal_log (wilayah_id, kunci_migrasi, pengurus_id, ringkasan)
  values (p_wilayah_id, p_kunci_migrasi, v_sesi.pengurus_id, v_jumlah);
  return jsonb_build_object('status', 'baru', 'versi', v_versi, 'jumlah', v_jumlah);
end;
$$;
grant execute on function public.migrasi_data_lokal(text, text, jsonb, text) to anon, authenticated;

-- ================= 10. RPC PUBLIK PER WILAYAH (anon) =================

create or replace function public.baca_publik_wilayah(p_wilayah_id text)
returns jsonb
language plpgsql security definer stable set search_path = public as $$
begin
  -- Wilayah tidak aktif/tidak ada: kembalikan potret publik kosong.
  if not exists (select 1 from public.wilayah
                 where id = p_wilayah_id and status = 'aktif') then
    return jsonb_build_object('pengaturan', '{}'::jsonb, 'info', '[]'::jsonb,
      'usaha', '[]'::jsonb, 'telpPenting', '[]'::jsonb);
  end if;
  return (
  select jsonb_build_object(
    'pengaturan', coalesce((
      select jsonb_build_object('rt', rt, 'rw', rw, 'kelurahan', kelurahan,
        'kecamatan', kecamatan, 'kota', kota, 'provinsi', provinsi,
        'alamat', alamat, 'iuran', iuran, 'iuranMulai', iuran_mulai,
        'caraBayar', cara_bayar)
      from public.pengaturan where wilayah_id = p_wilayah_id limit 1), '{}'::jsonb),
    'info', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'jenis', jenis,
        'judul', judul, 'isi', isi, 'tgl', tgl, 'jam', jam,
        'tempat', tempat, 'sematkan', sematkan) order by tgl desc, id)
      from public.info where wilayah_id = p_wilayah_id), '[]'::jsonb),
    'usaha', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama,
        'pemilik', pemilik, 'jenis', jenis, 'wa', wa, 'alamat', alamat,
        'jam', jam, 'ket', ket, 'aktif', aktif, 'dibuat', dibuat,
        'link', link) order by nama)
      from public.usaha where wilayah_id = p_wilayah_id and aktif = true), '[]'::jsonb),
    'telpPenting', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'nama', nama,
        'nomor', nomor, 'ket', ket, 'jenis', jenis) order by nama)
      from public.telp_penting where wilayah_id = p_wilayah_id), '[]'::jsonb)
  ));
end;
$$;
grant execute on function public.baca_publik_wilayah(text) to anon, authenticated;

-- ================= 11. RPC PENDAFTARAN USAHA =================

create or replace function public.daftar_usaha_publik(p_wilayah_id text, p_jenis_pendaftaran text, p_usaha_id text, p_nama text, p_pemilik text, p_wa_pendaftar text, p_wa text, p_jenis text, p_alamat text, p_jam text, p_ket text, p_link text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id text;
  v_kode text;
  v_jenis text := coalesce(nullif(p_jenis_pendaftaran, ''), 'usaha_baru');
begin
  if p_wilayah_id is null or btrim(p_wilayah_id) = '' then
    raise exception 'wilayah wajib diisi';
  end if;
  if not exists (select 1 from public.wilayah
                 where id = p_wilayah_id and status = 'aktif') then
    raise exception 'wilayah tidak aktif';
  end if;
  if v_jenis not in ('usaha_baru', 'tambah_link') then
    raise exception 'jenis pendaftaran tidak valid';
  end if;
  if v_jenis = 'tambah_link' then
    if not exists (select 1 from public.usaha
                   where id = p_usaha_id and wilayah_id = p_wilayah_id
                     and aktif = true) then
      raise exception 'usaha tidak ditemukan';
    end if;
  end if;
  if btrim(coalesce(p_nama, '')) = '' then raise exception 'nama usaha wajib diisi'; end if;
  if btrim(coalesce(p_wa_pendaftar, '')) = '' then raise exception 'nomor WA pendaftar wajib diisi'; end if;
  -- Batas laju sederhana: maks 3 pendaftaran menunggu kode per nomor WA.
  if (select count(*) from public.pendaftaran_usaha
      where wilayah_id = p_wilayah_id
        and wa_pendaftar = btrim(p_wa_pendaftar)
        and status = 'menunggu_kode') >= 3 then
    raise exception 'terlalu banyak pendaftaran menunggu kode untuk nomor ini';
  end if;
  v_id := 'pu' || encode(extensions.gen_random_bytes(6), 'hex');
  -- Kode 6 digit dari byte acak kripto (pgcrypto), bukan random().
  v_kode := lpad((abs(('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::integer) % 1000000)::text, 6, '0');
  insert into public.pendaftaran_usaha
    (id, wilayah_id, jenis_pendaftaran, usaha_id, nama, pemilik,
     wa_pendaftar, wa, jenis, alamat, jam, ket, link, status, kode, dibuat,
     percobaan, kode_kadaluarsa)
  values
    (v_id, p_wilayah_id, v_jenis,
     case when v_jenis = 'tambah_link' then p_usaha_id else null end,
     btrim(p_nama), coalesce(p_pemilik, ''), btrim(p_wa_pendaftar),
     coalesce(p_wa, ''), coalesce(p_jenis, ''), coalesce(p_alamat, ''),
     nullif(p_jam, ''), coalesce(p_ket, ''), coalesce(p_link, ''),
     'menunggu_kode', v_kode, current_date,
     0, now() + interval '30 minutes');
  return v_id;
end;
$$;
grant execute on function public.daftar_usaha_publik(text, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

create or replace function public.cocok_kode_usaha(p_wilayah_id text, p_wa_pendaftar text, p_kode text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_p public.pendaftaran_usaha%rowtype;
begin
  select * into v_p from public.pendaftaran_usaha
  where wilayah_id = p_wilayah_id
    and wa_pendaftar = btrim(coalesce(p_wa_pendaftar, ''))
    and status = 'menunggu_kode'
  order by dibuat desc, id desc
  limit 1;
  if not found then return null; end if;
  -- Kode kadaluarsa (30 menit) atau percobaan habis (maks 5): tolak.
  if v_p.kode_kadaluarsa is not null and v_p.kode_kadaluarsa < now() then
    return null;
  end if;
  if coalesce(v_p.percobaan, 0) >= 5 then return null; end if;
  if v_p.kode = '' or v_p.kode <> btrim(coalesce(p_kode, '')) then
    update public.pendaftaran_usaha
    set percobaan = coalesce(percobaan, 0) + 1 where id = v_p.id;
    return null;
  end if;
  return jsonb_build_object('id', v_p.id, 'wilayahId', v_p.wilayah_id,
    'jenisPendaftaran', v_p.jenis_pendaftaran, 'usahaId', v_p.usaha_id,
    'nama', v_p.nama, 'pemilik', v_p.pemilik, 'wa', v_p.wa, 'jenis', v_p.jenis,
    'alamat', v_p.alamat, 'jam', v_p.jam, 'ket', v_p.ket, 'link', v_p.link,
    'status', v_p.status, 'dibuat', v_p.dibuat);
end;
$$;
grant execute on function public.cocok_kode_usaha(text, text, text) to anon, authenticated;

create or replace function public.kirim_verifikasi_usaha(p_id text, p_wa_pendaftar text, p_kode text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  update public.pendaftaran_usaha
  set status = 'menunggu_persetujuan', kode = ''
  where id = p_id
    and wa_pendaftar = btrim(coalesce(p_wa_pendaftar, ''))
    and kode <> '' and kode = btrim(coalesce(p_kode, ''))
    and status = 'menunggu_kode'
    and coalesce(percobaan, 0) < 5
    and (kode_kadaluarsa is null or kode_kadaluarsa >= now())
  returning true into v_ok;
  if not coalesce(v_ok, false) then
    -- Kode salah ikut dihitung sebagai percobaan.
    update public.pendaftaran_usaha
    set percobaan = coalesce(percobaan, 0) + 1
    where id = p_id and status = 'menunggu_kode'
      and wa_pendaftar = btrim(coalesce(p_wa_pendaftar, ''));
  end if;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.kirim_verifikasi_usaha(text, text, text) to anon, authenticated;

create or replace function public.daftar_pendaftaran_usaha(p_token text, p_wilayah_id text)
returns setof public.pendaftaran_usaha
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then raise exception 'token sesi tidak valid'; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
    raise exception 'wilayah tidak boleh diakses sesi ini';
  end if;
  return query
  select * from public.pendaftaran_usaha
  where wilayah_id = p_wilayah_id
  order by dibuat desc, id;
end;
$$;
grant execute on function public.daftar_pendaftaran_usaha(text, text) to anon, authenticated;

create or replace function public.setujui_pendaftaran_usaha(p_token text, p_id text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record;
  v_p public.pendaftaran_usaha%rowtype;
  v_usaha_id text;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then raise exception 'token sesi tidak valid'; end if;
  select * into v_p from public.pendaftaran_usaha where id = p_id;
  if not found then raise exception 'pendaftaran tidak ditemukan'; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_p.wilayah_id) then
    raise exception 'wilayah tidak boleh diakses sesi ini';
  end if;
  if v_p.status <> 'menunggu_persetujuan' then
    raise exception 'pendaftaran belum menunggu persetujuan';
  end if;
  if v_p.jenis_pendaftaran = 'tambah_link' then
    update public.usaha set link = v_p.link
    where id = v_p.usaha_id and wilayah_id = v_p.wilayah_id;
    if not found then raise exception 'usaha tidak ditemukan'; end if;
    v_usaha_id := v_p.usaha_id;
  else
    v_usaha_id := 'us' || encode(extensions.gen_random_bytes(6), 'hex');
    insert into public.usaha
      (id, wilayah_id, nama, pemilik, jenis, wa, alamat, jam, ket, aktif, dibuat, link)
    values
      (v_usaha_id, v_p.wilayah_id, v_p.nama, v_p.pemilik, v_p.jenis,
       v_p.wa, v_p.alamat, v_p.jam, v_p.ket, true, current_date, v_p.link);
  end if;
  update public.pendaftaran_usaha set status = 'disetujui' where id = p_id;
  -- Usaha hasil setujui adalah baris potret: naikkan versi data wilayah
  -- supaya simpan_data_wilayah dari potret lama (belum memuat usaha ini)
  -- ditolak 'data berubah di perangkat lain', bukan menghapus usaha baru.
  insert into public.data_wilayah_meta (wilayah_id, versi)
  values (v_p.wilayah_id, 1)
  on conflict (wilayah_id) do update set
    versi = public.data_wilayah_meta.versi + 1, diperbarui_pada = now();
  return v_usaha_id;
end;
$$;
grant execute on function public.setujui_pendaftaran_usaha(text, text) to anon, authenticated;

create or replace function public.tolak_pendaftaran_usaha(p_token text, p_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_sesi record;
  v_p public.pendaftaran_usaha%rowtype;
  v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_p from public.pendaftaran_usaha where id = p_id;
  if not found then return false; end if;
  if not public._boleh_data_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_p.wilayah_id) then
    return false;
  end if;
  update public.pendaftaran_usaha set status = 'ditolak'
  where id = p_id and status in ('menunggu_kode', 'menunggu_persetujuan')
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.tolak_pendaftaran_usaha(text, text) to anon, authenticated;

-- =====================================================================
-- AKHIR MIGRASI FASE 2. Sesudah diterapkan live (gerbang terpisah):
-- 1) pekerja kode memakai RPC di atas dari app.js/supabase.js,
-- 2) anon key asli diisi di frontend (bukan service_role),
-- 3) supabase-schema.sql disinkronkan, cache SW naik,
-- 4) migrasi data nyata per wilayah lewat migrasi_data_lokal.
-- =====================================================================
