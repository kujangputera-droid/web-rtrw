-- =====================================================================
-- MIGRASI v10 SLUG — Web RTRW format slug dimulai dari kota
-- (PRD-v10.md bab 23, perintah Masdan 2 Des 2026 14:45 WIB)
-- Dibuat: 2 Des 2026. Acuan: PRD-v10.md bab 23A.
--
-- PERINGATAN GERBANG (PRD bagian 20 poin 3):
-- Berkas ini HANYA berkas migrasi. JANGAN diterapkan ke Supabase live
-- DB-web-rtrw (uoywhmhrlrvldigkhgfj) sebelum gerbang Budi/Masdan.
-- Jalankan sebagai satu berkas utuh (SQL editor / psql), jangan sepotong.
--
-- Isi berkas ini HANYA satu perubahan: formula slug di RPC
-- daftar_wilayah_pengurus (tanda tangan 14 param yang sama persis
-- dengan supabase-schema.sql v6.1, jadi CREATE OR REPLACE cukup —
-- tidak ada DROP FUNCTION, tidak ada perubahan tanda tangan).
--
-- Formula BARU (bab 23A):
--   RW: kota-kecamatan-kelurahan-rwNN
--       contoh: bogor-ciomas-pagelaran-rw13
--   RT: kota-kecamatan-kelurahan-rwNN-rtNN
--       contoh: bogor-ciomas-pagelaran-rw13-rt07
-- Segmen kosong dilewati (pola lama dipertahankan): kota kosong ->
-- tanpa segmen kota; kecamatan kosong -> tanpa segmen kecamatan;
-- RT tanpa RW induk terpilih dan tanpa nomor RW diketik -> tanpa
-- segmen rwNN (kota-kecamatan-kelurahan-rtNN). Kelurahan tetap wajib.
-- Normalisasi memakai helper yang sudah ada: _kunci_teks (huruf
-- kecil + tanda hubung) dan _nomor_norm (pad 2 digit).
--
-- Yang TIDAK berubah:
-- - Baris wilayah lama TIDAK disentuh (tidak ada UPDATE wilayah di
--   berkas ini). Slug lama tetap berlaku (grandfather): baris lama
--   slug = id lama (rt07-rw13-pagelaran, rw13-pagelaran,
--   rw12-pagelaran) dan wilayah_dari_slug tetap menerima
--   w.slug = p_slug OR w.id = p_slug.
-- - v_id := v_slug (id wilayah baru = slug barunya), sama seperti lama.
-- - Jalur klaim/bentrok slug-id dipertahankan persis (klaim Ketua
--   menunggu menempel ke wilayah aktif yang belum punya Ketua;
--   selain itu exception 'wilayah sudah terdaftar').
-- - Semua validasi, INSERT wilayah + pengurus, dan GRANT sama persis.
--
-- Slug format baru baru berlaku untuk pendaftaran yang masuk SESUDAH
-- berkas ini diterapkan live. Pratinjau klien (slugDariIsian di
-- app.js) sudah memakai formula yang sama persis.
-- =====================================================================

-- daftar_wilayah_pengurus v10: 14 param (basis v6.1 di
-- supabase-schema.sql + formula slug bab 23A dimulai dari kota).
create or replace function public.daftar_wilayah_pengurus(p_jenis text, p_nomor text, p_kelurahan text, p_kecamatan text, p_kota text, p_provinsi text, p_ketua_nama text, p_ketua_wa text, p_ketua_email text, p_rw_induk_id text, p_rw_nomor_diminta text default null, p_nama_lingkungan text default '', p_deskripsi text default '', p_gambar_url text default '')
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_slug text;
  v_id text;
  v_rw_nomor text;
  v_rw_nomor_diminta text;
  v_kota_kunci text := public._kunci_teks(p_kota);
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
    -- v10 (bab 23A): kota-kecamatan-kelurahan-rwNN, segmen kosong dilewati.
    v_slug := case when v_kota_kunci <> '' then v_kota_kunci || '-' else '' end
              || case when v_kec_kunci <> '' then v_kec_kunci || '-' else '' end
              || v_kel_kunci || '-rw' || v_nomor_norm;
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
    -- v10 (bab 23A): kota-kecamatan-kelurahan-rwNN-rtNN, segmen kosong
    -- dilewati (tanpa RW induk -> tanpa segmen rwNN).
    v_slug := case when v_kota_kunci <> '' then v_kota_kunci || '-' else '' end
              || case when v_kec_kunci <> '' then v_kec_kunci || '-' else '' end
              || v_kel_kunci
              || case when v_rw_nomor_diminta is not null then '-rw' || v_rw_nomor_diminta else '' end
              || '-rt' || v_nomor_norm;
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
