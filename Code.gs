// ===== Code.gs — Backend Absensi (Google Apps Script) =====
// Pasang di: Google Sheet > Extensions > Apps Script > hapus isi lama > tempel ini.
// Nama sheet harus persis: Users, Attendance, Settings

const HEADERS = {
  Users: ['id','username','nip','nama','role','jabatan','email','wa','password','rawTglLahir','hariMengajar','jamMasuk','jamPulang'],
  Attendance: ['id','nip','nama','tanggal','jamMasuk','jamPulang','jarak','status'],
  Settings: ['toleransiMenit','latSekolah','lngSekolah','radiusMeter']
};

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  const h = HEADERS[name];
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, h.length).setValues([h]);
  // Paksa kolom jadi teks agar tanggal/jam tidak berubah format otomatis
  sh.getRange(1, 1, Math.max(sh.getMaxRows(), 2), h.length).setNumberFormat('@');
  return sh;
}

function readSheet_(name) {
  const sh = getSheet_(name);
  const h = HEADERS[name];
  const last = sh.getLastRow();
  if (last < 2) return [];
  const vals = sh.getRange(2, 1, last - 1, h.length).getDisplayValues();
  return vals
    .filter(r => r.some(c => String(c).trim() !== ''))
    .map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); return o; });
}

function writeAll_(name, rows) {
  const sh = getSheet_(name);
  const h = HEADERS[name];
  const last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, h.length).clearContent();
  if (rows.length) {
    const data = rows.map(o => h.map(k => (o[k] === undefined || o[k] === null) ? '' : String(o[k])));
    sh.getRange(2, 1, data.length, h.length).setNumberFormat('@').setValues(data);
  }
}

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : '';
    if (action === 'getData') {
      return json_({
        status: 'success',
        users: readSheet_('Users'),
        attendance: readSheet_('Attendance'),
        settings: readSheet_('Settings')
      });
    }
    return json_({ status: 'success', message: 'Server absensi aktif' });
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = JSON.parse(e.postData.contents);

    if (p.action === 'syncUsers') {
      writeAll_('Users', p.users || []);
    } else if (p.action === 'syncSettings') {
      writeAll_('Settings', [p.settings || {}]);
    } else if (p.action === 'absen') {
      const sh = getSheet_('Attendance');
      const h = HEADERS.Attendance;
      const row = h.map(k => (p[k] === undefined || p[k] === null) ? '' : String(p[k]));
      const last = sh.getLastRow();
      let target = -1;
      if (last > 1) {
        const ids = sh.getRange(2, 1, last - 1, 1).getDisplayValues();
        for (let i = 0; i < ids.length; i++) if (ids[i][0] === String(p.id)) { target = i + 2; break; }
      }
      if (target === -1) target = last + 1;
      sh.getRange(target, 1, 1, h.length).setNumberFormat('@').setValues([row]);
    } else {
      throw new Error('Action tidak dikenal: ' + p.action);
    }
    return json_({ status: 'success' });
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
