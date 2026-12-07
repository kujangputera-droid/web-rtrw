/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Website RT/RW — aplikasi statis (tanpa server). Data di localStorage perangkat ini.
   Susunan: 1) utilitas  2) data & simpan  3) tema  4) router & kerangka  5) halaman publik
            6) halaman pengurus (ringkas, warga, iuran, kas, info, surat, pengaturan, akun)  6b) auth publik (masuk, daftar-wilayah, lupa-pin, disclaimer)  6c) admin (kelola pengurus, kelola wilayah, halaman RW, pilih wilayah, log)  7) modal/toast  8) CSV/JSON  9) mulai */
(function () {
  'use strict';

  /* ========== 1. Utilitas ========== */
  var DEMO = /[?&]demo\b/.test(location.search);
  var KUNCI = DEMO ? 'website-rt-demo' : 'website-rt-data';
  var KUNCI_TAMPILAN = 'website-rt-tampilan';
  var VERSI = 2;
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  /* F12: isi innerHTML hanya bila elemen masih ada — callback async bisa
     jalan sesudah pengguna pindah halaman dan elemennya sudah tidak ada. */
  function aturHtml(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var fmtRp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  function rp(n) { return fmtRp.format(n || 0).replace(/\s/g, ''); }
  function rpPendek(n) { var a = Math.abs(n); return (n < 0 ? '-' : '') + (a >= 1e6 ? (a / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'jt' : a >= 1e3 ? Math.round(a / 1e3) + 'rb' : a); }
  function idBaru(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function bulanKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function geserBulan(k, n) { var p = k.split('-'); return bulanKey(new Date(+p[0], +p[1] - 1 + n, 1)); }
  function namaBulan(k, pendek) { var p = k.split('-'); var b = BULAN[+p[1] - 1]; return (pendek ? b.slice(0, 3) : b) + ' ' + p[0]; }
  function tglPanjang(s) { if (!s) return '-'; var d = new Date(s + 'T00:00'); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
  function tglHari(s) { var d = new Date(s + 'T00:00'); return HARI[d.getDay()] + ', ' + tglPanjang(s); }
  var G = window.GAMBAR || {};
  /* <img> dengan fallback: bila gagal dimuat, gambar dihapus sehingga isi cadangan (ikon/inisial) tampil. */
  function gbr(src, alt, kelas) { return src ? '<img class="' + (kelas || '') + '" src="' + e(src) + '" alt="' + e(alt || '') + '" loading="lazy" onerror="this.remove()">' : ''; }
  (function () { var mg = document.querySelector('.merek-gambar'); if (!mg) return; if (G.logo) { mg.src = G.logo; mg.hidden = false; } else mg.remove(); })();
  function inisial(n) { return String(n || '?').replace(/^(hj?\.|bpk\.|ibu)\s*/i, '').split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function waNomor(n) { n = String(n || '').replace(/\D/g, ''); if (n[0] === '0') n = '62' + n.slice(1); return n; }
  function waLink(nomor, teks) { return 'https://wa.me/' + waNomor(nomor) + '?text=' + encodeURIComponent(teks); }
  function hormat(a) { return (a && a.jk === 'P' ? 'Ibu ' : 'Bapak ') + a.nama; }
  function umur(t) { if (!t) return ''; var d = new Date(t), k = new Date(); var u = k.getFullYear() - d.getFullYear(); if (k < new Date(k.getFullYear(), d.getMonth(), d.getDate())) u--; return u; }

  var IKON = {
    rumah: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    ringkas: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    warga: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    iuran: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M7 15h3"/>',
    kas: '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',
    info: '<path d="M4 10v4a1 1 0 0 0 1 1h3l6 4V5L8 9H5a1 1 0 0 0-1 1z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
    surat: '<path d="M6 2.5h8l4 4V21.5H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
    atur: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>', cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',
    telepon: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>', kanan: '<path d="m9 18 6-6-6-6"/>', tutup: '<path d="M18 6 6 18M6 6l12 12"/>',
    cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', unduh: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>', unggah: '<path d="M12 21V9m-5 5 5-5 5 5M4 4h16"/>',
    kalender: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>', jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lokasi: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cetak: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>', bagikan: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', kunci: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    sunting: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', pin: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>', jiwa: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    dompet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>',
    buku: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>'
  };
  function ik(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; }

  /* ========== 2. Data & penyimpanan ========== */
  var D;
  function muat() {
    var mentah = null;
    try { mentah = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (x) { mentah = null; }
    /* PRD-v10 bab 24A: mode demo selalu data contoh; Web Asli tanpa data
       tersimpan mulai dari data kosong lewat migrasi({}) (bawaan migrasi:
       pengurus/kk/kas/info/surat/usaha kosong, telpPenting nasional,
       pengaturan bawaan). Data lama yang sudah tersimpan (punya
       pengaturan) tidak berubah jalurnya — tidak tertimpa. */
    if (DEMO) mentah = window.buatDataContoh();
    else if (!mentah || !mentah.pengaturan) mentah = {};
    return migrasi(mentah);
  }
  // Migrasi: tambahkan bidang baru di sini supaya data lama pengguna tidak rusak.
  function migrasi(d) {
    d.versi = d.versi || 1;
    d.pengurus = d.pengurus || []; d.kk = d.kk || []; d.iuran = d.iuran || {}; d.kas = d.kas || []; d.info = d.info || []; d.surat = d.surat || [];
    d.usaha = d.usaha || [];
    /* v11 (PRD-v11 bab 25I): link usaha + pendaftaran usaha publik.
       Usaha lama tanpa field link diberi bawaan kosong; pendaftaran
       usaha lama yang belum ada diberi daftar kosong. Link yang sudah
       ada dibersihkan juga (linkBersih): skema berbahaya seperti
       javascript: dinetralkan, link http/https sah tidak berubah. */
    d.usaha.forEach(function (u) { u.link = linkBersih(u.link); });
    d.pendaftaranUsaha = d.pendaftaranUsaha || [];
    d.telpPenting = d.telpPenting || [
      { id: 'tp1', nama: 'Layanan Darurat Terpadu', nomor: '112', ket: 'Bebas pulsa; operator meneruskan ke polisi / medis / pemadam. Langkah pertama bila panik. Catatan: ketersediaan 112 bisa berbeda antar daerah.', jenis: 'nasional' },
      { id: 'tp2', nama: 'Polisi', nomor: '110', ket: 'Lapor tindak kriminal, kecelakaan lalu lintas, gangguan keamanan.', jenis: 'nasional' },
      { id: 'tp3', nama: 'Pemadam Kebakaran', nomor: '113', ket: 'Kebakaran rumah/gedung/lahan.', jenis: 'nasional' },
      { id: 'tp4', nama: 'Ambulans', nomor: '118', ket: 'Ambulans gawat darurat.', jenis: 'nasional' },
      { id: 'tp5', nama: 'Ambulans / PSC Kemenkes', nomor: '119', ket: 'Public Safety Center, layanan darurat medis terpadu.', jenis: 'nasional' },
      { id: 'tp6', nama: 'Basarnas / SAR', nomor: '115', ket: 'Pencarian dan pertolongan.', jenis: 'nasional' },
      { id: 'tp7', nama: 'BNPB', nomor: '117', ket: 'Penanggulangan bencana.', jenis: 'nasional' },
      { id: 'tp8', nama: 'PLN', nomor: '123', ket: 'Gangguan listrik / call center PLN.', jenis: 'nasional' }
    ];
    d.nomorSurat = d.nomorSurat || { tahun: new Date().getFullYear(), urut: 0 };
    d.pengaturan = Object.assign({ rt: '01', rw: '01', kelurahan: '', kecamatan: '', kota: '', provinsi: '', alamat: '', iuran: 25000, iuranMulai: bulanKey(), caraBayar: '', pin: '1234' }, d.pengaturan);
    d.kk.forEach(function (k) { k.anggota = k.anggota || []; k.status = k.status || 'tetap'; });
    /* v7: model keuangan baru (pembayaran/alokasi/tarikan/riwayat nominal).
       Sekali jalan, ditandai versiKeuangan=7 di dalam migrasiKeuanganV7();
       hanya menambah/menurunkan, field lama (iuran/kas) tidak dihapus.
       v8: hutang lama nominal+keterangan menggantikan tunggakan awal
       berbasis bulan (migrasiKeuanganV8, versiKeuangan=8).
       Jalur pulih JSON dan muat data contoh sama-sama lewat migrasi() ini. */
    migrasiKeuanganV7(d);
    migrasiKeuanganV8(d);
    d.versi = VERSI;
    return d;
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(D)); }
    catch (x) { toast('Gagal menyimpan: memori browser penuh', 'bahaya'); }
    /* Fase 2: localStorage = cache; server = sumber utama bila potret
       wilayah sudah termuat (serverAktif). Gagal server tidak pernah
       menggagalkan simpan lokal. */
    if (typeof simpanPotretServer === 'function') simpanPotretServer();
  }
  /* Sinkron tabel publik ke Supabase sesudah simpan lokal. Gagal = diam
     (console.warn di supabase.js), simpan lokal tidak pernah gagal karenanya.
     Mode demo tidak pernah menyentuh Supabase. */
  function sinkronPublik(tabel) {
    if (DEMO || !window.RTRW_SUPABASE) return;
    /* Fase 2: bila potret server aktif, simpan() sudah menulis potret
       wilayah (termasuk tabel publik) — sinkron tabel lama dilewati
       supaya tidak ada 2 jalur tulis yang saling menimpa. */
    if (serverAktif) return;
    window.RTRW_SUPABASE.sinkronTabel(tabel, tabel === 'telp_penting' ? D.telpPenting : D[tabel]);
  }
  /* ========== Fase 2 (PRD-v12 bab 26): data operasional per wilayah
     di Supabase lewat RPC. Logika keuangan v7/v8 tidak diubah; yang
     diganti hanya sumber muat()/simpan(). localStorage tetap cache.
     Mode demo tidak pernah menyentuh Supabase. ========== */
  var serverAktif = false; /* true sesudah baca_data_wilayah berhasil */
  var versiServer = 0;
  var wilayahServer = '';
  var simpanServerTimer = null;
  var simpanServerJalan = false;
  function potretDariD() {
    var p = D.pengaturan || {};
    return {
      pengaturan: { rt: p.rt || '', rw: p.rw || '', kelurahan: p.kelurahan || '', kecamatan: p.kecamatan || '', kota: p.kota || '', provinsi: p.provinsi || '', alamat: p.alamat || '', iuran: p.iuran || 0, iuranMulai: p.iuranMulai || '', caraBayar: p.caraBayar || '' },
      kk: D.kk || [], pembayaran: D.pembayaran || [], tarikan: D.tarikan || [], riwayatNominal: D.riwayatNominal || [],
      kas: D.kas || [], info: D.info || [], usaha: D.usaha || [],
      /* Id telp bawaan (tp1-tp8) sama di semua wilayah; beri awalan
         wilayah saat kirim potret supaya baris antarwilayah tidak
         saling menimpa di server. Sesudah baca potret, D memakai id
         berawalan itu apa adanya. */
      telpPenting: (D.telpPenting || []).map(function (t) {
        var wid = wilayahServer || (sesi() && sesi().wilayah_id) || '';
        return (wid && /^tp\d+$/.test(t.id || '')) ? Object.assign({}, t, { id: wid + '-' + t.id }) : t;
      }),
      surat: D.surat || [], nomorSurat: D.nomorSurat || { tahun: new Date().getFullYear(), urut: 0 },
      kategoriTambahan: D.kategoriTambahan || [],
      /* versiKeuangan ikut potret supaya migrasiKeuanganV8 tidak jalan
         ulang tiap baca potret (hutang lama tidak bertambah dua kali). */
      versiKeuangan: Number(D.versiKeuangan) || 8
    };
  }
  /* Potret server dianggap kosong bila semua daftar operasionalnya
     kosong. Data lokal dianggap berisi bila ada KK/pembayaran/kas/
     info/usaha/surat/tarikan. Dipakai penjaga anti-timpa di bawah. */
  function potretKosong(data) {
    if (!data || typeof data !== 'object') return true;
    return ['kk', 'pembayaran', 'tarikan', 'kas', 'info', 'usaha', 'surat'].every(function (k) { return !(data[k] && data[k].length); });
  }
  function lokalBerisi() {
    return ['kk', 'pembayaran', 'tarikan', 'kas', 'info', 'usaha', 'surat'].some(function (k) { return D[k] && D[k].length; });
  }
  function terapkanPotret(data, versi) {
    if (!data || typeof data !== 'object') return false;
    /* Penjaga anti-timpa: potret kosong versi 0 tidak boleh menimpa data
       lokal yang berisi (wilayah belum migrasi — data bendahara di
       perangkat ini harus dipindahkan dulu lewat tombol di Pengaturan).
       Potret kosong berversi > 0 sah (semua data memang dihapus di
       perangkat lain) dan diterapkan normal. */
    if (potretKosong(data) && lokalBerisi() && !(Number(versi) > 0)) return false;
    var pengurusLokal = D.pengurus; /* D.pengurus lokal tidak dimigrasikan (PRD-v12 26E) */
    var salinan = Object.assign({}, data);
    /* Potret server selalu berbentuk v8 (kolom hutang lama ada di
       server). Bila versiKeuangan tidak terbawa, anggap 8 supaya
       migrasiKeuanganV8 tidak mengonversi ulang. */
    if (salinan.versiKeuangan == null) salinan.versiKeuangan = 8;
    var baru = migrasi(salinan);
    baru.pengurus = pengurusLokal || baru.pengurus || [];
    baru.pendaftaranUsaha = D.pendaftaranUsaha || [];
    D = baru;
    return true;
  }
  function muatPotretServer() {
    if (DEMO || !window.RTRW_SUPABASE || !window.RTRW_SUPABASE.aktif()) return Promise.resolve(false);
    var s = sesi(); if (!s || !s.token || !s.wilayah_id) return Promise.resolve(false);
    return window.RTRW_SUPABASE.bacaPotret(s.token, s.wilayah_id).then(function (hasil) {
      if (!hasil) return false;
      var versi = Number(hasil.versi) || 0;
      /* Server masih kosong (versi 0) tetapi perangkat ini berisi:
         JANGAN terapkan potret kosong — data lokal bendahara hilang.
         Tahan serverAktif supaya simpan() tidak menulis potret kosong
         ke server, dan arahkan ke tombol Pindahkan di Pengaturan. */
      if (versi === 0 && potretKosong(hasil.data) && lokalBerisi()) {
        serverAktif = false;
        toast('Data di server masih kosong. Data perangkat ini belum dipindahkan — pakai tombol Pindahkan data perangkat ini ke server di Pengaturan.', 'bahaya');
        return false;
      }
      versiServer = versi;
      wilayahServer = s.wilayah_id;
      if (!terapkanPotret(hasil.data, versi)) { serverAktif = false; return false; }
      serverAktif = true;
      simpanLokalSaja();
      return true;
    }).catch(function (x) { console.warn('[fase2] baca potret gagal: ' + (x && x.message || x)); return false; });
  }
  function simpanLokalSaja() {
    try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch (x) {}
  }
  function simpanPotretServer() {
    if (!serverAktif || DEMO || !window.RTRW_SUPABASE) return;
    if (simpanServerTimer) clearTimeout(simpanServerTimer);
    simpanServerTimer = setTimeout(function () {
      if (simpanServerJalan) { simpanPotretServer(); return; }
      var s = sesi(); if (!s || !s.token || s.wilayah_id !== wilayahServer) return;
      simpanServerJalan = true;
      window.RTRW_SUPABASE.simpanPotret(s.token, wilayahServer, potretDariD(), versiServer).then(function (versiBaru) {
        versiServer = Number(versiBaru) || versiServer;
        simpanServerJalan = false;
      }).catch(function (x) {
        simpanServerJalan = false;
        if (/data berubah di perangkat lain/i.test(String(x && x.message || x))) {
          toast('Data berubah di perangkat lain. Data terbaru dimuat ulang dari server.', 'bahaya');
          muatPotretServer().then(function () { render(); });
        } else console.warn('[fase2] simpan potret gagal: ' + (x && x.message || x));
      });
    }, 600);
  }
  function wilayahPublikId() {
    var w = (typeof wilayahPublikSinkron === 'function') ? wilayahPublikSinkron() : null;
    return (w && w.id) || '';
  }
  function muatPublikServer() {
    if (DEMO || !window.RTRW_SUPABASE || !window.RTRW_SUPABASE.aktif()) return Promise.resolve(false);
    var id = wilayahPublikId(); if (!id) return Promise.resolve(false);
    return window.RTRW_SUPABASE.bacaPublik(id).then(function (hasil) {
      if (!hasil) return false;
      /* Array kosong dari server tidak menimpa data lokal (server
         wilayah ini mungkin belum terisi) — sama seperti telpPenting. */
      if (hasil.info && hasil.info.length) D.info = hasil.info;
      if (hasil.usaha && hasil.usaha.length) D.usaha = hasil.usaha;
      if (hasil.telpPenting && hasil.telpPenting.length) D.telpPenting = hasil.telpPenting;
      if (hasil.pengaturan) D.pengaturan = Object.assign({}, D.pengaturan, hasil.pengaturan);
      simpanLokalSaja();
      return true;
    }).catch(function (x) { console.warn('[fase2] baca publik gagal: ' + (x && x.message || x)); return false; });
  }
  function kunciMigrasiLokal(wilayahId) {
    var kunci = 'website-rt-migrasi-' + wilayahId;
    var ada = '';
    try { ada = localStorage.getItem(kunci) || ''; } catch (x) {}
    if (!ada) { ada = 'lokal-v1-' + wilayahId + '-' + Date.now().toString(36); try { localStorage.setItem(kunci, ada); } catch (x) {} }
    return ada;
  }
  function migrasiLokalKeServer() {
    var s = sesi();
    if (!s || !s.token || !s.wilayah_id || !window.RTRW_SUPABASE) { toast('Masuk panel dulu untuk memindahkan data', 'bahaya'); return; }
    window.RTRW_SUPABASE.migrasiLokal(s.token, s.wilayah_id, potretDariD(), kunciMigrasiLokal(s.wilayah_id)).then(function (hasil) {
      if (hasil && hasil.status === 'sudah') { toast('Data perangkat ini sudah pernah dipindahkan. Tidak ada data dobel.'); serverAktif = true; muatPotretServer().then(function () { render(); }); return; }
      toast('Data perangkat ini sudah pindah ke server');
      muatPotretServer().then(function () { render(); });
    }).catch(function (x) { toast('Pindah data gagal: ' + (x && x.message || x), 'bahaya'); });
  }
  function petakanPendaftaranServer(r) {
    return { id: r.id, jenisPendaftaran: r.jenis_pendaftaran, usahaId: r.usaha_id || '', nama: r.nama, pemilik: r.pemilik, waPendaftar: r.wa_pendaftar, wa: r.wa, jenis: r.jenis, alamat: r.alamat, jam: r.jam || '', ket: r.ket || '', link: r.link || '', status: r.status, kode: r.kode || '', dibuat: r.dibuat || '', dariServer: true };
  }
  function muatPendaftaranServer() {
    if (!serverAktif || !window.RTRW_SUPABASE) return Promise.resolve(false);
    var s = sesi(); if (!s || !s.token || !s.wilayah_id) return Promise.resolve(false);
    return window.RTRW_SUPABASE.daftarPendaftaranUsaha(s.token, s.wilayah_id).then(function (rows) {
      D.pendaftaranUsaha = (rows || []).map(petakanPendaftaranServer);
      gambarPendaftaranPanel();
      return true;
    }).catch(function (x) { console.warn('[fase2] daftar pendaftaran gagal: ' + (x && x.message || x)); return false; });
  }
  function cariKK(id) { return D.kk.filter(function (k) { return k.id === id; })[0]; }
  function jiwaTotal() { return D.kk.reduce(function (s, k) { return s + k.anggota.length; }, 0); }
  /* === LOGIKA-MURNI-KEUANGAN-V7-MULAI (tanpa DOM; diuji
     qc-shot/uji-v7-model-mock.js dengan mengekstrak blok ini) ===
     T7.2 (PRD-v7 9A-9D): model tagihan + pembayaran + alokasi bulan
     tertua + buku kas per wilayah. Sumber kebenaran status adalah
     pembayaran aktif; D.iuran lama dipertahankan sebagai turunan
     (sinkronIuranLama) supaya layar lama tetap jalan sampai T7.3.
     Blok ini hanya memakai D, bulanKey, geserBulan, hariIni, idBaru,
     simpan (di mock diganti tiruan). Keputusan terkunci: Q10 ubah
     nominal ditolak bila bulan berlaku sudah ada alokasi; Q11 lebih
     bayar = kredit KK untuk bulan berikut; Q6 tanggal mundur boleh,
     tanggal masa depan ditolak. v8 (PRD-v8 9A-9D): hutang lama per KK
     (hutangAwalNominal/hutangAwalKet) + alokasiHutangLama per pembayaran;
     bayar dinamis dan kredit melunasi hutang lama paling dulu, bayar
     per bulan tidak menyentuhnya. Batas jujur tahap lokal: buku kas
     dibedakan logis 'rt'/'rw' (+ wilayahId sesi bila ada); data lama
     tanpa wilayah dianggap buku RT. Pemisahan per id wilayah server
     menyusul di Fase 2. */
  function bulanValidV7(s) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s || '')); }
  function tglValidV7(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function daftarBulanV7(dari, sampai) { var a = [], b = dari, aman = 0; while (b <= sampai && aman++ < 240) { a.push(b); b = geserBulan(b, 1); } return a; }
  function wilayahSesiAman() { try { return (typeof wilayahSesi === 'function') ? wilayahSesi() : ''; } catch (x) { return ''; } }
  function kkDariIdV7(id) { return (D.kk || []).filter(function (k) { return k.id === id; })[0]; }
  /* Nominal tagihan bulan X dari riwayat nominal (baris terakhir yang
     berlaku <= X). Bulan sebelum baris pertama (tunggakan awal lama)
     memakai nominal baris pertama supaya tidak 0; bendahara wajib
     memastikan riwayat mencakup bulan tunggakan awalnya. */
  function nominalBerlaku(bulan) {
    var r = (D.riwayatNominal || []).slice().sort(function (a, b) { return String(a.berlaku).localeCompare(String(b.berlaku)); });
    var hasil = null;
    r.forEach(function (x) { if (String(x.berlaku) <= String(bulan)) hasil = x; });
    if (hasil) return Number(hasil.nominal) || 0;
    if (r.length) return Number(r[0].nominal) || 0;
    return Number((D.pengaturan || {}).iuran) || 0;
  }
  /* Bulan pertama KK ditagih (v8). Dasar = yang lebih akhir di antara
     iuranMulai wilayah dan bulan KK dibuat. bulanMulai eksplisit yang
     valid dan LEBIH AKHIR dari dasar tetap menang (KK mulai ditagih
     belakangan). bulanMulai <= dasar dan bulanNunggakAwal tidak lagi
     membuat tagihan pra-dasar (sudah dikonversi migrasi v8 menjadi
     hutang lama nominal). Tanpa isian, perilaku sama seperti v7. */
  function bulanMulaiKK(kk) {
    var mulaiWilayah = (D.pengaturan || {}).iuranMulai || bulanKey();
    var dibuat = kk.dibuat ? String(kk.dibuat).slice(0, 7) : '';
    var dasar = dibuat && dibuat > mulaiWilayah ? dibuat : mulaiWilayah;
    if (bulanValidV7(kk.bulanMulai) && String(kk.bulanMulai) > dasar) return String(kk.bulanMulai);
    return dasar;
  }
  function bulanTagihanKK(kk, sampaiBulan) {
    var sampai = bulanValidV7(sampaiBulan) ? sampaiBulan : bulanKey();
    var dari = bulanMulaiKK(kk);
    if (dari > sampai) return [];
    return daftarBulanV7(dari, sampai);
  }
  function pembayaranAktifV7(kkId, jenis) {
    return (D.pembayaran || []).filter(function (p) { return !p.batal && p.kkId === kkId && (!jenis || p.jenis === jenis); });
  }
  /* Hutang lama per KK (v8): 1 nominal rupiah + keterangan dari buku
     manual, bukan tagihan per bulan. terbayar = jumlah alokasiHutangLama
     pembayaran iuran aktif ditambah kredit dinamis yang terpakai ke
     hutang lama (dihitung hitungTagihanV7). Kredit dari bayar per
     bulan/bulan tujuan (sumber 'tetap') TIDAK menyentuh hutang lama
     (PRD 7A/9C). Tanpa nominal > 0: status 'tidakada', semua 0. */
  function hutangLamaKK(kk) {
    var h = hitungTagihanV7(kk).hutangLama;
    return { nominal: h.nominal, terbayar: h.terbayar, sisa: h.sisa, status: h.status };
  }
  /* Tagihan per bulan: alokasi tersimpan per pembayaran, lalu kredit
     (lebih bayar Q11) dipisah per sumber pembayaran (T8.6): kredit
     dinamis (tanpa bulan tujuan: sumber !== 'tetap', termasuk
     'dinamis'/'migrasi') dipakai ke hutang lama dulu; kredit bulan
     tujuan (sumber 'tetap') TIDAK ke hutang lama. Bulan-bulan memakai
     sisa kredit dinamis lalu kredit bulan tujuan, berurutan ke bulan
     tertua yang masih bersisa. sisaKredit = total kredit (kedua
     sumber) yang belum terpakai sesudah hutang lama + bulan sampai
     bulan itu. Hasil lama (baris + sisaKredit) utuh, hanya ditambah
     hutangLama. */
  function hitungTagihanV7(kk, sampaiBulan) {
    var pin = {}, kreditHutang = 0, kreditBulan = 0, terbayarHutangDasar = 0;
    pembayaranAktifV7(kk.id, 'iuran').forEach(function (p) {
      (p.alokasi || []).forEach(function (a) { pin[a.bulan] = (pin[a.bulan] || 0) + (Number(a.jumlah) || 0); });
      terbayarHutangDasar += Number(p.alokasiHutangLama) || 0;
      if (p.sumber === 'tetap') kreditBulan += Number(p.kredit) || 0;
      else kreditHutang += Number(p.kredit) || 0;
    });
    var nominalHutang = Math.max(Math.floor(Number(kk.hutangAwalNominal) || 0), 0);
    var kreditKeHutang = Math.min(Math.max(nominalHutang - terbayarHutangDasar, 0), kreditHutang);
    kreditHutang -= kreditKeHutang;
    var kredit = kreditHutang + kreditBulan;
    var terbayarHutang = nominalHutang > 0 ? terbayarHutangDasar + kreditKeHutang : 0;
    var sisaHutang = Math.max(nominalHutang - terbayarHutang, 0);
    var statusHutang = nominalHutang <= 0 ? 'tidakada' : (sisaHutang <= 0 ? 'lunas' : (terbayarHutang > 0 ? 'sebagian' : 'belum'));
    var baris = bulanTagihanKK(kk, sampaiBulan).map(function (b) {
      var nominal = nominalBerlaku(b), terbayar = pin[b] || 0;
      return { bulan: b, nominal: nominal, terbayar: terbayar, sisa: Math.max(nominal - terbayar, 0), status: 'belum' };
    });
    baris.forEach(function (r) {
      if (kredit > 0 && r.sisa > 0) { var pakai = Math.min(r.sisa, kredit); r.terbayar += pakai; r.sisa -= pakai; kredit -= pakai; }
      r.status = r.sisa <= 0 ? 'lunas' : (r.terbayar > 0 ? 'sebagian' : 'belum');
    });
    return { baris: baris, sisaKredit: kredit, hutangLama: { nominal: nominalHutang, terbayar: terbayarHutang, sisa: sisaHutang, status: statusHutang, ket: kk.hutangAwalKet || '' } };
  }
  function tagihanKK(kk, sampaiBulan) { return hitungTagihanV7(kk, sampaiBulan).baris; }
  function statusBulan(kk, bulan) {
    var r = tagihanKK(kk, bulan).filter(function (x) { return x.bulan === bulan; })[0];
    return r ? r.status : null;
  }
  /* Sisa bersih KK: sisa hutang lama + total sisa tagihan bulan
     dikurangi kredit belum terpakai. Negatif berarti KK punya lebih
     bayar (kredit) untuk bulan berikut. totalTunggakan ikut lewat
     fungsi ini (tidak dihitung dobel). */
  function sisaKK(kk, sampaiBulan) {
    var h = hitungTagihanV7(kk, sampaiBulan);
    return h.hutangLama.sisa + h.baris.reduce(function (s, r) { return s + r.sisa; }, 0) - h.sisaKredit;
  }
  function kreditKK(kk, sampaiBulan) { return hitungTagihanV7(kk, sampaiBulan).sisaKredit; }
  function totalTunggakan(sampaiBulan) {
    return (D.kk || []).reduce(function (s, k) { return s + Math.max(sisaKK(k, sampaiBulan), 0); }, 0);
  }
  /* Terkumpul untuk tagihan bulan X = jumlah terbayar semua KK pada
     bulan itu (dari pembayaran nyata, bukan KK lunas x nominal kini). */
  function terkumpulPerBulan(bulan) {
    return (D.kk || []).reduce(function (s, k) {
      var r = tagihanKK(k, bulan).filter(function (x) { return x.bulan === bulan; })[0];
      return s + (r ? r.terbayar : 0);
    }, 0);
  }
  /* Pratinjau alokasi bayar dinamis (tanpa menyimpan): uang dipakai ke
     sisa hutang lama dulu, lalu bulan tertua yang masih bersisa.
     lebihBayar = kredit (Q11). Bentuk lama (alokasi, sesudah,
     sisaSesudah, lebihBayar) utuh, ditambah alokasiHutangLama +
     hutangLamaSesudah; sisaSesudah sudah termasuk sisa hutang lama. */
  function alokasiPembayaran(kk, jumlah, bulanSampai) {
    var uang = Math.floor(Number(jumlah) || 0); if (uang < 0) uang = 0;
    var hitung = hitungTagihanV7(kk, bulanSampai);
    var alokasiHutangLama = Math.min(uang, hitung.hutangLama.sisa);
    uang -= alokasiHutangLama;
    var terbayarHutangSesudah = hitung.hutangLama.terbayar + alokasiHutangLama;
    var sisaHutangSesudah = hitung.hutangLama.sisa - alokasiHutangLama;
    var hutangLamaSesudah = { nominal: hitung.hutangLama.nominal, terbayar: terbayarHutangSesudah, sisa: sisaHutangSesudah, status: hitung.hutangLama.nominal <= 0 ? 'tidakada' : (sisaHutangSesudah <= 0 ? 'lunas' : (terbayarHutangSesudah > 0 ? 'sebagian' : 'belum')) };
    var alokasi = [], sisaSesudah = sisaHutangSesudah;
    var sesudah = hitung.baris.map(function (r) {
      var tambah = 0;
      if (uang > 0 && r.sisa > 0) { tambah = Math.min(r.sisa, uang); uang -= tambah; alokasi.push({ bulan: r.bulan, jumlah: tambah }); }
      var terbayar = r.terbayar + tambah, sisa = r.sisa - tambah;
      sisaSesudah += sisa;
      return { bulan: r.bulan, nominal: r.nominal, terbayar: terbayar, sisa: sisa, status: sisa <= 0 ? 'lunas' : (terbayar > 0 ? 'sebagian' : 'belum') };
    });
    return { alokasi: alokasi, sesudah: sesudah, sisaSesudah: sisaSesudah, lebihBayar: uang, alokasiHutangLama: alokasiHutangLama, hutangLamaSesudah: hutangLamaSesudah };
  }
  /* D.iuran lama = turunan: bulan Lunas berisi tanggal bayar terakhir,
     bulan lain kosong. Layar/CSV lama membaca ini sampai diganti T7.3. */
  function sinkronIuranLama(kkId) {
    var kk = kkDariIdV7(kkId); if (!kk) return;
    D.iuran = D.iuran || {};
    var tglPerBulan = {}, tglKredit = '';
    pembayaranAktifV7(kkId, 'iuran').forEach(function (p) {
      (p.alokasi || []).forEach(function (a) { if (!tglPerBulan[a.bulan] || p.tgl > tglPerBulan[a.bulan]) tglPerBulan[a.bulan] = p.tgl; });
      if ((Number(p.kredit) || 0) > 0 && p.tgl > tglKredit) tglKredit = p.tgl;
    });
    var semua = {};
    bulanTagihanKK(kk).forEach(function (b) { semua[b] = true; });
    Object.keys(D.iuran).forEach(function (b) { if (D.iuran[b] && D.iuran[b][kkId]) semua[b] = true; });
    Object.keys(semua).forEach(function (b) {
      D.iuran[b] = D.iuran[b] || {};
      if (statusBulan(kk, b) === 'lunas') D.iuran[b][kkId] = tglPerBulan[b] || tglKredit || hariIni();
      else delete D.iuran[b][kkId];
    });
  }
  /* 1 pembayaran iuran = tepat 1 baris kas masuk (anti dobel 9C).
     Tanpa bulanTujuan: alokasi hutang lama dulu lalu bulan tertua
     (bayar dinamis). Dengan bulanTujuan: alokasi ke bulan itu saja
     (jalur tetap per bulan, tidak menyentuh hutang lama), kelebihan
     di atas sisa bulan itu menjadi kredit. */
  function buatPembayaranIuran(kkId, jumlah, tgl, ket, bulanTujuan) {
    var kk = kkDariIdV7(kkId);
    if (!kk) return { ok: false, pesan: 'KK tidak ditemukan.' };
    var jml = Math.floor(Number(jumlah) || 0);
    if (jml <= 0) return { ok: false, pesan: 'Jumlah harus lebih dari 0.' };
    var tanggal = tgl || hariIni();
    if (!tglValidV7(tanggal)) return { ok: false, pesan: 'Tanggal bayar tidak valid.' };
    if (tanggal > hariIni()) return { ok: false, pesan: 'Tanggal bayar tidak boleh di masa depan.' };
    var alokasi, kredit, alokasiHutangLama = 0;
    if (bulanTujuan) {
      if (!bulanValidV7(bulanTujuan)) return { ok: false, pesan: 'Bulan tujuan tidak valid.' };
      var baris = tagihanKK(kk).filter(function (r) { return r.bulan === bulanTujuan; })[0];
      if (!baris) return { ok: false, pesan: 'Bulan itu di luar tagihan KK ini.' };
      if (baris.sisa <= 0) return { ok: false, pesan: 'Bulan itu sudah lunas.' };
      var pakai = Math.min(jml, baris.sisa);
      alokasi = [{ bulan: bulanTujuan, jumlah: pakai }]; kredit = jml - pakai;
    } else {
      var pratinjau = alokasiPembayaran(kk, jml, bulanKey());
      alokasi = pratinjau.alokasi; kredit = pratinjau.lebihBayar; alokasiHutangLama = pratinjau.alokasiHutangLama || 0;
    }
    var pid = idBaru('pb'), kid = idBaru('ks');
    var dasarKet = bulanTujuan ? 'Iuran ' + bulanTujuan + ' — ' + kk.kepala : 'Iuran — ' + kk.kepala;
    var p = { id: pid, kkId: kkId, jenis: 'iuran', jumlah: jml, tgl: tanggal, ket: ket || '', alokasi: alokasi, alokasiHutangLama: alokasiHutangLama, kredit: kredit, wilayah: 'rt', wilayahId: wilayahSesiAman(), kasId: kid, ref: bulanTujuan ? 'iuran:' + bulanTujuan + ':' + kkId : 'pembayaran:' + pid, batal: false, sumber: bulanTujuan ? 'tetap' : 'dinamis', dibuat: hariIni() };
    D.pembayaran = D.pembayaran || []; D.pembayaran.push(p);
    D.kas = D.kas || [];
    D.kas.push({ id: kid, tgl: tanggal, jenis: 'masuk', kategori: 'Iuran', ket: ket ? dasarKet + ' · ' + ket : dasarKet, jumlah: jml, ref: p.ref, pembayaranId: pid, wilayah: 'rt', wilayahId: p.wilayahId });
    sinkronIuranLama(kkId); simpan();
    return { ok: true, pembayaran: p };
  }
  /* Batal = tandai pembayaran batal (riwayat tidak ditimpa) + hapus
     baris kas terkait dalam langkah yang sama, saldo kembali. */
  function batalPembayaran(id) {
    var p = (D.pembayaran || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return { ok: false, pesan: 'Pembayaran tidak ditemukan.' };
    if (p.batal) return { ok: false, pesan: 'Pembayaran sudah dibatalkan.' };
    p.batal = true;
    D.kas = (D.kas || []).filter(function (x) { return x.pembayaranId !== id && x.id !== p.kasId; });
    if (p.jenis === 'iuran') sinkronIuranLama(p.kkId);
    simpan();
    return { ok: true, pembayaran: p };
  }
  /* T7.9 (PRD 7A-5): batal lunas per bulan hanya membatalkan alokasi
     bulan itu dari pembayaran terkait — pembayaran dinamis multi-bulan
     tidak ikut batal seluruhnya. Alokasi bulan itu dihapus, jumlah
     pembayaran + baris kas terhubung berkurang sebesar alokasi itu,
     kredit pembayaran tidak diubah (tetap dipakai oleh
     hitungTagihanV7 sesuai sumbernya: kredit dinamis ke hutang lama
     lalu bulan tertua, kredit bulan tujuan hanya ke bulan, jadi
     tidak hilang/dobel dan jumlah = alokasi bulan + alokasiHutangLama
     + kredit tetap utuh; alokasiHutangLama tidak disentuh). Bila tidak
     ada alokasi bulan lain dan tidak ada alokasi hutang lama,
     pembayaran dibatalkan penuh + baris kas dihapus — sama persis
     dengan batalPembayaran (jalur tetap 1 bulan tidak berubah). */
  function batalAlokasiBulan(pembayaranId, bulan) {
    var p = (D.pembayaran || []).filter(function (x) { return x.id === pembayaranId; })[0];
    if (!p) return { ok: false, pesan: 'Pembayaran tidak ditemukan.' };
    if (p.batal) return { ok: false, pesan: 'Pembayaran sudah dibatalkan.' };
    if (p.jenis !== 'iuran') return { ok: false, pesan: 'Hanya pembayaran iuran yang punya alokasi bulan.' };
    var jmlBatal = (p.alokasi || []).filter(function (a) { return a.bulan === bulan; }).reduce(function (s, a) { return s + (Number(a.jumlah) || 0); }, 0);
    if (jmlBatal <= 0) return { ok: false, pesan: 'Tidak ada alokasi bulan itu pada pembayaran ini.' };
    var adaSisaLain = (p.alokasi || []).some(function (a) { return a.bulan !== bulan; }) || (Number(p.alokasiHutangLama) || 0) > 0;
    if (!adaSisaLain) {
      var hasilPenuh = batalPembayaran(pembayaranId);
      if (hasilPenuh.ok) hasilPenuh.jumlahDibatalkan = jmlBatal;
      return hasilPenuh;
    }
    p.alokasi = (p.alokasi || []).filter(function (a) { return a.bulan !== bulan; });
    p.jumlah = (Number(p.jumlah) || 0) - jmlBatal;
    (D.kas || []).forEach(function (x) { if (x.pembayaranId === pembayaranId || (p.kasId && x.id === p.kasId)) x.jumlah = (Number(x.jumlah) || 0) - jmlBatal; });
    D.kas = (D.kas || []).filter(function (x) { return !((x.pembayaranId === pembayaranId || (p.kasId && x.id === p.kasId)) && (Number(x.jumlah) || 0) <= 0); });
    sinkronIuranLama(p.kkId);
    simpan();
    return { ok: true, pembayaran: p, jumlahDibatalkan: jmlBatal };
  }
  /* Buku kas per wilayah: tanpa argumen = semua baris (kompatibilitas
     layar lama); 'rt'/'rw' = buku logis tahap lokal; id wilayah sesi
     juga cocok lewat wilayahId. Baris lama tanpa wilayah = buku RT. */
  function bukuKas(wilayah) {
    var semua = D.kas || [];
    if (!wilayah) return semua.slice();
    return semua.filter(function (x) { return (x.wilayah || 'rt') === wilayah || x.wilayahId === wilayah; });
  }
  function saldoBuku(wilayah, sampai) {
    return bukuKas(wilayah).reduce(function (s, x) { return (!sampai || x.tgl <= sampai) ? s + (x.jenis === 'masuk' ? 1 : -1) * (Number(x.jumlah) || 0) : s; }, 0);
  }
  function saldo(sampai, wilayah) { return saldoBuku(wilayah, sampai); }
  function kasBulan(b, wilayah) {
    var m = 0, k = 0;
    /* T7.7 (PRD 17B poin 7): baris Saldo awal BUKAN pemasukan bulan
       berjalan — tidak dihitung di kartu masuk bulan ini maupun batang
       grafik. Saldo awal tetap masuk saldo akhir/saldo berjalan lewat
       saldoBuku dan hitungLaporan. Satu aturan di fungsi bersama ini
       supaya Ringkasan, Kas, grafik, dan laporan tidak beda angka. */
    bukuKas(wilayah).forEach(function (x) { if (String(x.tgl || '').slice(0, 7) === b && x.kategori !== 'Saldo awal') { if (x.jenis === 'masuk') m += Number(x.jumlah) || 0; else k += Number(x.jumlah) || 0; } });
    return { masuk: m, keluar: k };
  }
  /* T7.7 (RT-1/RW-1, PRD 8D): SATU fungsi hitung bersama Ringkasan.
     Semua angka dari sumber yang sama dengan Laporan Kas Utama
     (saldoBuku/kasBulan/bukuKas + tagihanKK/sisaKK/totalTunggakan):
     saldo akhir buku, masuk/keluar bulan berjalan (tanpa saldo awal),
     data grafik N bulan (batang tanpa saldo awal + saldo akhir bulan),
     dan khusus RT persen lunas bulan berjalan (KK Lunas ÷ KK ditagih
     bulan itu dari tagihanKK), total tunggakan, dan daftar perlu
     diingatkan (sisa > 0 urut terbesar). Dilarang hitung terpisah di
     render Ringkasan vs laporan. */
  function hitungRingkasan(wilayah, bulan, nGrafik) {
    bulan = bulan || bulanKey();
    var n = nGrafik || 6, grafik = [], b = geserBulan(bulan, -(n - 1));
    for (var i = 0; i < n; i++) {
      var k = kasBulan(b, wilayah);
      var akhir = new Date(+b.slice(0, 4), +b.slice(5), 0);
      var tglAkhir = akhir.getFullYear() + '-' + String(akhir.getMonth() + 1).padStart(2, '0') + '-' + String(akhir.getDate()).padStart(2, '0');
      grafik.push({ b: b, masuk: k.masuk, keluar: k.keluar, saldo: saldoBuku(wilayah, tglAkhir) });
      b = geserBulan(b, 1);
    }
    var km = kasBulan(bulan, wilayah);
    var hasil = { wilayah: wilayah, bulan: bulan, saldoAkhir: saldoBuku(wilayah), masukBulan: km.masuk, keluarBulan: km.keluar, grafik: grafik };
    if (wilayah === 'rt') {
      var ditagih = 0, lunas = 0;
      (D.kk || []).forEach(function (kk) {
        var r = tagihanKK(kk, bulan).filter(function (x) { return x.bulan === bulan; })[0];
        if (r) { ditagih++; if (r.status === 'lunas') lunas++; }
      });
      hasil.lunasN = lunas; hasil.ditagihN = ditagih;
      hasil.persenLunas = ditagih ? Math.round(lunas / ditagih * 100) : 0;
      hasil.totalTunggakan = totalTunggakan(bulan);
      hasil.perluDiingatkan = (D.kk || []).map(function (kk) { return { k: kk, t: tunggakan(kk), sisa: Math.max(sisaKK(kk, bulan), 0) }; }).filter(function (x) { return x.sisa > 0; }).sort(function (a, c) { return c.sisa - a.sisa; });
    }
    return hasil;
  }
  /* Tarikan lain (model saja; layar di T7.4). Target per KK boleh
     kosong (bebas/sukarela). Pembayaran tarikan masuk buku kas
     berlabel nama tarikan, tanpa alokasi silang ke iuran. */
  function buatTarikan(nama, targetPerKK, tglMulai, ket) {
    var nm = String(nama || '').trim();
    if (!nm) return { ok: false, pesan: 'Nama tarikan wajib diisi.' };
    var target = (targetPerKK == null || targetPerKK === '') ? null : Math.floor(Number(targetPerKK) || 0);
    if (target !== null && target <= 0) return { ok: false, pesan: 'Target per KK harus lebih dari 0 atau dikosongkan.' };
    var t = { id: idBaru('tr'), nama: nm, targetPerKK: target, tglMulai: tglValidV7(tglMulai) ? tglMulai : hariIni(), status: 'terbuka', ket: ket || '', wilayah: 'rt', wilayahId: wilayahSesiAman() };
    D.tarikan = D.tarikan || []; D.tarikan.push(t); simpan();
    return { ok: true, tarikan: t };
  }
  function tutupTarikan(id) {
    var t = (D.tarikan || []).filter(function (x) { return x.id === id; })[0];
    if (!t) return { ok: false, pesan: 'Tarikan tidak ditemukan.' };
    t.status = 'ditutup'; simpan();
    return { ok: true, tarikan: t };
  }
  function buatPembayaranTarikan(kkId, tarikanId, jumlah, tgl, ket) {
    var kk = kkDariIdV7(kkId);
    if (!kk) return { ok: false, pesan: 'KK tidak ditemukan.' };
    var t = (D.tarikan || []).filter(function (x) { return x.id === tarikanId; })[0];
    if (!t) return { ok: false, pesan: 'Tarikan tidak ditemukan.' };
    if (t.status === 'ditutup') return { ok: false, pesan: 'Tarikan sudah ditutup.' };
    var jml = Math.floor(Number(jumlah) || 0);
    if (jml <= 0) return { ok: false, pesan: 'Jumlah harus lebih dari 0.' };
    var tanggal = tgl || hariIni();
    if (!tglValidV7(tanggal)) return { ok: false, pesan: 'Tanggal bayar tidak valid.' };
    if (tanggal > hariIni()) return { ok: false, pesan: 'Tanggal bayar tidak boleh di masa depan.' };
    var pid = idBaru('pb'), kid = idBaru('ks');
    var p = { id: pid, kkId: kkId, jenis: 'tarikan', tarikanId: tarikanId, jumlah: jml, tgl: tanggal, ket: ket || '', alokasi: [], alokasiHutangLama: 0, kredit: 0, wilayah: 'rt', wilayahId: wilayahSesiAman(), kasId: kid, ref: 'pembayaran:' + pid, batal: false, sumber: 'tarikan', dibuat: hariIni() };
    D.pembayaran = D.pembayaran || []; D.pembayaran.push(p);
    D.kas = D.kas || [];
    D.kas.push({ id: kid, tgl: tanggal, jenis: 'masuk', kategori: t.nama, ket: 'Tarikan ' + t.nama + ' — ' + kk.kepala + (ket ? ' · ' + ket : ''), jumlah: jml, ref: p.ref, pembayaranId: pid, wilayah: 'rt', wilayahId: p.wilayahId });
    simpan();
    return { ok: true, pembayaran: p };
  }
  function statusTarikanKK(kk, tarikan) {
    var t = (tarikan && typeof tarikan === 'object') ? tarikan : (D.tarikan || []).filter(function (x) { return x.id === tarikan; })[0];
    if (!t) return { terbayar: 0, target: null, sisa: null, status: 'belum' };
    var terbayar = pembayaranAktifV7(kk.id, 'tarikan').filter(function (p) { return p.tarikanId === t.id; }).reduce(function (s, p) { return s + (Number(p.jumlah) || 0); }, 0);
    if (t.targetPerKK == null) return { terbayar: terbayar, target: null, sisa: null, status: terbayar > 0 ? 'bebas' : 'belum' };
    var sisa = Math.max(t.targetPerKK - terbayar, 0);
    return { terbayar: terbayar, target: t.targetPerKK, sisa: sisa, status: sisa <= 0 ? 'lunas' : (terbayar > 0 ? 'sebagian' : 'belum') };
  }
  /* Q10: nominal baru ditolak bila bulan berlaku atau sesudahnya sudah
     ada alokasi pembayaran (tagihan lama tidak berubah surut). */
  function tambahRiwayatNominal(berlaku, nominal) {
    if (!bulanValidV7(berlaku)) return { ok: false, pesan: 'Bulan berlaku tidak valid.' };
    var nom = Math.floor(Number(nominal) || 0);
    if (nom <= 0) return { ok: false, pesan: 'Nominal harus lebih dari 0.' };
    var terkunci = (D.pembayaran || []).some(function (p) {
      return !p.batal && p.jenis === 'iuran' && (p.alokasi || []).some(function (a) { return String(a.bulan) >= String(berlaku); });
    });
    if (terkunci) return { ok: false, pesan: 'Nominal tidak bisa berlaku surut: bulan itu atau sesudahnya sudah ada pembayaran. Pilih bulan berikutnya.' };
    D.riwayatNominal = (D.riwayatNominal || []).filter(function (x) { return String(x.berlaku) !== String(berlaku); });
    D.riwayatNominal.push({ berlaku: berlaku, nominal: nom });
    D.riwayatNominal.sort(function (a, b) { return String(a.berlaku).localeCompare(String(b.berlaku)); });
    if (D.pengaturan && String(berlaku) <= bulanKey()) D.pengaturan.iuran = nominalBerlaku(bulanKey());
    simpan();
    return { ok: true };
  }
  /* Q12 (model; penegakan di form Kas pada T7.5): cicilan iuran tidak
     boleh dicatat sebagai kas manual kategori Iuran tanpa pembayaran. */
  function validasiKasManual(kategori) {
    if (String(kategori || '') === 'Iuran') return { ok: false, pesan: 'Iuran tidak dicatat lewat kas manual. Pakai Bayar dinamis supaya tidak dobel.' };
    return { ok: true, pesan: '' };
  }
  /* Wrapper kompatibilitas layar lama (diganti penuh di T7.3): perilaku
     sekarang turunan dari pembayaran, bukan lagi D.iuran biner. */
  function sudahBayar(b, id) {
    var kk = kkDariIdV7(id);
    return !!kk && statusBulan(kk, b) === 'lunas';
  }
  function bulanTagihan() {
    var mulai = (D.pengaturan || {}).iuranMulai || bulanKey();
    return daftarBulanV7(mulai, bulanKey());
  }
  function tunggakan(kk) {
    return tagihanKK(kk).filter(function (r) { return r.sisa > 0; }).map(function (r) { return r.bulan; });
  }
  function setLunas(b, id, lunas) {
    var kk = kkDariIdV7(id); if (!kk) return;
    if (lunas) {
      var baris = tagihanKK(kk).filter(function (r) { return r.bulan === b; })[0];
      if (!baris || baris.sisa <= 0) return;
      buatPembayaranIuran(id, baris.sisa, hariIni(), '', b);
    } else {
      /* T7.9: batal hanya alokasi bulan itu per pembayaran (PRD 7A-5);
         bulan lain dari pembayaran dinamis yang sama tetap utuh. */
      pembayaranAktifV7(id, 'iuran').filter(function (p) {
        return (p.alokasi || []).some(function (a) { return a.bulan === b; });
      }).forEach(function (p) { batalAlokasiBulan(p.id, b); });
    }
  }
  /* Migrasi v6.1 ke v7 sekali jalan (9D): tiap entri lunas lama jadi
     1 pembayaran penuh; jumlah dari baris kas ber-ref pasangannya bila
     ada (baris itu menjadi baris kas pembayaran, tidak digandakan),
     bila tidak ada dari nominal pengaturan + tanda migrasi dan TANPA
     baris kas baru supaya saldo tidak berubah. Entri tanpa KK
     dilewati + dicatat di logMigrasi. Field lama tidak dihapus. */
  function migrasiKeuanganV7(d) {
    d.pembayaran = d.pembayaran || []; d.tarikan = d.tarikan || [];
    d.riwayatNominal = d.riwayatNominal || []; d.kategoriTambahan = d.kategoriTambahan || [];
    d.logMigrasi = d.logMigrasi || []; d.kas = d.kas || []; d.iuran = d.iuran || {}; d.kk = d.kk || [];
    if (Number(d.versiKeuangan) >= 7) return d;
    if (!d.riwayatNominal.length) {
      d.riwayatNominal.push({ berlaku: (d.pengaturan && d.pengaturan.iuranMulai) || bulanKey(), nominal: Number(d.pengaturan && d.pengaturan.iuran) || 0 });
    }
    d.kas.forEach(function (x) { if (!x.wilayah) x.wilayah = 'rt'; });
    var kkAda = {};
    d.kk.forEach(function (k) { kkAda[k.id] = k; });
    var kasPerRef = {};
    d.kas.forEach(function (x) { if (x.ref) kasPerRef[x.ref] = x; });
    Object.keys(d.iuran).sort().forEach(function (b) {
      Object.keys(d.iuran[b] || {}).sort().forEach(function (kkId) {
        var tglLama = d.iuran[b][kkId];
        if (!kkAda[kkId]) { d.logMigrasi.push('Migrasi v7: entri lunas ' + b + ' untuk KK tidak dikenal (' + kkId + ') dilewati.'); return; }
        var ref = 'iuran:' + b + ':' + kkId, barisKas = kasPerRef[ref];
        var jumlah = barisKas ? (Number(barisKas.jumlah) || 0) : (Number(d.pengaturan && d.pengaturan.iuran) || 0);
        var pid = idBaru('pb');
        d.pembayaran.push({ id: pid, kkId: kkId, jenis: 'iuran', jumlah: jumlah, tgl: (barisKas && barisKas.tgl) || tglLama || hariIni(), ket: barisKas ? (barisKas.ket || '') : ('Iuran ' + b + ' — ' + (kkAda[kkId].kepala || '') + ' (migrasi v7)'), alokasi: [{ bulan: b, jumlah: jumlah }], alokasiHutangLama: 0, kredit: 0, wilayah: 'rt', wilayahId: '', kasId: barisKas ? barisKas.id : '', ref: ref, batal: false, sumber: 'migrasi', dibuat: hariIni() });
        if (barisKas) barisKas.pembayaranId = pid;
        else d.logMigrasi.push('Migrasi v7: lunas ' + b + ' (' + kkId + ') tanpa baris kas pasangan; pembayaran dicatat dari nominal pengaturan, saldo tidak diubah.');
      });
    });
    d.versiKeuangan = 7;
    return d;
  }
  /* Pembantu migrasi v8: bekerja pada d langsung (bukan D global)
     mengikuti pola migrasiKeuanganV7, supaya cadangan JSON v7 yang
     dipulihkan lewat migrasi() ikut terkonversi jalur yang sama. */
  function dasarDariD(d, kk) {
    var mulaiWilayah = (d.pengaturan || {}).iuranMulai || bulanKey();
    var dibuat = kk.dibuat ? String(kk.dibuat).slice(0, 7) : '';
    return dibuat && dibuat > mulaiWilayah ? dibuat : mulaiWilayah;
  }
  function bulanMulaiLamaDariD(d, kk, dasar) {
    var eksplisit = kk.bulanMulai || (typeof kk.bulanNunggakAwal === 'string' ? kk.bulanNunggakAwal : '');
    if (bulanValidV7(eksplisit)) return String(eksplisit);
    var n = Number(kk.bulanNunggakAwal);
    if (isFinite(n) && n > 0) return geserBulan(dasar, -Math.floor(n));
    return dasar;
  }
  function nominalDariD(d, bulan) {
    var r = (d.riwayatNominal || []).slice().sort(function (a, b) { return String(a.berlaku).localeCompare(String(b.berlaku)); });
    var hasil = null;
    r.forEach(function (x) { if (String(x.berlaku) <= String(bulan)) hasil = x; });
    if (hasil) return Number(hasil.nominal) || 0;
    if (r.length) return Number(r[0].nominal) || 0;
    return Number((d.pengaturan || {}).iuran) || 0;
  }
  /* Migrasi v7 ke v8 sekali jalan, idempoten (9D v8): bulan pra-dasar
     (dari bulanMulaiKK lama sampai sebelum bulan dasar baru) menjadi
     hutang lama nominal dari riwayat nominal; alokasi pra-dasar dipindah
     ke alokasiHutangLama pada pembayaran yang sama (termasuk pembayaran
     batal supaya riwayat konsisten; yang batal tidak berpengaruh ke
     sisa). Jumlah/tanggal pembayaran dan baris kas tidak diubah, saldo
     kas sama persis. bulanMulai lebih akhir dari dasar tetap jadi bulan
     mulai (pra-dasar kosong, dilewati). Field lama tidak dihapus. */
  function migrasiKeuanganV8(d) {
    d.pembayaran = d.pembayaran || []; d.kk = d.kk || [];
    d.riwayatNominal = d.riwayatNominal || []; d.logMigrasi = d.logMigrasi || [];
    if (Number(d.versiKeuangan) >= 8) return d;
    d.kk.forEach(function (kk) {
      var dasar = dasarDariD(d, kk);
      var mulaiLama = bulanMulaiLamaDariD(d, kk, dasar);
      var pra = mulaiLama < dasar ? daftarBulanV7(mulaiLama, geserBulan(dasar, -1)) : [];
      if (!pra.length) return;
      /* Idempoten: KK yang sudah pernah dikonversi (keterangan migrasi
         terpasang) tidak ditambah hutang lamanya lagi, walau
         versiKeuangan hilang di perjalanan (mis. potret lama). */
      if (kk.hutangAwalKet === 'Tunggakan awal (migrasi dari isian bulan)') return;
      var nominalTotal = pra.reduce(function (s, b) { return s + nominalDariD(d, b); }, 0);
      var praSet = {};
      pra.forEach(function (b) { praSet[b] = true; });
      d.pembayaran.forEach(function (p) {
        if (p.kkId !== kk.id || p.jenis !== 'iuran') return;
        var jmlPra = (p.alokasi || []).filter(function (a) { return praSet[a.bulan]; }).reduce(function (s, a) { return s + (Number(a.jumlah) || 0); }, 0);
        if (jmlPra <= 0) return;
        p.alokasi = (p.alokasi || []).filter(function (a) { return !praSet[a.bulan]; });
        p.alokasiHutangLama = (Number(p.alokasiHutangLama) || 0) + jmlPra;
      });
      kk.hutangAwalNominal = Math.max(Math.floor(Number(kk.hutangAwalNominal) || 0), 0) + nominalTotal;
      if (!kk.hutangAwalKet) kk.hutangAwalKet = 'Tunggakan awal (migrasi dari isian bulan)';
      d.logMigrasi.push('Migrasi v8: tunggakan awal ' + kk.id + ' (' + pra.length + ' bulan pra-dasar ' + pra[0] + ' s.d. ' + pra[pra.length - 1] + ') dikonversi menjadi hutang lama Rp' + nominalTotal + '; alokasi pra-dasar dipindah ke alokasiHutangLama, jumlah/tanggal pembayaran dan saldo kas tidak diubah.');
    });
    d.kk.forEach(function (kk) {
      if (kk.hutangAwalNominal == null || !isFinite(Number(kk.hutangAwalNominal))) kk.hutangAwalNominal = 0;
      else kk.hutangAwalNominal = Math.max(Math.floor(Number(kk.hutangAwalNominal) || 0), 0);
      if (typeof kk.hutangAwalKet !== 'string') kk.hutangAwalKet = '';
    });
    d.pembayaran.forEach(function (p) {
      if (p.alokasiHutangLama == null || !isFinite(Number(p.alokasiHutangLama))) p.alokasiHutangLama = 0;
    });
    d.versiKeuangan = 8;
    return d;
  }
  /* === LOGIKA-MURNI-KEUANGAN-V7-AKHIR === */
  function namaRT() { var p = D.pengaturan; return 'RT ' + p.rt + ' / RW ' + p.rw; }
  /* T7.6: label buku RW untuk judul layar/laporan RW (PRD 6C: judul
     wajib menyebut wilayahnya agar buku RT dan RW tidak tertukar). */
  function namaRW() { return 'RW ' + D.pengaturan.rw; }
  function labelBuku(buku) { return buku === 'rw' ? namaRW() : namaRT(); }

  /* ========== 3. Tema (kontrak customizer Maliki Studio) ========== */
  var FONT = ['Plus Jakarta Sans', 'Inter', 'Poppins', 'DM Sans', 'Space Grotesk', 'Nunito'];
  var tampilan = {};
  try { tampilan = JSON.parse(localStorage.getItem(KUNCI_TAMPILAN) || '{}') || {}; } catch (x) { tampilan = {}; }
  function modeAktif(m) { if (m === 'auto' || !m) return matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'; return m; }
  function muatFont(f) {
    var nama = String(f || '').split(',')[0].replace(/["']/g, '').trim();
    if (FONT.indexOf(nama) < 0) return;
    var href = 'https://fonts.googleapis.com/css2?family=' + nama.replace(/ /g, '+') + ':wght@400;500;600;700;800&display=swap';
    var l = $('#fontTema'); if (l && l.getAttribute('href') !== href) l.setAttribute('href', href);
  }
  function terapkan(t) {
    t = t || {}; var r = document.documentElement.style;
    if (t.utama) r.setProperty('--tema-utama', t.utama);
    if (t.aksen) r.setProperty('--tema-aksen', t.aksen);
    if (t.radius != null && t.radius !== '') r.setProperty('--tema-radius', /px$/.test(String(t.radius)) ? t.radius : t.radius + 'px');
    if (t.font) { var nm = String(t.font).split(',')[0].replace(/["']/g, '').trim(); r.setProperty('--tema-font', '"' + nm + '", system-ui, sans-serif'); muatFont(nm); }
    if (t.mode) document.documentElement.setAttribute('data-mode', modeAktif(t.mode));
    if (t.nama) { window.TEMA.nama = t.nama; $$('[data-tema-nama]').forEach(function (el) { el.textContent = t.nama; }); }
    if (t.bagian) {
      var peta = { latar: ['--latar', '--tema-latar'], panel: ['--permukaan', '--tema-panel'], nav: ['--nav', '--tema-nav'], teks: ['--teks', '--tema-teks'] };
      Object.keys(peta).forEach(function (k) { var v = t.bagian[k]; if (v) { r.setProperty(peta[k][0], v); r.setProperty(peta[k][1], v); } else if (v === null) { r.removeProperty(peta[k][0]); r.removeProperty(peta[k][1]); } });
    }
    hitungTeksKontras();
    var meta = $('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--tema-utama').trim();
  }
  // Luminansi: pilih teks hitam/putih yang paling kontras di atas nav & tombol utama.
  function luminansi(c) { var x = hex(c); var v = [1, 3, 5].map(function (i) { var n = parseInt(x.substr(i, 2), 16) / 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function teksUntuk(c) { var L = luminansi(c); return (1.05 / (L + .05)) >= ((L + .05) / .05) ? '#ffffff' : '#111111'; }
  function hitungTeksKontras() {
    var r = document.documentElement.style, cs = getComputedStyle(document.documentElement);
    r.setProperty('--tema-utama-teks', teksUntuk(cs.getPropertyValue('--tema-utama').trim()));
    var nav = cs.getPropertyValue('--nav').trim();
    if (nav) r.setProperty('--tema-nav-teks', teksUntuk(nav));
  }
  // Tandai bagian untuk customizer (sorot & tap-untuk-pilih).
  function tandaiBagian(root) {
    root = root || document;
    $$('.kartu,.tabel-wadah,.anggota-baris,.langkah,.sapa-kartu', root).forEach(function (el) { el.setAttribute('data-bagian', 'panel'); });
    $$('.btn:not(.btn-garis):not(.btn-hapus):not(.btn-wa),.chip[aria-pressed="true"],.merek-logo,.pahlawan', root).forEach(function (el) { el.setAttribute('data-bagian', 'utama'); });
    $$('.lencana,.grafik,.tgl-blok,.batang,.cincin,.hitung-mundur', root).forEach(function (el) { el.setAttribute('data-bagian', 'aksen'); });
    $$('h1,h2,h3,p', root).forEach(function (el) { if (!el.closest('.pahlawan')) el.setAttribute('data-bagian', 'teks'); });
  }
  var NAMA_BAGIAN = { nav: 'Navigasi', latar: 'Latar', panel: 'Panel', utama: 'Warna utama', aksen: 'Aksen', teks: 'Teks' };
  var bagianSorot = null;
  function sorot(b) {
    bagianSorot = b || null;
    $$('[data-sorot]').forEach(function (el) { el.removeAttribute('data-sorot'); });
    $$('.label-sorot').forEach(function (el) { el.parentNode.removeChild(el); });
    if (!b) return;
    $$('[data-bagian="' + b + '"]').forEach(function (el, i) {
      el.setAttribute('data-sorot', '');
      if (i > 5) return;
      var k = el.getBoundingClientRect(); if (!k.width) return;
      var l = document.createElement('div'); l.className = 'label-sorot'; l.textContent = NAMA_BAGIAN[b] || b;
      l.style.left = (k.left + scrollX + 4) + 'px'; l.style.top = (k.top + scrollY + 4) + 'px'; document.body.appendChild(l);
    });
  }
  var modePilih = false, hoverEl = null;
  function bagianDari(el) { return el && el.closest ? el.closest('[data-bagian]') : null; }
  ['click', 'pointerdown', 'mousedown', 'submit', 'touchstart', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function (ev) {
      if (!modePilih) return;
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      if (t === 'click') { var x = bagianDari(ev.target); if (x && window.parent !== window) window.parent.postMessage({ tipe: 'bagian-dipilih', bagian: x.getAttribute('data-bagian') }, '*'); }
    }, { capture: true, passive: false });
  });
  document.addEventListener('mouseover', function (ev) {
    if (!modePilih) return; var x = bagianDari(ev.target);
    if (hoverEl && hoverEl !== x) hoverEl.removeAttribute('data-pilih-hover');
    hoverEl = x; if (x) x.setAttribute('data-pilih-hover', '');
  }, true);
  window.addEventListener('message', function (ev) {
    var d = ev.data; if (!d) return;
    if (d.tipe === 'tema') terapkan(d);
    if (d.tipe === 'sorot') sorot(d.bagian);
    if (d.tipe === 'mode-pilih') { modePilih = !!d.aktif; document.documentElement.classList.toggle('mode-pilih', modePilih); if (!modePilih && hoverEl) { hoverEl.removeAttribute('data-pilih-hover'); hoverEl = null; } }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if ((tampilan.mode || TEMA.mode) === 'auto') terapkan({ mode: 'auto' }); });
  function namaUsaha() { return tampilan.nama || window.TEMA.nama; }

  /* ========== 4. Router & kerangka ========== */
  /* Peran yang boleh buka tiap menu (Pekerja 3, PRD-v4 UI 4-7, 11).
     admin_rw halaman RW + Kelola Pengurus wilayah RW-nya (v6 T6.4) + Akun
     saya; pengurus 8 menu dasar + Akun saya; admin_rt + Kelola Pengurus +
     Log; superadmin semua. */
  /* T7.6 (PRD 5 L2-L4 + 6C): menu keuangan membawa buku pemiliknya
     ('rt'/'rw'). menuBoleh/menuUntuk menyaring buku menurut jenis
     wilayah sesi (jenisWilayahSesi): admin_rw + pengurus wilayah RW
     hanya buku RW; admin_rt + pengurus wilayah RT hanya buku RT;
     Superadmin mengikuti wilayah yang dipilih di pemilih wilayah.
     Menu tanpa buku (Warga, Info, dll.) tetap per peran seperti
     sebelumnya. */
  var MENU = [
    { id: 'ringkas', label: 'Ringkas', ikon: 'ringkas', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    { id: 'warga', label: 'Warga', ikon: 'warga', peran: ['superadmin', 'admin_rt', 'pengurus'] },
    { id: 'iuran', label: 'Iuran', ikon: 'iuran', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    /* T7.3 (Q2 terkunci 1 Des 2026): Report Tunggakan menu sendiri di
       panel RT, bukan tab di Iuran. Peran sama dengan Iuran (RT saja;
       admin_rw tidak melihat keuangan RT). */
    { id: 'tunggakan', label: 'Report Tunggakan', labelPendek: 'Tunggakan', ikon: 'iuran', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    /* T7.4 (RT-6, Q3 terkunci): Tarikan Lain hanya panel RT; admin_rw
       tidak melihat keuangan RT dan tidak punya tarikan per KK. */
    { id: 'tarikan', label: 'Tarikan Lain', labelPendek: 'Tarikan', ikon: 'dompet', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    { id: 'kas', label: 'Kas', ikon: 'kas', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    /* T7.5 (RT-8): Laporan Kas Utama RT menu sendiri di panel RT —
       satu buku uang RT urut tanggal + saldo berjalan + ekspor CSV
       berblok ringkasan (Q8). admin_rw tidak melihat keuangan RT. */
    { id: 'laporan', label: 'Laporan Kas', labelPendek: 'Laporan', ikon: 'kas', peran: ['superadmin', 'admin_rt', 'pengurus'], buku: 'rt' },
    /* T7.6 (RW-1/RW-2/RW-3): panel RW hanya kas RW — Ringkasan RW
       keuangan, Kas RW, Laporan Kas Utama RW. Tanpa Iuran, Report
       Tunggakan, Tarikan per KK (Q3), dan tanpa fitur setoran
       RT ke RW khusus (Q1): pembayaran RT ke RW bila ada dicatat
       sebagai kas biasa oleh bendahara masing-masing wilayah. */
    { id: 'ringkas-rw', label: 'Ringkasan RW', labelPendek: 'Ringkasan', ikon: 'ringkas', peran: ['superadmin', 'admin_rw', 'pengurus'], buku: 'rw' },
    { id: 'kas-rw', label: 'Kas RW', ikon: 'kas', peran: ['superadmin', 'admin_rw', 'pengurus'], buku: 'rw' },
    { id: 'laporan-rw', label: 'Laporan Kas RW', labelPendek: 'Laporan', ikon: 'kas', peran: ['superadmin', 'admin_rw', 'pengurus'], buku: 'rw' },
    { id: 'info', label: 'Info', ikon: 'info', peran: ['superadmin', 'admin_rt', 'pengurus'] },
    { id: 'usaha', label: 'Usaha', ikon: 'dompet', peran: ['superadmin', 'admin_rt', 'pengurus'] },
    { id: 'surat', label: 'Surat', ikon: 'surat', peran: ['superadmin', 'admin_rt', 'pengurus'] },
    /* T6.1.4: admin_rw ikut boleh membuka Pengaturan supaya Ketua RW bisa
       mengubah kartu awal wilayah RW-nya sendiri (ubah_wilayah server
       mengizinkan admin_rw hanya untuk baris RW-nya). Bagian kartu awal
       di halaman itu sendiri hanya tampil untuk admin_rt/admin_rw/
       superadmin; bagian lain tetap seperti sebelumnya. */
    { id: 'pengaturan', label: 'Pengaturan', ikon: 'atur', peran: ['superadmin', 'admin_rt', 'admin_rw', 'pengurus'] },
    { id: 'rw', label: 'Halaman RW', labelPendek: 'RW', ikon: 'rumah', peran: ['superadmin', 'admin_rw'] },
    { id: 'kelola-pengurus', label: 'Kelola Pengurus', labelPendek: 'Pengurus', ikon: 'warga', peran: ['superadmin', 'admin_rw', 'admin_rt'] },
    { id: 'kelola-wilayah', label: 'Kelola Wilayah', labelPendek: 'Wilayah', ikon: 'rumah', peran: ['superadmin'] },
    { id: 'daftar-periksa', label: 'Daftar Periksa', labelPendek: 'Periksa', ikon: 'cari', peran: ['superadmin'] },
    { id: 'log', label: 'Log Histori', labelPendek: 'Log', ikon: 'jam', peran: ['superadmin', 'admin_rt'] },
    /* v9 (PRD 21): Petunjuk Penggunaan — catatan cara pakai bendahara
       tinggal di panel. Tanpa buku RT/RW supaya tampil untuk sesi RT
       maupun RW; semua peran panel yang sudah login boleh buka.
       Halaman publik tidak punya menu/tautan ke sini. */
    { id: 'petunjuk', label: 'Petunjuk', ikon: 'buku', peran: ['superadmin', 'admin_rt', 'admin_rw', 'pengurus'] },
    { id: 'akun', label: 'Akun saya', ikon: 'jiwa', peran: ['superadmin', 'admin_rw', 'admin_rt', 'pengurus'] }
  ];
  function cariMenu(id) { return MENU.filter(function (m) { return m.id === id; })[0]; }
  /* T7.6: menu berbuku ('rt'/'rw') hanya untuk sesi berjenis wilayah
     sama. Jenis belum diketahui (daftar wilayah belum termuat /
     mode demo tanpa sesi) = belum disaring; render() memuat daftar
     wilayah sekali untuk pengurus/Superadmin lalu menggambar ulang. */
  function bukuBoleh(m) { var j = jenisWilayahSesi(); return !m.buku || !j || j === m.buku; }
  function menuBoleh(id, peran) { var m = cariMenu(id); return !!m && (!m.peran || m.peran.indexOf(peran) >= 0) && bukuBoleh(m); }
  function menuUntuk(peran) { return MENU.filter(function (m) { return (!peran || !m.peran || m.peran.indexOf(peran) >= 0) && bukuBoleh(m); }); }
  var JENIS_USAHA = ['Makanan & Minuman', 'Jasa', 'Produk / Barang', 'Lainnya'];
  var terbuka = DEMO || sessionStorage.getItem('website-rt-buka') === '1';
  var HAL = {};
  var halSebelum = '';

  /* ========== 4b. Auth Supabase — PIN & akun (bukan localStorage) ========== */
  /* Client Supabase KHUSUS auth: supabase.js tidak mengekspos client/RPC-nya
     dan berkas itu dilarang diubah, jadi app.js membuat client sendiri dari
     URL + anon key yang SAMA dengan supabase.js. Anon key bersifat publik
     (hanya lewat RLS/RPC; service_role tidak pernah ada di sini). Bila kunci
     dirotasi, samakan di kedua berkas. */
  var SB_URL = 'https://uoywhmhrlrvldigkhgfj.supabase.co';
  var SB_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVveXdobWhybHJ2bGRpZ2toZ2ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTUzMDIsImV4cCI6MjExMDk3MTMwMn0.qBcFzq8ZyYvw9P9v8-x3C_MyHw035-7iu-Do6j5D_LA';
  var sbKlien = null;
  function sb() {
    if (sbKlien) return sbKlien;
    if (DEMO) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    try { sbKlien = window.supabase.createClient(SB_URL, SB_ANON_KEY); } catch (x) { sbKlien = null; }
    return sbKlien;
  }
  function sbRpc(nama, param) {
    var c = sb();
    if (!c) return Promise.reject(new Error('offline'));
    return c.rpc(nama, param).then(function (r) {
      if (r.error) {
        /* Token ditolak server (mis. tulis_log tanpa sesi valid): sesi habis. */
        if (/token sesi tidak valid/i.test(r.error.message || '')) sesiHabis();
        throw new Error(r.error.message);
      }
      return r.data;
    });
  }
  /* Token sesi: HANYA di sessionStorage (objek sesi), tidak pernah di
     localStorage. Diterbitkan verifikasi_pin (64 hex, 8 jam), dikirim
     sebagai p_token pertama di semua RPC admin. */
  function tokenSesi() { var s = sesi(); return (s && s.token) || ''; }
  /* Tujuan sesudah sesi habis / gerbang panel (perbaikan v13): Superadmin
     ke pintu Super; pengurus ke halaman masuk terkunci slug wilayah
     sesinya (slug dari daftarWilayah bila termuat, fallback wilayah_id
     karena halaman masuk cocokkan slug ATAU id) supaya pengurus sah bisa
     masuk lagi tanpa ketik alamat; tanpa wilayah jelas ke petunjuk. */
  function tujuanMasukDariSesi(s) {
    if (!s) return '#/masuk';
    if (s.peran === 'superadmin') return '#/masuk-superadmin';
    if (!s.wilayah_id) return '#/masuk';
    var w = cariWilayah(s.wilayah_id);
    return '#/masuk?slug=' + encodeURIComponent(w ? (w.slug || w.id) : s.wilayah_id);
  }
  /* Sesi habis / token ditolak: ambil tujuan dari sesi lama SEBELUM sesi
     dibersihkan, lalu lempar ke tujuan itu. */
  function sesiHabis() {
    var sLama = sesi();
    if (sLama) {
      var tujuan = tujuanMasukDariSesi(sLama);
      tokenTervalidasiUntuk = '';
      simpanSesi(null); terbuka = false;
      try { sessionStorage.removeItem('website-rt-buka'); } catch (x) {}
      toast('Sesi habis, masuk lagi', 'bahaya');
      if (location.hash !== tujuan) location.hash = tujuan; else render();
    }
  }
  /* Validasi token sekali per muat halaman DAN tiap kali nilainya berubah
     (dipakai render() untuk rute panel): profil_pengurus kosong = token
     tidak dikenal / kadaluarsa. Gagal jaringan (reject) TIDAK membuat sesi
     habis — hanya hasil kosong. */
  var tokenTervalidasiUntuk = '';
  function cekToken() {
    var s = sesi();
    if (!s || !s.token) { sesiHabis(); return; }
    if (tokenTervalidasiUntuk === s.token) return;
    sbRpc('profil_pengurus', { p_token: s.token }).then(function (rows) {
      if ((rows || []).length) tokenTervalidasiUntuk = s.token;
      else sesiHabis();
    }).catch(function () { tokenTervalidasiUntuk = s.token; });
  }
  /* Sesi pengurus (sessionStorage, hilang bila tab ditutup): id, nama,
     jabatan, peran, wilayah_id, pin_sementara, token. 'website-rt-buka'
     lama tetap dipakai sebagai penanda panel terbuka. Token TIDAK PERNAH
     ditulis ke localStorage. */
  var KUNCI_SESI = 'website-rt-sesi';
  function sesi() {
    try { return JSON.parse(sessionStorage.getItem(KUNCI_SESI) || 'null'); } catch (x) { return null; }
  }
  function simpanSesi(s) {
    if (!s) { try { sessionStorage.removeItem(KUNCI_SESI); } catch (x) {} return; }
    try { sessionStorage.setItem(KUNCI_SESI, JSON.stringify(s)); } catch (x) {}
  }
  function keluarSesi() {
    /* Logout: hapus token di server dulu (fire-and-forget), baru sesi lokal. */
    var t = tokenSesi();
    if (t && !DEMO) sbRpc('keluar_sesi', { p_token: t }).catch(function () {});
    tokenTervalidasiUntuk = '';
    terbuka = false; simpanSesi(null);
    try { sessionStorage.removeItem('website-rt-buka'); } catch (x) {}
  }
  if (!DEMO && sesi()) terbuka = true;
  /* Catat log (fire-and-forget, tidak pernah menghambat UI). Tanda tangan
     BARU tulis_log(p_token, p_aksi, p_rincian, p_wilayah_target): wilayah +
     pelaku diambil server dari baris sesi, jadi tidak bisa dipalsukan dari
     browser. Parameter ketiga (wilayahTarget) opsional: diisi untuk aksi
     lintas wilayah (mis. Superadmin menyetujui pengurus wilayah lain) agar
     log tercatat di wilayah TARGET, bukan wilayah sesi; kosong = NULL =
     wilayah sesi. Tanpa token (mis. pendaftaran anon) log dilewati
     diam-diam. Dipakai juga untuk: persetujuan pendaftaran, reset PIN,
     ganti peran, dan tambah/ubah/hapus warga, iuran, kas, surat, info (F7). */
  function catatLog(aksi, rincian, wilayahTarget) {
    var t = tokenSesi(), c = sb();
    if (!t || !c) return;
    c.rpc('tulis_log', { p_token: t, p_aksi: aksi, p_rincian: rincian || '', p_wilayah_target: wilayahTarget || null })
      .then(function (r) {
        if (r.error) {
          if (/token sesi tidak valid/i.test(r.error.message || '')) sesiHabis();
          else console.warn('[log] ' + r.error.message);
        }
      })
      .catch(function (x) { console.warn('[log] ' + (x && x.message || x)); });
  }
  /* Daftar wilayah aktif (cache per sesi halaman). */
  var daftarWilayah = null;
  /* T7.6: penanda muat daftar wilayah sekali dari render() (jenis
     wilayah sesi pengurus/Superadmin); mencegah muat berulang. */
  var wilayahDiminta = false;
  function muatWilayah() {
    if (daftarWilayah) return Promise.resolve(daftarWilayah);
    var c = sb();
    if (!c) return Promise.reject(new Error('offline'));
    var kolom = 'id,jenis,nomor,kelurahan,kecamatan,kota,provinsi,ketua_nama,ketua_wa,ketua_email,rw_induk_id';
    var ambil = function (kol) {
      return c.from('wilayah').select(kol).eq('status', 'aktif').order('kelurahan').order('nomor');
    };
    var simpan = function (rows) {
      /* Baris lama (grandfather) slug-nya = id; bila kolom slug belum
         ada di server live, slug diisi dari id supaya label dan
         pencocokan slug tetap jalan. Kolom kartu awal v6.1
         (nama_lingkungan/deskripsi/gambar_url) dan rw_nomor_diminta
         diisi ''/null bila server live belum punya kolom itu, supaya
         pemetaan kartu awal selalu membaca string. */
      daftarWilayah = (rows || []).map(function (w) {
        if (!w.slug) w.slug = w.id;
        if (w.nama_lingkungan == null) w.nama_lingkungan = '';
        if (w.deskripsi == null) w.deskripsi = '';
        if (w.gambar_url == null) w.gambar_url = '';
        if (w.rw_nomor_diminta === undefined) w.rw_nomor_diminta = null;
        return w;
      });
      return daftarWilayah;
    };
    /* Kolom slug (v6) + kartu awal (v6.1) diminta lebih dulu; bila
       migrasi belum diterapkan ke server live, permintaan itu gagal —
       ulangi bertahap tanpa kolom baru supaya halaman masuk dan hero
       publik tidak ikut rusak (fallback pengaturan lokal). */
    return ambil(kolom + ',slug,nama_lingkungan,deskripsi,gambar_url,rw_nomor_diminta').then(function (r) {
      if (!r.error) return simpan(r.data);
      return ambil(kolom + ',slug').then(function (r2) {
        if (!r2.error) return simpan(r2.data);
        return ambil(kolom).then(function (r3) {
          if (r3.error) throw new Error(r3.error.message);
          return simpan(r3.data);
        });
      });
    });
  }
  function labelWilayah(w) {
    if (!w) return '-';
    /* Kecamatan + slug ikut tampil supaya RW/RT bernomor sama di
       kecamatan berbeda tidak tertukar (PRD UI 1, T6.3). */
    var t = (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + (w.kelurahan ? ' — Kel. ' + w.kelurahan : '') + (w.kecamatan ? ', Kec. ' + w.kecamatan : '');
    var slug = w.slug || w.id;
    if (slug) t += ' · ' + slug;
    return t;
  }
  /* Label pendek untuk select wilayah TERKUNCI (perbaikan v13): RT/RW +
     kelurahan saja supaya muat di layar 320; label lengkap (kecamatan +
     slug) ditampilkan sebagai teks kecil di bawah select terkunci. */
  function labelWilayahPendek(w) {
    if (!w) return '-';
    return (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + (w.kelurahan ? ' — Kel. ' + w.kelurahan : '');
  }
  /* Opsi dropdown KESATUAN (penajaman Masdan 5 Des 2026 08:53): dari
     wilayah awal hasil slug, tentukan RW induk kesatuan (w0 RW -> dirinya;
     w0 RT -> RW induknya bila ketemu), lalu opsi = RW itu + semua RT
     dengan rw_induk_id sama, urut RW dulu lalu RT nomor naik. RT yatim
     (RW induk tidak ketemu) hanya dirinya sendiri. Bukan semua wilayah
     web, bukan hanya 1 wilayah bila kesatuan punya lebih dari 1. */
  function opsiKesatuan(w0) {
    if (!w0) return [];
    var root = w0.jenis === 'rw' ? w0 : (w0.rw_induk_id ? cariWilayah(w0.rw_induk_id) : null);
    if (!root) return [w0];
    var rtList = (daftarWilayah || []).filter(function (x) { return x.jenis === 'rt' && x.rw_induk_id === root.id; })
      .sort(function (a, b) { return (parseInt(a.nomor, 10) || 0) - (parseInt(b.nomor, 10) || 0); });
    return [root].concat(rtList);
  }
  /* Isi select wilayah halaman auth dengan opsi kesatuan: pilihan awal
     w0; lebih dari 1 opsi -> select enabled + pencarian select (select
     hanya berisi kesatuan itu); 1 opsi -> disabled. Label pendek per
     opsi; keterangan lengkap diperbarui handler 'change' tiap halaman. */
  function isiSelectKesatuan(sel, w0) {
    var opsi = opsiKesatuan(w0);
    sel.innerHTML = opsi.map(function (w) {
      return '<option value="' + e(w.id) + '"' + (w.id === w0.id ? ' selected' : '') + '>' + e(labelWilayahPendek(w)) + '</option>';
    }).join('');
    sel.value = w0.id;
    sel.disabled = opsi.length <= 1;
    if (opsi.length > 1) { pasangPencarianSelect(sel); catatOpsiPenuh(sel); }
  }
  function cariWilayah(id) { return (daftarWilayah || []).filter(function (w) { return w.id === id; })[0]; }
  function opsiWilayah(pilih) {
    return '<option value="">— Pilih wilayah —</option>' + (daftarWilayah || []).map(function (w) {
      return '<option value="' + e(w.id) + '"' + (w.id === pilih ? ' selected' : '') + '>' + e(labelWilayah(w)) + '</option>';
    }).join('');
  }
  /* --- Kartu awal wilayah (T6.1.4): wilayah halaman publik + kompres +
     unggah gambar. Halaman publik (#/) adalah halaman RT lokal: wilayah
     servernya dicocokkan dari D.pengaturan (nomor RT + kelurahan, lalu
     nomor RW induk bila ada) terhadap daftarWilayah yang sudah dimuat;
     bila URL membawa slug kesatuan (?rw=<slug> / ?slug=<slug>, pola yang
     sama dengan halaman masuk), slug itu yang dipakai. Bila tidak ketemu
     (server belum termuat/gagal), hero memakai pengaturan lokal seperti
     sebelumnya — halaman tidak pernah kosong. --- */
  function slugPublikDariUrl() {
    var h = location.hash || '';
    var m = h.match(/[?&](?:rw|slug)=([^&]+)/);
    if (m) { try { return decodeURIComponent(m[1]); } catch (x) { return m[1]; } }
    return '';
  }
  /* Slug halaman sekarang untuk tombol Pengurus (perbaikan v13): query
     ?slug=/?rw= atau segmen #/rw/<slug> halaman RW publik. Dipisah dari
     slugPublikDariUrl supaya sumber data halaman publik/RW (wilayahPublik-
     Sinkron, muat publik, perkenalan) tetap perilaku lama. */
  function slugHalamanSekarang() {
    var slug = slugPublikDariUrl();
    if (slug) return slug;
    var seg = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/');
    if (seg[0] === 'rw' && seg[1]) { try { return decodeURIComponent(seg[1]); } catch (x) { return seg[1]; } }
    return '';
  }
  /* Slug untuk halaman auth (masuk / lupa-pin): slug halaman sekarang
     (query atau segmen #/rw/) atau segmen #/masuk/<slug> / #/lupa-pin/<slug>. */
  function slugAuthDariUrl() {
    var slug = slugHalamanSekarang();
    if (slug) return slug;
    var seg = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/');
    if ((seg[0] === 'masuk' || seg[0] === 'lupa-pin') && seg[1]) { try { return decodeURIComponent(seg[1]); } catch (x) { return seg[1]; } }
    return '';
  }
  function wilayahPublikSinkron() {
    var slug = slugPublikDariUrl();
    if (slug) {
      var dariSlug = (daftarWilayah || []).filter(function (w) { return w.slug === slug || w.id === slug; })[0];
      if (dariSlug) return dariSlug;
    }
    var p = D.pengaturan || {};
    var calon = (daftarWilayah || []).filter(function (w) {
      return w.jenis === 'rt' && String(w.nomor || '') === String(p.rt || '') &&
        String(w.kelurahan || '').toLowerCase() === String(p.kelurahan || '').toLowerCase();
    });
    if (calon.length <= 1) return calon[0] || null;
    var cocokRw = calon.filter(function (w) {
      var induk = cariWilayah(w.rw_induk_id);
      return induk && String(induk.nomor || '') === String(p.rw || '');
    });
    return cocokRw[0] || calon[0];
  }
  function cadanganKartuLokal() {
    var p = D.pengaturan || {};
    return {
      rt: p.rt || '', rw: p.rw || '', kelurahan: p.kelurahan || '', kecamatan: p.kecamatan || '',
      slogan: 'Pengumuman, jadwal kegiatan, dan kontak pengurus, semuanya di satu papan.',
      gambar: G.hero || ''
    };
  }
  function kartuAwalSekarang() {
    var w = wilayahPublikSinkron();
    var induk = w && w.rw_induk_id ? cariWilayah(w.rw_induk_id) : null;
    return petaKartuAwal(w, induk, cadanganKartuLokal());
  }
  /* Kartu wilayah satu kesatuan (PRD-v10 bab 23B): di halaman utama
     publik tiap wilayah tampil kartu RW induk + kartu semua RT aktif
     dalam satu kesatuan yang sama (rw_induk_id sama; halaman RW =
     RW itu sendiri + RT di bawahnya). Data dari daftarWilayah yang
     hanya memuat wilayah aktif. Klik kartu RT membuka halaman publik
     RT itu lewat ?slug= (pola slugPublikDariUrl); kartu RW membuka
     halaman RW kesatuan #/rw/<slug>. RT yatim (belum punya RW induk)
     tampil kartunya sendiri saja. Bila daftar wilayah belum termuat,
     bagian ini kosong dan halaman publik tetap tampil seperti biasa. */
  function htmlKartuKesatuan() {
    var w = wilayahPublikSinkron();
    if (!w || !daftarWilayah) return '';
    var rwId = w.jenis === 'rw' ? w.id : (w.rw_induk_id || null);
    var rw = rwId ? cariWilayah(rwId) : null;
    var rtList = rw
      ? daftarWilayah.filter(function (x) { return x.jenis === 'rt' && x.rw_induk_id === rw.id; })
        .sort(function (a, b) { return (parseInt(a.nomor, 10) || 0) - (parseInt(b.nomor, 10) || 0); })
      : [w];
    var daftar = (rw ? [rw] : []).concat(rtList);
    if (!daftar.length) return '';
    var kartuWil = function (x) {
      var slug = x.slug || x.id;
      var nama = teksKartu(x.nama_lingkungan) || ((x.jenis === 'rw' ? 'RW ' : 'RT ') + x.nomor + (x.kelurahan ? ' \u2014 Kel. ' + x.kelurahan : ''));
      var lokasi = [x.kecamatan ? 'Kec. ' + x.kecamatan : '', x.kota || ''].filter(Boolean).join(', ');
      var tautan = x.jenis === 'rw' ? '#/rw/' + slug : '#/?slug=' + slug;
      var ini = x.id === w.id;
      return '<article class="kartu info-kartu"><div style="flex:1;min-width:0">' +
        '<div class="baris-aksi" style="margin-bottom:4px"><span class="lencana">' + (x.jenis === 'rw' ? 'RW' : 'RT') + '</span>' +
        (ini ? '<span class="lencana aksen">Wilayah ini</span>' : '') + '</div>' +
        '<h3>' + e(nama) + '</h3>' +
        '<p>Ketua: ' + e(x.ketua_nama || 'Belum diisi') + '</p>' +
        (lokasi ? '<p style="color:var(--redup);font-size:13px">' + e(lokasi) + '</p>' : '') +
        '<p style="color:var(--redup);font-size:13px">Alamat web: ' + e(slug) + '</p>' +
        '<div class="baris-aksi" style="margin-top:12px"><a class="btn btn-garis btn-kecil" href="' + e(tautan) + '"' + (ini ? ' aria-current="page"' : '') + '>' + (x.jenis === 'rw' ? 'Buka halaman RW' : 'Buka halaman RT') + '</a></div>' +
        '</div></article>';
    };
    return '<section aria-labelledby="judulKesatuan"><div class="judul-baris"><h2 id="judulKesatuan">Wilayah satu kesatuan</h2><span class="judul-sub">' + daftar.length + ' wilayah dalam satu kesatuan yang sama</span></div>' +
      '<div class="grid grid-2 stagger" style="align-items:start">' + daftar.map(kartuWil).join('') + '</div></section>';
  }
  function gambarKartuKesatuan() {
    var el = document.getElementById('kartuKesatuan');
    if (el) { el.innerHTML = htmlKartuKesatuan(); stagger(el); }
  }
  /* Kompres gambar di browser: kecilkan maks lebar 1600px (rasio dijaga)
     lewat canvas, hasil JPEG 0.8. Mengembalikan Promise
     {blob, lebar, tinggi, ukuran}. Gagal = reject dengan pesan jelas. */
  function kompresGambar(berkas) {
    var cek = validasiBerkasGambar(berkas);
    if (!cek.ok) return Promise.reject(new Error(cek.pesan));
    var buatDariBitmap = function (bitmap, lebarAsal, tinggiAsal) {
      var dim = hitungDimensiKompres(lebarAsal, tinggiAsal, MAKS_LEBAR_KOMPRES);
      if (!dim.lebar || !dim.tinggi) throw new Error('Ukuran gambar tidak terbaca. Coba gambar lain.');
      var kanvas = document.createElement('canvas');
      kanvas.width = dim.lebar; kanvas.height = dim.tinggi;
      var ctx = kanvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, dim.lebar, dim.tinggi);
      ctx.drawImage(bitmap, 0, 0, dim.lebar, dim.tinggi);
      return new Promise(function (selesai, gagal) {
        if (kanvas.toBlob) {
          kanvas.toBlob(function (blob) {
            if (!blob) { gagal(new Error('Kompres gambar gagal. Coba gambar lain.')); return; }
            selesai({ blob: blob, lebar: dim.lebar, tinggi: dim.tinggi, ukuran: blob.size });
          }, 'image/jpeg', KUALITAS_JPEG_KOMPRES);
        } else {
          try {
            var dataUrl = kanvas.toDataURL('image/jpeg', KUALITAS_JPEG_KOMPRES);
            var biner = atob(dataUrl.split(',')[1] || '');
            var bytes = new Uint8Array(biner.length);
            for (var i = 0; i < biner.length; i++) bytes[i] = biner.charCodeAt(i);
            var blob2 = new Blob([bytes], { type: 'image/jpeg' });
            selesai({ blob: blob2, lebar: dim.lebar, tinggi: dim.tinggi, ukuran: blob2.size });
          } catch (x) { gagal(new Error('Kompres gambar gagal. Coba gambar lain.')); }
        }
      });
    };
    if (window.createImageBitmap) {
      return createImageBitmap(berkas).then(function (bitmap) {
        return buatDariBitmap(bitmap, bitmap.width, bitmap.height).then(function (hasil) {
          if (bitmap.close) bitmap.close();
          return hasil;
        }, function (x) { if (bitmap.close) bitmap.close(); throw x; });
      }).catch(function () { return kompresGambarLewatImg(berkas, buatDariBitmap); });
    }
    return kompresGambarLewatImg(berkas, buatDariBitmap);
  }
  function kompresGambarLewatImg(berkas, buatDariBitmap) {
    return new Promise(function (selesai, gagal) {
      var url = URL.createObjectURL(berkas);
      var img = new Image();
      img.onload = function () {
        buatDariBitmap(img, img.naturalWidth, img.naturalHeight).then(function (hasil) {
          URL.revokeObjectURL(url); selesai(hasil);
        }, function (x) { URL.revokeObjectURL(url); gagal(x); });
      };
      img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Gambar tidak bisa dibaca. Coba berkas gambar lain.')); };
      img.src = url;
    });
  }
  /* Unggah gambar terkompres ke bucket rtrw-foto (folder per slug, nama
     berkas baru tiap unggah) memakai client Supabase app.js (sb()) —
     BUKAN client supabase.js yang kuncinya masih placeholder. Policy
     insert anon + batas 2MB ada di migrasi-v6.1.sql tetapi BELUM
     diterapkan ke live: penolakan storage diteruskan sebagai Error
     berpesan jelas supaya pemanggil bisa menawarkan lanjut tanpa
     gambar, bukan menggagalkan simpan lain diam-diam. */
  function unggahGambarWilayah(slug, blob) {
    var c = sb();
    if (!c) return Promise.reject(new Error('Tidak bisa terhubung ke server untuk mengunggah gambar.'));
    if (!blob) return Promise.reject(new Error('Tidak ada gambar yang dipilih.'));
    var jalur = namaBerkasUpload(slug, Date.now().toString(36), Math.random().toString(36).slice(2, 8));
    return c.storage.from('rtrw-foto').upload(jalur, blob, { contentType: 'image/jpeg', upsert: false }).then(function (r) {
      if (r.error) throw new Error('Unggah gambar ditolak server: ' + (r.error.message || 'gagal') + '.');
      var pub = c.storage.from('rtrw-foto').getPublicUrl(jalur);
      var url = pub && pub.data && pub.data.publicUrl;
      if (!url) throw new Error('Unggah gambar selesai tetapi alamat gambar tidak terbaca.');
      return url;
    });
  }
  /* HTML + pemasangan pemilih gambar yang dipakai 3 tempat (formulir
     daftar wilayah, Pengaturan, form Ubah Wilayah). urlSekarang =
     gambar yang sudah tersimpan (pratinjau awal, boleh ''). Keadaan
     terkompres disimpan di elemen input (input._kompres) supaya tiap
     formulir membaca hasil kompresnya sendiri tanpa variabel global. */
  function htmlPilihGambar(id, urlSekarang) {
    return '<div class="bidang"><label for="' + id + '">Gambar kartu awal (opsional)</label>' +
      '<input id="' + id + '" type="file" accept="image/*">' +
      '<small>Gambar dikompres otomatis (maks lebar 1600px, JPEG). Berkas awal maks 10 MB.</small>' +
      '<div id="' + id + 'Pratinjau" class="pratinjau-gambar">' +
      (urlSekarang ? '<img src="' + e(urlSekarang) + '" alt="Gambar kartu awal sekarang" onerror="this.remove()"><p>Gambar sekarang. Pilih berkas baru untuk mengganti.</p>' : '') +
      '</div><p id="' + id + 'Galat" role="alert" style="color:var(--bahaya);font-weight:700;margin:6px 0 0"></p></div>';
  }
  function pasangPilihGambar(id, akar) {
    var input = document.getElementById(id);
    if (!input) return;
    input._kompres = null;
    input.addEventListener('change', function () {
      var wadah = document.getElementById(id + 'Pratinjau'), galat = document.getElementById(id + 'Galat');
      input._kompres = null;
      if (galat) galat.textContent = '';
      var berkas = input.files && input.files[0];
      if (!berkas) return;
      if (wadah) wadah.innerHTML = '<p>Mengompres gambar…</p>';
      kompresGambar(berkas).then(function (hasil) {
        if (!document.contains(input)) return;
        input._kompres = hasil;
        var url = URL.createObjectURL(hasil.blob);
        if (wadah) wadah.innerHTML = '<img src="' + url + '" alt="Pratinjau gambar kartu awal"><p>Siap dikirim: ' + e(formatUkuranKB(hasil.ukuran)) + ' · ' + hasil.lebar + '×' + hasil.tinggi + 'px</p>';
      }).catch(function (x) {
        if (!document.contains(input)) return;
        input.value = '';
        if (wadah) wadah.innerHTML = '';
        if (galat) galat.textContent = (x && x.message) || 'Gambar tidak bisa diproses. Coba berkas lain.';
      });
    });
  }
  function kompresDariInput(id) {
    var input = document.getElementById(id);
    return input ? (input._kompres || null) : null;
  }
  /* Pencarian di dalam select wilayah: simpan opsi penuh sekali, saring
     dari salinan itu saat mengetik. Dipasang di: masuk, lupa-pin,
     daftar-wilayah, pilih wilayah, saring log, ubah wilayah. */
  function catatOpsiPenuh(sel) {
    if (!sel) return;
    sel._opsiPenuh = Array.prototype.map.call(sel.options, function (o) {
      return { v: o.value, t: o.textContent, sel: o.selected, dis: o.disabled };
    });
  }
  function pasangPencarianSelect(sel, labelCari) {
    if (!sel || sel._cariDipasang) return;
    sel._cariDipasang = true;
    var label = labelCari || 'Cari wilayah';
    var wadah = document.createElement('div');
    wadah.className = 'cari cari-wilayah';
    wadah.innerHTML = '<input type="search" placeholder="' + e(label) + '…" aria-label="' + e(label) + '">';
    sel.parentNode.insertBefore(wadah, sel);
    wadah.querySelector('input').addEventListener('input', function () {
      var q = this.value.trim().toLowerCase(), nilai = sel.value;
      var semua = sel._opsiPenuh || [];
      var cocok = !q ? semua.slice() : semua.filter(function (o) { return o.t.toLowerCase().indexOf(q) >= 0; });
      if (!cocok.length) { sel.innerHTML = '<option value="" disabled>' + (labelCari ? 'Tidak ada yang cocok' : 'Tidak ada wilayah yang cocok') + '</option>'; return; }
      /* Hasil cocok selalu paling atas, diurutkan dari yang paling mirip:
         label yang awalannya sama dengan kata cari dulu, baru yang sekadar
         mengandung kata cari. Pilihan lama TIDAK disisipkan lagi di atas
         hasil saringan (perbaikan TEMUAN-PENCARIAN-V6 bagian G: cari
         "rw 12" harus menampilkan RW 12 di urutan pertama, bukan RT 07
         yang sedang terpilih). */
      if (q) cocok.sort(function (a, b) {
        var pa = a.t.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        var pb = b.t.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        return pa - pb;
      });
      sel.innerHTML = cocok.map(function (o) {
        return '<option value="' + e(o.v) + '"' + (o.sel ? ' selected' : '') + (o.dis ? ' disabled' : '') + '>' + e(o.t) + '</option>';
      }).join('');
      if (nilai && cocok.some(function (o) { return o.v === nilai; })) sel.value = nilai;
      /* Auto-pilih (batch butir 2, PRD UI 1 langkah 3): saringan tinggal
         1 wilayah nyata → langsung terpilih dan 'change' dipicu supaya
         daftar nama wilayah itu langsung dimuat. Hanya saat mengetik
         (q terisi). Pembandingnya nilai SEBELUM saringan (nilai): sesudah
         innerHTML diganti, browser sendiri memilih satu-satunya opsi
         yang tersisa, jadi sel.value sudah sama walau 'change' belum
         pernah dipicu. */
      if (q) {
        var nyata = cocok.filter(function (o) { return o.v; });
        if (nyata.length === 1 && nilai !== nyata[0].v) {
          sel.value = nyata[0].v;
          sel.dispatchEvent(new Event('change'));
        }
      }
    });
  }
  /* === LOGIKA-MURNI-PENCARIAN-MULAI (tanpa DOM; diuji
     qc-shot/uji-v61-cari-mock.js dengan mengekstrak blok ini) ===
     T6.1.3: saringan teks untuk semua daftar yang belum punya pencarian
     (TEMUAN-PENCARIAN-V6 bagian B + C). Pola sama dengan Warga/Usaha:
     cocok sebagian, tidak peduli huruf besar-kecil, q kosong = semua. */
  function cocokCari(bagian, q) {
    var qn = String(q || '').trim().toLowerCase();
    if (!qn) return true;
    return (bagian || []).join(' ').toLowerCase().indexOf(qn) >= 0;
  }
  function saringDaftarIuran(daftar, q) {
    return (daftar || []).filter(function (k) { return cocokCari([k.kepala], q); });
  }
  function saringDaftarKas(daftar, q) {
    return (daftar || []).filter(function (x) { return cocokCari([x.ket, x.kategori], q); });
  }
  function saringDaftarKelolaPengurus(daftar, q) {
    return (daftar || []).filter(function (p) { return cocokCari([p.nama, p.jabatan], q); });
  }
  function saringDaftarPeriksa(daftar, q) {
    return (daftar || []).filter(function (p) {
      return cocokCari([p.rt_nomor, p.rw_nomor, p.rt_kelurahan, p.rw_kelurahan, p.rt_kecamatan, p.rw_kecamatan, p.rt_slug, p.rw_slug], q);
    });
  }
  function saringDaftarRt(daftar, q) {
    return (daftar || []).filter(function (w) {
      return cocokCari([w.nomor, 'rt ' + (w.nomor || ''), w.slug || w.id, w.ketua_nama], q);
    });
  }
  function saringDaftarInfo(daftar, q) {
    return (daftar || []).filter(function (i) { return cocokCari([i.judul], q); });
  }
  function saringDaftarUsahaPanel(daftar, q) {
    return (daftar || []).filter(function (u) { return cocokCari([u.nama, u.pemilik, u.jenis], q); });
  }
  function saringDaftarSurat(daftar, q) {
    return (daftar || []).filter(function (s) { return cocokCari([s.nama, s.no, s.keperluan], q); });
  }
  function saringDaftarLog(daftar, q) {
    return (daftar || []).filter(function (l) { return cocokCari([l.pelaku_nama, l.pelaku_peran, l.aksi, l.rincian, l.wilayah_id], q); });
  }
  function cocokBarisPengurusLokal(p, q) { return cocokCari([p.nama, p.jabatan], q); }
  function cocokBarisTelp(t, q) { return cocokCari([t.nama, t.nomor, t.ket], q); }
  /* === LOGIKA-MURNI-PENCARIAN-AKHIR === */
  /* === LOGIKA-MURNI-KARTU-AWAL-MULAI (tanpa DOM; diuji
     qc-shot/uji-v61-kartu-mock.js dengan mengekstrak blok ini) ===
     T6.1.4: pemetaan baris wilayah (kolom pendaftaran v6.1) menjadi teks
     kartu awal/hero. Semua isian boleh kosong: nama kosong jatuh ke
     "RT 07 · RW 13" (RT, memakai nomor RW induk) atau "RW 13" (RW);
     deskripsi kosong jatuh ke slogan bawaan; gambar kosong jatuh ke
     gambar cadangan lokal ('' berarti pemanggil menampilkan ilustrasi
     kampung bawaan). Bila baris wilayah tidak ada sama sekali (server
     belum termuat/gagal), seluruhnya memakai cadangan pengaturan lokal
     supaya halaman tidak pernah kosong. */
  function teksKartu(v) { return String(v == null ? '' : v).trim(); }
  function petaKartuAwal(wilayah, indukRw, cadangan) {
    var cad = cadangan || {};
    var w = wilayah || null;
    var jenis = w ? (w.jenis === 'rw' ? 'rw' : 'rt') : 'rt';
    var nomor = teksKartu(w ? w.nomor : cad.rt);
    var kelurahan = teksKartu(w ? w.kelurahan : cad.kelurahan);
    var kecamatan = teksKartu(w ? w.kecamatan : cad.kecamatan);
    var nomorRw = '';
    if (jenis === 'rw') nomorRw = nomor;
    else if (indukRw && teksKartu(indukRw.nomor)) nomorRw = teksKartu(indukRw.nomor);
    else if (w && teksKartu(w.rw_nomor_diminta)) nomorRw = teksKartu(w.rw_nomor_diminta);
    else nomorRw = teksKartu(cad.rw);
    var labelKecil = '';
    if (jenis === 'rw') labelKecil = nomor ? 'RW ' + nomor : '';
    else labelKecil = (nomor ? 'RT ' + nomor : '') + (nomor && nomorRw ? ' · RW ' + nomorRw : '');
    if (kelurahan) labelKecil += (labelKecil ? ' · Kel. ' : 'Kel. ') + kelurahan;
    if (kecamatan) labelKecil += (labelKecil ? ' · Kec. ' : 'Kec. ') + kecamatan;
    var namaServer = teksKartu(w ? w.nama_lingkungan : '');
    var nama = namaServer || (jenis === 'rw'
      ? (nomor ? 'RW ' + nomor : 'RW')
      : ((nomor ? 'RT ' + nomor : 'RT') + (nomorRw ? ' · RW ' + nomorRw : '')));
    var deskripsiServer = teksKartu(w ? w.deskripsi : '');
    var gambarServer = teksKartu(w ? w.gambar_url : '');
    return {
      labelKecil: labelKecil,
      nama: nama,
      deskripsi: deskripsiServer || teksKartu(cad.slogan),
      deskripsiDariServer: !!deskripsiServer,
      gambarUrl: gambarServer || teksKartu(cad.gambar),
      gambarDariServer: !!gambarServer,
      dariServer: !!w
    };
  }
  /* === LOGIKA-MURNI-KARTU-AWAL-AKHIR === */
  /* === LOGIKA-MURNI-KOMPRES-MULAI (tanpa DOM; diuji
     qc-shot/uji-v61-kartu-mock.js dengan mengekstrak blok ini) ===
     T6.1.4: perhitungan kompres gambar kartu awal. Hanya berkas gambar
     yang diterima, berkas awal di atas 10 MB ditolak, lebar hasil maks
     1600px dengan rasio dijaga (tidak pernah memperbesar), hasil JPEG
     kualitas 0.8 di fungsi DOM kompresGambar(). */
  var MAKS_LEBAR_KOMPRES = 1600;
  var KUALITAS_JPEG_KOMPRES = 0.8;
  var MAKS_BERKAS_AWAL = 10 * 1024 * 1024;
  function validasiBerkasGambar(berkas) {
    if (!berkas) return { ok: false, pesan: 'Pilih berkas gambar dulu.' };
    var tipe = String(berkas.type || '');
    if (tipe.indexOf('image/') !== 0) return { ok: false, pesan: 'Berkas harus berupa gambar (JPG, PNG, WebP, atau GIF).' };
    if (Number(berkas.size) > MAKS_BERKAS_AWAL) return { ok: false, pesan: 'Berkas terlalu besar (maks 10 MB). Pilih gambar yang lebih kecil.' };
    return { ok: true, pesan: '' };
  }
  function hitungDimensiKompres(lebar, tinggi, maksLebar) {
    var l = Math.round(Number(lebar) || 0), t = Math.round(Number(tinggi) || 0), m = Math.round(Number(maksLebar) || 0);
    if (l <= 0 || t <= 0) return { lebar: 0, tinggi: 0 };
    if (m <= 0 || l <= m) return { lebar: l, tinggi: t };
    return { lebar: m, tinggi: Math.max(1, Math.round(t * m / l)) };
  }
  function formatUkuranKB(bytes) {
    var b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    var kb = b / 1024;
    return (kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB');
  }
  function namaBerkasUpload(slug, waktu, acak) {
    var folder = String(slug == null ? '' : slug).trim().replace(/[^a-z0-9\-]/gi, '-').replace(/^-+|-+$/g, '') || 'wilayah';
    return folder + '/' + String(waktu) + '-' + String(acak) + '.jpg';
  }
  /* === LOGIKA-MURNI-KOMPRES-AKHIR === */
  /* Format pesan Lupa PIN (disetujui Masdan 24 Nov 2026): buka wa.me gratis
     dari WA masing-masing, BUKAN WA Business API. */
  function pesanLupaPinSuperadmin(nama, jabatan, w) {
    var mana = (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor;
    return 'Halo Masdan, saya ' + nama + ' (' + jabatan + ') ' + mana + ' lupa PIN panel pengurus. Mohon reset PIN saya. Terima kasih.';
  }
  function pesanLupaPin(nama, jabatan, w) {
    var mana = (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor;
    var sapa = w.jenis === 'rw' ? 'Halo Pak/Bu RW' : 'Halo Pak RT';
    return sapa + ', saya ' + nama + ' (' + jabatan + ') ' + mana + ' lupa PIN panel pengurus. Mohon reset PIN saya. Terima kasih.';
  }
  /* Teks WA pengajuan wilayah (v5): RT ke Ketua RW induk, RW ke Masdan.
     Bila RT tidak punya RW induk, penyetujunya Superadmin — sapa Masdan. */
  function pesanPengajuanWilayah(jenis, namaKetua, nomor, kelurahan, namaKetuaRW) {
    if (jenis === 'rw') return 'Halo Masdan, saya ' + namaKetua + ' mengajukan RW ' + nomor + ' Kel. ' + kelurahan + ' sebagai Ketua RW. Mohon persetujuan di panel Website RT/RW. Terima kasih.';
    return 'Halo ' + namaKetuaRW + ', saya ' + namaKetua + ' mengajukan RT ' + nomor + ' Kel. ' + kelurahan + ' sebagai Ketua RT. Mohon verifikasi di panel Website RT/RW. Terima kasih.';
  }

  function rute() {
    var h = location.hash.replace(/^#\/?/, '');
    /* Query di hash (mis. #/masuk?rw=<slug>, link kesatuan PRD UI 1)
       dibuang sebelum dipecah supaya halamannya tetap dikenali;
       slug-nya dibaca sendiri oleh halaman yang membutuhkannya. */
    var posQ = h.indexOf('?');
    if (posQ >= 0) h = h.slice(0, posQ);
    var bag = h.split('/');
    if (bag[0] === 'usaha') return { hal: 'usaha' };
    /* Route publik kesatuan (PRD 5A/7A): #/rw/<slug>. Arg adalah slug
       publik (bukan id internal); diterjemahkan ke id di halaman RW
       lewat RPC wilayah_dari_slug dengan fallback id lama. */
    if (bag[0] === 'rw') { var slugRw = bag[1] || ''; try { slugRw = decodeURIComponent(slugRw); } catch (x) {} return { hal: 'rw-publik', arg: slugRw }; }
    if (bag[0] === 'masuk' || bag[0] === 'masuk-superadmin' || bag[0] === 'daftar-wilayah' || bag[0] === 'disclaimer' || bag[0] === 'lupa-pin' || bag[0] === 'daftar-usaha' || bag[0] === 'tambah-link-usaha') return { hal: bag[0] };
    /* Halaman perkenalan (PRD v10 bab 22): alamat utama tanpa slug
       (hash kosong / #/) membuka perkenalan; slug wilayah di URL tetap
       membuka halaman publik wilayah; mode demo tetap halaman publik
       contoh. #/perkenalan membuka halaman yang sama secara langsung. */
    if (bag[0] === 'perkenalan') return { hal: 'perkenalan' };
    if (!bag[0] && !DEMO && !slugPublikDariUrl()) return { hal: 'perkenalan' };
    if (bag[0] !== 'panel') return { hal: 'publik' };
    var id = bag[1] || 'ringkas';
    if (!MENU.some(function (m) { return m.id === id; })) id = 'ringkas';
    return { hal: id, arg: bag[2] };
  }
  function pergi(h) { if (location.hash === h) render(); else location.hash = h; }

  function render() {
    var r = rute();
    // Panel dikenali dari awalan hash '#/panel/', BUKAN dari r.hal: id menu panel
    // 'usaha' sama dengan hal direktori publik, jadi tes r.hal saja akan salah
    // menganggap panel Usaha sebagai halaman publik (tanpa PIN).
    var panel = /^#\/panel(\/|$)/.test(location.hash);
    var s = sesi();
    /* Gerbang masuk: panel butuh sesi Supabase (PIN lama 1234 tidak berlaku
       lagi). Tanpa sesi, lempar ke halaman masuk baru, bukan modal PIN lama. */
    if (panel && !DEMO && !s) { history.replaceState(null, '', tujuanMasukDariSesi(s)); render(); return; }
    /* Token sesi dicek sekali per muat halaman: token palsu / kadaluarsa
       dilempar ke halaman masuk (cekToken -> sesiHabis). */
    if (panel && !DEMO && s) cekToken();
    /* PIN sementara (habis reset Pak RT): wajib ganti PIN di Akun saya
       sebelum bisa buka menu lain. */
    if (panel && s && s.pin_sementara && r.hal !== 'akun') { location.hash = '#/panel/akun'; toast('PIN sementara — ganti PIN dulu di Akun saya', 'bahaya'); return; }
    /* T7.6: jenis wilayah pengurus/Superadmin baru diketahui sesudah
       daftar wilayah termuat; muat sekali lalu gambar ulang supaya
       menu buku RT/RW tersaring benar (admin_rt/admin_rw jenisnya
       sudah pasti dari peran, tidak perlu menunggu). */
    if (panel && s && !DEMO && !daftarWilayah && !wilayahDiminta && (s.peran === 'pengurus' || s.peran === 'superadmin')) {
      wilayahDiminta = true;
      muatWilayah().then(function () { render(); }).catch(function () {});
    }
    /* Gating peran (Pekerja 3): menu di luar hak peran dilempar ke menu
       awal peran itu + toast. admin_rw -> Halaman RW, sesi buku RW ->
       Ringkasan RW, peran lain -> Ringkas. */
    if (panel && s && !menuBoleh(r.hal, s.peran)) {
      var tujuan = s.peran === 'admin_rw' ? 'rw' : jenisWilayahSesi() === 'rw' ? 'ringkas-rw' : 'ringkas';
      if (r.hal !== tujuan) { location.hash = '#/panel/' + tujuan; toast('Menu ini bukan untuk peran Anda', 'bahaya'); return; }
    }
    document.body.classList.toggle('panel', panel);
    /* Perkenalan bersih (koreksi Masdan 4 Des 2026): halaman perkenalan
       hanya pintu daftar wilayah (+ demo). Nav bawah publik dan tombol
       Pengurus disembunyikan supaya pengunjung tidak masuk ke halaman
       berisi data wilayah. */
    document.body.classList.toggle('perkenalan', r.hal === 'perkenalan');
    $('#merekSub').textContent = panel ? 'Panel pengurus' : 'Layanan warga';
    /* PRD-v10 bab 24D: kepala halaman perkenalan umum ("Web RT/RW"),
       tanpa nama wilayah tertentu; halaman lain tetap nama wilayah/tema. */
    var merekNama = $('.merek [data-tema-nama]');
    if (merekNama) merekNama.textContent = ['perkenalan', 'daftar-wilayah', 'masuk', 'masuk-superadmin', 'disclaimer', 'lupa-pin'].indexOf(r.hal) >= 0 ? 'Web RT/RW' : namaUsaha();
    var bp = $('#btnPanel');
    bp.innerHTML = panel ? ik('keluar') + '<span>Keluar</span>' : ik('kunci') + '<span>Pengurus</span>';
    bp.setAttribute('aria-label', panel ? 'Keluar dari panel pengurus' : 'Masuk panel pengurus');
    $('#btnAtur').hidden = !panel; $('#btnAtur').innerHTML = ik('atur');
    if (panel) gambarNav(r.hal);
    var isi = $('#isi');
    isi.innerHTML = '<div class="halaman">' + (panel ? barPilihWilayah() + HAL[r.hal](r.arg) : r.hal === 'usaha' ? halUsaha() : HALPUB[r.hal] ? HALPUB[r.hal](r.arg) : halPublik()) + '</div>';
    stagger(isi);
    amatiMuncul(isi);
    tandaiBagian();
    if (bagianSorot) sorot(bagianSorot);
    if (panel) { pasangPilihWilayah(); if (HAL[r.hal + 'Pasca']) HAL[r.hal + 'Pasca'](r.arg); } else if (r.hal === 'usaha') { halUsahaPasca(); } else if (HALPUB[r.hal + 'Pasca']) { HALPUB[r.hal + 'Pasca'](r.arg); }
    hitungNaik(isi);
    if (halSebelum && halSebelum !== r.hal) { window.scrollTo(0, 0); isi.focus({ preventScroll: true }); }
    halSebelum = r.hal;
    var judul = namaUsaha();
    if (panel) judul = (cariMenu(r.hal) || { label: r.hal }).label + ' · ' + judul;
    else if (r.hal === 'usaha') judul = 'Usaha Warga · ' + judul;
    else if (TITEL_PUBLIK[r.hal]) judul = TITEL_PUBLIK[r.hal] + ' · ' + (['perkenalan', 'daftar-wilayah', 'masuk', 'masuk-superadmin', 'disclaimer', 'lupa-pin'].indexOf(r.hal) >= 0 ? 'Web RT/RW' : judul);
    document.title = judul;
  }
  function gambarNav(aktif) {
    var s = sesi();
    var buat = function (daftar, pendek) {
      return daftar.map(function (m) {
        var kelas = m.id === 'akun' ? ' nav-pisah' : m.id === 'pengaturan' ? ' pengaturan-nav' : '';
        return '<a class="nav-item' + kelas + '" href="#/panel/' + m.id + '"' + (m.id === aktif ? ' aria-current="page"' : '') + '>' + ik(m.ikon) + '<span>' + (pendek ? (m.labelPendek || m.label) : m.label) + '</span></a>';
      }).join('');
    };
    var daftar = menuUntuk(s && s.peran);
    $('#navSamping').innerHTML = buat(daftar, false);
    /* Nav bawah HP: label pendek supaya 12 menu muat tanpa tumpang tindih. */
    $('#navBawah').innerHTML = buat(daftar, true);
  }
  function stagger(root) { $$('.stagger', root).forEach(function (g) { Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 14)); }); }); }
  /* T11: reveal saat masuk layar — satu observer, sekali tampil saja.
     Kelas 'muncul' hanya ditambah di sini (bukan di string HTML), supaya
     tanpa JS / tanpa IO / RM aktif halaman tetap tampil biasa. Anak
     .stagger tidak jadi target: mereka sudah dianimasikan .stagger > *.
     Threshold 0 (bukan 0.1): elemen sangat tinggi — mis. .halaman > .grid
     yang di HP jadi tumpukan 1 kolom jauh lebih tinggi dari layar — rasio
     interseksinya tidak pernah mencapai 0.1 sehingga tertahan opacity 0
     selamanya (temuan reviewer T6.1.5, Pengaturan 320/390px). Dengan 0,
     elemen muncul begitu 1px masuk area root (rootMargin -48px bawah
     tetap menahan sampai benar-benar masuk layar, rasa animasi sama). */
  var TARGET_MUNCUL = '#isi .pahlawan, #isi .langkah-wadah, #isi .telp-penting, #isi .galeri-wadah, #isi .sapa-kartu, #isi .kepala-hal, #isi .publik-grid section, #isi .halaman > .grid, #isi .halaman > section.kartu, #isi .grid > section.kartu';
  var pengamatMuncul = null;
  function amatiMuncul(root) {
    if (RM.matches || !('IntersectionObserver' in window)) return;
    if (pengamatMuncul) pengamatMuncul.disconnect();
    pengamatMuncul = new IntersectionObserver(function (masuk) {
      masuk.forEach(function (entri) {
        if (!entri.isIntersecting) return;
        entri.target.classList.add('tampak');
        pengamatMuncul.unobserve(entri.target);
      });
    }, { root: null, rootMargin: '0px 0px -48px 0px', threshold: 0 });
    $$(TARGET_MUNCUL, root).forEach(function (el) { el.classList.add('muncul'); pengamatMuncul.observe(el); });
  }
  function hitungNaik(root) {
    $$('[data-hitung]', root).forEach(function (el) {
      var target = Number(el.getAttribute('data-hitung')), uang = el.hasAttribute('data-rp');
      var tulis = function (v) { el.textContent = uang ? rp(Math.round(v)) : Math.round(v).toLocaleString('id-ID'); };
      if (RM.matches) { tulis(target); return; }
      var mulai = performance.now(), dur = 900;
      (function langkah(t) { var p = Math.min(1, (t - mulai) / dur); tulis(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(langkah); })(mulai);
    });
  }
  function kepalaHal(judul, sub, aksi) { return '<div class="kepala-hal"><div><h1>' + judul + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (aksi ? '<div class="baris-aksi">' + aksi + '</div>' : '') + '</div>'; }
  function kosong(teks, ikon) { return '<div class="kosong">' + ik(ikon || 'cari') + '<p>' + teks + '</p></div>'; }

  /* ========== 5. Halaman publik ========== */
  function infoDatang() { var h = hariIni(); return D.info.filter(function (i) { return i.jenis === 'agenda' && i.tgl >= h; }).sort(function (a, b) { return (a.tgl + (a.jam || '')).localeCompare(b.tgl + (b.jam || '')); }); }
  function pengumumanUrut() { return D.info.filter(function (i) { return i.jenis === 'pengumuman'; }).sort(function (a, b) { return (b.sematkan ? 1 : 0) - (a.sematkan ? 1 : 0) || b.tgl.localeCompare(a.tgl); }); }
  function kartuInfo(i, aksiPengurus) {
    var d = new Date(i.tgl + 'T00:00');
    return '<article class="kartu info-kartu' + (i.sematkan ? ' sematan' : '') + '">' +
      '<div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div>' +
      '<div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px">' + (i.sematkan ? '<span class="lencana">' + 'Disematkan</span>' : '') + '<span class="lencana ' + (i.jenis === 'agenda' ? 'aksen' : 'netral') + '">' + (i.jenis === 'agenda' ? 'Agenda' : 'Pengumuman') + '</span></div>' +
      '<h3>' + e(i.judul) + '</h3><p>' + e(i.isi) + '</p>' +
      '<div class="info-meta"><span>' + ik('kalender') + tglHari(i.tgl) + '</span>' + (i.jam ? '<span>' + ik('jam') + e(i.jam) + ' WIB</span>' : '') + (i.tempat ? '<span>' + ik('lokasi') + e(i.tempat) + '</span>' : '') + '</div>' +
      '<div class="baris-aksi" style="margin-top:12px"><button class="btn btn-garis btn-kecil" data-bagikan="' + i.id + '">' + ik('bagikan') + 'Bagikan ke WA</button>' +
      (aksiPengurus ? '<button class="btn btn-garis btn-kecil" data-ubah-info="' + i.id + '">' + ik('sunting') + 'Ubah</button><button class="btn btn-hapus btn-kecil" data-hapus-info="' + i.id + '">Hapus</button>' : '') + '</div></div></article>';
  }
  // Ilustrasi lingkungan (SVG orisinal, warna dari token lewat kelas .il-*)
  function ilustrasiKampung() {
    var rumah = function (x, w, h, kelas, atap) {
      var y = 200 - h;
      return '<g class="il-rumah ' + kelas + '"><rect class="dinding" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"/>' +
        '<path class="atap ' + (atap || '') + '" d="M' + (x - 8) + ' ' + (y + 2) + ' L' + (x + w / 2) + ' ' + (y - w * 0.42) + ' L' + (x + w + 8) + ' ' + (y + 2) + 'Z"/>' +
        '<rect class="pintu" x="' + (x + w / 2 - 9) + '" y="' + (200 - 30) + '" width="18" height="30" rx="9"/>' +
        '<rect class="jendela" x="' + (x + 10) + '" y="' + (y + 14) + '" width="16" height="14" rx="3"/><rect class="jendela" x="' + (x + w - 26) + '" y="' + (y + 14) + '" width="16" height="14" rx="3"/></g>';
    };
    var pohon = function (x, s, d) { return '<g class="il-pohon" style="--d:' + d + 's;transform-origin:' + x + 'px 200px"><rect class="batang-p" x="' + (x - 3) + '" y="' + (200 - 26 * s) + '" width="6" height="' + 26 * s + '" rx="3"/><circle class="daun" cx="' + x + '" cy="' + (200 - 40 * s) + '" r="' + 20 * s + '"/><circle class="daun-2" cx="' + (x + 9 * s) + '" cy="' + (200 - 46 * s) + '" r="' + 11 * s + '"/></g>'; };
    var orang = function (x, kelas, lambai) {
      return '<g class="il-orang ' + kelas + '"><circle class="kepala" cx="' + x + '" cy="160" r="8"/><path class="badan" d="M' + (x - 11) + ' 200 v-20 a11 11 0 0 1 22 0 v20z"/>' +
        (lambai ? '<path class="lengan lambai" style="transform-origin:' + (x + 9) + 'px 178px" d="M' + (x + 9) + ' 178 l12 -16" />' : '<path class="lengan" d="M' + (x - 9) + ' 180 l-6 12"/>') + '</g>';
    };
    var bendera = ''; for (var i = 0; i < 9; i++) { var bx = 30 + i * 46; bendera += '<path class="umbul ' + (i % 2 ? 'putih' : 'merah') + '" style="--i:' + i + '" d="M' + bx + ' ' + (34 + Math.sin(i / 1.4) * 6) + ' l10 16 l10 -16z"/>'; }
    return '<svg class="ilustrasi" viewBox="0 0 440 224" role="img" aria-label="Ilustrasi rumah-rumah warga, pepohonan, dan dua tetangga saling menyapa">' +
      '<circle class="il-matahari" cx="372" cy="58" r="26"/>' +
      '<g class="il-awan"><path d="M70 82a14 14 0 0 1 26-6 11 11 0 0 1 18 9H62a8 8 0 0 1 8-3z"/></g><g class="il-awan dua"><path d="M250 64a12 12 0 0 1 22-5 9 9 0 0 1 15 8h-44a7 7 0 0 1 7-3z"/></g>' +
      '<path class="il-tali" d="M20 30 Q220 70 430 30"/>' + bendera +
      '<path class="il-bukit" d="M0 200 C80 150 160 160 230 176 S380 150 440 168 V224 H0z"/>' +
      pohon(28, 1.1, 0) + rumah(56, 92, 74, 'r1') + rumah(170, 76, 92, 'r2', 'tua') + pohon(268, .9, .6) + rumah(290, 98, 66, 'r3') + pohon(414, 1.2, 1.1) +
      orang(150, 'o1', true) + orang(264, 'o2', true) +
      '<rect class="il-jalan" x="0" y="200" width="440" height="24"/><path class="il-marka" d="M10 213h420"/></svg>';
  }
  /* Hero kartu awal (T6.1.4): teks + gambar dari kolom wilayah server
     (petaKartuAwal); fallback pengaturan lokal bila server belum
     termuat/gagal. HALPUB.publikPasca memuat daftar wilayah lalu
     menambal hero di tempat (gambarHeroPublik) tanpa render ulang. */
  function gambarHeroPublik(kartu) {
    var labelEl = $('#heroLabel'), namaEl = $('#heroNama'), namaSrEl = $('#heroNamaSr'), deskEl = $('#heroDeskripsi'), gambarEl = $('#heroGambar');
    if (!labelEl || !namaEl || !deskEl || !gambarEl) return;
    labelEl.textContent = kartu.labelKecil;
    namaEl.textContent = kartu.nama;
    if (namaSrEl) namaSrEl.textContent = kartu.nama;
    if (kartu.deskripsiDariServer) deskEl.textContent = kartu.deskripsi;
    gambarEl.innerHTML = kartu.gambarUrl
      ? '<img class="hero-foto" src="' + e(kartu.gambarUrl) + '" alt="Foto lingkungan ' + e(kartu.nama) + '" onerror="this.outerHTML=window.__ilustrasi">'
      : ilustrasiKampung();
  }
  function halPublik() {
    window.__ilustrasi = ilustrasiKampung();
    var kartu = kartuAwalSekarang();
    var ag = infoDatang(), dekat = ag[0], peng = pengumumanUrut();
    var mundur = '';
    if (dekat) { var sel = Math.round((new Date(dekat.tgl + 'T00:00') - new Date(hariIni() + 'T00:00')) / 864e5); mundur = '<div class="hitung-mundur"><span class="titik"></span><b>' + (sel === 0 ? 'Hari ini' : sel === 1 ? 'Besok' : sel + ' hari lagi') + '</b>' + e(dekat.judul) + '</div>'; }
    var sek = D.pengurus.filter(function (p) { return /sekretaris/i.test(p.jabatan) && p.wa; })[0] || D.pengurus.filter(function (p) { return p.wa; })[0];
    /* v45: slug halaman sekarang dibawa ke #/usaha supaya alamat tetap
       terkunci slug; tombol gulir (g) tidak pakai href hash supaya slug
       tidak hilang sesudah klik — kliknya ditangani data-gulir. */
    var slugHal = slugHalamanSekarang();
    var langkah = [
      { w: 'hijau', ik: 'info', j: 'Baca kabar terbaru', d: peng.length + ' pengumuman di papan warga', g: 'pengumuman', t: 'Buka papan' },
      { w: 'kuning', ik: 'kalender', j: 'Ikut kegiatan', d: ag.length ? ag.length + ' agenda menunggu kehadiran Anda' : 'Belum ada agenda baru', g: 'agenda', t: 'Lihat agenda' },
      { w: 'ungu', ik: 'surat', j: 'Urus surat pengantar', d: 'Kirim nama & keperluan ke Sekretaris', a: sek ? waLink(sek.wa, 'Assalamualaikum ' + sek.jabatan + ' ' + namaRT() + ', saya ingin minta surat pengantar untuk keperluan: ') : '', g: sek ? '' : 'kontak', t: 'Minta via WA', luar: !!sek },
      { w: 'oranye', ik: 'iuran', j: 'Bayar iuran bulanan', d: rp(nominalBerlaku(bulanKey())) + ' per KK tiap bulan, tunai atau transfer', g: 'kontak', t: 'Hubungi Bendahara' },
      { w: 'hijau', ik: 'dompet', j: 'Lihat usaha warga', d: (D.usaha || []).filter(function (u) { return u.aktif; }).length + ' usaha warga di lingkungan ini', a: slugHal ? '#/usaha?slug=' + encodeURIComponent(slugHal) : '#/usaha', t: 'Buka direktori' }
    ];
    return '<section class="pahlawan">' +
      '<div class="pahlawan-teks"><small id="heroLabel">' + e(kartu.labelKecil) + '</small>' +
      '<h1>Lingkungan yang guyub dimulai dari <em>satu sapaan.</em></h1>' +
      '<p id="heroDeskripsi">' + (kartu.deskripsiDariServer ? e(kartu.deskripsi) : 'Pengumuman, jadwal kegiatan, dan kontak pengurus <span data-tema-nama>' + e(namaUsaha()) + '</span>, semuanya di satu papan.') + '</p>' + mundur +
      '<div class="baris-aksi"><a class="btn" data-gulir="pengumuman" tabindex="0" role="button">' + ik('info') + 'Lihat pengumuman</a><a class="btn btn-garis" data-gulir="kontak" tabindex="0" role="button">' + ik('wa') + 'Kontak pengurus</a></div></div>' +
      '<div class="pahlawan-gambar"><div class="pahlawan-perumahan"><span class="sr" id="heroNamaSr">' + e(kartu.nama) + '</span><span class="baris-besar" id="heroNama" aria-hidden="true">' + e(kartu.nama) + '</span></div><div id="heroGambar">' + (kartu.gambarUrl ? '<img class="hero-foto" src="' + e(kartu.gambarUrl) + '" alt="Foto lingkungan ' + e(kartu.nama) + '" onerror="this.outerHTML=window.__ilustrasi">' : ilustrasiKampung()) + '</div></div></section>' +
      '<section class="langkah-wadah" aria-labelledby="judulLangkah"><div class="judul-baris"><h2 id="judulLangkah">Yang bisa Anda lakukan</h2><span class="judul-sub">' + langkah.length + ' hal penting untuk warga</span></div>' +
      '<ol class="langkah-grid stagger">' + langkah.map(function (l, i) {
        return '<li class="langkah p-' + l.w + '"><span class="langkah-no">0' + (i + 1) + '</span><span class="langkah-ikon">' + ik(l.ik) + '</span><h3>' + l.j + '</h3><p>' + l.d + '</p>' +
          '<a class="langkah-cta"' + (l.g ? ' data-gulir="' + l.g + '" tabindex="0" role="button"' : ' href="' + l.a + '"') + (l.luar ? ' target="_blank" rel="noopener"' : '') + '>' + l.t + ik('kanan') + '</a></li>';
      }).join('') + '</ol></section>' +
      '<div id="kartuKesatuan">' + htmlKartuKesatuan() + '</div>' +
      bagianTelpPenting() +
      '<div class="publik-grid">' +
      '<section aria-labelledby="pengumuman"><div class="judul-baris"><h2 id="pengumuman">Papan pengumuman</h2><span class="judul-sub">' + peng.length + ' kabar</span></div><div class="tumpuk stagger">' + (peng.length ? peng.map(function (i) { return kartuInfo(i); }).join('') : kosong('Belum ada pengumuman.', 'info')) + '</div></section>' +
      '<div class="tumpuk"><section aria-labelledby="agenda"><div class="judul-baris"><h2 id="agenda">Agenda terdekat</h2></div><div class="tumpuk stagger">' + (ag.length ? ag.slice(0, 4).map(function (i) { return kartuInfo(i); }).join('') : kosong('Belum ada agenda.', 'kalender')) + '</div></section>' +
      '<section class="kartu" aria-labelledby="kontak"><h2 id="kontak">Kontak pengurus</h2>' + (D.pengurus.length ? '<ul class="daftar stagger">' + D.pengurus.map(function (p, i) {
        return '<li class="pengurus-kartu"><span class="avatar">' + e(inisial(p.nama)) + gbr(p.foto || (G.pengurus || [])[i], 'Foto ' + p.nama, 'avatar-foto') + '</span><div class="utama-baris"><b>' + e(p.nama) + '</b><small>' + e(p.jabatan) + '</small></div>' + (p.wa ? '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + waLink(p.wa, 'Assalamualaikum ' + p.jabatan + ' ' + namaRT() + ', saya warga ingin bertanya…') + '" aria-label="Chat WhatsApp ' + e(p.nama) + '">' + ik('wa') + 'Chat</a>' : '') + '</li>';
      }).join('') + '</ul>' : kosong('Belum ada pengurus.', 'warga')) + (D.pengaturan.alamat ? '<p style="color:var(--redup);font-size:13px;margin:12px 0 0">Sekretariat: ' + e(D.pengaturan.alamat) + '</p>' : '') + '</section>' +
      '<section class="kartu warga-kita"><h2>Warga kita</h2><div class="grid" style="grid-template-columns:1fr 1fr"><div class="stat p-hijau"><div class="label">Kepala keluarga</div><div class="nilai" data-hitung="' + D.kk.length + '">0</div></div><div class="stat p-kuning"><div class="label">Jiwa</div><div class="nilai" data-hitung="' + jiwaTotal() + '">0</div></div></div></section>' +
      '</div></div>' + galeri();
  }
  // --- No Telp Penting (halaman publik; data dari D.telpPenting, seed U-1)
  function bagianTelpPenting() {
    var semua = D.telpPenting || [];
    var urut = semua.filter(function (t) { return t.jenis === 'nasional'; }).concat(semua.filter(function (t) { return t.jenis !== 'nasional'; }));
    var adaLokal = semua.some(function (t) { return t.jenis === 'lokal'; });
    var kartu = urut.map(function (t) {
      var tel = String(t.nomor || '').replace(/[\s-]/g, '');
      var lokal = t.jenis === 'lokal';
      return '<article class="kartu telp-kartu ' + (lokal ? 'telp-lokal' : 'telp-nasional') + '"><span class="lencana' + (lokal ? ' aksen' : '') + '">' + (lokal ? 'Lokal' : 'Nasional') + '</span><h3>' + e(t.nama) + '</h3>' +
        '<div class="telp-nomor">' + e(t.nomor) + '</div>' +
        '<a class="btn telp-tombol" href="tel:' + e(tel) + '" aria-label="Telepon ' + e(t.nama) + ' ' + e(t.nomor) + '">' + ik('telepon') + 'Telepon</a></article>';
    }).join('');
    return '<section class="telp-penting" id="telp-penting" aria-labelledby="judulTelp"><div class="judul-baris"><h2 id="judulTelp">No Telp Penting</h2><span class="judul-sub">Ketuk nomornya untuk langsung menelepon</span></div>' +
      '<div class="telp-grid stagger">' + kartu + '</div>' +
      (adaLokal ? '' : '<p class="telp-lokal-kosong">Nomor lokal belum diisi.</p>') + '</section>';
  }
  function galeri() {
    var g = (G.galeri || []).filter(function (x) { return x && x.src; });
    if (!g.length) return '';
    return '<section class="galeri-wadah" aria-labelledby="galeri"><div class="judul-baris"><h2 id="galeri">Galeri kegiatan</h2><span class="judul-sub">' + g.length + ' foto</span></div><div class="galeri stagger">' +
      g.map(function (x) { return '<figure class="galeri-item">' + gbr(x.src, x.ket) + '<figcaption>' + e(x.ket || '') + '</figcaption></figure>'; }).join('') + '</div></section>';
  }

  // --- Direktori usaha warga (halaman publik, bukan panel)
  var saringUsaha = { q: '', jenis: 'semua' };
  function halUsaha() {
    var aktif = (D.usaha || []).filter(function (u) { return u.aktif; });
    var chip = [['semua', 'Semua']].concat(JENIS_USAHA.map(function (j) { return [j, j]; }));
    /* v45: bawa slug ke beranda supaya halaman publik wilayah tidak
       hilang jadi perkenalan (rute #/ tanpa slug = perkenalan). */
    var slugUsaha = slugHalamanSekarang();
    return '<a class="btn btn-garis" href="#/' + (slugUsaha ? '?slug=' + encodeURIComponent(slugUsaha) : '') + '">' + ik('kiri') + 'Kembali ke beranda</a>' +
      kepalaHal('Direktori Usaha Warga', aktif.length + ' usaha warga di lingkungan ini') +
      /* PRD-v11 bab 25C/25G: 3 tombol beda tugas di atas daftar —
         Daftarkan Usaha (formulir publik), Buat Web Usaha (web UMKM,
         URL_WEB_UMKM di data.js), Tambahkan Link Web (formulir link). */
      '<div class="baris-aksi" style="margin:0 0 16px"><a class="btn" href="#/daftar-usaha' + (slugUsaha ? '?slug=' + encodeURIComponent(slugUsaha) : '') + '">' + ik('tambah') + 'Daftarkan Usaha</a>' +
      '<a class="btn btn-garis" href="' + e(window.URL_WEB_UMKM || 'https://web-umkm-1o1.pages.dev/') + '" target="_blank" rel="noopener">' + ik('dompet') + 'Buat Web Usaha</a>' +
      '<a class="btn btn-garis" href="#/tambah-link-usaha' + (slugUsaha ? '?slug=' + encodeURIComponent(slugUsaha) : '') + '">' + ik('bagikan') + 'Tambahkan Link Web</a></div>' +
      '<p style="color:var(--redup);font-size:14px;margin:0 0 16px">Data contoh — usaha asli akan diganti sesudah daftar asli dikirim.</p>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariUsaha">Cari usaha</label><input id="cariUsaha" type="search" placeholder="Cari nama usaha, pemilik…" value="' + e(saringUsaha.q) + '"></div></div>' +
      '<div class="chip-grup" role="group" aria-label="Saring jenis usaha" style="margin-bottom:16px">' + chip.map(function (c) { return '<button class="chip" data-filter-jenis="' + e(c[0]) + '" aria-pressed="' + (c[0] === saringUsaha.jenis) + '">' + e(c[1]) + '</button>'; }).join('') + '</div>' +
      '<div id="daftarUsaha"></div>';
  }
  function gambarUsaha() {
    var q = saringUsaha.q.toLowerCase();
    var hasil = (D.usaha || []).filter(function (u) { return u.aktif; }).filter(function (u) {
      if (saringUsaha.jenis !== 'semua' && u.jenis !== saringUsaha.jenis) return false;
      if (!q) return true;
      return [u.nama, u.pemilik, u.jenis].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    $('#daftarUsaha').innerHTML = hasil.length ? '<div class="tumpuk stagger">' + hasil.map(function (u) { return kartuUsahaPublik(u); }).join('') + '</div>' : kosong(q ? 'Tidak ada usaha yang cocok dengan "' + e(saringUsaha.q) + '".' : 'Belum ada usaha terdaftar.', 'dompet');
    stagger($('#daftarUsaha'));
  }
  function kartuUsahaPublik(u) {
    /* PRD-v11 bab 25B: link terisi -> tombol besar Lihat Menu & Harga
       (jenis Jasa: Lihat Layanan & Harga) + tombol kecil Chat WA di
       sebelahnya. Tanpa link hanya Chat WA seperti sebelumnya. Chat
       WA memakai nomor WA usaha (u.wa), bukan WA pendaftar. */
    var tombolMenu = u.link ? '<a class="btn" target="_blank" rel="noopener" href="' + e(linkBersih(u.link)) + '" aria-label="' + (u.jenis === 'Jasa' ? 'Lihat layanan dan harga ' : 'Lihat menu dan harga ') + e(u.nama) + '">' + ik('buku') + (u.jenis === 'Jasa' ? 'Lihat Layanan & Harga' : 'Lihat Menu & Harga') + '</a>' : '';
    var tombolWa = u.wa ? '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + waLink(u.wa, 'Halo, saya mau tanya tentang ' + u.nama + '.') + '" aria-label="Chat WhatsApp ' + e(u.nama) + '">' + ik('wa') + 'Chat WA</a>' : '';
    return '<article class="kartu info-kartu" data-jenis="' + e(u.jenis) + '">' +
      '<div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px"><span class="lencana ' + (u.jenis === 'Makanan & Minuman' ? 'aksen' : 'netral') + '">' + e(u.jenis) + '</span></div>' +
      '<h3>' + e(u.nama) + '</h3><p>Pemilik: ' + e(u.pemilik) + ' · ' + e(u.alamat) + '</p>' +
      (u.jam ? '<div class="info-meta"><span>' + ik('jam') + e(u.jam) + '</span></div>' : '') +
      (u.ket ? '<p>' + e(u.ket) + '</p>' : '') +
      ((tombolMenu || tombolWa) ? '<div class="baris-aksi" style="margin-top:12px">' + tombolMenu + tombolWa + '</div>' : '') + '</div></article>';
  }
  function halUsahaPasca() {
    gambarUsaha();
    $('#cariUsaha').addEventListener('input', function () { saringUsaha.q = this.value; gambarUsaha(); });
    $$('[data-filter-jenis]').forEach(function (b) {
      b.addEventListener('click', function () {
        saringUsaha.jenis = b.dataset.filterJenis;
        $$('[data-filter-jenis]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        gambarUsaha();
      });
    });
  }

  /* ========== 6. Halaman pengurus ========== */
  // --- Ringkas
  HAL.ringkas = function () {
    /* T7.7 (RT-1, PRD 8D): semua angka keuangan dari hitungRingkasan
       buku 'rt' — sumber yang sama dengan Laporan Kas Utama RT.
       Sebelumnya layar ini membaca saldo()/kasBulan() tanpa wilayah
       (semua buku tercampur RT+RW) dan persen dari D.kk.length. */
    var b = bulanKey(), r = hitungRingkasan('rt', b), lunas = r.lunasN, pers = r.persenLunas;
    var tetap = D.kk.filter(function (k) { return k.status === 'tetap'; }).length;
    var l = 0, p = 0; D.kk.forEach(function (k) { k.anggota.forEach(function (a) { if (a.jk === 'P') p++; else l++; }); });
    var nunggak = r.perluDiingatkan;
    var jam = new Date().getHours(), sapa = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
    var ag = infoDatang().slice(0, 3);
    return '<section class="sapa-kartu"><div><small>' + tglHari(hariIni()) + ' · ' + e(namaRT()) + '</small><h1>' + sapa + ', ' + e((sesi() && sesi().nama) || 'Pengurus') + '</h1><p>' + (nunggak.length ? nunggak.length + ' KK perlu diingatkan iurannya' : 'Semua iuran lancar') + (ag.length ? ' · agenda berikutnya: ' + e(ag[0].judul) : '') + '.</p></div><div class="baris-aksi"><a class="btn" href="#/panel/warga/baru">' + ik('tambah') + 'Tambah KK</a><a class="btn btn-garis" href="#/panel/info/baru">' + ik('info') + 'Umumkan</a></div></section>' +
      '<div class="grid grid-4 stagger" style="margin-bottom:16px">' +
      '<div class="kartu stat p-hijau"><div class="label"><i>' + ik('warga') + '</i>Kepala keluarga</div><div class="nilai" data-hitung="' + D.kk.length + '">0</div><div class="sub">' + tetap + ' tetap · ' + (D.kk.length - tetap) + ' kontrak</div></div>' +
      '<div class="kartu stat p-kuning"><div class="label"><i>' + ik('jiwa') + '</i>Jumlah jiwa</div><div class="nilai" data-hitung="' + (l + p) + '">0</div><div class="sub">' + l + ' laki-laki · ' + p + ' perempuan</div></div>' +
      '<div class="kartu stat p-oranye"><div class="label"><i class="aksen">' + ik('iuran') + '</i>Iuran ' + BULAN[new Date().getMonth()] + '</div><div class="nilai">' + pers + '%</div><div class="batang" role="progressbar" aria-label="Persentase KK lunas" aria-valuenow="' + pers + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pers + '%"></span></div><div class="sub" style="margin-top:6px">' + lunas + ' dari ' + r.ditagihN + ' KK lunas · total tunggakan ' + rp(r.totalTunggakan) + '</div></div>' +
      '<div class="kartu stat p-ungu"><div class="label"><i>' + ik('dompet') + '</i>Saldo kas RT</div><div class="nilai" data-rp data-hitung="' + r.saldoAkhir + '">0</div><div class="sub"><span class="masuk">+' + rpPendek(r.masukBulan) + '</span> · <span class="keluar">−' + rpPendek(r.keluarBulan) + '</span> bulan ini</div></div></div>' +
      '<div class="grid grid-2" style="align-items:start">' +
      '<section class="kartu"><h2>Kas 6 bulan terakhir <a class="btn btn-garis btn-kecil" href="#/panel/kas">Detail</a></h2>' + grafikKas(6, 'rt') + '</section>' +
      '<section class="kartu"><h2>Perlu diingatkan <span class="lencana bahaya">' + nunggak.length + ' KK</span></h2>' + (nunggak.length ? '<ul class="daftar stagger">' + nunggak.slice(0, 5).map(function (x) {
        var adaHutang = hutangLamaKK(x.k).sisa > 0;
        var teksSisa = adaHutang ? (x.t.length > 0 ? 'hutang lama + ' + x.t.length + ' bulan' : 'hutang lama') + ' · sisa ' + rp(x.sisa) : x.t.length + ' bulan · sisa ' + rp(x.sisa);
        return '<li><span class="avatar aksen">' + e(inisial(x.k.kepala)) + '</span><div class="utama-baris"><b>' + e(x.k.kepala) + '</b><small>' + teksSisa + '</small></div><a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + linkPengingat(x.k) + '" aria-label="Kirim pengingat WA ke ' + e(x.k.kepala) + '">' + ik('wa') + 'Ingatkan</a></li>';
      }).join('') + '</ul>' : kosong('Semua KK lunas. Mantap!', 'cek')) + '</section>' +
      '<section class="kartu"><h2>Agenda terdekat <a class="btn btn-garis btn-kecil" href="#/panel/info">Kelola</a></h2>' + (ag.length ? '<ul class="daftar stagger">' + ag.map(function (i) { var d = new Date(i.tgl + 'T00:00'); return '<li><div class="tgl-blok" aria-hidden="true"><b>' + d.getDate() + '</b><small>' + BULAN[d.getMonth()].slice(0, 3) + '</small></div><div class="utama-baris"><b>' + e(i.judul) + '</b><small>' + HARI[d.getDay()] + (i.jam ? ', ' + e(i.jam) : '') + (i.tempat ? ' · ' + e(i.tempat) : '') + '</small></div></li>'; }).join('') + '</ul>' : kosong('Belum ada agenda.', 'kalender')) + '</section>' +
      '<section class="kartu"><h2>Aksi cepat</h2><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">' +
      '<a class="btn btn-garis" href="#/panel/iuran">' + ik('iuran') + 'Catat iuran</a><a class="btn btn-garis" href="#/panel/kas/baru">' + ik('kas') + 'Catat kas</a>' +
      '<a class="btn btn-garis" href="#/panel/surat">' + ik('surat') + 'Buat surat</a><a class="btn btn-garis" href="#/panel/info/baru">' + ik('info') + 'Umumkan</a></div></section></div>';
  };
  HAL.ringkasPasca = pasangBagikan;

  /* T7.6 (RW-1): Ringkasan RW keuangan — saldo kas RW, masuk/keluar
     bulan ini, grafik kas RW 6 bulan, aksi cepat Catat kas RW.
     Tanpa persen iuran dan tanpa daftar tunggakan (RW tidak punya
     iuran dan tidak melihat keuangan RT). Halaman RW lama (kartu RT,
     verifikasi) tetap di menu Halaman RW. */
  HAL['ringkas-rw'] = function () {
    /* T7.7: sumber hitung disamakan ke hitungRingkasan buku 'rw'
       (sama dengan Laporan Kas Utama RW). Tanpa persen/tunggakan. */
    var b = bulanKey(), r = hitungRingkasan('rw', b);
    return kepalaHal('Ringkasan RW', namaRW() + ' · keuangan RW — hanya kas RW, tanpa iuran', '<a class="btn" href="#/panel/kas-rw/baru">' + ik('tambah') + 'Catat kas RW</a>') +
      '<div class="grid grid-4 stagger" style="margin-bottom:16px"><div class="kartu stat"><div class="label"><i>' + ik('dompet') + '</i>Saldo kas RW</div><div class="nilai" data-rp data-hitung="' + r.saldoAkhir + '">0</div><div class="sub">Saldo akhir buku kas RW</div></div>' +
      '<div class="kartu stat"><div class="label"><i>' + ik('unduh') + '</i>Masuk ' + BULAN[new Date().getMonth()] + '</div><div class="nilai masuk" data-rp data-hitung="' + r.masukBulan + '">0</div></div>' +
      '<div class="kartu stat"><div class="label"><i class="aksen">' + ik('unggah') + '</i>Keluar ' + BULAN[new Date().getMonth()] + '</div><div class="nilai keluar" data-rp data-hitung="' + r.keluarBulan + '">0</div></div></div>' +
      '<section class="kartu" style="margin-bottom:16px"><h2>Kas RW 6 bulan terakhir <a class="btn btn-garis btn-kecil" href="#/panel/kas-rw">Detail</a></h2>' + grafikKas(6, 'rw') + '</section>' +
      '<div class="baris-aksi"><a class="btn" href="#/panel/kas-rw/baru">' + ik('tambah') + 'Catat kas RW</a><a class="btn btn-garis" href="#/panel/laporan-rw">' + ik('kas') + 'Laporan Kas Utama RW</a></div>';
  };

  /* T7.7: grafik membaca data dari hitungRingkasan (satu fungsi hitung
     bersama Ringkasan + laporan): batang masuk/keluar per bulan tanpa
     baris Saldo awal sebagai masuk (17B poin 7), garis = saldo akhir
     bulan dari buku wilayah itu. Batang masuk memakai token
     --grafik-masuk (style.css): terang --tema-utama, gelap
     --utama-teks (SISTEM-DESAIN-V7 4C — hijau solid gelap 2,73:1
     gagal ambang grafis). Token CSS dipilih supaya warna ikut mode
     saat pengguna menekan tombol mode tanpa render ulang. */
  function grafikKas(n, wilayah) {
    var W = 600, H = 230, kiri = 46, bawah = 28, atas = 14;
    var data = hitungRingkasan(wilayah, bulanKey(), n).grafik.map(function (g) { return { b: g.b, m: g.masuk, k: g.keluar, s: g.saldo }; });
    var maks = Math.max.apply(null, data.map(function (d) { return Math.max(d.m, d.k, d.s); }).concat([1]));
    var lang = Math.pow(10, Math.floor(Math.log10(maks))); maks = Math.ceil(maks / lang) * lang;
    var lebar = (W - kiri) / n, bw = Math.min(22, lebar / 4), y = function (v) { return atas + (H - atas - bawah) * (1 - v / maks); };
    var s = '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik pemasukan, pengeluaran, dan saldo kas ' + n + ' bulan terakhir">';
    for (var g = 0; g <= 4; g++) { var v = maks * g / 4; s += '<line class="grid-garis" x1="' + kiri + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (kiri - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + rpPendek(v) + '</text>'; }
    var titik = [];
    data.forEach(function (d, i) {
      var cx = kiri + lebar * i + lebar / 2;
      s += '<rect class="bar" style="animation-delay:' + i * 70 + 'ms" x="' + (cx - bw - 2) + '" y="' + y(d.m) + '" width="' + bw + '" height="' + (H - bawah - y(d.m)) + '" rx="4" fill="var(--grafik-masuk)"><title>Masuk ' + namaBulan(d.b) + ': ' + rp(d.m) + '</title></rect>';
      s += '<rect class="bar" style="animation-delay:' + (i * 70 + 35) + 'ms" x="' + (cx + 2) + '" y="' + y(d.k) + '" width="' + bw + '" height="' + (H - bawah - y(d.k)) + '" rx="4" fill="var(--tema-aksen)"><title>Keluar ' + namaBulan(d.b) + ': ' + rp(d.k) + '</title></rect>';
      s += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + namaBulan(d.b, true).slice(0, 3) + '</text>';
      titik.push(cx + ',' + y(d.s));
    });
    s += '<polyline class="garis-saldo" points="' + titik.join(' ') + '" fill="none" stroke="var(--teks)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    titik.forEach(function (t, i) { var p = t.split(','); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="var(--permukaan)" stroke="var(--teks)" stroke-width="2"><title>Saldo akhir ' + namaBulan(data[i].b) + ': ' + rp(data[i].s) + '</title></circle>'; });
    return s + '</svg><div class="legenda"><span style="--c:var(--grafik-masuk)">Pemasukan</span><span style="--c:var(--tema-aksen)">Pengeluaran</span><span style="--c:var(--teks)">Saldo akhir bulan</span></div></div>';
  }

  // --- Warga
  var saringWarga = { q: '', status: 'semua' };
  HAL.warga = function () {
    return kepalaHal('Data warga', D.kk.length + ' KK · ' + jiwaTotal() + ' jiwa', '<button class="btn btn-garis" data-csv="warga">' + ik('unduh') + 'CSV</button><button class="btn" data-kk-baru>' + ik('tambah') + 'Tambah KK</button>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariWarga">Cari warga</label><input id="cariWarga" type="search" placeholder="Cari nama, NIK, No. KK, alamat…" value="' + e(saringWarga.q) + '"></div>' +
      '<div class="chip-grup" role="group" aria-label="Saring status">' + ['semua', 'tetap', 'kontrak'].map(function (s) { return '<button class="chip" data-status="' + s + '" aria-pressed="' + (saringWarga.status === s) + '">' + (s === 'semua' ? 'Semua' : s === 'tetap' ? 'Tetap' : 'Kontrak') + '</button>'; }).join('') + '</div></div>' +
      '<div id="daftarWarga"></div>';
  };
  function gambarWarga() {
    var q = saringWarga.q.toLowerCase();
    var hasil = D.kk.filter(function (k) {
      if (saringWarga.status !== 'semua' && k.status !== saringWarga.status) return false;
      if (!q) return true;
      return [k.kepala, k.noKK, k.alamat].concat(k.anggota.map(function (a) { return a.nama + ' ' + a.nik; })).join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.alamat.localeCompare(b.alamat, 'id', { numeric: true }); });
    $('#daftarWarga').innerHTML = hasil.length ? '<div class="kk-grid stagger">' + hasil.map(function (k) {
      /* T7.3 RT-10: lencana menampilkan sisa Rp nyata (sisaKK), bukan
         jumlah bulan x nominal sekarang. Lebih bayar tampil sebagai kredit. */
      var t = tunggakan(k).length, sisa = sisaKK(k), hlSisa = hutangLamaKK(k).sisa;
      var lencanaIuran = sisa > 0 ? '<span class="lencana bahaya">' + (hlSisa > 0 ? (t > 0 ? 'Nunggak ' + t + ' bln + hutang lama' : 'Hutang lama') : 'Nunggak ' + t + ' bln') + ' · ' + rp(sisa) + '</span>' : sisa < 0 ? '<span class="lencana netral">Lebih bayar ' + rp(-sisa) + '</span>' : '';
      return '<button class="kartu kk-kartu" data-kk="' + k.id + '" aria-label="Detail KK ' + e(k.kepala) + '"><div class="atas-kk"><span class="avatar' + (k.status === 'kontrak' ? ' aksen' : '') + '">' + e(inisial(k.kepala)) + '</span><div class="utama-baris" style="min-width:0;flex:1"><b style="display:block">' + e(k.kepala) + '</b><small class="mono" style="color:var(--redup)">KK ' + e(k.noKK) + '</small></div></div>' +
        '<div class="meta"><span class="lencana ' + (k.status === 'kontrak' ? 'aksen' : '') + '">' + (k.status === 'kontrak' ? 'Kontrak' : 'Tetap') + '</span><span class="lencana netral">' + k.anggota.length + ' jiwa</span>' + lencanaIuran + '</div><div class="meta">' + ik('lokasi').replace('<svg', '<svg width="14" height="14" style="fill:none;stroke:currentColor;stroke-width:2"') + e(k.alamat) + '</div></button>';
    }).join('') + '</div>' : kosong(q ? 'Tidak ada warga yang cocok dengan "' + e(saringWarga.q) + '".' : 'Belum ada data KK. Klik "Tambah KK" untuk mulai.', 'warga');
    stagger($('#daftarWarga'));
  }
  HAL.wargaPasca = function (arg) {
    gambarWarga();
    $('#cariWarga').addEventListener('input', function () { saringWarga.q = this.value; gambarWarga(); });
    $$('[data-status]').forEach(function (b) { b.addEventListener('click', function () { saringWarga.status = b.dataset.status; $$('[data-status]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); gambarWarga(); }); });
    $('#daftarWarga').addEventListener('click', function (ev) { var b = ev.target.closest('[data-kk]'); if (b) detailKK(b.dataset.kk); });
    $('[data-kk-baru]').addEventListener('click', function () { formKK(); });
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/warga'); formKK(); }
  };
  function detailKK(id) {
    var k = cariKK(id); if (!k) return;
    var t = tunggakan(k), sisa = sisaKK(k);
    /* T7.3 RT-10: riwayat pembayaran KK ini dari model pembayaran v7
       (aktif saja; yang dibatalkan tidak tampil sebagai pembayaran). */
    var riwayat = pembayaranAktifV7(k.id, 'iuran').slice().sort(function (a, b) { return String(b.tgl).localeCompare(String(a.tgl)); });
    var rincianAlokasi = function (p) {
      var bagian = (p.alokasi || []).map(function (a) { return namaBulan(a.bulan, true) + ' ' + rp(a.jumlah); });
      if ((Number(p.alokasiHutangLama) || 0) > 0) bagian.unshift('Hutang lama ' + rp(p.alokasiHutangLama));
      if ((Number(p.kredit) || 0) > 0) bagian.push('kredit ' + rp(p.kredit));
      return bagian.join(' · ');
    };
    var riwayatHtml = '<h3 style="font-size:15px;margin:16px 0 8px">Riwayat pembayaran iuran</h3>' + (riwayat.length
      ? '<ul class="riwayat-bayar">' + riwayat.map(function (p) {
        return '<li><div class="baris-aksi" style="justify-content:space-between"><span><b>' + rp(p.jumlah) + '</b> · ' + tglPanjang(p.tgl) + '</span><button type="button" class="btn btn-hapus btn-kecil" data-batal-bayar="' + e(p.id) + '">Batalkan</button></div>' +
          '<small style="color:var(--redup)">Alokasi: ' + e(rincianAlokasi(p)) + (p.ket ? ' · ' + e(p.ket) : '') + '</small></li>';
      }).join('') + '</ul>'
      : '<p style="color:var(--redup);font-size:14px;margin:0">Belum ada pembayaran tercatat untuk KK ini.</p>');
    var hlKK = hitungTagihanV7(k).hutangLama;
    var lencanaKK = sisa > 0
      ? '<span class="lencana bahaya">' + (hlKK.sisa > 0 ? (t.length > 0 ? 'Tunggakan ' + t.length + ' bln + hutang lama' : 'Hutang lama') : 'Tunggakan ' + t.length + ' bln') + ' · sisa ' + rp(sisa) + '</span>'
      : sisa < 0 ? '<span class="lencana netral">Lebih bayar ' + rp(-sisa) + '</span>' : '<span class="lencana">Iuran lancar</span>';
    var infoHutangLama = hlKK.status !== 'tidakada'
      ? '<p style="font-size:14px;margin:0 0 14px">Hutang lama' + (hlKK.ket ? ' — ' + e(hlKK.ket) : '') + ' · nominal <b>' + rp(hlKK.nominal) + '</b> · sudah dibayar <b>' + rp(hlKK.terbayar) + '</b> · sisa <b>' + rp(hlKK.sisa) + '</b> ' + lencanaIuran(hlKK) + '</p>'
      : '';
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">' + e(k.kepala) + '</h2><p style="margin:4px 0 0;color:var(--redup)"><span class="mono">KK ' + e(k.noKK) + '</span> · ' + e(k.alamat) + '</p></div><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="baris-aksi" style="margin-bottom:14px"><span class="lencana ' + (k.status === 'kontrak' ? 'aksen' : '') + '">' + (k.status === 'kontrak' ? 'Kontrak' : 'Tetap') + '</span><span class="lencana netral">' + k.anggota.length + ' jiwa</span>' + lencanaKK + '</div>' +
      infoHutangLama +
      '<div class="tabel-wadah"><table><thead><tr><th>Nama</th><th>Hubungan</th><th>NIK</th><th>L/P</th><th class="angka">Umur</th><th>Pekerjaan</th></tr></thead><tbody>' + k.anggota.map(function (a) { return '<tr><td><b>' + e(a.nama) + '</b></td><td>' + e(a.hubungan) + '</td><td class="mono">' + e(a.nik) + '</td><td>' + e(a.jk) + '</td><td class="angka">' + umur(a.tglLahir) + '</td><td>' + e(a.pekerjaan) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      riwayatHtml +
      '<div class="modal-kaki"><button class="btn btn-hapus kiri" data-hapus>Hapus KK</button>' + (k.wa ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + (sisa > 0 ? linkPengingat(k) : waLink(k.wa, 'Halo ' + hormat(k.anggota[0]) + ', ')) + '">' + ik('wa') + (sisa > 0 ? 'Ingatkan iuran' : 'Chat') + '</a>' : '') + '<button class="btn" data-ubah>' + ik('sunting') + 'Ubah</button></div>', function (m) {
      $('[data-ubah]', m).addEventListener('click', function () { tutupModal(function () { formKK(k); }); });
      $$('[data-batal-bayar]', m).forEach(function (b) {
        b.addEventListener('click', function () {
          var p = (D.pembayaran || []).filter(function (x) { return x.id === b.dataset.batalBayar; })[0]; if (!p) return;
          konfirmasi('Batalkan pembayaran ' + k.kepala + '?', 'Pembayaran ' + rp(p.jumlah) + ' tanggal ' + tglPanjang(p.tgl) + ' (' + rincianAlokasi(p) + ') dibatalkan. Baris kas terkait ikut batal dan sisa tunggakan kembali seperti sebelum pembayaran ini.', 'Batalkan pembayaran', function () {
            var hasil = batalPembayaran(p.id);
            if (!hasil.ok) { toast(hasil.pesan || 'Gagal membatalkan pembayaran', 'bahaya'); return; }
            catatLog('batal_pembayaran', 'Batal pembayaran ' + rp(p.jumlah) + ' ' + p.tgl + ' — ' + k.kepala + ' (' + rincianAlokasi(p) + ')');
            toast('Pembayaran ' + k.kepala + ' dibatalkan');
            tutupModal(function () { render(); detailKK(id); });
          });
        });
      });
      $('[data-hapus]', m).addEventListener('click', function () {
        /* PRD 9C: hapus KK membatalkan pembayaran + baris kas terkait
           (menggantikan perilaku lama "kas tetap tersimpan"). */
        var aktif = pembayaranAktifV7(k.id);
        var totalAktif = aktif.reduce(function (s, p) { return s + (Number(p.jumlah) || 0); }, 0);
        var akibat = aktif.length
          ? 'Data anggota terhapus. ' + aktif.length + ' pembayaran (total ' + rp(totalAktif) + ') dan baris kas terkait ikut dibatalkan, saldo kas berkurang ' + rp(totalAktif) + '. Tindakan ini tidak bisa dibatalkan.'
          : 'Data anggota dan riwayat iurannya ikut terhapus. Tindakan ini tidak bisa dibatalkan.';
        konfirmasi('Hapus KK ' + k.kepala + '?', akibat, 'Hapus', function () {
          aktif.map(function (p) { return p.id; }).forEach(function (pid) { batalPembayaran(pid); });
          catatLog('hapus_kk', 'Hapus KK: ' + k.kepala + ' (' + k.alamat + ')' + (aktif.length ? ' · ' + aktif.length + ' pembayaran ' + rp(totalAktif) + ' ikut dibatalkan' : ''));
          D.kk = D.kk.filter(function (x) { return x !== k; }); Object.keys(D.iuran).forEach(function (b) { delete D.iuran[b][k.id]; }); simpan(); render(); toast('KK ' + k.kepala + ' dihapus');
        });
      });
    });
  }
  var HUB = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Lainnya'];
  var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
  var KAWIN = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];
  function opsi(arr, nilai) { return arr.map(function (x) { return '<option' + (x === nilai ? ' selected' : '') + '>' + e(x) + '</option>'; }).join(''); }
  function barisAnggota(a, i) {
    a = a || { jk: 'L', hubungan: i === 0 ? 'Kepala Keluarga' : 'Anak', agama: 'Islam', kawin: i === 0 ? 'Kawin' : 'Belum Kawin' };
    var p = 'a' + i + '-' + Math.random().toString(36).slice(2, 6);
    return '<div class="anggota-baris" data-anggota><div class="kepala-baris"><span>' + (i === 0 ? 'Kepala keluarga' : 'Anggota') + '</span>' + (i === 0 ? '' : '<button type="button" class="btn btn-hapus btn-kecil" data-hapus-anggota>Hapus</button>') + '</div><div class="form-grid">' +
      bid(p + 'n', 'Nama lengkap', '<input id="' + p + 'n" name="nama" required autocomplete="off" value="' + e(a.nama) + '">') +
      bid(p + 'k', 'NIK', '<input id="' + p + 'k" name="nik" inputmode="numeric" pattern="\\d{16}" maxlength="16" title="NIK 16 angka" value="' + e(a.nik) + '">') +
      bid(p + 'h', 'Hubungan', '<select id="' + p + 'h" name="hubungan">' + opsi(HUB, a.hubungan) + '</select>') +
      bid(p + 'j', 'Jenis kelamin', '<select id="' + p + 'j" name="jk"><option value="L"' + (a.jk === 'L' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (a.jk === 'P' ? ' selected' : '') + '>Perempuan</option></select>') +
      bid(p + 't', 'Tempat lahir', '<input id="' + p + 't" name="tempatLahir" value="' + e(a.tempatLahir) + '">') +
      bid(p + 'd', 'Tanggal lahir', '<input id="' + p + 'd" name="tglLahir" type="date" value="' + e(a.tglLahir) + '">') +
      bid(p + 'g', 'Agama', '<select id="' + p + 'g" name="agama">' + opsi(AGAMA, a.agama) + '</select>') +
      bid(p + 'w', 'Status kawin', '<select id="' + p + 'w" name="kawin">' + opsi(KAWIN, a.kawin) + '</select>') +
      bid(p + 'p', 'Pekerjaan', '<input id="' + p + 'p" name="pekerjaan" value="' + e(a.pekerjaan) + '">') + '</div></div>';
  }
  function bid(id, label, kontrol, bantuan) { return '<div class="bidang"><label for="' + id + '">' + label + '</label>' + kontrol + (bantuan ? '<small>' + bantuan + '</small>' : '') + '</div>'; }
  function formKK(k) {
    var baru = !k; k = k || { status: 'tetap', anggota: [] };
    var ang = k.anggota.length ? k.anggota : [null];
    modal('<form id="fKK" novalidate><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Tambah KK' : 'Ubah KK') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' + bid('fNoKK', 'No. KK', '<input id="fNoKK" name="noKK" inputmode="numeric" maxlength="16" value="' + e(k.noKK) + '">', '16 angka sesuai kartu keluarga') +
      bid('fAlamat', 'Alamat / blok', '<input id="fAlamat" name="alamat" required value="' + e(k.alamat) + '" placeholder="Blok A No. 1">') +
      bid('fStatus', 'Status tinggal', '<select id="fStatus" name="status"><option value="tetap"' + (k.status === 'tetap' ? ' selected' : '') + '>Tetap</option><option value="kontrak"' + (k.status === 'kontrak' ? ' selected' : '') + '>Kontrak / kos</option></select>') +
      bid('fWA', 'No. WhatsApp', '<input id="fWA" name="wa" inputmode="tel" value="' + e(k.wa) + '" placeholder="0812…">') + '</div>' +
      /* T8.2 RT-11 (Pilihan B): hutang lama per KK = 1 nominal rupiah +
         keterangan dari buku manual (model T8.1 hutangLamaKK). Kosong
         atau 0 = tidak ada hutang lama. Field lama bulanMulai /
         bulanNunggakAwal tidak lagi ditulis dari formulir ini; field
         lama yang sudah ada di KK dibiarkan (migrasi yang mengurus). */
      '<h3 style="font-size:15px;margin:6px 0 10px">Hutang lama iuran (boleh kosong)</h3>' +
      '<p style="color:var(--redup);font-size:13px;margin:0 0 10px">Isi total hutang lama dari buku manual. Rincian per bulan tidak perlu diisi di sini.</p><div class="form-grid">' +
      bid('fHutangNominal', 'Nominal hutang lama (Rp)', '<input id="fHutangNominal" name="hutangAwalNominal" inputmode="numeric" value="' + e(Number(k.hutangAwalNominal) > 0 ? k.hutangAwalNominal : '') + '" placeholder="0">', 'Total hutang sebelum web dipakai, dari buku manual.') +
      bid('fHutangKet', 'Keterangan hutang lama', '<input id="fHutangKet" name="hutangAwalKet" value="' + e(k.hutangAwalKet || '') + '" placeholder="tunggakan iuran selama 1 tahun">', 'Wajib bila nominal diisi.') + '</div>' +
      '<h3 style="font-size:15px;margin:6px 0 10px">Anggota keluarga</h3><div id="wadahAnggota">' + ang.map(barisAnggota).join('') + '</div>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="tambahAnggota">' + ik('tambah') + 'Tambah anggota</button>' +
      '<p id="galatKK" role="alert" style="color:var(--bahaya);font-weight:600;margin:12px 0 0"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      var wadah = $('#wadahAnggota', m);
      $('#tambahAnggota', m).addEventListener('click', function () { wadah.insertAdjacentHTML('beforeend', barisAnggota(null, wadah.children.length)); $('input', wadah.lastElementChild).focus(); });
      wadah.addEventListener('click', function (ev) { if (ev.target.closest('[data-hapus-anggota]')) ev.target.closest('[data-anggota]').remove(); });
      $('#fKK', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target, galat = '';
        var anggota = $$('[data-anggota]', f).map(function (b) { var o = {}; $$('input,select', b).forEach(function (x) { o[x.name] = x.value.trim(); }); return o; }).filter(function (a) { return a.nama; });
        var hutangIsi = f.hutangAwalNominal.value.trim(), hutangKetIsi = f.hutangAwalKet.value.trim();
        var hutangAngka = hutangIsi.replace(/[.\s]/g, '');
        if (!f.alamat.value.trim()) galat = 'Alamat wajib diisi.';
        else if (!anggota.length) galat = 'Isi minimal nama kepala keluarga.';
        else if (f.noKK.value && !/^\d{16}$/.test(f.noKK.value)) galat = 'No. KK harus 16 angka.';
        else if (anggota.some(function (a) { return a.nik && !/^\d{16}$/.test(a.nik); })) galat = 'NIK harus 16 angka (atau kosongkan dulu).';
        else if (hutangIsi && !/^\d+$/.test(hutangAngka)) galat = 'Nominal hutang lama harus angka 0 atau lebih.';
        else if (hutangAngka && Number(hutangAngka) > 0 && !hutangKetIsi) galat = 'Keterangan hutang lama wajib diisi bila nominal diisi.';
        $('#galatKK', f).textContent = galat;
        if (galat) { var p = $('#galatKK', f); p.classList.remove('cap'); void p.offsetWidth; p.classList.add('cap'); return; }
        var data = { noKK: f.noKK.value.trim(), alamat: f.alamat.value.trim(), status: f.status.value, wa: f.wa.value.trim(), anggota: anggota, kepala: anggota[0].nama };
        if (baru) { data.id = idBaru('kk'); data.dibuat = hariIni(); D.kk.push(data); } else Object.assign(k, data);
        var kkSimpan = baru ? data : k;
        /* T8.2: nominal 0/kosong = kedua field dihapus (konsisten
           dengan model T8.1: tanpa nominal > 0 status 'tidakada'). */
        if (hutangAngka && Number(hutangAngka) > 0) { kkSimpan.hutangAwalNominal = Number(hutangAngka); kkSimpan.hutangAwalKet = hutangKetIsi; }
        else { delete kkSimpan.hutangAwalNominal; delete kkSimpan.hutangAwalKet; }
        catatLog(baru ? 'tambah_kk' : 'ubah_kk', (baru ? 'Tambah KK: ' : 'Ubah KK: ') + data.kepala + ' (' + data.alamat + ')');
        simpan(); tutupModal(); render(); toast(baru ? 'KK ' + data.kepala + ' ditambahkan' : 'Perubahan disimpan');
      });
    });
  }

  // --- Iuran (T7.3: jalur tetap + bayar dinamis + rekap, model T7.2)
  var iuranBulan = bulanKey(), iuranSaring = 'semua', iuranTab = 'bulan', saringIuran = { q: '' };
  var dinamisKK = '', dinamisJumlah = '', dinamisTgl = hariIni(), dinamisKet = '', dinamisPratinjau = null;
  /* Status selalu berteks + sisa Rp (SISTEM-DESAIN-V7 4A: warna hanya
     penguat). Lunas = token utama, Sebagian = token peringatan baru,
     Belum = token bahaya. */
  function lencanaIuran(r) {
    if (r.status === 'lunas') return '<span class="lencana">' + ik('cek') + 'Lunas</span>';
    if (r.status === 'sebagian') return '<span class="lencana sebagian">Sebagian · sisa ' + rp(r.sisa) + '</span>';
    return '<span class="lencana bahaya">Belum · ' + rp(r.sisa) + '</span>';
  }
  function barisBulanKK(kk, bulan) {
    return tagihanKK(kk, bulan).filter(function (r) { return r.bulan === bulan; })[0] || null;
  }
  function pembayaranBulan(kkId, bulan) {
    return pembayaranAktifV7(kkId, 'iuran').filter(function (p) { return (p.alokasi || []).some(function (a) { return a.bulan === bulan; }); });
  }
  function tglBayarTerakhir(kkId) {
    var t = '';
    pembayaranAktifV7(kkId, 'iuran').forEach(function (p) { if (p.tgl > t) t = p.tgl; });
    return t;
  }
  HAL.iuran = function (arg) {
    if (arg === 'dinamis') iuranTab = 'dinamis';
    var tab = [['bulan', 'Per bulan'], ['dinamis', 'Bayar dinamis'], ['rekap', 'Rekap']];
    return kepalaHal('Iuran bulanan', rp(nominalBerlaku(bulanKey())) + ' per KK per bulan · ' + namaRT(), '<div class="chip-grup" role="tablist" aria-label="Tampilan iuran">' + tab.map(function (t) { return '<button class="chip" role="tab" data-tab="' + t[0] + '" aria-selected="' + (iuranTab === t[0]) + '" aria-pressed="' + (iuranTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariIuran">Cari iuran</label><input id="cariIuran" type="search" placeholder="Cari nama kepala KK…" value="' + e(saringIuran.q) + '"></div></div>' +
      '<div id="isiIuran"></div>';
  };
  function gambarIuran() {
    var w = $('#isiIuran'); if (!w) return;
    if (iuranTab === 'rekap') return gambarRekap(w);
    if (iuranTab === 'dinamis') return gambarDinamis(w);
    /* RT-2 jalur tetap: status + sisa per (KK, bulan) dari tagihanKK.
       KK yang belum ditagih bulan itu tidak tampil di bulan itu. */
    var b = iuranBulan;
    var semuaBaris = D.kk.map(function (k) { return { k: k, r: barisBulanKK(k, b) }; }).filter(function (x) { return !!x.r; });
    var lunasN = semuaBaris.filter(function (x) { return x.r.status === 'lunas'; }).length;
    var pers = semuaBaris.length ? Math.round(lunasN / semuaBaris.length * 100) : 0;
    var totalTagihan = semuaBaris.reduce(function (s, x) { return s + x.r.nominal; }, 0);
    var idCocok = {};
    saringDaftarIuran(D.kk, saringIuran.q).forEach(function (k) { idCocok[k.id] = true; });
    var daftar = semuaBaris.filter(function (x) {
      return idCocok[x.k.id] && (iuranSaring === 'semua' || x.r.status === iuranSaring);
    }).sort(function (a, c) { return a.k.alamat.localeCompare(c.k.alamat, 'id', { numeric: true }); });
    w.innerHTML = '<div class="kartu" style="margin-bottom:16px"><div class="ringkas-iuran"><div class="cincin" style="--p:' + pers + '" data-label="' + pers + '%" role="img" aria-label="' + pers + ' persen lunas"></div><div style="flex:1;min-width:180px">' +
      '<div class="bulan-nav"><button class="btn btn-garis btn-ikon" data-geser="-1" aria-label="Bulan sebelumnya">' + ik('kiri') + '</button><b aria-live="polite">' + namaBulan(b) + '</b><button class="btn btn-garis btn-ikon" data-geser="1" aria-label="Bulan berikutnya"' + (b >= bulanKey() ? ' disabled' : '') + '>' + ik('kanan') + '</button></div>' +
      '<p style="margin:10px 0 0;color:var(--redup)">Terkumpul <b style="color:var(--teks)">' + rp(terkumpulPerBulan(b)) + '</b> dari ' + rp(totalTagihan) + ' · ' + lunasN + '/' + semuaBaris.length + ' KK lunas · nominal bulan ini ' + rp(nominalBerlaku(b)) + '</p></div>' +
      '<div class="baris-aksi"><button class="btn btn-garis" id="salinRekapWA">' + ik('bagikan') + 'Salin daftar belum bayar</button></div></div></div>' +
      '<div class="alat"><div class="chip-grup" role="group" aria-label="Saring status bayar">' + [['semua', 'Semua'], ['belum', 'Belum'], ['sebagian', 'Sebagian'], ['lunas', 'Lunas']].map(function (s) { return '<button class="chip" data-saring="' + s[0] + '" aria-pressed="' + (iuranSaring === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kartu" style="padding:6px 18px">' + (daftar.length ? '<ul class="daftar stagger">' + daftar.map(function (x) {
        var k = x.k, r = x.r, l = r.status === 'lunas';
        var tglLunas = (D.iuran[b] && D.iuran[b][k.id]) || tglBayarTerakhir(k.id);
        return '<li><span class="avatar' + (l ? '' : ' aksen') + '">' + e(inisial(k.kepala)) + '</span><div class="utama-baris"><b>' + e(k.kepala) + '</b><small>' + e(k.alamat) + (l && tglLunas ? ' · dibayar ' + tglPanjang(tglLunas) : r.terbayar > 0 ? ' · sudah dibayar ' + rp(r.terbayar) : '') + '</small></div>' + lencanaIuran(r) +
          (!l && k.wa ? '<a class="btn btn-wa btn-kecil btn-ikon" target="_blank" rel="noopener" href="' + linkPengingat(k) + '" aria-label="Kirim pengingat WA ke ' + e(k.kepala) + '" title="Kirim pengingat WA">' + ik('wa') + '</a>' : '') +
          (l
            ? '<button class="btn btn-garis btn-kecil tombol-lunas" data-batal-lunas="' + k.id + '" aria-pressed="true" aria-label="Batalkan lunas ' + e(k.kepala) + ' ' + namaBulan(b) + '">' + ik('cek') + 'Lunas · Batalkan</button>'
            : '<button class="btn btn-garis btn-kecil" data-bayar-sebagian="' + k.id + '" aria-label="Bayar sebagian ' + e(k.kepala) + ' ' + namaBulan(b) + '">Bayar sebagian</button>' +
              '<button class="btn btn-garis btn-kecil tombol-lunas" data-lunas="' + k.id + '" aria-pressed="false" aria-label="Catat lunas ' + e(k.kepala) + ' ' + namaBulan(b) + ' sebesar ' + rp(r.sisa) + '">Lunas ' + rp(r.sisa) + '</button>') + '</li>';
      }).join('') + '</ul>' : kosong(saringIuran.q ? 'Tidak ada KK yang cocok dengan "' + e(saringIuran.q) + '".' : iuranSaring === 'belum' ? 'Tidak ada KK berstatus Belum bulan ini.' : iuranSaring === 'sebagian' ? 'Tidak ada KK berstatus Sebagian bulan ini.' : iuranSaring === 'lunas' ? 'Belum ada KK lunas bulan ini.' : 'Tidak ada KK yang ditagih bulan ini.', 'cek')) + '</div>';
    stagger(w);
  }
  /* T8.3 (PRD 6B RT-2 + 7A): bayar sebagian khusus bulan pilihan di
     tab Per bulan. Memakai jalur bulan tujuan buatPembayaranIuran —
     hanya bulan yang dipilih yang berkurang, hutang lama dan bulan
     lain tidak disentuh; kelebihan di atas sisa bulan itu jadi kredit.
     Pratinjau dihitung ulang tiap jumlah/tanggal berubah; tombol
     simpan mati sampai jumlah dan tanggal valid. */
  function modalBayarSebagian(kk, bulan) {
    var barisAwal = barisBulanKK(kk, bulan);
    if (!barisAwal || barisAwal.sisa <= 0) return;
    var html = '<div class="modal-kepala"><div><h2 id="modalJudul">Bayar sebagian — ' + e(kk.kepala) + ' · ' + namaBulan(bulan) + '</h2></div><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      bid('bsJumlah', 'Jumlah uang diterima (Rp)', '<input id="bsJumlah" inputmode="numeric" placeholder="20.000">') +
      bid('bsTgl', 'Tanggal bayar', '<input id="bsTgl" type="date" value="' + e(hariIni()) + '">', 'Boleh mundur (catat susulan), tidak boleh masa depan') +
      bid('bsKet', 'Keterangan (boleh kosong)', '<input id="bsKet" placeholder="mis. Bayar tunai ke bendahara">') + '</div>' +
      '<p id="bsGalat" role="alert" style="color:var(--bahaya);font-weight:700;margin:10px 0 0"></p>' +
      '<div class="pratinjau-alokasi" id="bsPratinjau"></div>' +
      '<div class="modal-kaki"><button class="btn btn-garis" data-tutup>Batal</button><button class="btn" id="bsSimpan" disabled>' + ik('cek') + 'Simpan pembayaran</button></div>';
    modal(html, function (m) {
      var inJumlah = $('#bsJumlah', m), inTgl = $('#bsTgl', m), inKet = $('#bsKet', m);
      var galat = $('#bsGalat', m), pratinjau = $('#bsPratinjau', m), simpanBtn = $('#bsSimpan', m);
      var segarkan = function () {
        var baris = barisBulanKK(kk, bulan);
        var sisaSekarang = baris ? baris.sisa : 0;
        var jumlah = Number(String(inJumlah.value).replace(/\D/g, '')) || 0;
        var tgl = inTgl.value;
        var pesanGalat = jumlah <= 0 ? 'Isi jumlah uang diterima lebih dari 0.' : !tglValidV7(tgl) ? 'Tanggal bayar tidak valid.' : tgl > hariIni() ? 'Tanggal bayar tidak boleh di masa depan.' : '';
        galat.textContent = pesanGalat;
        simpanBtn.disabled = !!pesanGalat;
        var keBulan = Math.min(jumlah, sisaSekarang);
        var sisaSesudah = sisaSekarang - keBulan;
        var lebih = jumlah - keBulan;
        pratinjau.innerHTML = '<h3>Pratinjau untuk ' + e(kk.kepala) + ' — ' + namaBulan(bulan) + '</h3>' +
          '<p>Sisa ' + namaBulan(bulan) + ' sekarang: <b>' + rp(sisaSekarang) + '</b>.</p>' +
          (jumlah > 0
            ? '<p>Dari bayaran ini <b>' + rp(keBulan) + '</b> masuk ke ' + namaBulan(bulan) + '. Sisa ' + namaBulan(bulan) + ' sesudah bayar: <b>' + rp(sisaSesudah) + '</b>.</p>' +
              (lebih > 0 ? '<p>Kelebihan <b>' + rp(lebih) + '</b> menjadi kredit untuk bulan berikutnya.</p>' : '')
            : '<p>Isi jumlah uang diterima untuk melihat pratinjau.</p>') +
          '<p>Pembayaran ini hanya untuk ' + namaBulan(bulan) + '. Hutang lama dan bulan lain tidak berubah.</p>';
      };
      m.addEventListener('input', segarkan);
      m.addEventListener('change', segarkan);
      segarkan();
      simpanBtn.addEventListener('click', function () {
        var jumlah = Number(String(inJumlah.value).replace(/\D/g, '')) || 0;
        var hasil = buatPembayaranIuran(kk.id, jumlah, inTgl.value, inKet.value.trim(), bulan);
        if (!hasil.ok) { galat.textContent = hasil.pesan || 'Gagal menyimpan pembayaran'; toast(hasil.pesan || 'Gagal menyimpan pembayaran', 'bahaya'); return; }
        var barisSesudah = barisBulanKK(kk, bulan);
        var sisaSesudah = barisSesudah ? barisSesudah.sisa : 0;
        catatLog('tambah_iuran', 'Bayar sebagian ' + namaBulan(bulan) + ' ' + rp(jumlah) + ' ' + inTgl.value + ' — ' + kk.kepala + ' (sisa bulan sesudah ' + rp(sisaSesudah) + ')');
        tutupModal();
        gambarIuran();
        toast('Pembayaran sebagian ' + kk.kepala + ' ' + namaBulan(bulan) + ' ' + rp(jumlah) + ' tersimpan · sisa bulan ' + rp(sisaSesudah));
      });
    });
  }
  /* RT-3 Bayar dinamis (layar emas): rincian tagihan + pratinjau alokasi
     wajib sebelum simpan. Rincian dan pratinjau berupa daftar bertumpuk
     per bulan (bukan tabel lebar) supaya di 320px tidak geser samping;
     Status+Sisa digabung dalam satu lencana per baris. */
  function htmlBarisTagihan(r, dariBayaran) {
    return '<div class="baris-tagihan"><span class="bt-bulan">' + namaBulan(r.bulan) + '</span><span class="bt-angka">' + (dariBayaran != null ? rp(dariBayaran) : (r.sisa > 0 ? rp(r.sisa) : '—')) + '</span>' +
      '<span class="bt-rinci"><span>Tagihan <b>' + rp(r.nominal) + '</b></span><span>Sudah dibayar <b>' + rp(r.terbayar) + '</b></span>' + lencanaIuran(r) + '</span></div>';
  }
  /* T8.2: baris hutang lama (paling atas rincian/pratinjau bayar
     dinamis). Pola sama dengan htmlBarisTagihan; lencana status
     berteks dari lencanaIuran (status hutang lama: lunas/sebagian/
     belum). dariBayaran != null = mode pratinjau. */
  function htmlBarisHutangLama(h, ket, dariBayaran) {
    var rinci = dariBayaran != null
      ? '<span>Dari bayaran ini <b>' + rp(dariBayaran) + '</b></span>' + lencanaIuran(h)
      : '<span>Tagihan <b>' + rp(h.nominal) + '</b></span><span>Sudah dibayar <b>' + rp(h.terbayar) + '</b></span>' + lencanaIuran(h);
    if (ket) rinci += '<span>' + e(ket) + '</span>';
    return '<div class="baris-tagihan"><span class="bt-bulan">Hutang lama</span><span class="bt-angka">' + (dariBayaran != null ? rp(dariBayaran) : (h.sisa > 0 ? rp(h.sisa) : '—')) + '</span>' +
      '<span class="bt-rinci">' + rinci + '</span></div>';
  }
  function htmlPratinjauDinamis(kk, jumlah, tgl, hasil) {
    var allocPerBulan = {};
    hasil.alokasi.forEach(function (a) { allocPerBulan[a.bulan] = a.jumlah; });
    var pertamaDialokasi = hasil.alokasi.length ? hasil.alokasi[0].bulan : '';
    var adaHutang = hasil.hutangLamaSesudah && hasil.hutangLamaSesudah.status !== 'tidakada';
    var baris = (adaHutang ? htmlBarisHutangLama(hasil.hutangLamaSesudah, kk.hutangAwalKet || '', hasil.alokasiHutangLama || 0) : '') + hasil.sesudah.map(function (r) {
      var dari = allocPerBulan[r.bulan] || 0;
      return '<div class="baris-tagihan"><span class="bt-bulan">' + namaBulan(r.bulan) + (r.bulan === pertamaDialokasi ? ' (tertua)' : '') + '</span><span class="bt-angka">' + rp(dari) + '</span>' +
        '<span class="bt-rinci"><span>Dari bayaran ini <b>' + rp(dari) + '</b></span>' + lencanaIuran(r) + '</span></div>';
    }).join('');
    return '<div class="pratinjau-alokasi"><h3>Pratinjau alokasi untuk ' + e(kk.kepala) + ' — periksa dulu sebelum simpan</h3>' +
      '<p>Uang <b>' + rp(jumlah) + '</b> ' + (adaHutang ? 'dipakai ke hutang lama dulu, baru ke bulan tertua.' : 'dipakai ke bulan tertua dulu.') + ' Tanggal bayar: <b>' + tglPanjang(tgl) + '</b>.</p>' + baris +
      '<p style="margin-top:10px">Sisa sesudah bayar: <b>' + rp(hasil.sisaSesudah) + '</b>.' +
      (hasil.lebihBayar > 0 ? ' Kelebihan <b>' + rp(hasil.lebihBayar) + '</b> menjadi kredit untuk bulan berikutnya.' : '') +
      ' Kas RT hanya bertambah <b>' + rp(jumlah) + '</b> (uang yang benar-benar diterima), tercatat 1 baris masuk tanggal ' + tglPanjang(tgl) + '.</p></div>';
  }
  function gambarDinamis(w) {
    var kk = dinamisKK ? cariKK(dinamisKK) : null;
    var urutKK = D.kk.slice().sort(function (a, c) { return a.alamat.localeCompare(c.alamat, 'id', { numeric: true }); });
    var rincian = '';
    if (kk) {
      var hitung = hitungTagihanV7(kk), rows = hitung.baris, hl = hitung.hutangLama, sisa = sisaKK(kk);
      var nBulanSisa = rows.filter(function (r) { return r.sisa > 0; }).length;
      var rincianSisa = [];
      if (hl.sisa > 0) rincianSisa.push('hutang lama');
      if (nBulanSisa > 0) rincianSisa.push(nBulanSisa + ' bulan');
      var totalSisaTeks = sisa > 0
        ? 'Total sisa tunggakan <b>' + rp(sisa) + '</b>' + (rincianSisa.length ? ' (' + rincianSisa.join(' + ') + ')' : '')
        : sisa < 0 ? 'Lebih bayar (kredit) <b>' + rp(-sisa) + '</b> untuk bulan berikutnya' : 'Tidak ada tunggakan';
      var barisHtml = (hl.status !== 'tidakada' ? htmlBarisHutangLama(hl, hl.ket) : '') + rows.map(function (r) { return htmlBarisTagihan(r); }).join('');
      rincian = '<h3 style="font-size:15px;margin:14px 0 4px">Rincian tagihan ' + e(kk.kepala) + '</h3><p style="color:var(--redup);font-size:14px;margin:0 0 6px">' + totalSisaTeks + '</p>' +
        (barisHtml || '<p style="color:var(--redup)">KK ini belum punya bulan tagihan.</p>');
    } else {
      rincian = '<p style="color:var(--redup);font-size:14px;margin:14px 0 0">Pilih keluarga dulu untuk melihat rincian tagihannya.</p>';
    }
    var pratinjau = '';
    if (kk && dinamisPratinjau && dinamisPratinjau.kkId === kk.id) {
      pratinjau = htmlPratinjauDinamis(kk, dinamisPratinjau.jumlah, dinamisPratinjau.tgl, alokasiPembayaran(kk, dinamisPratinjau.jumlah, bulanKey()));
    }
    w.innerHTML = '<div class="kartu"><p style="color:var(--redup);font-size:14px;margin:0 0 14px">Untuk warga menunggak, cicil, atau bayar sebagian. Uang dipakai ke hutang lama dulu (bila ada), lalu ke bulan tertua. Pratinjau alokasi wajib diperiksa sebelum simpan.</p>' +
      '<div class="form-grid">' +
      bid('dinamisKK', 'Keluarga', '<select id="dinamisKK"><option value="">— Pilih keluarga —</option>' + urutKK.map(function (k) { return '<option value="' + e(k.id) + '"' + (k.id === dinamisKK ? ' selected' : '') + '>' + e(k.kepala) + ' — ' + e(k.alamat) + '</option>'; }).join('') + '</select>') +
      bid('dinamisTgl', 'Tanggal bayar', '<input id="dinamisTgl" type="date" value="' + e(dinamisTgl) + '">', '<span id="dinamisTglTampil">' + tglPanjang(dinamisTgl) + '</span> · boleh mundur (catat susulan), tidak boleh masa depan') +
      bid('dinamisJumlah', 'Jumlah uang diterima (Rp)', '<input id="dinamisJumlah" inputmode="numeric" value="' + e(dinamisJumlah) + '" placeholder="35.000">') +
      bid('dinamisKet', 'Keterangan (boleh kosong)', '<input id="dinamisKet" value="' + e(dinamisKet) + '" placeholder="mis. Bayar tunai ke bendahara">') + '</div>' +
      '<div id="dinamisRincian">' + rincian + '</div>' +
      '<p id="dinamisGalat" role="alert" style="color:var(--bahaya);font-weight:700;margin:10px 0 0"></p>' +
      '<div id="dinamisPratinjau">' + pratinjau + '</div>' +
      '<div class="baris-aksi" style="margin-top:14px"><button type="button" class="btn btn-garis" id="btnPratinjau">Lihat pratinjau alokasi</button><button type="button" class="btn" id="btnSimpanDinamis"' + (pratinjau ? '' : ' disabled') + '>' + ik('cek') + 'Simpan pembayaran</button></div>' +
      '<p style="color:var(--redup);font-size:13px;margin:10px 0 0">Tombol simpan aktif sesudah pratinjau tampil. Mengubah keluarga, jumlah, tanggal, atau keterangan mewajibkan pratinjau ulang.</p></div>';
    stagger(w);
  }
  function gambarRekap(w) {
    /* RT-5: sel berisi status + sisa per bulan (bukan hanya centang),
       kolom sisa total dari sisaKK, baris total terkumpul dari
       terkumpulPerBulan (pembayaran nyata per bulan tagihan). */
    var bln = bulanTagihan().slice(-6);
    var kkTampil = saringDaftarIuran(D.kk, saringIuran.q);
    w.innerHTML = '<div class="alat"><p style="margin:0;color:var(--redup);flex:1">Rekap ' + bln.length + ' bulan terakhir. Tiap bulan berisi status dan sisa.</p><button class="btn btn-garis" data-csv="iuran">' + ik('unduh') + 'Ekspor CSV</button></div>' +
      (kkTampil.length ? '<div class="tabel-wadah"><table><thead><tr><th>Kepala keluarga</th>' + bln.map(function (b) { return '<th>' + namaBulan(b, true) + '</th>'; }).join('') + '<th class="angka">Sisa total</th></tr></thead><tbody>' +
      kkTampil.map(function (k) {
        var sisa = Math.max(sisaKK(k), 0);
        return '<tr><td><b>' + e(k.kepala) + '</b><br><small style="color:var(--redup)">' + e(k.alamat) + '</small></td>' + bln.map(function (b) {
          var r = barisBulanKK(k, b);
          return r ? '<td class="sel-' + r.status + '">' + lencanaIuran(r) + '</td>' : '<td><span class="lencana netral">Belum ditagih</span></td>';
        }).join('') + '<td class="angka ' + (sisa ? 'keluar' : '') + '">' + (sisa ? '<b>' + rp(sisa) + '</b>' : '–') + '</td></tr>';
      }).join('') +
      '</tbody><tfoot><tr><th>Total terkumpul</th>' + bln.map(function (b) { return '<th class="angka">' + rp(terkumpulPerBulan(b)) + '</th>'; }).join('') + '<th class="angka">' + rp(totalTunggakan()) + '</th></tr></tfoot></table></div>' : kosong(saringIuran.q ? 'Tidak ada KK yang cocok dengan "' + e(saringIuran.q) + '".' : 'Tidak ada data.', 'cek'));
  }
  HAL.iuranPasca = function (arg) {
    if (arg === 'dinamis') iuranTab = 'dinamis';
    gambarIuran();
    $('#cariIuran').addEventListener('input', function () { saringIuran.q = this.value; gambarIuran(); });
    $$('[data-tab]').forEach(function (t) { t.addEventListener('click', function () { iuranTab = t.dataset.tab; $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === t); x.setAttribute('aria-pressed', x === t); }); gambarIuran(); }); });
    var isi = $('#isiIuran');
    var batalkanPratinjau = function () {
      dinamisPratinjau = null;
      var pv = $('#dinamisPratinjau'); if (pv) pv.innerHTML = '';
      var sb = $('#btnSimpanDinamis'); if (sb) sb.disabled = true;
    };
    isi.addEventListener('change', function (ev) {
      if (ev.target.id === 'dinamisKK') { dinamisKK = ev.target.value; dinamisPratinjau = null; gambarIuran(); var sel = $('#dinamisKK'); if (sel) sel.focus(); }
      if (ev.target.id === 'dinamisTgl') {
        dinamisTgl = ev.target.value; batalkanPratinjau();
        var tampil = $('#dinamisTglTampil'); if (tampil) tampil.textContent = tglPanjang(dinamisTgl);
      }
    });
    isi.addEventListener('input', function (ev) {
      if (ev.target.id === 'dinamisJumlah') { dinamisJumlah = ev.target.value; batalkanPratinjau(); }
      if (ev.target.id === 'dinamisKet') { dinamisKet = ev.target.value; batalkanPratinjau(); }
    });
    isi.addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-geser]'), s = ev.target.closest('[data-saring]'), l = ev.target.closest('[data-lunas]'), bl = ev.target.closest('[data-batal-lunas]'), bs = ev.target.closest('[data-bayar-sebagian]');
      if (g) { iuranBulan = geserBulan(iuranBulan, +g.dataset.geser); gambarIuran(); }
      if (s) { iuranSaring = s.dataset.saring; gambarIuran(); }
      if (ev.target.closest('#salinRekapWA')) salinBelumBayar();
      if (bs) {
        /* T8.3: bayar sebagian bulan pilihan — modal pratinjau bulan
           itu saja (modalBayarSebagian), jalur bulan tujuan. */
        var kBS = cariKK(bs.dataset.bayarSebagian);
        if (kBS) modalBayarSebagian(kBS, iuranBulan);
      }
      if (l) {
        /* RT-2: tombol Lunas membuat 1 pembayaran sebesar sisa bulan itu
           (bulanTujuan), tanggal hari ini. */
        var idL = l.dataset.lunas, kL = cariKK(idL), rL = kL && barisBulanKK(kL, iuranBulan);
        if (!rL || rL.sisa <= 0) return;
        var hasilL = buatPembayaranIuran(idL, rL.sisa, hariIni(), '', iuranBulan);
        if (!hasilL.ok) { toast(hasilL.pesan || 'Gagal mencatat lunas', 'bahaya'); return; }
        catatLog('tambah_iuran', 'Iuran lunas ' + namaBulan(iuranBulan) + ' — ' + kL.kepala + ' (' + rp(rL.sisa) + ')');
        gambarIuran();
        var tb = $('[data-batal-lunas="' + idL + '"]'); if (tb) { tb.classList.add('cap'); tb.focus(); }
        toast(kL.kepala + ' lunas ' + namaBulan(iuranBulan) + ' · masuk kas ' + rp(rL.sisa));
      }
      if (bl) {
        /* Batal lewat konfirmasi yang menyebut nama KK + bulan + jumlah
           alokasi bulan itu, lalu batalAlokasiBulan per pembayaran
           beralokasi bulan itu (T7.9, PRD 7A-5): hanya alokasi bulan
           yang diklik yang dibatalkan, bulan lain dari pembayaran
           dinamis yang sama tetap utuh dan baris kas hanya berkurang
           sebesar alokasi bulan itu. */
        var idB = bl.dataset.batalLunas, kB = cariKK(idB);
        var bayarBulan = pembayaranBulan(idB, iuranBulan);
        var alokasiBulan = bayarBulan.reduce(function (s2, p) { return s2 + (p.alokasi || []).filter(function (a) { return a.bulan === iuranBulan; }).reduce(function (s3, a) { return s3 + (Number(a.jumlah) || 0); }, 0); }, 0);
        var totalBayar = bayarBulan.reduce(function (s2, p) { return s2 + (Number(p.jumlah) || 0); }, 0);
        var catatanDinamis = totalBayar !== alokasiBulan ? ' Pembayaran ini juga menjangkau bulan lain — hanya alokasi bulan ini yang dibatalkan, bulan lain tetap seperti semula, dan baris kas hanya berkurang ' + rp(alokasiBulan) + '.' : ' Baris kas terkait ikut dibatalkan.';
        konfirmasi('Batalkan lunas ' + kB.kepala + ' ' + namaBulan(iuranBulan) + '?', 'Pembayaran ' + kB.kepala + ' bulan ' + namaBulan(iuranBulan) + ' sebesar ' + rp(alokasiBulan) + ' dibatalkan. Status bulan itu kembali Belum/Sebagian.' + catatanDinamis, 'Batalkan', function () {
          bayarBulan.map(function (p) { return p.id; }).forEach(function (pid) { batalAlokasiBulan(pid, iuranBulan); });
          catatLog('hapus_iuran', 'Batal lunas ' + namaBulan(iuranBulan) + ' — ' + kB.kepala + ' (' + rp(alokasiBulan) + ')');
          gambarIuran();
          toast('Status lunas ' + kB.kepala + ' ' + namaBulan(iuranBulan) + ' dibatalkan');
        });
      }
      if (ev.target.closest('#btnPratinjau')) {
        var galat = $('#dinamisGalat'), kkD = dinamisKK ? cariKK(dinamisKK) : null;
        var jumlah = Number(String(dinamisJumlah).replace(/\D/g, '')) || 0;
        var pesanGalat = !kkD ? 'Pilih keluarga dulu.' : jumlah <= 0 ? 'Isi jumlah uang diterima lebih dari 0.' : !tglValidV7(dinamisTgl) ? 'Tanggal bayar tidak valid.' : dinamisTgl > hariIni() ? 'Tanggal bayar tidak boleh di masa depan.' : '';
        if (galat) galat.textContent = pesanGalat;
        if (pesanGalat) { batalkanPratinjau(); return; }
        dinamisPratinjau = { kkId: kkD.id, jumlah: jumlah, tgl: dinamisTgl, ket: dinamisKet };
        var pv2 = $('#dinamisPratinjau');
        if (pv2) pv2.innerHTML = htmlPratinjauDinamis(kkD, jumlah, dinamisTgl, alokasiPembayaran(kkD, jumlah, bulanKey()));
        var sb2 = $('#btnSimpanDinamis'); if (sb2) { sb2.disabled = false; sb2.focus(); }
      }
      if (ev.target.closest('#btnSimpanDinamis')) {
        if (!dinamisPratinjau) return;
        var p = dinamisPratinjau, kkS = cariKK(p.kkId);
        var hasilS = buatPembayaranIuran(p.kkId, p.jumlah, p.tgl, p.ket);
        if (!hasilS.ok) { toast(hasilS.pesan || 'Gagal menyimpan pembayaran', 'bahaya'); return; }
        var sisaSesudah = Math.max(sisaKK(kkS), 0);
        catatLog('tambah_iuran', 'Bayar dinamis ' + rp(p.jumlah) + ' ' + p.tgl + ' — ' + kkS.kepala + ' (sisa sesudah ' + rp(sisaSesudah) + ')');
        toast('Pembayaran ' + kkS.kepala + ' ' + rp(p.jumlah) + ' tersimpan · sisa ' + rp(sisaSesudah));
        dinamisJumlah = ''; dinamisKet = ''; dinamisPratinjau = null;
        gambarIuran();
      }
    });
  };
  function teksPengingat(k) {
    /* Teks WA dari sisa nyata per bulan (tagihanKK/sisaKK), bukan
       bulan x nominal sekarang. */
    var rows = tagihanKK(k).filter(function (r) { return r.sisa > 0; });
    var hl = hitungTagihanV7(k).hutangLama;
    var barisTeks = rows.map(function (r) { return '• ' + namaBulan(r.bulan) + ' — sisa ' + rp(r.sisa) + (r.status === 'sebagian' ? ' (sebagian, sudah dibayar ' + rp(r.terbayar) + ')' : ''); });
    if (hl.sisa > 0) barisTeks.unshift('• Hutang lama — ' + (hl.ket || 'hutang sebelum web dipakai') + ' — sisa ' + rp(hl.sisa) + (hl.terbayar > 0 ? ' (sebagian, sudah dibayar ' + rp(hl.terbayar) + ')' : ''));
    var kep = k.anggota[0] || { nama: k.kepala };
    return 'Assalamualaikum ' + hormat(kep) + ' 🙏\n\nIzin mengingatkan iuran warga *' + namaRT() + '*:\n' + barisTeks.join('\n') +
      '\n\n*Total sisa: ' + rp(Math.max(sisaKK(k), 0)) + '*\n\nPembayaran: ' + D.pengaturan.caraBayar + '\n\nAbaikan pesan ini bila sudah membayar. Terima kasih atas partisipasinya.\n— Bendahara ' + namaRT();
  }
  function linkPengingat(k) { return waLink(k.wa, teksPengingat(k)); }
  function salinBelumBayar() {
    var b = iuranBulan;
    var belum = D.kk.map(function (k) { return { k: k, r: barisBulanKK(k, b) }; }).filter(function (x) { return x.r && x.r.sisa > 0; });
    var teks = '*Iuran ' + namaRT() + ' — ' + namaBulan(b) + '*\nYang belum lunas (' + belum.length + ' KK):\n' + belum.map(function (x, i) { return (i + 1) + '. ' + x.k.kepala + ' (' + x.k.alamat + ') — sisa ' + rp(x.r.sisa); }).join('\n') + '\n\nIuran ' + namaBulan(b) + ' ' + rp(nominalBerlaku(b)) + '. ' + D.pengaturan.caraBayar + '\nTerima kasih 🙏';
    salin(teks, 'Daftar disalin. Tempel di grup WA warga.');
  }

  // --- Report Tunggakan (RT-4, menu sendiri per Q2 terkunci)
  var saringTunggakan = { q: '' };
  HAL.tunggakan = function () {
    return kepalaHal('Report Tunggakan', namaRT() + ' · daftar KK yang masih punya sisa iuran, urut sisa terbesar', '<button class="btn btn-garis" data-csv="iuran">' + ik('unduh') + 'Ekspor CSV iuran</button>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariTunggakan">Cari tunggakan</label><input id="cariTunggakan" type="search" placeholder="Cari nama kepala KK…" value="' + e(saringTunggakan.q) + '"></div></div>' +
      '<div id="isiTunggakan"></div>';
  };
  function gambarTunggakan() {
    var w = $('#isiTunggakan'); if (!w) return;
    var daftar = saringDaftarIuran(D.kk, saringTunggakan.q).map(function (k) {
      var hitung = hitungTagihanV7(k), rows = hitung.baris, hl = hitung.hutangLama;
      return {
        k: k, rows: rows, hl: hl, sisa: Math.max(sisaKK(k), 0),
        tagihan: rows.reduce(function (s, r) { return s + r.nominal; }, 0) + hl.nominal,
        terbayar: rows.reduce(function (s, r) { return s + r.terbayar; }, 0) + hl.terbayar
      };
    }).filter(function (x) { return x.sisa > 0; }).sort(function (a, c) { return c.sisa - a.sisa; });
    if (!daftar.length) {
      w.innerHTML = kosong(saringTunggakan.q ? 'Tidak ada tunggakan yang cocok dengan "' + e(saringTunggakan.q) + '".' : 'Tidak ada tunggakan. Semua KK lunas.', 'cek');
      return;
    }
    w.innerHTML = '<div class="tabel-wadah"><table><thead><tr><th>Keluarga</th><th>Bulan tertunggak</th><th class="angka">Tagihan</th><th class="angka">Sudah dibayar</th><th class="angka">Sisa</th><th>Aksi</th></tr></thead><tbody>' +
      daftar.map(function (x) {
        var tertunggak = x.rows.filter(function (r) { return r.sisa > 0; });
        var bagianBulan = [];
        if (x.hl.sisa > 0) bagianBulan.push('Hutang lama' + (x.hl.ket ? ': ' + x.hl.ket : '') + ' (sisa ' + rp(x.hl.sisa) + ')');
        if (tertunggak.length) bagianBulan.push(tertunggak.map(function (r) { return namaBulan(r.bulan, true) + (r.status === 'sebagian' ? ' sebagian' : ''); }).join(', ') + ' (' + tertunggak.length + ' bulan)');
        var teksBulan = bagianBulan.join(' · ') || '-';
        return '<tr><td><b>' + e(x.k.kepala) + '</b><br><small style="color:var(--redup)">' + e(x.k.alamat) + '</small></td><td style="white-space:normal;min-width:140px">' + e(teksBulan) + '</td><td class="angka">' + rp(x.tagihan) + '</td><td class="angka">' + rp(x.terbayar) + '</td><td class="angka keluar"><b>' + rp(x.sisa) + '</b></td>' +
          '<td><span class="baris-aksi">' + (x.k.wa ? '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + linkPengingat(x.k) + '" aria-label="Kirim pengingat WA ke ' + e(x.k.kepala) + '">' + ik('wa') + 'Ingatkan WA</a>' : '<span style="color:var(--redup);font-size:13px">WA kosong</span>') + '<button type="button" class="btn btn-garis btn-kecil" data-bayar-dinamis="' + e(x.k.id) + '">Bayar dinamis</button></span></td></tr>';
      }).join('') +
      '</tbody><tfoot><tr><th colspan="4">Total tunggakan semua KK</th><th class="angka">' + rp(totalTunggakan()) + '</th><th></th></tr></tfoot></table></div>' +
      '<p style="color:var(--redup);font-size:13px;margin-top:10px">Angka sisa sama dengan Rekap, detail KK, dan teks pengingat WA. File CSV yang diunduh adalah potret saat itu juga — unduh ulang untuk file terbaru.</p>';
    stagger(w);
  }
  HAL.tunggakanPasca = function () {
    gambarTunggakan();
    $('#cariTunggakan').addEventListener('input', function () { saringTunggakan.q = this.value; gambarTunggakan(); });
    $('#isiTunggakan').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-bayar-dinamis]'); if (!b) return;
      dinamisKK = b.dataset.bayarDinamis; dinamisPratinjau = null; iuranTab = 'dinamis';
      pergi('#/panel/iuran/dinamis');
    });
  };

  // --- Tarikan Lain (RT-6, T7.4; model T7.2, Q3: hanya RT)
  var saringTarikan = { q: '' }, saringTarikanKK = { q: '' }, tarikanDetailId = '';
  function cariTarikan(id) { return (D.tarikan || []).filter(function (t) { return t.id === id; })[0]; }
  function pembayaranTarikan(tarikanId) {
    return (D.pembayaran || []).filter(function (p) { return !p.batal && p.jenis === 'tarikan' && p.tarikanId === tarikanId; });
  }
  function totalTarikan(tarikanId) {
    return pembayaranTarikan(tarikanId).reduce(function (s, p) { return s + (Number(p.jumlah) || 0); }, 0);
  }
  /* Status berteks + sisa Rp, token sama dengan iuran T7.3
     (SISTEM-DESAIN-V7 4A): Lunas utama, Sebagian peringatan,
     Belum bahaya, bebas netral. Warna hanya penguat. */
  function lencanaTarikan(st) {
    if (st.status === 'lunas') return '<span class="lencana">' + ik('cek') + 'Lunas</span>';
    if (st.status === 'sebagian') return '<span class="lencana sebagian">Sebagian · sisa ' + rp(st.sisa) + '</span>';
    if (st.status === 'bebas') return '<span class="lencana netral">Sudah bayar ' + rp(st.terbayar) + '</span>';
    return st.target != null ? '<span class="lencana bahaya">Belum · ' + rp(st.sisa) + '</span>' : '<span class="lencana bahaya">Belum bayar</span>';
  }
  function lencanaStatusTarikan(t) {
    return t.status === 'ditutup' ? '<span class="lencana netral">Ditutup</span>' : '<span class="lencana">Terbuka</span>';
  }
  HAL.tarikan = function (arg) {
    tarikanDetailId = arg || '';
    var t = tarikanDetailId ? cariTarikan(tarikanDetailId) : null;
    if (tarikanDetailId && !t) tarikanDetailId = '';
    if (t) {
      return '<a class="btn btn-garis" href="#/panel/tarikan">' + ik('kiri') + 'Semua tarikan</a>' +
        kepalaHal('Tarikan: ' + e(t.nama), namaRT() + ' · tarikan di luar iuran tetap', t.status !== 'ditutup' ? '<button type="button" class="btn btn-garis" data-tutup-tarikan="' + e(t.id) + '">Tutup tarikan</button>' : '') +
        '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariTarikanKK">Cari keluarga</label><input id="cariTarikanKK" type="search" placeholder="Cari nama kepala KK…" value="' + e(saringTarikanKK.q) + '"></div></div>' +
        '<div id="isiTarikan"></div>';
    }
    return kepalaHal('Tarikan Lain', namaRT() + ' · tarikan di luar iuran tetap, contoh urunan kematian', '<button type="button" class="btn" data-tarikan-baru>' + ik('tambah') + 'Buat tarikan</button>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariTarikan">Cari tarikan</label><input id="cariTarikan" type="search" placeholder="Cari nama tarikan…" value="' + e(saringTarikan.q) + '"></div></div>' +
      '<div id="isiTarikan"></div>';
  };
  function gambarTarikan() {
    var w = $('#isiTarikan'); if (!w) return;
    if (tarikanDetailId) return gambarTarikanDetail(w);
    var daftar = (D.tarikan || []).filter(function (t) { return cocokCari([t.nama], saringTarikan.q); })
      .slice().sort(function (a, b) { return (a.status === b.status ? 0 : a.status === 'terbuka' ? -1 : 1) || String(b.tglMulai).localeCompare(String(a.tglMulai)); });
    if (!daftar.length) {
      w.innerHTML = kosong(saringTarikan.q ? 'Tidak ada tarikan yang cocok dengan "' + e(saringTarikan.q) + '".' : 'Belum ada tarikan. Klik "Buat tarikan" untuk mulai.', 'dompet');
      return;
    }
    w.innerHTML = '<div class="kartu" style="padding:6px 18px"><ul class="daftar stagger">' + daftar.map(function (t) {
      var target = t.targetPerKK != null ? 'Target ' + rp(t.targetPerKK) + ' per KK' : 'Bebas / sukarela';
      return '<li><span class="avatar' + (t.status === 'ditutup' ? ' aksen' : '') + '">' + e(inisial(t.nama)) + '</span><div class="utama-baris"><b>' + e(t.nama) + '</b><small>' + target + ' · mulai ' + tglPanjang(t.tglMulai) + ' · terkumpul ' + rp(totalTarikan(t.id)) + (t.ket ? ' · ' + e(t.ket) : '') + '</small></div>' + lencanaStatusTarikan(t) +
        '<a class="btn btn-garis btn-kecil" href="#/panel/tarikan/' + e(t.id) + '">Detail</a>' +
        (t.status !== 'ditutup' ? '<button type="button" class="btn btn-garis btn-kecil" data-tutup-tarikan="' + e(t.id) + '">Tutup</button>' : '') + '</li>';
    }).join('') + '</ul></div>' +
      '<p style="color:var(--redup);font-size:13px;margin-top:10px">Tiap pembayaran tarikan masuk Kas ' + e(namaRT()) + ' berlabel nama tarikan. Tarikan yang ditutup tidak menerima pembayaran baru; riwayatnya tetap terbaca dan tidak dihapus.</p>';
    stagger(w);
  }
  function gambarTarikanDetail(w) {
    var t = cariTarikan(tarikanDetailId);
    if (!t) { tarikanDetailId = ''; return gambarTarikan(); }
    var ditutup = t.status === 'ditutup';
    var bayar = pembayaranTarikan(t.id).slice().sort(function (a, b) { return String(b.tgl).localeCompare(String(a.tgl)) || String(b.id).localeCompare(String(a.id)); });
    var kkUrut = saringDaftarIuran(D.kk, saringTarikanKK.q).slice().sort(function (a, b) { return a.alamat.localeCompare(b.alamat, 'id', { numeric: true }); });
    var sudahN = D.kk.filter(function (k) { return statusTarikanKK(k, t).terbayar > 0; }).length;
    var ringkas = '<div class="kartu" style="margin-bottom:16px"><div class="baris-aksi" style="margin-bottom:8px">' + lencanaStatusTarikan(t) +
      '<span class="lencana netral">' + (t.targetPerKK != null ? 'Target ' + rp(t.targetPerKK) + ' per KK' : 'Bebas / sukarela') + '</span>' +
      '<span class="lencana netral">Mulai ' + tglPanjang(t.tglMulai) + '</span></div>' +
      '<p style="margin:0;color:var(--redup)">Terkumpul <b style="color:var(--teks)">' + rp(totalTarikan(t.id)) + '</b> · ' + sudahN + ' dari ' + D.kk.length + ' KK sudah bayar' + (t.ket ? ' · ' + e(t.ket) : '') + '</p>' +
      (ditutup ? '<p class="pesan-tutup" role="status">Tarikan sudah ditutup — tidak menerima pembayaran baru. Riwayat di bawah tetap terbaca.</p>' : '') + '</div>';
    var tabel = kkUrut.length ? '<div class="tabel-wadah"><table><thead><tr><th>Keluarga</th><th>Status tarikan</th><th class="angka">Sudah bayar</th><th class="angka">Sisa</th><th>Aksi</th></tr></thead><tbody>' +
      kkUrut.map(function (k) {
        var st = statusTarikanKK(k, t);
        var sel = st.status === 'bebas' ? '' : ' class="sel-' + st.status + '"';
        return '<tr><td><b>' + e(k.kepala) + '</b><br><small style="color:var(--redup)">' + e(k.alamat) + '</small></td><td' + sel + '>' + lencanaTarikan(st) + '</td><td class="angka">' + rp(st.terbayar) + '</td><td class="angka">' + (st.sisa != null ? rp(st.sisa) : '—') + '</td>' +
          '<td>' + (ditutup ? '<span style="color:var(--redup);font-size:13px">Ditutup</span>' : '<button type="button" class="btn btn-garis btn-kecil" data-catat-tarikan="' + e(k.id) + '" aria-label="Catat bayar tarikan ' + e(t.nama) + ' untuk ' + e(k.kepala) + '">Catat bayar</button>') + '</td></tr>';
      }).join('') +
      '</tbody><tfoot><tr><th colspan="2">Terkumpul dari tarikan ini</th><th class="angka">' + rp(totalTarikan(t.id)) + '</th><th></th><th></th></tr></tfoot></table></div>'
      : kosong(saringTarikanKK.q ? 'Tidak ada KK yang cocok dengan "' + e(saringTarikanKK.q) + '".' : 'Belum ada data KK.', 'warga');
    var riwayat = '<h3 style="font-size:15px;margin:18px 0 8px">Riwayat pembayaran tarikan ini</h3>' + (bayar.length
      ? '<ul class="riwayat-bayar">' + bayar.map(function (p) {
        var k = cariKK(p.kkId);
        return '<li><div class="baris-aksi" style="justify-content:space-between"><span><b>' + rp(p.jumlah) + '</b> · ' + e(k ? k.kepala : 'KK terhapus') + ' · ' + tglPanjang(p.tgl) + '</span><button type="button" class="btn btn-hapus btn-kecil" data-batal-tarikan="' + e(p.id) + '">Batalkan</button></div>' +
          (p.ket ? '<small style="color:var(--redup)">' + e(p.ket) + '</small>' : '') + '</li>';
      }).join('') + '</ul>'
      : '<p style="color:var(--redup);font-size:14px;margin:0">Belum ada pembayaran tercatat untuk tarikan ini.</p>');
    w.innerHTML = ringkas + tabel + riwayat;
    stagger(w);
  }
  function formTarikan() {
    modal('<form id="fTarikan" novalidate><div class="modal-kepala"><h2 id="modalJudul">Buat tarikan</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      bid('tNama', 'Nama tarikan', '<input id="tNama" name="nama" required value="" placeholder="mis. Urunan kematian">') +
      bid('tTarget', 'Target per KK (Rp, boleh kosong)', '<input id="tTarget" name="targetPerKK" inputmode="numeric" value="" placeholder="20.000">', 'Kosongkan bila bebas / sukarela.') +
      bid('tTgl', 'Tanggal mulai', '<input id="tTgl" name="tglMulai" type="date" required value="' + hariIni() + '">') + '</div>' +
      bid('tKet', 'Keterangan (boleh kosong)', '<input id="tKet" name="ket" value="" placeholder="mis. Untuk keluarga almarhum Bpk. …">') +
      '<p id="galatTarikan" role="alert" style="color:var(--bahaya);font-weight:600;margin:0"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Buat tarikan</button></div></form>', function (m) {
      var tgt = $('#tTarget', m);
      tgt.addEventListener('input', function () { var v = this.value.replace(/\D/g, ''); this.value = v ? Number(v).toLocaleString('id-ID') : ''; });
      $('#fTarikan', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        var nama = f.nama.value.trim();
        var targetIsi = f.targetPerKK.value.replace(/\D/g, '');
        var galat = !nama ? 'Nama tarikan wajib diisi.' : targetIsi && Number(targetIsi) <= 0 ? 'Target per KK harus lebih dari 0 atau dikosongkan.' : !tglValidV7(f.tglMulai.value) ? 'Tanggal mulai tidak valid.' : '';
        $('#galatTarikan', m).textContent = galat;
        if (galat) return;
        var hasil = buatTarikan(nama, targetIsi ? Number(targetIsi) : null, f.tglMulai.value, f.ket.value.trim());
        if (!hasil.ok) { $('#galatTarikan', m).textContent = hasil.pesan || 'Gagal membuat tarikan.'; return; }
        catatLog('tambah_tarikan', 'Buat tarikan ' + nama + (hasil.tarikan.targetPerKK != null ? ' target ' + rp(hasil.tarikan.targetPerKK) + '/KK' : ' bebas') + ' mulai ' + hasil.tarikan.tglMulai);
        toast('Tarikan "' + nama + '" dibuat');
        tutupModal(function () { pergi('#/panel/tarikan/' + hasil.tarikan.id); });
      });
    });
  }
  function formBayarTarikan(t, k) {
    var st = statusTarikanKK(k, t);
    var sisaTeks = st.target != null ? 'Sisa target: <b>' + rp(st.sisa) + '</b> dari ' + rp(st.target) + ' per KK.' : 'Tarikan bebas — tidak ada target per KK.';
    var awal = st.sisa > 0 ? Number(st.sisa).toLocaleString('id-ID') : '';
    modal('<form id="fBayarTarikan" novalidate><div class="modal-kepala"><h2 id="modalJudul">Catat bayar tarikan</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<p style="margin:0 0 12px;color:var(--redup)">' + e(k.kepala) + ' · ' + e(k.alamat) + ' — tarikan <b style="color:var(--teks)">' + e(t.nama) + '</b>. Sudah bayar <b style="color:var(--teks)">' + rp(st.terbayar) + '</b>. ' + sisaTeks + '</p>' +
      '<div class="form-grid">' +
      bid('btJumlah', 'Jumlah diterima (Rp)', '<input id="btJumlah" name="jumlah" inputmode="numeric" required value="' + awal + '" placeholder="20.000">') +
      bid('btTgl', 'Tanggal bayar', '<input id="btTgl" name="tgl" type="date" required max="' + hariIni() + '" value="' + hariIni() + '">', 'Boleh mundur (catat susulan), tidak boleh masa depan.') + '</div>' +
      bid('btKet', 'Keterangan (boleh kosong)', '<input id="btKet" name="ket" value="" placeholder="mis. Tunai ke bendahara">') +
      '<p id="galatBayarTarikan" role="alert" style="color:var(--bahaya);font-weight:600;margin:0"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan pembayaran</button></div></form>', function (m) {
      var jml = $('#btJumlah', m);
      jml.addEventListener('input', function () { var v = this.value.replace(/\D/g, ''); this.value = v ? Number(v).toLocaleString('id-ID') : ''; });
      $('#fBayarTarikan', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        var n = Number(f.jumlah.value.replace(/\D/g, ''));
        var galat = !n ? 'Jumlah harus lebih dari 0.' : !tglValidV7(f.tgl.value) ? 'Tanggal bayar tidak valid.' : f.tgl.value > hariIni() ? 'Tanggal bayar tidak boleh di masa depan.' : '';
        $('#galatBayarTarikan', m).textContent = galat;
        if (galat) return;
        var hasil = buatPembayaranTarikan(k.id, t.id, n, f.tgl.value, f.ket.value.trim());
        if (!hasil.ok) { $('#galatBayarTarikan', m).textContent = hasil.pesan || 'Gagal menyimpan pembayaran.'; return; }
        var sesudah = statusTarikanKK(k, t);
        catatLog('bayar_tarikan', 'Bayar tarikan ' + t.nama + ' ' + rp(n) + ' ' + f.tgl.value + ' — ' + k.kepala + (sesudah.sisa != null ? ' (sisa ' + rp(sesudah.sisa) + ')' : ' (terkumpul ' + rp(sesudah.terbayar) + ')'));
        tutupModal(); gambarTarikan();
        toast('Pembayaran ' + k.kepala + ' ' + rp(n) + ' tersimpan');
      });
    });
  }
  function mintaTutupTarikan(id) {
    var t = cariTarikan(id); if (!t) return;
    konfirmasi('Tutup tarikan "' + t.nama + '"?', 'Tarikan tidak menerima pembayaran baru. Riwayat pembayaran tetap terbaca dan tidak dihapus.', 'Tutup tarikan', function () {
      var hasil = tutupTarikan(t.id);
      if (!hasil.ok) { toast(hasil.pesan || 'Gagal menutup tarikan', 'bahaya'); return; }
      catatLog('tutup_tarikan', 'Tutup tarikan ' + t.nama + ' (terkumpul ' + rp(totalTarikan(t.id)) + ')');
      gambarTarikan();
      toast('Tarikan "' + t.nama + '" ditutup');
    });
  }
  HAL.tarikanPasca = function (arg) {
    tarikanDetailId = arg || '';
    gambarTarikan();
    var cari = $('#cariTarikan'); if (cari) cari.addEventListener('input', function () { saringTarikan.q = this.value; gambarTarikan(); });
    var cariKKEl = $('#cariTarikanKK'); if (cariKKEl) cariKKEl.addEventListener('input', function () { saringTarikanKK.q = this.value; gambarTarikan(); });
    var baru = $('[data-tarikan-baru]'); if (baru) baru.addEventListener('click', function () { formTarikan(); });
    var tutupKepala = $('.kepala-hal [data-tutup-tarikan]');
    if (tutupKepala) tutupKepala.addEventListener('click', function () { mintaTutupTarikan(tutupKepala.dataset.tutupTarikan); });
    $('#isiTarikan').addEventListener('click', function (ev) {
      var tp = ev.target.closest('[data-tutup-tarikan]');
      if (tp) { mintaTutupTarikan(tp.dataset.tutupTarikan); return; }
      var cb = ev.target.closest('[data-catat-tarikan]');
      if (cb) {
        var tC = cariTarikan(tarikanDetailId), kC = cariKK(cb.dataset.catatTarikan);
        if (tC && kC) formBayarTarikan(tC, kC);
        return;
      }
      var bb = ev.target.closest('[data-batal-tarikan]');
      if (bb) {
        var p = (D.pembayaran || []).filter(function (x) { return x.id === bb.dataset.batalTarikan; })[0]; if (!p) return;
        var tB = cariTarikan(p.tarikanId), kB = cariKK(p.kkId);
        konfirmasi('Batalkan pembayaran tarikan ' + (kB ? kB.kepala : '') + '?', 'Pembayaran ' + rp(p.jumlah) + ' tanggal ' + tglPanjang(p.tgl) + ' untuk tarikan ' + (tB ? tB.nama : '') + ' dibatalkan. Baris kas terkait ikut batal dan status tarikan kembali seperti sebelum pembayaran ini.', 'Batalkan pembayaran', function () {
          var hasil = batalPembayaran(p.id);
          if (!hasil.ok) { toast(hasil.pesan || 'Gagal membatalkan pembayaran', 'bahaya'); return; }
          catatLog('batal_bayar_tarikan', 'Batal bayar tarikan ' + (tB ? tB.nama : '') + ' ' + rp(p.jumlah) + ' ' + p.tgl + ' — ' + (kB ? kB.kepala : ''));
          gambarTarikan();
          toast('Pembayaran tarikan dibatalkan');
        });
      }
    });
  };

  // --- Kas
  var kasSaring = 'semua', saringKas = { q: '' };
  /* T7.5 (RT-7/RT-8): buku RT saja. Baris otomatis = terhubung ke
     pembayaran (pembayaranId / ref iuran: / ref pembayaran:); baris
     itu ditandai sumbernya dan tidak diedit/dihapus di Kas — koreksi
     lewat pembayaran asalnya (PRD 9C). Kategori tambahan (Q7)
     tersimpan per buku di D.kategoriTambahan sebagai
     {nama, jenis, wilayah}; entri string lama dibaca sebagai nama. */
  function kasOtomatis(x) { return !!(x.pembayaranId || /^iuran:/.test(x.ref || '') || /^pembayaran:/.test(x.ref || '')); }
  function sumberKas(x) {
    if (x.kategori === 'Saldo awal') return 'Saldo awal';
    var p = x.pembayaranId ? (D.pembayaran || []).filter(function (y) { return y.id === x.pembayaranId; })[0] : null;
    if (p) return p.jenis === 'tarikan' ? 'Tarikan' : 'Iuran';
    if (/^iuran:/.test(x.ref || '')) return 'Iuran';
    if (kasOtomatis(x) && x.kategori === 'Iuran') return 'Iuran';
    return 'Kas manual';
  }
  /* T7.6: kategori tambahan per buku (Q7) — entri string lama dibaca
     sebagai buku RT. Buku RW memakai daftar dasar yang sama tanpa
     'Iuran' (RW tidak punya iuran; PRD 6C RW-2). */
  function kategoriTambahanBuku(jenis, wilayah) {
    return (D.kategoriTambahan || []).map(function (k) { return typeof k === 'string' ? { nama: k, jenis: null, wilayah: 'rt' } : k; })
      .filter(function (k) { return k && k.nama && (!k.wilayah || k.wilayah === wilayah) && (!k.jenis || k.jenis === jenis); })
      .map(function (k) { return k.nama; });
  }
  function kategoriKas(jenis, wilayah) {
    var daftar = KATEGORI[jenis].slice();
    if (wilayah === 'rw') daftar = daftar.filter(function (n) { return n !== 'Iuran'; });
    kategoriTambahanBuku(jenis, wilayah).forEach(function (n) { if (daftar.indexOf(n) < 0) daftar.push(n); });
    return daftar;
  }
  function tambahKategori(nama, jenis, wilayah) {
    var nm = String(nama || '').trim(); if (!nm) return '';
    var ada = kategoriKas(jenis, wilayah).some(function (n) { return n.toLowerCase() === nm.toLowerCase(); });
    if (!ada) { D.kategoriTambahan = D.kategoriTambahan || []; D.kategoriTambahan.push({ nama: nm, jenis: jenis, wilayah: wilayah }); }
    return nm;
  }
  function kategoriTambahanRT(jenis) { return kategoriTambahanBuku(jenis, 'rt'); }
  function kategoriKasRT(jenis) { return kategoriKas(jenis, 'rt'); }
  function tambahKategoriRT(nama, jenis) { return tambahKategori(nama, jenis, 'rt'); }
  function barisSaldoAwal(wilayah) { return bukuKas(wilayah).filter(function (x) { return x.kategori === 'Saldo awal'; })[0] || null; }
  function barisSaldoAwalRT() { return barisSaldoAwal('rt'); }
  /* Urutan buku untuk laporan: tanggal naik, lalu urutan catat
     (posisi di D.kas) untuk tanggal yang sama (PRD 8A). */
  function urutBuku(wilayah) {
    return (D.kas || []).map(function (x, i) { return { x: x, i: i }; })
      .filter(function (r) { return (r.x.wilayah || 'rt') === wilayah; })
      .sort(function (a, b) { return String(a.x.tgl).localeCompare(String(b.x.tgl)) || a.i - b.i; })
      .map(function (r) { return r.x; });
  }
  function urutBukuRT() { return urutBuku('rt'); }
  /* Satu hitungan bersama layar + CSV Laporan Kas Utama (RT dan RW):
     saldo berjalan selalu dari awal buku; ringkasan periode = saldo
     sebelum periode (+ saldo awal di dalam periode) + masuk/keluar
     periode. Baris Saldo awal bukan pemasukan periode (17B poin 7). */
  function hitungLaporan(wilayah, dari, sampai) {
    var saldoJalan = 0, saldoSebelum = 0, saldoAwalPeriode = 0, masukPeriode = 0, keluarPeriode = 0, baris = [];
    urutBuku(wilayah).forEach(function (x) {
      var jml = Number(x.jumlah) || 0, tanda = x.jenis === 'masuk' ? 1 : -1;
      saldoJalan += tanda * jml;
      var diPeriode = (!dari || x.tgl >= dari) && (!sampai || x.tgl <= sampai);
      if (!diPeriode) { if (!dari || x.tgl < dari) saldoSebelum += tanda * jml; return; }
      if (x.kategori === 'Saldo awal') saldoAwalPeriode += tanda * jml;
      else if (x.jenis === 'masuk') masukPeriode += jml; else keluarPeriode += jml;
      baris.push({ x: x, saldo: saldoJalan });
    });
    saldoAwalPeriode += saldoSebelum;
    return { baris: baris, saldoAwalPeriode: saldoAwalPeriode, masukPeriode: masukPeriode, keluarPeriode: keluarPeriode, saldoAkhir: saldoAwalPeriode + masukPeriode - keluarPeriode };
  }
  function hitungLaporanRT(dari, sampai) { return hitungLaporan('rt', dari, sampai); }
  /* T7.6 (RW-2): satu layar Kas bersama untuk buku RT dan buku RW —
     pola, hitungan, dan form sama; yang beda hanya buku, judul
     wilayah, dan teks pengantar. Buku RW tidak punya baris otomatis
     iuran dan tidak ada fitur setoran RT ke RW khusus (Q1). */
  function halKas(buku) {
    var b = bulanKey(), km = kasBulan(b, buku), rw = buku === 'rw';
    return kepalaHal(rw ? 'Kas RW' : 'Kas RT', labelBuku(buku) + ' · Saldo per hari ini', '<a class="btn btn-garis" href="#/panel/' + (rw ? 'laporan-rw' : 'laporan') + '">' + ik('kas') + 'Laporan Kas Utama</a><button class="btn btn-garis" data-csv="' + (rw ? 'kas-rw' : 'kas') + '">' + ik('unduh') + 'CSV</button><button class="btn" data-kas-baru>' + ik('tambah') + 'Catat transaksi</button>') +
      (rw
        ? '<p style="color:var(--redup);margin:0 0 14px">Hanya transaksi kas ' + e(namaRW()) + ' sendiri, diisi manual oleh bendahara RW. Tidak ada baris otomatis dari iuran, dan RW tidak melihat kas RT mana pun. Bila ada pembayaran RT ke RW, bendahara RW mencatatnya sebagai kas masuk biasa di sini.</p>'
        : '<p style="color:var(--redup);margin:0 0 14px">Semua transaksi kas ' + e(namaRT()) + '. Baris dari iuran dan tarikan terisi otomatis dan ditandai sumbernya; baris manual diisi bendahara. Baris otomatis tidak diubah di layar ini — koreksi lewat pembayaran asalnya.</p>') +
      '<div class="grid grid-4 stagger" style="margin-bottom:16px"><div class="kartu stat"><div class="label"><i>' + ik('dompet') + '</i>Saldo</div><div class="nilai" data-rp data-hitung="' + saldoBuku(buku) + '">0</div></div>' +
      '<div class="kartu stat"><div class="label"><i>' + ik('unduh') + '</i>Masuk ' + BULAN[new Date().getMonth()] + '</div><div class="nilai masuk" data-rp data-hitung="' + km.masuk + '">0</div></div>' +
      '<div class="kartu stat"><div class="label"><i class="aksen">' + ik('unggah') + '</i>Keluar ' + BULAN[new Date().getMonth()] + '</div><div class="nilai keluar" data-rp data-hitung="' + km.keluar + '">0</div></div></div>' +
      '<section class="kartu" style="margin-bottom:16px"><h2>Arus kas 6 bulan</h2>' + grafikKas(6, buku) + '</section>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariKas">Cari kas</label><input id="cariKas" type="search" placeholder="Cari keterangan transaksi…" value="' + e(saringKas.q) + '"></div>' +
      '<div class="chip-grup" role="group" aria-label="Saring jenis">' + [['semua', 'Semua'], ['masuk', 'Pemasukan'], ['keluar', 'Pengeluaran']].map(function (s) { return '<button class="chip" data-kas-saring="' + s[0] + '" aria-pressed="' + (kasSaring === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div><div id="daftarKas"></div>';
  }
  HAL.kas = function () { return halKas('rt'); };
  HAL['kas-rw'] = function () { return halKas('rw'); };
  function gambarKas(buku) {
    buku = buku || 'rt';
    var bukuBaris = bukuKas(buku);
    var d = saringDaftarKas(bukuBaris.filter(function (x) { return kasSaring === 'semua' || x.jenis === kasSaring; }), saringKas.q)
      .map(function (x) { return { x: x, i: (D.kas || []).indexOf(x) }; })
      .sort(function (a, b) { return String(b.x.tgl).localeCompare(String(a.x.tgl)) || b.i - a.i; })
      .slice(0, 80).map(function (r) { return r.x; });
    $('#daftarKas').innerHTML = d.length ? '<div class="tabel-wadah"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori / sumber</th><th class="angka">Jumlah</th><th><span class="sr">Aksi</span></th></tr></thead><tbody>' + d.map(function (x) {
      var otomatis = kasOtomatis(x), sumber = sumberKas(x);
      var labelKat = e(x.kategori) + (otomatis ? ' (otomatis)' : sumber === 'Saldo awal' ? '' : ' (manual)');
      return '<tr><td>' + tglPanjang(x.tgl) + '</td><td style="white-space:normal;min-width:180px">' + e(x.ket) + '</td><td><span class="lencana ' + (x.jenis === 'masuk' ? '' : 'aksen') + '">' + labelKat + '</span>' + (otomatis ? '<br><small style="color:var(--redup)">Koreksi lewat pembayaran asal (' + e(sumber) + ')</small>' : '') + '</td><td class="angka ' + x.jenis + '"><b>' + (x.jenis === 'masuk' ? '+' : '−') + rp(x.jumlah) + '</b></td><td>' + (otomatis ? '<small style="color:var(--redup)">otomatis</small>' : '<button class="btn btn-garis btn-kecil btn-ikon" data-ubah-kas="' + x.id + '" aria-label="Ubah transaksi ' + e(x.ket) + '">' + ik('sunting') + '</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (bukuBaris.length > 80 ? '<p style="color:var(--redup);font-size:13px">Menampilkan 80 transaksi terbaru. Ekspor CSV untuk melihat semua.</p>' : '') : kosong(saringKas.q ? 'Tidak ada transaksi yang cocok dengan "' + e(saringKas.q) + '".' : 'Belum ada transaksi.', 'kas');
  }
  function pascaKas(buku, arg) {
    gambarKas(buku);
    $('#cariKas').addEventListener('input', function () { saringKas.q = this.value; gambarKas(buku); });
    $$('[data-kas-saring]').forEach(function (b) { b.addEventListener('click', function () { kasSaring = b.dataset.kasSaring; $$('[data-kas-saring]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); gambarKas(buku); }); });
    $('[data-kas-baru]').addEventListener('click', function () { formKas(null, buku); });
    $('#daftarKas').addEventListener('click', function (ev) { var b = ev.target.closest('[data-ubah-kas]'); if (b) formKas(D.kas.filter(function (x) { return x.id === b.dataset.ubahKas; })[0]); });
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/' + (buku === 'rw' ? 'kas-rw' : 'kas')); formKas(null, buku); }
  }
  HAL.kasPasca = function (arg) { pascaKas('rt', arg); };
  HAL['kas-rwPasca'] = function (arg) { pascaKas('rw', arg); };
  var KATEGORI = { masuk: ['Iuran', 'Donasi', 'Sewa fasilitas', 'Saldo awal', 'Lainnya'], keluar: ['Kebersihan', 'Keamanan', 'Listrik', 'Perbaikan', 'Sosial', 'Kegiatan', 'Administrasi', 'Lainnya'] };
  function formKas(x, buku) {
    /* Baris otomatis tidak pernah dibuka di form ini: koreksinya lewat
       pembayaran asal supaya tidak hitung ganda (PRD 9C). */
    if (x && kasOtomatis(x)) { toast('Baris otomatis tidak diubah di Kas. Koreksi lewat pembayaran asalnya.', 'bahaya'); return; }
    /* T7.6: buku tujuan baris baru dari layar pemanggil; baris yang
       diubah mengikuti buku barisnya sendiri. */
    buku = buku || (x && x.wilayah) || 'rt';
    var baru = !x; x = x || { jenis: 'keluar', tgl: hariIni(), kategori: 'Kebersihan' };
    modal('<form id="fKas"><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Catat transaksi' : 'Ubah transaksi') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="chip-grup" role="radiogroup" aria-label="Jenis transaksi" style="margin-bottom:14px">' + ['masuk', 'keluar'].map(function (j) { return '<button type="button" class="chip" data-jenis="' + j + '" role="radio" aria-checked="' + (x.jenis === j) + '" aria-pressed="' + (x.jenis === j) + '">' + (j === 'masuk' ? 'Pemasukan' : 'Pengeluaran') + '</button>'; }).join('') + '</div>' +
      '<div class="form-grid">' + bid('kJml', 'Jumlah (Rp)', '<input id="kJml" name="jumlah" inputmode="numeric" required value="' + (x.jumlah ? Number(x.jumlah).toLocaleString('id-ID') : '') + '" placeholder="50.000">') +
      bid('kTgl', 'Tanggal', '<input id="kTgl" name="tgl" type="date" required value="' + e(x.tgl) + '">') +
      bid('kKat', 'Kategori', '<select id="kKat" name="kategori"></select>') + '</div>' +
      '<div id="kKatBaruWadah" hidden>' + bid('kKatBaru', 'Nama kategori baru', '<input id="kKatBaru" name="kategoriBaru" maxlength="40" placeholder="mis. Konsumsi rapat">', 'Kategori baru tersimpan untuk kas ' + e(labelBuku(buku)) + ' dan tampil di pilihan berikutnya.') + '</div>' +
      bid('kKet', 'Keterangan (wajib diisi)', '<input id="kKet" name="ket" required value="' + e(x.ket) + '" placeholder="mis. Perbaikan jalan rusak di gang contoh (insidentil)">') +
      '<p id="galatKas" role="alert" style="color:var(--bahaya);font-weight:600;margin:0"></p>' +
      '<div class="modal-kaki">' + (baru ? '' : '<button type="button" class="btn btn-hapus kiri" data-hapus>Hapus</button>') + '<button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      var jenis = x.jenis, sel = $('#kKat', m), wadahBaru = $('#kKatBaruWadah', m);
      function isiKat() {
        var daftar = kategoriKas(jenis, buku);
        if (x.kategori && daftar.indexOf(x.kategori) < 0) daftar.push(x.kategori);
        sel.innerHTML = opsi(daftar, x.kategori) + '<option value="__baru__">+ Tambah kategori sendiri</option>';
        wadahBaru.hidden = sel.value !== '__baru__';
      }
      isiKat();
      sel.addEventListener('change', function () { wadahBaru.hidden = sel.value !== '__baru__'; if (!wadahBaru.hidden) $('#kKatBaru', m).focus(); });
      $$('[data-jenis]', m).forEach(function (b) { b.addEventListener('click', function () { jenis = b.dataset.jenis; $$('[data-jenis]', m).forEach(function (y) { y.setAttribute('aria-checked', y === b); y.setAttribute('aria-pressed', y === b); }); isiKat(); }); });
      var jml = $('#kJml', m);
      jml.addEventListener('input', function () { var v = this.value.replace(/\D/g, ''); this.value = v ? Number(v).toLocaleString('id-ID') : ''; });
      if (!baru) $('[data-hapus]', m).addEventListener('click', function () {
        konfirmasi('Hapus transaksi ini?', (x.jenis === 'masuk' ? 'Pemasukan ' : 'Pengeluaran ') + rp(x.jumlah) + ' tanggal ' + tglPanjang(x.tgl) + ' — ' + x.ket + ' akan dihapus dari kas ' + labelBuku(buku) + '. Saldo dan laporan ikut berubah.', 'Hapus', function () {
          catatLog('hapus_kas', (x.jenis === 'masuk' ? 'Pemasukan ' : 'Pengeluaran ') + rp(x.jumlah) + ' — ' + x.ket);
          D.kas = D.kas.filter(function (y) { return y !== x; }); simpan(); render(); toast('Transaksi dihapus');
        });
      });
      $('#fKas', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target, n = Math.floor(Number(f.jumlah.value.replace(/\D/g, '')) || 0), galat = $('#galatKas', m);
        if (!n || n <= 0) { galat.textContent = 'Jumlah harus lebih dari 0.'; jml.focus(); return; }
        var tgl = f.tgl.value || hariIni();
        if (!tglValidV7(tgl)) { galat.textContent = 'Tanggal tidak valid.'; f.tgl.focus(); return; }
        if (tgl > hariIni()) { galat.textContent = 'Tanggal tidak boleh di masa depan.'; f.tgl.focus(); return; }
        if (!f.ket.value.trim()) { galat.textContent = 'Keterangan wajib diisi.'; f.ket.focus(); return; }
        var kategori = f.kategori.value;
        if (kategori === '__baru__') {
          kategori = String(f.kategoriBaru.value || '').trim();
          if (!kategori) { galat.textContent = 'Nama kategori baru wajib diisi.'; f.kategoriBaru.focus(); return; }
        }
        /* Q12: cicilan iuran tidak boleh dicatat sebagai kas manual
           kategori Iuran tanpa pembayaran (anti hitung ganda). */
        var cekKat = validasiKasManual(kategori);
        if (!cekKat.ok) { galat.textContent = cekKat.pesan; f.kategori.focus(); return; }
        if (kategori === 'Saldo awal') {
          var saLain = barisSaldoAwal(buku);
          if (saLain && saLain !== x) { galat.textContent = 'Saldo awal sudah ada. Koreksi lewat Pengaturan keuangan supaya tidak dobel.'; f.kategori.focus(); return; }
        }
        if (f.kategori.value === '__baru__') kategori = tambahKategori(kategori, jenis, buku);
        var data = { jenis: jenis, jumlah: n, tgl: tgl, kategori: kategori, ket: f.ket.value.trim() };
        if (baru) { data.id = idBaru('ks'); data.wilayah = buku; data.wilayahId = wilayahSesiAman(); D.kas.push(data); } else Object.assign(x, data);
        catatLog(baru ? 'tambah_kas' : 'ubah_kas', (jenis === 'masuk' ? 'Pemasukan ' : 'Pengeluaran ') + rp(n) + ' — ' + data.ket);
        simpan(); tutupModal(); render(); toast((jenis === 'masuk' ? 'Pemasukan ' : 'Pengeluaran ') + rp(n) + ' dicatat');
      });
    });
  }

  // --- Laporan Kas Utama RT (T7.5, RT-8)
  var laporanPeriode = { mode: 'semua', bulan: bulanKey(), tahun: String(new Date().getFullYear()) };
  function batasPeriodeLaporan() {
    if (laporanPeriode.mode === 'bulan' && bulanValidV7(laporanPeriode.bulan)) {
      var akhir = new Date(+laporanPeriode.bulan.slice(0, 4), +laporanPeriode.bulan.slice(5), 0);
      return { dari: laporanPeriode.bulan + '-01', sampai: laporanPeriode.bulan + '-' + String(akhir.getDate()).padStart(2, '0') };
    }
    if (laporanPeriode.mode === 'tahun' && /^\d{4}$/.test(laporanPeriode.tahun)) return { dari: laporanPeriode.tahun + '-01-01', sampai: laporanPeriode.tahun + '-12-31' };
    return { dari: '', sampai: '' };
  }
  /* T7.6 (RW-3): satu layar Laporan Kas Utama bersama untuk buku RT
     dan buku RW (hitungLaporan yang sama); laporan RW terpisah total
     dari laporan RT — baris buku lain tidak pernah ikut terhitung. */
  function halLaporan(buku) {
    var rw = buku === 'rw';
    return kepalaHal(rw ? 'Laporan Kas Utama RW' : 'Laporan Kas Utama RT', labelBuku(buku) + ' · satu buku uang ' + (rw ? 'RW' : 'RT') + ', urut tanggal dengan saldo berjalan', '<button class="btn btn-garis" id="btnLaporanCetak">' + ik('cetak') + 'Cetak</button><button class="btn" id="btnLaporanCsv">' + ik('unduh') + 'Unduh CSV</button>') +
      (rw
        ? '<p style="color:var(--redup);margin:0 0 14px">Semua transaksi uang ' + e(namaRW()) + ': kas manual masuk/keluar dan saldo awal RW. Terpisah total dari laporan RT — transaksi RT tidak tampil di sini. Saldo berjalan selalu dihitung dari awal buku, termasuk saat periode disaring.</p>'
        : '<p style="color:var(--redup);margin:0 0 14px">Semua transaksi uang ' + e(namaRT()) + ': iuran, tarikan, kas manual, dan saldo awal. Saldo berjalan selalu dihitung dari awal buku, termasuk saat periode disaring.</p>') +
      '<div class="alat"><div class="bidang" style="min-width:170px"><label for="periodeMode">Periode</label><select id="periodeMode"><option value="semua"' + (laporanPeriode.mode === 'semua' ? ' selected' : '') + '>Semua</option><option value="bulan"' + (laporanPeriode.mode === 'bulan' ? ' selected' : '') + '>Bulan</option><option value="tahun"' + (laporanPeriode.mode === 'tahun' ? ' selected' : '') + '>Tahun</option></select></div>' +
      '<div class="bidang" id="periodeBulanWadah" style="min-width:170px"' + (laporanPeriode.mode === 'bulan' ? '' : ' hidden') + '><label for="periodeBulan">Bulan</label><input id="periodeBulan" type="month" value="' + e(laporanPeriode.bulan) + '"></div>' +
      '<div class="bidang" id="periodeTahunWadah" style="min-width:130px"' + (laporanPeriode.mode === 'tahun' ? '' : ' hidden') + '><label for="periodeTahun">Tahun</label><input id="periodeTahun" type="number" min="2000" max="2100" value="' + e(laporanPeriode.tahun) + '"></div></div>' +
      '<div class="grid grid-4 stagger" style="margin-bottom:16px">' +
      '<div class="kartu stat"><div class="label"><i>' + ik('dompet') + '</i>Saldo awal periode</div><div class="nilai" id="lapSaldoAwal">—</div></div>' +
      '<div class="kartu stat"><div class="label"><i>' + ik('unduh') + '</i>Total masuk periode</div><div class="nilai masuk" id="lapMasuk">—</div></div>' +
      '<div class="kartu stat"><div class="label"><i class="aksen">' + ik('unggah') + '</i>Total keluar periode</div><div class="nilai keluar" id="lapKeluar">—</div></div>' +
      '<div class="kartu stat"><div class="label"><i>' + ik('kas') + '</i>Saldo akhir</div><div class="nilai" id="lapSaldoAkhir">—</div></div></div>' +
      '<div id="isiLaporan"></div>' +
      '<p style="color:var(--redup);font-size:13px;margin-top:12px">File unduhan adalah potret saat diunduh. Transaksi sesudah unduh tidak masuk file lama; unduh ulang untuk file terbaru.</p>';
  }
  HAL.laporan = function () { return halLaporan('rt'); };
  HAL['laporan-rw'] = function () { return halLaporan('rw'); };
  function gambarLaporan(buku) {
    buku = buku || 'rt';
    var batas = batasPeriodeLaporan(), h = hitungLaporan(buku, batas.dari, batas.sampai);
    $('#lapSaldoAwal').textContent = rp(h.saldoAwalPeriode);
    $('#lapMasuk').textContent = rp(h.masukPeriode);
    $('#lapKeluar').textContent = rp(h.keluarPeriode);
    $('#lapSaldoAkhir').textContent = rp(h.saldoAkhir);
    $('#isiLaporan').innerHTML = h.baris.length ? '<div class="tabel-wadah" tabindex="0" aria-label="Laporan kas utama ' + e(labelBuku(buku)) + ', dapat digeser ke samping"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="angka">Masuk</th><th class="angka">Keluar</th><th class="angka">Saldo</th></tr></thead><tbody>' + h.baris.map(function (r) {
      var x = r.x, sa = x.kategori === 'Saldo awal';
      return '<tr' + (sa ? ' class="baris-ringkasan"' : '') + '><td>' + tglPanjang(x.tgl) + '</td><td style="white-space:normal;min-width:180px">' + e(x.ket) + '</td><td>' + e(x.kategori) + '</td><td class="angka masuk">' + (!sa && x.jenis === 'masuk' ? rp(x.jumlah) : '—') + '</td><td class="angka keluar">' + (!sa && x.jenis === 'keluar' ? rp(x.jumlah) : '—') + '</td><td class="angka"><b>' + rp(r.saldo) + '</b></td></tr>';
    }).join('') + '</tbody></table></div>' : kosong('Belum ada transaksi pada periode ini.', 'kas');
    return h;
  }
  function cetakLaporan(buku) {
    buku = buku || 'rt';
    var batas = batasPeriodeLaporan(), h = hitungLaporan(buku, batas.dari, batas.sampai);
    var labelPeriode = laporanPeriode.mode === 'bulan' ? namaBulan(laporanPeriode.bulan) : laporanPeriode.mode === 'tahun' ? 'Tahun ' + laporanPeriode.tahun : 'Semua periode';
    $('#cetak').innerHTML = '<div class="laporan-cetak"><h1>Laporan Kas Utama — ' + e(labelBuku(buku)) + '</h1><p>Periode: ' + e(labelPeriode) + ' · Dicetak ' + tglPanjang(hariIni()) + '</p>' +
      '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="angka">Masuk</th><th class="angka">Keluar</th><th class="angka">Saldo</th></tr></thead><tbody>' + h.baris.map(function (r) {
        var x = r.x, sa = x.kategori === 'Saldo awal';
        return '<tr><td>' + e(x.tgl) + '</td><td>' + e(x.ket) + '</td><td>' + e(x.kategori) + '</td><td class="angka">' + (!sa && x.jenis === 'masuk' ? rp(x.jumlah) : '—') + '</td><td class="angka">' + (!sa && x.jenis === 'keluar' ? rp(x.jumlah) : '—') + '</td><td class="angka">' + rp(r.saldo) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<table class="ringkasan-cetak"><tbody><tr><td>Saldo awal periode</td><td class="angka">' + rp(h.saldoAwalPeriode) + '</td></tr><tr><td>Total masuk periode</td><td class="angka">' + rp(h.masukPeriode) + '</td></tr><tr><td>Total keluar periode</td><td class="angka">' + rp(h.keluarPeriode) + '</td></tr><tr><td><b>Saldo akhir</b></td><td class="angka"><b>' + rp(h.saldoAkhir) + '</b></td></tr></tbody></table></div>';
    window.print();
  }
  function pascaLaporan(buku) {
    gambarLaporan(buku);
    $('#periodeMode').addEventListener('change', function () {
      laporanPeriode.mode = this.value;
      $('#periodeBulanWadah').hidden = this.value !== 'bulan';
      $('#periodeTahunWadah').hidden = this.value !== 'tahun';
      gambarLaporan(buku);
    });
    $('#periodeBulan').addEventListener('change', function () { laporanPeriode.bulan = this.value; gambarLaporan(buku); });
    $('#periodeTahun').addEventListener('change', function () { laporanPeriode.tahun = this.value; gambarLaporan(buku); });
    $('#btnLaporanCsv').addEventListener('click', function () { eksporLaporanKas(false, buku); });
    $('#btnLaporanCetak').addEventListener('click', function () { cetakLaporan(buku); });
  }
  HAL.laporanPasca = function () { pascaLaporan('rt'); };
  HAL['laporan-rwPasca'] = function () { pascaLaporan('rw'); };

  // --- Info (pengumuman & agenda)
  /* T6.1.3: satu kotak cari menyaring dua daftar (Pengumuman + Agenda)
     sekaligus — lebih ringkas daripada dua kotak terpisah. */
  var saringInfo = { q: '' };
  HAL.info = function () {
    return kepalaHal('Pengumuman & agenda', 'Tampil di halaman publik warga', '<a class="btn btn-garis" href="#/" target="_blank" rel="noopener">Lihat halaman publik</a><button class="btn" data-info-baru>' + ik('tambah') + 'Buat baru</button>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariInfo">Cari info</label><input id="cariInfo" type="search" placeholder="Cari judul pengumuman / agenda…" value="' + e(saringInfo.q) + '"></div></div>' +
      '<div class="grid grid-2" style="align-items:start"><section><h2 style="font-size:18px;margin-bottom:12px">Pengumuman</h2><div id="daftarPengumuman"></div></section>' +
      '<section><h2 style="font-size:18px;margin-bottom:12px">Agenda</h2><div id="daftarAgenda"></div></section></div>';
  };
  function gambarInfo() {
    var peng = saringDaftarInfo(pengumumanUrut(), saringInfo.q);
    var ag = saringDaftarInfo(D.info.filter(function (i) { return i.jenis === 'agenda'; }).sort(function (a, b) { var h = hariIni(), ka = a.tgl + (a.jam || ''), kb = b.tgl + (b.jam || ''), la = a.tgl < h, lb = b.tgl < h; return la !== lb ? (la ? 1 : -1) : la ? kb.localeCompare(ka) : ka.localeCompare(kb); }), saringInfo.q);
    var wadahPeng = $('#daftarPengumuman'), wadahAg = $('#daftarAgenda');
    if (wadahPeng) wadahPeng.innerHTML = '<div class="tumpuk stagger">' + (peng.length ? peng.map(function (i) { return kartuInfo(i, true); }).join('') : kosong(saringInfo.q ? 'Tidak ada pengumuman yang cocok dengan "' + e(saringInfo.q) + '".' : 'Belum ada pengumuman.', 'info')) + '</div>';
    if (wadahAg) wadahAg.innerHTML = '<div class="tumpuk stagger">' + (ag.length ? ag.map(function (i) { return kartuInfo(i, true); }).join('') : kosong(saringInfo.q ? 'Tidak ada agenda yang cocok dengan "' + e(saringInfo.q) + '".' : 'Belum ada agenda.', 'kalender')) + '</div>';
    stagger(wadahPeng); stagger(wadahAg);
    pasangBagikan();
  }
  HAL.infoPasca = function (arg) {
    gambarInfo();
    $('#cariInfo').addEventListener('input', function () { saringInfo.q = this.value; gambarInfo(); });
    $('[data-info-baru]').addEventListener('click', function () { formInfo(); });
    $('#isi').addEventListener('click', infoKlik);
    if (arg === 'baru') { history.replaceState(null, '', '#/panel/info'); formInfo(); }
  };
  function infoKlik(ev) {
    var u = ev.target.closest('[data-ubah-info]'), h = ev.target.closest('[data-hapus-info]');
    if (u) formInfo(D.info.filter(function (i) { return i.id === u.dataset.ubahInfo; })[0]);
    if (h) { var i = D.info.filter(function (x) { return x.id === h.dataset.hapusInfo; })[0]; konfirmasi('Hapus "' + i.judul + '"?', 'Informasi ini akan hilang dari halaman publik.', 'Hapus', function () { catatLog('hapus_info', 'Hapus ' + i.jenis + ': ' + i.judul); D.info = D.info.filter(function (x) { return x !== i; }); simpan(); sinkronPublik('info'); render(); toast('Dihapus'); }); }
  }
  function teksBagikan(i) {
    return '📢 *' + i.judul + '*\n' + namaRT() + ' · Kel. ' + D.pengaturan.kelurahan + '\n\n' + i.isi + '\n\n🗓️ ' + tglHari(i.tgl) + (i.jam ? '\n⏰ ' + i.jam + ' WIB' : '') + (i.tempat ? '\n📍 ' + i.tempat : '') + '\n\nTerima kasih. — Pengurus ' + namaRT();
  }
  function pasangBagikan() {
    $$('[data-bagikan]').forEach(function (b) { b.addEventListener('click', function () { var i = D.info.filter(function (x) { return x.id === b.dataset.bagikan; })[0]; window.open('https://wa.me/?text=' + encodeURIComponent(teksBagikan(i)), '_blank', 'noopener'); }); });
  }
  function formInfo(i) {
    var baru = !i; i = i || { jenis: 'pengumuman', tgl: hariIni() };
    modal('<form id="fInfo"><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Buat pengumuman / agenda' : 'Ubah informasi') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' + bid('iJenis', 'Jenis', '<select id="iJenis" name="jenis"><option value="pengumuman"' + (i.jenis === 'pengumuman' ? ' selected' : '') + '>Pengumuman</option><option value="agenda"' + (i.jenis === 'agenda' ? ' selected' : '') + '>Agenda / kegiatan</option></select>') +
      bid('iTgl', 'Tanggal', '<input id="iTgl" type="date" name="tgl" required value="' + e(i.tgl) + '">') + '</div>' +
      bid('iJudul', 'Judul', '<input id="iJudul" name="judul" required maxlength="90" value="' + e(i.judul) + '">') +
      bid('iIsi', 'Isi', '<textarea id="iIsi" name="isi" required>' + e(i.isi) + '</textarea>') +
      '<div class="form-grid">' + bid('iJam', 'Jam (opsional)', '<input id="iJam" type="time" name="jam" value="' + e(i.jam) + '">') + bid('iTempat', 'Tempat (opsional)', '<input id="iTempat" name="tempat" value="' + e(i.tempat) + '">') + '</div>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" name="sematkan" style="width:20px;min-height:20px"' + (i.sematkan ? ' checked' : '') + '> Sematkan di paling atas</label>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      $('#fInfo', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        if (!f.judul.value.trim() || !f.isi.value.trim()) { (f.judul.value.trim() ? f.isi : f.judul).focus(); toast('Judul dan isi wajib diisi', 'bahaya'); return; }
        var data = { jenis: f.jenis.value, tgl: f.tgl.value || hariIni(), judul: f.judul.value.trim(), isi: f.isi.value.trim(), jam: f.jam.value, tempat: f.tempat.value.trim(), sematkan: f.sematkan.checked };
        if (baru) { data.id = idBaru('in'); D.info.push(data); } else Object.assign(i, data);
        catatLog(baru ? 'tambah_info' : 'ubah_info', (baru ? 'Tambah ' : 'Ubah ') + data.jenis + ': ' + data.judul);
        simpan(); sinkronPublik('info'); tutupModal(); render(); toast('Tersimpan & tampil di halaman publik');
      });
    });
  }

  // --- Usaha warga (panel pengurus; daftar + hapus di U-3, form tambah/ubah di U-4)
  var saringUsahaPanel = { q: '' };
  HAL.usaha = function () {
    var daftar = D.usaha || [];
    /* PRD-v11 bab 25D: 3 daftar pendaftaran warga di atas daftar
       usaha aktif — Permintaan Kode, Persetujuan, Tambah Link. */
    return kepalaHal('Usaha Warga', daftar.length + ' usaha terdaftar · pendaftaran dari warga diperiksa di sini', '<a class="btn btn-garis" href="#/" target="_blank" rel="noopener">Lihat halaman publik</a><button class="btn" data-usaha-baru>' + ik('tambah') + 'Tambah usaha</button>') +
      '<section class="kartu" style="margin-bottom:16px"><h2>Permintaan Kode <span class="lencana netral" id="jmlPermintaanKode">0</span></h2><p style="color:var(--redup);margin:0 0 12px">Pendaftaran usaha baru yang menunggu kode dikirim pengurus. Klik Kirim Kode: WhatsApp terbuka ke pendaftar dengan kode sudah terisi, lalu ketuk kirim.</p><div id="daftarPermintaanKode"></div></section>' +
      '<section class="kartu" style="margin-bottom:16px"><h2>Persetujuan <span class="lencana netral" id="jmlPersetujuanUsaha">0</span></h2><p style="color:var(--redup);margin:0 0 12px">Pendaftaran usaha baru yang kodenya sudah benar. Setujui untuk menampilkan usaha di daftar publik, atau Tolak.</p><div id="daftarPersetujuanUsaha"></div></section>' +
      '<section class="kartu" style="margin-bottom:16px"><h2>Tambah Link <span class="lencana netral" id="jmlTambahLink">0</span></h2><p style="color:var(--redup);margin:0 0 12px">Permintaan menaruh link web usaha ke kartu usaha yang sudah tampil. Yang menunggu kode perlu dikirim kode dulu; yang kodenya sudah benar bisa disetujui atau ditolak.</p><div id="daftarTambahLink"></div></section>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariUsahaPanel">Cari usaha</label><input id="cariUsahaPanel" type="search" placeholder="Cari nama usaha, pemilik, jenis…" value="' + e(saringUsahaPanel.q) + '"></div></div>' +
      '<div id="daftarUsahaPanel"></div>';
  };
  function kartuPendaftaranUsaha(p, mode) {
    var teksKode = 'Halo, ini kode verifikasi untuk usaha "' + p.nama + '" di web RT/RW: ' + p.kode + '. Isi kode ini di bagian Sudah Terima Kode? pada halaman ' + (p.jenisPendaftaran === 'tambah_link' ? 'Tambahkan Link Web' : 'Daftarkan Usaha') + '.';
    var aksi = '';
    if (mode === 'kode') aksi = '<a class="btn btn-wa btn-kecil" target="_blank" rel="noopener" href="' + waLink(p.waPendaftar, teksKode) + '" data-kirim-kode-usaha="' + p.id + '">' + ik('wa') + 'Kirim Kode</a>';
    else if (p.jenisPendaftaran === 'tambah_link') aksi = '<button class="btn btn-kecil" data-setujui-link="' + p.id + '">' + ik('cek') + 'Setujui</button><button class="btn btn-hapus btn-kecil" data-tolak-link="' + p.id + '">Tolak</button>';
    else aksi = '<button class="btn btn-kecil" data-setujui-usaha="' + p.id + '">' + ik('cek') + 'Setujui</button><button class="btn btn-hapus btn-kecil" data-tolak-usaha="' + p.id + '">Tolak</button>';
    return '<article class="kartu info-kartu" style="margin-bottom:12px"><div style="flex:1;min-width:0">' +
      '<div class="baris-aksi" style="margin-bottom:4px"><span class="lencana ' + (p.jenis === 'Makanan & Minuman' ? 'aksen' : 'netral') + '">' + e(p.jenis) + '</span>' +
      (p.jenisPendaftaran === 'tambah_link' ? '<span class="lencana sebagian">Tambah link</span>' : '') +
      '<span class="lencana netral">' + (p.status === 'menunggu_kode' ? 'Menunggu kode' : 'Menunggu persetujuan') + '</span>' + keteranganKKUsaha(p) + '</div>' +
      '<h3>' + e(p.nama) + '</h3><p>Pemilik: ' + e(p.pemilik) + ' · ' + e(p.alamat) + '</p>' +
      '<div class="info-meta"><span>' + ik('wa') + 'WA pendaftar: ' + e(p.waPendaftar) + '</span><span>' + ik('telepon') + 'WA usaha: ' + e(p.wa) + '</span>' + (p.jam ? '<span>' + ik('jam') + e(p.jam) + '</span>' : '') + '</div>' +
      (p.ket ? '<p>' + e(p.ket) + '</p>' : '') +
      (p.link ? '<p style="overflow-wrap:anywhere">Link: ' + e(p.link) + '</p>' : '') +
      (mode === 'kode' ? '<p>Kode verifikasi: <b class="mono">' + e(p.kode) + '</b></p>' : '') +
      '<div class="baris-aksi" style="margin-top:12px">' + aksi + '</div></div></article>';
  }
  function gambarPendaftaranPanel() {
    var semua = D.pendaftaranUsaha || [];
    var isi = function (idWadah, idJml, daftar, kosongTeks) {
      var w = $('#' + idWadah); if (!w) return;
      var j = $('#' + idJml); if (j) j.textContent = daftar.length;
      w.innerHTML = daftar.length ? daftar.map(function (p) { return kartuPendaftaranUsaha(p, p.status === 'menunggu_kode' ? 'kode' : 'setujui'); }).join('') : kosong(kosongTeks, 'dompet');
    };
    isi('daftarPermintaanKode', 'jmlPermintaanKode', semua.filter(function (p) { return p.jenisPendaftaran !== 'tambah_link' && p.status === 'menunggu_kode'; }), 'Tidak ada pendaftaran menunggu kode.');
    isi('daftarPersetujuanUsaha', 'jmlPersetujuanUsaha', semua.filter(function (p) { return p.jenisPendaftaran !== 'tambah_link' && p.status === 'menunggu_persetujuan'; }), 'Tidak ada pendaftaran menunggu persetujuan.');
    isi('daftarTambahLink', 'jmlTambahLink', semua.filter(function (p) { return p.jenisPendaftaran === 'tambah_link' && (p.status === 'menunggu_kode' || p.status === 'menunggu_persetujuan'); }), 'Tidak ada permintaan tambah link.');
  }
  function gambarUsahaPanel() {
    var wadah = $('#daftarUsahaPanel'); if (!wadah) return;
    var hasil = saringDaftarUsahaPanel(D.usaha || [], saringUsahaPanel.q);
    wadah.innerHTML = '<div class="tumpuk stagger">' + (hasil.length ? hasil.map(function (u) { return kartuUsaha(u); }).join('') : kosong(saringUsahaPanel.q ? 'Tidak ada usaha yang cocok dengan "' + e(saringUsahaPanel.q) + '".' : 'Belum ada usaha terdaftar.', 'dompet')) + '</div>';
    stagger(wadah);
  }
  function kartuUsaha(u) {
    return '<article class="kartu info-kartu">' +
      '<div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px"><span class="lencana ' + (u.jenis === 'Makanan & Minuman' ? 'aksen' : 'netral') + '">' + e(u.jenis) + '</span>' + (u.aktif ? '' : '<span class="lencana bahaya">Nonaktif</span>') + '</div>' +
      '<h3>' + e(u.nama) + '</h3><p>Pemilik: ' + e(u.pemilik) + '</p>' +
      '<div class="info-meta"><span>' + ik('lokasi') + e(u.alamat) + '</span>' + (u.jam ? '<span>' + ik('jam') + e(u.jam) + '</span>' : '') + '</div>' +
      (u.ket ? '<p>' + e(u.ket) + '</p>' : '') +
      '<div class="baris-aksi" style="margin-top:12px">' +
      (u.wa ? '<a class="btn btn-garis btn-kecil" href="' + waLink(u.wa, 'Halo, saya mau tanya tentang ' + u.nama + '.') + '" target="_blank" rel="noopener">' + ik('wa') + 'Chat WA</a>' : '') +
      '<button class="btn btn-garis btn-kecil" data-ubah-usaha="' + u.id + '">' + ik('sunting') + 'Ubah</button><button class="btn btn-hapus btn-kecil" data-hapus-usaha="' + u.id + '">Hapus</button></div></div></article>';
  }
  var usahaKlikTerpasang = false;
  HAL.usahaPasca = function () {
    gambarPendaftaranPanel();
    /* Fase 2: 3 daftar pendaftaran dari server wilayah sesi (fallback
       lokal bila offline/demo — gambarPendaftaranPanel di atas). */
    muatPendaftaranServer();
    gambarUsahaPanel();
    $('#cariUsahaPanel').addEventListener('input', function () { saringUsahaPanel.q = this.value; gambarUsahaPanel(); });
    $('[data-usaha-baru]').addEventListener('click', function () { formUsaha(); });
    if (!usahaKlikTerpasang) { $('#isi').addEventListener('click', usahaKlik); usahaKlikTerpasang = true; }
  };
  function usahaKlik(ev) {
    /* PRD-v11 bab 25D: aksi 3 daftar pendaftaran. Kirim Kode adalah
       tautan wa.me langsung (pola wa.me yang sudah ada); kliknya
       dicatat di log. Setujui/Tolak lewat konfirmasi() + catatLog. */
    var kk = ev.target.closest('[data-kirim-kode-usaha]');
    if (kk) { var pk = (D.pendaftaranUsaha || []).filter(function (x) { return x.id === kk.dataset.kirimKodeUsaha; })[0]; if (pk) catatLog('kirim_kode_usaha', 'Kirim kode verifikasi usaha: ' + pk.nama + ' ke WA pendaftar'); return; }
    var su = ev.target.closest('[data-setujui-usaha]'), tu = ev.target.closest('[data-tolak-usaha]'), sl = ev.target.closest('[data-setujui-link]'), tl = ev.target.closest('[data-tolak-link]');
    var cariP = function (el, kunci) { return el ? (D.pendaftaranUsaha || []).filter(function (x) { return x.id === el.dataset[kunci]; })[0] : null; };
    var ps = cariP(su, 'setujuiUsaha');
    if (ps) { konfirmasi('Setujui usaha "' + ps.nama + '"?', 'Usaha ini akan tampil di daftar usaha publik.', 'Setujui', function () {
      if (ps.dariServer && window.RTRW_SUPABASE) { window.RTRW_SUPABASE.setujuiPendaftaranUsaha(tokenSesi(), ps.id).then(function () { catatLog('setujui_usaha', 'Setujui pendaftaran usaha: ' + ps.nama); return muatPotretServer(); }).then(function () { return muatPendaftaranServer(); }).then(function () { render(); toast('Usaha disetujui dan tampil di publik'); }).catch(function (x) { toast('Setujui gagal: ' + (x && x.message || x), 'bahaya'); }); return; }
      D.usaha.push({ id: idBaru('us'), nama: ps.nama, pemilik: ps.pemilik, jenis: ps.jenis, wa: ps.wa, alamat: ps.alamat, jam: ps.jam || '', ket: ps.ket || '', link: ps.link || '', aktif: true, dibuat: hariIni() }); ps.status = 'disetujui'; simpan(); sinkronPublik('usaha'); catatLog('setujui_usaha', 'Setujui pendaftaran usaha: ' + ps.nama + ' (' + ps.pemilik + ')'); render(); toast('Usaha disetujui dan tampil di publik'); }, true); return; }
    var pt = cariP(tu, 'tolakUsaha');
    if (pt) { konfirmasi('Tolak pendaftaran "' + pt.nama + '"?', 'Usaha ini tidak akan tampil di daftar usaha publik.', 'Tolak', function () {
      if (pt.dariServer && window.RTRW_SUPABASE) { window.RTRW_SUPABASE.tolakPendaftaranUsaha(tokenSesi(), pt.id).then(function () { catatLog('tolak_usaha', 'Tolak pendaftaran usaha: ' + pt.nama); return muatPendaftaranServer(); }).then(function () { render(); toast('Pendaftaran usaha ditolak'); }).catch(function (x) { toast('Tolak gagal: ' + (x && x.message || x), 'bahaya'); }); return; }
      pt.status = 'ditolak'; simpan(); catatLog('tolak_usaha', 'Tolak pendaftaran usaha: ' + pt.nama + ' (' + pt.pemilik + ')'); render(); toast('Pendaftaran usaha ditolak'); }); return; }
    var pl = cariP(sl, 'setujuiLink');
    if (pl) { konfirmasi('Setujui link untuk "' + pl.nama + '"?', 'Link ' + pl.link + ' akan tampil sebagai tombol menu di kartu usaha.', 'Setujui', function () {
      if (pl.dariServer && window.RTRW_SUPABASE) { window.RTRW_SUPABASE.setujuiPendaftaranUsaha(tokenSesi(), pl.id).then(function () { catatLog('setujui_link_usaha', 'Setujui tambah link usaha: ' + pl.nama); return muatPotretServer(); }).then(function () { return muatPendaftaranServer(); }).then(function () { render(); toast('Link usaha terpasang'); }).catch(function (x) { toast('Setujui link gagal: ' + (x && x.message || x), 'bahaya'); }); return; }
      var ux = (D.usaha || []).filter(function (x) { return x.id === pl.usahaId; })[0]; if (!ux) { toast('Usaha tidak ditemukan lagi', 'bahaya'); return; } ux.link = pl.link; pl.status = 'disetujui'; simpan(); sinkronPublik('usaha'); catatLog('setujui_link_usaha', 'Setujui tambah link usaha: ' + pl.nama); render(); toast('Link usaha terpasang'); }, true); return; }
    var pl2 = cariP(tl, 'tolakLink');
    if (pl2) { konfirmasi('Tolak permintaan link "' + pl2.nama + '"?', 'Link ini tidak akan dipasang ke kartu usaha.', 'Tolak', function () {
      if (pl2.dariServer && window.RTRW_SUPABASE) { window.RTRW_SUPABASE.tolakPendaftaranUsaha(tokenSesi(), pl2.id).then(function () { catatLog('tolak_link_usaha', 'Tolak tambah link usaha: ' + pl2.nama); return muatPendaftaranServer(); }).then(function () { render(); toast('Permintaan link ditolak'); }).catch(function (x) { toast('Tolak link gagal: ' + (x && x.message || x), 'bahaya'); }); return; }
      pl2.status = 'ditolak'; simpan(); catatLog('tolak_link_usaha', 'Tolak tambah link usaha: ' + pl2.nama); render(); toast('Permintaan link ditolak'); }); return; }
    var u = ev.target.closest('[data-ubah-usaha]'), h = ev.target.closest('[data-hapus-usaha]');
    if (u) { formUsaha((D.usaha || []).filter(function (x) { return x.id === u.dataset.ubahUsaha; })[0]); return; }
    if (h) {
      var x = (D.usaha || []).filter(function (y) { return y.id === h.dataset.hapusUsaha; })[0];
      if (!x) return;
      konfirmasi('Hapus "' + x.nama + '"?', 'Usaha ini akan hilang dari daftar dan direktori.', 'Hapus', function () { D.usaha = D.usaha.filter(function (y) { return y !== x; }); simpan(); sinkronPublik('usaha'); render(); toast('Usaha dihapus'); });
    }
  }

  function formUsaha(u) {
    var baru = !u; u = u || { jenis: 'Makanan & Minuman', aktif: true };
    modal('<form id="fUsaha"><div class="modal-kepala"><h2 id="modalJudul">' + (baru ? 'Tambah usaha' : 'Ubah usaha') + '</h2><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      bid('uNama', 'Nama usaha (wajib)', '<input id="uNama" name="nama" maxlength="90" value="' + e(u.nama) + '">') +
      '<div class="form-grid">' + bid('uPemilik', 'Pemilik (wajib)', '<input id="uPemilik" name="pemilik" maxlength="60" value="' + e(u.pemilik) + '">') +
      bid('uJenis', 'Jenis', '<select id="uJenis" name="jenis">' + opsi(JENIS_USAHA, u.jenis) + '</select>') + '</div>' +
      bid('uWa', 'No WA (wajib)', '<input id="uWa" name="wa" inputmode="tel" value="' + e(u.wa) + '" placeholder="08xxxxxxxxxx">') +
      bid('uAlamat', 'Alamat (wajib)', '<input id="uAlamat" name="alamat" maxlength="90" value="' + e(u.alamat) + '">') +
      bid('uJam', 'Jam buka (opsional)', '<input id="uJam" name="jam" maxlength="20" value="' + e(u.jam) + '" placeholder="mis. 07:00–17:00">') +
      bid('uKet', 'Keterangan (opsional)', '<input id="uKet" name="ket" maxlength="120" value="' + e(u.ket) + '">') +
      bid('uLink', 'Link usaha (opsional)', '<input id="uLink" name="link" inputmode="url" value="' + e(u.link) + '" placeholder="https://…">', 'Bila terisi, kartu usaha publik menampilkan tombol Lihat Menu & Harga ke alamat ini.') +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" name="aktif" style="width:20px;min-height:20px"' + (u.aktif ? ' checked' : '') + '> Usaha aktif (tampil di direktori)</label>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      $('#fUsaha', m).addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target;
        if (!f.nama.value.trim() || !f.pemilik.value.trim() || !waNomor(f.wa.value) || !f.alamat.value.trim()) { (!f.nama.value.trim() ? f.nama : !f.pemilik.value.trim() ? f.pemilik : !waNomor(f.wa.value) ? f.wa : f.alamat).focus(); toast('Nama, pemilik, WA, dan alamat wajib diisi', 'bahaya'); return; }
        var data = { nama: f.nama.value.trim(), pemilik: f.pemilik.value.trim(), jenis: f.jenis.value, wa: waNomor(f.wa.value), alamat: f.alamat.value.trim(), jam: f.jam.value.trim(), ket: f.ket.value.trim(), link: linkBersih(f.link.value), aktif: f.aktif.checked };
        if (baru) { data.id = idBaru('us'); data.dibuat = hariIni(); D.usaha.push(data); } else Object.assign(u, data);
        simpan(); sinkronPublik('usaha'); tutupModal(); render(); toast('Usaha tersimpan');
      });
    });
  }

  // --- Surat pengantar
  var KEPERLUAN = ['Pembuatan / perpanjangan KTP', 'Pembuatan / perubahan KK', 'Pengurusan SKCK', 'Surat keterangan domisili', 'Surat keterangan tidak mampu (SKTM)', 'Pengantar nikah', 'Pindah domisili', 'Pengurusan akta kelahiran', 'Lainnya'];
  function semuaOrang() { var o = []; D.kk.forEach(function (k) { k.anggota.forEach(function (a, j) { o.push({ kk: k, a: a, kunci: k.id + ':' + j }); }); }); return o; }
  HAL.surat = function () {
    var org = semuaOrang();
    return kepalaHal('Surat pengantar', 'Nomor otomatis · siap cetak A4 dengan kop RT') +
      '<div class="grid grid-2" style="align-items:start"><form class="kartu" id="fSurat"><h2>Buat surat</h2>' +
      bid('sWarga', 'Pilih warga', '<select id="sWarga"><option value="">— ketik/isi manual —</option>' + org.map(function (o) { return '<option value="' + o.kunci + '">' + e(o.a.nama) + ' · ' + e(o.kk.alamat) + '</option>'; }).join('') + '</select>', 'Data terisi otomatis dari data warga') +
      '<div class="form-grid">' + bid('sNama', 'Nama', '<input id="sNama" name="nama" required>') + bid('sNik', 'NIK', '<input id="sNik" name="nik" inputmode="numeric" maxlength="16">') +
      bid('sTempat', 'Tempat lahir', '<input id="sTempat" name="tempatLahir">') + bid('sTgl', 'Tanggal lahir', '<input id="sTgl" type="date" name="tglLahir">') +
      bid('sJk', 'Jenis kelamin', '<select id="sJk" name="jk"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>') + bid('sAgama', 'Agama', '<select id="sAgama" name="agama">' + opsi(AGAMA, 'Islam') + '</select>') +
      bid('sKawin', 'Status kawin', '<select id="sKawin" name="kawin">' + opsi(KAWIN, 'Kawin') + '</select>') + bid('sKerja', 'Pekerjaan', '<input id="sKerja" name="pekerjaan">') + '</div>' +
      bid('sAlamat', 'Alamat', '<input id="sAlamat" name="alamat">') +
      bid('sPerlu', 'Keperluan', '<select id="sPerlu" name="keperluan">' + opsi(KEPERLUAN) + '</select>') +
      bid('sKet', 'Keterangan tambahan', '<textarea id="sKet" name="ket" placeholder="mis. Untuk melamar pekerjaan"></textarea>') +
      '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Nomor berikutnya: <b class="mono" style="color:var(--teks)">' + nomorBerikut() + '</b></p>' +
      '<button class="btn" type="submit" style="width:100%">' + ik('surat') + 'Buat & pratinjau surat</button></form>' +
      '<section class="kartu"><h2>Riwayat surat <span class="lencana netral">' + D.surat.length + '</span></h2>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariSurat">Cari surat</label><input id="cariSurat" type="search" placeholder="Cari nama, nomor, keperluan…" value="' + e(saringSurat.q) + '"></div></div>' +
      '<div id="daftarSurat"></div></section></div>';
  };
  var saringSurat = { q: '' };
  function gambarSurat() {
    var wadah = $('#daftarSurat'); if (!wadah) return;
    var hasil = saringDaftarSurat(D.surat.slice().reverse(), saringSurat.q);
    wadah.innerHTML = hasil.length ? '<ul class="daftar stagger">' + hasil.map(function (s) { return '<li><span class="avatar">' + ik('surat').replace('<svg', '<svg width="20" height="20" style="fill:none;stroke:currentColor;stroke-width:1.9"') + '</span><div class="utama-baris"><b>' + e(s.nama) + '</b><small><span class="mono">' + e(s.no) + '</span> · ' + e(s.keperluan) + '</small></div><button class="btn btn-garis btn-kecil" data-cetak-ulang="' + s.id + '">' + ik('cetak') + 'Buka</button></li>'; }).join('') + '</ul>' : kosong(saringSurat.q ? 'Tidak ada surat yang cocok dengan "' + e(saringSurat.q) + '".' : 'Belum ada surat dibuat.', 'surat');
    stagger(wadah);
  }
  function nomorBerikut() { var th = new Date().getFullYear(), u = D.nomorSurat.tahun === th ? D.nomorSurat.urut + 1 : 1; return String(u).padStart(3, '0') + '/RT' + D.pengaturan.rt + '/RW' + D.pengaturan.rw + '/' + ROMAWI[new Date().getMonth()] + '/' + th; }
  HAL.suratPasca = function () {
    var f = $('#fSurat'), org = semuaOrang();
    gambarSurat();
    $('#cariSurat').addEventListener('input', function () { saringSurat.q = this.value; gambarSurat(); });
    pasangPencarianSelect($('#sWarga'), 'Cari warga');
    catatOpsiPenuh($('#sWarga'));
    $('#sWarga').addEventListener('change', function () {
      var o = org.filter(function (x) { return x.kunci === this.value; }, this)[0]; if (!o) return;
      ['nama', 'nik', 'tempatLahir', 'tglLahir', 'jk', 'agama', 'kawin', 'pekerjaan'].forEach(function (k) { if (f[k]) f[k].value = o.a[k] || ''; });
      f.alamat.value = o.kk.alamat + ', ' + namaRT() + ', Kel. ' + D.pengaturan.kelurahan + ', Kec. ' + D.pengaturan.kecamatan + ', ' + D.pengaturan.kota;
      $$('input,select', f).forEach(function (x) { if (x.value && x.id !== 'sWarga') { x.classList.remove('cap'); void x.offsetWidth; x.classList.add('cap'); } });
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!f.nama.value.trim()) { f.nama.focus(); toast('Nama wajib diisi', 'bahaya'); return; }
      var th = new Date().getFullYear();
      if (D.nomorSurat.tahun !== th) D.nomorSurat = { tahun: th, urut: 0 };
      var s = { id: idBaru('sr'), no: nomorBerikut(), tgl: hariIni() };
      ['nama', 'nik', 'tempatLahir', 'tglLahir', 'jk', 'agama', 'kawin', 'pekerjaan', 'alamat', 'keperluan', 'ket'].forEach(function (k) { s[k] = f[k].value.trim(); });
      D.nomorSurat.urut++; D.surat.push(s); simpan();
      catatLog('tambah_surat', 'Surat ' + s.no + ' — ' + s.nama + ' (' + s.keperluan + ')');
      render(); pratinjauSurat(s); toast('Surat ' + s.no + ' dibuat');
    });
    $('#isi').addEventListener('click', function (ev) { var b = ev.target.closest('[data-cetak-ulang]'); if (b) pratinjauSurat(D.surat.filter(function (s) { return s.id === b.dataset.cetakUlang; })[0]); });
  };
  function htmlSurat(s) {
    var p = D.pengaturan, ketua = D.pengurus.filter(function (x) { return /ketua/i.test(x.jabatan); })[0] || { nama: '……………………' };
    var baris = [['Nama', s.nama], ['NIK', s.nik], ['Tempat/Tgl. Lahir', (s.tempatLahir || '-') + ', ' + tglPanjang(s.tglLahir)], ['Jenis Kelamin', s.jk === 'P' ? 'Perempuan' : 'Laki-laki'], ['Agama', s.agama], ['Status Perkawinan', s.kawin], ['Pekerjaan', s.pekerjaan], ['Alamat', s.alamat]];
    return '<div class="surat"><div class="kop">' + (G.logo ? '<img class="kop-logo" src="' + e(G.logo) + '" alt="" onerror="this.nextElementSibling.hidden=false;this.remove()">' : '') + '<svg viewBox="0 0 64 64" aria-hidden="true"' + (G.logo ? ' hidden' : '') + '><circle cx="32" cy="32" r="30" fill="none" stroke="#000" stroke-width="2"/><path d="M14 32 32 17l18 15v17H14z" fill="#000"/><rect x="28" y="37" width="8" height="12" fill="#fff"/></svg><div class="kop-teks"><div class="k1">PENGURUS RUKUN TETANGGA ' + e(p.rt) + ' / RUKUN WARGA ' + e(p.rw) + '</div><div class="k2">' + e(namaUsaha()) + '</div><div class="k3">Kecamatan ' + e(p.kecamatan) + ' · ' + e(p.kota) + (p.provinsi ? ' · ' + e(p.provinsi) : '') + '<br>Sekretariat: ' + e(p.alamat) + '</div></div><div style="width:70px"></div></div>' +
      '<h3>SURAT PENGANTAR</h3><div class="nomor">Nomor: ' + e(s.no) + '</div>' +
      '<p>Yang bertanda tangan di bawah ini, Ketua Rukun Tetangga ' + e(p.rt) + ' Rukun Warga ' + e(p.rw) + ' Kelurahan ' + e(p.kelurahan) + ', Kecamatan ' + e(p.kecamatan) + ', ' + e(p.kota) + ', dengan ini menerangkan bahwa:</p>' +
      '<table>' + baris.map(function (b) { return '<tr><td style="width:150px">' + b[0] + '</td><td>:</td><td>' + e(b[1] || '-') + '</td></tr>'; }).join('') + '</table>' +
      '<p>Orang tersebut benar adalah warga kami yang berdomisili di wilayah RT ' + e(p.rt) + ' / RW ' + e(p.rw) + ' dan berkelakuan baik. Surat pengantar ini diberikan untuk keperluan:</p><p style="text-align:center;font-weight:bold">' + e(s.keperluan) + '</p>' + (s.ket ? '<p>Keterangan: ' + e(s.ket) + '</p>' : '') +
      '<p>Demikian surat pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>' +
      '<div class="ttd"><div><br>Mengetahui,<br>Ketua RW ' + e(p.rw) + '<div class="ruang"></div><b>(………………………………)</b></div><div>' + e(p.kota.replace(/^Kota |^Kabupaten /, '')) + ', ' + tglPanjang(s.tgl) + '<br>Ketua RT ' + e(p.rt) + '<div class="ruang"></div><b><u>' + e(ketua.nama) + '</u></b></div></div></div>';
  }
  function pratinjauSurat(s) {
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">Surat pengantar</h2><p class="mono" style="margin:4px 0 0;color:var(--redup)">' + e(s.no) + '</p></div><button class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><div class="pratinjau-surat">' + htmlSurat(s) + '</div>' +
      '<div class="modal-kaki"><button class="btn btn-garis" data-tutup>Tutup</button><button class="btn" data-cetak>' + ik('cetak') + 'Cetak / simpan PDF</button></div>', function (m) {
      $('[data-cetak]', m).addEventListener('click', function () { $('#cetak').innerHTML = htmlSurat(s); window.print(); });
    });
  }

  // --- Pengaturan
  var saringPengaturan = { pengurus: '', telp: '' };
  HAL.pengaturan = function () {
    var p = D.pengaturan, t = Object.assign({ utama: css('--tema-utama'), aksen: css('--tema-aksen'), radius: parseInt(css('--tema-radius'), 10), font: css('--tema-font').split(',')[0].replace(/"/g, '').trim(), mode: TEMA.mode, nama: TEMA.nama }, tampilan);
    /* Kartu awal wilayah (T6.1.4): hanya Ketua wilayah sesi
       (admin_rt/admin_rw) + Superadmin. Isian dimuat dari server di
       Pasca (baris wilayah sesi) dan disimpan lewat ubah_wilayah
       bertoken; pengurus biasa tidak melihat bagian ini. */
    var sAtur = sesi() || {};
    var bolehKartuAwal = !DEMO && (sAtur.peran === 'admin_rt' || sAtur.peran === 'admin_rw' || sAtur.peran === 'superadmin');
    /* T7.5 (RT-9): kartu keuangan RT hanya untuk peran RT (admin_rw
       tidak melihat keuangan RT). Nominal diubah lewat riwayat nominal
       (berlaku mulai bulan dipilih, Q10); saldo awal 1 baris berlog.
       T7.6 (RW-4): sesi buku RW (admin_rw, pengurus RW, Superadmin
       wilayah RW dipilih) melihat kartu keuangan RW — hanya saldo
       awal kas RW, tanpa field nominal iuran. */
    var jenisAtur = jenisWilayahSesi();
    var bolehKeuanganRT = (DEMO || sAtur.peran === 'superadmin' || sAtur.peran === 'admin_rt' || sAtur.peran === 'pengurus') && jenisAtur !== 'rw';
    var bolehKeuanganRW = jenisAtur === 'rw';
    var saRT = barisSaldoAwalRT();
    var saRW = barisSaldoAwal('rw');
    var keuanganHtml = bolehKeuanganRT
      ? '<section class="kartu" id="kartuKeuanganRT"><h2>Keuangan ' + e(namaRT()) + '</h2>' +
        '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Nominal berlaku bulan ini: <b>' + rp(nominalBerlaku(bulanKey())) + '</b>. Nominal baru hanya berlaku untuk bulan yang dipilih dan sesudahnya; tagihan dan tunggakan bulan lama tetap memakai nominal lama.</p>' +
        '<form id="fNominal"><div class="form-grid">' +
        bid('nNominal', 'Nominal baru (Rp)', '<input id="nNominal" name="nominal" inputmode="numeric" placeholder="30.000">') +
        bid('nBerlaku', 'Berlaku mulai bulan', '<input id="nBerlaku" name="berlaku" type="month" value="' + e(geserBulan(bulanKey(), 1)) + '">') + '</div>' +
        '<p id="galatNominal" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
        '<button class="btn" type="submit">' + ik('cek') + 'Simpan nominal baru</button></form>' +
        '<h3 style="margin:18px 0 10px">Riwayat nominal</h3><div id="riwayatNominal"></div>' +
        '<h3 style="margin:18px 0 10px">Saldo awal kas</h3>' +
        '<p id="infoSaldoAwal" style="color:var(--redup);font-size:13px;margin:0 0 12px">' + (saRT ? 'Saldo awal sekarang: <b>' + rp(saRT.jumlah) + '</b> per ' + tglPanjang(saRT.tgl) + '. Isi lagi untuk koreksi (tercatat di log, tidak dobel).' : 'Belum ada saldo awal. Isi 1 baris saldo awal bertanggal mulai, berlog — bukan mengarang riwayat transaksi lama.') + '</p>' +
        '<form id="fSaldoAwal"><div class="form-grid">' +
        bid('saJumlah', 'Saldo awal (Rp)', '<input id="saJumlah" name="jumlah" inputmode="numeric" value="' + (saRT ? Number(saRT.jumlah).toLocaleString('id-ID') : '') + '" placeholder="500.000">') +
        bid('saTgl', 'Tanggal mulai', '<input id="saTgl" name="tgl" type="date" value="' + e(saRT ? saRT.tgl : hariIni()) + '">') + '</div>' +
        '<p id="galatSaldoAwal" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
        '<button class="btn" type="submit">' + ik('cek') + (saRT ? 'Koreksi saldo awal' : 'Simpan saldo awal') + '</button></form></section>'
      : '';
    var keuanganRwHtml = bolehKeuanganRW
      ? '<section class="kartu" id="kartuKeuanganRW"><h2>Keuangan ' + e(namaRW()) + '</h2>' +
        '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Panel RW hanya mengelola kas RW — tidak ada iuran dan tidak ada nominal iuran di sini. Saldo awal diisi 1 baris berlog; koreksi mengubah baris yang sama.</p>' +
        '<h3 style="margin:0 0 10px">Saldo awal kas RW</h3>' +
        '<p id="infoSaldoAwalRW" style="color:var(--redup);font-size:13px;margin:0 0 12px">' + (saRW ? 'Saldo awal sekarang: <b>' + rp(saRW.jumlah) + '</b> per ' + tglPanjang(saRW.tgl) + '. Isi lagi untuk koreksi (tercatat di log, tidak dobel).' : 'Belum ada saldo awal. Isi 1 baris saldo awal bertanggal mulai, berlog — bukan mengarang riwayat transaksi lama.') + '</p>' +
        '<form id="fSaldoAwalRW"><div class="form-grid">' +
        bid('saRwJumlah', 'Saldo awal (Rp)', '<input id="saRwJumlah" name="jumlah" inputmode="numeric" value="' + (saRW ? Number(saRW.jumlah).toLocaleString('id-ID') : '') + '" placeholder="300.000">') +
        bid('saRwTgl', 'Tanggal mulai', '<input id="saRwTgl" name="tgl" type="date" value="' + e(saRW ? saRW.tgl : hariIni()) + '">') + '</div>' +
        '<p id="galatSaldoAwalRW" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
        '<button class="btn" type="submit">' + ik('cek') + (saRW ? 'Koreksi saldo awal' : 'Simpan saldo awal') + '</button></form></section>'
      : '';
    var kartuAwalHtml = bolehKartuAwal
      ? '<form class="kartu" id="fKartuAwal"><h2>Kartu awal wilayah</h2>' +
        '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Nama, deskripsi, dan gambar yang tampil di halaman publik wilayah Anda. Kosongkan nama/deskripsi untuk memakai tampilan bawaan.</p>' +
        '<p id="kartuAwalInfo" style="color:var(--redup);font-size:13px;margin:0 0 12px">Memuat data wilayah…</p>' +
        bid('kNamaLingkungan', 'Nama lingkungan', '<input id="kNamaLingkungan" name="namaLingkungan" maxlength="80" autocomplete="off" placeholder="Contoh: Perumahan Bukit Asri">', 'Kosong = tampil nomor RT/RW.') +
        bid('kDeskripsi', 'Deskripsi', '<textarea id="kDeskripsi" name="deskripsi" maxlength="500" rows="3" placeholder="Kalimat pembuka halaman publik wilayah ini…"></textarea>', 'Kosong = kalimat bawaan.') +
        htmlPilihGambar('kGambar', '') +
        '<p id="galatKartuAwal" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
        '<button class="btn" type="submit" id="simpanKartuAwal">' + ik('cek') + 'Simpan kartu awal</button></form>'
      : '';
    /* T8.3 (PRD Bab 5 L2/L3): judul identitas dinamis mengikuti
       wilayah sesi — "Identitas RW" untuk sesi RW, selain itu
       "Identitas RT" (judul halaman, judul formulir, toast, dan
       teks konfirmasi kosongkan data). */
    var judulIdentitas = jenisAtur === 'rw' ? 'Identitas RW' : 'Identitas RT';
    return kepalaHal('Pengaturan', judulIdentitas + ', tampilan, dan data') +
      '<div class="grid grid-2" style="align-items:start"><div class="tumpuk">' + kartuAwalHtml +
      '<form class="kartu" id="fIdentitas"><h2>' + judulIdentitas + '</h2><div class="form-grid">' +
      bid('pRt', 'Nomor RT', '<input id="pRt" name="rt" value="' + e(p.rt) + '" maxlength="3">') + bid('pRw', 'Nomor RW', '<input id="pRw" name="rw" value="' + e(p.rw) + '" maxlength="3">') +
      bid('pKel', 'Kelurahan / desa', '<input id="pKel" name="kelurahan" value="' + e(p.kelurahan) + '">') + bid('pKec', 'Kecamatan', '<input id="pKec" name="kecamatan" value="' + e(p.kecamatan) + '">') +
      bid('pKota', 'Kota / kabupaten', '<input id="pKota" name="kota" value="' + e(p.kota) + '">') + bid('pProv', 'Provinsi', '<input id="pProv" name="provinsi" value="' + e(p.provinsi) + '">') + '</div>' +
      bid('pAlamat', 'Alamat sekretariat', '<input id="pAlamat" name="alamat" value="' + e(p.alamat) + '">') +
      /* T7.9 (PRD Bab 5 L2 + RW-4): sesi buku RW tidak melihat field
         nominal iuran RT di form identitas; sesi RT/Superadmin wilayah
         RT tidak berubah. */
      (jenisAtur === 'rw' ? '' : '<div class="form-grid">' + bid('pIuran', 'Iuran per bulan (Rp)', '<input id="pIuran" name="iuran" inputmode="numeric" value="' + e(nominalBerlaku(bulanKey())) + '">', 'Nominal berlaku bulan ini. Ubah untuk bulan depan lewat kartu Keuangan di bawah.') + bid('pMulai', 'Iuran dihitung sejak', '<input id="pMulai" name="iuranMulai" type="month" value="' + e(p.iuranMulai) + '">') + '</div>') +
      bid('pBayar', 'Cara bayar (muncul di pesan pengingat)', '<textarea id="pBayar" name="caraBayar">' + e(p.caraBayar) + '</textarea>') +
      '<button class="btn" type="submit">' + ik('cek') + 'Simpan identitas</button></form>' + keuanganHtml + keuanganRwHtml +
      '<section class="kartu"><h2>Pengurus <button class="btn btn-garis btn-kecil" id="tambahPengurus">' + ik('tambah') + 'Tambah</button></h2>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariPengurusLokal">Cari pengurus</label><input id="cariPengurusLokal" type="search" placeholder="Cari nama / jabatan pengurus…" value="' + e(saringPengaturan.pengurus) + '"></div></div>' +
      '<div id="daftarPengurus"></div><p id="pengurusKosongCari" style="color:var(--redup)" hidden></p><button class="btn" id="simpanPengurus" style="margin-top:12px">' + ik('cek') + 'Simpan pengurus</button></section>' +
      '</div><div class="tumpuk">' +
      '<section class="kartu"><h2>No Telp Penting <button class="btn btn-garis btn-kecil" id="tambahTelp">' + ik('tambah') + 'Tambah nomor</button></h2>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariTelpPenting">Cari no telp penting</label><input id="cariTelpPenting" type="search" placeholder="Cari nama / nomor / keterangan…" value="' + e(saringPengaturan.telp) + '"></div></div>' +
      '<div id="daftarTelp"></div><p id="telpKosongCari" style="color:var(--redup)" hidden></p><button class="btn" id="simpanTelp" style="margin-top:12px">' + ik('cek') + 'Simpan no telp penting</button></section>' +
      '<form class="kartu" id="fTampilan"><h2>Tampilan</h2>' + bid('tNama', 'Nama di kop & judul', '<input id="tNama" name="nama" value="' + e(t.nama) + '">') +
      '<div class="form-grid">' + bid('tUtama', 'Warna utama', '<input id="tUtama" name="utama" type="color" value="' + hex(t.utama) + '">', 'Pilih warna cukup gelap agar teks putih terbaca') + bid('tAksen', 'Warna aksen', '<input id="tAksen" name="aksen" type="color" value="' + hex(t.aksen) + '">') +
      bid('tFont', 'Huruf', '<select id="tFont" name="font">' + opsi(FONT, t.font) + '</select>') + bid('tMode', 'Mode', '<select id="tMode" name="mode"><option value="auto"' + (t.mode === 'auto' ? ' selected' : '') + '>Ikuti perangkat</option><option value="terang"' + (t.mode === 'terang' ? ' selected' : '') + '>Terang</option><option value="gelap"' + (t.mode === 'gelap' ? ' selected' : '') + '>Gelap</option></select>') + '</div>' +
      bid('tRadius', 'Sudut membulat: <output id="oRadius">' + t.radius + 'px</output>', '<input id="tRadius" name="radius" type="range" min="0" max="24" value="' + t.radius + '" style="padding:0">') +
      '<div class="baris-aksi"><button class="btn" type="submit">' + ik('cek') + 'Simpan tampilan</button><button class="btn btn-garis" type="button" id="resetTampilan">Kembalikan bawaan</button></div></form>' +
      '<section class="kartu"><h2>Data & cadangan</h2><p style="color:var(--redup);margin:0 0 12px;font-size:14px">Data tersimpan di browser perangkat ini. Rutin unduh cadangan JSON supaya aman.</p><div class="baris-aksi" style="margin-bottom:10px">' +
      '<button class="btn" id="cadangan">' + ik('unduh') + 'Unduh cadangan JSON</button><label class="btn btn-garis" for="impJson" style="margin:0">' + ik('unggah') + 'Pulihkan JSON</label><input type="file" id="impJson" accept=".json,application/json" class="sr"></div>' +
      '<div class="baris-aksi" style="margin-bottom:10px"><button class="btn btn-garis btn-kecil" data-csv="warga">CSV warga</button><button class="btn btn-garis btn-kecil" data-csv="kas">CSV kas</button><button class="btn btn-garis btn-kecil" data-csv="iuran">CSV iuran</button>' +
      '<label class="btn btn-garis btn-kecil" for="impWarga" style="margin:0">Impor CSV warga</label><input type="file" id="impWarga" accept=".csv,text/csv" class="sr"><label class="btn btn-garis btn-kecil" for="impKas" style="margin:0">Impor CSV kas</label><input type="file" id="impKas" accept=".csv,text/csv" class="sr"></div>' +
      '<div class="baris-aksi"><button class="btn btn-garis btn-kecil" id="isiContoh">Muat data contoh</button><button class="btn btn-hapus btn-kecil" id="kosongkan">Kosongkan semua data</button></div>' +
      '<div class="baris-aksi" style="margin-top:10px"><button class="btn btn-garis btn-kecil" id="pindahServer">Pindahkan data perangkat ini ke server</button></div><p style="color:var(--redup);font-size:13px;margin:8px 0 0">Sekali jalan untuk data lama di perangkat ini. Sesudah pindah, data wilayah sama di semua perangkat pengurus wilayah ini.</p></section></div></div>';
  };
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function hex(c) { if (/^#[0-9a-f]{6}$/i.test(c)) return c; var x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; return x.fillStyle; }
  function gambarPengurus() {
    $('#daftarPengurus').innerHTML = D.pengurus.map(function (p, i) {
      return '<div class="anggota-baris" data-pengurus><div class="kepala-baris"><span>' + e(p.jabatan || 'Pengurus') + '</span><button type="button" class="btn btn-hapus btn-kecil" data-hapus-pengurus="' + i + '">Hapus</button></div><div class="form-grid">' +
        bid('pj' + i, 'Jabatan', '<input id="pj' + i + '" name="jabatan" value="' + e(p.jabatan) + '">') + bid('pn' + i, 'Nama', '<input id="pn' + i + '" name="nama" value="' + e(p.nama) + '">') + bid('pw' + i, 'WhatsApp', '<input id="pw' + i + '" name="wa" inputmode="tel" value="' + e(p.wa) + '">') + '</div></div>';
    }).join('') || kosong('Belum ada pengurus.', 'warga');
    saringBarisPengaturan();
  }
  /* T6.1.3: pencarian Pengaturan menyembunyikan baris (hidden), BUKAN
     membuangnya dari DOM — bacaPengurus()/bacaTelp() membaca semua baris
     saat Simpan/Tambah/Hapus, jadi suntingan yang belum disimpan di baris
     tersaring tidak boleh hilang. */
  function saringBarisPengaturan() {
    var qp = saringPengaturan.pengurus, qt = saringPengaturan.telp, adaP = false, adaT = false;
    $$('[data-pengurus]').forEach(function (b) {
      var cocok = cocokBarisPengurusLokal({ nama: $('[name=nama]', b).value, jabatan: $('[name=jabatan]', b).value }, qp);
      b.hidden = !cocok; if (cocok) adaP = true;
    });
    $$('[data-telp]').forEach(function (b) {
      var cocok = cocokBarisTelp({ nama: $('[name=nama]', b).value, nomor: $('[name=nomor]', b).value, ket: $('[name=ket]', b).value }, qt);
      b.hidden = !cocok; if (cocok) adaT = true;
    });
    var kp = $('#pengurusKosongCari'); if (kp) { kp.hidden = !(qp && !adaP); kp.textContent = 'Tidak ada pengurus yang cocok dengan "' + qp + '".'; }
    var kt = $('#telpKosongCari'); if (kt) { kt.hidden = !(qt && !adaT); kt.textContent = 'Tidak ada nomor yang cocok dengan "' + qt + '".'; }
  }
  function bacaPengurus() { return $$('[data-pengurus]').map(function (b) { return { jabatan: $('[name=jabatan]', b).value.trim(), nama: $('[name=nama]', b).value.trim(), wa: waNomor($('[name=wa]', b).value) }; }); }
  // --- No Telp Penting di Pengaturan (meniru pola Pengurus; data dari D.telpPenting)
  // telpIdTersimpan: id baris yang SUDAH tersimpan (diisi saat Pengaturan dibuka,
  // diperbarui hanya di handler Simpan) — penentu konfirmasi hapus.
  var telpIdTersimpan = {};
  function gambarTelp() {
    $('#daftarTelp').innerHTML = (D.telpPenting || []).map(function (t, i) {
      return '<div class="anggota-baris" data-telp data-telp-id="' + e(t.id || '') + '"><div class="kepala-baris"><span>' + e(t.nama || 'Nomor baru') + '</span><button type="button" class="btn btn-hapus btn-kecil" data-hapus-telp="' + i + '">Hapus</button></div><div class="form-grid">' +
        bid('tn' + i, 'Nama layanan', '<input id="tn' + i + '" name="nama" value="' + e(t.nama) + '">') + bid('tno' + i, 'Nomor', '<input id="tno' + i + '" name="nomor" inputmode="tel" value="' + e(t.nomor) + '">') + bid('tk' + i, 'Keterangan', '<input id="tk' + i + '" name="ket" value="' + e(t.ket) + '">') +
        bid('tj' + i, 'Jenis', '<select id="tj' + i + '" name="jenis"><option value="nasional"' + (t.jenis === 'nasional' ? ' selected' : '') + '>Nasional</option><option value="lokal"' + (t.jenis === 'lokal' ? ' selected' : '') + '>Lokal</option></select>') + '</div></div>';
    }).join('') || kosong('Belum ada nomor.', 'telepon');
    saringBarisPengaturan();
  }
  function bacaTelp() {
    return $$('[data-telp]').map(function (b) {
      return { id: b.dataset.telpId || idBaru('tp'), nama: $('[name=nama]', b).value.trim(), nomor: String($('[name=nomor]', b).value).replace(/\D/g, ''), ket: $('[name=ket]', b).value.trim(), jenis: $('[name=jenis]', b).value === 'lokal' ? 'lokal' : 'nasional' };
    });
  }
  function gambarRiwayatNominal() {
    var wadah = $('#riwayatNominal'); if (!wadah) return;
    var r = (D.riwayatNominal || []).slice().sort(function (a, b) { return String(a.berlaku).localeCompare(String(b.berlaku)); });
    wadah.innerHTML = r.length ? '<div class="tabel-wadah" tabindex="0" aria-label="Riwayat nominal iuran, dapat digeser ke samping"><table><thead><tr><th>Berlaku mulai</th><th class="angka">Nominal per bulan</th><th>Keterangan</th></tr></thead><tbody>' + r.map(function (x) {
      var ket = String(x.berlaku) <= bulanKey() && nominalBerlaku(bulanKey()) === (Number(x.nominal) || 0) ? 'Berlaku sekarang' : String(x.berlaku) > bulanKey() ? 'Belum berlaku' : 'Nominal lama';
      return '<tr><td>' + namaBulan(x.berlaku) + '</td><td class="angka">' + rp(x.nominal) + '</td><td>' + ket + '</td></tr>';
    }).join('') + '</tbody></table></div>' : kosong('Belum ada riwayat nominal.', 'iuran');
  }
  HAL.pengaturanPasca = function () {
    gambarPengurus();
    gambarTelp();
    gambarRiwayatNominal();
    /* T7.5 (RT-9): nominal baru lewat tambahRiwayatNominal (Q10
       menolak berlaku surut yang sudah ada pembayaran); saldo awal
       1 baris berlog — koreksi mengubah baris yang sama, tidak dobel. */
    var fNominal = $('#fNominal');
    if (fNominal) fNominal.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var galat = $('#galatNominal'), nom = Math.floor(Number(fNominal.nominal.value.replace(/\D/g, '')) || 0), berlaku = fNominal.berlaku.value;
      if (!nom || nom <= 0) { galat.textContent = 'Nominal harus lebih dari 0.'; fNominal.nominal.focus(); return; }
      if (!bulanValidV7(berlaku)) { galat.textContent = 'Bulan berlaku tidak valid.'; fNominal.berlaku.focus(); return; }
      var hasil = tambahRiwayatNominal(berlaku, nom);
      if (!hasil.ok) { galat.textContent = hasil.pesan; return; }
      catatLog('ubah_nominal', 'Nominal iuran ' + rp(nom) + ' berlaku mulai ' + namaBulan(berlaku));
      toast('Nominal ' + rp(nom) + ' berlaku mulai ' + namaBulan(berlaku)); render();
    });
    var fSaldoAwal = $('#fSaldoAwal');
    if (fSaldoAwal) fSaldoAwal.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var galat = $('#galatSaldoAwal'), n = Math.floor(Number(fSaldoAwal.jumlah.value.replace(/\D/g, '')) || 0), tgl = fSaldoAwal.tgl.value || hariIni();
      if (!n || n <= 0) { galat.textContent = 'Saldo awal harus lebih dari 0.'; fSaldoAwal.jumlah.focus(); return; }
      if (!tglValidV7(tgl)) { galat.textContent = 'Tanggal tidak valid.'; fSaldoAwal.tgl.focus(); return; }
      if (tgl > hariIni()) { galat.textContent = 'Tanggal tidak boleh di masa depan.'; fSaldoAwal.tgl.focus(); return; }
      var sa = barisSaldoAwalRT();
      if (sa) {
        konfirmasi('Koreksi saldo awal?', 'Saldo awal ' + namaRT() + ' diubah dari ' + rp(sa.jumlah) + ' (' + tglPanjang(sa.tgl) + ') menjadi ' + rp(n) + ' (' + tglPanjang(tgl) + '). Baris yang sama diubah dan tercatat di log — tidak dibuat baris baru.', 'Koreksi saldo awal', function () {
          catatLog('koreksi_saldo_awal', 'Saldo awal dikoreksi ' + rp(sa.jumlah) + ' -> ' + rp(n) + ' per ' + tgl);
          sa.jumlah = n; sa.tgl = tgl; sa.jenis = 'masuk';
          simpan(); render(); toast('Saldo awal dikoreksi menjadi ' + rp(n));
        }, true);
      } else {
        D.kas = D.kas || [];
        D.kas.push({ id: idBaru('ks'), tgl: tgl, jenis: 'masuk', kategori: 'Saldo awal', ket: 'Saldo awal kas ' + namaRT(), jumlah: n, wilayah: 'rt', wilayahId: wilayahSesiAman() });
        catatLog('saldo_awal', 'Saldo awal ' + rp(n) + ' per ' + tgl);
        simpan(); render(); toast('Saldo awal ' + rp(n) + ' disimpan');
      }
    });
    /* T7.6 (RW-4): saldo awal kas RW — pola sama dengan RT: 1 baris
       buku 'rw' berlog; koreksi lewat konfirmasi mengubah baris yang
       sama, tidak dobel. Tanpa field nominal iuran. */
    var fSaldoAwalRW = $('#fSaldoAwalRW');
    if (fSaldoAwalRW) fSaldoAwalRW.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var galat = $('#galatSaldoAwalRW'), n = Math.floor(Number(fSaldoAwalRW.jumlah.value.replace(/\D/g, '')) || 0), tgl = fSaldoAwalRW.tgl.value || hariIni();
      if (!n || n <= 0) { galat.textContent = 'Saldo awal harus lebih dari 0.'; fSaldoAwalRW.jumlah.focus(); return; }
      if (!tglValidV7(tgl)) { galat.textContent = 'Tanggal tidak valid.'; fSaldoAwalRW.tgl.focus(); return; }
      if (tgl > hariIni()) { galat.textContent = 'Tanggal tidak boleh di masa depan.'; fSaldoAwalRW.tgl.focus(); return; }
      var sa = barisSaldoAwal('rw');
      if (sa) {
        konfirmasi('Koreksi saldo awal?', 'Saldo awal ' + namaRW() + ' diubah dari ' + rp(sa.jumlah) + ' (' + tglPanjang(sa.tgl) + ') menjadi ' + rp(n) + ' (' + tglPanjang(tgl) + '). Baris yang sama diubah dan tercatat di log — tidak dibuat baris baru.', 'Koreksi saldo awal', function () {
          catatLog('koreksi_saldo_awal', 'Saldo awal kas RW dikoreksi ' + rp(sa.jumlah) + ' -> ' + rp(n) + ' per ' + tgl);
          sa.jumlah = n; sa.tgl = tgl; sa.jenis = 'masuk';
          simpan(); render(); toast('Saldo awal kas RW dikoreksi menjadi ' + rp(n));
        }, true);
      } else {
        D.kas = D.kas || [];
        D.kas.push({ id: idBaru('ks'), tgl: tgl, jenis: 'masuk', kategori: 'Saldo awal', ket: 'Saldo awal kas ' + namaRW(), jumlah: n, wilayah: 'rw', wilayahId: wilayahSesiAman() });
        catatLog('saldo_awal', 'Saldo awal kas RW ' + rp(n) + ' per ' + tgl);
        simpan(); render(); toast('Saldo awal kas RW ' + rp(n) + ' disimpan');
      }
    });
    /* Kartu awal wilayah (T6.1.4): muat baris wilayah sesi dari server,
       isi formulir + pratinjau gambar sekarang, simpan lewat
       ubah_wilayah bertoken. Param lama dikirim sesuai nilai baris
       sekarang (pola form Ubah Wilayah); field kartu dikirim apa adanya
       dari formulir — '' mengosongkan (server memakai coalesce dengan
       DEFAULT NULL, jadi '' eksplisit memang mengosongkan). */
    var fKartu = $('#fKartuAwal');
    if (fKartu) {
      pasangPilihGambar('kGambar');
      var wilayahKartu = null;
      var galatKartu = $('#galatKartuAwal'), infoKartu = $('#kartuAwalInfo'), tombolKartu = $('#simpanKartuAwal');
      var isiKartuDariWilayah = function (w) {
        wilayahKartu = w;
        if (!w) { if (infoKartu) infoKartu.textContent = 'Data wilayah tidak ditemukan. Muat ulang halaman.'; if (tombolKartu) tombolKartu.disabled = true; return; }
        if (infoKartu) infoKartu.textContent = 'Wilayah: ' + labelWilayah(w);
        fKartu.namaLingkungan.value = w.nama_lingkungan || '';
        fKartu.deskripsi.value = w.deskripsi || '';
        var wadahPratinjau = document.getElementById('kGambarPratinjau');
        if (wadahPratinjau && w.gambar_url) wadahPratinjau.innerHTML = '<img src="' + e(w.gambar_url) + '" alt="Gambar kartu awal sekarang" onerror="this.remove()"><p>Gambar sekarang. Pilih berkas baru untuk mengganti.</p>';
      };
      var wCache = cariWilayah(wilayahSesi());
      if (wCache) isiKartuDariWilayah(wCache);
      muatWilayah().then(function () { isiKartuDariWilayah(cariWilayah(wilayahSesi()) || wilayahKartu); }).catch(function () {
        if (!wilayahKartu && infoKartu) infoKartu.textContent = 'Tidak bisa memuat data wilayah — periksa internet lalu muat ulang.';
      });
      fKartu.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (galatKartu) galatKartu.textContent = '';
        if (!wilayahKartu) { if (galatKartu) galatKartu.textContent = 'Data wilayah belum termuat. Tunggu sebentar lalu coba lagi.'; return; }
        var w = wilayahKartu;
        var simpanKartu = function (gambarUrl) {
          if (tombolKartu) tombolKartu.disabled = true;
          sbRpc('ubah_wilayah', {
            p_token: tokenSesi(), p_wilayah_id: w.id, p_nomor: w.nomor, p_kelurahan: w.kelurahan,
            p_kecamatan: w.kecamatan || '', p_kota: w.kota || '', p_provinsi: w.provinsi || '',
            p_ketua_nama: w.ketua_nama || '', p_ketua_wa: w.ketua_wa || '', p_ketua_email: w.ketua_email || '',
            p_kode_verifikasi: '', p_rw_induk_id: w.rw_induk_id || '',
            p_nama_lingkungan: fKartu.namaLingkungan.value.trim(), p_deskripsi: fKartu.deskripsi.value.trim(), p_gambar_url: gambarUrl
          }).then(function (ok) {
            if (tombolKartu) tombolKartu.disabled = false;
            if (!ok) { if (galatKartu) galatKartu.textContent = 'Gagal menyimpan kartu awal. Periksa sesi Anda lalu coba lagi.'; return; }
            w.nama_lingkungan = fKartu.namaLingkungan.value.trim();
            w.deskripsi = fKartu.deskripsi.value.trim();
            w.gambar_url = gambarUrl;
            segarkanWilayah();
            catatLog('ubah_wilayah', 'Ubah kartu awal wilayah: ' + labelWilayah(w), w.id);
            toast('Kartu awal wilayah disimpan');
            var wadahBaru = document.getElementById('kGambarPratinjau');
            if (wadahBaru) wadahBaru.innerHTML = gambarUrl ? '<img src="' + e(gambarUrl) + '" alt="Gambar kartu awal sekarang" onerror="this.remove()"><p>Gambar sekarang. Pilih berkas baru untuk mengganti.</p>' : '';
            var inputGambar = document.getElementById('kGambar');
            if (inputGambar) { inputGambar.value = ''; inputGambar._kompres = null; }
          }).catch(function (x) {
            if (tombolKartu) tombolKartu.disabled = false;
            var m = (x && x.message) || '';
            if (galatKartu) galatKartu.textContent = /could not find the function|function .* does not exist|pgrst202|schema cache/i.test(m)
              ? 'Server belum diperbarui untuk kartu awal. Perubahan belum tersimpan — coba lagi sesudah pembaruan server.'
              : 'Tidak bisa terhubung ke server. Coba lagi.';
          });
        };
        var kompresK = kompresDariInput('kGambar');
        if (kompresK && kompresK.blob) {
          if (tombolKartu) tombolKartu.disabled = true;
          unggahGambarWilayah(w.slug || w.id, kompresK.blob).then(function (url) {
            simpanKartu(url);
          }).catch(function (x) {
            if (tombolKartu) tombolKartu.disabled = false;
            konfirmasi('Unggah gambar gagal', ((x && x.message) || 'Gambar tidak bisa diunggah.') + ' Nama dan deskripsi tetap bisa disimpan tanpa mengganti gambar.', 'Simpan tanpa ganti gambar', function () { simpanKartu(w.gambar_url || ''); }, true);
          });
        } else {
          simpanKartu(w.gambar_url || '');
        }
      });
    }
    $('#cariPengurusLokal').addEventListener('input', function () { saringPengaturan.pengurus = this.value; saringBarisPengaturan(); });
    $('#cariTelpPenting').addEventListener('input', function () { saringPengaturan.telp = this.value; saringBarisPengaturan(); });
    telpIdTersimpan = {};
    (D.telpPenting || []).forEach(function (t) { if (t.id) telpIdTersimpan[t.id] = true; });
    $('#fIdentitas').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target;
      /* T7.9 (PRD Bab 5 L2 + RW-4): sesi buku RW tidak punya field
         nominal/mulai di form ini — lewati handler nominal/mulai saat
         simpan (tanpa tambahRiwayatNominal, tanpa mengubah
         iuranMulai/pengaturan.iuran). Sesi RT tidak berubah. */
      var sesiRW = jenisWilayahSesi() === 'rw';
      ['rt', 'rw', 'kelurahan', 'kecamatan', 'kota', 'provinsi', 'alamat', 'caraBayar'].forEach(function (k) { D.pengaturan[k] = f[k].value.trim(); });
      if (!sesiRW && f.iuranMulai) D.pengaturan.iuranMulai = f.iuranMulai.value.trim();
      /* T7.5 (RT-9/Q10): nominal di form identitas tidak lagi menimpa
         pengaturan.iuran diam-diam. Bila diubah, ia masuk riwayat
         nominal berlaku bulan ini; bila bulan ini sudah ada pembayaran
         (ditolak Q10), nominal lama dipertahankan dan bendahara
         diarahkan ke kartu Keuangan untuk bulan berikutnya. */
      var pesanNominal = '';
      if (!sesiRW && f.iuran) {
        var nomBaru = Math.floor(Number(String(f.iuran.value).replace(/\D/g, '')) || 0);
        if (nomBaru > 0 && nomBaru !== nominalBerlaku(bulanKey())) {
          var hasilNom = tambahRiwayatNominal(bulanKey(), nomBaru);
          if (hasilNom.ok) catatLog('ubah_nominal', 'Nominal iuran ' + rp(nomBaru) + ' berlaku mulai ' + namaBulan(bulanKey()));
          else pesanNominal = hasilNom.pesan;
        }
      }
      simpan();
      if (pesanNominal) toast((sesiRW ? 'Identitas RW' : 'Identitas RT') + ' disimpan. Nominal tidak diubah: ' + pesanNominal, 'bahaya');
      else toast((sesiRW ? 'Identitas RW' : 'Identitas RT') + ' disimpan');
      render();
    });
    $('#tambahPengurus').addEventListener('click', function () { saringPengaturan.pengurus = ''; var cp = $('#cariPengurusLokal'); if (cp) cp.value = ''; D.pengurus = bacaPengurus(); D.pengurus.push({ jabatan: '', nama: '', wa: '' }); gambarPengurus(); $('#daftarPengurus [data-pengurus]:last-child input').focus(); });
    $('#daftarPengurus').addEventListener('click', function (ev) { var b = ev.target.closest('[data-hapus-pengurus]'); if (b) { D.pengurus = bacaPengurus(); D.pengurus.splice(+b.dataset.hapusPengurus, 1); gambarPengurus(); } });
    $('#simpanPengurus').addEventListener('click', function () { D.pengurus = bacaPengurus().filter(function (p) { return p.nama; }); simpan(); gambarPengurus(); toast('Pengurus disimpan'); });
    $('#tambahTelp').addEventListener('click', function () { saringPengaturan.telp = ''; var ct = $('#cariTelpPenting'); if (ct) ct.value = ''; D.telpPenting = bacaTelp(); D.telpPenting.push({ id: idBaru('tp'), nama: '', nomor: '', ket: '', jenis: 'lokal' }); gambarTelp(); $('#daftarTelp [data-telp]:last-child input').focus(); });
    $('#daftarTelp').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-hapus-telp]'); if (!b) return;
      var baris = b.closest('[data-telp]');
      var tersimpan = baris && baris.dataset.telpId && telpIdTersimpan[baris.dataset.telpId];
      var hapus = function () { D.telpPenting = bacaTelp(); D.telpPenting.splice(+b.dataset.hapusTelp, 1); gambarTelp(); };
      if (tersimpan) konfirmasi('Hapus nomor ini?', 'Nomor "' + ($('[name=nama]', baris).value.trim() || 'tanpa nama') + '" akan dihapus dari daftar. Perubahan baru tersimpan sesudah Anda menekan "Simpan no telp penting".', 'Hapus', hapus);
      else hapus();
    });
    $('#simpanTelp').addEventListener('click', function () {
      var daftar = bacaTelp().filter(function (t) { return t.nama && t.nomor; });
      if (!daftar.length) { toast('Isi minimal 1 nomor', 'bahaya'); return; }
      D.telpPenting = daftar; telpIdTersimpan = {}; daftar.forEach(function (t) { telpIdTersimpan[t.id] = true; }); simpan(); sinkronPublik('telp_penting'); gambarTelp(); toast('No telp penting disimpan');
    });

    var fT = $('#fTampilan');
    function bacaT() { return { nama: fT.nama.value.trim() || TEMA.nama, utama: fT.utama.value, aksen: fT.aksen.value, font: fT.font.value, mode: fT.mode.value, radius: fT.radius.value }; }
    fT.addEventListener('input', function () { $('#oRadius').textContent = fT.radius.value + 'px'; terapkan(bacaT()); });
    fT.addEventListener('submit', function (ev) { ev.preventDefault(); tampilan = bacaT(); try { localStorage.setItem(KUNCI_TAMPILAN, JSON.stringify(tampilan)); } catch (x) {} toast('Tampilan disimpan'); });
    $('#resetTampilan').addEventListener('click', function () { try { localStorage.removeItem(KUNCI_TAMPILAN); } catch (x) {} tampilan = {}; document.documentElement.removeAttribute('style'); terapkan({ mode: TEMA.mode, nama: TEMA.nama, font: 'Nunito' }); render(); toast('Tampilan kembali ke bawaan'); });

    $('#cadangan').addEventListener('click', function () { unduh('cadangan-rt-' + hariIni() + '.json', JSON.stringify(D, null, 2), 'application/json'); toast('Cadangan diunduh'); });
    $('#impJson').addEventListener('change', function () {
      bacaBerkas(this, function (teks) {
        var d; try { d = JSON.parse(teks); } catch (x) { toast('Berkas JSON tidak valid', 'bahaya'); return; }
        if (!d || !d.pengaturan || !Array.isArray(d.kk)) { toast('Ini bukan cadangan Website RT', 'bahaya'); return; }
        konfirmasi('Pulihkan cadangan?', 'Data sekarang (' + D.kk.length + ' KK) akan diganti dengan isi cadangan (' + d.kk.length + ' KK). Perhatian: file format lama bisa menyebabkan uang tercatat dua kali (dobel hitung). Bendahara wajib memeriksa isi file dulu. Cadangan hanya dipulihkan sesudah bendahara setuju.', 'Pulihkan', function () { D = migrasi(d); simpan(); render(); toast('Cadangan dipulihkan'); }, true);
      });
    });
    /* T8.3 (PRD 8C): peringatan sebelum impor data lama — file format
       lama bisa dobel hitung; impor hanya jalan sesudah bendahara
       setuju di konfirmasi. Logika imporWarga/imporKas tidak diubah. */
    var PERINGATAN_IMPOR = 'Perhatian: file format lama bisa menyebabkan uang tercatat dua kali (dobel hitung). Bendahara wajib memeriksa isi file dulu. Impor hanya jalan sesudah bendahara setuju.';
    $('#impWarga').addEventListener('change', function () { bacaBerkas(this, function (teks) { konfirmasi('Impor CSV warga?', PERINGATAN_IMPOR, 'Impor warga', function () { imporWarga(teks); }, true); }); });
    $('#impKas').addEventListener('change', function () { bacaBerkas(this, function (teks) { konfirmasi('Impor CSV kas?', PERINGATAN_IMPOR, 'Impor kas', function () { imporKas(teks); }, true); }); });
    $('#isiContoh').addEventListener('click', function () { konfirmasi('Muat data contoh?', 'Semua data sekarang diganti data contoh RT 07/RW 13. Unduh cadangan dulu kalau perlu.', 'Muat contoh', function () { D = migrasi(window.buatDataContoh()); simpan(); render(); toast('Data contoh dimuat'); }); });
    /* Fase 2 (PRD-v12 26H): pindah data lokal lama ke server sekali
       jalan. Peringatan anti-dobel sama seperti impor file lama;
       kunci migrasi stabil per wilayah+perangkat dibuat di
       kunciMigrasiLokal(), server menolak dobel dengan status sudah. */
    var btnPindah = $('#pindahServer');
    if (btnPindah) btnPindah.addEventListener('click', function () { konfirmasi('Pindahkan data ke server?', PERINGATAN_IMPOR + ' Data perangkat ini dipindah sekali saja; menekan lagi tidak membuat data dobel.', 'Pindahkan', function () { migrasiLokalKeServer(); }, true); });
    $('#kosongkan').addEventListener('click', function () {
      konfirmasi('Kosongkan semua data?', 'Data warga, iuran, kas, info, dan surat dihapus dari perangkat ini. ' + (jenisWilayahSesi() === 'rw' ? 'Identitas RW' : 'Identitas RT') + ' tetap. Tindakan ini tidak bisa dibatalkan.', 'Kosongkan', function () {
        D = migrasi({ pengaturan: D.pengaturan, pengurus: D.pengurus }); simpan(); render(); toast('Semua data dikosongkan');
      });
    });
  };

  /* ========== 6b. Auth publik & Akun saya (PIN/akun Supabase) ========== */
  var TITEL_PUBLIK = { perkenalan: 'Perkenalan web RT/RW', masuk: 'Masuk panel pengurus', 'masuk-superadmin': 'Masuk Superadmin', 'daftar-wilayah': 'Daftarkan wilayah', disclaimer: 'Disclaimer', 'lupa-pin': 'Lupa PIN', 'rw-publik': 'Halaman RW', 'daftar-usaha': 'Daftarkan usaha', 'tambah-link-usaha': 'Tambahkan link web' };
  var HALPUB = {};
  /* Pasca halaman publik (T6.1.4): hero digambar duluan dari cadangan
     lokal, lalu daftar wilayah dimuat dan hero ditambal dengan kolom
     server (nama lingkungan/deskripsi/gambar). Bila slug kesatuan di
     URL tidak ada di daftar, dicoba lewat RPC wilayah_dari_slug.
     Gagal jaringan = hero cadangan tetap tampil, tanpa error. */
  HALPUB.publikPasca = function () {
    if (DEMO) return;
    var tambal = function () { if (document.getElementById('heroLabel')) gambarHeroPublik(kartuAwalSekarang()); gambarKartuKesatuan(); };
    if (daftarWilayah) { tambal(); return; }
    muatWilayah().then(function () {
      var slug = slugPublikDariUrl();
      if (slug && !wilayahPublikSinkron()) {
        return sbRpc('wilayah_dari_slug', { p_slug: slug }).then(function (rows) {
          var w = (rows || [])[0];
          if (w && daftarWilayah) {
            if (w.nama_lingkungan == null) w.nama_lingkungan = '';
            if (w.deskripsi == null) w.deskripsi = '';
            if (w.gambar_url == null) w.gambar_url = '';
            var ada = daftarWilayah.filter(function (x) { return x.id === w.id; })[0];
            if (!ada) daftarWilayah.push(w);
          }
          tambal();
        }).catch(function () { tambal(); });
      }
      tambal();
    }).catch(function () {});
  };
  /* Halaman perkenalan (PRD v10 bab 22): pintu masuk alamat utama
     untuk RT/RW yang belum terdaftar. Statis, tanpa data dinamis;
     komponen sama dengan halaman publik (.pahlawan, .langkah, .kartu,
     .daftar, .btn, ik()). Tombol Daftar membuka formulir
     #/daftar-wilayah yang sudah ada; tombol Masuk membuka #/masuk
     yang sudah ada. Wilayah baru mulai dari data kosong. */
  HALPUB.perkenalan = function () {
    var fitur = [
      { w: 'hijau', ik: 'warga', j: 'Data warga', d: 'Pengurus mencatat KK dan anggota keluarga warga. Pengurus tidak perlu lagi mencari data warga di buku catatan.' },
      { w: 'kuning', ik: 'iuran', j: 'Iuran', d: 'Pengurus mencatat bayar iuran tiap KK. Pengurus langsung tahu KK mana yang sudah lunas dan KK mana yang belum bayar.' },
      { w: 'ungu', ik: 'kas', j: 'Kas', d: 'Pengurus mencatat uang masuk dan uang keluar RT atau RW. Saldo kas terlihat jelas setiap bulan.' },
      { w: 'oranye', ik: 'info', j: 'Pengumuman dan agenda', d: 'Pengurus menulis kabar untuk warga. Warga membaca pengumuman dan agenda wilayahnya di halaman publik.' },
      { w: 'hijau', ik: 'surat', j: 'Surat pengantar', d: 'Warga meminta surat pengantar lewat WhatsApp ke sekretaris. Sekretaris membuat suratnya dari panel pengurus.' },
      { w: 'kuning', ik: 'dompet', j: 'Usaha warga', d: 'Pengurus menampilkan daftar usaha warga lingkungan. Warga membuka daftar usaha itu dari halaman publik.' },
      { w: 'ungu', ik: 'telepon', j: 'Nomor telepon penting', d: 'Warga melihat nomor telepon penting di halaman publik. Warga mengetuk nomornya untuk langsung menelepon.' }
    ];
    var daftar = [
      { j: 'Ketua klik tombol Daftar', d: 'Ketua RT atau Ketua RW membuka halaman ini. Ketua mengklik tombol Daftarkan wilayah RT/RW.' },
      { j: 'Ketua isi formulir', d: 'Ketua mengisi nomor RT atau RW, kelurahan, kecamatan, nama Ketua, dan nomor WhatsApp Ketua.' },
      { j: 'Alamat web wilayah terbentuk', d: 'Web membuat alamat wilayah (slug) dari isian Ketua. Alamat itu menjadi alamat halaman publik wilayah Ketua.' },
      { j: 'Menunggu persetujuan', d: 'Pendaftaran Ketua menunggu persetujuan Superadmin. Superadmin memeriksa isian Ketua lebih dulu.' },
      { j: 'Ketua terima PIN sementara', d: 'Sesudah disetujui, Ketua menerima PIN sementara. Ketua mengganti PIN itu saat pertama kali masuk panel.' }
    ];
    return '<section class="pahlawan">' +
      '<div class="pahlawan-teks"><small>Web untuk RT dan RW</small>' +
      '<h1>Satu web untuk <em>RT dan RW</em> Anda.</h1>' +
      '<p>Semua kabar wilayah ada di satu tempat. Pengurus menyampaikan pengumuman, agenda, dan informasi penting, warga membacanya kapan saja langsung dari HP.</p>' +
      '<div class="baris-aksi"><a class="btn" href="#/daftar-wilayah">' + ik('tambah') + 'Daftarkan wilayah RT/RW</a><a class="btn btn-garis" href="/?demo">' + ik('info') + 'Lihat demo</a></div></div>' +
      '<div class="pahlawan-gambar">' + ilustrasiKampung() + '</div></section>' +
      '<section class="langkah-wadah" aria-labelledby="judulFitur"><div class="judul-baris"><h2 id="judulFitur">Fitur web</h2><span class="judul-sub">' + fitur.length + ' hal yang bisa dikerjakan pengurus dan warga</span></div>' +
      '<ol class="langkah-grid stagger">' + fitur.map(function (f, i) {
        return '<li class="langkah p-' + f.w + '"><span class="langkah-no">0' + (i + 1) + '</span><span class="langkah-ikon">' + ik(f.ik) + '</span><h3>' + f.j + '</h3><p>' + f.d + '</p></li>';
      }).join('') + '</ol></section>' +
      '<div class="tumpuk">' +
      '<section class="kartu" aria-labelledby="judulDaftar"><h2 id="judulDaftar">Cara mendaftarkan wilayah</h2>' +
      '<ol class="daftar stagger">' + daftar.map(function (s, i) {
        return '<li><span class="avatar">' + (i + 1) + '</span><div class="utama-baris"><b style="white-space:normal">' + s.j + '</b><small>' + s.d + '</small></div></li>';
      }).join('') + '</ol></section>' +
      '<section class="kartu" aria-labelledby="judulMulai"><h2 id="judulMulai">Wilayah Anda belum terdaftar?</h2>' +
      '<p style="color:var(--redup);margin:0 0 16px">Ketua RT atau Ketua RW mendaftarkan wilayahnya dari tombol di bawah ini. Wilayah baru mulai dari data kosong, pengurus wilayah itu mengisi data warganya sendiri dari awal.</p>' +
      '<div class="baris-aksi"><a class="btn" href="#/daftar-wilayah">' + ik('tambah') + 'Daftarkan wilayah RT/RW</a><a class="btn btn-garis" href="/?demo">' + ik('info') + 'Lihat demo</a></div></section>' +
      '</div>';
  };

  /* --- Pendaftaran usaha publik + kode verifikasi (PRD-v11 bab 25).
     Warga isi formulir -> tersimpan D.pendaftaranUsaha status
     'menunggu_kode' + kode 6 digit (tidak tampil di publik) ->
     pengurus kirim kode lewat WA dari panel -> warga isi kode di
     bagian "Sudah Terima Kode?" -> 'menunggu_persetujuan' ->
     pengurus setujui/tolak di panel. WA pendaftar hanya untuk
     verifikasi, tidak pernah tampil di publik (bab 25F). --- */
  function linkBersih(s) { s = String(s || '').trim(); if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s; return s; }
  function kodeUsahaBaru() { return String(Math.floor(100000 + Math.random() * 900000)); }
  /* Keterangan cocok KK (bab 25E): cocokkan nama pemilik dengan nama
     kepala/anggota KK dan WA pendaftar dengan WA KK. Hanya membaca
     D.kk. Kembali nama kepala KK yang cocok, atau '' bila tidak ada. */
  function cocokKKUsaha(p) {
    var nama = String(p.pemilik || '').trim().toLowerCase(), wa = waNomor(p.waPendaftar), ketemu = '';
    (D.kk || []).forEach(function (k) {
      if (ketemu) return;
      var namaCocok = !!nama && (String(k.kepala || '').trim().toLowerCase() === nama || (k.anggota || []).some(function (a) { return String(a.nama || '').trim().toLowerCase() === nama; }));
      var waCocok = !!wa && waNomor(k.wa) === wa;
      if (namaCocok || waCocok) ketemu = k.kepala;
    });
    return ketemu;
  }
  function keteranganKKUsaha(p) {
    var cocok = cocokKKUsaha(p);
    return cocok ? '<span class="lencana" style="white-space:normal">' + ik('cek') + 'Cocok dengan data KK: ' + e(cocok) + '</span>' : '<span class="lencana netral" style="white-space:normal">Tidak ditemukan di data KK</span>';
  }
  function ringkasanPendaftaranUsaha(p) {
    var baris = [['Nama usaha', p.nama], ['Pemilik', p.pemilik], ['Jenis', p.jenis], ['No WA usaha', p.wa], ['Alamat', p.alamat]];
    if (p.jam) baris.push(['Jam buka', p.jam]);
    if (p.ket) baris.push(['Keterangan', p.ket]);
    if (p.link) baris.push([p.jenisPendaftaran === 'tambah_link' ? 'Link web baru' : 'Link usaha', p.link]);
    return '<ul class="daftar">' + baris.map(function (b) { return '<li><div class="utama-baris"><b>' + e(b[0]) + '</b><small style="overflow-wrap:anywhere">' + e(b[1]) + '</small></div></li>'; }).join('') + '</ul>';
  }
  function bagianKodeUsahaHtml(prefix) {
    return '<div class="kartu" style="margin-top:16px"><h2 style="font-size:20px;margin-bottom:6px">Sudah Terima Kode?</h2>' +
      '<p style="color:var(--redup);margin:0 0 16px">Pengurus mengirim kode 6 digit ke nomor WhatsApp pendaftar. Isi nomor WhatsApp pendaftar dan kode itu di sini. Formulir yang sudah diisi tidak perlu diisi ulang.</p>' +
      '<form id="fKode' + prefix + '">' +
      bid('waKode' + prefix, 'No WA pendaftar', '<input id="waKode' + prefix + '" name="waPendaftar" inputmode="tel" placeholder="08xxxxxxxxxx">') +
      bid('kode' + prefix, 'Kode 6 digit dari pengurus', '<input id="kode' + prefix + '" name="kode" inputmode="numeric" maxlength="6" placeholder="mis. 123456">') +
      '<p id="pesanKode' + prefix + '" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('kunci') + 'Periksa Kode</button></form>' +
      '<div id="ringkasanKode' + prefix + '" style="margin-top:16px"></div></div>';
  }
  function pasangKodeUsaha(prefix, jenisPendaftaran) {
    var f = $('#fKode' + prefix); if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var pesan = $('#pesanKode' + prefix), wadah = $('#ringkasanKode' + prefix);
      var wa = waNomor(f.waPendaftar.value), kode = f.kode.value.trim();
      var tampilRingkasan = function (p, kirimServer) {
        pesan.textContent = '';
        wadah.innerHTML = '<p style="color:var(--redup);margin:0 0 12px">Kode benar. Ini ringkasan yang sudah Anda isi:</p>' + ringkasanPendaftaranUsaha(p) +
          '<div class="baris-aksi" style="margin-top:12px"><button class="btn" type="button" id="btnVerif' + prefix + '">' + ik('cek') + 'Kirim untuk Diverifikasi</button></div>';
        $('#btnVerif' + prefix).addEventListener('click', function () {
          var selesai = function () { wadah.innerHTML = '<p style="margin:0"><b>Terkirim.</b> Pengurus akan memeriksa pendaftaran Anda. Usaha tampil di daftar sesudah pengurus menyetujui.</p>'; toast('Terkirim untuk diverifikasi pengurus'); };
          if (kirimServer) { window.RTRW_SUPABASE.kirimVerifikasiUsaha(p.id, wa, kode).then(function (ok) { if (ok) selesai(); else { pesan.textContent = 'Kode tidak cocok. Periksa lagi kode dari pengurus, lalu coba lagi.'; } }).catch(function () { pesan.textContent = 'Gagal mengirim ke server. Periksa koneksi internet, lalu coba lagi.'; }); return; }
          p.status = 'menunggu_persetujuan'; simpan(); selesai();
        });
      };
      /* Fase 2: cocok kode di server dulu (kode tidak pernah ada di
         perangkat warga). Server tidak tersedia/kosong -> jalur lokal. */
      var wid = wilayahPublikId();
      if (!DEMO && wid && window.RTRW_SUPABASE && window.RTRW_SUPABASE.aktif()) {
        window.RTRW_SUPABASE.cocokKodeUsaha(wid, wa, kode).then(function (ringkas) {
          if (ringkas) { tampilRingkasan({ id: ringkas.id, jenisPendaftaran: ringkas.jenisPendaftaran || jenisPendaftaran, nama: ringkas.nama, pemilik: ringkas.pemilik, jenis: ringkas.jenis, wa: ringkas.wa, alamat: ringkas.alamat, jam: ringkas.jam || '', ket: ringkas.ket || '', link: ringkas.link || '' }, true); return; }
          pesan.textContent = 'Kode tidak cocok atau pendaftaran tidak ditemukan. Periksa lagi nomor WhatsApp dan kode dari pengurus, lalu coba lagi.'; wadah.innerHTML = '';
        }).catch(function () { cocokLokal(); });
        return;
      }
      cocokLokal();
      function cocokLokal() {
        var p = (D.pendaftaranUsaha || []).filter(function (x) { return x.jenisPendaftaran === jenisPendaftaran && x.status === 'menunggu_kode' && waNomor(x.waPendaftar) === wa; })[0];
        if (!p) { pesan.textContent = 'Pendaftaran dengan nomor WhatsApp itu tidak ditemukan. Periksa lagi nomornya, atau isi formulir pendaftaran dulu.'; wadah.innerHTML = ''; return; }
        if (String(p.kode) !== kode) { pesan.textContent = 'Kode tidak cocok. Periksa lagi kode dari pengurus, lalu coba lagi.'; wadah.innerHTML = ''; return; }
        tampilRingkasan(p, false);
      }
    });
  }
  function wadahFormUsaha(judul, sub, isiHtml) {
    /* v45 susulan: bawa slug wilayah ke daftar usaha, supaya rantai
       kembali (form -> daftar -> beranda) tidak putus jadi perkenalan.
       Slug dibaca dari alamat form (?slug=, dibawa tombol masuk form
       di halUsaha); cadangan dari wilayah publik yang sedang dimuat,
       sama seperti pengiriman formulir memakai wilayahPublikId(). */
    var wForm = wilayahPublikSinkron();
    var slugForm = slugHalamanSekarang() || ((wForm && wForm.slug) || '');
    return '<div style="max-width:640px;margin:0 auto"><a class="btn btn-garis btn-kecil" href="#/usaha' + (slugForm ? '?slug=' + encodeURIComponent(slugForm) : '') + '">' + ik('kiri') + 'Kembali ke daftar usaha</a>' +
      '<div class="kartu" style="margin-top:16px"><h1 style="font-size:22px;margin-bottom:6px">' + judul + '</h1>' +
      (sub ? '<p style="color:var(--redup);margin:0 0 16px">' + sub + '</p>' : '') + isiHtml + '</div>';
  }
  HALPUB['daftar-usaha'] = function () {
    return wadahFormUsaha('Daftarkan Usaha', 'Isi formulir ini untuk mendaftarkan usaha Anda. Pengurus mengirim kode verifikasi ke nomor WhatsApp pendaftar. Usaha tampil di daftar sesudah pengurus menyetujui.',
      '<div id="wadahFormDaftarUsaha"><form id="fDaftarUsaha">' +
      bid('duNama', 'Nama usaha (wajib)', '<input id="duNama" name="nama" maxlength="90">') +
      bid('duPemilik', 'Nama pemilik (wajib)', '<input id="duPemilik" name="pemilik" maxlength="60">') +
      bid('duWaPendaftar', 'No WA pendaftar (wajib, untuk kode verifikasi)', '<input id="duWaPendaftar" name="waPendaftar" inputmode="tel" placeholder="08xxxxxxxxxx">', 'Nomor ini hanya untuk menerima kode dari pengurus. Nomor ini tidak tampil di daftar usaha.') +
      bid('duWa', 'No WA usaha (wajib, tampil di kartu usaha)', '<input id="duWa" name="wa" inputmode="tel" placeholder="08xxxxxxxxxx">', 'Nomor ini yang diklik pembeli pada tombol Chat WA. Boleh sama atau beda dengan nomor WA pendaftar.') +
      bid('duJenis', 'Jenis usaha', '<select id="duJenis" name="jenis">' + opsi(JENIS_USAHA, 'Makanan & Minuman') + '</select>') +
      bid('duAlamat', 'Alamat (wajib)', '<input id="duAlamat" name="alamat" maxlength="90">') +
      bid('duJam', 'Jam buka (opsional)', '<input id="duJam" name="jam" maxlength="20" placeholder="mis. 07:00–17:00">') +
      bid('duKet', 'Keterangan (opsional)', '<input id="duKet" name="ket" maxlength="120">') +
      bid('duLink', 'Link usaha (opsional)', '<input id="duLink" name="link" inputmode="url" placeholder="https://…">', 'Belum punya link web usaha? Buat dulu di web UMKM lewat tombol Buat Web Usaha di daftar usaha, lalu linknya bisa ditambahkan kapan saja.') +
      '<p id="pesanDaftarUsaha" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('cek') + 'Kirim Pendaftaran</button></form></div>') +
      bagianKodeUsahaHtml('Du') + '</div>';
  };
  HALPUB['daftar-usahaPasca'] = function () {
    pasangKodeUsaha('Du', 'usaha_baru');
    $('#fDaftarUsaha').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target, pesan = $('#pesanDaftarUsaha');
      var kurang = !f.nama.value.trim() ? f.nama : !f.pemilik.value.trim() ? f.pemilik : !waNomor(f.waPendaftar.value) ? f.waPendaftar : !waNomor(f.wa.value) ? f.wa : !f.alamat.value.trim() ? f.alamat : null;
      if (kurang) { kurang.focus(); pesan.textContent = 'Nama usaha, nama pemilik, kedua nomor WhatsApp, dan alamat wajib diisi.'; return; }
      var isianBaru = { jenisPendaftaran: 'usaha_baru', nama: f.nama.value.trim(), pemilik: f.pemilik.value.trim(), waPendaftar: waNomor(f.waPendaftar.value), wa: waNomor(f.wa.value), jenis: f.jenis.value, alamat: f.alamat.value.trim(), jam: f.jam.value.trim(), ket: f.ket.value.trim(), link: linkBersih(f.link.value) };
      var selesaiDaftar = function () { $('#wadahFormDaftarUsaha').innerHTML = '<p style="margin:0"><b>Pendaftaran tersimpan.</b> Pengurus akan mengirim kode 6 digit ke nomor WhatsApp pendaftar Anda. Sesudah menerima kode, isi bagian <b>Sudah Terima Kode?</b> di bawah ini. Usaha Anda tampil di daftar sesudah pengurus menyetujui.</p>'; toast('Pendaftaran tersimpan, menunggu kode dari pengurus'); };
      /* Fase 2: daftar ke server wilayah publik (kode dibuat server);
         gagal/offline -> simpan lokal seperti sebelumnya. */
      var widBaru = wilayahPublikId();
      if (!DEMO && widBaru && window.RTRW_SUPABASE && window.RTRW_SUPABASE.aktif()) {
        window.RTRW_SUPABASE.daftarUsahaPublik({ p_wilayah_id: widBaru, p_jenis_pendaftaran: 'usaha_baru', p_usaha_id: null, p_nama: isianBaru.nama, p_pemilik: isianBaru.pemilik, p_wa_pendaftar: isianBaru.waPendaftar, p_wa: isianBaru.wa, p_jenis: isianBaru.jenis, p_alamat: isianBaru.alamat, p_jam: isianBaru.jam || null, p_ket: isianBaru.ket, p_link: isianBaru.link }).then(function () { selesaiDaftar(); }).catch(function () { D.pendaftaranUsaha.push(Object.assign({ id: idBaru('pu'), status: 'menunggu_kode', kode: kodeUsahaBaru(), dibuat: hariIni() }, isianBaru)); simpan(); selesaiDaftar(); });
        return;
      }
      D.pendaftaranUsaha.push(Object.assign({ id: idBaru('pu'), status: 'menunggu_kode', kode: kodeUsahaBaru(), dibuat: hariIni() }, isianBaru));
      simpan();
      selesaiDaftar();
    });
  };
  HALPUB['tambah-link-usaha'] = function () {
    return wadahFormUsaha('Tambahkan Link Web', 'Untuk usaha yang sudah tampil di daftar usaha. Isi nama usaha persis seperti di daftar, nomor WhatsApp pendaftar, dan link web usaha Anda. Pengurus mengirim kode verifikasi ke nomor WhatsApp pendaftar.',
      '<div id="wadahFormTambahLink"><form id="fTambahLink">' +
      bid('tlNama', 'Nama usaha (wajib)', '<input id="tlNama" name="nama" maxlength="90">') +
      bid('tlWaPendaftar', 'No WA pendaftar (wajib, untuk kode verifikasi)', '<input id="tlWaPendaftar" name="waPendaftar" inputmode="tel" placeholder="08xxxxxxxxxx">', 'Nomor ini hanya untuk menerima kode dari pengurus. Nomor ini tidak tampil di daftar usaha.') +
      bid('tlLink', 'Link web UMKM (wajib)', '<input id="tlLink" name="link" inputmode="url" placeholder="https://…">', 'Belum punya web usaha? Buat dulu lewat tombol Buat Web Usaha di daftar usaha.') +
      '<p id="pesanTambahLink" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('cek') + 'Kirim Permintaan</button></form></div>') +
      bagianKodeUsahaHtml('Tl') + '</div>';
  };
  HALPUB['tambah-link-usahaPasca'] = function () {
    pasangKodeUsaha('Tl', 'tambah_link');
    $('#fTambahLink').addEventListener('submit', function (ev) {
      ev.preventDefault(); var f = ev.target, pesan = $('#pesanTambahLink');
      var nama = f.nama.value.trim(), wa = waNomor(f.waPendaftar.value), link = linkBersih(f.link.value);
      if (!nama || !wa || !link) { (!nama ? f.nama : !wa ? f.waPendaftar : f.link).focus(); pesan.textContent = 'Nama usaha, nomor WhatsApp pendaftar, dan link web wajib diisi.'; return; }
      var u = (D.usaha || []).filter(function (x) { return x.aktif && String(x.nama || '').trim().toLowerCase() === nama.toLowerCase(); })[0];
      if (!u) { pesan.textContent = 'Usaha dengan nama itu tidak ditemukan di daftar usaha. Periksa lagi ejaan namanya, atau daftarkan usaha dulu lewat tombol Daftarkan Usaha.'; return; }
      var selesaiLink = function () { $('#wadahFormTambahLink').innerHTML = '<p style="margin:0"><b>Permintaan tersimpan.</b> Pengurus akan mengirim kode 6 digit ke nomor WhatsApp pendaftar Anda. Sesudah menerima kode, isi bagian <b>Sudah Terima Kode?</b> di bawah ini. Link tampil di kartu usaha sesudah pengurus menyetujui.</p>'; toast('Permintaan tersimpan, menunggu kode dari pengurus'); };
      var widLink = wilayahPublikId();
      if (!DEMO && widLink && window.RTRW_SUPABASE && window.RTRW_SUPABASE.aktif()) {
        window.RTRW_SUPABASE.daftarUsahaPublik({ p_wilayah_id: widLink, p_jenis_pendaftaran: 'tambah_link', p_usaha_id: u.id, p_nama: u.nama, p_pemilik: u.pemilik, p_wa_pendaftar: wa, p_wa: u.wa, p_jenis: u.jenis, p_alamat: u.alamat, p_jam: u.jam || null, p_ket: '', p_link: link }).then(function () { selesaiLink(); }).catch(function () { D.pendaftaranUsaha.push({ id: idBaru('pu'), jenisPendaftaran: 'tambah_link', usahaId: u.id, nama: u.nama, pemilik: u.pemilik, waPendaftar: wa, wa: u.wa, jenis: u.jenis, alamat: u.alamat, jam: u.jam || '', ket: '', link: link, status: 'menunggu_kode', kode: kodeUsahaBaru(), dibuat: hariIni() }); simpan(); selesaiLink(); });
        return;
      }
      D.pendaftaranUsaha.push({ id: idBaru('pu'), jenisPendaftaran: 'tambah_link', usahaId: u.id, nama: u.nama, pemilik: u.pemilik, waPendaftar: wa, wa: u.wa, jenis: u.jenis, alamat: u.alamat, jam: u.jam || '', ket: '', link: link, status: 'menunggu_kode', kode: kodeUsahaBaru(), dibuat: hariIni() });
      simpan();
      selesaiLink();
    });
  };

  /* Kartu sempit di tengah, pakai komponen yang sudah ada (.kartu, .form-grid,
     .bidang, .btn, .lencana) — tanpa gaya baru. */
  function kartuAuth(judul, sub, isiHtml) {
    /* v45 susulan: dari halaman masuk/lupa-PIN yang terkunci slug,
       Beranda kembali ke halaman publik wilayah itu, bukan ke
       perkenalan. Tanpa slug (Superadmin, daftar wilayah, disclaimer)
       tetap #/ seperti semula. */
    var slugAuth = slugHalamanSekarang();
    return '<div style="max-width:560px;margin:0 auto"><a class="btn btn-garis btn-kecil" href="#/' + (slugAuth ? '?slug=' + encodeURIComponent(slugAuth) : '') + '">' + ik('kiri') + 'Beranda</a>' +
      '<div class="kartu" style="margin-top:16px"><h1 style="font-size:22px;margin-bottom:6px">' + judul + '</h1>' +
      (sub ? '<p style="color:var(--redup);margin:0 0 16px">' + sub + '</p>' : '') + isiHtml + '</div></div>';
  }

  /* --- Masuk pelanggan (PRD v13, keputusan Masdan 5 Des 2026 +
     penajaman 08:53): pelanggan masuk dari halaman publik slug
     wilayahnya sendiri. Halaman ini TANPA tab/tombol Superadmin dan
     TANPA daftar wilayah di luar kesatuan slug itu: dropdown wilayah
     hanya berisi RW/RT yang sudah mendaftar di dalam kesatuan slug
     (opsiKesatuan). Tanpa slug, halaman ini hanya petunjuk. Pintu
     Superadmin terpisah di #/masuk-superadmin, hanya untuk Masdan,
     tanpa tombol rujukan di UI mana pun. --- */
  function htmlPetunjukMasuk(judul, sub, kalimat) {
    return kartuAuth(judul, sub,
      '<p style="margin:0 0 12px">' + kalimat + '</p>' +
      '<p style="color:var(--redup);margin:0 0 16px">Halaman ini tidak menampilkan daftar wilayah lain, supaya data tiap wilayah tetap terpisah.</p>' +
      '<div class="baris-aksi"><a class="btn" href="#/">' + ik('kiri') + 'Ke halaman perkenalan</a><a class="btn btn-garis" href="#/daftar-wilayah">' + ik('tambah') + 'Daftarkan Wilayah</a></div>' +
      '<p style="color:var(--redup);font-size:13px;margin:14px 0 0">Wilayah belum terdaftar? <a href="#/daftar-wilayah">Daftarkan wilayah RT/RW</a>.</p>');
  }
  /* Sesudah verifikasi_pin berhasil (dipakai masuk pelanggan dan masuk
     Superadmin): simpan sesi, ke panel, muat potret server Fase 2
     supaya edit panel tersimpan ke server. PIN lama 1234 tidak berlaku. */
  function tanganiMasukSukses(rows, inputPin, galat) {
    var p = (rows || [])[0];
    if (!p) { galat.textContent = 'PIN salah, coba lagi.'; inputPin.value = ''; inputPin.focus(); return; }
    terbuka = true;
    try { sessionStorage.setItem('website-rt-buka', '1'); } catch (x) {}
    /* verifikasi_pin mengembalikan token sesi (64 hex, 8 jam) — simpan
       di sessionStorage bersama data sesi, JANGAN di localStorage. */
    tokenTervalidasiUntuk = p.token || '';
    simpanSesi({ id: p.id, nama: p.nama, jabatan: p.jabatan, peran: p.peran, wilayah_id: p.wilayah_id, pin_sementara: !!p.pin_sementara, token: p.token || '' });
    catatLog('masuk', 'Masuk panel');
    toast('Selamat datang, ' + p.nama);
    location.hash = '#/panel/ringkas';
    muatPotretServer().then(function (ok) { if (ok) render(); });
  }
  HALPUB.masuk = function () {
    var slug = slugAuthDariUrl();
    if (!slug) return htmlPetunjukMasuk('Masuk panel pengurus', 'Pengurus masuk lewat halaman wilayahnya sendiri.', 'Buka halaman publik wilayah Anda (alamat slug wilayah Anda), lalu klik tombol <b>Pengurus</b> di halaman itu. Anda akan masuk ke halaman ini dengan wilayah Anda sudah terpilih.');
    return kartuAuth('Masuk panel pengurus', 'Masuk dengan PIN pengurus wilayah Anda.',
      '<form id="fMasuk"><div class="form-grid">' +
      bid('mWilayah', 'Wilayah', '<select id="mWilayah" name="wilayah" disabled><option value="">Memuat wilayah…</option></select><small id="mWilayahKet"></small>') +
      bid('mNama', 'Nama pengurus', '<select id="mNama" name="nama" disabled><option value="">Memuat…</option></select>') + '</div>' +
      bid('mPin', 'PIN (4–6 angka)', '<input id="mPin" name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">') +
      '<p id="galatMasuk" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('kunci') + 'Masuk panel</button></form>' +
      '<div class="baris-aksi" style="margin-top:16px"><a class="btn btn-garis btn-kecil" href="#/lupa-pin?slug=' + encodeURIComponent(slug) + '">Lupa PIN</a></div>' +
      '<div class="baris-aksi" style="margin-top:12px"><a class="btn btn-garis" href="#/daftar-wilayah">' + ik('tambah') + 'Daftarkan Wilayah</a></div>' +
      '<p style="color:var(--redup);font-size:13px;margin:14px 0 0">Wilayah belum terdaftar? <a href="#/daftar-wilayah">Daftarkan wilayah RT/RW</a>.</p>');
  };
  HALPUB.masukPasca = function () {
    var f = $('#fMasuk'); if (!f) return; /* tanpa slug = petunjuk, tidak ada form */
    var galat = $('#galatMasuk');
    var slugAwal = slugAuthDariUrl();
    /* Dropdown KESATUAN slug URL (penajaman Masdan 5 Des 2026 08:53):
       select hanya berisi RW/RT kesatuan slug itu (isiSelectKesatuan),
       pilihan awal wilayah slug; slug diterjemahkan lewat RPC
       wilayah_dari_slug, fallback daftar wilayah aktif yang termuat. */
    var kunciWilayah = function (w) {
      var sel = $('#mWilayah');
      if (!w) {
        sel.innerHTML = '<option value="">Wilayah tidak ditemukan</option>';
        galat.textContent = 'Wilayah tidak ditemukan. Periksa alamat slug wilayah Anda, atau masuk lewat halaman publik wilayah Anda.';
        return;
      }
      isiSelectKesatuan(sel, w);
      /* Picu 'change' supaya daftar nama wilayah terpilih langsung dimuat. */
      sel.dispatchEvent(new Event('change'));
    };
    muatWilayah().then(function () {
      var dariDaftar = function () {
        return (daftarWilayah || []).filter(function (x) { return x.slug === slugAwal || x.id === slugAwal; })[0] || null;
      };
      sbRpc('wilayah_dari_slug', { p_slug: slugAwal }).then(function (rows) {
        var w = (rows || [])[0] || dariDaftar();
        if (w && daftarWilayah && !cariWilayah(w.id)) {
          if (w.nama_lingkungan == null) w.nama_lingkungan = '';
          if (w.deskripsi == null) w.deskripsi = '';
          if (w.gambar_url == null) w.gambar_url = '';
          daftarWilayah.push(w);
        }
        kunciWilayah(w);
      }).catch(function () { kunciWilayah(dariDaftar()); });
    }).catch(function () {
      aturHtml('mWilayah', '<option value="">Tidak bisa memuat wilayah</option>');
      galat.textContent = 'Tidak bisa terhubung ke server. Periksa internet lalu muat ulang halaman.';
    });
    $('#mWilayah').addEventListener('change', function () {
      var w = this.value, sel = $('#mNama');
      var ket = $('#mWilayahKet'); if (ket) ket.textContent = w ? labelWilayah(cariWilayah(w)) : '';
      sel.innerHTML = '<option value="">Memuat…</option>'; sel.disabled = true;
      if (!w) { sel.innerHTML = '<option value="">Pilih wilayah dulu</option>'; return; }
      sbRpc('daftar_pengurus_aktif', { p_wilayah_id: w }).then(function (rows) {
        rows = rows || [];
        sel.innerHTML = rows.length ? '<option value="">— Pilih nama —</option>' + rows.map(function (p) {
          return '<option value="' + e(p.nama) + '">' + e(p.nama) + ' — ' + e(p.jabatan) + '</option>';
        }).join('') : '<option value="">Belum ada pengurus aktif di wilayah ini</option>';
        sel.disabled = !rows.length;
      }).catch(function () { sel.innerHTML = '<option value="">Gagal memuat daftar nama</option>'; });
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      galat.textContent = '';
      var w = f.wilayah.value, nama = f.nama.value, pin = f.pin.value;
      if (!w) { galat.textContent = 'Wilayah tidak ditemukan. Masuk lewat halaman publik wilayah Anda.'; return; }
      if (!nama) { galat.textContent = 'Pilih nama Anda.'; return; }
      if (!/^\d{4,6}$/.test(pin)) { galat.textContent = 'PIN harus 4–6 angka.'; $('#mPin').focus(); return; }
      sbRpc('verifikasi_pin', { p_nama: nama, p_pin: pin, p_wilayah_id: w })
        .then(function (rows) { tanganiMasukSukses(rows, $('#mPin'), galat); })
        .catch(function () { galat.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
    });
  };

  /* --- Masuk Superadmin (PRD v13): pintu terpisah hanya untuk Masdan.
     Isinya hanya form Superadmin: nama dari daftar_superadmin_aktif +
     PIN, verifikasi_pin memakai wilayah_id baris Super terpilih
     (sama persis tab Superadmin lama). Tanpa dropdown wilayah, tanpa tab. --- */
  HALPUB['masuk-superadmin'] = function () {
    return kartuAuth('Masuk Superadmin', 'Halaman khusus Superadmin.',
      '<form id="fMasukSuper"><div class="form-grid">' +
      bid('mNamaSuper', 'Nama Superadmin', '<select id="mNamaSuper" name="namaSuper"><option value="">Memuat…</option></select>') +
      bid('mPinSuper', 'PIN (4–6 angka)', '<input id="mPinSuper" name="pinSuper" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">') + '</div>' +
      '<p id="galatMasukSuper" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('kunci') + 'Masuk panel</button></form>' +
      '<div class="baris-aksi" style="margin-top:16px"><a class="btn btn-garis btn-kecil" href="#/lupa-pin?super=1">Lupa PIN</a></div>');
  };
  HALPUB['masuk-superadminPasca'] = function () {
    var f = $('#fMasukSuper'), galat = $('#galatMasukSuper'), daftarSuper = [];
    sbRpc('daftar_superadmin_aktif', {}).then(function (rows) {
      daftarSuper = rows || [];
      aturHtml('mNamaSuper', daftarSuper.length ? '<option value="">— Pilih nama —</option>' + daftarSuper.map(function (p) {
        return '<option value="' + e(p.nama) + '">' + e(p.nama) + ' — ' + e(p.jabatan) + '</option>';
      }).join('') : '<option value="">Belum ada Superadmin aktif</option>');
    }).catch(function () { aturHtml('mNamaSuper', '<option value="">Gagal memuat daftar nama</option>'); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      galat.textContent = '';
      var namaS = $('#mNamaSuper').value, pinS = $('#mPinSuper').value;
      if (!namaS) { galat.textContent = 'Pilih nama Anda.'; return; }
      if (!/^\d{4,6}$/.test(pinS)) { galat.textContent = 'PIN harus 4–6 angka.'; $('#mPinSuper').focus(); return; }
      var baris = daftarSuper.filter(function (x) { return x.nama === namaS; })[0];
      if (!baris) { galat.textContent = 'Nama tidak ditemukan.'; return; }
      sbRpc('verifikasi_pin', { p_nama: namaS, p_pin: pinS, p_wilayah_id: baris.wilayah_id })
        .then(function (rows) { tanganiMasukSukses(rows, $('#mPinSuper'), galat); })
        .catch(function () { galat.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
    });
  };

  /* --- Pendaftaran wilayah + Ketua GABUNG (v5, diperluas v6 Fase 1 T6.2):
     satu RPC daftar_wilayah_pengurus, TANPA PIN dan TANPA kode verifikasi.
     Ketua tidak bisa masuk sebelum wilayah disetujui; PIN sementara + kode
     pemulihan dibuat server saat penyetuju klik Setujui. Tambahan v6:
     RT boleh ketik nomor RW induk bila RW belum terdaftar
     (p_rw_nomor_diminta), pratinjau slug langsung (formula sama dengan
     server PRD 7A), RT calon saat RW mendaftar (cari_rt_calon, hanya
     pemberitahuan), saran ejaan kelurahan/kecamatan dari wilayah aktif,
     dan pesan klaim bila wilayah sudah ada tetapi belum punya Ketua. --- */
  HALPUB['daftar-wilayah'] = function () {
    return kartuAuth('Daftarkan wilayah', 'RT atau RW baru. Pendaftaran menunggu persetujuan \u2014 RW memverifikasi RT di bawahnya, atau Superadmin bila RW belum ada.',
      '<form id="fWilayah">' +
      '<h2 style="font-size:16px;margin:0 0 12px">Data wilayah</h2><div class="form-grid">' +
      bid('wJenis', 'Jenis wilayah', '<select id="wJenis" name="jenis"><option value="rt">RT</option><option value="rw">RW</option></select>') +
      bid('wNomor', 'Nomor (contoh: 07)', '<input id="wNomor" name="nomor" maxlength="3" inputmode="numeric">') +
      bid('wKel', 'Kelurahan / desa', '<input id="wKel" name="kelurahan" list="saranKel" autocomplete="off">') +
      bid('wKec', 'Kecamatan', '<input id="wKec" name="kecamatan" list="saranKec" autocomplete="off">') +
      bid('wKota', 'Kota / kabupaten', '<input id="wKota" name="kota">') +
      bid('wProv', 'Provinsi', '<input id="wProv" name="provinsi">') + '</div>' +
      '<datalist id="saranKel"></datalist><datalist id="saranKec"></datalist>' +
      '<div id="wadahRwInduk"><div class="form-grid">' +
      bid('wRwKetik', 'Nomor RW induk', '<input id="wRwKetik" name="rwKetik" maxlength="3" inputmode="numeric" placeholder="Contoh: 13">', 'Nomor RW tempat RT ini berada. Contoh RT 07 di bawah RW 13, isi 13.') + '</div></div>' +
      '<div id="pratinjauSlug" aria-live="polite"></div>' +
      '<div id="rtCalon"></div>' +
      '<h2 style="font-size:16px;margin:0 0 12px">Kartu awal wilayah (opsional)</h2>' +
      '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Tampil di halaman publik wilayah ini. Boleh dikosongkan — bisa diisi nanti dari panel Pengaturan.</p>' +
      bid('wNamaLingkungan', 'Nama lingkungan', '<input id="wNamaLingkungan" name="namaLingkungan" maxlength="80" autocomplete="off" placeholder="Contoh: Perumahan Bukit Asri">', 'Kosong = tampil nomor RT/RW.') +
      bid('wDeskripsi', 'Deskripsi', '<textarea id="wDeskripsi" name="deskripsi" maxlength="500" rows="3" placeholder="Kalimat pembuka halaman publik wilayah ini…"></textarea>', 'Kosong = kalimat bawaan.') +
      htmlPilihGambar('wGambar', '') +
      '<h2 style="font-size:16px;margin:0 0 12px">Data Ketua (yang mengajukan)</h2><div class="form-grid">' +
      bid('wKetua', 'Nama Ketua', '<input id="wKetua" name="ketua" autocomplete="off">') +
      bid('wWa', 'WA Ketua', '<input id="wWa" name="wa" inputmode="tel" placeholder="0812\u2026">') +
      bid('wEmail', 'Email Ketua', '<input id="wEmail" name="email" type="email" placeholder="nama@email.com">') + '</div>' +
      '<label style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 14px"><input type="checkbox" id="wSetuju" style="width:20px;height:20px;margin-top:2px;flex:none"> <span>Saya setuju dengan <a href="#/disclaimer">disclaimer</a>.</span></label>' +
      '<p id="galatWilayah" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('cek') + 'Kirim pendaftaran wilayah</button></form>' +
      '<div id="hasilWilayah"></div>');
  };
  HALPUB['daftar-wilayahPasca'] = function () {
    var f = $('#fWilayah'), galat = $('#galatWilayah');
    /* Normalisasi sama persis dengan server (PRD 7A, helper _kunci_teks dan
       _nomor_norm di migrasi-v6-fase1.sql) supaya pratinjau slug di layar
       sama dengan slug yang dibuat server. Web tidak mengirim slug. */
    function kunciTeks(s) { return String(s == null ? '' : s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
    function nomorNorm(s) { var d = String(s == null ? '' : s).replace(/\D/g, ''); if (!d) return ''; var n = d.replace(/^0+/, '') || '0'; return n.length < 2 ? '0' + n : n; }
    /* Formula slug v10 (PRD-v10 bab 23A): dimulai dari kota —
       RW kota-kecamatan-kelurahan-rwNN, RT kota-kecamatan-kelurahan-
       rwNN-rtNN; segmen kota/kecamatan/rw kosong dilewati. Sama persis
       dengan server (migrasi-v10-slug.sql). */
    function slugDariIsian() {
      var nomor = f.nomor.value.trim();
      if (!/^\d{1,3}$/.test(nomor)) return '';
      var kelK = kunciTeks(f.kelurahan.value);
      if (!kelK) return '';
      var kotaK = kunciTeks(f.kota ? f.kota.value : ''), kecK = kunciTeks(f.kecamatan.value), nomorN = nomorNorm(nomor);
      var awalan = (kotaK ? kotaK + '-' : '') + (kecK ? kecK + '-' : '') + kelK;
      if (f.jenis.value === 'rw') return awalan + '-rw' + nomorN;
      /* PRD-v10 bab 24C: RT hanya mengetik nomor RW induknya sendiri —
         formulir tidak lagi menampilkan daftar RW terdaftar. */
      var rwN = '';
      if (f.rwKetik && /^\d{1,3}$/.test(f.rwKetik.value.trim())) rwN = nomorNorm(f.rwKetik.value.trim());
      return awalan + (rwN ? '-rw' + rwN : '') + '-rt' + nomorN;
    }
    function segarkanSlug() {
      var el = $('#pratinjauSlug'); if (!el) return;
      var s = slugDariIsian();
      el.innerHTML = s
        ? '<p style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px;margin:0 0 14px">Alamat web (slug): <b>' + e(s) + '</b><br><span style="color:var(--redup);font-size:13px">Periksa ejaan kota, kecamatan, dan kelurahan \u2014 slug terkunci sesudah wilayah aktif.</span></p>'
        : '<p style="color:var(--redup);font-size:13px;margin:0 0 14px">Isi nomor dan kelurahan untuk melihat alamat web (slug).</p>';
    }
    /* RT calon (PRD UI 3 langkah 4): hanya pemberitahuan untuk pendaftar RW.
       RPC cari_rt_calon belum ada di server live sebelum migrasi v6
       diterapkan \u2014 gagalnya disembunyikan diam-diam, formulir tetap jalan. */
    var urutCalon = 0, tundaCalon = null;
    function segarkanRtCalon() {
      var wadah = $('#rtCalon'); if (!wadah) return;
      if (f.jenis.value !== 'rw') { wadah.innerHTML = ''; return; }
      var nomor = f.nomor.value.trim(), kel = f.kelurahan.value.trim(), kec = f.kecamatan.value.trim();
      if (!/^\d{1,3}$/.test(nomor) || !kel || !kec) { wadah.innerHTML = ''; return; }
      var urut = ++urutCalon;
      clearTimeout(tundaCalon);
      tundaCalon = setTimeout(function () {
        sbRpc('cari_rt_calon', { p_rw_nomor: nomor, p_kelurahan: kel, p_kecamatan: kec }).then(function (rows) {
          if (urut !== urutCalon) return;
          var w2 = $('#rtCalon'); if (!w2) return;
          rows = rows || [];
          if (!rows.length) { w2.innerHTML = ''; return; }
          w2.innerHTML = '<div style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px;margin:0 0 14px">' +
            '<p style="margin:0 0 8px"><b>RT yang sudah mendaftar di wilayah ini</b></p>' +
            '<ul style="margin:0 0 8px;padding-left:20px">' + rows.map(function (r) {
              return '<li>RT ' + e(r.nomor) + ' \u2014 Ketua ' + e(r.ketua_nama || '-') + (r.kelurahan ? ' (Kel. ' + e(r.kelurahan) + ')' : '') + '</li>';
            }).join('') + '</ul>' +
            '<p style="color:var(--redup);font-size:13px;margin:0">Daftar ini hanya pemberitahuan. RT dihubungkan ke RW ini sesudah RW aktif dan Ketua RW memverifikasi di Halaman RW.</p></div>';
        }).catch(function () { if (urut === urutCalon) { var w3 = $('#rtCalon'); if (w3) w3.innerHTML = ''; } });
      }, 400);
    }
    function segarkanSemua() { segarkanSlug(); segarkanRtCalon(); }
    /* Pesan galat jujur: RPC v6 belum ada di live (migrasi belum diterapkan)
       tidak boleh tampil sebagai pesan mentah server dan tidak boleh crash. */
    function pesanGalat(x) {
      var m = (x && x.message) || '';
      if (/could not find the function|function .* does not exist|pgrst202|schema cache/i.test(m)) return 'Server belum diperbarui untuk pendaftaran ini. Pengajuan belum tersimpan \u2014 coba lagi nanti atau hubungi pengelola web.';
      if (/wilayah sudah terdaftar/i.test(m)) return 'Wilayah sudah terdaftar. Bila wilayah ini milik Anda, hubungi Superadmin.';
      if (/offline|failed to fetch|network/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa internet lalu coba lagi.';
      return m || 'Pendaftaran gagal. Coba lagi.';
    }
    /* Saran ejaan kelurahan/kecamatan dari wilayah aktif yang sudah
       dimuat (PRD 7A). Daftar RW terdaftar tidak lagi ditampilkan ke
       pendaftar (PRD-v10 bab 24C). */
    muatWilayah().then(function (semua) {
      var kelSet = {}, kecSet = {};
      semua.forEach(function (w) { if (w.kelurahan) kelSet[w.kelurahan] = 1; if (w.kecamatan) kecSet[w.kecamatan] = 1; });
      var opsiSaran = function (o) { return Object.keys(o).sort().map(function (v) { return '<option value="' + e(v) + '">'; }).join(''); };
      aturHtml('saranKel', opsiSaran(kelSet));
      aturHtml('saranKec', opsiSaran(kecSet));
      segarkanSemua();
    }).catch(function () {});
    $('#wJenis').addEventListener('change', function () {
      $('#wadahRwInduk').style.display = this.value === 'rt' ? '' : 'none';
      segarkanSemua();
    });
    ['wNomor', 'wKel', 'wKec', 'wKota', 'wRwKetik'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', segarkanSemua);
    });
    segarkanSlug();
    pasangPilihGambar('wGambar');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      galat.textContent = '';
      var jenis = f.jenis.value, nomor = f.nomor.value.trim(), kel = f.kelurahan.value.trim(),
        kec = f.kecamatan.value.trim(), kota = f.kota.value.trim(), prov = f.provinsi.value.trim(),
        ketua = f.ketua.value.trim(), wa = f.wa.value.trim(), email = f.email.value.trim(),
        rwId = '',
        rwKetik = jenis === 'rt' && f.rwKetik ? f.rwKetik.value.trim() : '';
      if (!/^\d{1,3}$/.test(nomor)) { galat.textContent = 'Nomor wilayah wajib diisi (angka).'; $('#wNomor').focus(); return; }
      if (!kel) { galat.textContent = 'Kelurahan wajib diisi.'; $('#wKel').focus(); return; }
      if (rwKetik && !/^\d{1,3}$/.test(rwKetik)) { galat.textContent = 'Nomor RW induk harus 1\u20133 angka.'; $('#wRwKetik').focus(); return; }
      if (!ketua) { galat.textContent = 'Nama Ketua wajib diisi.'; $('#wKetua').focus(); return; }
      if (!wa) { galat.textContent = 'WA Ketua wajib diisi.'; $('#wWa').focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { galat.textContent = 'Format email Ketua tidak benar.'; $('#wEmail').focus(); return; }
      if (!$('#wSetuju').checked) { galat.textContent = 'Centang persetujuan disclaimer dulu.'; return; }
      var rwDipilih = rwId ? cariWilayah(rwId) : null;
      var slugPratinjau = slugDariIsian();
      var idsSebelum = (daftarWilayah || []).map(function (w) { return w.id; });
      var namaLingkungan = f.namaLingkungan ? f.namaLingkungan.value.trim() : '';
      var deskripsiWil = f.deskripsi ? f.deskripsi.value.trim() : '';
      var kompres = kompresDariInput('wGambar');
      var tombolKirim = f.querySelector('button[type="submit"]');
      var paramDasar = {
        p_jenis: jenis, p_nomor: nomor, p_kelurahan: kel, p_kecamatan: kec, p_kota: kota, p_provinsi: prov,
        p_ketua_nama: ketua, p_ketua_wa: waNomor(wa), p_ketua_email: email, p_rw_induk_id: rwId || null
      };
      /* p_rw_nomor_diminta (tanda tangan baru 11 param) hanya dikirim bila RT
         mengetik nomor RW induk: server lama 10 param tetap menerima
         pendaftaran biasa, dan server baru memakai nilai bawaan NULL bila
         param ini tidak dikirim. p_rw_induk_id selalu null sejak bab 24C
         (formulir tidak lagi memilih RW dari daftar); server mencocokkan
         RW induk dari nomor ketikan + kelurahan/kecamatan. */
      if (!rwId && rwKetik) paramDasar.p_rw_nomor_diminta = rwKetik;
      var fungsiTidakAda = function (x) { return /could not find the function|function .* does not exist|pgrst202|schema cache/i.test((x && x.message) || ''); };
      /* Kirim pendaftaran (T6.1.4): param kartu awal (14 param) dicoba
         lebih dulu; bila server live belum diperbarui (migrasi v6.1
         belum diterapkan), ulangi tanpa 3 param baru supaya pendaftaran
         tetap jalan dan beri tahu pendaftar bahwa kartu awalnya belum
         tersimpan (bisa diisi nanti dari Pengaturan). */
      var kirimPendaftaran = function (gambarUrl) {
        var param = Object.assign({}, paramDasar, { p_nama_lingkungan: namaLingkungan, p_deskripsi: deskripsiWil, p_gambar_url: gambarUrl || '' });
        return sbRpc('daftar_wilayah_pengurus', param).then(function (hasilId) { return { hasilId: hasilId, kartuTersimpan: true }; }).catch(function (x) {
          if (!fungsiTidakAda(x)) throw x;
          return sbRpc('daftar_wilayah_pengurus', paramDasar).then(function (hasilId) { return { hasilId: hasilId, kartuTersimpan: false }; });
        });
      };
      var lanjutKirim = function (gambarUrl) {
        if (tombolKirim) tombolKirim.disabled = true;
        kirimPendaftaran(gambarUrl).then(function (hasilKirim) {
        var hasilId = hasilKirim.hasilId;
        /* Klaim (PRD UI 3 langkah 9): server mengembalikan id wilayah yang
           SUDAH ada bila wilayah itu aktif tetapi belum punya Ketua. */
        var klaim = !!hasilId && idsSebelum.indexOf(hasilId) >= 0;
        var labelWil = jenis === 'rt' ? 'RT ' + nomor : 'RW ' + nomor;
        f.style.display = 'none';
        aturHtml('hasilWilayah', '<div style="text-align:center;padding:8px 0"><span class="lencana">' + (klaim ? 'Menunggu persetujuan Superadmin' : 'Menunggu persetujuan') + '</span>' +
          (klaim
            ? '<p style="margin:14px 0 6px">Wilayah <b>' + e(labelWil) + ' Kel. ' + e(kel) + '</b> sudah terdaftar tetapi belum punya Ketua. Pengajuan Anda sebagai Ketua sudah dicatat dan menunggu persetujuan Superadmin.</p>' +
              '<p style="color:var(--redup)">Sesudah disetujui Superadmin, PIN sementara + kode pemulihan Ketua dikirim lewat WhatsApp.</p>'
            : '<p style="margin:14px 0 6px">Pendaftaran <b>' + e(labelWil) + ' Kel. ' + e(kel) + '</b> sudah dikirim.</p>' +
              '<p style="color:var(--redup)">Sesudah disetujui, PIN sementara + kode pemulihan Ketua dikirim penyetuju lewat WhatsApp.</p>') +
          (slugPratinjau ? '<p style="margin:0 0 6px">Alamat web (slug): <b>' + e(slugPratinjau) + '</b></p>' : '') +
          (hasilKirim.kartuTersimpan ? '' : '<p style="color:var(--redup)">Catatan: server belum diperbarui, jadi nama lingkungan/deskripsi/gambar belum tersimpan. Pendaftaran wilayahnya tetap terkirim — kartu awal bisa diisi nanti dari panel Pengaturan sesudah wilayah aktif.</p>') +
          '<div id="waPengajuan"></div>' +
          '<div class="baris-aksi" style="justify-content:center;margin-top:14px"><a class="btn" href="#/">Kembali ke beranda</a></div></div>');
        var tampilWa = function (waPenyetuju, teks, namaPenyetuju) {
          var wadah = $('#waPengajuan'); if (!wadah) return;
          if (!waPenyetuju) {
            wadah.innerHTML = '<p style="color:var(--redup)">Pengajuan sudah tersimpan. Penyetuju bisa melihatnya di panel \u2014 hubungi langsung bila perlu.</p>';
            return;
          }
          wadah.innerHTML = '<p style="margin:12px 0 10px">Beri tahu penyetuju (' + e(namaPenyetuju) + ') lewat WhatsApp:</p>' +
            '<p style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px;margin:0 0 12px;text-align:left">\u201c' + e(teks) + '\u201d</p>' +
            '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(waPenyetuju, teks) + '">' + ik('wa') + 'Buka WhatsApp ke penyetuju</a>';
        };
        if (!klaim && jenis === 'rt' && rwDipilih) {
          var namaRw = rwDipilih.ketua_nama || ('RW ' + rwDipilih.nomor);
          tampilWa(rwDipilih.ketua_wa, pesanPengajuanWilayah('rt', ketua, nomor, kel, namaRw), namaRw);
        } else {
          sbRpc('wa_superadmin', {}).then(function (waSuper) {
            tampilWa(waSuper || '', pesanPengajuanWilayah(jenis, ketua, nomor, kel, 'Masdan'), 'Superadmin (Masdan)');
          }).catch(function () { tampilWa('', '', 'Superadmin (Masdan)'); });
        }
        }).catch(function (x) { if (tombolKirim) tombolKirim.disabled = false; galat.textContent = pesanGalat(x); });
      };
      /* Unggah gambar terkompres lebih dulu (bila ada). Gagal unggah
         TIDAK menggagalkan pendaftaran diam-diam: pendaftar ditanya
         lewat konfirmasi untuk lanjut tanpa gambar. */
      if (kompres && kompres.blob) {
        if (tombolKirim) tombolKirim.disabled = true;
        galat.textContent = '';
        unggahGambarWilayah(slugPratinjau || 'pendaftaran', kompres.blob).then(function (url) {
          lanjutKirim(url);
        }).catch(function (x) {
          if (tombolKirim) tombolKirim.disabled = false;
          konfirmasi('Unggah gambar gagal', ((x && x.message) || 'Gambar tidak bisa diunggah.') + ' Pendaftaran tetap bisa dikirim tanpa gambar — gambar bisa ditambah nanti dari panel Pengaturan.', 'Lanjut tanpa gambar', function () { lanjutKirim(''); }, true);
        });
      } else {
        lanjutKirim('');
      }
    });
  };

  /* --- Lupa PIN (PRD v13): 3 jalur, semua tanpa wilayah di luar kesatuan.
     (1) Slug di URL: dropdown hanya RW/RT kesatuan slug itu; WA ke Pak RT
     + kode pemulihan lewat pakai_kode_pemulihan_wilayah (nama +
     wilayah_id). (2) ?super=1 dari halaman masuk Superadmin: hanya nama
     Superadmin + kode pemulihan, wilayah_id dari baris Super terpilih,
     tanpa dropdown wilayah dan tanpa WA reset. (3) Tanpa slug dan bukan
     super: petunjuk masuk lewat halaman wilayah sendiri. --- */
  function superDariUrl() { return /[?&]super=1(?:&|$)/.test(location.hash || ''); }
  HALPUB['lupa-pin'] = function () {
    var slug = slugAuthDariUrl();
    var formKode = '<form id="fPulih"><div class="form-grid">' +
      bid('lKode', 'Kode pemulihan', '<input id="lKode" name="kode" autocomplete="off" style="text-transform:uppercase">') +
      bid('lPin', 'PIN baru (4–6 angka)', '<input id="lPin" name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">') +
      bid('lPin2', 'Ketik ulang PIN baru', '<input id="lPin2" name="pin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">') + '</div>' +
      '<p id="galatPulih" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">Buat PIN baru</button></form>';
    if (superDariUrl()) return kartuAuth('Lupa PIN Superadmin', 'Superadmin memulihkan PIN dengan kode pemulihan.',
      '<div class="form-grid">' +
      bid('lNama', 'Nama Superadmin', '<select id="lNama" disabled><option value="">Memuat…</option></select>') + '</div>' +
      '<p style="color:var(--redup)">Superadmin tidak bisa minta reset ke siapa pun. Pakai kode pemulihan di bawah ini. Bila kode hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard.</p>' +
      '<hr style="border:none;border-top:1px solid var(--garis);margin:18px 0">' +
      '<h2 style="font-size:16px;margin:0 0 12px">Pakai kode pemulihan</h2>' + formKode +
      '<p style="color:var(--redup);font-size:13px;margin:14px 0 0">Kode pemulihan hanya tampil sekali saat dibuat.</p>');
    if (!slug) return htmlPetunjukMasuk('Lupa PIN', 'Pengurus memulihkan PIN lewat halaman wilayahnya sendiri.', 'Buka halaman publik wilayah Anda (alamat slug wilayah Anda), klik tombol <b>Pengurus</b>, lalu klik <b>Lupa PIN</b>. Anda akan masuk ke halaman ini dengan wilayah Anda sudah terpilih.');
    return kartuAuth('Lupa PIN', 'Minta reset lewat WhatsApp, atau pakai kode pemulihan Anda.',
      '<div class="form-grid">' +
      bid('lWilayah', 'Wilayah', '<select id="lWilayah" disabled><option value="">Memuat wilayah…</option></select><small id="lWilayahKet"></small>') +
      bid('lNama', 'Nama pengurus', '<select id="lNama" disabled><option value="">Memuat…</option></select>') + '</div>' +
      '<div id="lupaWa"></div>' +
      '<hr style="border:none;border-top:1px solid var(--garis);margin:18px 0">' +
      '<h2 style="font-size:16px;margin:0 0 12px">Pakai kode pemulihan</h2>' + formKode +
      '<p style="color:var(--redup);font-size:13px;margin:14px 0 0">Kode pemulihan hanya tampil sekali saat dibuat. Bila kode sudah dipakai, minta reset lewat WhatsApp di atas.</p>');
  };
  HALPUB['lupa-pinPasca'] = function () {
    var fPulih = $('#fPulih'); if (!fPulih) return; /* tanpa slug/super = petunjuk, tidak ada form */
    var galat = $('#galatPulih'), daftarNama = [], waSuperadmin = '';
    var slugAwal = slugAuthDariUrl();
    var superMode = superDariUrl();
    if (superMode) {
      /* Jalur Super: nama dari daftar_superadmin_aktif; wilayah_id untuk
         RPC diambil dari baris Super terpilih. Tanpa WA reset. */
      sbRpc('daftar_superadmin_aktif', {}).then(function (rows) {
        daftarNama = rows || [];
        var sel = $('#lNama');
        sel.innerHTML = daftarNama.length ? '<option value="">— Pilih nama —</option>' + daftarNama.map(function (p) {
          return '<option value="' + e(p.nama) + '">' + e(p.nama) + ' — ' + e(p.jabatan) + '</option>';
        }).join('') : '<option value="">Belum ada Superadmin aktif</option>';
        sel.disabled = !daftarNama.length;
      }).catch(function () { var sel = $('#lNama'); if (sel) sel.innerHTML = '<option value="">Gagal memuat daftar nama</option>'; });
    } else {
      /* Nomor WA Superadmin diambil sekali saat halaman dimuat (RPC
         wa_superadmin, publik by design) — dipakai Tier 2 di gambarWa. */
      sbRpc('wa_superadmin', {}).then(function (wa) { waSuperadmin = wa || ''; gambarWa(); }).catch(function () {});
      /* Cache daftar wilayah satu sesi SPA bisa basi bila ketua_wa diubah
         dari luar sesi ini — segarkan dulu sebelum tampilkan nomor/form. */
      segarkanWilayah();
      /* Dropdown KESATUAN slug URL (penajaman Masdan 5 Des 2026 08:53),
         pola sama halaman masuk: select hanya RW/RT kesatuan slug itu,
         pilihan awal wilayah slug, tanpa wilayah di luar kesatuan. */
      var kunciWilayah = function (w) {
        var sel = $('#lWilayah');
        if (!w) {
          sel.innerHTML = '<option value="">Wilayah tidak ditemukan</option>';
          galat.textContent = 'Wilayah tidak ditemukan. Periksa alamat slug wilayah Anda, atau buka Lupa PIN lewat halaman publik wilayah Anda.';
          return;
        }
        isiSelectKesatuan(sel, w);
        sel.dispatchEvent(new Event('change'));
      };
      muatWilayah().then(function () {
        var dariDaftar = function () {
          return (daftarWilayah || []).filter(function (x) { return x.slug === slugAwal || x.id === slugAwal; })[0] || null;
        };
        sbRpc('wilayah_dari_slug', { p_slug: slugAwal }).then(function (rows) {
          var w = (rows || [])[0] || dariDaftar();
          if (w && daftarWilayah && !cariWilayah(w.id)) {
            if (w.nama_lingkungan == null) w.nama_lingkungan = '';
            if (w.deskripsi == null) w.deskripsi = '';
            if (w.gambar_url == null) w.gambar_url = '';
            daftarWilayah.push(w);
          }
          kunciWilayah(w);
        }).catch(function () { kunciWilayah(dariDaftar()); });
      }).catch(function () {
        aturHtml('lWilayah', '<option value="">Tidak bisa memuat wilayah</option>');
      });
      $('#lWilayah').addEventListener('change', function () {
        var w = this.value, sel = $('#lNama');
        var ket = $('#lWilayahKet'); if (ket) ket.textContent = w ? labelWilayah(cariWilayah(w)) : '';
        sel.innerHTML = '<option value="">Memuat…</option>'; sel.disabled = true; daftarNama = []; gambarWa();
        if (!w) { sel.innerHTML = '<option value="">Pilih wilayah dulu</option>'; return; }
        sbRpc('daftar_pengurus_aktif', { p_wilayah_id: w }).then(function (rows) {
          daftarNama = rows || [];
          sel.innerHTML = daftarNama.length ? '<option value="">— Pilih nama —</option>' + daftarNama.map(function (p) {
            return '<option value="' + e(p.nama) + '">' + e(p.nama) + ' — ' + e(p.jabatan) + '</option>';
          }).join('') : '<option value="">Belum ada pengurus aktif di wilayah ini</option>';
          sel.disabled = !daftarNama.length;
        }).catch(function () { sel.innerHTML = '<option value="">Gagal memuat daftar nama</option>'; });
      });
      $('#lNama').addEventListener('change', gambarWa);
    }
    /* WA reset per tier (v5): Tier 3 pengurus -> WA Ketua wilayah;
       Tier 2 admin_rt/admin_rw -> WA Superadmin (RPC wa_superadmin);
       Tier 1 superadmin -> TANPA WA, hanya kode pemulihan. */
    function gambarWa() {
      var elW = $('#lWilayah'), wadah = $('#lupaWa');
      if (!elW || !wadah) return;
      var w = cariWilayah(elW.value), nama = $('#lNama').value;
      if (!w || !nama) { wadah.innerHTML = ''; return; }
      var p = daftarNama.filter(function (x) { return x.nama === nama; })[0] || { jabatan: 'Pengurus', peran: 'pengurus' };
      if (p.peran === 'superadmin') {
        wadah.innerHTML = '<p style="color:var(--redup)">Superadmin tidak bisa minta reset ke siapa pun. Pakai kode pemulihan di bawah ini. Bila kode hilang, hubungi Budi untuk dibuatkan kode baru lewat dashboard.</p>';
        return;
      }
      if (p.peran === 'admin_rt' || p.peran === 'admin_rw') {
        if (!waSuperadmin) {
          wadah.innerHTML = '<p style="color:var(--bahaya);font-weight:700">Nomor WA Superadmin belum diisi — hubungi Masdan langsung</p>';
          return;
        }
        var teksS = pesanLupaPinSuperadmin(nama, p.jabatan, w);
        wadah.innerHTML = '<p style="margin:0 0 10px">Pesan WhatsApp siap kirim ke Superadmin (Masdan):</p>' +
          '<p style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px;margin:0 0 12px">“' + e(teksS) + '”</p>' +
          '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(waSuperadmin, teksS) + '">' + ik('wa') + 'Buka WhatsApp ke Superadmin</a>';
        return;
      }
      if (!w.ketua_wa) {
        wadah.innerHTML = '<p style="color:var(--bahaya);font-weight:700">Nomor WA Pak RT belum diisi di data wilayah — hubungi Pak RT langsung untuk minta reset PIN.</p>' +
          '<p style="color:var(--redup)">Bila kode pemulihan Anda masih ada, pakai formulir di bawah untuk membuat PIN baru tanpa menunggu Pak RT.</p>';
        return;
      }
      var teks = pesanLupaPin(nama, p.jabatan, w);
      wadah.innerHTML = '<p style="margin:0 0 10px">Pesan WhatsApp siap kirim ke Pak RT (' + e(w.ketua_nama || 'Ketua RT') + '):</p>' +
        '<p style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px;margin:0 0 12px">“' + e(teks) + '”</p>' +
        '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(w.ketua_wa, teks) + '">' + ik('wa') + 'Buka WhatsApp ke Pak RT</a>';
    }
    fPulih.addEventListener('submit', function (ev) {
      ev.preventDefault();
      galat.textContent = '';
      var nama = $('#lNama').value,
        kode = $('#lKode').value.trim().toUpperCase(), pin = $('#lPin').value, pin2 = $('#lPin2').value;
      var w = '';
      if (superMode) {
        var baris = daftarNama.filter(function (x) { return x.nama === nama; })[0];
        w = baris ? baris.wilayah_id : '';
      } else {
        w = $('#lWilayah').value;
      }
      if (!nama) { galat.textContent = 'Pilih nama Anda.'; return; }
      if (!w) { galat.textContent = superMode ? 'Nama tidak ditemukan.' : 'Wilayah tidak ditemukan. Buka Lupa PIN lewat halaman publik wilayah Anda.'; return; }
      if (!kode) { galat.textContent = 'Kode pemulihan wajib diisi.'; $('#lKode').focus(); return; }
      if (!/^\d{4,6}$/.test(pin)) { galat.textContent = 'PIN baru harus 4–6 angka.'; $('#lPin').focus(); return; }
      if (pin !== pin2) { galat.textContent = 'PIN baru dan ketik ulang tidak sama.'; $('#lPin2').focus(); return; }
      sbRpc('pakai_kode_pemulihan_wilayah', { p_nama: nama, p_wilayah_id: w, p_kode: kode, p_pin_baru: pin }).then(function (ok) {
        if (!ok) { galat.textContent = 'Kode pemulihan salah, coba lagi.'; return; }
        catatLog('pakai_kode_pemulihan', 'PIN dipulihkan dengan kode pemulihan: ' + nama);
        ev.target.style.display = 'none';
        galat.textContent = '';
        var tujuan = superMode ? '#/masuk-superadmin' : '#/masuk?slug=' + encodeURIComponent(slugAwal);
        $('#fPulih').insertAdjacentHTML('afterend', '<p style="margin:0"><span class="lencana">PIN baru berhasil dibuat</span></p><p style="margin:12px 0">Silakan masuk dengan PIN baru Anda.</p><a class="btn" href="' + tujuan + '">Masuk panel</a>');
      }).catch(function () { galat.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
    });
  };

  /* --- Disclaimer: 6 aturan (kata-kata disetujui Masdan, rekap 24 Nov 2026). --- */
  var ATURAN_DISCLAIMER = [
    'Superadmin hanya menyetujui wilayah masuk.',
    'Isi dan kebenaran data tanggung jawab RT/RW masing-masing.',
    'PIN dan email tanggung jawab pemilik akun, jangan dibagikan ke orang lain.',
    'Pengumuman publik jangan berisi data pribadi seperti NIK atau nama warga yang nunggak.',
    'Superadmin berhak menonaktifkan wilayah yang menyalahgunakan web.',
    'Penindakan tetap offline lewat musyawarah, web ini hanya memudahkan informasi antar warga.'
  ];
  HALPUB.disclaimer = function () {
    return kartuAuth('Disclaimer', 'Aturan pakai Website RT/RW.',
      '<div style="text-align:right;margin-bottom:12px"><button type="button" class="ikon-btn" id="btnTutupDisclaimer" aria-label="Tutup disclaimer" style="margin-left:auto">' + ik('tutup') + '</button></div>' +
      '<ol style="margin:0;padding-left:20px;display:grid;gap:10px">' + ATURAN_DISCLAIMER.map(function (a) { return '<li>' + e(a) + '</li>'; }).join('') + '</ol>');
  };
  HALPUB.disclaimerPasca = function () {
    var b = $('#btnTutupDisclaimer');
    if (b) b.addEventListener('click', function () {
      if (history.length > 1) history.back(); else location.hash = '#/';
    });
  };

  /* --- Petunjuk Penggunaan (v9, PRD 21): catatan cara pakai bendahara
     tinggal di panel, bukan berkas terpisah. Isi persis
     DRAF-CEKLIS-BENDAHARA-V8-2026-12-02.md (8 topik, bahasa
     sehari-hari, subjek jelas); statis, tanpa field data baru. --- */
  var PETUNJUK_TOPIK = [
    { j: 'Urutan Awal, Jangan Dibalik', isi: [
      'Bendahara atur dulu besar iuran di menu Pengaturan. Iuran lama untuk bulan lama, iuran baru mulai bulan berubah.',
      'Sesudah itu bendahara isi hutang lama tiap keluarga. Isinya total uang dari buku manual, bukan jumlah bulan.',
      'Bendahara isi saldo awal kas sekali di Pengaturan. Sesudah itu saldo jalan sendiri dari uang masuk dan keluar.'
    ] },
    { j: 'Cara Isi Hutang Lama', isi: [
      'Ketua RT buat KK dulu di menu Warga. Bendahara buka KK itu lewat Ubah KK, lalu cari bagian Hutang lama iuran.',
      'Bendahara isi Nominal hutang lama dengan angka rupiah. Contoh hutang 1 tahun total 540 ribu, bendahara isi 540000.',
      'Bendahara isi Keterangan hutang lama. Contoh tulisannya: tunggakan iuran selama 1 tahun.',
      'Keterangan wajib diisi kalau nominal diisi. Rincian per bulan tidak perlu diisi di web.',
      'Kalau warga mau lihat rincian hutang, bendahara tunjukkan buku manual. Web hanya menyimpan totalnya.',
      'Tagihan iuran mulai dari bulan keluarga dibuat di web. Bulan sebelum keluarga dibuat tidak ditagih.',
      'Hutang sesudah keluarga dibuat tidak diisi manual. Web membentuk hutang itu dari tagihan bulanan yang belum dibayar.',
      'Hutang lama hanya diisi sekali untuk tiap keluarga. Isinya hanya saat pertama kali pindah dari buku manual ke web.'
    ] },
    { j: 'Cara Catat Bayaran Warga', isi: [
      'Semua bayaran dicatat manual oleh bendahara. Uang tunai dan transfer sama saja, bendahara yang klik di web.',
      'Kalau warga bayar pas satu bulan penuh, bendahara klik Tandai lunas. Tombol itu ada di menu Iuran, tab Per bulan.',
      'Kalau warga bayar cicil atau jumlah bebas, bendahara pakai Bayar dinamis. Bendahara isi jumlah uang yang diterima.',
      'Uang dari Bayar dinamis dipakai untuk hutang lama paling dulu. Sesudah hutang lama lunas, uang dipakai untuk bulan tertua.',
      'Warga boleh cicil 2 kali dalam satu bulan. Contoh tagihan 50 ribu, warga setor 10 ribu, sisa 40 ribu dan statusnya Sebagian.',
      'Kalau satu bulan belum lunas penuh, sisa bulan itu jadi tunggakan. Bayaran berikutnya dipakai untuk sisa tertua dulu.',
      'Bendahara juga bisa catat bayar sebagian untuk satu bulan pilihan. Bendahara pilih bulannya, lalu bendahara isi jumlah uangnya.',
      'Bayar sebagian hanya mengurangi bulan pilihan itu. Hutang lama dan bulan lain tidak berubah.',
      'Kalau uang bayar sebagian lebih dari sisa bulan itu, lebihnya jadi kredit. Kredit dipakai untuk bulan berikutnya.',
      'Semua bayaran masuk ke kas otomatis. Bendahara tidak perlu catat lagi di menu Kas.',
      'Kalau bendahara salah catat, bendahara batalkan dulu catatan itu. Sesudah batal, bendahara isi ulang yang benar.',
      'Catatan yang dibatalkan tercatat di log. Uang di kas ikut batal otomatis.'
    ] },
    { j: 'Bayar Setahun Dan Uang Sumbangan', isi: [
      'Kalau warga bayar setahun, bendahara pakai Bayar dinamis. Contoh iuran 50 ribu kali 12 bulan jadi 600 ribu.',
      'Uang itu dipakai untuk hutang lama dulu, lalu tagihan yang sudah ada. Sisa uang jadi kredit untuk bulan berikutnya.',
      'Bulan berikutnya terbayar otomatis dari kredit. Bendahara tidak perlu klik lagi.',
      'Kalau besar iuran naik, kredit habis lebih cepat. Bulan yang uangnya kurang tampil Sebagian.',
      'Kalau warga memberi uang lebih dan uang lebih itu sumbangan, bendahara jangan masukkan ke Bayar dinamis. Bendahara catat uang sumbangan itu di menu Kas, kategori Donasi.',
      'Bendahara tulis keterangannya dengan jelas. Contoh: sumbangan kelebihan bayar iuran dari Bapak X.'
    ] },
    { j: 'Cara Lihat Total Tunggakan Warga', isi: [
      'Tab Iuran Per bulan hanya menampilkan satu bulan. Contoh bulan Desember saja tampil 50 ribu.',
      'Total tunggakan semua bulan ada di menu Report Tunggakan. Total itu sudah termasuk sisa hutang lama.',
      'Di Bayar dinamis juga tampil total tunggakan. Hutang lama tampil satu baris lengkap dengan keterangannya.',
      'Di Ringkasan ada kartu Perlu diingatkan. Warga yang masih berhutang masuk daftar di kartu itu.'
    ] },
    { j: 'Cara Ingatkan Warga Lewat WA', isi: [
      'Bendahara buka Report Tunggakan atau kartu Perlu diingatkan. Bendahara ketuk tombol Ingatkan untuk warga itu.',
      'WA di HP bendahara terbuka sendiri. Pesannya sudah terisi rincian bulan, hutang lama, dan total sisa.',
      'Bendahara baca pesan itu dulu. Bendahara boleh ubah tulisan pesan, lalu bendahara ketuk kirim.',
      'Web tidak mengirim pesan otomatis. Bendahara sendiri yang mengirim pesan WA itu.',
      'Warga membayar di luar web, langsung ke bendahara. Bendahara mencatat bayaran warga itu di web.',
      'Kalau nomor WA warga kosong, tombol Ingatkan tidak muncul. Di Report tampil tulisan WA kosong.'
    ] },
    { j: 'Kas, File CSV, Dan Impor File Lama', isi: [
      'Menu Kas dipakai untuk uang masuk dan uang keluar. Pilihan kategori dasar sudah disiapkan di web.',
      'Kalau kategori yang bendahara butuhkan belum ada, bendahara bisa tambah kategori sendiri. Kategori baru itu tersimpan.',
      'Keterangan wajib diisi untuk tiap uang masuk dan keluar. Kategori kas RT dan kategori kas RW terpisah.',
      'File CSV Kas Utama isinya tanggal, keterangan, kategori, masuk, keluar, saldo, sumber, dan ref.',
      'Di bagian bawah file CSV kas ada blok RINGKASAN. Isinya saldo awal, total masuk, total keluar, dan saldo akhir.',
      'File CSV Iuran isinya per keluarga. Ada status dan sisa tiap bulan, total sisa, dan tanggal bayar terakhir.',
      'File CSV Iuran juga ada kolom hutang lama. Isinya sisa hutang lama dan keterangan hutang lama.',
      'Sebelum bendahara impor file lama, web memberi peringatan dulu. File format lama bisa membuat hitungan dobel.',
      'Bendahara baca peringatan itu dulu. Impor hanya jalan sesudah bendahara setuju.'
    ] },
    { j: 'Hal Yang Perlu Bendahara Tahu', isi: [
      'Data uang sekarang tersimpan di server. Data yang bendahara isi di satu HP tampil juga di HP pengurus lain di wilayah yang sama.',
      'Hutang lama di web hanya total dan keterangan. Rincian hutang per bulan tetap ada di buku manual bendahara.',
      'Mode demo selalu mulai dari data contoh. Mode asli menyimpan data di server.'
    ] }
  ];
  HAL.petunjuk = function () {
    return kepalaHal('Petunjuk Penggunaan', 'Cara memakai web bagian uang dan cara mengisi formulirnya untuk bendahara. Semua angka contoh memakai data contoh, bukan data asli warga.') +
      '<div class="tumpuk">' + PETUNJUK_TOPIK.map(function (t, i) {
        return '<details class="kartu petunjuk-topik"' + (i === 0 ? ' open' : '') + '><summary>' + e(t.j) + '</summary><div class="petunjuk-isi"><ol>' +
          t.isi.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ol></div></details>';
      }).join('') + '</div>';
  };

  /* --- Akun saya (menu panel baru): profil, kontak sendiri, ganti PIN,
     kode pemulihan, keluar.
     KOREKSI koordinator (PRD-v4): kode pemulihan lama TIDAK BISA ditampilkan
     (hanya hash di server) — tampilkan hanya STATUS kode + tombol buat kode
     baru. Ganti PIN pindah ke sini dari Pengaturan.
     v6 (PRD UI 8 langkah 2, batch butir 4): WA + email bisa diubah SENDIRI
     lewat RPC ubah_kontak_saya — hanya akun pemilik token, tanpa parameter
     pengurus lain, jadi halaman ini tidak bisa mengubah kontak orang lain.
     Bila RPC itu belum ada di server live, simpan GAGAL dengan pesan jujur
     dan WA/email lama tetap berlaku (pola yang sama seperti
     ubah_kontak_pengurus di Kelola Pengurus). --- */
  HAL.akun = function () {
    var s = sesi() || {};
    return kepalaHal('Akun saya', e(s.nama || '') + (s.jabatan ? ' · ' + e(s.jabatan) : '') + (s.peran ? ' · ' + e(s.peran) : '')) +
      '<div class="grid grid-2" style="align-items:start"><div class="tumpuk">' +
      '<section class="kartu"><h2>Profil</h2><div id="profilAkun"><p style="color:var(--redup)">Memuat profil…</p></div></section>' +
      '<section class="kartu"><h2>Kode pemulihan</h2><div id="kodeAkun"><p style="color:var(--redup)">Memuat status kode…</p></div>' +
      '<p style="color:var(--redup);font-size:13px;margin:12px 0 0">Kode pemulihan lama tidak bisa ditampilkan lagi — hanya tersimpan sebagai hash di server. Buat kode baru bila kode lama hilang.</p></section>' +
      '</div><div class="tumpuk">' +
      '<form class="kartu" id="fGantiPin"><h2>Ganti PIN</h2><div class="form-grid">' +
      bid('gLama', 'PIN lama', '<input id="gLama" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">') +
      bid('gBaru', 'PIN baru (4–6 angka)', '<input id="gBaru" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">') +
      bid('gBaru2', 'Ketik ulang PIN baru', '<input id="gBaru2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">') + '</div>' +
      '<p id="galatGanti" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<button class="btn" type="submit">' + ik('kunci') + 'Ganti PIN</button></form>' +
      '<section class="kartu"><h2>Keluar</h2><p style="color:var(--redup);margin:0 0 12px;font-size:14px">Keluar dari panel pengurus di perangkat ini.</p><button class="btn btn-garis" id="btnKeluarAkun">' + ik('keluar') + 'Keluar dari panel</button></section>' +
      '</div></div>';
  };
  HAL.akunPasca = function () {
    var s = sesi(); if (!s) return;
    muatWilayah().catch(function () {}).then(function () { return sbRpc('profil_pengurus', { p_token: tokenSesi() }); })
      .then(function (rows) {
        var p = (rows || [])[0], w = cariWilayah(s.wilayah_id);
        if (!p) { aturHtml('profilAkun', '<p>Profil tidak ditemukan.</p>'); return; }
        aturHtml('profilAkun', '<dl style="margin:0;display:grid;gap:8px">' +
          [['Nama', p.nama], ['Jabatan', p.jabatan], ['Peran', p.peran], ['Wilayah', w ? labelWilayah(w) : p.wilayah_id]].map(function (r) {
            return '<div style="display:flex;gap:10px"><dt style="width:90px;color:var(--redup);flex:none">' + r[0] + '</dt><dd style="margin:0;font-weight:700">' + e(r[1]) + '</dd></div>';
          }).join('') + '</dl>' +
          '<form id="fKontakSaya" style="margin-top:16px"><div class="form-grid">' +
          bid('aWa', 'No. WhatsApp saya', '<input id="aWa" name="wa" inputmode="tel" autocomplete="tel" placeholder="0812…" value="' + e(p.wa || '') + '">') +
          bid('aEmail', 'Email saya', '<input id="aEmail" name="email" type="email" autocomplete="email" placeholder="nama@email.com" value="' + e(p.email || '') + '">') + '</div>' +
          '<p style="color:var(--redup);font-size:13px;margin:0 0 12px">Hanya kontak Anda sendiri. WA dipakai untuk pemberitahuan reset PIN dan persetujuan; email hanya disimpan, tidak dipakai mengirim apa pun.</p>' +
          '<p id="galatKontak" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
          '<button class="btn btn-garis" type="submit" id="btnKontakSaya">Simpan kontak</button></form>');
        var fks = $('#fKontakSaya');
        if (fks) fks.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var wa = $('#aWa').value.trim(), email = $('#aEmail').value.trim(), galat = $('#galatKontak'), btn = $('#btnKontakSaya');
          galat.textContent = '';
          if (!wa) { galat.textContent = 'No. WhatsApp wajib diisi.'; $('#aWa').focus(); return; }
          if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { galat.textContent = 'Format email tidak benar.'; $('#aEmail').focus(); return; }
          btn.disabled = true;
          sbRpc('ubah_kontak_saya', { p_token: tokenSesi(), p_wa: waNomor(wa), p_email: email }).then(function (ok) {
            btn.disabled = false;
            if (!ok) { galat.textContent = 'WA/email belum tersimpan — server menolak perubahan kontak. WA/email lama masih berlaku.'; return; }
            catatLog('ubah_kontak_saya', 'WA/email diubah sendiri');
            toast('Kontak disimpan');
          }).catch(function (x) {
            btn.disabled = false;
            var msg = (x && x.message) || '';
            galat.textContent = /could not find|does not exist|PGRST|ubah_kontak_saya/i.test(msg)
              ? 'WA/email belum bisa disimpan — server belum diperbarui (fungsi ubah kontak belum ada di server). WA/email lama masih berlaku.'
              : 'WA/email belum tersimpan — tidak bisa terhubung ke server. Coba lagi.';
          });
        });
        if (p.ada_kode) {
          aturHtml('kodeAkun', '<p><span class="lencana">Kode masih berlaku</span></p>' +
            '<form id="fKodeBaru"><div class="form-grid">' + bid('kPin', 'Ketik PIN Anda', '<input id="kPin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">') + '</div>' +
            '<p id="galatKode" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
            '<button class="btn btn-garis" type="submit">Buat kode pemulihan baru</button></form><div id="hasilKode"></div>');
          var fk = $('#fKodeBaru');
          if (fk) fk.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var pin = $('#kPin').value;
            if (!/^\d{4,6}$/.test(pin)) { $('#galatKode').textContent = 'PIN harus 4–6 angka.'; return; }
            sbRpc('buat_kode_pemulihan_baru', { p_token: tokenSesi(), p_pin: pin }).then(function (kode) {
              if (!kode) { $('#galatKode').textContent = 'PIN salah, coba lagi.'; return; }
              catatLog('buat_kode_pemulihan', 'Kode pemulihan baru dibuat');
              aturHtml('hasilKode', '<p style="margin:14px 0 6px">Kode pemulihan baru — <b>hanya tampil sekali</b>:</p>' +
                '<div class="mono" style="font-size:28px;font-weight:900;letter-spacing:5px">' + e(kode) + '</div>' +
                '<p style="color:var(--redup)">Simpan kode ini, hanya tampil sekali. Kode lama tidak berlaku lagi.</p>' +
                '<button class="btn btn-garis btn-kecil" type="button" id="salinKodeBaru">Salin kode</button>');
              var sk = $('#salinKodeBaru'); if (sk) sk.addEventListener('click', function () { salin(kode, 'Kode pemulihan disalin'); });
            }).catch(function () { var gk = $('#galatKode'); if (gk) gk.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
          });
        } else {
          aturHtml('kodeAkun', '<p><span class="lencana bahaya">Kode sudah dipakai</span></p>' +
            '<p style="color:var(--redup)">Kode sudah dipakai, minta reset ke Pak RT.</p>' +
            '<a class="btn btn-garis" href="' + (s.peran === 'superadmin' ? '#/lupa-pin?super=1' : '#/lupa-pin?slug=' + encodeURIComponent(w ? (w.slug || w.id) : s.wilayah_id)) + '">Lupa PIN</a>');
        }
      }).catch(function () { aturHtml('profilAkun', '<p>Tidak bisa memuat profil — periksa internet.</p>'); });
    $('#fGantiPin').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var lama = $('#gLama').value, baru = $('#gBaru').value, ulang = $('#gBaru2').value, galat = $('#galatGanti');
      galat.textContent = '';
      if (!/^\d{4,6}$/.test(baru)) { galat.textContent = 'PIN baru harus 4–6 angka.'; return; }
      if (baru !== ulang) { galat.textContent = 'PIN baru dan ketik ulang tidak sama.'; return; }
      sbRpc('atur_pin_baru', { p_token: tokenSesi(), p_pin_lama: lama, p_pin_baru: baru }).then(function (ok) {
        if (!ok) { galat.textContent = 'PIN lama salah.'; return; }
        if (s.pin_sementara) { s.pin_sementara = false; simpanSesi(s); }
        catatLog('ganti_pin', 'Ganti PIN sendiri');
        ev.target.reset(); toast('PIN diganti');
      }).catch(function () { galat.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
    });
    $('#btnKeluarAkun').addEventListener('click', function () { keluarSesi(); location.hash = '#/'; toast('Anda keluar dari panel'); });
  };

  /* ========== 6c. Admin — Kelola Pengurus, Kelola Wilayah, Halaman RW,
     Pilih wilayah, Log Histori (Pekerja 3, PRD-v4 UI 4-7, 11) ========== */
  /* TOKEN SESI (F1): semua RPC admin mengirim p_token; peran + wilayah
     diambil server dari baris sesi, BUKAN dari parameter browser.
     Gating menu di bawah tetap dari sesi browser (hanya untuk tampilan);
     penegakan sesungguhnya ada DI DALAM fungsi server. */
  function peranSesi() { var s = sesi(); return (s && s.peran) || ''; }
  function wilayahSesi() { var s = sesi(); return (s && s.wilayah_id) || ''; }
  /* T7.6 (PRD 5 L2-L4): jenis wilayah sesi menentukan buku keuangan
     yang boleh dilihat. admin_rw selalu RW, admin_rt selalu RT;
     pengurus dan Superadmin mengikuti jenis baris wilayah sesi
     (Superadmin: wilayah yang dipilih di pemilih wilayah, yang
     memang tersimpan sebagai wilayah_id sesi). '' = belum diketahui
     (daftar wilayah belum termuat / tanpa sesi). */
  function jenisWilayahSesi() {
    var s = sesi(); if (!s) return '';
    if (s.peran === 'admin_rw') return 'rw';
    if (s.peran === 'admin_rt') return 'rt';
    var w = cariWilayah(s.wilayah_id);
    if (w) return w.jenis === 'rw' ? 'rw' : 'rt';
    return s.wilayah_jenis === 'rw' ? 'rw' : s.wilayah_jenis === 'rt' ? 'rt' : '';
  }
  function labelWilayahSesi() { var w = cariWilayah(wilayahSesi()); return w ? labelWilayah(w) : (wilayahSesi() || '-'); }
  /* Format pesan WA reset PIN (disetujui Masdan 24 Nov 2026): dikirim dari
     WA masing-masing, gratis, BUKAN WA Business API. */
  function pesanResetPin(nama, pin, kode, namaAdmin) {
    return 'Halo ' + nama + ', PIN sementara panel pengurus Anda: ' + pin + '. Kode pemulihan baru: ' + kode + '. Segera masuk dan ganti PIN Anda. — ' + namaAdmin;
  }
  function lencanaStatus(st) {
    return '<span class="lencana' + (st === 'aktif' ? '' : st === 'menunggu' ? ' aksen' : ' bahaya') + '">' + (st === 'aktif' ? 'Aktif' : st === 'menunggu' ? 'Menunggu' : 'Nonaktif') + '</span>';
  }
  function fmtWaktu(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  /* Cache daftar wilayah (aktif) tidak berlaku lagi sesudah Kelola Wilayah
     mengubah status/data wilayah — panggil ini sesudah tiap aksi di sana. */
  function segarkanWilayah() { daftarWilayah = null; }

  /* --- Pilih wilayah (UI 7): KHUSUS Superadmin di v6 (batas kesatuan
     PRD 5A). Admin RW tidak melihat pemilih ini dan tidak bisa pindah
     sesi ke RT; pengurus biasa dan admin_rt juga tidak melihatnya. --- */
  function opsiPilihWilayah() {
    var s = sesi(); if (!s) return [];
    var semua = daftarWilayah || [];
    if (s.peran === 'superadmin') return semua;
    return [];
  }
  function barPilihWilayah() {
    var s = sesi();
    if (!s || s.peran !== 'superadmin') return '';
    var daftar = opsiPilihWilayah();
    var opsi = daftar.length
      ? daftar.map(function (w) { return '<option value="' + e(w.id) + '"' + (w.id === s.wilayah_id ? ' selected' : '') + '>' + e(labelWilayah(w)) + '</option>'; }).join('')
      : '<option value="' + e(s.wilayah_id) + '">' + e(labelWilayahSesi()) + '</option>';
    return '<div class="kartu pilih-wilayah"><label for="pilihWilayah" style="margin:0"><b>Wilayah yang dikelola</b></label>' +
      '<select id="pilihWilayah">' + opsi + '</select>' +
      '<small style="color:var(--redup);flex-basis:100%">Pindah wilayah tanpa keluar masuk (khusus Superadmin). Data warga, iuran, dan kas di panel ini tersimpan di server per wilayah. Pindah wilayah berarti pindah ke data wilayah itu.</small></div>';
  }
  function pasangPilihWilayah() {
    var sel = $('#pilihWilayah'); if (!sel) return;
    pasangPencarianSelect(sel);
    var isiOpsi = function () {
      var s = sesi(); if (!s) return;
      var daftar = opsiPilihWilayah();
      if (!daftar.length) { catatOpsiPenuh(sel); return; }
      sel.innerHTML = daftar.map(function (w) { return '<option value="' + e(w.id) + '"' + (w.id === s.wilayah_id ? ' selected' : '') + '>' + e(labelWilayah(w)) + '</option>'; }).join('');
      catatOpsiPenuh(sel);
    };
    if (!daftarWilayah) muatWilayah().then(isiOpsi).catch(function () {});
    else isiOpsi();
    sel.addEventListener('change', function () {
      var s = sesi(); if (!s || s.peran !== 'superadmin' || !this.value || this.value === s.wilayah_id) return;
      var idBaru = this.value;
      s.wilayah_id = idBaru; simpanSesi(s);
      catatLog('pindah_wilayah', 'Pindah kelola ke wilayah ' + idBaru);
      toast('Wilayah dikelola: ' + (cariWilayah(idBaru) ? labelWilayah(cariWilayah(idBaru)) : idBaru));
      render();
    });
  }

  /* --- Kelola Pengurus (UI 4): Admin RT + Admin RW (hanya wilayah RW
     sesi, v6 T6.4) + Superadmin. --- */
  var JABATAN_TAMBAH = ['Sekretaris', 'Bendahara', 'Sie Keamanan', 'Lainnya'];
  var saringKelolaPengurus = { q: '' };
  HAL['kelola-pengurus'] = function () {
    var s = sesi() || {};
    return kepalaHal('Kelola Pengurus', 'Wilayah: ' + e(labelWilayahSesi()) + (s.peran === 'superadmin' ? ' · Superadmin mengelola wilayah yang dipilih di pemilih di atas' : s.peran === 'admin_rw' ? ' · Terkunci ke wilayah RW Anda — tidak bisa pindah wilayah' : '')) +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariKelolaPengurus">Cari pengurus</label><input id="cariKelolaPengurus" type="search" placeholder="Cari nama / jabatan pengurus…" value="' + e(saringKelolaPengurus.q) + '"></div>' +
      '<div class="baris-aksi"><button class="btn" id="btnTambahPengurus">' + ik('tambah') + 'Tambah pengurus</button></div></div>' +
      '<div id="daftarKelolaPengurus"><p style="color:var(--redup)">Memuat daftar pengurus…</p></div>';
  };
  var daftarKelola = [];
  function barisKelolaPengurus(p) {
    var s = sesi() || {};
    /* N1 (guard UI, melengkapi guard server): kartu Superadmin hanya boleh
       disentuh Superadmin itu sendiri — sembunyikan Reset PIN,
       Setujui/Tolak, Ubah, Nonaktifkan, dan Aktifkan bila sesi sekarang bukan
       Superadmin target. */
    var superadminLain = p.peran === 'superadmin' && !(s.peran === 'superadmin' && s.id === p.id);
    /* Ketua yang masih menunggu (admin_rt/admin_rw) TIDAK disetujui di
       sini — persetujuannya lewat Kelola Wilayah / Halaman RW (RPC
       setujui_wilayah, atomik dengan wilayahnya). */
    var ketuaMenunggu = p.status === 'menunggu' && (p.peran === 'admin_rt' || p.peran === 'admin_rw');
    var tombol = '';
    if (p.status === 'menunggu') tombol = (superadminLain || ketuaMenunggu) ? '' : '<button class="btn btn-kecil" data-aksi="setujui" data-id="' + e(p.id) + '">' + ik('cek') + 'Setujui</button><button class="btn btn-hapus btn-kecil" data-aksi="tolak" data-id="' + e(p.id) + '">Tolak</button>';
    else if (p.status === 'aktif') tombol = superadminLain ? '' : '<button class="btn btn-garis btn-kecil" data-aksi="reset" data-id="' + e(p.id) + '">' + ik('kunci') + 'Reset PIN</button><button class="btn btn-garis btn-kecil" data-aksi="ubah" data-id="' + e(p.id) + '">' + ik('sunting') + 'Ubah</button><button class="btn btn-hapus btn-kecil" data-aksi="nonaktif" data-id="' + e(p.id) + '">Nonaktifkan</button>';
    else tombol = superadminLain ? '' : '<button class="btn btn-kecil" data-aksi="aktifkan" data-id="' + e(p.id) + '">' + ik('cek') + 'Aktifkan</button><button class="btn btn-garis btn-kecil" data-aksi="ubah" data-id="' + e(p.id) + '">' + ik('sunting') + 'Ubah</button>';
    return '<article class="kartu info-kartu"><div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px">' + lencanaStatus(p.status) + '<span class="lencana netral">' + e(p.peran) + '</span>' + (p.pin_sementara ? '<span class="lencana bahaya">PIN sementara</span>' : '') + '</div>' +
      '<h3>' + e(p.nama) + '</h3><p>' + e(p.jabatan) + (p.wa ? ' · WA ' + e(p.wa) : ' · WA —') + (p.email ? ' · ' + e(p.email) : '') + '</p>' +
      (ketuaMenunggu ? '<p style="color:var(--redup);font-size:13px">Disetujui lewat Kelola Wilayah / Halaman RW.</p>' : '') +
      '<div class="baris-aksi" style="margin-top:12px">' + tombol + '</div></div></article>';
  }
  function gambarKelolaPengurus() {
    var wadah = $('#daftarKelolaPengurus'); if (!wadah) return;
    if (!daftarKelola.length) { wadah.innerHTML = kosong('Belum ada pengurus di wilayah ini.', 'warga'); return; }
    var tampil = saringDaftarKelolaPengurus(daftarKelola, saringKelolaPengurus.q);
    if (!tampil.length) { wadah.innerHTML = kosong('Tidak ada pengurus yang cocok dengan "' + e(saringKelolaPengurus.q) + '".', 'cari'); return; }
    var grup = function (st, judul) {
      var rows = tampil.filter(function (p) { return p.status === st; });
      if (!rows.length) return '';
      return '<section style="margin-bottom:16px"><h2 style="font-size:18px;margin-bottom:12px">' + judul + ' <span class="lencana netral">' + rows.length + '</span></h2><div class="tumpuk stagger">' + rows.map(barisKelolaPengurus).join('') + '</div></section>';
    };
    wadah.innerHTML = grup('menunggu', 'Menunggu persetujuan') + grup('aktif', 'Aktif') + grup('nonaktif', 'Nonaktif');
    stagger(wadah);
  }
  HAL['kelola-pengurusPasca'] = function () {
    var s = sesi(); if (!s) return;
    var muat = function () {
      sbRpc('daftar_semua_pengurus', { p_token: tokenSesi(), p_wilayah_id: s.wilayah_id }).then(function (rows) {
        daftarKelola = rows || [];
        /* Lapis kedua admin_rw (amendemen reviewer R5): server sudah
           hanya mengembalikan pengurus wilayah RW sesi, tapi saring
           lagi di sini supaya baris RT anak dari server lama tidak
           pernah tampil (dan tombolnya tidak bisa diklik) di UI ini. */
        if (s.peran === 'admin_rw') daftarKelola = daftarKelola.filter(function (p) { return p.wilayah_id === s.wilayah_id; });
        gambarKelolaPengurus();
      }).catch(function () { aturHtml('daftarKelolaPengurus', '<p>Tidak bisa memuat daftar — periksa internet.</p>'); });
    };
    muat();
    var cariKp = $('#cariKelolaPengurus');
    if (cariKp) cariKp.addEventListener('input', function () { saringKelolaPengurus.q = this.value; gambarKelolaPengurus(); });
    var btnTambah = $('#btnTambahPengurus');
    if (btnTambah) btnTambah.addEventListener('click', function () { formTambahPengurus(s.wilayah_id, muat); });
    /* Judul ramah: subjudul dirender sebelum daftar wilayah termuat
       (labelWilayahSesi jatuh ke ID mentah) — perbarui sesudah muat. */
    muatWilayah().catch(function () {}).then(function () {
      var sub = document.querySelector('#isi .kepala-hal p');
      if (sub) sub.textContent = 'Wilayah: ' + labelWilayahSesi() + (s.peran === 'superadmin' ? ' · Superadmin mengelola wilayah yang dipilih di pemilih di atas' : s.peran === 'admin_rw' ? ' · Terkunci ke wilayah RW Anda — tidak bisa pindah wilayah' : '');
    });
    $('#daftarKelolaPengurus').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-aksi]'); if (!b) return;
      var p = daftarKelola.filter(function (x) { return x.id === b.dataset.id; })[0]; if (!p) return;
      var aksi = b.dataset.aksi;
      if (aksi === 'setujui') {
        sbRpc('setujui_pengurus', { p_token: tokenSesi(), p_pengurus_id: p.id }).then(function (ok) {
          if (!ok) { toast('Gagal menyetujui — mungkin sudah berubah', 'bahaya'); return; }
          catatLog('setujui_pengurus', 'Menyetujui pendaftaran: ' + p.nama + ' (' + p.jabatan + ')', p.wilayah_id);
          toast(p.nama + ' disetujui — sudah bisa masuk'); muat();
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      }
      if (aksi === 'tolak') {
        konfirmasi('Tolak pendaftaran ' + p.nama + '?', 'Pendaftaran dihapus dan nama ini tidak bisa masuk. Pendaftar bisa daftar ulang bila perlu.', 'Tolak', function () {
          sbRpc('tolak_pengurus', { p_token: tokenSesi(), p_pengurus_id: p.id }).then(function (ok) {
            if (!ok) { toast('Gagal menolak — mungkin sudah berubah', 'bahaya'); return; }
            catatLog('tolak_pengurus', 'Menolak pendaftaran: ' + p.nama + ' (' + p.jabatan + ')', p.wilayah_id);
            toast('Pendaftaran ' + p.nama + ' ditolak'); muat();
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        });
      }
      if (aksi === 'aktifkan' || aksi === 'nonaktif') {
        var jadi = aksi === 'aktifkan' ? 'aktif' : 'nonaktif';
        sbRpc('ubah_pengurus', { p_token: tokenSesi(), p_pengurus_id: p.id, p_jabatan: p.jabatan, p_peran: p.peran, p_status: jadi }).then(function (ok) {
          if (!ok) { toast('Gagal mengubah status', 'bahaya'); return; }
          catatLog('ubah_status_pengurus', p.nama + ' -> ' + jadi, p.wilayah_id);
          toast(p.nama + (jadi === 'aktif' ? ' diaktifkan' : ' dinonaktifkan — tidak bisa masuk')); muat();
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      }
      if (aksi === 'ubah') formUbahPengurus(p, muat);
      if (aksi === 'reset') {
        konfirmasi('Reset PIN ' + p.nama + '?', 'PIN lama langsung tidak berlaku. PIN sementara + kode pemulihan baru dibuat dan hanya tampil sekali di layar ini.', 'Reset PIN', function () {
          sbRpc('reset_pin_admin', { p_token: tokenSesi(), p_pengurus_id: p.id }).then(function (rows) {
            var r = (rows || [])[0];
            if (!r) { toast('Reset gagal — pengurus harus aktif', 'bahaya'); return; }
            catatLog('reset_pin', 'Reset PIN pengurus: ' + p.nama, p.wilayah_id);
            tampilHasilReset(p, r.pin, r.kode);
            muat();
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        });
      }
    });
  };
  /* Tambah pengurus dari panel (v5, ganti pendaftaran publik): langsung
     aktif, PIN sementara + kode pemulihan dibuat server (RPC
     tambah_pengurus) dan tampil sekali lewat tampilHasilReset.
     v6 (batch butir 1): Admin RW hanya untuk wilayah RW sesi —
     p_wilayah_id dipaksa = wilayah sesi dan UI tidak menawarkan
     wilayah lain (server ikut menolak p_wilayah_id di luar itu). */
  function formTambahPengurus(wilayahId, lalu) {
    var s = sesi() || {};
    if (s.peran === 'admin_rw') wilayahId = s.wilayah_id;
    var kunciRw = s.peran === 'admin_rw' ? '<p style="color:var(--redup);font-size:13px">Wilayah: ' + e(labelWilayahSesi()) + ' — Ketua RW hanya bisa menambah pengurus untuk wilayah RW sendiri.</p>' : '';
    modal('<form id="fTambahPengurus"><div class="modal-kepala"><div><h2 id="modalJudul">Tambah pengurus</h2><p style="margin:4px 0 0;color:var(--redup)">Pengurus baru langsung aktif — PIN sementara + kode pemulihan dibuat server.</p></div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      kunciRw +
      '<div class="form-grid">' +
      bid('tpNama', 'Nama lengkap', '<input id="tpNama" name="nama" autocomplete="off">') +
      bid('tpJabatan', 'Jabatan', '<select id="tpJabatan" name="jabatan">' + opsi(JABATAN_TAMBAH, 'Sekretaris') + '</select>') +
      bid('tpWa', 'No. WhatsApp', '<input id="tpWa" name="wa" inputmode="tel" placeholder="0812…">') +
      bid('tpEmail', 'Email', '<input id="tpEmail" name="email" type="email" placeholder="nama@email.com">') + '</div>' +
      '<p id="galatTambah" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Tambah pengurus</button></div></form>', function (m) {
      $('#fTambahPengurus', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var nama = $('#tpNama', m).value.trim(), jab = $('#tpJabatan', m).value,
          wa = $('#tpWa', m).value.trim(), email = $('#tpEmail', m).value.trim(), galat = $('#galatTambah', m);
        galat.textContent = '';
        if (!nama) { galat.textContent = 'Nama wajib diisi.'; $('#tpNama', m).focus(); return; }
        if (!wa) { galat.textContent = 'No. WhatsApp wajib diisi.'; $('#tpWa', m).focus(); return; }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { galat.textContent = 'Format email tidak benar.'; $('#tpEmail', m).focus(); return; }
        /* Guard UI admin_rw: wilayah tujuan tidak boleh selain wilayah
           RW sesi — dicegah di sini sebelum RPC, server tetap penentu. */
        var target = s.peran === 'admin_rw' ? s.wilayah_id : wilayahId;
        sbRpc('tambah_pengurus', { p_token: tokenSesi(), p_nama: nama, p_jabatan: jab, p_wa: waNomor(wa), p_email: email, p_wilayah_id: target }).then(function (rows) {
          var r = (rows || [])[0];
          if (!r) { galat.textContent = s.peran === 'admin_rw' ? 'Server menolak — Ketua RW hanya bisa menambah pengurus untuk wilayah RW sendiri. Periksa nama/WA lalu coba lagi.' : 'Gagal menambah pengurus — server menolak. Periksa nama/WA lalu coba lagi.'; return; }
          catatLog('tambah_pengurus', 'Tambah pengurus: ' + nama + ' (' + jab + ')', target);
          tampilHasilReset({ nama: nama, wa: waNomor(wa) }, r.pin, r.kode);
          if (lalu) lalu();
        }).catch(function (x) { galat.textContent = (x && x.message) || 'Tidak bisa terhubung ke server. Coba lagi.'; });
      });
    });
  }
  /* Ubah jabatan/peran + kontak (v6 batch butir 4). Pilihan peran SELALU
     memuat peran target saat ini sebagai nilai terpilih, supaya menyimpan
     form tanpa menyentuh pilihan peran tidak diam-diam menurunkan Admin
     menjadi Pengurus. Non-Superadmin hanya melihat peran saat ini +
     Pengurus (bisa menurunkan, tidak bisa menaikkan); server ikut menolak
     pengangkatan admin oleh bukan superadmin dan — amendemen R11 —
     menolak ubah/reset atas target Admin oleh bukan Superadmin. Hanya
     Superadmin boleh angkat admin_rt/admin_rw.
     WA/email diubah lewat RPC ubah_kontak_pengurus (baru di migrasi v6
     Fase 1). Bila RPC itu belum ada di server live, perubahan kontak
     GAGAL dengan pesan jujur — jabatan/peran yang sudah tersimpan tidak
     dibatalkan, WA/email lama masih berlaku. */
  function formUbahPengurus(p, lalu) {
    var s = sesi() || {};
    var LABEL_PERAN = { pengurus: 'Pengurus', admin_rt: 'Admin RT', admin_rw: 'Admin RW', superadmin: 'Superadmin' };
    var opsiPeran;
    if (s.peran === 'superadmin') {
      opsiPeran = [['pengurus', 'Pengurus'], ['admin_rt', 'Admin RT'], ['admin_rw', 'Admin RW']];
      if (p.peran === 'superadmin') opsiPeran.push(['superadmin', 'Superadmin']);
    } else {
      opsiPeran = [];
      if (p.peran && p.peran !== 'pengurus') opsiPeran.push([p.peran, LABEL_PERAN[p.peran] || p.peran]);
      opsiPeran.push(['pengurus', 'Pengurus']);
    }
    modal('<form id="fUbahPengurus"><div class="modal-kepala"><div><h2 id="modalJudul">Ubah ' + e(p.nama) + '</h2><p style="margin:4px 0 0;color:var(--redup)">' + e(p.jabatan) + ' · ' + e(p.peran) + ' · ' + lencanaStatus(p.status) + '</p></div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      bid('upJabatan', 'Jabatan', '<input id="upJabatan" name="jabatan" value="' + e(p.jabatan) + '">') +
      bid('upPeran', 'Peran', '<select id="upPeran" name="peran">' + opsiPeran.map(function (o) { return '<option value="' + o[0] + '"' + (p.peran === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>') +
      bid('upWa', 'No. WhatsApp', '<input id="upWa" name="wa" inputmode="tel" placeholder="0812…" value="' + e(p.wa || '') + '">') +
      bid('upEmail', 'Email', '<input id="upEmail" name="email" type="email" placeholder="nama@email.com" value="' + e(p.email || '') + '">') + '</div>' +
      (s.peran === 'superadmin' ? '' : '<p style="color:var(--redup);font-size:13px">Peran saat ini dipertahankan bila tidak diubah. Non-Superadmin hanya bisa menurunkan ke Pengurus; pengangkatan Admin RT/RW hanya oleh Superadmin.</p>') +
      '<p id="galatUbah" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      $('#fUbahPengurus', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var jab = $('#upJabatan', m).value.trim(), peran = $('#upPeran', m).value,
          wa = $('#upWa', m).value.trim(), email = $('#upEmail', m).value.trim(), galat = $('#galatUbah', m);
        galat.textContent = '';
        if (!jab) { galat.textContent = 'Jabatan wajib diisi.'; $('#upJabatan', m).focus(); return; }
        if (!wa) { galat.textContent = 'No. WhatsApp wajib diisi.'; $('#upWa', m).focus(); return; }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { galat.textContent = 'Format email tidak benar.'; $('#upEmail', m).focus(); return; }
        var kontakBerubah = waNomor(wa) !== waNomor(p.wa || '') || email !== (p.email || '');
        sbRpc('ubah_pengurus', { p_token: tokenSesi(), p_pengurus_id: p.id, p_jabatan: jab, p_peran: peran, p_status: p.status }).then(function (ok) {
          if (!ok) { galat.textContent = 'Server menolak — mengubah akun Admin atau mengangkat admin hanya oleh Superadmin.'; return; }
          if (jab !== p.jabatan) catatLog('ubah_jabatan', p.nama + ': ' + p.jabatan + ' -> ' + jab, p.wilayah_id);
          if (peran !== p.peran) catatLog('ubah_peran', p.nama + ': ' + p.peran + ' -> ' + peran, p.wilayah_id);
          if (!kontakBerubah) { tutupModal(); toast('Perubahan ' + p.nama + ' disimpan'); if (lalu) lalu(); return; }
          sbRpc('ubah_kontak_pengurus', { p_token: tokenSesi(), p_pengurus_id: p.id, p_wa: waNomor(wa), p_email: email }).then(function (okK) {
            if (!okK) { galat.textContent = 'Jabatan/peran tersimpan, tapi WA/email belum tersimpan — server menolak perubahan kontak. WA/email lama masih berlaku.'; if (lalu) lalu(); return; }
            catatLog('ubah_kontak_pengurus', 'WA/email diubah: ' + p.nama, p.wilayah_id);
            tutupModal(); toast('Perubahan ' + p.nama + ' disimpan'); if (lalu) lalu();
          }).catch(function (x) {
            var msg = (x && x.message) || '';
            galat.textContent = /could not find|does not exist|PGRST|ubah_kontak_pengurus/i.test(msg)
              ? 'Jabatan/peran tersimpan, tapi WA/email belum bisa disimpan — server belum diperbarui (fungsi ubah kontak belum ada di server). WA/email lama masih berlaku.'
              : 'Jabatan/peran tersimpan, tapi WA/email belum tersimpan — tidak bisa terhubung ke server. Coba lagi.';
            if (lalu) lalu();
          });
        }).catch(function () { galat.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
      });
    });
  }
  /* Hasil reset PIN: PIN + kode tampil SEKALI + tombol Kirim WA (wa.me,
     gratis dari WA masing-masing). */
  function tampilHasilReset(p, pin, kode) {
    var s = sesi() || {};
    var teks = pesanResetPin(p.nama, pin, kode, s.nama || 'Admin');
    var isiWa = p.wa
      ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(p.wa, teks) + '">' + ik('wa') + 'Kirim WA ke ' + e(p.nama) + '</a>'
      : '<p style="color:var(--bahaya);font-weight:700">No. WA ' + e(p.nama) + ' kosong — salin PIN dan kode di bawah lalu kirim manual.</p>';
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">PIN sementara ' + e(p.nama) + '</h2><p style="margin:4px 0 0;color:var(--redup)">Hanya tampil sekali — PIN lama sudah tidak berlaku.</p></div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      '<div class="bidang"><label>PIN sementara</label><div class="mono" style="font-size:32px;font-weight:900;letter-spacing:6px">' + e(pin) + '</div></div>' +
      '<div class="bidang"><label>Kode pemulihan baru</label><div class="mono" style="font-size:28px;font-weight:900;letter-spacing:4px">' + e(kode) + '</div></div></div>' +
      '<p style="background:var(--permukaan-2);border:1px solid var(--garis);border-radius:12px;padding:12px">“' + e(teks) + '”</p>' +
      '<div class="baris-aksi">' + isiWa + '<button class="btn btn-garis" type="button" id="salinReset">Salin PIN + kode</button></div>' +
      '<p style="color:var(--redup);font-size:13px;margin:12px 0 0">' + e(p.nama) + ' wajib ganti PIN saat pertama masuk dengan PIN sementara ini.</p>', function (m) {
      $('#salinReset', m).addEventListener('click', function () { salin('PIN sementara: ' + pin + '\nKode pemulihan baru: ' + kode, 'PIN + kode disalin'); });
    });
  }

  /* --- Kelola Wilayah (UI 5, v6): panel pusat semua kesatuan, hanya
     Superadmin. Daftar dikelompokkan per kesatuan RW (RW + RT anaknya),
     ditambah bagian RT yatim dan tautan ke Daftar Periksa (UI 12). --- */
  /* T6.1.2 (v6.1): tampilan Kelola Wilayah baru — 4 kartu ringkasan yang
     bisa diklik (sinkron chip), kotak cari, chip status, kartu kesatuan
     dilipat (kotak nomor RW besar + angka RT besar + lencana + panah),
     baris RT ringkas, RT yatim berbingkai merah muda, tampil bertahap 10.
     Acuan susunan: mockup-kelola-wilayah-v6.html + TEMUAN-PENCARIAN-V6
     bagian F (disetujui Masdan). Semua aksi lama (data-aksi-w) utuh. */
  var saringKelolaWilayah = { q: '', status: 'semua', batas: 10, bukaSemua: false, terbuka: {} };
  HAL['kelola-wilayah'] = function () {
    var chip = [['semua', 'Semua'], ['menunggu', 'Menunggu'], ['aktif', 'Aktif'], ['nonaktif', 'Nonaktif'], ['yatim', 'RT yatim']];
    return kepalaHal('Kelola Wilayah', 'Semua kesatuan RW + RT beserta statusnya. Hanya Superadmin.', '<a class="btn btn-garis btn-kecil" href="#/panel/daftar-periksa">' + ik('cari') + 'Daftar Periksa</a>') +
      '<div id="ringkasanKelolaWilayah"></div>' +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariKelolaWilayah">Cari wilayah</label><input id="cariKelolaWilayah" type="search" placeholder="Cari nomor RW/RT, kelurahan, kecamatan, slug, nama Ketua…" value="' + e(saringKelolaWilayah.q) + '"></div></div>' +
      '<div class="chip-grup" role="group" aria-label="Saring status wilayah" style="margin-bottom:16px">' + chip.map(function (c) { return '<button class="chip" data-saring-w="' + c[0] + '" aria-pressed="' + (saringKelolaWilayah.status === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div id="daftarKelolaWilayah"><p style="color:var(--redup)">Memuat daftar wilayah…</p></div>';
  };
  var daftarWilayahAdmin = [];
  var rtMenungguRw = [];
  /* === LOGIKA-MURNI-KELOLA-WILAYAH-MULAI (tanpa DOM; diuji
     qc-shot/uji-v61-kelola-mock.js dengan mengekstrak blok ini) === */
  function cocokKelolaWilayah(w, q) {
    if (!q) return false;
    var slug = w.slug || w.id || '';
    var hay = [w.nomor, (w.jenis === 'rw' ? 'rw ' : 'rt ') + (w.nomor || ''), w.kelurahan, w.kecamatan, slug, w.ketua_nama, w._klaim ? w._klaim.nama : ''].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }
  function kelompokKelolaWilayah(semua) {
    var rwList = semua.filter(function (w) { return w.jenis === 'rw'; });
    var rtList = semua.filter(function (w) { return w.jenis === 'rt'; });
    var idRwAda = {};
    rwList.forEach(function (w) { idRwAda[w.id] = true; });
    var yatim = rtList.filter(function (w) { return !w.rw_induk_id || !idRwAda[w.rw_induk_id]; });
    var kesatuan = rwList.map(function (rw) {
      return { rw: rw, anak: rtList.filter(function (w) { return w.rw_induk_id === rw.id; }) };
    });
    return { kesatuan: kesatuan, yatim: yatim, totalRt: rtList.length };
  }
  function hitungKelolaWilayah(semua) {
    var k = kelompokKelolaWilayah(semua);
    return {
      kesatuan: k.kesatuan.length,
      totalRt: k.totalRt,
      menunggu: semua.filter(function (w) { return w.status === 'menunggu' || w._klaim; }).length,
      yatim: k.yatim.length
    };
  }
  /* Daftar kartu yang tampil untuk (q, status, bukaSemua). Kartu RW:
     {jenis:'rw', id, rw, anak, rwCocok, cocokRt:[id], autoBuka}.
     Kartu yatim: {jenis:'yatim', id, rt, cocok, autoBuka}.
     Aturan lipat (TEMUAN F): cocok RT membuka kartu induk; cocok RW saja
     tetap tertutup; saringan Menunggu/Nonaktif membuka kartu yang berisi
     wilayah berstatus itu; bukaSemua (kartu Total RT) membuka semua. */
  function daftarKartuKelolaWilayah(semua, q, status, bukaSemua) {
    var qn = String(q || '').trim().toLowerCase();
    var k = kelompokKelolaWilayah(semua);
    var statusOk = function (w) { return status === 'semua' || w.status === status || (status === 'menunggu' && !!w._klaim); };
    var autoStatus = status === 'menunggu' || status === 'nonaktif';
    var kartu = [];
    k.kesatuan.forEach(function (ks) {
      if (status === 'yatim') return;
      var rwCocok = cocokKelolaWilayah(ks.rw, qn);
      var cocokRt = ks.anak.filter(function (rt) { return cocokKelolaWilayah(rt, qn); }).map(function (rt) { return rt.id; });
      var cocokAda = !qn || rwCocok || cocokRt.length > 0;
      var statusAda = statusOk(ks.rw) || ks.anak.some(statusOk);
      if (!cocokAda || !statusAda) return;
      kartu.push({
        jenis: 'rw', id: ks.rw.id, rw: ks.rw, anak: ks.anak, rwCocok: rwCocok, cocokRt: cocokRt,
        autoBuka: !!bukaSemua || cocokRt.length > 0 || (autoStatus && statusAda)
      });
    });
    k.yatim.forEach(function (rt) {
      var cocok = cocokKelolaWilayah(rt, qn);
      var statusAda = status === 'yatim' || statusOk(rt);
      if ((qn && !cocok) || !statusAda) return;
      kartu.push({
        jenis: 'yatim', id: rt.id, rt: rt, cocok: cocok,
        autoBuka: !!bukaSemua || cocok || (autoStatus && statusOk(rt))
      });
    });
    return kartu;
  }
  /* Lipatan manual (klik panah) menang atas autoBuka. */
  function kartuTerbukaKelolaWilayah(kartu, terbuka) {
    if (terbuka && Object.prototype.hasOwnProperty.call(terbuka, kartu.id)) return !!terbuka[kartu.id];
    return !!kartu.autoBuka;
  }
  /* === LOGIKA-MURNI-KELOLA-WILAYAH-AKHIR === */
  function tombolKelolaWilayah(w) {
    var tombol = '';
    if (w.status === 'menunggu') tombol = '<button class="btn btn-kecil" data-aksi-w="setujui" data-id="' + e(w.id) + '">' + ik('cek') + 'Setujui</button><button class="btn btn-hapus btn-kecil" data-aksi-w="tolak" data-id="' + e(w.id) + '">Tolak</button>';
    else if (w.status === 'aktif') tombol = '<button class="btn btn-hapus btn-kecil" data-aksi-w="nonaktif" data-id="' + e(w.id) + '">Nonaktifkan</button>';
    else tombol = '<button class="btn btn-kecil" data-aksi-w="setujui" data-id="' + e(w.id) + '">' + ik('cek') + 'Aktifkan</button>';
    /* Klaim (PRD UI 3 langkah 9): wilayah sudah aktif tetapi belum punya
       Ketua aktif; pengajuan Ketua menunggu menempel di wilayah itu.
       Disetujui lewat setujui_klaim_wilayah (Superadmin saja). */
    if (w._klaim) tombol = '<button class="btn btn-kecil" data-aksi-w="klaim" data-id="' + e(w.id) + '">' + ik('cek') + 'Setujui klaim Ketua</button>' + tombol;
    tombol += '<button class="btn btn-garis btn-kecil" data-aksi-w="ubah" data-id="' + e(w.id) + '">' + ik('sunting') + 'Ubah data</button><button class="btn btn-garis btn-kecil" data-aksi-w="angkat" data-id="' + e(w.id) + '">' + ik('jiwa') + 'Angkat Admin</button>';
    return tombol;
  }
  /* Baris ringkas satu wilayah di dalam kartu kesatuan yang terbuka:
     baris Ketua RW (jenis rw) atau baris RT (kotak nomor kecil). Bukan
     kartu besar. opsi.cocok menandai baris yang cocok dengan kata cari
     atau saringan status. */
  function barisKelolaWilayah(w, opsi) {
    var slug = w.slug || w.id;
    var klaimHtml = w._klaim
      ? '<p style="color:var(--aksen-teks);font-weight:700;font-size:13px;margin:2px 0 0">Belum punya Ketua — klaim menunggu: ' + e(w._klaim.nama) + (w._klaim.wa ? ' · WA ' + e(w._klaim.wa) : '') + '. Setujui klaim untuk mengaktifkan Ketua ini.</p>'
      : '';
    var kelas = 'kw-baris' + (opsi && opsi.cocok ? ' cocok' : '');
    var aksi = '<span class="kw-aksi">' + tombolKelolaWilayah(w) + '</span>';
    if (w.jenis === 'rw') {
      return '<div class="' + kelas + '"><div class="kw-judul"><span class="kw-nama" style="font-size:14px">Ketua RW</span>' +
        '<span class="kw-kecil">' + e(w.ketua_nama || 'Belum diisi') + (w.ketua_wa ? ' · WA ' + e(w.ketua_wa) : ' · WA Belum diisi') + (w.ketua_email ? ' · ' + e(w.ketua_email) : '') + '</span>' +
        '<span class="kw-kecil">Slug: <span class="mono">' + e(slug) + '</span> · <a href="#/rw/' + e(encodeURIComponent(slug)) + '">Buka halaman RW</a></span>' + klaimHtml + '</div>' +
        (w._klaim ? '<span class="lencana aksen">Klaim menunggu</span>' : '') + aksi + '</div>';
    }
    return '<div class="' + kelas + '"><span class="kw-ava-kecil" aria-hidden="true"><small>RT</small><b>' + e(w.nomor) + '</b></span>' +
      '<div class="kw-judul"><span class="kw-nama" style="font-size:14px">RT ' + e(w.nomor) + '</span>' +
      '<span class="kw-kecil">Ketua: ' + e(w.ketua_nama || 'Belum diisi') + (w.ketua_wa ? ' · WA ' + e(w.ketua_wa) : '') + (w.ketua_email ? ' · ' + e(w.ketua_email) : '') + ' · <span class="mono">' + e(slug) + '</span></span>' + klaimHtml + '</div>' +
      lencanaStatus(w.status) + (w._klaim ? '<span class="lencana aksen">Klaim menunggu</span>' : '') + aksi + '</div>';
  }
  function kartuKelolaWilayah(kartu) {
    var terbuka = kartuTerbukaKelolaWilayah(kartu, saringKelolaWilayah.terbuka);
    var chev = '<span class="kw-chev" aria-hidden="true">' + (terbuka ? '▾' : '▸') + '</span>';
    if (kartu.jenis === 'yatim') {
      var rt = kartu.rt, slugY = rt.slug || rt.id;
      return '<section class="kesatuan-kw yatim"><button type="button" class="kw-kepala" data-lipat="' + e(rt.id) + '" aria-expanded="' + terbuka + '" aria-controls="kw-isi-' + e(rt.id) + '">' +
        '<span class="kw-ava yatim" aria-hidden="true"><small>RT</small><b>' + e(rt.nomor) + '</b></span>' +
        '<span class="kw-judul"><span class="kw-nama">RT ' + e(rt.nomor) + ' — Kel. ' + e(rt.kelurahan) + ' <span class="lencana bahaya">RT yatim</span></span>' +
        '<span class="kw-kecil">Belum terhubung ke RW · Ketua: ' + e(rt.ketua_nama || 'Belum diisi') + ' · <span class="mono">' + e(slugY) + '</span></span></span>' +
        lencanaStatus(rt.status) + chev + '</button>' +
        '<div class="kw-isi" id="kw-isi-' + e(rt.id) + '"' + (terbuka ? '' : ' hidden') + '>' +
        '<p style="color:var(--redup);font-size:13px;margin:8px 0 0">RT ini sudah terdaftar tetapi RW induknya belum terhubung. RT yang kuncinya persis sama muncul di verifikasi Halaman RW; yang hampir sama diputuskan di <a href="#/panel/daftar-periksa">Daftar Periksa</a>.</p>' +
        barisKelolaWilayah(rt, { cocok: kartu.cocok }) + '</div></section>';
    }
    var rw = kartu.rw, slug = rw.slug || rw.id;
    var isi = barisKelolaWilayah(rw, { cocok: kartu.rwCocok }) +
      (kartu.anak.length ? kartu.anak.map(function (a) { return barisKelolaWilayah(a, { cocok: kartu.cocokRt.indexOf(a.id) >= 0 }); }).join('') : '<p style="color:var(--redup);font-size:13px;margin:8px 0 0">Belum ada RT di bawah RW ini.</p>');
    return '<section class="kesatuan-kw"><button type="button" class="kw-kepala" data-lipat="' + e(rw.id) + '" aria-expanded="' + terbuka + '" aria-controls="kw-isi-' + e(rw.id) + '">' +
      '<span class="kw-ava' + (rw.status === 'menunggu' ? ' tunggu' : '') + '" aria-hidden="true"><small>RW</small><b>' + e(rw.nomor) + '</b></span>' +
      '<span class="kw-judul"><span class="kw-nama">RW ' + e(rw.nomor) + ' — Kel. ' + e(rw.kelurahan) + '</span>' +
      '<span class="kw-kecil">Kec. ' + e(rw.kecamatan || '-') + ' · Ketua: ' + e(rw.ketua_nama || 'Belum diisi') + ' · <span class="mono">' + e(slug) + '</span></span></span>' +
      '<span class="kw-jumlah"><b>' + kartu.anak.length + '</b><span>RT</span></span>' +
      lencanaStatus(rw.status) + chev + '</button>' +
      '<div class="kw-isi" id="kw-isi-' + e(rw.id) + '"' + (terbuka ? '' : ' hidden') + '>' + isi + '</div></section>';
  }
  function gambarKelolaWilayah() {
    var wadah = $('#daftarKelolaWilayah'); if (!wadah) return;
    var ringkas = $('#ringkasanKelolaWilayah');
    if (!daftarWilayahAdmin.length) {
      if (ringkas) ringkas.innerHTML = '';
      wadah.innerHTML = kosong('Belum ada wilayah terdaftar.', 'rumah');
      return;
    }
    var s = saringKelolaWilayah;
    var hitung = hitungKelolaWilayah(daftarWilayahAdmin);
    if (ringkas) {
      var stat = [
        ['kesatuan', hitung.kesatuan, 'Kesatuan RW', s.status === 'semua' && !s.bukaSemua, ''],
        ['totalrt', hitung.totalRt, 'Total RT', s.status === 'semua' && s.bukaSemua, ''],
        ['menunggu', hitung.menunggu, 'Menunggu', s.status === 'menunggu', ' kw-angka-tunggu'],
        ['yatim', hitung.yatim, 'RT yatim', s.status === 'yatim', '']
      ];
      ringkas.innerHTML = '<div class="kw-ringkas">' + stat.map(function (x) {
        return '<button type="button" class="kw-stat" data-ringkas="' + x[0] + '" aria-pressed="' + x[3] + '"><b class="' + x[4].trim() + '">' + x[1] + '</b><span>' + x[2] + '</span></button>';
      }).join('') + '</div>';
    }
    $$('[data-saring-w]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.saringW === s.status); });
    var kartu = daftarKartuKelolaWilayah(daftarWilayahAdmin, s.q, s.status, s.bukaSemua);
    if (!kartu.length) {
      var pesan = s.q ? 'Tidak ada wilayah yang cocok dengan "' + e(s.q) + '".'
        : s.status === 'menunggu' ? 'Tidak ada wilayah yang menunggu persetujuan.'
        : s.status === 'aktif' ? 'Tidak ada wilayah berstatus Aktif.'
        : s.status === 'nonaktif' ? 'Tidak ada wilayah berstatus Nonaktif.'
        : s.status === 'yatim' ? 'Tidak ada RT yatim. Semua RT sudah terhubung ke RW.'
        : 'Belum ada wilayah terdaftar.';
      wadah.innerHTML = kosong(pesan, s.q ? 'cari' : 'rumah');
      return;
    }
    var tampil = kartu.slice(0, s.batas);
    var sisa = kartu.length - tampil.length;
    wadah.innerHTML = '<div class="stagger">' + tampil.map(kartuKelolaWilayah).join('') + '</div>' +
      (sisa > 0 ? '<button type="button" class="kw-lagi" data-lagi-w>Tampilkan 10 kesatuan berikutnya (' + sisa + ' lagi)</button>' : '');
    stagger(wadah);
  }
  HAL['kelola-wilayahPasca'] = function () {
    var muat = function () {
      sbRpc('daftar_semua_wilayah', { p_token: tokenSesi() }).then(function (rows) {
        daftarWilayahAdmin = rows || [];
        gambarKelolaWilayah();
        /* Deteksi klaim: wilayah AKTIF yang punya Ketua (admin_rt/
           admin_rw) berstatus menunggu = pengajuan klaim atas wilayah
           yang sudah ada tanpa Ketua (PRD UI 3 langkah 9). Dicek lewat
           daftar_semua_pengurus per wilayah aktif; gagal cek tidak
           menghalangi daftar tampil (tombol klaim hanya tidak muncul). */
        var aktif = daftarWilayahAdmin.filter(function (w) { return w.status === 'aktif'; });
        Promise.all(aktif.map(function (w) {
          return sbRpc('daftar_semua_pengurus', { p_token: tokenSesi(), p_wilayah_id: w.id }).then(function (ps) {
            var k = (ps || []).filter(function (p) { return (p.peran === 'admin_rt' || p.peran === 'admin_rw') && p.status === 'menunggu'; })[0];
            if (k) w._klaim = { nama: k.nama, wa: k.wa || '' };
          }).catch(function () {});
        })).then(function () { gambarKelolaWilayah(); });
      }).catch(function () { aturHtml('daftarKelolaWilayah', '<p>Tidak bisa memuat daftar — periksa internet.</p>'); });
    };
    muat();
    /* T6.1.2: cari + chip + kartu ringkasan. Ganti cari/chip/kartu
       mereset hitungan tampil ke 10 dan lipatan manual, supaya perilaku
       bawaan (semua tertutup / yang cocok terbuka) berlaku lagi. */
    var resetSaringW = function () { saringKelolaWilayah.batas = 10; saringKelolaWilayah.terbuka = {}; gambarKelolaWilayah(); };
    $('#cariKelolaWilayah').addEventListener('input', function () { saringKelolaWilayah.q = this.value; resetSaringW(); });
    $$('[data-saring-w]').forEach(function (b) {
      b.addEventListener('click', function () { saringKelolaWilayah.status = b.dataset.saringW; saringKelolaWilayah.bukaSemua = false; resetSaringW(); });
    });
    $('#ringkasanKelolaWilayah').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ringkas]'); if (!b) return;
      var r = b.dataset.ringkas;
      if (r === 'kesatuan') { saringKelolaWilayah.status = 'semua'; saringKelolaWilayah.bukaSemua = false; }
      else if (r === 'totalrt') { saringKelolaWilayah.status = 'semua'; saringKelolaWilayah.bukaSemua = true; }
      else if (r === 'menunggu') { saringKelolaWilayah.status = 'menunggu'; saringKelolaWilayah.bukaSemua = false; }
      else if (r === 'yatim') { saringKelolaWilayah.status = 'yatim'; saringKelolaWilayah.bukaSemua = false; }
      resetSaringW();
    });
    $('#daftarKelolaWilayah').addEventListener('click', function (ev) {
      var lipat = ev.target.closest('[data-lipat]');
      if (lipat) {
        var idLipat = lipat.dataset.lipat;
        var baru = lipat.getAttribute('aria-expanded') !== 'true';
        saringKelolaWilayah.terbuka[idLipat] = baru;
        lipat.setAttribute('aria-expanded', baru);
        var isiLipat = document.getElementById('kw-isi-' + idLipat);
        if (isiLipat) isiLipat.hidden = !baru;
        var chevLipat = lipat.querySelector('.kw-chev');
        if (chevLipat) chevLipat.textContent = baru ? '▾' : '▸';
        return;
      }
      if (ev.target.closest('[data-lagi-w]')) { saringKelolaWilayah.batas += 10; gambarKelolaWilayah(); return; }
      var b = ev.target.closest('[data-aksi-w]'); if (!b) return;
      var w = daftarWilayahAdmin.filter(function (x) { return x.id === b.dataset.id; })[0]; if (!w) return;
      var aksi = b.dataset.aksiW;
      var ubahStatus = function (jadi, aksiLog, rincian, pesan) {
        sbRpc('ubah_status_wilayah', { p_token: tokenSesi(), p_wilayah_id: w.id, p_status: jadi }).then(function (ok) {
          if (!ok) { toast('Gagal mengubah status wilayah', 'bahaya'); return; }
          segarkanWilayah();
          catatLog(aksiLog, rincian, w.id);
          toast(pesan); muat();
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      };
      /* Setujui (v5): wilayah MENUNGGU disetujui atomik bersama Ketuanya
         lewat RPC setujui_wilayah — PIN sementara + kode Ketua tampil
         sekali. Wilayah NONAKTIF yang diaktifkan lagi tetap lewat
         ubah_status_wilayah seperti dulu. */
      if (aksi === 'setujui') {
        if (w.status === 'menunggu') {
          sbRpc('setujui_wilayah', { p_token: tokenSesi(), p_wilayah_id: w.id }).then(function (rows) {
            var r = (rows || [])[0];
            if (!r) { toast('Gagal menyetujui wilayah', 'bahaya'); return; }
            segarkanWilayah();
            catatLog('setujui_wilayah', 'Menyetujui wilayah: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan, w.id);
            tampilHasilReset({ nama: w.ketua_nama, wa: w.ketua_wa }, r.pin, r.kode);
            muat();
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        } else {
          ubahStatus('aktif', 'aktifkan_wilayah', 'Mengaktifkan wilayah: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan, 'Wilayah diaktifkan lagi');
        }
      }
      if (aksi === 'tolak') {
        konfirmasi('Tolak wilayah ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan + '?', 'Wilayah dan pengajuan Ketuanya dihapus. Pendaftar bisa mendaftar ulang.', 'Tolak', function () {
          sbRpc('tolak_wilayah', { p_token: tokenSesi(), p_wilayah_id: w.id }).then(function (ok) {
            if (!ok) { toast('Gagal menolak wilayah', 'bahaya'); return; }
            segarkanWilayah();
            catatLog('tolak_wilayah', 'Menolak wilayah: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan, w.id);
            toast('Wilayah ditolak dan dihapus'); muat();
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        });
      }
      if (aksi === 'nonaktif') {
        konfirmasi('Nonaktifkan wilayah ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + '?', 'Wilayah tidak tampil lagi di pilih wilayah dan halaman masuk. Pengurus di wilayah ini tidak bisa masuk selama nonaktif.', 'Nonaktifkan', function () {
          ubahStatus('nonaktif', 'nonaktifkan_wilayah', 'Menonaktifkan wilayah: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan, 'Wilayah dinonaktifkan');
        });
      }
      if (aksi === 'klaim') {
        /* Setujui klaim (PRD UI 3 langkah 9 + UI 5): wilayah sudah aktif,
           Ketua menunggu menjadi aktif + PIN sementara + kode pemulihan
           dibuat server (tampil sekali, sama seperti setujui_wilayah). */
        sbRpc('setujui_klaim_wilayah', { p_token: tokenSesi(), p_wilayah_id: w.id }).then(function (rows) {
          var r = (rows || [])[0];
          if (!r) { toast('Gagal menyetujui klaim — mungkin sudah tidak ada klaim menunggu', 'bahaya'); muat(); return; }
          segarkanWilayah();
          catatLog('setujui_klaim_wilayah', 'Menyetujui klaim Ketua: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan + ' — ' + (w._klaim ? w._klaim.nama : ''), w.id);
          tampilHasilReset({ nama: w._klaim ? w._klaim.nama : w.ketua_nama, wa: w._klaim ? w._klaim.wa : w.ketua_wa }, r.pin, r.kode);
          muat();
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      }
      if (aksi === 'ubah') formUbahWilayah(w, function () { segarkanWilayah(); muat(); });
      if (aksi === 'angkat') formAngkatAdmin(w);
    });
  };
  /* --- Daftar Periksa Pencocokan (UI 12, v6): hanya Superadmin.
     Pasangan HAMPIR sama (nomor RW sama, satu kunci beda) dari RPC
     daftar_periksa_cocok. Sistem tidak pernah menghubungkan pasangan
     ini sendiri — Superadmin yang memutuskan: hubungkan (isi
     rw_induk_id lewat hubungkan_rt_yatim) atau abaikan (dicatat di log
     sebagai abaikan_cocok; pasangan yang sudah diabaikan dikecualikan
     server sesudah amendemen T6.7 diterapkan). --- */
  var daftarPeriksa = [];
  var daftarPeriksaAbaikan = {};
  var saringPeriksa = { q: '' };
  HAL['daftar-periksa'] = function () {
    return kepalaHal('Daftar Periksa Pencocokan', 'Pasangan RT–RW yang hampir sama. Hanya Superadmin.', '<a class="btn btn-garis btn-kecil" href="#/panel/kelola-wilayah">' + ik('kiri') + 'Kelola Wilayah</a>') +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariPeriksa">Cari pasangan</label><input id="cariPeriksa" type="search" placeholder="Cari nomor / kelurahan / kecamatan / slug…" value="' + e(saringPeriksa.q) + '"></div></div>' +
      '<div id="daftarPeriksa"><p style="color:var(--redup)">Memuat daftar periksa…</p></div>';
  };
  function kartuPeriksa(p) {
    var bedaKel = String(p.rt_kelurahan || '').toLowerCase() !== String(p.rw_kelurahan || '').toLowerCase();
    var bedaKec = String(p.rt_kecamatan || '').toLowerCase() !== String(p.rw_kecamatan || '').toLowerCase();
    var baris = function (label, nilai, beda) {
      return '<p style="margin:4px 0">' + e(label) + ': ' + (beda ? '<b>' + e(nilai || '—') + '</b> <span class="lencana aksen">beda</span>' : e(nilai || '—')) + '</p>';
    };
    var sisi = function (judul, nomor, kel, kec, kota, prov, status, ketua, bedaKelSisi, bedaKecSisi) {
      return '<div class="kartu" style="box-shadow:none"><div class="baris-aksi" style="margin-bottom:4px"><span class="lencana">' + e(judul) + '</span>' + lencanaStatus(status) + '</div>' +
        '<h3 style="margin:4px 0">' + e(judul) + ' ' + e(nomor) + '</h3>' +
        baris('Kelurahan', kel, bedaKelSisi) + baris('Kecamatan', kec, bedaKecSisi) +
        '<p style="margin:4px 0;color:var(--redup)">' + e([kota, prov].filter(Boolean).join(', ') || 'Kota/provinsi belum diisi') + '</p>' +
        '<p style="margin:4px 0">Ketua: ' + e(ketua || 'Belum diisi') + '</p></div>';
    };
    return '<article class="kartu"><div class="grid grid-2" style="align-items:start">' +
      sisi('RT', p.rt_nomor, p.rt_kelurahan, p.rt_kecamatan, p.rt_kota, p.rt_provinsi, p.rt_status, p.rt_ketua_nama, bedaKel, bedaKec) +
      sisi('RW calon', p.rw_nomor, p.rw_kelurahan, p.rw_kecamatan, p.rw_kota, p.rw_provinsi, p.rw_status, p.rw_ketua_nama, bedaKel, bedaKec) +
      '</div><p style="color:var(--redup);font-size:13px">Nomor RW yang diklaim RT sama, tetapi ejaan kelurahan/kecamatan beda. Periksa ejaan mana yang benar sebelum menghubungkan — sistem tidak menggabung sendiri.</p>' +
      (p.rt_status === 'menunggu' ? '<p style="color:var(--redup);font-size:13px">RT ini masih menunggu: menghubungkan hanya mengisi RW induknya. Persetujuan RT + Ketuanya tetap lewat Kelola Wilayah / Halaman RW sesudahnya.</p>' : '') +
      '<div class="baris-aksi" style="margin-top:12px"><button class="btn btn-kecil" data-periksa="hubungkan" data-rt-id="' + e(p.rt_id) + '" data-rw-id="' + e(p.rw_id) + '">' + ik('cek') + 'Hubungkan RT ke RW ini</button><button class="btn btn-garis btn-kecil" data-periksa="abaikan" data-rt-id="' + e(p.rt_id) + '" data-rw-id="' + e(p.rw_id) + '">Abaikan pasangan ini</button></div></article>';
  }
  function gambarDaftarPeriksa() {
    var wadah = $('#daftarPeriksa'); if (!wadah) return;
    var rows = daftarPeriksa.filter(function (p) { return !daftarPeriksaAbaikan[p.rt_id + '|' + p.rw_id]; });
    if (!rows.length) { wadah.innerHTML = kosong('Tidak ada pasangan yang hampir sama. Pasangan yang persis sama muncul di verifikasi Halaman RW, bukan di sini.', 'cek'); return; }
    var tampil = saringDaftarPeriksa(rows, saringPeriksa.q);
    if (!tampil.length) { wadah.innerHTML = kosong('Tidak ada pasangan yang cocok dengan "' + e(saringPeriksa.q) + '".', 'cari'); return; }
    wadah.innerHTML = '<p style="color:var(--redup)">' + tampil.length + ' pasangan perlu diputuskan. Tiap pasangan menampilkan isian RT dan isian RW calonnya berdampingan.</p><div class="tumpuk stagger">' + tampil.map(kartuPeriksa).join('') + '</div>';
    stagger(wadah);
  }
  HAL['daftar-periksaPasca'] = function () {
    var muat = function () {
      sbRpc('daftar_periksa_cocok', { p_token: tokenSesi() }).then(function (rows) {
        daftarPeriksa = rows || [];
        gambarDaftarPeriksa();
      }).catch(function () { aturHtml('daftarPeriksa', '<p>Tidak bisa memuat daftar periksa — periksa internet.</p>'); });
    };
    muat();
    var cariDp = $('#cariPeriksa');
    if (cariDp) cariDp.addEventListener('input', function () { saringPeriksa.q = this.value; gambarDaftarPeriksa(); });
    $('#daftarPeriksa').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-periksa]'); if (!b) return;
      var rtId = b.dataset.rtId, rwId = b.dataset.rwId;
      var p = daftarPeriksa.filter(function (x) { return x.rt_id === rtId && x.rw_id === rwId; })[0] || {};
      var label = 'RT ' + (p.rt_nomor || '') + ' Kel. ' + (p.rt_kelurahan || '') + ' — RW ' + (p.rw_nomor || '') + ' Kel. ' + (p.rw_kelurahan || '');
      if (b.dataset.periksa === 'hubungkan') {
        konfirmasi('Hubungkan RT ini ke RW calon?', label + '. RW induk RT akan diisi ke RW ini. Status dan PIN RT tidak berubah.', 'Hubungkan', function () {
          sbRpc('hubungkan_rt_yatim', { p_token: tokenSesi(), p_rt_id: rtId, p_rw_id: rwId }).then(function (ok) {
            if (!ok) { toast('Gagal menghubungkan RT', 'bahaya'); return; }
            segarkanWilayah();
            catatLog('hubungkan_rt_yatim', 'Menghubungkan RT yatim RT:' + rtId + ' RW:' + rwId + ' — ' + label, rtId);
            toast('RT dihubungkan ke RW ini');
            muat();
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        });
      } else {
        konfirmasi('Abaikan pasangan ini?', label + '. Pasangan ini tidak akan tampil lagi di Daftar Periksa. RT tetap yatim.', 'Abaikan', function () {
          /* Abaikan permanen lewat log (amendemen T6.7): tulis_log aksi
             abaikan_cocok, rincian memuat id RT + RW dengan format
             "RT:<id> RW:<id> — ..." supaya RPC daftar mengecualikan
             pasangan ini. Kartu disembunyikan sekarang juga. */
          daftarPeriksaAbaikan[rtId + '|' + rwId] = true;
          catatLog('abaikan_cocok', 'Abaikan pasangan hampir sama RT:' + rtId + ' RW:' + rwId + ' — ' + label, rtId);
          toast('Pasangan diabaikan — RT tetap yatim');
          gambarDaftarPeriksa();
        });
      }
    });
  };
  function formUbahWilayah(w, lalu) {
    var rwList = daftarWilayahAdmin.filter(function (x) { return x.jenis === 'rw' && x.id !== w.id; });
    modal('<form id="fUbahWilayah"><div class="modal-kepala"><div><h2 id="modalJudul">Ubah data ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + e(w.nomor) + '</h2><p style="margin:4px 0 0;color:var(--redup)">ID: <span class="mono">' + e(w.id) + '</span></p></div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div>' +
      '<div class="form-grid">' +
      bid('uwNomor', 'Nomor', '<input id="uwNomor" name="nomor" value="' + e(w.nomor) + '" maxlength="3">') +
      bid('uwKel', 'Kelurahan / desa', '<input id="uwKel" name="kelurahan" value="' + e(w.kelurahan) + '">') +
      bid('uwKec', 'Kecamatan', '<input id="uwKec" name="kecamatan" value="' + e(w.kecamatan) + '">') +
      bid('uwKota', 'Kota / kabupaten', '<input id="uwKota" name="kota" value="' + e(w.kota) + '">') +
      bid('uwProv', 'Provinsi', '<input id="uwProv" name="provinsi" value="' + e(w.provinsi) + '">') +
      bid('uwKetua', 'Nama Ketua', '<input id="uwKetua" name="ketua" value="' + e(w.ketua_nama) + '">') +
      bid('uwWa', 'WA Ketua', '<input id="uwWa" name="wa" inputmode="tel" value="' + e(w.ketua_wa) + '">', 'Wajib diisi supaya tombol WA Lupa PIN jalan.') +
      bid('uwEmail', 'Email Ketua', '<input id="uwEmail" name="email" type="email" value="' + e(w.ketua_email) + '">') +
      (w.jenis === 'rt' ? bid('uwRw', 'RW induk', '<select id="uwRw" name="rw"><option value="">— Tidak ada —</option>' + rwList.map(function (x) { return '<option value="' + e(x.id) + '"' + (w.rw_induk_id === x.id ? ' selected' : '') + '>' + e(labelWilayah(x)) + '</option>'; }).join('') + '</select>') : '') + '</div>' +
      '<h3 style="font-size:15px;margin:6px 0 10px">Kartu awal wilayah</h3>' +
      bid('uwNamaLingkungan', 'Nama lingkungan', '<input id="uwNamaLingkungan" name="namaLingkungan" maxlength="80" value="' + e(w.nama_lingkungan || '') + '">', 'Kosong = tampil nomor RT/RW.') +
      bid('uwDeskripsi', 'Deskripsi', '<textarea id="uwDeskripsi" name="deskripsi" maxlength="500" rows="3">' + e(w.deskripsi || '') + '</textarea>', 'Kosong = kalimat bawaan.') +
      htmlPilihGambar('uwGambar', w.gambar_url || '') +
      '<p id="galatUbahW" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
      '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit" id="simpanUbahW">' + ik('cek') + 'Simpan</button></div></form>', function (m) {
      var selRw = $('#uwRw', m);
      if (selRw) { pasangPencarianSelect(selRw); catatOpsiPenuh(selRw); }
      pasangPilihGambar('uwGambar');
      var abaikanGambarBaru = false;
      $('#fUbahWilayah', m).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target;
        var galatEl = $('#galatUbahW', m), tombolEl = $('#simpanUbahW', m);
        if (!/^\d{1,3}$/.test(f.nomor.value.trim()) || !f.kelurahan.value.trim() || !f.ketua.value.trim()) { galatEl.textContent = 'Nomor, kelurahan, dan nama Ketua wajib diisi.'; return; }
        galatEl.textContent = '';
        var namaBaru = f.namaLingkungan.value.trim(), deskripsiBaru = f.deskripsi.value.trim();
        var kartuBerubah = namaBaru !== (w.nama_lingkungan || '') || deskripsiBaru !== (w.deskripsi || '');
        var simpanUbah = function (gambarUrl) {
          if (gambarUrl !== (w.gambar_url || '')) kartuBerubah = true;
          if (tombolEl) tombolEl.disabled = true;
          var paramDasar = {
            p_token: tokenSesi(), p_wilayah_id: w.id, p_nomor: f.nomor.value.trim(), p_kelurahan: f.kelurahan.value.trim(),
            p_kecamatan: f.kecamatan.value.trim(), p_kota: f.kota.value.trim(), p_provinsi: f.provinsi.value.trim(),
            p_ketua_nama: f.ketua.value.trim(), p_ketua_wa: waNomor(f.wa.value), p_ketua_email: f.email.value.trim(),
            p_kode_verifikasi: '', p_rw_induk_id: f.rw ? f.rw.value : ''
          };
          var paramBaru = Object.assign({}, paramDasar, { p_nama_lingkungan: namaBaru, p_deskripsi: deskripsiBaru, p_gambar_url: gambarUrl });
          var selesaiOk = function () {
            catatLog('ubah_wilayah', 'Ubah data wilayah: ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ' Kel. ' + w.kelurahan, w.id);
            tutupModal(); toast('Data wilayah disimpan'); if (lalu) lalu();
          };
          sbRpc('ubah_wilayah', paramBaru).then(function (ok) {
            if (tombolEl) tombolEl.disabled = false;
            if (!ok) { galatEl.textContent = 'Gagal menyimpan perubahan.'; return; }
            selesaiOk();
          }).catch(function (x) {
            if (tombolEl) tombolEl.disabled = false;
            var pesan = (x && x.message) || '';
            /* Server lama (12 param): ulangi tanpa param kartu HANYA
               bila kartu tidak diubah; bila diubah, berhenti dengan
               pesan jelas supaya perubahan kartu tidak hilang diam-diam. */
            if (/could not find the function|function .* does not exist|pgrst202|schema cache/i.test(pesan)) {
              if (kartuBerubah) { galatEl.textContent = 'Server belum diperbarui untuk kartu awal. Perubahan belum tersimpan — coba lagi sesudah pembaruan server.'; return; }
              sbRpc('ubah_wilayah', paramDasar).then(function (ok2) {
                if (!ok2) { galatEl.textContent = 'Gagal menyimpan perubahan.'; return; }
                selesaiOk();
              }).catch(function () { galatEl.textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
              return;
            }
            galatEl.textContent = 'Tidak bisa terhubung ke server. Coba lagi.';
          });
        };
        var kompresU = kompresDariInput('uwGambar');
        if (kompresU && kompresU.blob && !abaikanGambarBaru) {
          if (tombolEl) tombolEl.disabled = true;
          unggahGambarWilayah(w.slug || w.id, kompresU.blob).then(function (url) {
            simpanUbah(url);
          }).catch(function (x) {
            if (tombolEl) tombolEl.disabled = false;
            /* Di dalam modal, konfirmasi() akan mengganti isi modal dan
               menghancurkan formulir — jadi tawarkan lewat pesan: tekan
               Simpan sekali lagi untuk menyimpan tanpa mengganti gambar. */
            abaikanGambarBaru = true;
            galatEl.textContent = ((x && x.message) || 'Gambar tidak bisa diunggah.') + ' Tekan Simpan sekali lagi untuk menyimpan tanpa mengganti gambar.';
          });
        } else {
          simpanUbah(w.gambar_url || '');
        }
      });
    });
  }
  function formAngkatAdmin(w, lalu) {
    modal('<div class="modal-kepala"><div><h2 id="modalJudul">Angkat Admin — ' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + e(w.nomor) + '</h2><p style="margin:4px 0 0;color:var(--redup)">Memuat pengurus wilayah ini…</p></div><button type="button" class="ikon-btn" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><div id="isiAngkat"></div>', function (m) {
      sbRpc('daftar_semua_pengurus', { p_token: tokenSesi(), p_wilayah_id: w.id }).then(function (rows) {
        rows = (rows || []).filter(function (p) { return p.status === 'aktif'; });
        var wadah = $('#isiAngkat', m);
        if (!wadah) return;
        var peranDefault = w.jenis === 'rw' ? 'admin_rw' : 'admin_rt';
        wadah.innerHTML = '<form id="fAngkat"><div class="form-grid">' +
          bid('aaNama', 'Pengurus', '<select id="aaNama" name="pengurus">' + rows.map(function (p) { return '<option value="' + p.id + '">' + e(p.nama) + ' — ' + e(p.jabatan) + ' (' + e(p.peran) + ')</option>'; }).join('') + '</select>') +
          bid('aaPeran', 'Diangkat sebagai', '<select id="aaPeran" name="peran"><option value="admin_rt"' + (peranDefault === 'admin_rt' ? ' selected' : '') + '>Admin RT</option><option value="admin_rw"' + (peranDefault === 'admin_rw' ? ' selected' : '') + '>Admin RW</option></select>') + '</div>' +
          '<p id="galatAngkat" role="alert" style="color:var(--bahaya);font-weight:700;margin:0 0 12px"></p>' +
          '<div class="modal-kaki"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn" type="submit">' + ik('cek') + 'Angkat Admin</button></div></form>';
        $('#fAngkat', m).addEventListener('submit', function (ev) {
          ev.preventDefault();
          var id = $('#aaNama', m).value, peran = $('#aaPeran', m).value;
          var p = rows.filter(function (x) { return x.id === id; })[0];
          sbRpc('ubah_pengurus', { p_token: tokenSesi(), p_pengurus_id: id, p_jabatan: p.jabatan, p_peran: peran, p_status: 'aktif' }).then(function (ok) {
            if (!ok) { $('#galatAngkat', m).textContent = 'Gagal mengangkat admin.'; return; }
            catatLog('angkat_admin', 'Angkat admin: ' + p.nama + ' -> ' + peran + ' (' + (w.jenis === 'rw' ? 'RW ' : 'RT ') + w.nomor + ')', w.id);
            tutupModal(); toast(p.nama + ' diangkat jadi ' + (peran === 'admin_rw' ? 'Admin RW' : 'Admin RT')); if (lalu) lalu();
          }).catch(function () { $('#galatAngkat', m).textContent = 'Tidak bisa terhubung ke server. Coba lagi.'; });
        });
      }).catch(function () { var wadah = $('#isiAngkat', m); if (wadah) wadah.innerHTML = '<p>Tidak bisa memuat pengurus — periksa internet.</p>'; });
    });
  }

  /* --- Halaman RW (UI 6): route publik #/rw/<slug> + menu panel admin_rw. --- */
  function rwIdDariSesi() {
    var s = sesi(); if (!s) return null;
    var w = cariWilayah(s.wilayah_id);
    if (w && w.jenis === 'rw') return w.id;
    if (w && w.rw_induk_id) return w.rw_induk_id;
    return null;
  }
  function rtLokal(w) { return w && w.jenis === 'rt' && w.nomor === D.pengaturan.rt && w.kelurahan === D.pengaturan.kelurahan; }
  /* Slug publik -> baris wilayah (PRD 7A): cocokkan slug ATAU id lama
     (grandfather rw13-pagelaran: slug = id). Dipakai halamanRW supaya
     route #/rw/<slug> dan id sesi panel sama-sama jalan. */
  function cariWilayahDariSlug(slug) {
    if (!slug) return undefined;
    return (daftarWilayah || []).filter(function (w) { return w.slug === slug || w.id === slug; })[0];
  }
  /* Terjemahkan slug route ke id internal: RPC wilayah_dari_slug lebih
     dulu (slug -> baris aktif); bila RPC belum live di server (migrasi
     v6 belum diterapkan) atau kosong, pakai daftar wilayah aktif yang
     sudah dimuat. Mengembalikan id, atau slug asal bila tidak ketemu
     (halamanRW yang menampilkan "tidak ditemukan"). */
  function selesaikanSlugRw(slug) {
    var dariDaftar = function () { var w = cariWilayahDariSlug(slug); return w ? w.id : slug; };
    if (!slug) return Promise.resolve(slug);
    return sbRpc('wilayah_dari_slug', { p_slug: slug }).then(function (rows) {
      return (rows && rows[0] && rows[0].id) || dariDaftar();
    }).catch(function () { return dariDaftar(); });
  }
  /* RT yatim aktif yang hubungannya ditolak Ketua RW: disembunyikan dari
     daftar verifikasi sekarang juga. Penolakan permanen lewat log
     tolak_hubungan (amendemen T6.7) — sesudah amendemen diterapkan ke
     server, RPC daftar_rt_menunggu_rw mengecualikan pasangan itu walau
     halaman dimuat ulang. RT tetap yatim di server. */
  var rtTolakHubungan = {};
  /* T6.1.3: satu kotak cari Halaman RW menyaring kartu RT + daftar
     verifikasi. Nilai cari disimpan di saringRw supaya tetap ada saat
     halaman digambar ulang (muatUlangHalamanRW). */
  var saringRw = { q: '' };
  function htmlKartuRtRw(rwId) {
    var rtList = (daftarWilayah || []).filter(function (w) { return w.jenis === 'rt' && w.rw_induk_id === rwId; });
    var tampil = saringDaftarRt(rtList, saringRw.q);
    if (!tampil.length) return kosong(saringRw.q ? 'Tidak ada RT yang cocok dengan "' + e(saringRw.q) + '".' : 'Belum ada RT aktif di bawah RW ini.', saringRw.q ? 'cari' : 'rumah');
    return '<div class="grid grid-2 stagger" style="align-items:start">' + tampil.map(function (w) {
      var lokal = rtLokal(w);
      /* Pengumuman/agenda per RT belum ada di Supabase (info masih
         localStorage satu RT): tampilkan dari data lokal HANYA untuk RT
         yang datanya memang dimuat di perangkat ini; RT lain tampilkan
         keterangan jujur, bukan data RT lain. */
      var infoHtml;
      if (lokal) {
        var peng = pengumumanUrut().slice(0, 2), ag = infoDatang().slice(0, 1);
        var ikonKecil = function (n) { return ik(n).replace('<svg', '<svg width="16" height="16" style="vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"'); };
        infoHtml = (peng.length ? peng.map(function (i) { return '<p style="margin:4px 0">' + ikonKecil('info') + ' ' + e(i.judul) + '</p>'; }).join('') : '<p style="color:var(--redup)">Belum ada pengumuman.</p>') +
          (ag.length ? '<p style="margin:4px 0">' + ikonKecil('kalender') + ' ' + e(ag[0].judul) + ' · ' + tglPanjang(ag[0].tgl) + '</p>' : '');
      } else {
        infoHtml = '<p style="color:var(--redup)">Pengumuman &amp; agenda RT ini belum ditampilkan di web ini.</p>';
      }
      return '<article class="kartu info-kartu"><div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px"><span class="lencana">RT</span></div>' +
        '<h3>RT ' + e(w.nomor) + ' — Kel. ' + e(w.kelurahan) + '</h3><p>Ketua: ' + e(w.ketua_nama || 'Belum diisi') + '</p>' + infoHtml +
        '<div class="baris-aksi" style="margin-top:12px">' + (lokal ? '<a class="btn btn-garis btn-kecil" href="#/?slug=' + encodeURIComponent(w.slug) + '">Buka halaman RT</a>' : '') + '</div></div></article>';
    }).join('') + '</div>';
  }
  function halamanRW(rwIdAtauSlug) {
    var rw = cariWilayahDariSlug(rwIdAtauSlug) || cariWilayah(rwIdAtauSlug);
    if (!rw) return kepalaHal('Halaman RW', 'RW tidak ditemukan atau belum aktif.') + kosong('Periksa kembali tautan halaman RW.', 'cari');
    var rwId = rw.id;
    var rtList = (daftarWilayah || []).filter(function (w) { return w.jenis === 'rt' && w.rw_induk_id === rwId; });
    /* Kartu awal RW (T6.1.4): judul/nama/deskripsi/gambar dari kolom
       wilayah RW bila terisi; kosong = tampilan seperti sebelumnya
       (judul "RW 13 — Kel. …", tanpa gambar). Daftar RT + verifikasi
       di bawah tidak berubah. */
    var kartuRw = petaKartuAwal(rw, null, { rt: '', rw: rw.nomor || '', kelurahan: rw.kelurahan || '', kecamatan: rw.kecamatan || '', slogan: '', gambar: '' });
    var judulRw = teksKartu(rw.nama_lingkungan) ? e(kartuRw.nama) : 'RW ' + e(rw.nomor) + ' — Kel. ' + e(rw.kelurahan);
    var subRw = 'Ketua RW: ' + e(rw.ketua_nama || 'Belum diisi') + ' · ' + e([rw.kecamatan, rw.kota, rw.provinsi].filter(Boolean).join(', ')) + (rw.slug ? ' · #/rw/' + e(rw.slug) : '');
    var kartuAwalRw = (kartuRw.gambarDariServer || kartuRw.deskripsiDariServer)
      ? '<section class="kartu kartu-awal-rw">' +
        (kartuRw.gambarDariServer ? '<img class="rw-gambar" src="' + e(kartuRw.gambarUrl) + '" alt="Foto lingkungan ' + e(kartuRw.nama) + '" onerror="this.remove()">' : '') +
        (kartuRw.deskripsiDariServer ? '<p>' + e(kartuRw.deskripsi) + '</p>' : '') + '</section>'
      : '';
    return kepalaHal(judulRw, subRw) + kartuAwalRw +
      '<div class="alat"><div class="cari">' + ik('cari') + '<label class="sr" for="cariRtRw">Cari RT</label><input id="cariRtRw" type="search" placeholder="Cari nomor RT / slug / nama Ketua RT…" value="' + e(saringRw.q) + '"></div></div>' +
      '<section><h2 style="font-size:18px;margin-bottom:12px">RT di bawah RW ini <span class="lencana netral">' + rtList.length + '</span></h2><div id="daftarRtRw">' + htmlKartuRtRw(rwId) + '</div></section>' +
      '<div id="verifikasiRw"></div>';
  }
  function gambarVerifikasiRw(rwIdAtauSlug) {
    var wadah = $('#verifikasiRw'); if (!wadah) return;
    var s = sesi();
    if (!s || (s.peran !== 'admin_rw' && s.peran !== 'superadmin')) { wadah.innerHTML = ''; return; }
    /* Route publik membawa slug; daftar verifikasi butuh id internal. */
    var rwBaris = cariWilayahDariSlug(rwIdAtauSlug) || cariWilayah(rwIdAtauSlug);
    var rwId = rwBaris ? rwBaris.id : rwIdAtauSlug;
    if (s.peran === 'admin_rw' && s.wilayah_id !== rwId) { wadah.innerHTML = ''; return; }
    sbRpc('daftar_rt_menunggu_rw', { p_token: tokenSesi(), p_rw_id: rwId }).then(function (rows) {
      if (!wadah || !document.contains(wadah)) return;
      /* RPC v6 memuat RT menunggu + RT yatim aktif yang kuncinya persis
         sama (status membedakan jalur tombol). Hubungan yang ditolak di
         sesi ini disembunyikan (lihat rtTolakHubungan). */
      rows = (rows || []).filter(function (r) { return !rtTolakHubungan[r.id]; });
      rtMenungguRw = rows;
      gambarBarisVerifikasiRw(wadah, rwBaris);
    }).catch(function () { if (wadah && document.contains(wadah)) wadah.innerHTML = '<p>Tidak bisa memuat daftar verifikasi — periksa internet.</p>'; });
  }
  /* Gambar daftar verifikasi dari baris yang SUDAH dimuat (rtMenungguRw),
     tersaring kata cari Halaman RW — mengetik tidak memanggil server lagi. */
  function gambarBarisVerifikasiRw(wadah, rwBaris) {
      var rows = rtMenungguRw || [];
      var tampil = saringDaftarRt(rows, saringRw.q);
      var lokasiRw = rwBaris ? [rwBaris.kecamatan, rwBaris.kota, rwBaris.provinsi].filter(Boolean).join(', ') : '';
      wadah.innerHTML = '<section class="kartu" style="margin-top:16px"><h2>Verifikasi RT <span class="lencana netral">' + tampil.length + '</span></h2>' +
        '<p style="color:var(--redup)">RT yang mengaku di bawah RW ini: yang masih menunggu persetujuan, dan RT yatim yang sudah aktif tetapi belum terhubung. Verifikasi hanya memastikan Ketua RT-nya memang benar orangnya; isi RT sesudah itu tanggung jawab RT masing-masing.' + (lokasiRw ? ' RW ini: ' + e(lokasiRw) + ' — bandingkan dengan kota/provinsi tiap RT di bawah sebelum mengonfirmasi.' : '') + '</p>' +
        (tampil.length ? '<div class="tumpuk">' + tampil.map(function (r) {
          var aktif = r.status === 'aktif';
          var lokasi = [r.kecamatan ? 'Kec. ' + r.kecamatan : '', r.kota || '', r.provinsi || ''].filter(Boolean).join(', ');
          var tombol = aktif
            ? '<button class="btn btn-kecil" data-verifikasi="hubungkan" data-rt-id="' + e(r.id) + '">' + ik('cek') + 'Hubungkan</button><button class="btn btn-hapus btn-kecil" data-verifikasi="tolak-hubungan" data-rt-id="' + e(r.id) + '">Tolak hubungan</button>'
            : '<button class="btn btn-kecil" data-verifikasi="ya" data-rt-id="' + e(r.id) + '">' + ik('cek') + 'Konfirmasi</button><button class="btn btn-hapus btn-kecil" data-verifikasi="tidak" data-rt-id="' + e(r.id) + '">Tolak</button>';
          return '<article class="kartu info-kartu"><div style="flex:1;min-width:0"><div class="baris-aksi" style="margin-bottom:4px"><span class="lencana">' + (aktif ? 'Sudah aktif, belum terhubung' : 'Menunggu persetujuan') + '</span></div><h3>RT ' + e(r.nomor) + ' — Kel. ' + e(r.kelurahan) + '</h3>' +
            (lokasi ? '<p style="color:var(--redup)">' + e(lokasi) + '</p>' : '') +
            '<p>Ketua: ' + e(r.ketua_nama || 'Belum diisi') + (r.ketua_wa ? ' · WA ' + e(r.ketua_wa) : '') + (r.ketua_email ? ' · ' + e(r.ketua_email) : '') + '</p>' +
            (aktif ? '<p style="color:var(--redup);font-size:13px">RT ini sudah aktif. Menghubungkan hanya mengisi RW induknya — tanpa PIN baru, status dan data RT tidak berubah.</p>' : '') +
            '<div class="baris-aksi" style="margin-top:12px">' + tombol + '</div></div></article>';
        }).join('') + '</div>' : kosong(rows.length && saringRw.q ? 'Tidak ada RT verifikasi yang cocok dengan "' + e(saringRw.q) + '".' : 'Tidak ada RT yang menunggu verifikasi atau belum terhubung.', rows.length && saringRw.q ? 'cari' : 'cek')) + '</section>';
  }
  function pasangVerifikasiRw(rwIdAtauSlug) {
    gambarVerifikasiRw(rwIdAtauSlug);
    var wadah = $('#verifikasiRw'); if (!wadah) return;
    var rwBaris = cariWilayahDariSlug(rwIdAtauSlug) || cariWilayah(rwIdAtauSlug);
    var rwId = rwBaris ? rwBaris.id : rwIdAtauSlug;
    var cariRt = $('#cariRtRw');
    if (cariRt) cariRt.addEventListener('input', function () {
      saringRw.q = this.value;
      var daftarRt = $('#daftarRtRw');
      if (daftarRt) { daftarRt.innerHTML = htmlKartuRtRw(rwId); stagger(daftarRt); }
      /* Daftar verifikasi hanya untuk admin_rw/superadmin: gambar ulang
         dari baris termuat hanya bila bagiannya memang sudah terisi. */
      if (wadah.innerHTML) gambarBarisVerifikasiRw(wadah, rwBaris);
    });
    wadah.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-verifikasi]'); if (!b) return;
      var id = b.dataset.rtId;
      var r = rtMenungguRw.filter(function (x) { return x.id === id; })[0] || {};
      var labelRt = 'RT ' + (r.nomor || '') + ' Kel. ' + (r.kelurahan || '');
      var aksi = b.dataset.verifikasi;
      if (aksi === 'hubungkan') {
        /* RT yatim yang sudah aktif (PRD UI 6 + Skenario B): hubungkan
           saja lewat hubungkan_rt_yatim — rw_induk_id diisi, tanpa PIN
           baru, tanpa mengubah status/PIN RT. */
        sbRpc('hubungkan_rt_yatim', { p_token: tokenSesi(), p_rt_id: id, p_rw_id: rwId }).then(function (ok) {
          if (!ok) { toast('Gagal menghubungkan RT', 'bahaya'); return; }
          segarkanWilayah();
          catatLog('hubungkan_rt_yatim', 'Menghubungkan RT yatim: ' + labelRt, id);
          toast('RT dihubungkan ke RW ini');
          muatUlangHalamanRW(rwId);
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      } else if (aksi === 'tolak-hubungan') {
        /* Tolak RT yatim aktif = hanya menolak hubungan (PRD UI 6):
           RT tetap aktif sebagai yatim, tidak dihapus, jadi TIDAK lewat
           tolak_wilayah. Penolakan permanen lewat log (amendemen T6.7):
           tulis_log aksi tolak_hubungan, rincian memuat id RT + RW
           dengan format "RT:<id> RW:<id> — ..." supaya RPC daftar
           mengecualikan pasangan ini. Log ditulis ke wilayah RW sesi
           (target rwId) — target RT yatim akan ditolak _boleh_wilayah
           karena rw_induk_id-nya masih NULL. Kartu disembunyikan
           sekarang juga lewat rtTolakHubungan. */
        konfirmasi('Tolak hubungan RT ini?', 'RT tetap aktif sebagai RT yatim dan tidak dihapus. Hubungan ke RW ini saja yang ditolak.', 'Tolak hubungan', function () {
          rtTolakHubungan[id] = true;
          catatLog('tolak_hubungan', 'Tolak hubungan RT yatim RT:' + id + ' RW:' + rwId + ' — ' + labelRt, rwId);
          toast('Hubungan ditolak — RT tetap yatim');
          gambarVerifikasiRw(rwId);
        });
      } else if (aksi === 'ya') {
        /* Konfirmasi RT menunggu (v5/v6): atomik lewat setujui_wilayah —
           PIN sementara + kode Ketua tampil sekali lewat
           tampilHasilReset. Untuk RT yatim menunggu, server mengisi
           rw_induk_id ke RW sesi saat disetujui Ketua RW. */
        sbRpc('setujui_wilayah', { p_token: tokenSesi(), p_wilayah_id: id }).then(function (rows) {
          var hasil = (rows || [])[0];
          if (!hasil) { toast('Gagal mengonfirmasi RT', 'bahaya'); return; }
          segarkanWilayah();
          catatLog('setujui_wilayah', 'Menyetujui wilayah: ' + labelRt, id);
          tampilHasilReset({ nama: r.ketua_nama, wa: r.ketua_wa }, hasil.pin, hasil.kode);
          toast('RT dikonfirmasi — sudah aktif');
          muatUlangHalamanRW(rwId);
        }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
      } else {
        konfirmasi('Tolak RT ini?', 'Wilayah dan pengajuan Ketuanya dihapus. Pendaftar bisa mendaftar ulang.', 'Tolak', function () {
          sbRpc('tolak_wilayah', { p_token: tokenSesi(), p_wilayah_id: id }).then(function (ok) {
            if (!ok) { toast('Gagal menolak RT', 'bahaya'); return; }
            segarkanWilayah();
            catatLog('tolak_wilayah', 'Menolak wilayah: ' + labelRt, id);
            toast('RT ditolak dan dihapus');
            muatUlangHalamanRW(rwId);
          }).catch(function () { toast('Tidak bisa terhubung ke server', 'bahaya'); });
        });
      }
    });
  }
  function muatUlangHalamanRW(rwId) {
    var h = $('#halRw'); if (!h) return;
    muatWilayah().then(function () { h.innerHTML = halamanRW(rwId); pasangVerifikasiRw(rwId); })
      .catch(function () { h.innerHTML = '<p>Tidak bisa memuat halaman RW — periksa internet.</p>'; });
  }
  HAL.rw = function () {
    var rwId = rwIdDariSesi();
    /* F9: RT tanpa rw_induk_id (kondisi seed RT 07 — RW 13 belum terdaftar):
       katakan jujur + beri jalan keluar, jangan hanya "belum terhubung". */
    if (!rwId) return kepalaHal('Halaman RW', 'RT ini belum punya RW induk di web ini.') + '<p style="color:var(--redup)">RW induk RT ini belum terdaftar, jadi belum ada kartu RT yang bisa ditampilkan di sini. Daftarkan dulu RW-nya, sesudah disetujui halaman ini akan menampilkan RT-RT di bawah RW itu.</p><div class="baris-aksi" style="margin-top:12px"><a class="btn" href="#/daftar-wilayah">' + ik('tambah') + 'Daftarkan RW</a></div>';
    return '<div id="halRw">' + (daftarWilayah ? halamanRW(rwId) : '<p style="color:var(--redup)">Memuat halaman RW…</p>') + '</div>';
  };
  HAL.rwPasca = function () {
    var rwId = rwIdDariSesi(); if (!rwId) return;
    var isi = function () { var h = $('#halRw'); if (h) { h.innerHTML = halamanRW(rwId); pasangVerifikasiRw(rwId); } };
    if (daftarWilayah) isi();
    else muatWilayah().then(isi).catch(function () { var h = $('#halRw'); if (h) h.innerHTML = '<p>Tidak bisa memuat halaman RW — periksa internet.</p>'; });
  };
  /* Route publik kesatuan: arg adalah SLUG (#/rw/<slug>), bukan id.
     Slug diterjemahkan ke id lewat wilayah_dari_slug di Pasca;
     id lama (grandfather) tetap jalan sebagai fallback. */
  HALPUB['rw-publik'] = function (slug) {
    if (!slug) return kartuAuth('Halaman RW', 'Tautan halaman RW tidak lengkap.', '<p style="color:var(--redup)">Buka halaman RW dari tautan lengkap, contoh: #/rw/&lt;slug-rw&gt;.</p>');
    return '<div id="halRw">' + (daftarWilayah && cariWilayahDariSlug(slug) ? halamanRW(slug) : '<p style="color:var(--redup)">Memuat halaman RW…</p>') + '</div>';
  };
  HALPUB['rw-publikPasca'] = function (slug) {
    if (!slug) return;
    var gagal = function () { var h = $('#halRw'); if (h) h.innerHTML = '<p>Tidak bisa memuat halaman RW — periksa internet.</p>'; };
    muatWilayah().then(function () {
      return selesaikanSlugRw(slug);
    }).then(function (rwId) {
      var h = $('#halRw'); if (!h) return;
      h.innerHTML = halamanRW(rwId);
      pasangVerifikasiRw(rwId);
    }).catch(gagal);
  };

  /* --- Log Histori (UI 11): Admin RT (wilayahnya) + Superadmin (semua).
     RW dan warga TIDAK bisa lihat — gating menu + RPC baca_log. --- */
  var saringLog = { q: '' }, logRows = [];
  HAL.log = function () {
    var s = sesi() || {};
    var cariIsi = '<div class="cari">' + ik('cari') + '<label class="sr" for="cariLog">Cari isi log</label><input id="cariLog" type="search" placeholder="Cari pelaku / aksi / rincian…" value="' + e(saringLog.q) + '"></div>';
    var filter = s.peran === 'superadmin'
      ? '<div class="alat">' + cariIsi + '<div class="cari">' + ik('cari') + '<label class="sr" for="saringLogWilayah">Saring wilayah</label><select id="saringLogWilayah" style="padding-left:12px"><option value="">Semua wilayah</option></select></div></div>'
      : '<div class="alat">' + cariIsi + '</div>';
    return kepalaHal('Log Histori', s.peran === 'superadmin' ? 'Semua wilayah' : 'Wilayah: ' + e(labelWilayahSesi())) + filter +
      '<div id="daftarLog"><p style="color:var(--redup)">Memuat log…</p></div>' +
      '<p style="color:var(--redup);font-size:13px">Log dibatasi per wilayah berdasarkan token sesi Anda (peran + wilayah diambil server dari sesi, bukan dari browser).</p>';
  };
  /* Gambar tabel log dari baris yang SUDAH dimuat (logRows), tersaring
     kata cari — mengetik tidak memanggil server lagi. Saring wilayah
     (superadmin) tetap lewat muat() seperti sebelumnya. */
  function gambarLog() {
    var s = sesi() || {};
    var wadah = $('#daftarLog'); if (!wadah) return;
    if (!logRows.length) { wadah.innerHTML = kosong('Belum ada log untuk wilayah ini.', 'jam'); return; }
    var tampil = saringDaftarLog(logRows, saringLog.q);
    if (!tampil.length) { wadah.innerHTML = kosong('Tidak ada log yang cocok dengan "' + e(saringLog.q) + '".', 'cari'); return; }
    wadah.innerHTML = '<div class="tabel-wadah"><table><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Rincian</th>' + (s.peran === 'superadmin' ? '<th>Wilayah</th>' : '') + '</tr></thead><tbody>' +
      tampil.map(function (l) {
        return '<tr><td style="white-space:nowrap">' + e(fmtWaktu(l.waktu)) + '</td><td><b>' + e(l.pelaku_nama || '-') + '</b><br><small style="color:var(--redup)">' + e(l.pelaku_peran || '') + '</small></td><td><span class="mono">' + e(l.aksi) + '</span></td><td style="white-space:normal;min-width:180px">' + e(l.rincian || '') + '</td>' + (s.peran === 'superadmin' ? '<td class="mono">' + e(l.wilayah_id || '') + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  HAL.logPasca = function () {
    var s = sesi(); if (!s) return;
    var cariLg = $('#cariLog');
    if (cariLg) cariLg.addEventListener('input', function () { saringLog.q = this.value; gambarLog(); });
    var muat = function (wilayahId) {
      sbRpc('baca_log', { p_token: tokenSesi(), p_wilayah_id: (wilayahId == null ? '' : wilayahId) }).then(function (rows) {
        logRows = rows || [];
        gambarLog();
      }).catch(function () { var w = $('#daftarLog'); if (w) w.innerHTML = '<p>Tidak bisa memuat log — periksa internet.</p>'; });
    };
    if (s.peran === 'superadmin') {
      sbRpc('daftar_semua_wilayah', { p_token: tokenSesi() }).then(function (rows) {
        var sel = $('#saringLogWilayah'); if (!sel) return;
        (rows || []).forEach(function (w) {
          var o = document.createElement('option'); o.value = w.id; o.textContent = labelWilayah(w) + ' (' + w.status + ')'; sel.appendChild(o);
        });
        pasangPencarianSelect(sel);
        catatOpsiPenuh(sel);
        sel.addEventListener('change', function () { muat(this.value); });
      }).catch(function () {});
      muat('');
    } else {
      muat(s.wilayah_id);
    }
  };

  /* ========== 7. Modal, konfirmasi, toast ========== */
  var modalEl = $('#modal'), fokusSebelum = null;
  function modal(html, pasang) {
    var buka = function () {
      fokusSebelum = document.activeElement;
      $('#modalIsi').innerHTML = html;
      modalEl.classList.remove('tutup');
      if (!modalEl.open) modalEl.showModal();
      $$('[data-tutup]', modalEl).forEach(function (b) { b.addEventListener('click', function () { tutupModal(); }); });
      if (pasang) pasang(modalEl);
      tandaiBagian(modalEl);
      var f = $('input:not([type=hidden]):not(.sr),select,textarea', modalEl) || $('.btn,[data-tutup]', modalEl); if (f) f.focus();
    };
    if (modalEl.open) tutupModal(buka); else buka();
  }
  function tutupModal(lalu) {
    if (!modalEl.open) { if (lalu) lalu(); return; }
    var selesai = function () { modalEl.classList.remove('tutup'); modalEl.close(); if (fokusSebelum && document.contains(fokusSebelum) && !lalu) fokusSebelum.focus(); if (lalu) lalu(); };
    if (RM.matches) return selesai();
    modalEl.classList.add('tutup'); setTimeout(selesai, 200);
  }
  modalEl.addEventListener('cancel', function (ev) { ev.preventDefault(); tutupModal(); });
  modalEl.addEventListener('click', function (ev) { if (ev.target === modalEl) tutupModal(); });
  function konfirmasi(judul, isi, tombol, ok, bukanBahaya) {
    modal('<div class="modal-kepala"><h2 id="modalJudul">' + e(judul) + '</h2></div><p style="margin:0;color:var(--redup)">' + e(isi) + '</p><div class="modal-kaki"><button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (bukanBahaya ? '' : 'btn-hapus') + '" data-ya>' + e(tombol) + '</button></div>', function (m) {
      $('[data-ya]', m).addEventListener('click', function () { tutupModal(ok); });
    });
  }
  function toast(teks, jenis) {
    var t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = ik(jenis === 'bahaya' ? 'tutup' : 'cek') + '<span>' + e(teks) + '</span>';
    if (jenis === 'bahaya') t.style.background = 'var(--bahaya)';
    $('#toast').appendChild(t);
    setTimeout(function () { t.classList.add('pergi'); setTimeout(function () { t.remove(); }, RM.matches ? 0 : 260); }, 2800);
  }
  function salin(teks, pesan) {
    var jadi = function () { toast(pesan); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(jadi, cadangan); else cadangan();
    function cadangan() { var a = document.createElement('textarea'); a.value = teks; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); jadi(); } catch (x) { toast('Gagal menyalin', 'bahaya'); } a.remove(); }
  }
  /* ========== 8. CSV & berkas ========== */
  function csvSel(v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function keCSV(baris) { return '﻿' + baris.map(function (r) { return r.map(csvSel).join(','); }).join('\r\n'); }
  function bacaCSV(teks) {
    teks = teks.replace(/^﻿/, ''); var pemisah = (teks.split('\n')[0].match(/;/g) || []).length > (teks.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    var hasil = [], baris = [], sel = '', kutip = false;
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (kutip) { if (c === '"') { if (teks[i + 1] === '"') { sel += '"'; i++; } else kutip = false; } else sel += c; }
      else if (c === '"') kutip = true; else if (c === pemisah) { baris.push(sel); sel = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; baris.push(sel); hasil.push(baris); baris = []; sel = ''; }
      else sel += c;
    }
    if (sel || baris.length) { baris.push(sel); hasil.push(baris); }
    return hasil.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  }
  function unduh(nama, isi, tipe) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function bacaBerkas(input, lalu) { var f = input.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { lalu(String(r.result)); input.value = ''; }; r.readAsText(f); }
  var KOLOM_WARGA = ['no_kk', 'alamat', 'status', 'wa', 'nama', 'nik', 'hubungan', 'jk', 'tempat_lahir', 'tgl_lahir', 'agama', 'status_kawin', 'pekerjaan'];
  /* T7.5 (RT-8, PRD 8A/8C, Q8 terkunci): ekspor kas lama diganti
     bentuk Laporan Kas Utama supaya tidak ada dua bentuk bertentangan.
     Kolom tanggal,keterangan,kategori,masuk,keluar,saldo,sumber,ref +
     baris kosong + blok RINGKASAN terpisah (4 angka). Nilai ringkasan
     ditulis di kolom sesuai header (masuk di kolom masuk, keluar di
     kolom keluar, saldo di kolom saldo). Nama berkas menyebut wilayah
     + tanggal unduh. Tanpa argumen = semua periode buku RT. */
  /* T7.6: wilayah = buku yang diekspor ('rt' bawaan; 'rw' untuk
     Laporan Kas Utama RW) — hitungan yang sama dengan layar
     (hitungLaporan), nama berkas menyebut buku supaya file RT dan
     RW tidak tertukar. */
  function eksporLaporanKas(semuaPeriode, wilayah) {
    wilayah = wilayah || 'rt';
    var batas = semuaPeriode ? { dari: '', sampai: '' } : batasPeriodeLaporan(), h = hitungLaporan(wilayah, batas.dari, batas.sampai), b = [];
    b.push(['tanggal', 'keterangan', 'kategori', 'masuk', 'keluar', 'saldo', 'sumber', 'ref']);
    h.baris.forEach(function (r) {
      var x = r.x, sa = x.kategori === 'Saldo awal';
      b.push([x.tgl, x.ket, x.kategori, !sa && x.jenis === 'masuk' ? x.jumlah : '', !sa && x.jenis === 'keluar' ? x.jumlah : '', r.saldo, sumberKas(x), x.ref || '']);
    });
    b.push([]);
    b.push(['RINGKASAN LAPORAN KAS UTAMA - ' + labelBuku(wilayah)]);
    b.push(['Saldo awal periode', '', '', '', '', h.saldoAwalPeriode, '', '']);
    b.push(['Total masuk periode', '', '', h.masukPeriode, '', '', '', '']);
    b.push(['Total keluar periode', '', '', '', h.keluarPeriode, '', '', '']);
    b.push(['Saldo akhir', '', '', '', '', h.saldoAkhir, '', '']);
    var slugWilayah = (wilayah === 'rw' ? 'rw' + D.pengaturan.rw : 'rt' + D.pengaturan.rt + '-rw' + D.pengaturan.rw).toLowerCase().replace(/[^a-z0-9-]/g, '');
    unduh('laporan-kas-utama-' + slugWilayah + '-' + hariIni() + '.csv', keCSV(b), 'text/csv;charset=utf-8'); toast('Laporan kas utama diunduh');
  }
  function eksporCSV(jenis) {
    var b = [];
    if (jenis === 'warga') { b.push(KOLOM_WARGA); D.kk.forEach(function (k) { k.anggota.forEach(function (a) { b.push([k.noKK, k.alamat, k.status, k.wa, a.nama, a.nik, a.hubungan, a.jk, a.tempatLahir, a.tglLahir, a.agama, a.kawin, a.pekerjaan]); }); }); }
    /* T7.6: tombol CSV kas mengikuti buku sesi (sesi RW mengekspor
       buku RW, bukan buku RT); 'kas-rw' dari layar Kas RW. */
    if (jenis === 'kas') { eksporLaporanKas(true, jenisWilayahSesi() === 'rw' ? 'rw' : 'rt'); return; }
    if (jenis === 'kas-rw') { eksporLaporanKas(true, 'rw'); return; }
    if (jenis === 'iuran') {
      /* T7.3 RT-5 / PRD 8B: bentuk contoh-laporan-iuran.csv — per KK
         status+sisa per bulan, total_sisa_tunggakan, tanggal bayar
         terakhir, ditutup baris TOTAL TERKUMPUL dari pembayaran nyata. */
      var bln = bulanTagihan();
      var kunciBulan = function (x) { return BULAN[+x.slice(5) - 1].slice(0, 3).toLowerCase() + '_' + x.slice(0, 4); };
      var labelStatus = function (st) { return st === 'lunas' ? 'Lunas' : st === 'sebagian' ? 'Sebagian' : 'Belum'; };
      /* T8.2: 2 kolom hutang lama sesudah kolom keluarga, sebelum
         kolom bulan (hutang lama dialokasikan paling dulu, sama
         seperti urutan tampil di bayar dinamis). */
      var kepala = ['keluarga', 'hutang_awal_sisa', 'hutang_awal_keterangan'];
      bln.forEach(function (x) { kepala.push(kunciBulan(x) + '_status', kunciBulan(x) + '_sisa'); });
      kepala.push('total_sisa_tunggakan', 'tanggal_bayar_terakhir');
      b.push(kepala);
      var totalHutangSisa = 0;
      D.kk.forEach(function (k) {
        var hl = hitungTagihanV7(k).hutangLama;
        totalHutangSisa += hl.sisa;
        var baris = [k.kepala, hl.sisa, hl.ket || ''];
        bln.forEach(function (x) {
          var r = barisBulanKK(k, x);
          baris.push(r ? labelStatus(r.status) : '', r ? r.sisa : '');
        });
        baris.push(Math.max(sisaKK(k), 0), tglBayarTerakhir(k.id));
        b.push(baris);
      });
      var total = ['TOTAL TERKUMPUL (uang nyata per bulan tagihan)', totalHutangSisa, ''];
      bln.forEach(function (x) { total.push(terkumpulPerBulan(x), ''); });
      total.push(totalTunggakan(), '');
      b.push(total);
      var slugWilayah = ('rt' + D.pengaturan.rt + '-rw' + D.pengaturan.rw).toLowerCase().replace(/[^a-z0-9-]/g, '');
      unduh('laporan-iuran-' + slugWilayah + '-' + hariIni() + '.csv', keCSV(b), 'text/csv;charset=utf-8'); toast('CSV iuran diunduh'); return;
    }
    unduh(jenis + '-rt-' + hariIni() + '.csv', keCSV(b), 'text/csv;charset=utf-8'); toast('CSV ' + jenis + ' diunduh');
  }
  document.addEventListener('click', function (ev) { var c = ev.target.closest('[data-csv]'); if (c) eksporCSV(c.dataset.csv); });
  function imporWarga(teks) {
    var r = bacaCSV(teks); if (r.length < 2) { toast('CSV kosong', 'bahaya'); return; }
    var kepala = r[0].map(function (h) { return h.trim().toLowerCase(); }), idx = function (n) { return kepala.indexOf(n); };
    if (idx('nama') < 0) { toast('Kolom "nama" tidak ditemukan. Pakai format CSV ekspor.', 'bahaya'); return; }
    var peta = {}, baru = 0;
    r.slice(1).forEach(function (s) {
      var g = function (n) { var i = idx(n); return i < 0 ? '' : (s[i] || '').trim(); };
      if (!g('nama')) return;
      var kunci = g('no_kk') || g('alamat') || g('nama');
      var k = peta[kunci] || D.kk.filter(function (x) { return (g('no_kk') && x.noKK === g('no_kk')); })[0];
      if (!k) { k = { id: idBaru('kk'), noKK: g('no_kk'), alamat: g('alamat') || '-', status: g('status') === 'kontrak' ? 'kontrak' : 'tetap', wa: g('wa'), anggota: [], kepala: g('nama'), dibuat: hariIni() }; D.kk.push(k); baru++; }
      else if (!peta[kunci]) k.anggota = [];
      peta[kunci] = k;
      k.anggota.push({ nama: g('nama'), nik: g('nik'), hubungan: g('hubungan') || (k.anggota.length ? 'Lainnya' : 'Kepala Keluarga'), jk: g('jk') === 'P' ? 'P' : 'L', tempatLahir: g('tempat_lahir'), tglLahir: g('tgl_lahir'), agama: g('agama') || 'Islam', kawin: g('status_kawin'), pekerjaan: g('pekerjaan') });
      k.kepala = k.anggota[0].nama;
    });
    simpan(); render(); toast(Object.keys(peta).length + ' KK diimpor (' + baru + ' baru)');
  }
  function imporKas(teks) {
    var r = bacaCSV(teks), kepala = (r[0] || []).map(function (h) { return h.trim().toLowerCase(); }), n = 0;
    var i = function (k) { return kepala.indexOf(k); };
    if (i('jumlah') < 0 || i('tanggal') < 0) { toast('Butuh kolom tanggal & jumlah', 'bahaya'); return; }
    r.slice(1).forEach(function (s) {
      var jml = Number(String(s[i('jumlah')] || '').replace(/[^\d]/g, '')); if (!jml) return;
      /* T7.5 (PRD 8C): impor kas lama masuk sebagai baris manual buku
         RT dan tidak pernah membuat pembayaran/status lunas. */
      D.kas.push({ id: idBaru('ks'), tgl: (s[i('tanggal')] || hariIni()).trim(), jenis: /keluar/i.test(s[i('jenis')] || '') ? 'keluar' : 'masuk', kategori: (s[i('kategori')] || 'Lainnya').trim(), ket: (s[i('keterangan')] || '-').trim(), jumlah: jml, wilayah: 'rt', wilayahId: wilayahSesiAman() }); n++;
    });
    simpan(); render(); toast(n + ' transaksi kas diimpor');
  }

  /* ========== 9. Mulai ========== */
  D = muat();
  if (!DEMO) simpan();
  /* Muat awal Supabase (hanya tabel publik; mode demo tidak pernah): bila
     cloud punya baris, pakai data cloud (menimpa data contoh lokal); bila
     cloud kosong, coba kirim data lokal sebagai seed; bila gagal/offline,
     pakai data lokal seperti sekarang. */
  if (!DEMO && window.RTRW_SUPABASE) {
    /* Fase 2: sesi bertoken -> potret wilayah dari server; tanpa sesi
       -> data publik wilayah dari server. Gagal/offline -> jalur lama
       muatAwal tabel publik + data lokal seperti sekarang. */
    var mulaiFase2 = function () {
      if (sesi() && tokenSesi()) return muatPotretServer().then(function (ok) { if (ok) render(); return ok; });
      return muatWilayah().then(function () { return muatPublikServer(); }).then(function (ok) { if (ok) render(); return ok; }).catch(function () { return false; });
    };
    mulaiFase2().then(function (ok) {
      /* Fallback muatAwal hanya bila wilayah publik diketahui, dan
         baca tabelnya disaring wilayah_id — data wilayah lain tidak
         boleh masuk. Tanpa wilayah, fallback dimatikan. */
      var widFallback = wilayahPublikId();
      if (!ok && widFallback) window.RTRW_SUPABASE.muatAwal(
        { info: D.info, usaha: D.usaha, telpPenting: D.telpPenting },
        function (kunciLokal, baris) { D[kunciLokal] = baris; simpanLokalSaja(); render(); },
        widFallback
      );
    });
  }
  terapkan(Object.assign({ nama: TEMA.nama }, tampilan));
  $('#btnMode').addEventListener('click', function () {
    var jadi = document.documentElement.getAttribute('data-mode') === 'gelap' ? 'terang' : 'gelap';
    terapkan({ mode: jadi }); tampilan.mode = jadi; try { localStorage.setItem(KUNCI_TAMPILAN, JSON.stringify(tampilan)); } catch (x) {}
  });
  $('#btnPanel').addEventListener('click', function () {
    if (document.body.classList.contains('panel')) { keluarSesi(); location.hash = '#/'; toast('Anda keluar dari panel'); }
    else if (DEMO || sesi()) location.hash = '#/panel/ringkas';
    else { var slugPanel = slugHalamanSekarang(); pergi(slugPanel ? '#/masuk?slug=' + encodeURIComponent(slugPanel) : '#/masuk'); }
  });
  /* Gulir publik tanpa ganti hash (v45): tombol data-gulir menggulir
     ke bagiannya tanpa mengubah alamat, supaya slug wilayah di hash
     tetap ada dan tombol Pengurus tetap terkunci slug. */
  function gulirKeBagian(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-gulir]') : null;
    if (!t) return;
    ev.preventDefault();
    gulirKeBagian(t.getAttribute('data-gulir'));
  });
  /* Nav bawah publik tanpa ganti hash (v45 susulan): nav bawah ada di
     index.html dan tidak boleh diubah, jadi kliknya dicegat di sini
     dengan pola yang sama seperti data-gulir di atas. Pengumuman /
     Agenda / Kontak menggulir tanpa ganti hash; Beranda kembali ke
     halaman publik slug bila ada slug, bila tidak ada slug tetap #/. */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('.bawah-publik a') : null;
    if (!t) return;
    var href = t.getAttribute('href') || '';
    if (href === '#pengumuman' || href === '#agenda' || href === '#kontak') {
      ev.preventDefault();
      gulirKeBagian(href.slice(1));
    } else if (href === '#/') {
      var slugNav = slugHalamanSekarang();
      if (slugNav) {
        ev.preventDefault();
        var tujuan = '#/?slug=' + encodeURIComponent(slugNav);
        if (location.hash === tujuan) window.scrollTo({ top: 0, behavior: 'smooth' });
        else location.hash = tujuan;
      }
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-gulir]') : null;
    if (!t) return;
    ev.preventDefault();
    gulirKeBagian(t.getAttribute('data-gulir'));
  });
  window.addEventListener('hashchange', function () { if (modalEl.open) tutupModal(); render(); });
  $('.bawah-publik a[href="#/"]').addEventListener('click', function (ev) { if (location.hash === '#/' || !location.hash) { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else if (location.hash === '#pengumuman' || location.hash === '#agenda' || location.hash === '#kontak') { window.addEventListener('hashchange', function s() { window.removeEventListener('hashchange', s); window.scrollTo({ top: 0, behavior: 'smooth' }); }); } });
  window.addEventListener('afterprint', function () { $('#cetak').innerHTML = ''; });
  if (DEMO && !location.hash) history.replaceState(null, '', '#/panel/ringkas');
  render();
  if (/^https?:/.test(location.protocol)) { var mf = document.createElement('link'); mf.rel = 'manifest'; mf.href = 'manifest.webmanifest'; document.head.appendChild(mf); }
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !DEMO) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
