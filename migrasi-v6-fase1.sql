-- =====================================================================
-- MIGRASI v6 FASE 1 — Web RTRW Kesatuan RW (PRD-v6.md, WRITING-PLANS-V6 T6.1)
-- Dibuat: 30 Nov 2026. Acuan: PRD-v6.md bagian 5A, 7A, 7, 9B, 9E, 9F, 9G.
--
-- PERINGATAN GERBANG (PRD bagian 20 poin 4):
-- Berkas ini HANYA berkas migrasi. JANGAN diterapkan ke Supabase live
-- DB-web-rtrw (uoywhmhrlrvldigkhgfj) sebelum gerbang Budi/Masdan.
-- Jalankan sebagai satu berkas utuh (SQL editor / psql), jangan sepotong.
--
-- Aturan berkas ini:
-- - TIDAK ADA DROP tabel / DROP kolom lama. Id wilayah lama tidak berubah.
-- - PIN dan kode pemulihan hanya disimpan sebagai hash SHA-256.
-- - Semua RPC admin bertoken (p_token pertama); peran + wilayah pemohon
--   diambil server dari sesi (tabel sesi), bukan dari parameter browser.
-- - GRANT EXECUTE semua RPC ke anon, authenticated mengikuti PRD 9F dan
--   pola lama: GRANT saja tidak memberi akses, validasi token + peran
--   ada DI DALAM fungsi. Helper internal _kunci_teks / _nomor_norm
--   TIDAK diberi GRANT (sama seperti _sesi_valid / _boleh_wilayah).
-- - DROP FUNCTION yang ada di berkas ini HANYA untuk tanda tangan lama
--   yang digantikan (dicatat jelas di tiap bagian), bukan DROP tabel.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Helper internal normalisasi (PRD 7A + 9E)
--    _kunci_teks: huruf kecil, spasi tepi dibuang, rangkaian bukan
--    huruf/angka menjadi satu tanda hubung, tanda hubung tepi dibuang.
--    _nomor_norm: hanya angka, nilai numerik di-pad 2 digit
--    (7 -> 07, 13 -> 13, 007 -> 07, 123 -> 123).
-- ---------------------------------------------------------------------
create or replace function public._kunci_teks(p_teks text)
returns text
language sql immutable security definer set search_path = public, extensions as $$
  select regexp_replace(
           regexp_replace(lower(btrim(coalesce(p_teks, ''))), '[^a-z0-9]+', '-', 'g'),
           '^-+|-+$', '', 'g');
$$;
revoke execute on function public._kunci_teks(text) from public;

create or replace function public._nomor_norm(p_nomor text)
returns text
language sql immutable security definer set search_path = public, extensions as $$
  select case
    when d = '' then ''
    when length(n) < 2 then lpad(n, 2, '0')
    else n
  end
  from (select regexp_replace(coalesce(p_nomor, ''), '[^0-9]', '', 'g') as d) s,
       lateral (select coalesce(nullif(ltrim(s.d, '0'), ''), '0') as n) t;
$$;
revoke execute on function public._nomor_norm(text) from public;

-- ---------------------------------------------------------------------
-- 2. Kolom baru wilayah (PRD 9B) + backfill baris lama
--    Baris lama: slug = id lama (grandfather, PRD 7A); kunci dari
--    kelurahan/kecamatan ternormalisasi; rw_nomor_diminta RT lama =
--    nomor RW induknya (ternormalisasi) bila induk ada.
-- ---------------------------------------------------------------------
alter table public.wilayah
  add column if not exists slug text,
  add column if not exists kelurahan_kunci text not null default '',
  add column if not exists kecamatan_kunci text not null default '',
  add column if not exists rw_nomor_diminta text;

update public.wilayah
set slug = id
where slug is null or slug = '';

update public.wilayah
set kelurahan_kunci = public._kunci_teks(kelurahan),
    kecamatan_kunci = public._kunci_teks(kecamatan);

update public.wilayah rt
set rw_nomor_diminta = public._nomor_norm(rw.nomor)
from public.wilayah rw
where rt.jenis = 'rt'
  and rt.rw_induk_id = rw.id
  and rt.rw_nomor_diminta is null;

create unique index if not exists wilayah_slug_unik on public.wilayah (slug);
alter table public.wilayah alter column slug set not null;

-- ---------------------------------------------------------------------
-- 3. daftar_wilayah_pengurus (DIUBAH, PRD 7A + 9E + UI 3)
--    Tanda tangan LAMA (10 param) DI-DROP, diganti tanda tangan BARU
--    (11 param, p_rw_nomor_diminta TERAKHIR dengan DEFAULT NULL supaya
--    pemanggilan lama 10 param bernama tetap jalan).
--    Perubahan: formula slug baru (RW rw<nomor>-<kel>-<kec>,
--    RT rt<nomor>-rw<nomorRW>-<kel>-<kec>, nomor pad 2 digit), simpan
--    slug + kelurahan_kunci + kecamatan_kunci + rw_nomor_diminta,
--    nomor wilayah disimpan ternormalisasi, jalur klaim UI 3 langkah 9
--    (slug/id sudah ada + wilayah aktif + belum ada Ketua aktif/menunggu
--    -> Ketua menunggu menempel, wilayah tidak dibuat ulang; sudah punya
--    Ketua -> exception 'wilayah sudah terdaftar').
--    Validasi WA/email sama seperti versi lama (WA wajib terisi, email
--    format bila diisi). RT tanpa RW induk terpilih DAN tanpa nomor RW
--    diketik tetap boleh (slug tanpa segmen rw, rw_nomor_diminta NULL)
--    seperti perilaku lama. Bila keduanya diisi, RW induk terpilih yang
--    dipakai dan rw_nomor_diminta diambil dari nomor RW itu.
-- ---------------------------------------------------------------------
drop function if exists public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text);
create function public.daftar_wilayah_pengurus(p_jenis text, p_nomor text, p_kelurahan text, p_kecamatan text, p_kota text, p_provinsi text, p_ketua_nama text, p_ketua_wa text, p_ketua_email text, p_rw_induk_id text, p_rw_nomor_diminta text default null)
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
       slug, kelurahan_kunci, kecamatan_kunci, rw_nomor_diminta)
    values
      (v_id, p_jenis, v_nomor_norm, btrim(p_kelurahan),
       coalesce(p_kecamatan, ''), coalesce(p_kota, ''), coalesce(p_provinsi, ''),
       btrim(p_ketua_nama), btrim(p_ketua_wa), coalesce(btrim(p_ketua_email), ''),
       v_rw_induk, null, 'menunggu',
       v_slug, v_kel_kunci, v_kec_kunci, v_rw_nomor_diminta);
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
grant execute on function public.daftar_wilayah_pengurus(text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. tambah_pengurus (DIUBAH, PRD 9E + batch butir 1)
--    admin_rw kini boleh HANYA bila p_wilayah_id = wilayah RW sesi
--    (tidak bisa menambah pengurus untuk RT — PRD bagian 5 L2).
--    superadmin/admin_rt tidak berubah (cakupan via _boleh_wilayah).
--    Tanda tangan sama, jadi CREATE OR REPLACE cukup.
-- ---------------------------------------------------------------------
create or replace function public.tambah_pengurus(p_token text, p_nama text, p_jabatan text, p_wa text, p_email text, p_wilayah_id text)
returns table (pin text, kode text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record; v_wil public.wilayah%rowtype;
  v_pin text;
  v_kode text := '';
  v_alfabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
      return;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if p_wilayah_id is distinct from v_sesi.wilayah_id then return; end if;
  else
    return;
  end if;
  if p_nama is null or btrim(p_nama) = '' then
    raise exception 'nama wajib diisi';
  end if;
  if p_wa is null or btrim(p_wa) = '' then
    raise exception 'nomor WA wajib diisi';
  end if;
  if coalesce(p_email, '') <> '' and btrim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'format email tidak benar';
  end if;
  select * into v_wil from public.wilayah w where w.id = p_wilayah_id;
  if not found then
    raise exception 'wilayah tidak ditemukan';
  end if;
  if v_wil.status <> 'aktif' then
    raise exception 'wilayah tidak aktif';
  end if;
  if exists (select 1 from public.pengurus
             where nama = btrim(p_nama) and wilayah_id = p_wilayah_id
               and status in ('menunggu', 'aktif')) then
    raise exception 'nama sudah terdaftar di wilayah ini';
  end if;
  v_pin := (1000 + floor(random() * 9000)::int)::text;
  for i in 1..8 loop
    v_kode := v_kode || substr(v_alfabet, 1 + floor(random() * length(v_alfabet))::int, 1);
  end loop;
  insert into public.pengurus
    (nama, jabatan, wa, email, peran, status, wilayah_id,
     pin_hash, kode_pemulihan_hash, pin_sementara)
  values
    (btrim(p_nama), coalesce(nullif(btrim(p_jabatan), ''), 'Pengurus'),
     btrim(p_wa), coalesce(btrim(p_email), ''),
     'pengurus', 'aktif', p_wilayah_id,
     encode(extensions.digest(v_pin, 'sha256'), 'hex'),
     encode(extensions.digest(v_kode, 'sha256'), 'hex'),
     true);
  return query select v_pin, v_kode;
end;
$$;
grant execute on function public.tambah_pengurus(text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. daftar_rt_menunggu_rw (DIUBAH, PRD 9E + UI 6)
--    Kini memuat juga RT yatim (rw_induk_id NULL) berstatus menunggu
--    ATAU aktif yang kuncinya persis sama dengan RW itu
--    (rw_nomor_diminta + kelurahan_kunci + kecamatan_kunci, PRD 7A).
--    Kolom status membedakan jalur UI: menunggu -> setujui_wilayah,
--    aktif yatim -> hubungkan_rt_yatim. Tanda tangan + tipe kembalian
--    sama, jadi CREATE OR REPLACE cukup.
-- ---------------------------------------------------------------------
create or replace function public.daftar_rt_menunggu_rw(p_token text, p_rw_id text)
returns table (id text, nomor text, kelurahan text, kecamatan text, kota text,
               ketua_nama text, ketua_wa text, ketua_email text, status text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_rw public.wilayah%rowtype;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran = 'superadmin' then
    -- boleh RW mana pun
  elsif v_sesi.peran = 'admin_rw' then
    if p_rw_id <> v_sesi.wilayah_id then return; end if;
  elsif v_sesi.peran = 'admin_rt' then
    if not exists (select 1 from public.wilayah w
                   where w.id = v_sesi.wilayah_id and w.rw_induk_id = p_rw_id) then
      return;
    end if;
  else
    return;
  end if;
  select * into v_rw from public.wilayah where id = p_rw_id and jenis = 'rw';
  if not found then return; end if;
  return query
  select w.id, w.nomor, w.kelurahan, w.kecamatan, w.kota,
         w.ketua_nama, w.ketua_wa, w.ketua_email, w.status
  from public.wilayah w
  where w.jenis = 'rt'
    and ((w.rw_induk_id = p_rw_id and w.status = 'menunggu')
         or (w.rw_induk_id is null
             and w.status in ('menunggu', 'aktif')
             and w.kelurahan_kunci <> ''
             and w.rw_nomor_diminta = public._nomor_norm(v_rw.nomor)
             and w.kelurahan_kunci = v_rw.kelurahan_kunci
             and w.kecamatan_kunci = v_rw.kecamatan_kunci))
  order by w.nomor;
end;
$$;
grant execute on function public.daftar_rt_menunggu_rw(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. setujui_wilayah (DIUBAH, PRD 9E + UI 5/UI 6)
--    admin_rw kini juga boleh menyetujui RT yatim yang kuncinya persis
--    sama dengan RW sesi; saat disetujui admin_rw, rw_induk_id RT yatim
--    diisi ke RW sesi. Persetujuan Superadmin atas RT yatim TIDAK mengisi
--    rw_induk_id (RT aktif sebagai yatim, PRD Skenario B).
--    Tanda tangan sama, jadi CREATE OR REPLACE cukup.
-- ---------------------------------------------------------------------
create or replace function public.setujui_wilayah(p_token text, p_wilayah_id text)
returns table (pin text, kode text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record; v_w public.wilayah%rowtype; v_rw public.wilayah%rowtype;
  v_ketua public.pengurus%rowtype;
  v_pin text;
  v_kode text := '';
  v_alfabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  select * into v_w from public.wilayah where id = p_wilayah_id;
  if not found then return; end if;
  if v_sesi.peran = 'superadmin' then
    -- boleh semua wilayah
  elsif v_sesi.peran = 'admin_rw' then
    if v_w.jenis <> 'rt' then return; end if;
    if v_w.rw_induk_id is not null then
      if v_w.rw_induk_id is distinct from v_sesi.wilayah_id then return; end if;
    else
      -- RT yatim: hanya bila kunci persis sama dengan RW sesi.
      select * into v_rw from public.wilayah where id = v_sesi.wilayah_id;
      if not found then return; end if;
      if v_w.rw_nomor_diminta is distinct from public._nomor_norm(v_rw.nomor)
         or v_w.kelurahan_kunci <> v_rw.kelurahan_kunci
         or v_w.kecamatan_kunci <> v_rw.kecamatan_kunci
         or v_w.kelurahan_kunci = '' then
        return;
      end if;
    end if;
  else
    return;
  end if;
  if v_w.status <> 'menunggu' then return; end if;
  select * into v_ketua from public.pengurus
  where wilayah_id = p_wilayah_id
    and peran in ('admin_rt', 'admin_rw')
    and status = 'menunggu'
  limit 1;
  if not found then
    raise exception 'Ketua yang menunggu tidak ditemukan';
  end if;
  v_pin := (1000 + floor(random() * 9000)::int)::text;
  for i in 1..8 loop
    v_kode := v_kode || substr(v_alfabet, 1 + floor(random() * length(v_alfabet))::int, 1);
  end loop;
  update public.wilayah
  set status = 'aktif',
      rw_induk_id = case when v_sesi.peran = 'admin_rw' and rw_induk_id is null
                         then v_sesi.wilayah_id else rw_induk_id end
  where id = p_wilayah_id;
  update public.pengurus
  set status = 'aktif',
      pin_hash = encode(extensions.digest(v_pin, 'sha256'), 'hex'),
      kode_pemulihan_hash = encode(extensions.digest(v_kode, 'sha256'), 'hex'),
      pin_sementara = true
  where id = v_ketua.id;
  return query select v_pin, v_kode;
end;
$$;
grant execute on function public.setujui_wilayah(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 7. ubah_wilayah (DIUBAH, PRD 9E)
--    Slug SENGAJA tidak diubah (slug dikunci sesudah aktif, PRD 5A/7A);
--    kelurahan_kunci + kecamatan_kunci dihitung ulang dari nilai akhir.
--    rw_nomor_diminta tidak diubah di sini. Tanda tangan sama, jadi
--    CREATE OR REPLACE cukup. Basis: versi terakhir (N3, admin_rw ditolak).
-- ---------------------------------------------------------------------
create or replace function public.ubah_wilayah(p_token text, p_wilayah_id text, p_nomor text, p_kelurahan text, p_kecamatan text, p_kota text, p_provinsi text, p_ketua_nama text, p_ketua_wa text, p_ketua_email text, p_kode_verifikasi text, p_rw_induk_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  if v_sesi.peran not in ('superadmin', 'admin_rt') then return false; end if;
  if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, p_wilayah_id) then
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
      rw_induk_id = nullif(p_rw_induk_id, '')
  where id = p_wilayah_id
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_wilayah(text, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. RPC BARU: cari_rt_calon (anon, PRD 9E + UI 3 langkah 4)
--    RT (menunggu/aktif) yang kuncinya persis sama dengan isian RW:
--    rw_nomor_diminta + kelurahan_kunci + kecamatan_kunci.
--    Hanya id, nomor, kelurahan, ketua_nama yang keluar.
-- ---------------------------------------------------------------------
create or replace function public.cari_rt_calon(p_rw_nomor text, p_kelurahan text, p_kecamatan text)
returns table (id text, nomor text, kelurahan text, ketua_nama text)
language plpgsql security definer set search_path = public as $$
declare
  v_nomor text := public._nomor_norm(p_rw_nomor);
  v_kel text := public._kunci_teks(p_kelurahan);
  v_kec text := public._kunci_teks(p_kecamatan);
begin
  if v_nomor = '' or v_kel = '' then return; end if;
  return query
  select w.id, w.nomor, w.kelurahan, w.ketua_nama
  from public.wilayah w
  where w.jenis = 'rt'
    and w.status in ('menunggu', 'aktif')
    and w.rw_nomor_diminta = v_nomor
    and w.kelurahan_kunci = v_kel
    and w.kecamatan_kunci = v_kec
  order by w.nomor;
end;
$$;
grant execute on function public.cari_rt_calon(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 9. RPC BARU: daftar_periksa_cocok (khusus Superadmin, PRD UI 12)
--    Pasangan HAMPIR sama: nomor RW yang diklaim sama DAN
--    (kelurahan_kunci sama tetapi kecamatan_kunci beda, ATAU
--    kecamatan_kunci sama tetapi kelurahan_kunci beda).
--    RT yang sudah punya pasangan persis sama dengan RW mana pun
--    TIDAK tampil di sini (itu urusan verifikasi Halaman RW).
--    Sistem tidak pernah menghubungkan pasangan ini sendiri.
-- ---------------------------------------------------------------------
create or replace function public.daftar_periksa_cocok(p_token text)
returns table (rt_id text, rt_nomor text, rt_kelurahan text, rt_kecamatan text,
               rt_kota text, rt_provinsi text, rt_status text, rt_ketua_nama text,
               rw_id text, rw_nomor text, rw_kelurahan text, rw_kecamatan text,
               rw_kota text, rw_provinsi text, rw_status text, rw_ketua_nama text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran <> 'superadmin' then return; end if;
  return query
  select rt.id, rt.nomor, rt.kelurahan, rt.kecamatan, rt.kota, rt.provinsi,
         rt.status, rt.ketua_nama,
         rw.id, rw.nomor, rw.kelurahan, rw.kecamatan, rw.kota, rw.provinsi,
         rw.status, rw.ketua_nama
  from public.wilayah rt
  join public.wilayah rw
    on rw.jenis = 'rw'
   and rw.status in ('menunggu', 'aktif')
   and rt.rw_nomor_diminta = public._nomor_norm(rw.nomor)
   and ((rt.kelurahan_kunci = rw.kelurahan_kunci
         and rt.kecamatan_kunci <> rw.kecamatan_kunci)
        or (rt.kecamatan_kunci = rw.kecamatan_kunci
            and rt.kelurahan_kunci <> rw.kelurahan_kunci))
  where rt.jenis = 'rt'
    and rt.rw_induk_id is null
    and rt.status in ('menunggu', 'aktif')
    and rt.rw_nomor_diminta is not null
    and rt.kelurahan_kunci <> ''
    and not exists (
      select 1 from public.wilayah rw2
      where rw2.jenis = 'rw'
        and rw2.status in ('menunggu', 'aktif')
        and rt.rw_nomor_diminta = public._nomor_norm(rw2.nomor)
        and rt.kelurahan_kunci = rw2.kelurahan_kunci
        and rt.kecamatan_kunci = rw2.kecamatan_kunci)
  order by rt.nomor, rw.nomor;
end;
$$;
grant execute on function public.daftar_periksa_cocok(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 10. RPC BARU: hubungkan_rt_yatim (PRD UI 6 + UI 12)
--     Isi rw_induk_id RT yatim (menunggu/aktif) ke RW calon, tanpa
--     mengubah status/PIN RT. admin_rw: hanya RW sesi + kunci persis.
--     Superadmin: RW mana pun (termasuk pasangan hampir-sama UI 12,
--     diputuskan manusia). RT yang masih menunggu sesudah terhubung
--     lanjut ke persetujuan biasa (setujui_wilayah).
-- ---------------------------------------------------------------------
create or replace function public.hubungkan_rt_yatim(p_token text, p_rt_id text, p_rw_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_sesi record; v_rt public.wilayah%rowtype; v_rw public.wilayah%rowtype;
  v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  if v_sesi.peran not in ('superadmin', 'admin_rw') then return false; end if;
  select * into v_rt from public.wilayah where id = p_rt_id;
  if not found then return false; end if;
  select * into v_rw from public.wilayah where id = p_rw_id;
  if not found then return false; end if;
  if v_rt.jenis <> 'rt' or v_rt.rw_induk_id is not null then return false; end if;
  if v_rt.status not in ('menunggu', 'aktif') then return false; end if;
  if v_rw.jenis <> 'rw' or v_rw.status = 'nonaktif' then return false; end if;
  if v_sesi.peran = 'admin_rw' then
    if p_rw_id is distinct from v_sesi.wilayah_id then return false; end if;
    if v_rt.rw_nomor_diminta is distinct from public._nomor_norm(v_rw.nomor)
       or v_rt.kelurahan_kunci <> v_rw.kelurahan_kunci
       or v_rt.kecamatan_kunci <> v_rw.kecamatan_kunci
       or v_rt.kelurahan_kunci = '' then
      return false;
    end if;
  end if;
  update public.wilayah
  set rw_induk_id = p_rw_id
  where id = p_rt_id and rw_induk_id is null
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.hubungkan_rt_yatim(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 11. RPC BARU: setujui_klaim_wilayah (khusus Superadmin, PRD UI 3.9)
--     Setujui klaim atas wilayah yang SUDAH aktif: Ketua menunggu
--     menjadi aktif + PIN sementara + kode pemulihan dibuat server
--     (dikembalikan sekali, sama seperti setujui_wilayah), dan
--     ketua_nama/ketua_wa/ketua_email wilayah diisi dari Ketua itu.
--     Wilayah bukan 'aktif' / tidak ada Ketua menunggu -> kosong.
-- ---------------------------------------------------------------------
create or replace function public.setujui_klaim_wilayah(p_token text, p_wilayah_id text)
returns table (pin text, kode text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record; v_w public.wilayah%rowtype; v_ketua public.pengurus%rowtype;
  v_pin text;
  v_kode text := '';
  v_alfabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran <> 'superadmin' then return; end if;
  select * into v_w from public.wilayah where id = p_wilayah_id;
  if not found then return; end if;
  if v_w.status <> 'aktif' then return; end if;
  select * into v_ketua from public.pengurus
  where wilayah_id = p_wilayah_id
    and peran in ('admin_rt', 'admin_rw')
    and status = 'menunggu'
  limit 1;
  if not found then return; end if;
  v_pin := (1000 + floor(random() * 9000)::int)::text;
  for i in 1..8 loop
    v_kode := v_kode || substr(v_alfabet, 1 + floor(random() * length(v_alfabet))::int, 1);
  end loop;
  update public.pengurus
  set status = 'aktif',
      pin_hash = encode(extensions.digest(v_pin, 'sha256'), 'hex'),
      kode_pemulihan_hash = encode(extensions.digest(v_kode, 'sha256'), 'hex'),
      pin_sementara = true
  where id = v_ketua.id;
  update public.wilayah
  set ketua_nama = v_ketua.nama,
      ketua_wa = v_ketua.wa,
      ketua_email = v_ketua.email
  where id = p_wilayah_id;
  return query select v_pin, v_kode;
end;
$$;
grant execute on function public.setujui_klaim_wilayah(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 12. RPC BARU: ubah_kontak_saya (PRD UI 8 + batch butir 4)
--     Hanya akun pemilik token. Validasi WA/email sama seperti
--     tambah_pengurus (WA wajib terisi, email format bila diisi).
-- ---------------------------------------------------------------------
create or replace function public.ubah_kontak_saya(p_token text, p_wa text, p_email text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  if p_wa is null or btrim(p_wa) = '' then
    raise exception 'nomor WA wajib diisi';
  end if;
  if coalesce(p_email, '') <> '' and btrim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'format email tidak benar';
  end if;
  update public.pengurus
  set wa = btrim(p_wa), email = coalesce(btrim(p_email), '')
  where id = v_sesi.pengurus_id and status = 'aktif'
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_kontak_saya(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 13. RPC BARU: ubah_kontak_pengurus (PRD UI 4 + batch butir 4)
--     Cakupan sama seperti tambah_pengurus v6: superadmin semua,
--     admin_rt wilayahnya, admin_rw hanya wilayah RW sesi.
--     Target Superadmin hanya boleh diubah dirinya sendiri (guard N1).
--     Validasi WA/email sama seperti tambah_pengurus.
-- ---------------------------------------------------------------------
create or replace function public.ubah_kontak_pengurus(p_token text, p_pengurus_id text, p_wa text, p_email text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_t public.pengurus%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return false; end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then return false; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  if p_wa is null or btrim(p_wa) = '' then
    raise exception 'nomor WA wajib diisi';
  end if;
  if coalesce(p_email, '') <> '' and btrim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'format email tidak benar';
  end if;
  update public.pengurus
  set wa = btrim(p_wa), email = coalesce(btrim(p_email), '')
  where id = p_pengurus_id
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_kontak_pengurus(text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 14. RPC BARU: wilayah_dari_slug (anon, PRD 7A + 9E)
--     Terjemahkan slug publik -> baris wilayah AKTIF saja.
--     Fallback id lama diterima (baris lama slug = id, baris baru
--     id = slug, jadi keduanya menunjuk baris yang sama).
-- ---------------------------------------------------------------------
create or replace function public.wilayah_dari_slug(p_slug text)
returns table (id text, jenis text, nomor text, kelurahan text, kecamatan text,
               kota text, provinsi text, ketua_nama text, ketua_wa text,
               ketua_email text, rw_induk_id text, status text, slug text)
language plpgsql security definer set search_path = public as $$
begin
  if p_slug is null or btrim(p_slug) = '' then return; end if;
  return query
  select w.id, w.jenis, w.nomor, w.kelurahan, w.kecamatan, w.kota, w.provinsi,
         w.ketua_nama, w.ketua_wa, w.ketua_email, w.rw_induk_id, w.status, w.slug
  from public.wilayah w
  where (w.slug = btrim(p_slug) or w.id = btrim(p_slug))
    and w.status = 'aktif'
  limit 1;
end;
$$;
grant execute on function public.wilayah_dari_slug(text) to anon, authenticated;

-- =====================================================================
-- AKHIR MIGRASI v6 FASE 1.
-- Ringkasan: kolom slug/kelurahan_kunci/kecamatan_kunci/rw_nomor_diminta
-- + backfill; helper _kunci_teks/_nomor_norm (tanpa GRANT); RPC diubah:
-- daftar_wilayah_pengurus (tanda tangan baru 11 param, formula slug +
-- klaim), tambah_pengurus (admin_rw wilayah sendiri), daftar_rt_menunggu_rw
-- (termasuk yatim cocok persis), setujui_wilayah (admin_rw yatim persis +
-- isi rw_induk_id), ubah_wilayah (slug tetap, kunci dihitung ulang);
-- RPC baru: cari_rt_calon (anon), daftar_periksa_cocok (Superadmin),
-- hubungkan_rt_yatim, setujui_klaim_wilayah (Superadmin), ubah_kontak_saya,
-- ubah_kontak_pengurus, wilayah_dari_slug (anon).
-- TIDAK ADA DROP tabel/kolom lama. Penerapan ke live menunggu gerbang.
-- =====================================================================

-- =====================================================================
-- AMENDEMEN T6.7 (30 Nov 2026) — bagian terpisah di akhir berkas.
-- Keputusan koordinator dari temuan T6.1/T6.6. Isi lama migrasi di atas
-- TIDAK diubah; amendemen ini menggantikan definisi dua RPC daftar:
-- daftar_rt_menunggu_rw (bagian 5) dan daftar_periksa_cocok (bagian 9).
-- Penerapan ke live tetap menunggu gerbang Budi/Masdan yang sama.
--
-- (a) PROVINSI: daftar_rt_menunggu_rw kini mengembalikan juga kolom
--     provinsi (sebelumnya tidak ada, padahal UI 6 menampilkan
--     kota/provinsi untuk dibandingkan sebelum konfirmasi — PRD 18).
--     daftar_periksa_cocok sudah mengembalikan rt_provinsi +
--     rw_provinsi sejak bagian 9; dipertahankan.
--     Karena tipe kembalian daftar_rt_menunggu_rw berubah (tambah
--     kolom), fungsi lama di-DROP dulu (CREATE OR REPLACE tidak bisa
--     mengubah tipe kembalian).
--
-- (b) ABAIKAN / TOLAK-HUBUNGAN PERMANEN lewat log_riwayat:
--     - UI 12 "abaikan" dan UI 6 "tolak hubungan" TIDAK membuat tabel
--       baru dan TIDAK memakai RPC baru. Frontend mencatatnya lewat
--       tulis_log yang sudah ada, dengan aksi 'abaikan_cocok' (UI 12)
--       atau 'tolak_hubungan' (UI 6), dan rincian WAJIB berformat:
--         "RT:<id_rt> RW:<id_rw> — <label terbaca>"
--       (spasi sesudah tiap id adalah pemisah yang dipakai pencocokan
--       di bawah, supaya id yang berawalan sama tidak ikut tertolak).
--     - Kedua RPC daftar mengecualikan pasangan yang sudah punya log
--       abaikan_cocok / tolak_hubungan untuk pasangan id yang sama.
--       Pencocokan memakai strpos atas rincian (bukan LIKE) di dalam
--       fungsi SECURITY DEFINER — aman karena log_riwayat hanya bisa
--       ditulis lewat tulis_log bertoken, dan id wilayah adalah slug
--       (huruf kecil, angka, tanda hubung) tanpa karakter khusus.
--     - Catatan tulis_log: untuk tolak_hubungan oleh admin_rw,
--       frontend menulis log dengan p_wilayah_target = id RW sesi
--       (bukan id RT yatim), karena _boleh_wilayah menolak target RT
--       yatim (rw_induk_id NULL) untuk admin_rw. Pengecualian di bawah
--       membaca rincian, bukan kolom wilayah_id log, jadi tetap jalan.
--     - Log lama dengan aksi 'tolak_hubungan_rt' (nama lama sebelum
--       T6.7, tanpa id di rincian) TIDAK ikut dikecualikan — pasangan
--       itu muncul lagi sekali dan bisa ditolak ulang dengan format
--       baru. Itu disengaja: rincian lama tidak memuat id RW.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A7.1. daftar_rt_menunggu_rw (AMENDEMEN T6.7 atas bagian 5)
--       + kolom provinsi, + pengecualian log abaikan/tolak pada
--       cabang RT yatim. Otorisasi tidak berubah.
-- ---------------------------------------------------------------------
drop function if exists public.daftar_rt_menunggu_rw(text, text);
create function public.daftar_rt_menunggu_rw(p_token text, p_rw_id text)
returns table (id text, nomor text, kelurahan text, kecamatan text, kota text,
               provinsi text, ketua_nama text, ketua_wa text, ketua_email text, status text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_rw public.wilayah%rowtype;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran = 'superadmin' then
    -- boleh RW mana pun
  elsif v_sesi.peran = 'admin_rw' then
    if p_rw_id <> v_sesi.wilayah_id then return; end if;
  elsif v_sesi.peran = 'admin_rt' then
    if not exists (select 1 from public.wilayah w
                   where w.id = v_sesi.wilayah_id and w.rw_induk_id = p_rw_id) then
      return;
    end if;
  else
    return;
  end if;
  select * into v_rw from public.wilayah where id = p_rw_id and jenis = 'rw';
  if not found then return; end if;
  return query
  select w.id, w.nomor, w.kelurahan, w.kecamatan, w.kota, w.provinsi,
         w.ketua_nama, w.ketua_wa, w.ketua_email, w.status
  from public.wilayah w
  where w.jenis = 'rt'
    and ((w.rw_induk_id = p_rw_id and w.status = 'menunggu')
         or (w.rw_induk_id is null
             and w.status in ('menunggu', 'aktif')
             and w.kelurahan_kunci <> ''
             and w.rw_nomor_diminta = public._nomor_norm(v_rw.nomor)
             and w.kelurahan_kunci = v_rw.kelurahan_kunci
             and w.kecamatan_kunci = v_rw.kecamatan_kunci
             and not exists (
               select 1 from public.log_riwayat l
               where l.aksi in ('abaikan_cocok', 'tolak_hubungan')
                 and strpos(coalesce(l.rincian, ''), 'RT:' || w.id || ' ') > 0
                 and strpos(coalesce(l.rincian, ''), 'RW:' || p_rw_id || ' ') > 0)))
  order by w.nomor;
end;
$$;
grant execute on function public.daftar_rt_menunggu_rw(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- A7.2. daftar_periksa_cocok (AMENDEMEN T6.7 atas bagian 9)
--       Provinsi dipertahankan; + pengecualian log abaikan/tolak per
--       pasangan (rt.id, rw.id). Tipe kembalian sama dengan bagian 9,
--       jadi CREATE OR REPLACE cukup.
-- ---------------------------------------------------------------------
create or replace function public.daftar_periksa_cocok(p_token text)
returns table (rt_id text, rt_nomor text, rt_kelurahan text, rt_kecamatan text,
               rt_kota text, rt_provinsi text, rt_status text, rt_ketua_nama text,
               rw_id text, rw_nomor text, rw_kelurahan text, rw_kecamatan text,
               rw_kota text, rw_provinsi text, rw_status text, rw_ketua_nama text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran <> 'superadmin' then return; end if;
  return query
  select rt.id, rt.nomor, rt.kelurahan, rt.kecamatan, rt.kota, rt.provinsi,
         rt.status, rt.ketua_nama,
         rw.id, rw.nomor, rw.kelurahan, rw.kecamatan, rw.kota, rw.provinsi,
         rw.status, rw.ketua_nama
  from public.wilayah rt
  join public.wilayah rw
    on rw.jenis = 'rw'
   and rw.status in ('menunggu', 'aktif')
   and rt.rw_nomor_diminta = public._nomor_norm(rw.nomor)
   and ((rt.kelurahan_kunci = rw.kelurahan_kunci
         and rt.kecamatan_kunci <> rw.kecamatan_kunci)
        or (rt.kecamatan_kunci = rw.kecamatan_kunci
            and rt.kelurahan_kunci <> rw.kelurahan_kunci))
  where rt.jenis = 'rt'
    and rt.rw_induk_id is null
    and rt.status in ('menunggu', 'aktif')
    and rt.rw_nomor_diminta is not null
    and rt.kelurahan_kunci <> ''
    and not exists (
      select 1 from public.wilayah rw2
      where rw2.jenis = 'rw'
        and rw2.status in ('menunggu', 'aktif')
        and rt.rw_nomor_diminta = public._nomor_norm(rw2.nomor)
        and rt.kelurahan_kunci = rw2.kelurahan_kunci
        and rt.kecamatan_kunci = rw2.kecamatan_kunci)
    and not exists (
      select 1 from public.log_riwayat l
      where l.aksi in ('abaikan_cocok', 'tolak_hubungan')
        and strpos(coalesce(l.rincian, ''), 'RT:' || rt.id || ' ') > 0
        and strpos(coalesce(l.rincian, ''), 'RW:' || rw.id || ' ') > 0)
  order by rt.nomor, rw.nomor;
end;
$$;
grant execute on function public.daftar_periksa_cocok(text) to anon, authenticated;

-- =====================================================================
-- AKHIR AMENDEMEN T6.7.
-- =====================================================================

-- =====================================================================
-- AMENDEMEN REVIEWER (30 Nov 2026) — perbaikan temuan reviewer segar
-- Fase 1 (verdict LULUS DENGAN CATATAN: 5 Major + 1 Minor). Bagian
-- terpisah di akhir berkas; isi lama migrasi + AMENDEMEN T6.7 di atas
-- TIDAK diubah. Basis tiap fungsi = definisi FINAL di
-- supabase-schema.sql (nomor baris disebut per bagian). Penerapan ke
-- live tetap menunggu gerbang Budi/Masdan yang sama.
--
-- Inti perbaikan: admin_rw kini benar-benar bisa memakai Kelola
-- Pengurus (UI 4) untuk wilayah RW-nya SENDIRI (PRD 5 L2 + UI 4
-- langkah 1). Sebelumnya tambah_pengurus + ubah_kontak_pengurus sudah
-- dilonggarkan di migrasi ini, tetapi ubah_pengurus / reset_pin_admin /
-- setujui_pengurus / tolak_pengurus versi final masih menolak admin_rw
-- total, sehingga formUbahPengurus gagal di langkah pertama dan
-- perubahan kontak tidak pernah tercapai. Pelonggaran di sini HANYA
-- atas target yang wilayah_id-nya = wilayah RW sesi (kesetaraan
-- ketat, pola yang sama dengan ubah_kontak_pengurus bagian 13) —
-- BUKAN lewat _boleh_wilayah, karena helper itu juga mengizinkan RT
-- anak untuk admin_rw (intervensi RT dilarang PRD 5 L2). Guard Ketua
-- menunggu (v5) dan guard N1 (target Superadmin hanya dirinya sendiri)
-- dipertahankan utuh. Pengangkatan ke admin_rt/admin_rw/superadmin
-- tetap hanya Superadmin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- R1. ubah_pengurus (AMENDEMEN REVIEWER atas supabase-schema.sql:1616)
--     admin_rw boleh HANYA atas pengurus wilayah RW sesi. Validasi
--     peran/status, guard N1, dan aturan pengangkatan admin hanya
--     Superadmin tidak berubah.
-- ---------------------------------------------------------------------
create or replace function public.ubah_pengurus(p_token text, p_pengurus_id text, p_jabatan text, p_peran text, p_status text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_t public.pengurus%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return false; end if;
  if p_peran not in ('superadmin', 'admin_rw', 'admin_rt', 'pengurus') then
    return false;
  end if;
  if p_status not in ('menunggu', 'aktif', 'nonaktif') then
    return false;
  end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then
    return false;
  end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  if p_peran in ('admin_rt', 'admin_rw', 'superadmin') and v_sesi.peran <> 'superadmin' then
    return false;
  end if;
  update public.pengurus
  set jabatan = coalesce(p_jabatan, jabatan),
      peran = p_peran,
      status = p_status
  where id = p_pengurus_id
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_pengurus(text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R2. reset_pin_admin (AMENDEMEN REVIEWER atas supabase-schema.sql:1652)
--     admin_rw boleh HANYA atas pengurus wilayah RW sesi (reset PIN
--     Tier 3 di RW-nya sendiri, PRD UI 9 langkah 6 untuk Ketua RW).
--     Guard N1 + syarat target aktif tidak berubah.
-- ---------------------------------------------------------------------
create or replace function public.reset_pin_admin(p_token text, p_pengurus_id text)
returns table (pin text, kode text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record; v_t public.pengurus%rowtype;
  v_pin text;
  v_kode text := '';
  v_alfabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return; end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then return; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return; end if;
  else
    return;
  end if;
  v_pin := (1000 + floor(random() * 9000)::int)::text;
  for i in 1..8 loop
    v_kode := v_kode || substr(v_alfabet, 1 + floor(random() * length(v_alfabet))::int, 1);
  end loop;
  update public.pengurus
  set pin_hash = encode(extensions.digest(v_pin, 'sha256'), 'hex'),
      kode_pemulihan_hash = encode(extensions.digest(v_kode, 'sha256'), 'hex'),
      pin_sementara = true
  where id = p_pengurus_id and status = 'aktif';
  if not found then
    return;
  end if;
  return query select v_pin, v_kode;
end;
$$;
grant execute on function public.reset_pin_admin(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R3. setujui_pengurus (AMENDEMEN REVIEWER atas
--     supabase-schema.sql:2074, versi final dengan guard Ketua v5)
--     admin_rw boleh HANYA atas pengurus wilayah RW sesi. Guard Ketua
--     menunggu + guard N1 dipertahankan persis.
-- ---------------------------------------------------------------------
create or replace function public.setujui_pengurus(p_token text, p_pengurus_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_t public.pengurus%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return false; end if;
  if v_t.peran in ('admin_rt', 'admin_rw') and v_t.status = 'menunggu' then return false; end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then return false; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  update public.pengurus set status = 'aktif'
  where id = p_pengurus_id and status = 'menunggu'
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.setujui_pengurus(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R4. tolak_pengurus (AMENDEMEN REVIEWER atas
--     supabase-schema.sql:2097, versi final dengan guard Ketua v5)
--     admin_rw boleh HANYA atas pengurus wilayah RW sesi. Guard Ketua
--     menunggu + guard N1 dipertahankan persis.
-- ---------------------------------------------------------------------
create or replace function public.tolak_pengurus(p_token text, p_pengurus_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_t public.pengurus%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return false; end if;
  if v_t.peran in ('admin_rt', 'admin_rw') and v_t.status = 'menunggu' then return false; end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then return false; end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  delete from public.pengurus
  where id = p_pengurus_id and status = 'menunggu'
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.tolak_pengurus(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R5. daftar_semua_pengurus (AMENDEMEN REVIEWER atas
--     supabase-schema.sql:1485)
--     admin_rw: HANYA bila p_wilayah_id = wilayah RW sesi, dan hanya
--     baris wilayah RW sesi itu, DENGAN wa/email (pengurus RW sendiri,
--     dipakai UI 4 untuk kolom kontak form ubah). Baris RT anak tidak
--     lagi dikembalikan ke admin_rw (sebelumnya tampil tanpa kontak
--     lewat _boleh_wilayah). Superadmin + admin_rt tidak berubah:
--     superadmin semua wilayah (p_wilayah_id kosong = semua), admin_rt
--     wilayahnya sendiri dengan kontak, pengurus biasa tetap kosong.
-- ---------------------------------------------------------------------
create or replace function public.daftar_semua_pengurus(p_token text, p_wilayah_id text)
returns table (id text, nama text, jabatan text, peran text, status text,
               wilayah_id text, wa text, email text, pin_sementara boolean)
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  return query
  select p.id, p.nama, p.jabatan, p.peran, p.status, p.wilayah_id,
         case when v_sesi.peran = 'superadmin'
                   or (v_sesi.peran = 'admin_rt' and p.wilayah_id = v_sesi.wilayah_id)
                   or (v_sesi.peran = 'admin_rw' and p.wilayah_id = v_sesi.wilayah_id)
              then p.wa else '' end,
         case when v_sesi.peran = 'superadmin'
                   or (v_sesi.peran = 'admin_rt' and p.wilayah_id = v_sesi.wilayah_id)
                   or (v_sesi.peran = 'admin_rw' and p.wilayah_id = v_sesi.wilayah_id)
              then p.email else '' end,
         p.pin_sementara
  from public.pengurus p
  where (v_sesi.peran = 'superadmin'
           and (p_wilayah_id is null or p_wilayah_id = '' or p.wilayah_id = p_wilayah_id))
     or (v_sesi.peran = 'admin_rw'
           and p_wilayah_id = v_sesi.wilayah_id
           and p.wilayah_id = v_sesi.wilayah_id)
     or (v_sesi.peran in ('admin_rt', 'pengurus')
           and public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, p.wilayah_id))
  order by p.status, p.nama;
end;
$$;
grant execute on function public.daftar_semua_pengurus(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R6. tolak_wilayah (AMENDEMEN REVIEWER atas supabase-schema.sql:1949)
--     admin_rw kini juga boleh menolak RT YATIM (rw_induk_id NULL)
--     yang kuncinya persis sama dengan RW sesi — cek yang sama persis
--     dengan setujui_wilayah bagian 6 migrasi ini (rw_nomor_diminta +
--     kelurahan_kunci + kecamatan_kunci, kelurahan_kunci tidak boleh
--     kosong). RT yang sudah terhubung tetap hanya bila rw_induk_id =
--     wilayah sesi. Syarat status='menunggu' + penghapusan baris
--     Ketua menunggu + baris wilayah tidak berubah (RT yatim AKTIF
--     tidak bisa ditolak di sini — penolakan hubungan RT aktif lewat
--     log tolak_hubungan, PRD UI 6 langkah 4).
-- ---------------------------------------------------------------------
create or replace function public.tolak_wilayah(p_token text, p_wilayah_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_w public.wilayah%rowtype; v_rw public.wilayah%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_w from public.wilayah where id = p_wilayah_id;
  if not found then return false; end if;
  if v_sesi.peran = 'superadmin' then
    -- boleh semua wilayah
  elsif v_sesi.peran = 'admin_rw' then
    if v_w.jenis <> 'rt' then return false; end if;
    if v_w.rw_induk_id is not null then
      if v_w.rw_induk_id is distinct from v_sesi.wilayah_id then return false; end if;
    else
      -- RT yatim: hanya bila kunci persis sama dengan RW sesi.
      select * into v_rw from public.wilayah where id = v_sesi.wilayah_id;
      if not found then return false; end if;
      if v_w.rw_nomor_diminta is distinct from public._nomor_norm(v_rw.nomor)
         or v_w.kelurahan_kunci <> v_rw.kelurahan_kunci
         or v_w.kecamatan_kunci <> v_rw.kecamatan_kunci
         or v_w.kelurahan_kunci = '' then
        return false;
      end if;
    end if;
  else
    return false;
  end if;
  if v_w.status <> 'menunggu' then return false; end if;
  delete from public.pengurus
  where wilayah_id = p_wilayah_id
    and peran in ('admin_rt', 'admin_rw')
    and status = 'menunggu';
  delete from public.wilayah
  where id = p_wilayah_id and status = 'menunggu'
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.tolak_wilayah(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R7. daftar_rt_menunggu_rw (AMENDEMEN REVIEWER atas AMENDEMEN T6.7
--     A7.1) — pengecualian log abaikan/tolak kini hanya menghitung
--     log yang pelaku_perannya superadmin atau admin_rw (log dari
--     peran lain tidak bisa menyembunyikan pasangan). Isi lain sama
--     persis dengan A7.1 (termasuk kolom provinsi + otorisasi).
-- ---------------------------------------------------------------------
create or replace function public.daftar_rt_menunggu_rw(p_token text, p_rw_id text)
returns table (id text, nomor text, kelurahan text, kecamatan text, kota text,
               provinsi text, ketua_nama text, ketua_wa text, ketua_email text, status text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_rw public.wilayah%rowtype;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran = 'superadmin' then
    -- boleh RW mana pun
  elsif v_sesi.peran = 'admin_rw' then
    if p_rw_id <> v_sesi.wilayah_id then return; end if;
  elsif v_sesi.peran = 'admin_rt' then
    if not exists (select 1 from public.wilayah w
                   where w.id = v_sesi.wilayah_id and w.rw_induk_id = p_rw_id) then
      return;
    end if;
  else
    return;
  end if;
  select * into v_rw from public.wilayah where id = p_rw_id and jenis = 'rw';
  if not found then return; end if;
  return query
  select w.id, w.nomor, w.kelurahan, w.kecamatan, w.kota, w.provinsi,
         w.ketua_nama, w.ketua_wa, w.ketua_email, w.status
  from public.wilayah w
  where w.jenis = 'rt'
    and ((w.rw_induk_id = p_rw_id and w.status = 'menunggu')
         or (w.rw_induk_id is null
             and w.status in ('menunggu', 'aktif')
             and w.kelurahan_kunci <> ''
             and w.rw_nomor_diminta = public._nomor_norm(v_rw.nomor)
             and w.kelurahan_kunci = v_rw.kelurahan_kunci
             and w.kecamatan_kunci = v_rw.kecamatan_kunci
             and not exists (
               select 1 from public.log_riwayat l
               where l.aksi in ('abaikan_cocok', 'tolak_hubungan')
                 and l.pelaku_peran in ('superadmin', 'admin_rw')
                 and strpos(coalesce(l.rincian, ''), 'RT:' || w.id || ' ') > 0
                 and strpos(coalesce(l.rincian, ''), 'RW:' || p_rw_id || ' ') > 0)))
  order by w.nomor;
end;
$$;
grant execute on function public.daftar_rt_menunggu_rw(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R8. daftar_periksa_cocok (AMENDEMEN REVIEWER atas AMENDEMEN T6.7
--     A7.2) — pengecualian log abaikan/tolak kini hanya menghitung
--     log yang pelaku_perannya superadmin atau admin_rw. Isi lain
--     sama persis dengan A7.2.
-- ---------------------------------------------------------------------
create or replace function public.daftar_periksa_cocok(p_token text)
returns table (rt_id text, rt_nomor text, rt_kelurahan text, rt_kecamatan text,
               rt_kota text, rt_provinsi text, rt_status text, rt_ketua_nama text,
               rw_id text, rw_nomor text, rw_kelurahan text, rw_kecamatan text,
               rw_kota text, rw_provinsi text, rw_status text, rw_ketua_nama text)
language plpgsql security definer set search_path = public as $$
declare v_sesi record;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  if v_sesi.peran <> 'superadmin' then return; end if;
  return query
  select rt.id, rt.nomor, rt.kelurahan, rt.kecamatan, rt.kota, rt.provinsi,
         rt.status, rt.ketua_nama,
         rw.id, rw.nomor, rw.kelurahan, rw.kecamatan, rw.kota, rw.provinsi,
         rw.status, rw.ketua_nama
  from public.wilayah rt
  join public.wilayah rw
    on rw.jenis = 'rw'
   and rw.status in ('menunggu', 'aktif')
   and rt.rw_nomor_diminta = public._nomor_norm(rw.nomor)
   and ((rt.kelurahan_kunci = rw.kelurahan_kunci
         and rt.kecamatan_kunci <> rw.kecamatan_kunci)
        or (rt.kecamatan_kunci = rw.kecamatan_kunci
            and rt.kelurahan_kunci <> rw.kelurahan_kunci))
  where rt.jenis = 'rt'
    and rt.rw_induk_id is null
    and rt.status in ('menunggu', 'aktif')
    and rt.rw_nomor_diminta is not null
    and rt.kelurahan_kunci <> ''
    and not exists (
      select 1 from public.wilayah rw2
      where rw2.jenis = 'rw'
        and rw2.status in ('menunggu', 'aktif')
        and rt.rw_nomor_diminta = public._nomor_norm(rw2.nomor)
        and rt.kelurahan_kunci = rw2.kelurahan_kunci
        and rt.kecamatan_kunci = rw2.kecamatan_kunci)
    and not exists (
      select 1 from public.log_riwayat l
      where l.aksi in ('abaikan_cocok', 'tolak_hubungan')
        and l.pelaku_peran in ('superadmin', 'admin_rw')
        and strpos(coalesce(l.rincian, ''), 'RT:' || rt.id || ' ') > 0
        and strpos(coalesce(l.rincian, ''), 'RW:' || rw.id || ' ') > 0)
  order by rt.nomor, rw.nomor;
end;
$$;
grant execute on function public.daftar_periksa_cocok(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R9. daftar_semua_wilayah (AMENDEMEN REVIEWER atas
--     supabase-schema.sql:1720) — kini HANYA Superadmin; peran lain
--     mengembalikan kosong. Frontend hanya memanggil RPC ini dari
--     Kelola Wilayah (UI 5, khusus Superadmin), jadi tidak ada layar
--     lain yang berubah. Masking ketua_wa/email untuk pengurus
--     dipertahankan apa adanya (tidak lagi tercapai, tapi tidak
--     mengubah perilaku Superadmin).
-- ---------------------------------------------------------------------
create or replace function public.daftar_semua_wilayah(p_token text)
returns table (id text, jenis text, nomor text, kelurahan text, kecamatan text,
               kota text, provinsi text, ketua_nama text, ketua_wa text,
               ketua_email text, rw_induk_id text, status text)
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
         w.rw_induk_id, w.status
  from public.wilayah w
  order by w.jenis, w.kelurahan, w.nomor;
end;
$$;
grant execute on function public.daftar_semua_wilayah(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R10. cari_rt_calon (AMENDEMEN REVIEWER atas bagian 8 migrasi ini) —
--      tambah saring rw_induk_id IS NULL: RT yang sudah terhubung ke
--      RW lain tidak lagi tampil sebagai calon untuk RW yang sedang
--      mendaftar. Isi lain sama persis dengan bagian 8.
-- ---------------------------------------------------------------------
create or replace function public.cari_rt_calon(p_rw_nomor text, p_kelurahan text, p_kecamatan text)
returns table (id text, nomor text, kelurahan text, ketua_nama text)
language plpgsql security definer set search_path = public as $$
declare
  v_nomor text := public._nomor_norm(p_rw_nomor);
  v_kel text := public._kunci_teks(p_kelurahan);
  v_kec text := public._kunci_teks(p_kecamatan);
begin
  if v_nomor = '' or v_kel = '' then return; end if;
  return query
  select w.id, w.nomor, w.kelurahan, w.ketua_nama
  from public.wilayah w
  where w.jenis = 'rt'
    and w.rw_induk_id is null
    and w.status in ('menunggu', 'aktif')
    and w.rw_nomor_diminta = v_nomor
    and w.kelurahan_kunci = v_kel
    and w.kecamatan_kunci = v_kec
  order by w.nomor;
end;
$$;
grant execute on function public.cari_rt_calon(text, text, text) to anon, authenticated;

-- =====================================================================
-- AKHIR AMENDEMEN REVIEWER.
-- Ringkasan: R1 ubah_pengurus, R2 reset_pin_admin, R3 setujui_pengurus,
-- R4 tolak_pengurus (admin_rw hanya wilayah RW sesi, guard Ketua + N1
-- utuh); R5 daftar_semua_pengurus (admin_rw hanya wilayah RW sesi
-- dengan kontak); R6 tolak_wilayah (admin_rw boleh RT yatim kunci
-- persis); R7 daftar_rt_menunggu_rw + R8 daftar_periksa_cocok
-- (pengecualian log hanya pelaku superadmin/admin_rw); R9
-- daftar_semua_wilayah (khusus Superadmin); R10 cari_rt_calon
-- (rw_induk_id IS NULL). TIDAK ADA DROP tabel/kolom; tanda tangan
-- semua RPC sama. Penerapan ke live menunggu gerbang.
-- =====================================================================

-- =====================================================================
-- AMENDEMEN R11 (30 Nov 2026) — catatan reviewer segar kedua, penutup
-- Fase 1. Bagian terpisah di akhir berkas; isi lama migrasi + AMENDEMEN
-- T6.7 + AMENDEMEN REVIEWER (R1-R10) di atas TIDAK diubah. Basis kedua
-- fungsi di bawah = versi AMENDEMEN REVIEWER R1 (ubah_pengurus) dan R2
-- (reset_pin_admin) persis, ditambah SATU guard target Admin. Penerapan
-- ke live tetap menunggu gerbang Budi/Masdan yang sama.
--
-- Guard R11: target yang ber-peran admin_rt / admin_rw / superadmin
-- HANYA boleh diubah (ubah_pengurus) / direset (reset_pin_admin) oleh
-- pemohon Superadmin. Pemohon admin_rt dan admin_rw sama-sama ditolak
-- atas target Admin (pola disamakan; sebelumnya admin_rt/admin_rw
-- masih bisa mengubah/menonaktifkan/mereset akun Ketua di wilayahnya
-- sendiri lewat cakupan wilayah R1/R2). Target ber-peran pengurus
-- tidak berubah (tetap cakupan wilayah R1/R2).
--
-- Pengecualian diri sendiri HANYA untuk ubah kontak lewat
-- ubah_kontak_saya (bagian 12 migrasi ini) — RPC itu TIDAK disentuh
-- amendemen ini, jadi pemilik token tetap bisa mengubah WA/email
-- dirinya sendiri di Akun saya. Ubah jabatan/peran/status dan reset
-- PIN akun Admin (termasuk diri sendiri) lewat dua RPC di bawah ini
-- hanya oleh Superadmin.
--
-- Guard lama dipertahankan utuh dan TIDAK dilonggarkan: guard N1
-- (target Superadmin hanya dirinya sendiri — Superadmin lain tetap
-- ditolak atas target Superadmin), cakupan wilayah (admin_rw hanya
-- wilayah RW sesi dengan kesetaraan ketat, admin_rt via
-- _boleh_wilayah), validasi peran/status, pengangkatan ke
-- admin_rt/admin_rw/superadmin hanya Superadmin, dan syarat target
-- aktif untuk reset. Tanda tangan kedua RPC sama.
-- =====================================================================

-- ---------------------------------------------------------------------
-- R11a. ubah_pengurus (AMENDEMEN R11 atas AMENDEMEN REVIEWER R1)
--       + guard target Admin: target admin_rt/admin_rw/superadmin
--       hanya boleh diubah Superadmin. Isi lain sama persis dengan R1.
-- ---------------------------------------------------------------------
create or replace function public.ubah_pengurus(p_token text, p_pengurus_id text, p_jabatan text, p_peran text, p_status text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_sesi record; v_t public.pengurus%rowtype; v_ok boolean;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return false; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return false; end if;
  if p_peran not in ('superadmin', 'admin_rw', 'admin_rt', 'pengurus') then
    return false;
  end if;
  if p_status not in ('menunggu', 'aktif', 'nonaktif') then
    return false;
  end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then
    return false;
  end if;
  -- R11: target Admin hanya boleh diubah Superadmin (admin_rt/admin_rw ditolak).
  if v_t.peran in ('admin_rt', 'admin_rw', 'superadmin') and v_sesi.peran <> 'superadmin' then
    return false;
  end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return false;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return false; end if;
  else
    return false;
  end if;
  if p_peran in ('admin_rt', 'admin_rw', 'superadmin') and v_sesi.peran <> 'superadmin' then
    return false;
  end if;
  update public.pengurus
  set jabatan = coalesce(p_jabatan, jabatan),
      peran = p_peran,
      status = p_status
  where id = p_pengurus_id
  returning true into v_ok;
  return coalesce(v_ok, false);
end;
$$;
grant execute on function public.ubah_pengurus(text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- R11b. reset_pin_admin (AMENDEMEN R11 atas AMENDEMEN REVIEWER R2)
--       + guard target Admin: target admin_rt/admin_rw/superadmin
--       hanya boleh direset Superadmin. Isi lain sama persis dengan R2.
-- ---------------------------------------------------------------------
create or replace function public.reset_pin_admin(p_token text, p_pengurus_id text)
returns table (pin text, kode text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_sesi record; v_t public.pengurus%rowtype;
  v_pin text;
  v_kode text := '';
  v_alfabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
begin
  select * into v_sesi from public._sesi_valid(p_token);
  if not found then return; end if;
  select * into v_t from public.pengurus where id = p_pengurus_id;
  if not found then return; end if;
  if v_t.peran = 'superadmin' and v_sesi.pengurus_id <> v_t.id then return; end if;
  -- R11: target Admin hanya boleh direset Superadmin (admin_rt/admin_rw ditolak).
  if v_t.peran in ('admin_rt', 'admin_rw', 'superadmin') and v_sesi.peran <> 'superadmin' then
    return;
  end if;
  if v_sesi.peran in ('superadmin', 'admin_rt') then
    if not public._boleh_wilayah(v_sesi.peran, v_sesi.wilayah_id, v_t.wilayah_id) then
      return;
    end if;
  elsif v_sesi.peran = 'admin_rw' then
    if v_t.wilayah_id is distinct from v_sesi.wilayah_id then return; end if;
  else
    return;
  end if;
  v_pin := (1000 + floor(random() * 9000)::int)::text;
  for i in 1..8 loop
    v_kode := v_kode || substr(v_alfabet, 1 + floor(random() * length(v_alfabet))::int, 1);
  end loop;
  update public.pengurus
  set pin_hash = encode(extensions.digest(v_pin, 'sha256'), 'hex'),
      kode_pemulihan_hash = encode(extensions.digest(v_kode, 'sha256'), 'hex'),
      pin_sementara = true
  where id = p_pengurus_id and status = 'aktif';
  if not found then
    return;
  end if;
  return query select v_pin, v_kode;
end;
$$;
grant execute on function public.reset_pin_admin(text, text) to anon, authenticated;

-- =====================================================================
-- AKHIR AMENDEMEN R11.
-- Ringkasan: R11a ubah_pengurus + R11b reset_pin_admin (basis R1/R2 +
-- guard target Admin hanya Superadmin; berlaku untuk pemohon admin_rt
-- dan admin_rw; ubah_kontak_saya tidak disentuh; guard N1 + cakupan
-- wilayah + pengangkatan hanya Superadmin utuh). TIDAK ADA DROP
-- tabel/kolom; tanda tangan sama. Penerapan ke live menunggu gerbang.
-- =====================================================================
