/**
 * IT Inventory - 101 Style Yogyakarta Malioboro
 * Backend Google Apps Script (terhubung ke Google Sheets).
 * Sistem ini dibuat oleh Haffian - IT Training
 *
 * Langkah singkat:
 * 1. Atur MASTER_SECRET di Project Settings > Script Properties.
 * 2. Jalankan setup() satu kali (membuat sheet, header, dan akun awal).
 * 3. Deploy > New deployment > Web app.
 */

const SEED_DEMO = true;        // true = isi data contoh saat setup(). Ubah ke false jika tidak mau.
const TZ = 'Asia/Jakarta';
const SESSION_TTL = 21600;     // sesi login 6 jam (batas maksimum CacheService)
const MAX_FAIL = 5;            // salah password 5 kali = dikunci
const LOCK_SEC = 900;          // lama kunci 15 menit
const ST = ['Aktif', 'Service', 'Rusak'];
const MAX_FILE = 8 * 1024 * 1024;   // batas ukuran dokumen 8 MB
const CLIENT_ID = '101-STYLE-MLBR'; // Identitas unik aplikasi ini

// Definisi modul standar. Urutan field = urutan kolom di sheet (setelah kolom _id).
const MODULES = {
  hw: { t: 'Hardware', i: 'monitor', c: '#1769ff', sheet: 'Hardware', p: 'HW', f: [
    { k: 'id', l: 'ID / Serial Number', mono: 1, req: 1 },
    { k: 'tipe', l: 'Tipe Perangkat', c: ['PC Workstation', 'Laptop', 'Printer', 'Access Point'] },
    { k: 'merk', l: 'Merk & Spesifikasi', req: 1 },
    { k: 'dept', l: 'Departemen / User', req: 1 },
    { k: 'os', l: 'OS / Software' },
    { k: 'status', l: 'Status', s: ST, b: 1 }] },
  ip: { t: 'Addressing', i: 'net', c: '#7c4dff', sheet: 'Addressing', p: 'IP', f: [
    { k: 'dept', l: 'Departemen', req: 1 },
    { k: 'perangkat', l: 'Perangkat', req: 1 },
    { k: 'ip', l: 'IP Address', mono: 1, req: 1 },
    { k: 'mac', l: 'MAC Address', mono: 1 },
    { k: 'ket', l: 'Keterangan' }] },
  kartu: { t: 'Kartu Lift', i: 'card', c: '#e08a00', sheet: 'Kartu Lift', p: 'KL', f: [
    { k: 'seri', l: 'No. Seri', mono: 1, req: 1 },
    { k: 'jenis', l: 'Jenis Kartu', s: ['Master Lift', 'Service Lift'] },
    { k: 'pemegang', l: 'Pemegang / Dept', req: 1 },
    { k: 'status', l: 'Status', s: ['Aktif / Digunakan', 'Rusak / Error', 'Hilang'], b: 1 },
    { k: 'ket', l: 'Keterangan' },
    { k: 'pdf', l: 'Form Tanda Terima (PDF/Foto)', t: 'file' }] },
  email: { t: 'Akun Email', i: 'mail', c: '#e5365f', sheet: 'Akun Email', p: 'EM', f: [
    { k: 'addr', l: 'Alamat Email', t: 'email', req: 1 },
    { k: 'pass', l: 'Password', req: 1 },
    { k: 'dept', l: 'Departemen', req: 1 },
    { k: 'ket', l: 'Keterangan' }] },
  vhp: { t: 'VHP PMS', i: 'hotel', c: '#0ea5a4', sheet: 'VHP PMS', p: 'VHP', f: [
    { k: 'user', l: 'Username VHP', mono: 1, req: 1 },
    { k: 'nama', l: 'Nama Pegawai', req: 1 },
    { k: 'grup', l: 'Hak Akses / Grup', s: ['Front Office', 'FB Service', 'Accounting', 'Admin/IT'] },
    { k: 'dept', l: 'Departemen', req: 1 },
    { k: 'pdf', l: 'Form Request (PDF/Foto)', t: 'file' }] }
};

const DEMO = {
  hw: [{ id: 'QHNWJ-YVMHV', tipe: 'PC Workstation', merk: 'LENOVO NEO50T-PXIA', dept: 'Human Resources (HC)', os: 'Win 11', status: 'Aktif' },
       { id: 'N9F77-TBWMY', tipe: 'Laptop', merk: 'LENOVO Idea Pad Slim 1', dept: 'Chief Accounting', os: 'Win 11', status: 'Aktif' },
       { id: 'PR-FO-01', tipe: 'Printer', merk: 'Epson L3250', dept: 'Front Desk 1', os: '-', status: 'Aktif' }],
  ip: [{ dept: 'Front Office', perangkat: 'LENOVO Idea Pad', ip: '192.168.10.15', mac: '00:1A:2B:3C:4D:5E', ket: 'Koneksi Stabil' }],
  kartu: [{ seri: '169,19565', jenis: 'Master Lift', pemegang: 'Agung (Security)', status: 'Aktif / Digunakan', ket: 'Digunakan HRM', pdf: 'Form_HCM.pdf' },
          { seri: '003,54482', jenis: 'Master Lift', pemegang: 'HRM', status: 'Hilang', ket: 'Laporan Audit PHM', pdf: '' }],
  email: [{ addr: 'fom@101malioboro.com', pass: 'GantiPassword123', dept: 'Front Office', ket: 'Email Utama' }],
  vhp: [{ user: 'VHP_FO', nama: 'Atik Damarian', grup: 'Front Office', dept: 'Front Office', pdf: 'IT_Request_1907.pdf' }]
};

/* ====================== WEB APP ====================== */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('IT Inventory | 101 Style Yogyakarta Malioboro')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/* ====================== SETUP (jalankan sekali) ====================== */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const mk = (name, headers) => {
    let s = ss.getSheetByName(name) || ss.insertSheet(name);
    if (s.getLastRow() === 0) {
      s.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#e6f0ff');
      s.setFrozenRows(1);
    }
    return s;
  };
  Object.keys(MODULES).forEach(k => {
    const m = MODULES[k];
    const s = mk(m.sheet, cols_(m).map(c => c.l));
    ensureCols_(s, m);
    if (SEED_DEMO && s.getLastRow() < 2) {
      (DEMO[k] || []).forEach(o => put_(s, s.getLastRow() + 1,
        [nextId_(k, s, m.p)].concat(cols_(m).slice(1).map(c => o[c.k] || (c.file || c.url ? '' : '-')))));
    }
  });
  const ms = mk('Menus', ['key', 'title', 'sheet', 'fields', 'color', 'aktif', 'prefix']);
  if (!ms.getRange(1, 7).getValue()) ms.getRange(1, 7).setValue('prefix').setFontWeight('bold').setBackground('#e6f0ff');
  mk('Log', ['Waktu', 'Item', 'Aksi', 'Oleh']);
  const u = mk('Users', ['Nama', 'Jabatan', 'Admin', 'Salt', 'Hash', 'Sementara', 'PasswordSementara']);
  if (u.getLastRow() < 2) {
    [['Haffian', 'IT Training', 0, '111111'],
     ['Norma Kumala', 'IT Coordinator', 1, '222222'],
     ['Fajar', 'IT Auditor', 0, '333333']].forEach(x => {
      const salt = salt_();
      put_(u, u.getLastRow() + 1, [x[0], x[1], x[2], salt, hash_(salt, x[3]), 0, '']);
    });
  }
  const all = modules_();
  Object.keys(all).forEach(k => renumber_(k, all[k]));
  folder_();
  const def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  dropUsers_();
  dropMods_();
  u.hideSheet();
}

/* ====================== LISENSI & AKTIVASI 30 HARI ====================== */

function secret_() {
  const s = PropertiesService.getScriptProperties().getProperty('MASTER_SECRET');
  if (!s) throw new Error('MASTER_SECRET belum diatur di Script Properties.');
  return s;
}

function checkLicense_() {
  const exp = Number(PropertiesService.getScriptProperties().getProperty('LIC_EXPIRY') || 0);
  if (!exp || Date.now() > exp) {
    throw new Error('LISENSI_HABIS');
  }
  return true;
}

function getLicenseInfo() {
  const exp = Number(PropertiesService.getScriptProperties().getProperty('LIC_EXPIRY') || 0);
  const active = exp && Date.now() <= exp;
  return {
    active: active,
    expiry: exp,
    expiryText: active ? Utilities.formatDate(new Date(exp), TZ, 'dd MMM yyyy HH:mm') : 'Kedaluwarsa / Belum Aktif'
  };
}

function getActivationRequest() {
  const props = PropertiesService.getScriptProperties();
  const nonce = Utilities.getUuid().slice(0, 8).toUpperCase();
  props.setProperty('PENDING_NONCE', nonce);

  const payload = CLIENT_ID + '|' + nonce;
  const sig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(payload, secret_())
  ).slice(0, 16);

  return {
    requestToken: payload + '|' + sig,
    expiry: Number(props.getProperty('LIC_EXPIRY') || 0)
  };
}

function submitActivationKey(actKey) {
  const props = PropertiesService.getScriptProperties();
  const nonce = props.getProperty('PENDING_NONCE');
  if (!nonce) throw new Error('Tidak ada permintaan aktivasi yang tertunda. Muat ulang halaman.');

  const parts = String(actKey || '').trim().split('|');
  if (parts.length !== 2) throw new Error('Format Activation Key tidak valid.');

  // Activation Key membawa JUMLAH HARI tambahan, bukan tanggal akhir.
  const days = Number(parts[0]);
  const inputSig = parts[1];
  if (!Number.isInteger(days) || days < 1 || days > 3650) {
    throw new Error('Format Activation Key tidak valid. Pastikan Portal Generator sudah versi terbaru.');
  }

  const expectedPayload = CLIENT_ID + '|' + nonce + '|' + days;
  const expectedSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(expectedPayload, secret_())
  );

  if (inputSig !== expectedSig) throw new Error('Activation Key salah atau tidak cocok dengan Request Token.');

  // Perpanjang: hari baru ditambahkan di atas masa aktif yang masih berjalan.
  // Kalau sudah kedaluwarsa atau belum pernah aktif, hitung dari sekarang.
  const now = Date.now();
  const current = Number(props.getProperty('LIC_EXPIRY') || 0);
  const base = Math.max(now, current);
  const expiry = base + days * 24 * 60 * 60 * 1000;

  props.setProperty('LIC_EXPIRY', String(expiry));
  props.deleteProperty('PENDING_NONCE');
  CacheService.getScriptCache().put('lic_ok', '1', 3600);

  log_('Sistem', 'Lisensi ditambah ' + days + ' hari, aktif hingga ' + Utilities.formatDate(new Date(expiry), TZ, 'dd/MM/yyyy HH:mm'), 'System');
  return getLicenseInfo();
}

/* ====================== HELPER ====================== */

const SS_ = () => SpreadsheetApp.getActiveSpreadsheet();
function sh_(n) {
  const s = SS_().getSheetByName(n);
  if (!s) throw new Error('Sheet "' + n + '" belum ada. Jalankan setup() terlebih dahulu.');
  return s;
}
function put_(s, row, vals) {
  const mr = s.getMaxRows();
  if (row > mr) s.insertRowsAfter(mr, Math.max(row - mr, 200));
  s.getRange(row, 1, 1, vals.length).setNumberFormat('@').setValues([vals]);
}
function clean_(v) { return String(v == null ? '' : v).trim().slice(0, 500); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'); }
function lock_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function log_(item, ket, by) { const s = sh_('Log'); put_(s, s.getLastRow() + 1, [now_(), item, ket, by]); }
function readLog_(n) {
  const s = sh_('Log'), last = s.getLastRow();
  if (last < 2) return [];
  const from = Math.max(2, last - n + 1);
  return s.getRange(from, 1, last - from + 1, 4).getValues().reverse()
    .map(r => ({ w: String(r[0]), item: String(r[1]), ket: String(r[2]), by: String(r[3]) }));
}

function salt_() { return Utilities.getUuid().replace(/-/g, ''); }
function hash_(salt, pin) {
  let h = salt + ':' + pin;
  for (let i = 0; i < 500; i++) {
    h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + salt, Utilities.Charset.UTF_8));
  }
  return h;
}
function pin_(v) {
  v = String(v || '');
  if (!/^\d{6}$/.test(v)) throw new Error('Password harus 6 digit angka.');
  return v;
}

function users_() {
  const cache = CacheService.getScriptCache(), raw = cache.get('users');
  if (raw) return JSON.parse(raw);
  const s = sh_('Users'), n = s.getLastRow();
  const list = n < 2 ? [] : s.getRange(2, 1, n - 1, 7).getValues().map((r, i) => ({
    row: i + 2, n: String(r[0]), r: String(r[1]), a: String(r[2]) === '1',
    salt: String(r[3]), hash: String(r[4]), t: String(r[5]) === '1', tmp: String(r[6])
  })).filter(u => u.n);
  cache.put('users', JSON.stringify(list), 300);
  return list;
}
function dropUsers_() { CacheService.getScriptCache().remove('users'); }
function listUsers_() { return users_().map(x => ({ n: x.n, r: x.r, a: x.a ? 1 : 0, t: x.t ? 1 : 0, p: x.t ? x.tmp : '' })); }
function user_(name) {
  name = String(name || '').trim().toLowerCase();
  return users_().find(u => u.n.toLowerCase() === name) || null;
}
function pub_(u) { return { n: u.n, r: u.r, a: u.a ? 1 : 0 }; }
function setPw_(u, pin, temp) {
  const salt = salt_();
  sh_('Users').getRange(u.row, 4, 1, 4).setNumberFormat('@')
    .setValues([[salt, hash_(salt, pin), temp ? 1 : 0, temp ? pin : '']]);
  dropUsers_();
}

function auth_(token) {
  checkLicense_();
  const cache = CacheService.getScriptCache(), key = 's_' + token, raw = token && cache.get(key);
  if (!raw) throw new Error('SESI_HABIS');
  const u = user_(JSON.parse(raw).n);
  if (!u) throw new Error('SESI_HABIS');
  return u;
}
function admin_(token) {
  const u = auth_(token);
  if (!u.a) throw new Error('Hanya IT Coordinator yang boleh melakukan ini.');
  return u;
}

function modules_() {
  const cache = CacheService.getScriptCache(), raw = cache.get('mods');
  if (raw) return JSON.parse(raw);
  const m = JSON.parse(JSON.stringify(MODULES));
  const s = sh_('Menus'), n = s.getLastRow();
  if (n > 1) s.getRange(2, 1, n - 1, 7).getValues().forEach(r => {
    if (String(r[5]) !== '1') return;
    m[String(r[0])] = { t: String(r[1]), i: 'folder', c: String(r[4]), custom: 1, sheet: String(r[2]), p: String(r[6]) || 'MN', f: JSON.parse(r[3]) };
  });
  cache.put('mods', JSON.stringify(m), 600);
  return m;
}
function dropMods_() { CacheService.getScriptCache().remove('mods'); }

function cols_(m) {
  const c = [{ k: '_id', l: '_id' }];
  m.f.forEach(f => {
    c.push({ k: f.k, l: f.l, file: f.t === 'file' });
    if (f.t === 'file') c.push({ k: f.k + '_url', l: f.l + ' (Link Drive)', url: 1 });
  });
  return c;
}
function ensureCols_(s, m) {
  cols_(m).forEach((c, i) => {
    if (c.url && s.getRange(1, i + 1).getValue() !== c.l) {
      s.insertColumnBefore(i + 1);
      s.getRange(1, i + 1).setValue(c.l).setFontWeight('bold').setBackground('#e6f0ff');
    }
  });
}

function maxNum_(s, p) {
  const n = s.getLastRow(); let max = 0;
  if (n > 1) {
    const re = new RegExp('^' + p + '-(\\d+)$');
    s.getRange(2, 1, n - 1, 1).getValues().forEach(r => { const x = String(r[0]).match(re); if (x) max = Math.max(max, +x[1]); });
  }
  return max;
}
function nextId_(key, s, p) {
  const props = PropertiesService.getScriptProperties(), pk = 'ctr_' + key;
  const num = Math.max(Number(props.getProperty(pk) || 0), maxNum_(s, p)) + 1;
  props.setProperty(pk, String(num));
  return p + '-' + String(num).padStart(3, '0');
}
function renumber_(key, m) {
  const s = sh_(m.sheet), n = s.getLastRow();
  if (n < 2) return;
  const re = new RegExp('^' + m.p + '-\\d+$'), rg = s.getRange(2, 1, n - 1, 1), ids = rg.getValues();
  let dirty = false;
  ids.forEach(r => { if (String(r[0]) !== '' && !re.test(String(r[0]))) { r[0] = nextId_(key, s, m.p); dirty = true; } });
  if (dirty) rg.setNumberFormat('@').setValues(ids);
}
function prefix_(name) {
  const w = String(name).replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!w.length) return 'MN';
  return (w.length > 1 ? w.slice(0, 4).map(x => x[0]).join('') : w[0].slice(0, 3)).toUpperCase();
}

function readRows_(key, m) {
  const s = sh_(m.sheet), n = s.getLastRow(), cs = cols_(m);
  if (n < 2) return [];
  const rg = s.getRange(2, 1, n - 1, cs.length), v = rg.getValues();
  let dirty = false;
  v.forEach(r => {
    if (r[0] === '' && r.slice(1).some(x => String(x).trim() !== '')) { r[0] = nextId_(key, s, m.p); dirty = true; }
  });
  if (dirty) rg.setNumberFormat('@').setValues(v);
  return v.filter(r => r[0] !== '').map(r => {
    const o = {};
    cs.forEach((c, j) => o[c.k] = String(r[j] == null ? '' : r[j]));
    return o;
  });
}
function findRow_(s, id) {
  const n = s.getLastRow();
  if (n < 2) return 0;
  const ids = s.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

function folder_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('DOC_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('IT Inventory 101 Style Yogyakarta Malioboro - Dokumen');
  props.setProperty('DOC_FOLDER', f.getId());
  return f;
}
function docFile_(url) {
  const m = String(url || '').match(/\/d\/([\w-]+)/);
  if (!m) return null;
  try {
    const f = DriveApp.getFileById(m[1]), fid = folder_().getId(), ps = f.getParents();
    while (ps.hasNext()) if (ps.next().getId() === fid) return f;
  } catch (e) {}
  return null;
}
function trash_(url) { const f = docFile_(url); if (f) f.setTrashed(true); }

/* ====================== API (dipanggil dari Index.html) ====================== */

function loginUsers() {
  checkLicense_();
  return users_().map(u => ({ n: u.n, r: u.r }));
}

function login(name, pin) {
  checkLicense_();
  const cache = CacheService.getScriptCache(), fk = 'f_' + String(name).toLowerCase();
  const fails = Number(cache.get(fk) || 0);
  if (fails >= MAX_FAIL) throw new Error('Terlalu banyak percobaan salah. Coba lagi dalam 15 menit.');
  const u = user_(name);
  if (!u || hash_(u.salt, String(pin || '')) !== u.hash) {
    cache.put(fk, String(fails + 1), LOCK_SEC);
    throw new Error('Password salah. Periksa kembali 6 digit angkanya.');
  }
  cache.remove(fk);
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('s_' + token, JSON.stringify({ n: u.n }), SESSION_TTL);
  log_('Sistem login', 'Masuk ke dashboard', u.n);
  return Object.assign({ token: token }, bootPayload_(u, false));
}

function logout(token) { CacheService.getScriptCache().remove('s_' + token); }

function count_(m) { return Math.max(sh_(m.sheet).getLastRow() - 1, 0); }
function bootPayload_(u, all) {
  const M = modules_(), keys = Object.keys(M), db = {}, counts = {};
  if (!all) keys.forEach(k => counts[k] = count_(M[k]));
  (all ? keys : keys.filter(k => k === 'hw')).forEach(k => db[k] = readRows_(k, M[k]));
  return { M: M, db: db, counts: counts, log: readLog_(100), user: pub_(u), users: u.a ? listUsers_() : null, lic: getLicenseInfo() };
}

function bootstrap(token) { return bootPayload_(auth_(token), true); }

function getModules(token, keys) {
  auth_(token);
  const M = modules_(), out = {};
  (keys || []).forEach(k => { if (M[k]) out[k] = readRows_(k, M[k]); });
  return out;
}

function saveRow(token, key, d) {
  const u = auth_(token), m = modules_()[key];
  if (!m) throw new Error('Modul tidak ditemukan.');
  m.f.forEach(f => { const v = clean_(d[f.k]); if (f.req && (!v || v === '-')) throw new Error('Kolom "' + f.l + '" wajib diisi.'); });
  const cs = cols_(m).slice(1), vals = cs.map(c => clean_(d[c.k]));
  return lock_(() => {
    const s = sh_(m.sheet);
    let old = null, r = 0;
    if (d._id) {
      r = findRow_(s, d._id);
      if (!r) throw new Error('Data sudah tidak ada. Tekan tombol muat ulang.');
      old = s.getRange(r, 2, 1, vals.length).getValues()[0];
    }
    cs.forEach((c, j) => {
      if (c.url && vals[j] && (!old || String(old[j]) !== vals[j]) && !docFile_(vals[j])) throw new Error('Link dokumen tidak valid. Unggah ulang filenya.');
    });
    if (r) {
      s.getRange(r, 2, 1, vals.length).setNumberFormat('@').setValues([vals]);
      cs.forEach((c, j) => { if (c.url && old[j] && String(old[j]) !== vals[j]) trash_(String(old[j])); });
      log_(vals[0], 'Update ' + m.t, u.n);
    } else {
      put_(s, s.getLastRow() + 1, [nextId_(key, s, m.p)].concat(vals));
      log_(vals[0], 'Input ' + m.t + ' baru', u.n);
    }
    return readRows_(key, m);
  });
}

function deleteRow(token, key, id) {
  const u = auth_(token), m = modules_()[key];
  if (!m) throw new Error('Modul tidak ditemukan.');
  return lock_(() => {
    const s = sh_(m.sheet), r = findRow_(s, id), cs = cols_(m);
    if (!r) throw new Error('Data sudah tidak ada.');
    const old = s.getRange(r, 1, 1, cs.length).getValues()[0];
    cs.forEach((c, j) => { if (c.url && old[j]) trash_(String(old[j])); });
    s.deleteRow(r);
    log_(String(old[1]), 'Data dihapus (' + m.t + ')', u.n);
    return readRows_(key, m);
  });
}

function uploadDoc(token, name, b64) {
  const u = auth_(token);
  name = String(name || 'dokumen').replace(/[\\/:*?"<>|]/g, '_').slice(0, 100);
  const MIMES = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };
  const mime = MIMES[(name.split('.').pop() || '').toLowerCase()];
  if (!mime) throw new Error('File harus PDF atau foto (JPG, PNG, GIF, WEBP).');
  const bytes = Utilities.base64Decode(String(b64 || ''));
  if (!bytes.length) throw new Error('File kosong.');
  if (bytes.length > MAX_FILE) throw new Error('Ukuran file maksimal 8 MB.');
  const stamp = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss');
  const file = folder_().createFile(Utilities.newBlob(bytes, mime, stamp + '_' + name));
  log_(name, 'Dokumen diunggah', u.n);
  return { name: name, url: file.getUrl() };
}

function getDoc(token, url) {
  auth_(token);
  const f = docFile_(url);
  if (!f) throw new Error('File tidak ditemukan di Google Drive.');
  const blob = f.getBlob(), bytes = blob.getBytes();
  if (bytes.length > MAX_FILE) throw new Error('File terlalu besar untuk dibuka di sini.');
  return { name: f.getName().replace(/^\d{8}-\d{6}_/, ''), mime: blob.getContentType(), b64: Utilities.base64Encode(bytes) };
}

function addMenu(token, name, cols) {
  const u = auth_(token);
  name = clean_(name).slice(0, 40);
  cols = (cols || []).map(c => clean_(c).slice(0, 40)).filter(Boolean).slice(0, 12);
  if (!name || !cols.length) throw new Error('Nama menu dan minimal satu kolom wajib diisi.');
  return lock_(() => {
    const ms = sh_('Menus'), count = Math.max(ms.getLastRow() - 1, 0), key = 'c' + Date.now().toString(36);
    const base = name.replace(/[\[\]*?:\/\\]/g, ' ').trim() || 'Menu';
    let sn = base, i = 2;
    while (SS_().getSheetByName(sn)) sn = base + ' (' + (i++) + ')';
    const s = SS_().insertSheet(sn);
    s.getRange(1, 1, 1, cols.length + 1).setValues([['_id'].concat(cols)]).setFontWeight('bold').setBackground('#e6f0ff');
    s.setFrozenRows(1);
    const f = cols.map((c, j) => ({ k: 'c' + j, l: c, req: 1 }));
    put_(ms, ms.getLastRow() + 1, [key, name, sn, JSON.stringify(f), ['#64748b', '#16a34a', '#db2777', '#ea580c'][count % 4], 1, prefix_(name)]);
    dropMods_();
    log_(name, 'Menu baru dibuat', u.n);
    return { key: key, mod: modules_()[key] };
  });
}

function deleteMenu(token, key) {
  const u = admin_(token);
  return lock_(() => {
    const ms = sh_('Menus'), n = ms.getLastRow();
    if (n < 2) throw new Error('Menu tidak ditemukan.');
    const rows = ms.getRange(2, 1, n - 1, 6).getValues();
    const i = rows.findIndex(r => String(r[0]) === key && String(r[5]) === '1');
    if (i < 0) throw new Error('Menu tidak ditemukan.');
    const sheet = SS_().getSheetByName(String(rows[i][2]));
    ms.getRange(i + 2, 6).setNumberFormat('@').setValue('0');
    if (sheet) { sheet.setName('(arsip) ' + String(rows[i][1]).slice(0, 30) + ' ' + Date.now().toString(36)); sheet.hideSheet(); }
    dropMods_();
    log_(String(rows[i][1]), 'Menu custom dihapus', u.n);
    return true;
  });
}

function addUser(token, name, role, pin) {
  const u = admin_(token);
  name = clean_(name).slice(0, 40); role = clean_(role).slice(0, 40); pin = pin_(pin);
  if (name.length < 2 || !role) throw new Error('Nama dan jabatan wajib diisi.');
  return lock_(() => {
    if (user_(name)) throw new Error('Nama user sudah terdaftar.');
    const s = sh_('Users'), salt = salt_();
    put_(s, s.getLastRow() + 1, [name, role, 0, salt, hash_(salt, pin), 0, '']);
    dropUsers_();
    log_(name, 'User baru ditambahkan', u.n);
    return listUsers_();
  });
}

function resetPw(token, name) {
  const u = admin_(token), t = user_(name);
  if (!t) throw new Error('User tidak ditemukan.');
  if (t.n === u.n) throw new Error('Ganti password akun sendiri lewat menu Ganti password.');
  return lock_(() => {
    const tmp = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 900000 + 100000);
    setPw_(t, tmp, true);
    log_(t.n, 'Password direset oleh ' + u.n, u.n);
    return { tmp: tmp, users: listUsers_() };
  });
}

function changePw(token, oldPin, newPin) {
  const u = auth_(token);
  if (hash_(u.salt, String(oldPin || '')) !== u.hash) throw new Error('Password lama tidak sesuai.');
  newPin = pin_(newPin);
  if (newPin === String(oldPin)) throw new Error('Password baru harus berbeda dari yang lama.');
  return lock_(() => {
    setPw_(u, newPin, false);
    log_(u.n, 'Mengganti password akunnya sendiri', u.n);
    return true;
  });
}