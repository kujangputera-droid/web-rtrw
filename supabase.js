/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Supabase — lapisan sambung data cloud (tanpa build, lewat CDN).
   BATAS AKSES (RLS, lihat supabase-schema.sql + migrasi-fase2.sql):
   - Fase 2 (PRD-v12 bab 26): data operasional per wilayah dibaca/
     ditulis HANYA lewat RPC di bagian bawah berkas ini
     (baca_data_wilayah, simpan_data_wilayah, migrasi_data_lokal,
     baca_publik_wilayah, RPC pendaftaran usaha). Pengaman ada di
     server: token sesi + wilayah sesi. TIDAK ADA akses tabel langsung
     untuk kk, anggota_kk, iuran, kas, surat, nomor_surat, pengaturan,
     pengurus, pembayaran, tarikan, pendaftaran_usaha.
   - Akses tabel langsung yang tersisa hanya fallback publik lama
     (muatTabel/sinkronTabel untuk info, usaha, telp_penting) dan
     WAJIB disaring wilayah_id supaya data wilayah lain tidak masuk;
     tulisnya gagal 403 dengan tenang sampai gerbang akses diputuskan.
   - Pemetaan kolom PETA di bawah dipakai fallback itu; baris selain
     info/usaha/telp_penting hanya dokumentasi skema.
   - Bucket rtrw-foto: baca publik saja, TIDAK ADA kebijakan tulis/unggah,
     jadi uploadFotoKegiatan() mengembalikan null sampai gerbang diputuskan.
   - Mode ?demo TIDAK PERNAH menyentuh Supabase (data demo hanya lokal).
   - Gagal jaringan / kunci placeholder / CDN tidak termuat = mode offline
     penuh: situs jalan normal dengan localStorage, tanpa error. */
(function () {
  'use strict';

  /* ========== Konfigurasi ========== */
  var SUPABASE_URL = 'https://uoywhmhrlrvldigkhgfj.supabase.co';
  // >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  // GANTI 'ISI-ANON-KEY-DI-SINI' dengan anon key ASLI dari Dashboard
  // Supabase → Settings → API → "anon public" key.
  // Kunci service_role DILARANG di sini: kunci itu melewati RLS dan
  // TIDAK BOLEH ada di kode frontend yang bisa dibaca siapa saja.
  // Selama masih placeholder, situs jalan 100% offline (localStorage
  // saja) tanpa error.
  // <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVveXdobWhybHJ2bGRpZ2toZ2ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTUzMDIsImV4cCI6MjExMDk3MTMwMn0.qBcFzq8ZyYvw9P9v8-x3C_MyHw035-7iu-Do6j5D_LA';
  var BUCKET_FOTO = 'rtrw-foto';

  var DEMO = /[?&]demo\b/.test(location.search);
  var TABEL_PUBLIK = ['info', 'usaha', 'telp_penting'];
  /* Nama tabel Supabase -> kunci di objek D (app.js). */
  var TABEL_KE_LOKAL = { info: 'info', usaha: 'usaha', telp_penting: 'telpPenting' };
  /* Status baca awal per tabel: 'ok' (cloud ada isi), 'kosong' (cloud
     kosong), 'gagal' (baca awal gagal / offline). Tulis hanya jalan bila
     status 'ok'/'kosong', supaya data lokal lama tidak menimpa data cloud
     yang belum sempat dibaca. */
  var statusMuat = {};

  /* ========== Client (hanya bila pustaka termuat DAN kunci asli) ========== */
  var kunciOk = typeof SUPABASE_ANON_KEY === 'string' && SUPABASE_ANON_KEY !== 'ISI-ANON-KEY-DI-SINI' && SUPABASE_ANON_KEY.length > 20;
  var client = null;
  if (!DEMO && kunciOk && window.supabase && typeof window.supabase.createClient === 'function') {
    try { client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); }
    catch (e) { console.warn('[supabase] client gagal dibuat: ' + (e && e.message || e)); client = null; }
  }
  function aktif() { return !!client; }

  /* ========== Pemetaan kolom snake_case (Supabase) <-> camelCase (lokal) ==========
     Kunci = kolom Supabase, nilai = field lokal. Yang dipakai SEKARANG hanya
     info / usaha / telp_penting. Baris lain = dokumentasi skema untuk gerbang
     nanti, JANGAN dipakai sebelum RLS tabel itu diputuskan.
     Catatan bentuk lokal: anggota_kk tidak punya id sendiri (nested di
     kk.anggota) dan pengurus tidak punya id; iuran lokal bersarang
     { bulan: { kkId: tglBayar } } sehingga pemetaannya per-baris
     { bulan, kkId, tglBayar } dan harus diratakan dulu bila dipakai nanti. */
  var PETA = {
    info: { id: 'id', jenis: 'jenis', judul: 'judul', isi: 'isi', tgl: 'tgl', jam: 'jam', tempat: 'tempat', sematkan: 'sematkan' },
    usaha: { id: 'id', nama: 'nama', pemilik: 'pemilik', kk_id: 'kkId', jenis: 'jenis', wa: 'wa', alamat: 'alamat', jam: 'jam', ket: 'ket', aktif: 'aktif', dibuat: 'dibuat', link: 'link' },
    telp_penting: { id: 'id', nama: 'nama', nomor: 'nomor', ket: 'ket', jenis: 'jenis' },
    kk: { id: 'id', no_kk: 'noKK', kepala: 'kepala', alamat: 'alamat', status: 'status', wa: 'wa', dibuat: 'dibuat' },
    anggota_kk: { id: 'id', kk_id: 'kkId', nama: 'nama', nik: 'nik', jk: 'jk', hubungan: 'hubungan', tempat_lahir: 'tempatLahir', tgl_lahir: 'tglLahir', agama: 'agama', pekerjaan: 'pekerjaan', kawin: 'kawin' },
    iuran: { id: 'id', bulan: 'bulan', kk_id: 'kkId', tgl_bayar: 'tglBayar' },
    kas: { id: 'id', tgl: 'tgl', jenis: 'jenis', kategori: 'kategori', ket: 'ket', jumlah: 'jumlah', ref: 'ref' },
    surat: { id: 'id', no: 'no', tgl: 'tgl', nama: 'nama', nik: 'nik', jk: 'jk', tempat_lahir: 'tempatLahir', tgl_lahir: 'tglLahir', agama: 'agama', pekerjaan: 'pekerjaan', kawin: 'kawin', alamat: 'alamat', keperluan: 'keperluan', ket: 'ket' },
    nomor_surat: { id: 'id', tahun: 'tahun', urut: 'urut' },
    pengaturan: { id: 'id', rt: 'rt', rw: 'rw', kelurahan: 'kelurahan', kecamatan: 'kecamatan', kota: 'kota', provinsi: 'provinsi', alamat: 'alamat', iuran: 'iuran', iuran_mulai: 'iuranMulai', cara_bayar: 'caraBayar', pin: 'pin' },
    pengurus: { id: 'id', jabatan: 'jabatan', nama: 'nama', wa: 'wa' }
  };
  var KOLOM_TANGGAL = { tgl: 1, dibuat: 1, tgl_lahir: 1, tgl_bayar: 1 };
  function keCloud(tabel, lokal) {
    var peta = PETA[tabel];
    if (!peta || !lokal) return null;
    var o = {};
    Object.keys(peta).forEach(function (kolom) {
      var v = lokal[peta[kolom]];
      if (v === undefined) return;
      if (v === '' && KOLOM_TANGGAL[kolom]) v = null; /* kolom date menolak '' */
      o[kolom] = v;
    });
    /* usaha.kk_id menunjuk ke tabel kk (FK). Tabel kk di cloud masih kosong
       dan anon tidak bisa membacanya, jadi kirim null dulu supaya upsert
       tidak gagal karena FK; tautan KK tetap tersimpan di localStorage. */
    if (tabel === 'usaha') o.kk_id = null;
    return o;
  }
  function dariCloud(tabel, baris) {
    var peta = PETA[tabel];
    if (!peta || !baris) return null;
    var o = {};
    Object.keys(peta).forEach(function (kolom) {
      var v = baris[kolom];
      if (v === undefined || v === null) return;
      o[peta[kolom]] = v;
    });
    return o;
  }

  /* ========== Baca ========== */
  /* lalu({ ok, kosong, baris, alasan }). Gagal = ok:false, tanpa error ke pengguna. */
  function muatTabel(tabel, lalu, wilayahId) {
    if (!client) { statusMuat[tabel] = 'gagal'; lalu({ ok: false, kosong: false, baris: [], alasan: 'offline' }); return; }
    /* Saring wilayah_id bila diberikan — data publik wilayah lain
       tidak boleh masuk ke wilayah yang sedang dibuka. */
    var q = client.from(tabel).select('*');
    if (wilayahId) q = q.eq('wilayah_id', wilayahId);
    q.then(function (r) {
      if (r.error) { console.warn('[supabase] baca ' + tabel + ' gagal: ' + r.error.message); statusMuat[tabel] = 'gagal'; lalu({ ok: false, kosong: false, baris: [], alasan: r.error.message }); return; }
      var baris = (r.data || []).map(function (b) { return dariCloud(tabel, b); }).filter(function (b) { return !!b; });
      statusMuat[tabel] = baris.length ? 'ok' : 'kosong';
      lalu({ ok: true, kosong: !baris.length, baris: baris, alasan: '' });
    }).catch(function (e) {
      console.warn('[supabase] baca ' + tabel + ' gagal: ' + (e && e.message || e));
      statusMuat[tabel] = 'gagal'; lalu({ ok: false, kosong: false, baris: [], alasan: String(e && e.message || e) });
    });
  }

  /* ========== Tulis (hanya tabel publik; gagal = console.warn saja) ========== */
  /* Upsert semua baris lokal, lalu hapus baris cloud yang sudah tidak ada
     di lokal (supaya hapusan ikut tersinkron). Tanpa id, baris dilewati. */
  function sinkronTabel(tabel, barisLokal) {
    if (!client) return;
    if (TABEL_PUBLIK.indexOf(tabel) < 0) { console.warn('[supabase] tulis ' + tabel + ' ditolak: bukan tabel publik.'); return; }
    if (statusMuat[tabel] !== 'ok' && statusMuat[tabel] !== 'kosong') {
      console.warn('[supabase] tulis ' + tabel + ' ditahan: baca awal belum berhasil (hindari menimpa data cloud dengan data lokal lama).');
      return;
    }
    var lokal = (barisLokal || []).filter(function (b) { return b && b.id; });
    var cloud = lokal.map(function (b) { return keCloud(tabel, b); });
    var idsLokal = {};
    lokal.forEach(function (b) { idsLokal[b.id] = true; });
    client.from(tabel).select('id').then(function (r) {
      if (r.error) { console.warn('[supabase] tulis ' + tabel + ' gagal (baca id): ' + r.error.message); return; }
      var hapus = (r.data || []).map(function (x) { return x.id; }).filter(function (id) { return !idsLokal[id]; });
      var kirim = function () {
        if (!cloud.length) return;
        return client.from(tabel).upsert(cloud).then(function (u) {
          if (u.error) console.warn('[supabase] tulis ' + tabel + ' gagal: ' + u.error.message);
        });
      };
      if (!hapus.length) return kirim();
      return client.from(tabel).delete().in('id', hapus).then(function (d) {
        if (d.error) console.warn('[supabase] hapus ' + tabel + ' gagal: ' + d.error.message);
        return kirim();
      });
    }).catch(function (e) { console.warn('[supabase] tulis ' + tabel + ' gagal: ' + (e && e.message || e)); });
  }

  /* ========== Muat awal ========== */
  /* dataLokal: { info, usaha, telpPenting } (isi D saat mulai).
     terapkan(kunciLokal, barisCloud): dipanggil app.js bila cloud punya
     baris — app.js menimpa D, simpan lokal, lalu render ulang.
     Bila cloud kosong dan lokal ada isi: seed (coba upsert semua baris
     lokal; gagal 403 dulu sampai gerbang akses diputuskan — tidak apa-apa).
     Bila baca gagal: pakai data lokal seperti sekarang. */
  function muatAwal(dataLokal, terapkan, wilayahId) {
    if (!client) return;
    /* Tanpa wilayah yang jelas, fallback dimatikan — lebih baik data
       lokal daripada data publik wilayah lain. */
    if (!wilayahId) return;
    TABEL_PUBLIK.forEach(function (tabel) {
      muatTabel(tabel, function (hasil) {
        if (!hasil.ok) return;
        var kunci = TABEL_KE_LOKAL[tabel];
        if (hasil.baris.length) terapkan(kunci, hasil.baris);
        else if ((dataLokal[kunci] || []).length) sinkronTabel(tabel, dataLokal[kunci]);
      }, wilayahId);
    });
  }

  /* ========== Galeri / foto kegiatan ========== */
  /* Unggah ke bucket rtrw-foto. Mengembalikan Promise<urlPublik|null>:
     null bila offline / gagal (belum ada kebijakan tulis) — tanpa error
     ke pengguna. UI unggah TIDAK dipasang di sini; fungsi saja, pemasangan
     UI menunggu gerbang. */
  function uploadFotoKegiatan(file) {
    if (!client || !file) return Promise.resolve(null);
    var nama = 'kegiatan/' + Date.now().toString(36) + '-' + String(file.name || 'foto').replace(/[^\w.\-]/g, '_');
    return client.storage.from(BUCKET_FOTO).upload(nama, file).then(function (r) {
      if (r.error) { console.warn('[supabase] unggah foto gagal: ' + r.error.message); return null; }
      var pub = client.storage.from(BUCKET_FOTO).getPublicUrl(nama);
      return (pub.data && pub.data.publicUrl) || null;
    }).catch(function (e) {
      console.warn('[supabase] unggah foto gagal: ' + (e && e.message || e));
      return null;
    });
  }

  /* ========== RPC Fase 2 (PRD-v12 bab 26) ==========
     Semua lewat client.rpc; mode demo tidak punya client sehingga
     semua mengembalikan null/false tanpa menyentuh jaringan.
     Pengaman ada di server (token sesi + wilayah), bukan di sini. */
  function rpcFase2(nama, param) {
    if (!client) return Promise.resolve(null);
    return client.rpc(nama, param).then(function (r) {
      if (r.error) throw new Error(r.error.message);
      return r.data;
    });
  }
  function bacaPotret(token, wilayahId) {
    return rpcFase2('baca_data_wilayah', { p_token: token, p_wilayah_id: wilayahId });
  }
  function simpanPotret(token, wilayahId, data, versi) {
    return rpcFase2('simpan_data_wilayah', { p_token: token, p_wilayah_id: wilayahId, p_data: data, p_versi: versi });
  }
  function migrasiLokal(token, wilayahId, data, kunciMigrasi) {
    return rpcFase2('migrasi_data_lokal', { p_token: token, p_wilayah_id: wilayahId, p_data: data, p_kunci_migrasi: kunciMigrasi });
  }
  function bacaPublik(wilayahId) {
    return rpcFase2('baca_publik_wilayah', { p_wilayah_id: wilayahId });
  }
  function daftarUsahaPublik(param) {
    return rpcFase2('daftar_usaha_publik', param);
  }
  function cocokKodeUsaha(wilayahId, waPendaftar, kode) {
    return rpcFase2('cocok_kode_usaha', { p_wilayah_id: wilayahId, p_wa_pendaftar: waPendaftar, p_kode: kode });
  }
  function kirimVerifikasiUsaha(id, waPendaftar, kode) {
    return rpcFase2('kirim_verifikasi_usaha', { p_id: id, p_wa_pendaftar: waPendaftar, p_kode: kode });
  }
  function daftarPendaftaranUsaha(token, wilayahId) {
    return rpcFase2('daftar_pendaftaran_usaha', { p_token: token, p_wilayah_id: wilayahId });
  }
  function setujuiPendaftaranUsaha(token, id) {
    return rpcFase2('setujui_pendaftaran_usaha', { p_token: token, p_id: id });
  }
  function tolakPendaftaranUsaha(token, id) {
    return rpcFase2('tolak_pendaftaran_usaha', { p_token: token, p_id: id });
  }

  window.RTRW_SUPABASE = {
    aktif: aktif,
    muatTabel: muatTabel,
    sinkronTabel: sinkronTabel,
    muatAwal: muatAwal,
    uploadFotoKegiatan: uploadFotoKegiatan,
    keCloud: keCloud,
    dariCloud: dariCloud,
    TABEL_PUBLIK: TABEL_PUBLIK.slice(),
    bacaPotret: bacaPotret,
    simpanPotret: simpanPotret,
    migrasiLokal: migrasiLokal,
    bacaPublik: bacaPublik,
    daftarUsahaPublik: daftarUsahaPublik,
    cocokKodeUsaha: cocokKodeUsaha,
    kirimVerifikasiUsaha: kirimVerifikasiUsaha,
    daftarPendaftaranUsaha: daftarPendaftaranUsaha,
    setujuiPendaftaranUsaha: setujuiPendaftaranUsaha,
    tolakPendaftaranUsaha: tolakPendaftaranUsaha
  };
})();
