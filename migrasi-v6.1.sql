-- =====================================================================
-- MIGRASI v6.1 — Web RTRW Kartu Awal dari Kolom Pendaftaran
-- (PRD-v6.1.md, WRITING-PLANS-V6.1.md tugas T6.1.1)
-- Dibuat: 30 Nov 2026.
--
-- PERINGATAN GERBANG:
-- Berkas ini HANYA berkas migrasi. BELUM diterapkan ke Supabase live
-- DB-web-rtrw (uoywhmhrlrvldigkhgfj). JANGAN diterapkan sebelum gerbang
-- Budi/Masdan. Jalankan sebagai satu berkas utuh (SQL editor / psql),
-- jangan sepotong.
--
-- URUTAN PENERAPAN:
-- 1. migrasi-v6-fase1.sql harus sudah diterapkan lebih dulu (kolom slug,
--    kelurahan_kunci, kecamatan_kunci, rw_nomor_diminta + helper
--    _kunci_teks/_nomor_norm + RPC v6). Berkas ini bergantung padanya.
-- 2. Baru berkas ini (migrasi-v6.1.sql).
--
-- KOMPATIBILITAS (app lama tetap jalan):
-- - 3 kolom baru wilayah punya DEFAULT '' — baris lama aman, tidak ada
--   baris yang gagal karena kolom baru.
-- - Param baru RPC semuanya di AKHIR tanda tangan dan punya DEFAULT
--   (daftar_wilayah_pengurus: DEFAULT ''; ubah_wilayah: DEFAULT NULL
--   supaya coalesce mempertahankan nilai lama) — pemanggilan lama dari
--   app.js yang belum diperbarui tetap jalan tanpa mengubah data.
-- - RPC baca (wilayah_dari_slug, daftar_semua_wilayah) mengembalikan 3
--   kolom tambahan di akhir; app lama mengabaikan field yang tidak
--   dikenalnya.
--
-- Aturan berkas ini (sama seperti migrasi-v6-fase1.sql):
-- - TIDAK ADA DROP tabel / DROP kolom lama. Id wilayah lama tidak berubah.
-- - PIN dan kode pemulihan hanya disimpan sebagai hash SHA-256.
-- - Semua RPC admin bertoken (p_token pertama); peran + wilayah pemohon
--   diambil server dari sesi (tabel sesi), bukan dari parameter browser.
-- - GRANT EXECUTE semua RPC ke anon, authenticated; validasi token +
--   peran ada DI DALAM fungsi.
-- - DROP FUNCTION yang ada di berkas ini HANYA untuk tanda tangan lama
--   yang digantikan (dicatat jelas di tiap bagian), bukan DROP tabel.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Kolom baru wilayah (PRD-v6.1 butir 1) + backfill RT 07
--    nama_lingkungan: nama di atas gambar hero (kosong = tampil
--    "RT 07 · RW 13" sesuai wilayah). deskripsi: kalimat pembuka hero
--    (kosong = slogan bawaan). gambar_url: gambar hero (kosong/gagal =
--    ilustrasi kampung bawaan). Per baris wilayah (tiap RT/RW sendiri).
--    Backfill (keputusan koordinator, WRITING-PLANS-V6.1): RT 07
--    (id lama 'rt07-rw13-pagelaran', slug = id lama sejak v6) diisi
--    'Perumahan Bukit Asri' — nama yang selama ini hardcoded di hero.
--    RW 13 dan baris lain tetap kosong. Penjaga nama_lingkungan = ''
--    membuat backfill aman bila berkas ini dijalankan ulang sesudah
--    pengurus mengubah isian lewat panel.
-- ---------------------------------------------------------------------
alter table public.wilayah
  add column if not exists nama_lingkungan text not null default '',
  add column if not exists deskripsi text not null default '',
  add column if not exists gambar_url text not null default '';

update public.wilayah
set nama_lingkungan = 'Perumahan Bukit Asri'
where id = 'rt07-rw13-pagelaran'
  and nama_lingkungan = '';

-- ---------------------------------------------------------------------
-- 2. daftar_wilayah_pengurus (DIUBAH, PRD-v6.1 butir 1-2)
--    Tanda tangan LAMA (11 param, v6 fase 1 bagian 3) DI-DROP, diganti
--    tanda tangan BARU (14 param): 3 param opsional di akhir
--    p_nama_lingkungan / p_deskripsi / p_gambar_url DEFAULT '' supaya
--    pemanggilan lama tetap jalan. Isi lain sama persis dengan v6 fase 1
--    bagian 3 (formula slug PRD 7A, validasi WA/email, jalur klaim).
--    Jalur INSERT wilayah baru: 3 kolom baru disimpan dari param
--    (btrim + coalesce ke '').
--    Jalur KLAIM (wilayah sudah ada + aktif + belum punya Ketua):
--    3 param baru SENGAJA TIDAK disimpan. Klaim tidak membuat baris
--    wilayah baru dan tidak mengubah baris wilayah yang sudah aktif —
--    pengklaim belum disetujui Superadmin, jadi isian tampilannya tidak
--    boleh langsung mengubah halaman publik wilayah itu. Sesudah klaim
--    disetujui (setujui_klaim_wilayah), Ketua mengisi 3 kolom ini lewat
--    ubah_wilayah bertoken dari panel Pengaturan.
--    DROP 10 param (versi v5 di supabase-schema.sql) dan 14 param
--    (versi berkas ini) ikut dicantumkan supaya berkas aman dijalankan
--    sesudah skema acuan maupun dijalankan ulang.
-- ---------------------------------------------------------------------
drop function if exists public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text);
drop function if exists public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text, text);
drop function if exists public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text, text, text, text, text);
create function public.daftar_wilayah_pengurus(p_jenis text, p_nomor text, p_kelurahan text, p_kecamatan text, p_kota text, p_provinsi text, p_ketua_nama text, p_ketua_wa text, p_ketua_email text, p_rw_induk_id text, p_rw_nomor_diminta text default null, p_nama_lingkungan text default '', p_deskripsi text default '', p_gambar_url text default '')
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_slug text;
  v_id text;
  v_rw_nomor text;
  v_rw_nomor_diminta text;
  v_kel_kunci text := public._kunci_teks(p_kelurahan);
  v_kec_kunci text := public._kunci_teks(p_kecamatan);
  v_nomor_norm text := public._nomor_norm(p_nomor);
  v_rw_induk text := nullif(btrim(coalesce(p_rw_induk_id, '')), '');
  v_diminta text := nullif(btrim(coalesce(p_rw_nomor_diminta, '')), '');
  v_existing public.wilayah%rowtype;
begin
  if p_jenis not in ('rt', 'rw') then
    raise exception 'jenis wilayah harus rt atau rw';
  end if;
  if p_nomor is null or btrim(p_nomor) !~ '^[0-9]{1,3}$' then
    raise exception 'nomor wilayah harus 1-3 angka';
  end if;
  if p_kelurahan is null or btrim(p_kelurahan) = '' then
    raise exception 'kelurahan wajib diisi';
  end if;
  if v_kel_kunci = '' then
    raise exception 'kelurahan tidak valid';
  end if;
  if p_ketua_nama is null or btrim(p_ketua_nama) = '' then
    raise exception 'nama Ketua wajib diisi';
  end if;
  if p_ketua_wa is null or btrim(p_ketua_wa) = '' then
    raise exception 'nomor WA Ketua wajib diisi';
  end if;
  if coalesce(p_ketua_email, '') <> '' and btrim(p_ketua_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'format email Ketua tidak benar';
  end if;
  if v_diminta is not null and v_diminta !~ '^[0-9]{1,3}$' then
    raise exception 'nomor RW induk harus 1-3 angka';
  end if;
  if p_jenis = 'rw' then
    if v_rw_induk is not null then
      raise exception 'RW tidak boleh punya RW induk';
    end if;
    if v_diminta is not null then
      raise exception 'RW tidak punya nomor RW induk';
    end if;
    v_rw_nomor_diminta := null;
    v_slug := 'rw' || v_nomor_norm || '-' || v_kel_kunci
              || case when v_kec_kunci <> '' then '-' || v_kec_kunci else '' end;
  else
    if v_rw_induk is not null then
      select w.nomor into v_rw_nomor from public.wilayah w
      where w.id = v_rw_induk and w.jenis = 'rw' and w.status = 'aktif';
      if not found then
        raise exception 'RW induk tidak ditemukan atau tidak aktif';
      end if;
      v_rw_nomor_diminta := public._nomor_norm(v_rw_nomor);
    elsif v_diminta is not null then
      v_rw_nomor_diminta := public._nomor_norm(v_diminta);
    else
      v_rw_nomor_diminta := null;
    end if;
    v_slug := 'rt' || v_nomor_norm
              || case when v_rw_nomor_diminta is not null then '-rw' || v_rw_nomor_diminta else '' end
              || '-' || v_kel_kunci
              || case when v_kec_kunci <> '' then '-' || v_kec_kunci else '' end;
  end if;
  v_id := v_slug;
  -- Bentrok slug/id: jalur klaim (UI 3 langkah 9) atau tolak duplikat.
  select * into v_existing from public.wilayah w
  where w.id = v_id or w.slug = v_slug
  limit 1;
  if found then
    if v_existing.jenis <> p_jenis or v_existing.status <> 'aktif' then
      raise exception 'wilayah sudah terdaftar';
    end if;
    if exists (select 1 from public.pengurus p
               where p.wilayah_id = v_existing.id
                 and p.peran in ('admin_rt', 'admin_rw')
                 and p.status in ('aktif', 'menunggu')) then
      raise exception 'wilayah sudah terdaftar';
    end if;
    -- Klaim: wilayah sudah ada + aktif + belum punya Ketua. Ketua
    -- menunggu menempel ke wilayah itu; wilayah/slug tidak berubah.
    -- v6.1: p_nama_lingkungan/p_deskripsi/p_gambar_url TIDAK disimpan
    -- di jalur ini (baris wilayah tidak diubah sebelum klaim disetujui;
    -- Ketua mengisinya sesudah aktif lewat ubah_wilayah).
    -- Persetujuan klaim lewat setujui_klaim_wilayah (Superadmin).
    insert into public.pengurus
      (nama, jabatan, wa, email, peran, status, wilayah_id,
       pin_hash, kode_pemulihan_hash, pin_sementara)
    values
      (btrim(p_ketua_nama), case when p_jenis = 'rw' then 'Ketua RW' else 'Ketua RT' end,
       btrim(p_ketua_wa), coalesce(btrim(p_ketua_email), ''),
       case when p_jenis = 'rw' then 'admin_rw' else 'admin_rt' end,
       'menunggu', v_existing.id, null, null, false);
    return v_existing.id;
  end if;
  begin
    insert into public.wilayah
      (id, jenis, nomor, kelurahan, kecamatan, kota, provinsi,
       ketua_nama, ketua_wa, ketua_email, rw_induk_id, kode_verifikasi, status,
       slug, kelurahan_kunci, kecamatan_kunci, rw_nomor_diminta,
       nama_lingkungan, deskripsi, gambar_url)
    values
      (v_id, p_jenis, v_nomor_norm, btrim(p_kelurahan),
       coalesce(p_kecamatan, ''), coalesce(p_kota, ''), coalesce(p_provinsi, ''),
       btrim(p_ketua_nama), btrim(p_ketua_wa), coalesce(btrim(p_ketua_email), ''),
       v_rw_induk, null, 'menunggu',
       v_slug, v_kel_kunci, v_kec_kunci, v_rw_nomor_diminta,
       coalesce(btrim(p_nama_lingkungan), ''), coalesce(btrim(p_deskripsi), ''),
       coalesce(btrim(p_gambar_url), ''));
  exception when unique_violation then
    raise exception 'wilayah sudah terdaftar';
  end;
  insert into public.pengurus
    (nama, jabatan, wa, email, peran, status, wilayah_id,
     pin_hash, kode_pemulihan_hash, pin_sementara)
  values
    (btrim(p_ketua_nama), case when p_jenis = 'rw' then 'Ketua RW' else 'Ketua RT' end,
     btrim(p_ketua_wa), coalesce(btrim(p_ketua_email), ''),
     case when p_jenis = 'rw' then 'admin_rw' else 'admin_rt' end,
     'menunggu', v_id, null, null, false);
  return v_id;
end;
$$;
grant execute on function public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. ubah_wilayah (DIUBAH, PRD-v6.1 butir 1-2)
--    Tanda tangan LAMA (12 param bertoken, v6 fase 1 bagian 7) DI-DROP,
--    diganti tanda tangan BARU (15 param): 3 param opsional di akhir
--    p_nama_lingkungan / p_deskripsi / p_gambar_url DEFAULT NULL.
--    DEFAULT NULL (bukan '') disengaja: pola update fungsi ini memakai
--    coalesce(p_x, kolom), jadi param yang tidak dikirim app lama
--    (NULL) mempertahankan nilai lama, sedangkan app baru bisa mengirim
--    '' untuk mengosongkan. Semua guard dipertahankan persis: token
--    wajib, peran superadmin/admin_rt lewat _boleh_wilayah, slug
--    SENGAJA tidak diubah, kelurahan_kunci + kecamatan_kunci dihitung
--    ulang dari nilai akhir, rw_nomor_diminta tidak diubah.
--    AMENDEMEN v6.1 (T6.1.1b, keputusan koordinator): admin_rw kini
--    BOLEH memanggil ubah_wilayah HANYA bila p_wilayah_id sama persis
--    dengan wilayah_id sesi admin_rw itu sendiri (baris RW-nya
--    sendiri), supaya Ketua RW bisa mengganti gambar/nama
--    lingkungan/deskripsi RW-nya sendiri dari panel Pengaturan.
--    admin_rw tetap DITOLAK untuk baris RT di bawahnya dan wilayah
--    lain — penjagaan admin_rw memakai kesetaraan ketat (pola
--    tambah_pengurus/ubah_kontak_pengurus v6 fase 1), BUKAN
--    _boleh_wilayah, karena helper itu juga mengizinkan RT anak.
--    Superadmin dan admin_rt tidak berubah. Tanda tangan (15 param)
--    dan grant tidak berubah.
--    DROP 11 param (versi v4 tanpa token) dan 15 param (versi berkas
--    ini) ikut dicantumkan supaya aman dijalankan ulang.
-- ---------------------------------------------------------------------
drop function if exists public.ubah_wilayah(text, text, text, text, text, text, text, text, text, text, text);
drop function if exists public.ubah_wilayah(text, text, text, text, text, text, text, text, text, text, text, text);
drop function if exists public.ubah_wilayah(text, text, text, text, text, text, text, text, text, text, text, text, text, text, text);
create function public.ubah_wilayah(p_token text, p_wilayah_id text, p_nomor text, p_kelurahan text, p_kecamatan text, p_kota text, p_provinsi text, p_ketua_nama text, p_ketua_wa text, p_ketua_email text, p_kode_verifikasi text, p_rw_induk_id text, p_nama_lingkungan text default null, p_deskripsi text default null, p_gambar_url text default null)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    -- AMENDEMEN v6.1: hanya baris RW-nya sendiri (kesetaraan ketat,
    -- bukan _boleh_wilayah — RT anak tetap ditolak).
    if p_wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  update public.wilayah
  set nomor = coalesce(p_nomor, nomor),
      kelurahan = coalesce(p_kelurahan, kelurahan),
      kecamatan = coalesce(p_kecamatan, kecamatan),
      kelurahan_kunci = public._kunci_teks(coalesce(p_kelurahan, kelurahan)),
      kecamatan_kunci = public._kunci_teks(coalesce(p_kecamatan, kecamatan)),
      kota = coalesce(p_kota, kota),
      provinsi = coalesce(p_provinsi, provinsi),
      ketua_nama = coalesce(p_ketua_nama, ketua_nama),
      ketua_wa = coalesce(p_ketua_wa, ketua_wa),
      ketua_email = coalesce(p_ketua_email, ketua_email),
      kode_verifikasi = nullif(p_kode_verifikasi, ''),
      rw_induk_id = nullif(p_rw_induk_id, ''),
      nama_lingkungan = coalesce(p_nama_lingkungan, nama_lingkungan),
      deskripsi = coalesce(p_deskripsi, deskripsi),
      gambar_url = coalesce(p_gambar_url, gambar_url)
  where id = p_wilayah_id
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_wilayah(text, text, text, text, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. wilayah_dari_slug (DIUBAH, PRD-v6.1 butir 1)
--    Tipe kembalian bertambah 3 kolom di akhir (nama_lingkungan,
--    deskripsi, gambar_url) untuk hero halaman publik, jadi fungsi lama
--    (v6 fase 1 bagian 14) di-DROP dulu (CREATE OR REPLACE tidak bisa
--    mengubah tipe kembalian). Isi lain sama: hanya wilayah AKTIF,
--    fallback id lama diterima.
-- ---------------------------------------------------------------------
drop function if exists public.wilayah_dari_slug(text);
create function public.wilayah_dari_slug(p_slug text)
returns table (id text, jenis text, nomor text, kelurahan text, kecamatan text,
               kota text, provinsi text, ketua_nama text, ketua_wa text,
               ketua_email text, rw_induk_id text, status text, slug text,
               nama_lingkungan text, deskripsi text, gambar_url text)
language plpgsql security definer set search_path = public as $$
begin
  if p_slug is null or btrim(p_slug) = '' then return; end if;
  return query
  select w.id, w.jenis, w.nomor, w.kelurahan, w.kecamatan, w.kota, w.provinsi,
         w.ketua_nama, w.ketua_wa, w.ketua_email, w.rw_induk_id, w.status, w.slug,
         w.nama_lingkungan, w.deskripsi, w.gambar_url
  from public.wilayah w
  where (w.slug = btrim(p_slug) or w.id = btrim(p_slug))
    and w.status = 'aktif'
  limit 1;
end;
$$;
grant execute on function public.wilayah_dari_slug(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. daftar_semua_wilayah (DIUBAH, PRD-v6.1 butir 1)
--    Basis = versi final AMENDEMEN REVIEWER R9 di migrasi-v6-fase1.sql
--    (khusus Superadmin, bertoken). Tipe kembalian bertambah 3 kolom di
--    akhir (nama_lingkungan, deskripsi, gambar_url) untuk Kelola
--    Wilayah + form Ubah Wilayah, jadi fungsi lama di-DROP dulu.
--    AMENDEMEN v6.1 (T6.1.1b, keputusan koordinator): kolom slug ikut
--    dikembalikan, posisi ke-13 (sesudah status, sebelum 3 kolom
--    baru — urutan sama persis dengan wilayah_dari_slug). Total
--    kolom kembalian 16. Fungsi tetap khusus Superadmin, tanda
--    tangan param (p_token) tidak berubah.
--    DROP tanpa argumen (versi v4) ikut dicantumkan supaya tidak ada
--    overload lama yang tertinggal.
-- ---------------------------------------------------------------------
drop function if exists public.daftar_semua_wilayah();
drop function if exists public.daftar_semua_wilayah(text);
create function public.daftar_semua_wilayah(p_token text)
returns table (id text, jenis text, nomor text, kelurahan text, kecamatan text,
               kota text, provinsi text, ketua_nama text, ketua_wa text,
               ketua_email text, rw_induk_id text, status text, slug text,
               nama_lingkungan text, deskripsi text, gambar_url text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran <> 'superadmin' then return; end if;
  return query
  select w.id, w.jenis, w.nomor, w.kelurahan, w.kecamatan, w.kota, w.provinsi,
         w.ketua_nama,
         case when v_sesi.peran = 'pengurus' then '' else w.ketua_wa end,
         case when v_sesi.peran = 'pengurus' then '' else w.ketua_email end,
         w.rw_induk_id, w.status, w.slug,
         w.nama_lingkungan, w.deskripsi, w.gambar_url
  from public.wilayah w
  order by w.jenis, w.kelurahan, w.nomor;
end;
$$;
grant execute on function public.daftar_semua_wilayah(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. RPC lain yang mengembalikan baris wilayah — DICEK, TIDAK DIUBAH
--    - daftar_rt_menunggu_rw (v6 fase 1 AMENDEMEN REVIEWER R7):
--      daftar verifikasi admin di Halaman RW (bertoken), bukan tampilan
--      publik; 3 kolom tampilan tidak dipakai untuk membandingkan
--      calon pasangan, jadi tidak ditambahkan.
--    - daftar_periksa_cocok (AMENDEMEN REVIEWER R8): khusus Superadmin,
--      pencocokan hampir-sama; bukan tampilan publik, tidak diubah.
--    - cari_rt_calon (AMENDEMEN REVIEWER R10): anon, daftar calon RT
--      saat RW mendaftar (id, nomor, kelurahan, ketua_nama); bukan
--      tampilan halaman wilayah, tidak diubah.
--    - SELECT langsung anon atas public.wilayah (kebijakan "baca
--      wilayah aktif", dipakai muatWilayah/dropdown publik): kolom baru
--      otomatis ikut terbaca sesudah bagian 1, tidak perlu perubahan.
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 7. Storage bucket rtrw-foto (PRD-v6.1 butir 2)
--    Bucket sudah ada (dibuat di supabase-schema.sql bagian 3, publik
--    baca). Di sini hanya: batas ukuran 2 MB (2097152 byte) + mime
--    gambar saja, dan policy INSERT anon khusus bucket ini supaya
--    formulir pendaftaran + panel Pengaturan bisa mengunggah gambar
--    hero (folder per slug, nama berkas baru tiap upload — diatur
--    frontend). TIDAK ADA policy update/delete anon: gambar lama tidak
--    dihapus dari storage, URL baru menggantikan. Policy baca publik
--    "baca publik rtrw-foto" sudah ada, tidak diduplikat. DROP POLICY
--    IF EXISTS sebelum CREATE supaya idempoten.
-- ---------------------------------------------------------------------
update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'rtrw-foto';

drop policy if exists "unggah publik rtrw-foto" on storage.objects;
create policy "unggah publik rtrw-foto" on storage.objects
  for insert to anon with check (bucket_id = 'rtrw-foto');

-- =====================================================================
-- AKHIR MIGRASI v6.1.
-- Ringkasan: 3 kolom baru wilayah (nama_lingkungan, deskripsi,
-- gambar_url, NOT NULL DEFAULT '') + backfill RT 07; RPC diubah:
-- daftar_wilayah_pengurus (14 param, 3 param baru DEFAULT '' di akhir,
-- jalur klaim tidak menyimpan 3 param baru), ubah_wilayah (15 param,
-- 3 param baru DEFAULT NULL, guard token/_boleh_wilayah/slug tetap/
-- kunci dihitung ulang utuh; AMENDEMEN T6.1.1b: admin_rw boleh hanya
-- baris RW-nya sendiri), wilayah_dari_slug + daftar_semua_wilayah
-- (kembalikan 3 kolom baru di akhir; daftar_semua_wilayah juga
-- mengembalikan slug di posisi ke-13, total 16 kolom); storage
-- rtrw-foto dibatasi 2 MB +
-- mime gambar + policy insert anon khusus bucket itu (tanpa
-- update/delete anon). TIDAK ADA DROP tabel/kolom lama. Penerapan ke
-- live menunggu gerbang Budi/Masdan.
-- =====================================================================
