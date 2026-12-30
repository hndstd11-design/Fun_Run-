/**
 * GOOGLE APPS SCRIPT — FUN RUN RAMADHAN 2027 (API READY FOR GITHUB PAGES)
 * Tema: BERLARI MENJEMPUT BERKAH, MELANGKAH MENUJU RAMADHAN
 *
 * Cara Deploy sebagai Backend API untuk Frontend GitHub Pages:
 * 1. Paste seluruh isi file ini ke Apps Script di Google Spreadsheet Anda.
 * 2. Klik Deploy > New deployment > Web app.
 * 3. Execute as: "Me" | Who has access: "Anyone".
 * 4. Salin Web App URL (.../exec) lalu simpan di VITE_GAS_WEBAPP_URL pada GitHub / .env.
 *
 * Endpoint GET (JSON / JSONP ?callback=...):
 * - ?action=getsummary
 * - ?action=checknip&nip=EMP001
 * - ?action=registerumum&nama=...
 * - ?action=getparticipants
 * - ?action=checkin&bib=10001
 * - ?action=getlogo
 *
 * Endpoint POST (Content-Type: text/plain;charset=utf-8, JSON body):
 * - { action: 'getsummary' }
 * - { action: 'checknip', nip: '...' }
 * - { action: 'register', payload: { ... } }
 * - { action: 'registerumum', payload: { ... } }
 * - { action: 'getparticipants' }
 * - { action: 'checkin', bib: '...' }
 * - { action: 'getlogo', fileId?: '...' }
 * - { action: 'verifypin', pin: '...' }
 */

const SPREADSHEET_ID = '1TFSy5crjYzA2UXdSoB1U1lR-jSCDfPP1eCnJ8R2fBr8';
const SHEET_NAME = 'Data_Peserta';
const EMPLOYEE_SHEET_NAME = 'Daftar_Karyawan';
const KTP_FOLDER_NAME = 'KTP_Peserta_FunRun_2027';
const QR_FOLDER_NAME = 'QR_ETicket_FunRun_2027';
const COMPANY_LOGO_FILE_ID = '1VDKMvo8RxAwy2pILzdkZM2s3oIYDXXPp';

const MAX_TOTAL_QUOTA = 200; // Total kuota seluruh peserta
const REGISTRATION_DEADLINE = '02 Januari 2027';
const MAX_QUOTA_PER_NIP = 2; // Maksimal 2 peserta per NIP
const BIB_START_NUMBER = 10001; // Nomor urut awal BIB berurutan tanpa perbedaan gender
const PANITIA_PIN = '1234'; // Ganti PIN ini untuk mengamankan akses Dashboard Panitia

/**
 * Mengembalikan respons JSON atau JSONP secara aman.
 */
function buildApiResponse(data, callbackParam) {
  const jsonStr = JSON.stringify(data);
  const cb = String(callbackParam || '').replace(/[^a-zA-Z0-9_$.]/g, '');
  if (cb) {
    return ContentService
      .createTextOutput('typeof ' + cb + '==="function"&&' + cb + '(' + jsonStr + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(jsonStr)
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Mengambil instance Spreadsheet aktif atau berdasarkan SPREADSHEET_ID secara aman.
 */
function getTargetSpreadsheet() {
  try {
    const activeSs = SpreadsheetApp.getActiveSpreadsheet();
    if (activeSs) {
      return activeSs;
    }
  } catch (err) {
    // Lanjut mencoba buka berdasarkan SPREADSHEET_ID
  }

  try {
    if (SPREADSHEET_ID) {
      return SpreadsheetApp.openById(SPREADSHEET_ID);
    }
  } catch (err) {
    return null;
  }

  return null;
}

/**
 * Memastikan sheet Data_Peserta tersedia dengan struktur header standar mulai baris 4 dan data mulai baris 5.
 */
function ensureParticipantSheet(ss) {
  const targetSs = ss || getTargetSpreadsheet();
  if (!targetSs) return null;

  let sheet = targetSs.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = targetSs.insertSheet(SHEET_NAME);
    sheet.getRange('A1').setValue('DATA PENDAFTARAN PESERTA — FUN RUN RAMADHAN 2027').setFontWeight('bold').setFontSize(12);
    const headers = [[
      'No', 'No. BIB', 'Tanggal Daftar', 'NIP Karyawan', 'Nama Lengkap',
      'Nama di BIB', 'Jenis Kelamin', 'Tanggal Lahir', 'Usia', 'No. WhatsApp',
      'Email', 'Kategori Lari', 'Ukuran Jersey', 'Kontak Darurat', 'Riwayat Medis',
      'Link KTP', 'Status Check-In', 'Waktu Check-In'
    ]];
    sheet.getRange(4, 1, 1, 18)
      .setValues(headers)
      .setFontWeight('bold')
      .setBackground('#064e3b')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(4);
  }
  return sheet;
}

/**
 * Mengambil ringkasan kuota global (Total Terdaftar, Sisa Kuota dari 200, dan Batas Akhir Pendaftaran).
 */
function getRegistrationSummary() {
  try {
    const ss = getTargetSpreadsheet();
    let totalRegistered = 0;

    if (ss) {
      const sheet = ensureParticipantSheet(ss);
      if (sheet && sheet.getLastRow() >= 5) {
        const lastRow = sheet.getLastRow();
        const names = sheet.getRange(5, 5, lastRow - 4, 1).getDisplayValues();
        for (let i = 0; i < names.length; i++) {
          if (String(names[i][0] || '').trim() !== '') {
            totalRegistered++;
          }
        }
      }
    }

    const remainingQuota = Math.max(0, MAX_TOTAL_QUOTA - totalRegistered);
    return {
      success: true,
      totalRegistered: totalRegistered,
      maxTotalQuota: MAX_TOTAL_QUOTA,
      remainingQuota: remainingQuota,
      deadline: REGISTRATION_DEADLINE,
      isClosed: remainingQuota <= 0
    };
  } catch (err) {
    return {
      success: false,
      totalRegistered: 0,
      maxTotalQuota: MAX_TOTAL_QUOTA,
      remainingQuota: MAX_TOTAL_QUOTA,
      deadline: REGISTRATION_DEADLINE,
      isClosed: false,
      message: err.message
    };
  }
}

/**
 * Memverifikasi PIN Panitia di sisi server.
 */
function verifyPanitiaPinServer(pinInput) {
  const input = String(pinInput || '').trim();
  const valid = input === String(PANITIA_PIN);
  return {
    success: valid,
    message: valid ? 'PIN panitia valid.' : 'PIN Panitia salah! Silakan periksa kembali PIN Anda.'
  };
}

/**
 * Routing otomatis GET API (JSON/JSONP untuk frontend GitHub Pages) atau info endpoint.
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || '').toLowerCase();
  const cb = params.callback || '';

  try {
    const ss = getTargetSpreadsheet();
    if (ss) {
      setupDaftarKaryawanSheet();
      ensureParticipantSheet(ss);
    }
  } catch (err) {
    // Abaikan jika gagal saat pre-check
  }

  if (action === 'getsummary') {
    return buildApiResponse(getRegistrationSummary(), cb);
  }

  if (action === 'checknip') {
    return buildApiResponse(checkNipEligibility(params.nip), cb);
  }

  if (action === 'register') {
    return buildApiResponse(registerParticipant({
      nip: params.nip,
      nama: params.nama,
      namaBib: params.namaBib,
      gender: params.gender,
      tglLahir: params.tglLahir,
      usia: params.usia,
      wa: params.wa,
      email: params.email,
      kategori: params.kategori || 'Fun Run',
      jersey: params.jersey || '-',
      darurat: params.darurat,
      medis: params.medis,
    }), cb);
  }

  if (action === 'registerumum') {
    return buildApiResponse(registerPublicParticipant({
      nama: params.nama,
      namaBib: params.namaBib,
      gender: params.gender,
      tglLahir: params.tglLahir,
      usia: params.usia,
      wa: params.wa,
      email: params.email,
      instansi: params.instansi || '',
      kategori: params.kategori || 'Umum (Non-Karyawan)',
      jersey: params.jersey || '-',
      darurat: params.darurat,
      medis: params.medis,
    }), cb);
  }

  if (action === 'getlogo') {
    return buildApiResponse(getCompanyLogoDataUrl(params.fileId), cb);
  }

  if (action === 'getparticipants') {
    try {
      const list = getParticipants();
      return buildApiResponse({ success: true, participants: list }, cb);
    } catch (err) {
      return buildApiResponse({ success: false, participants: [], message: err.message }, cb);
    }
  }

  if (action === 'checkin') {
    try {
      const checkRes = checkInParticipant(params.bib);
      return buildApiResponse(checkRes, cb);
    } catch (err) {
      return buildApiResponse({ success: false, message: 'Error check-in: ' + err.message }, cb);
    }
  }

  if (action === 'resendwa') {
    return buildApiResponse(resendWhatsAppNotification(params.bib), cb);
  }

  // Fallback jika dibuka langsung di browser tanpa parameter action
  const page = params.page ? String(params.page).toLowerCase() : 'peserta';
  if (page === 'panitia') {
    try {
      return HtmlService.createHtmlOutputFromFile('Panitia')
        .setTitle('Dashboard & Scanner QR Panitia — Fun Run Ramadhan 2027')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
        .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=5');
    } catch (e) {}
  }

  if (page === 'umum') {
    try {
      return HtmlService.createHtmlOutputFromFile('Umum')
        .setTitle('Pendaftaran Peserta Umum — Fun Run Ramadhan 2027')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
        .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=5');
    } catch (e) {}
  }

  try {
    return HtmlService.createHtmlOutputFromFile('Peserta')
      .setTitle('Pendaftaran Peserta — Fun Run Ramadhan 2027')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=5');
  } catch (e) {}

  return buildApiResponse({
    success: true,
    service: 'Fun Run Ramadhan 2027 API',
    spreadsheetId: SPREADSHEET_ID,
    maxTotalQuota: MAX_TOTAL_QUOTA,
    maxQuotaPerNip: MAX_QUOTA_PER_NIP,
    deadline: REGISTRATION_DEADLINE
  }, cb);
}

/**
 * Endpoint HTTP POST untuk frontend eksternal (GitHub Pages / Vercel / Netlify).
 */
function doPost(e) {
  try {
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);
    const action = String(body.action || 'register').toLowerCase();
    let result;

    if (action === 'getsummary') {
      result = getRegistrationSummary();
    } else if (action === 'checknip') {
      result = checkNipEligibility(body.nip);
    } else if (action === 'checkin') {
      result = checkInParticipant(body.bib);
    } else if (action === 'getparticipants') {
      result = { success: true, participants: getParticipants() };
    } else if (action === 'getlogo') {
      result = getCompanyLogoDataUrl(body.fileId);
    } else if (action === 'verifypin') {
      result = verifyPanitiaPinServer(body.pin);
    } else if (action === 'resendwa') {
      result = resendWhatsAppNotification(body.bib);
    } else if (action === 'registerumum') {
      result = registerPublicParticipant(body.payload || body);
    } else {
      result = registerParticipant(body.payload || body);
    }

    return buildApiResponse(result, '');
  } catch (err) {
    return buildApiResponse({
      success: false,
      message: 'Error server POST: ' + err.message
    }, '');
  }
}

/**
 * Mendapatkan URL dasar Web App
 */
function getWebAppUrls() {
  const baseUrl = ScriptApp.getService().getUrl();
  return {
    pesertaUrl: baseUrl,
    panitiaUrl: baseUrl + '?page=panitia'
  };
}

/**
 * Mencari sheet daftar karyawan secara fleksibel
 */
function findEmployeeSheet(ss) {
  const targetSs = ss || getTargetSpreadsheet();
  if (!targetSs) return null;

  const exact = targetSs.getSheetByName(EMPLOYEE_SHEET_NAME);
  if (exact) return exact;

  const sheets = targetSs.getSheets();
  const targetNormalized = 'daftarkaryawan';

  for (let i = 0; i < sheets.length; i++) {
    const nameNormalized = sheets[i].getName().toLowerCase().replace(/[\s_-]+/g, '');
    if (nameNormalized === targetNormalized || nameNormalized.indexOf('karyawan') !== -1) {
      return sheets[i];
    }
  }
  return null;
}

/**
 * Mengambil atau membuat folder penyimpanan KTP di Google Drive
 */
function getOrCreateKtpFolder() {
  const folders = DriveApp.getFoldersByName(KTP_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(KTP_FOLDER_NAME);
}

/**
 * Mengambil gambar logo dari Google Drive berdasarkan File ID dan mengonversinya ke Base64 Data URI
 */
function getCompanyLogoDataUrl(fileId) {
  try {
    const targetId = String(fileId || COMPANY_LOGO_FILE_ID || '').trim();
    if (!targetId) {
      return { success: false, message: 'ID file logo tidak tersedia.' };
    }

    const file = DriveApp.getFileById(targetId);
    const blob = file.getBlob();
    let mimeType = blob.getContentType() || 'image/png';
    const fileName = String(file.getName() || '').toLowerCase();

    if (fileName.endsWith('.svg') || mimeType.indexOf('svg') !== -1) {
      mimeType = 'image/svg+xml';
    } else if (mimeType === 'application/octet-stream') {
      mimeType = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') ? 'image/jpeg' : 'image/png';
    }

    const base64Str = Utilities.base64Encode(blob.getBytes());
    return {
      success: true,
      mimeType: mimeType,
      dataUrl: 'data:' + mimeType + ';base64,' + base64Str
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memuat logo dari Google Drive: ' + err.message
    };
  }
}

/**
 * Membuat dan menata sheet "Daftar_Karyawan" secara otomatis jika belum ada.
 */
function setupDaftarKaryawanSheet(options) {
  const opts = options || {};
  const ss = getTargetSpreadsheet();
  if (!ss) {
    throw new Error('Spreadsheet tidak dapat diakses. Periksa SPREADSHEET_ID.');
  }

  let sheet = findEmployeeSheet(ss);
  const isNewSheet = !sheet;

  if (!sheet) {
    sheet = ss.insertSheet(EMPLOYEE_SHEET_NAME);
  }

  const headerRange = sheet.getRange(1, 1, 1, 3);
  const currentHeaders = headerRange.getDisplayValues()[0];
  const hasHeader = currentHeaders.some(function(cell) {
    return String(cell || '').trim() !== '';
  });

  if (!hasHeader) {
    headerRange.setValues([['NIP', 'Nama Karyawan', 'Divisi / Unit']]);
  }

  headerRange
    .setFontWeight('bold')
    .setBackground('#064e3b')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('left');

  sheet.getRange('A2:A1000').setNumberFormat('@');
  sheet.setFrozenRows(1);

  if (isNewSheet && sheet.getLastRow() < 2) {
    const sampleRows = [
      ['9299', 'Contoh Karyawan 9299', 'Operasional'],
      ['EMP001', 'Budi Santoso', 'Finance & HR']
    ];
    sheet.getRange(2, 1, sampleRows.length, 3).setValues(sampleRows);
    sheet.getRange(2, 1, sampleRows.length, 1).setNumberFormat('@');
  }

  sheet.setColumnWidth(1, 160);
  sheet.setColumnWidth(2, 260);
  sheet.setColumnWidth(3, 200);

  if (opts.notifyUi) {
    try {
      SpreadsheetApp.getUi().alert('Sheet "' + sheet.getName() + '" siap digunakan.');
    } catch (e) {}
  }

  return sheet;
}

/**
 * Menghasilkan nomor BIB unik berurutan mulai dari 10001, 10002, dst. tanpa perbedaan gender.
 */
function generateNextSequentialBib(existingRows) {
  let maxNumber = BIB_START_NUMBER - 1;
  const rows = Array.isArray(existingRows) ? existingRows : [];

  for (let i = 0; i < rows.length; i++) {
    const existingBib = String((rows[i] && rows[i][1]) || '').trim().toUpperCase();
    const match = existingBib.match(/(\d+)$/);
    if (match && match[1]) {
      const parsedNum = parseInt(match[1], 10);
      if (!isNaN(parsedNum) && parsedNum >= BIB_START_NUMBER && parsedNum > maxNumber) {
        maxNumber = parsedNum;
      }
    }
  }

  const nextNumber = Math.max(BIB_START_NUMBER, maxNumber + 1);
  return String(nextNumber);
}

/**
 * Normalisasi string NIP agar perbandingan konsisten
 */
function normalizeNipValue(val) {
  return String(val || '')
    .replace(/\u00A0/g, ' ')
    .replace(/^['`"]+/, '')
    .trim()
    .replace(/\s+/g, '')
    .toUpperCase();
}

/**
 * Mengecek validitas NIP di sheet "Daftar_Karyawan" dan menghitung kuota terpakai di "Data_Peserta"
 */
function checkNipEligibility(nipInput) {
  try {
    const cleanNip = normalizeNipValue(nipInput);
    if (!cleanNip) {
      return {
        valid: false,
        registered: false,
        message: 'Silakan masukkan NIP Karyawan terlebih dahulu.'
      };
    }

    const ss = getTargetSpreadsheet();
    if (!ss) {
      return {
        valid: false,
        registered: false,
        message: 'Database Spreadsheet tidak dapat diakses. Hubungi panitia.'
      };
    }

    const globalSummary = getRegistrationSummary();
    if (globalSummary.remainingQuota <= 0) {
      return {
        valid: false,
        registered: false,
        message: 'Mohon maaf, total kuota pendaftaran seluruh peserta (' + MAX_TOTAL_QUOTA + ' peserta) sudah terpenuhi.'
      };
    }

    let empSheet = findEmployeeSheet(ss);
    if (!empSheet) {
      try {
        empSheet = setupDaftarKaryawanSheet();
      } catch (setupErr) {
        return {
          valid: false,
          registered: false,
          message: 'Sheet "' + EMPLOYEE_SHEET_NAME + '" belum tersedia dan gagal dibuat otomatis: ' + setupErr.message
        };
      }
    }

    const empLastRow = empSheet.getLastRow();
    const empLastCol = Math.max(empSheet.getLastColumn(), 3);
    let employeeFound = null;

    if (empLastRow >= 1) {
      const empData = empSheet.getRange(1, 1, empLastRow, empLastCol).getDisplayValues();
      const rawValues = empSheet.getRange(1, 1, empLastRow, empLastCol).getValues();
      let nipColIdx = 0;
      let namaColIdx = 1;
      let divisiColIdx = 2;
      let startRowIdx = 0;

      const firstRowUpper = empData[0].map(function(c) {
        return String(c || '').trim().toUpperCase();
      });
      const detectedNipCol = firstRowUpper.findIndex(function(h) {
        return h === 'NIP' || h === 'NIK' || h === 'NO INDUK' || h.indexOf('NIP') !== -1;
      });
      if (detectedNipCol !== -1) {
        nipColIdx = detectedNipCol;
        startRowIdx = 1;
        const detectedNamaCol = firstRowUpper.findIndex(function(h, idx) {
          return idx !== nipColIdx && (h.indexOf('NAMA') !== -1 || h.indexOf('KARYAWAN') !== -1);
        });
        if (detectedNamaCol !== -1) namaColIdx = detectedNamaCol;
        const detectedDivCol = firstRowUpper.findIndex(function(h, idx) {
          return idx !== nipColIdx && idx !== namaColIdx && (h.indexOf('DIVISI') !== -1 || h.indexOf('UNIT') !== -1 || h.indexOf('BAGIAN') !== -1);
        });
        if (detectedDivCol !== -1) divisiColIdx = detectedDivCol;
      }

      for (let i = startRowIdx; i < empData.length; i++) {
        const displayNip = normalizeNipValue(empData[i][nipColIdx]);
        const rawVal = rawValues[i][nipColIdx];
        const rawNip = typeof rawVal === 'number'
          ? normalizeNipValue(Math.trunc(rawVal))
          : normalizeNipValue(rawVal);

        let matchedInRow = (displayNip === cleanNip || rawNip === cleanNip);
        if (!matchedInRow) {
          for (let c = 0; c < empData[i].length; c++) {
            if (c === namaColIdx || c === divisiColIdx) continue;
            const altDisp = normalizeNipValue(empData[i][c]);
            const altRawVal = rawValues[i][c];
            const altRaw = typeof altRawVal === 'number'
              ? normalizeNipValue(Math.trunc(altRawVal))
              : normalizeNipValue(altRawVal);
            if (altDisp === cleanNip || altRaw === cleanNip) {
              matchedInRow = true;
              break;
            }
          }
        }

        if (matchedInRow) {
          const resolvedNip = displayNip || rawNip || cleanNip;
          employeeFound = {
            nip: resolvedNip,
            namaKaryawan: String(empData[i][namaColIdx] || 'Karyawan Terdaftar').trim(),
            divisi: String(empData[i][divisiColIdx] || '').trim()
          };
          break;
        }
      }
    }

    if (!employeeFound) {
      return {
        valid: false,
        registered: false,
        message: 'NIP "' + cleanNip + '" tidak terdaftar pada database Daftar Karyawan. Anda tidak dapat melanjutkan proses registrasi.'
      };
    }

    const participantSheet = ensureParticipantSheet(ss);
    const registeredList = [];

    if (participantSheet && participantSheet.getLastRow() >= 5) {
      const pLastRow = participantSheet.getLastRow();
      const pData = participantSheet.getRange(5, 1, pLastRow - 4, 13).getDisplayValues();

      for (let j = 0; j < pData.length; j++) {
        const pNip = normalizeNipValue(pData[j][3]);
        const pNama = String(pData[j][4] || '').trim();
        if (pNip === employeeFound.nip && pNama) {
          registeredList.push({
            bib: pData[j][1] || '-',
            nama: pNama,
            kategori: pData[j][11] || '-',
            jersey: pData[j][12] || '-'
          });
        }
      }
    }

    const usedQuota = registeredList.length;
    const remainingQuota = Math.max(0, MAX_QUOTA_PER_NIP - usedQuota);
    const isQuotaFull = remainingQuota <= 0;

    return {
      valid: true,
      registered: true,
      nip: employeeFound.nip,
      namaKaryawan: employeeFound.namaKaryawan,
      divisi: employeeFound.divisi,
      maxQuota: MAX_QUOTA_PER_NIP,
      usedQuota: usedQuota,
      remainingQuota: remainingQuota,
      isQuotaFull: isQuotaFull,
      registeredList: registeredList,
      message: isQuotaFull
        ? 'Kuota pendaftaran untuk NIP ' + employeeFound.nip + ' sudah PENUH (' + MAX_QUOTA_PER_NIP + '/' + MAX_QUOTA_PER_NIP + ' peserta).'
        : 'NIP terverifikasi. Sisa kuota tersedia: ' + remainingQuota + ' dari ' + MAX_QUOTA_PER_NIP + ' peserta.'
    };
  } catch (err) {
    return {
      valid: false,
      registered: false,
      message: 'Terjadi kesalahan saat memverifikasi NIP: ' + err.message
    };
  }
}

/**
 * Mengambil seluruh data peserta dari sheet Data_Peserta
 */
function getParticipants() {
  try {
    const ss = getTargetSpreadsheet();
    if (!ss) {
      throw new Error('Spreadsheet tidak dapat diakses.');
    }
    const sheet = ensureParticipantSheet(ss);
    if (!sheet) return [];

    const lastRow = sheet.getLastRow();
    if (lastRow < 5) return [];

    const data = sheet.getRange(5, 1, lastRow - 4, 18).getDisplayValues();
    const list = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const nama = String(row[4] || '').trim();
      if (!nama) continue;

      list.push({
        rowNumber: i + 5,
        no: String(row[0] || ''),
        bib: String(row[1] || ''),
        tanggalDaftar: String(row[2] || ''),
        nip: String(row[3] || ''),
        nama: nama,
        namaBib: String(row[5] || ''),
        gender: String(row[6] || ''),
        tglLahir: String(row[7] || ''),
        usia: String(row[8] || ''),
        wa: String(row[9] || ''),
        email: String(row[10] || ''),
        kategori: String(row[11] || 'Fun Run'),
        jersey: String(row[12] || '-'),
        darurat: String(row[13] || ''),
        medis: String(row[14] || 'Tidak ada'),
        ktpUrl: String(row[15] || ''),
        statusCheckIn: String(row[16] || ''),
        waktuCheckIn: String(row[17] || '')
      });
    }
    return list;
  } catch (err) {
    throw new Error('Gagal membaca data spreadsheet: ' + err.message);
  }
}

/**
 * Menyimpan pendaftaran peserta baru + validasi ulang NIP, kuota per NIP (2 orang), kuota global (200), & proteksi duplikasi ganda
 */
function registerParticipant(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    if (!payload || typeof payload !== 'object') {
      return { success: false, message: 'Data pendaftaran tidak valid.' };
    }

    const globalSummary = getRegistrationSummary();
    if (globalSummary.remainingQuota <= 0) {
      return {
        success: false,
        message: 'Mohon maaf, total kuota pendaftaran seluruh peserta (' + MAX_TOTAL_QUOTA + ' peserta) sudah penuh.'
      };
    }

    const eligibility = checkNipEligibility(payload.nip);
    if (!eligibility.valid || !eligibility.registered) {
      return {
        success: false,
        message: eligibility.message
      };
    }

    if (eligibility.isQuotaFull) {
      return {
        success: false,
        message: eligibility.message
      };
    }

    const requiredFields = [
      { key: 'nip', label: 'NIP Karyawan' },
      { key: 'nama', label: 'Nama Lengkap' },
      { key: 'namaBib', label: 'Nama di BIB' },
      { key: 'gender', label: 'Jenis Kelamin' },
      { key: 'tglLahir', label: 'Tanggal Lahir' },
      { key: 'wa', label: 'Nomor WhatsApp' },
      { key: 'email', label: 'Alamat Email' },
      { key: 'darurat', label: 'Kontak Darurat' },
      { key: 'medis', label: 'Riwayat Medis' }
    ];

    for (let f = 0; f < requiredFields.length; f++) {
      const field = requiredFields[f];
      if (!String(payload[field.key] || '').trim()) {
        return {
          success: false,
          message: 'Field "' + field.label + '" wajib diisi!'
        };
      }
    }

    const ss = getTargetSpreadsheet();
    if (!ss) {
      return {
        success: false,
        message: 'Spreadsheet tidak dapat diakses.'
      };
    }
    const sheet = ensureParticipantSheet(ss);
    if (!sheet) {
      return {
        success: false,
        message: 'Sheet "' + SHEET_NAME + '" tidak ditemukan.'
      };
    }

    const lastRow = Math.max(sheet.getLastRow(), 5);
    const data = sheet.getRange(5, 1, lastRow - 4, 18).getDisplayValues();
    const cleanNip = normalizeNipValue(payload.nip);
    const cleanNamaUpper = String(payload.nama || '').trim().toUpperCase();
    const cleanTglLahir = String(payload.tglLahir || '').trim();

    for (let d = 0; d < data.length; d++) {
      const rowNip = normalizeNipValue(data[d][3]);
      const rowNama = String(data[d][4] || '').trim().toUpperCase();
      const rowDob = String(data[d][7] || '').trim();
      if (rowNip === cleanNip && rowNama === cleanNamaUpper && rowDob === cleanTglLahir && rowNama !== '') {
        return {
          success: true,
          duplicatePrevented: true,
          bib: String(data[d][1] || ''),
          nip: cleanNip,
          nama: String(data[d][4] || '').trim(),
          namaBib: String(data[d][5] || '').trim(),
          kategori: String(data[d][11] || 'Fun Run').trim(),
          jersey: String(data[d][12] || '-').trim(),
          ktpUrl: String(data[d][15] || '').trim(),
          wa: String(data[d][9] || '').replace(/^'/, '').trim(),
          tanggalDaftar: String(data[d][2] || '').trim(),
          waNotification: {
            sent: false,
            status: 'duplicate_skipped',
            phone: normalizeWhatsAppNumber(data[d][9]),
            qrUrl: buildQrImageUrl(String(data[d][1] || '').trim()),
            message: 'Peserta sudah terdaftar sebelumnya. Gunakan tombol Kirim Ulang WA bila diperlukan.'
          }
        };
      }
    }

    const assignedBib = generateNextSequentialBib(data);

    let targetRow = -1;
    let assignedNo = 0;
    let populatedRowsCount = 0;

    for (let i = 0; i < data.length; i++) {
      const existingName = String(data[i][4] || '').trim();
      if (existingName) {
        populatedRowsCount++;
      } else if (targetRow === -1) {
        targetRow = i + 5;
        assignedNo = Number(data[i][0]) || (populatedRowsCount + 1);
      }
    }

    if (targetRow === -1) {
      targetRow = lastRow + 1;
      assignedNo = populatedRowsCount + 1;
    }

    let ktpDriveUrl = '';
    if (payload.ktpBase64 && payload.ktpMimeType) {
      const folder = getOrCreateKtpFolder();
      const base64Clean = payload.ktpBase64.split(',').pop();
      const decodedBytes = Utilities.base64Decode(base64Clean);
      const ext = payload.ktpMimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
      const safeName = payload.nama.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
      const fileName = assignedBib + '_KTP_' + safeName + '.' + ext;

      const blob = Utilities.newBlob(decodedBytes, payload.ktpMimeType, fileName);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      ktpDriveUrl = file.getUrl();
    }

    const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const namaBibFinal = String(payload.namaBib).toUpperCase().substring(0, 12);
    const kategoriFinal = String(payload.kategori || 'Fun Run').trim() || 'Fun Run';
    const jerseyFinal = String(payload.jersey || '-').trim() || '-';

    const rowValues = [
      assignedNo,
      "'" + assignedBib,
      todayStr,
      "'" + cleanNip,
      payload.nama.trim(),
      namaBibFinal,
      payload.gender,
      payload.tglLahir,
      String(payload.usia),
      "'" + String(payload.wa).replace(/^'/, ''),
      payload.email.trim(),
      kategoriFinal,
      jerseyFinal,
      payload.darurat.trim(),
      payload.medis.trim(),
      ktpDriveUrl,
      'Belum Check-in',
      ''
    ];

    sheet.getRange(targetRow, 1, 1, 18).setValues([rowValues]);
    SpreadsheetApp.flush();

    const cleanWa = String(payload.wa || '').replace(/^'/, '').trim();
    let waNotification;
    try {
      waNotification = sendWhatsAppTicketNotification({
        bib: assignedBib,
        nip: cleanNip,
        nama: payload.nama.trim(),
        namaBib: namaBibFinal,
        wa: cleanWa,
        tanggalDaftar: todayStr
      });
    } catch (waErr) {
      waNotification = {
        sent: false,
        status: 'error',
        phone: normalizeWhatsAppNumber(cleanWa),
        qrUrl: buildQrImageUrl(assignedBib),
        message: 'Notifikasi WA gagal dikirim: ' + waErr.message
      };
    }

    return {
      success: true,
      bib: assignedBib,
      nip: cleanNip,
      nama: payload.nama.trim(),
      namaBib: namaBibFinal,
      wa: cleanWa,
      kategori: kategoriFinal,
      jersey: jerseyFinal,
      ktpUrl: ktpDriveUrl,
      tanggalDaftar: todayStr,
      waNotification: waNotification
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menyimpan pendaftaran: ' + err.message
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menyimpan pendaftaran peserta UMUM / NON-KARYAWAN tanpa verifikasi NIP.
 * Tetap menggunakan kuota global (200), penomoran BIB berurutan, proteksi duplikasi,
 * dan pengiriman notifikasi WhatsApp otomatis.
 */
function registerPublicParticipant(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    if (!payload || typeof payload !== 'object') {
      return { success: false, message: 'Data pendaftaran tidak valid.' };
    }

    const globalSummary = getRegistrationSummary();
    if (globalSummary.remainingQuota <= 0) {
      return {
        success: false,
        message: 'Mohon maaf, total kuota pendaftaran seluruh peserta (' + MAX_TOTAL_QUOTA + ' peserta) sudah penuh.'
      };
    }

    const requiredFields = [
      { key: 'nama', label: 'Nama Lengkap' },
      { key: 'namaBib', label: 'Nama di BIB' },
      { key: 'gender', label: 'Jenis Kelamin' },
      { key: 'tglLahir', label: 'Tanggal Lahir' },
      { key: 'wa', label: 'Nomor WhatsApp' },
      { key: 'email', label: 'Alamat Email' },
      { key: 'darurat', label: 'Kontak Darurat' },
      { key: 'medis', label: 'Riwayat Medis' }
    ];

    for (let f = 0; f < requiredFields.length; f++) {
      const field = requiredFields[f];
      if (!String(payload[field.key] || '').trim()) {
        return {
          success: false,
          message: 'Field "' + field.label + '" wajib diisi!'
        };
      }
    }

    const ss = getTargetSpreadsheet();
    if (!ss) {
      return {
        success: false,
        message: 'Spreadsheet tidak dapat diakses.'
      };
    }
    const sheet = ensureParticipantSheet(ss);
    if (!sheet) {
      return {
        success: false,
        message: 'Sheet "' + SHEET_NAME + '" tidak ditemukan.'
      };
    }

    const lastRow = Math.max(sheet.getLastRow(), 5);
    const data = sheet.getRange(5, 1, lastRow - 4, 18).getDisplayValues();
    const publicMarker = 'UMUM';
    const cleanNamaUpper = String(payload.nama || '').trim().toUpperCase();
    const cleanTglLahir = String(payload.tglLahir || '').trim();

    for (let d = 0; d < data.length; d++) {
      const rowNip = normalizeNipValue(data[d][3]);
      const rowNama = String(data[d][4] || '').trim().toUpperCase();
      const rowDob = String(data[d][7] || '').trim();
      if (rowNip === publicMarker && rowNama === cleanNamaUpper && rowDob === cleanTglLahir && rowNama !== '') {
        return {
          success: true,
          duplicatePrevented: true,
          bib: String(data[d][1] || ''),
          nip: publicMarker,
          nama: String(data[d][4] || '').trim(),
          namaBib: String(data[d][5] || '').trim(),
          kategori: String(data[d][11] || 'Umum (Non-Karyawan)').trim(),
          jersey: String(data[d][12] || '-').trim(),
          ktpUrl: String(data[d][15] || '').trim(),
          wa: String(data[d][9] || '').replace(/^'/, '').trim(),
          tanggalDaftar: String(data[d][2] || '').trim(),
          waNotification: {
            sent: false,
            status: 'duplicate_skipped',
            phone: normalizeWhatsAppNumber(data[d][9]),
            qrUrl: buildQrImageUrl(String(data[d][1] || '').trim()),
            message: 'Peserta umum sudah terdaftar sebelumnya. Gunakan tombol Kirim Ulang WA bila diperlukan.'
          }
        };
      }
    }

    const assignedBib = generateNextSequentialBib(data);

    let targetRow = -1;
    let assignedNo = 0;
    let populatedRowsCount = 0;

    for (let i = 0; i < data.length; i++) {
      const existingName = String(data[i][4] || '').trim();
      if (existingName) {
        populatedRowsCount++;
      } else if (targetRow === -1) {
        targetRow = i + 5;
        assignedNo = Number(data[i][0]) || (populatedRowsCount + 1);
      }
    }

    if (targetRow === -1) {
      targetRow = lastRow + 1;
      assignedNo = populatedRowsCount + 1;
    }

    const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const namaBibFinal = String(payload.namaBib).toUpperCase().substring(0, 12);
    const instansiClean = String(payload.instansi || '').trim();
    const kategoriFinal = String(payload.kategori || 'Umum (Non-Karyawan)').trim() || 'Umum (Non-Karyawan)';
    const jerseyFinal = instansiClean || String(payload.jersey || '-').trim() || '-';
    const cleanWa = String(payload.wa || '').replace(/^'/, '').trim();

    const rowValues = [
      assignedNo,
      "'" + assignedBib,
      todayStr,
      "'" + publicMarker,
      payload.nama.trim(),
      namaBibFinal,
      payload.gender,
      payload.tglLahir,
      String(payload.usia),
      "'" + cleanWa,
      payload.email.trim(),
      kategoriFinal,
      jerseyFinal,
      payload.darurat.trim(),
      payload.medis.trim(),
      '',
      'Belum Check-in',
      ''
    ];

    sheet.getRange(targetRow, 1, 1, 18).setValues([rowValues]);
    SpreadsheetApp.flush();

    let waNotification;
    try {
      waNotification = sendWhatsAppTicketNotification({
        bib: assignedBib,
        nip: publicMarker,
        nama: payload.nama.trim(),
        namaBib: namaBibFinal,
        wa: cleanWa,
        tanggalDaftar: todayStr
      });
    } catch (waErr) {
      waNotification = {
        sent: false,
        status: 'error',
        phone: normalizeWhatsAppNumber(cleanWa),
        qrUrl: buildQrImageUrl(assignedBib),
        message: 'Notifikasi WA gagal dikirim: ' + waErr.message
      };
    }

    return {
      success: true,
      bib: assignedBib,
      nip: publicMarker,
      nama: payload.nama.trim(),
      namaBib: namaBibFinal,
      wa: cleanWa,
      kategori: kategoriFinal,
      jersey: jerseyFinal,
      ktpUrl: '',
      tanggalDaftar: todayStr,
      waNotification: waNotification
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menyimpan pendaftaran peserta umum: ' + err.message
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Melakukan Check-In peserta saat panitia melakukan Scan QR Code / Input BIB
 */
function checkInParticipant(bibCode) {
  let lockAcquired = false;
  let lock = null;

  try {
    try {
      lock = LockService.getScriptLock();
      lockAcquired = lock.tryLock(15000);
    } catch (lockErr) {
      lockAcquired = false;
    }

    const rawInput = String(bibCode || '').trim().toUpperCase();
    const digitMatch = rawInput.match(/\b(10\d{3,})\b/) || rawInput.match(/(\d{4,})/);
    const cleanBib = (digitMatch && digitMatch[1] ? digitMatch[1] : rawInput)
      .replace(/^['`"]+|[\s\u200B-\u200D\uFEFF]+/g, '')
      .trim();

    if (!cleanBib) {
      return { success: false, message: 'Nomor BIB tidak boleh kosong.' };
    }

    const ss = getTargetSpreadsheet();
    if (!ss) {
      return { success: false, message: 'Spreadsheet tidak dapat diakses. Periksa SPREADSHEET_ID.' };
    }
    const sheet = ensureParticipantSheet(ss);
    if (!sheet) {
      return { success: false, message: 'Sheet "' + SHEET_NAME + '" tidak ditemukan.' };
    }

    const lastRow = sheet.getLastRow();
    if (lastRow < 5) {
      return { success: false, message: 'Data peserta masih kosong.' };
    }

    const displayData = sheet.getRange(5, 1, lastRow - 4, 18).getDisplayValues();
    const rawData = sheet.getRange(5, 1, lastRow - 4, 18).getValues();

    for (let i = 0; i < displayData.length; i++) {
      const row = displayData[i];
      const rawRow = rawData[i];
      const dispBib = String(row[1] || '').replace(/^['`"]+|[\s\u200B-\u200D\uFEFF]+/g, '').trim().toUpperCase();
      const rawBibVal = typeof rawRow[1] === 'number'
        ? String(Math.trunc(rawRow[1]))
        : String(rawRow[1] || '').replace(/^['`"]+|[\s\u200B-\u200D\uFEFF]+/g, '').trim().toUpperCase();

      if (dispBib === cleanBib || rawBibVal === cleanBib) {
        const namaPeserta = String(row[4] || '').trim();
        if (!namaPeserta) {
          return { success: false, message: 'Nomor BIB ' + cleanBib + ' belum terdaftar atas nama peserta.' };
        }

        const rowNum = i + 5;
        const alreadyCheckedIn = String(row[16] || '').toLowerCase().indexOf('sudah') !== -1;
        const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
        const finalWaktu = alreadyCheckedIn ? (row[17] || nowStr) : nowStr;

        if (!alreadyCheckedIn) {
          sheet.getRange(rowNum, 17).setNumberFormat('@').setValue('Sudah Check-in');
          sheet.getRange(rowNum, 18).setNumberFormat('@').setValue(nowStr);
          SpreadsheetApp.flush();
        }

        const nipFormatted = String(row[3] || '').replace(/^['`"]+/, '').trim();

        return {
          success: true,
          alreadyCheckedIn: alreadyCheckedIn,
          participant: {
            bib: dispBib || rawBibVal || cleanBib,
            nip: nipFormatted,
            nama: namaPeserta,
            namaBib: row[5] || '',
            gender: row[6] || '',
            usia: row[8] || '',
            wa: String(row[9] || '').replace(/^['`"]+/, '').trim(),
            kategori: row[11] || 'Fun Run',
            jersey: row[12] || '-',
            darurat: row[13] || '-',
            medis: row[14] || 'Tidak ada',
            ktpUrl: row[15] || '',
            statusCheckIn: 'Sudah Check-in',
            waktuCheckIn: finalWaktu
          }
        };
      }
    }

    return { success: false, message: 'Nomor BIB "' + cleanBib + '" tidak ditemukan di database.' };
  } catch (err) {
    return { success: false, message: 'Error saat check-in: ' + err.message };
  } finally {
    if (lock && lockAcquired) {
      try {
        lock.releaseLock();
      } catch (releaseErr) {}
    }
  }
}

/* =====================================================================
 * NOTIFIKASI WHATSAPP OTOMATIS (QR CODE + NOMOR BIB)
 * ---------------------------------------------------------------------
 * Cara mengaktifkan pengiriman otomatis ke WhatsApp peserta:
 * 1. Buka Apps Script > Project Settings (ikon gerigi) > Script Properties.
 * 2. Tambahkan properti berikut:
 *    - WA_TOKEN    : Token API dari gateway WhatsApp Anda (WAJIB)
 *    - WA_PROVIDER : 'fonnte' (default) | 'wablas' | 'meta'
 *    - WA_DOMAIN   : Opsional:
 *                    • Wablas -> contoh: https://pati.wablas.com
 *                    • Meta   -> Phone Number ID WhatsApp Cloud API
 * 3. Jalankan fungsi testWhatsAppSetup('0812xxxx') untuk uji kirim.
 * ===================================================================== */

/**
 * Normalisasi nomor HP Indonesia menjadi format internasional (628xxxx).
 */
function normalizeWhatsAppNumber(rawWa) {
  let digits = String(rawWa || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.indexOf('0') === 0) {
    digits = '62' + digits.substring(1);
  } else if (digits.indexOf('8') === 0) {
    digits = '62' + digits;
  }
  return digits;
}

/**
 * URL gambar QR Code publik berbasis PNG (berisi Nomor BIB peserta).
 */
function buildQrImageUrl(bibCode) {
  const cleanBib = String(bibCode || '').trim().toUpperCase();
  return 'https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&data=' + encodeURIComponent(cleanBib);
}

/**
 * Mengambil atau membuat folder arsip QR Code E-Ticket di Google Drive.
 */
function getOrCreateQrFolder() {
  const folders = DriveApp.getFoldersByName(QR_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(QR_FOLDER_NAME);
}

/**
 * Menyimpan salinan gambar PNG QR Code peserta ke Google Drive sekaligus mengembalikan blob-nya (aman jika gagal).
 */
function saveQrImageToDrive(bibCode, namaPeserta, qrImageUrl) {
  let blob = null;
  let driveUrl = '';
  try {
    const resp = UrlFetchApp.fetch(qrImageUrl, { muteHttpExceptions: true });
    if (resp.getResponseCode() !== 200) return { driveUrl: '', blob: null };
    const safeName = String(namaPeserta || 'Peserta').replace(/[^a-zA-Z0-9 _-]/g, '').trim();
    const fileName = 'QR_' + String(bibCode || '').trim() + '_' + safeName + '.png';
    blob = resp.getBlob().setContentType('image/png').setName(fileName);
    const folder = getOrCreateQrFolder();
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    driveUrl = file.getUrl();
  } catch (err) {
    // Tetap lanjut meski penyimpanan Drive gagal
  }
  return { driveUrl: driveUrl, blob: blob };
}

/**
 * Menyusun isi pesan notifikasi WhatsApp lengkap untuk peserta (termasuk tautan langsung QR Code).
 */
function buildWhatsAppTicketMessage(ticket, qrUrl, driveUrl) {
  const lines = [
    '✅ *PENDAFTARAN BERHASIL — FUN RUN RAMADHAN 2027*',
    '_Berlari Menjemput Berkah, Melangkah Menuju Ramadhan_',
    '',
    'Halo *' + String(ticket.nama || '').trim().toUpperCase() + '*,',
    'Terima kasih telah mendaftar! Data Anda sudah tercatat di sistem kami.',
    '',
    '🎫 *Nomor BIB:* ' + String(ticket.bib || '-'),
    '🏷️ *Nama di BIB:* ' + String(ticket.namaBib || '-'),
    String(ticket.nip || '').trim().toUpperCase() === 'UMUM'
      ? '👥 *Kategori:* Peserta Umum (Non-Karyawan)'
      : '🪪 *NIP Karyawan:* ' + String(ticket.nip || '-'),
    '📅 *Tanggal Daftar:* ' + String(ticket.tanggalDaftar || '-'),
  ];

  if (qrUrl) {
    lines.push('');
    lines.push('📲 *QR Code Check-In:*');
    lines.push(qrUrl);
  }
  if (driveUrl) {
    lines.push('💾 *Arsip QR (Drive):* ' + driveUrl);
  }

  lines.push('');
  lines.push('Tunjukkan *QR Code* pada pesan/tautan di atas kepada panitia saat pengambilan Race Pack.');
  lines.push('Simpan pesan ini sebagai bukti registrasi resmi Anda.');

  return lines.join('\n');
}

/**
 * Mengirim notifikasi WhatsApp otomatis beserta gambar QR Code dan Nomor BIB
 * melalui gateway yang dikonfigurasi di Script Properties.
 */
function sendWhatsAppTicketNotification(ticket) {
  const phone = normalizeWhatsAppNumber(ticket && ticket.wa);
  const bib = String((ticket && ticket.bib) || '').trim();
  const qrUrl = buildQrImageUrl(bib);

  if (!phone || !bib) {
    return {
      sent: false,
      status: 'invalid_phone',
      phone: phone,
      qrUrl: qrUrl,
      message: 'Nomor WhatsApp atau Nomor BIB tidak valid.'
    };
  }

  const qrAsset = saveQrImageToDrive(bib, ticket.nama, qrUrl);
  const driveUrl = qrAsset.driveUrl || '';
  const qrBlob = qrAsset.blob || null;
  const props = PropertiesService.getScriptProperties();
  const token = String(props.getProperty('WA_TOKEN') || '').trim();
  const provider = String(props.getProperty('WA_PROVIDER') || 'fonnte').trim().toLowerCase();
  const domain = String(props.getProperty('WA_DOMAIN') || '').trim();
  const caption = buildWhatsAppTicketMessage(ticket, qrUrl, driveUrl);

  if (!token) {
    return {
      sent: false,
      status: 'not_configured',
      phone: phone,
      qrUrl: qrUrl,
      driveUrl: driveUrl,
      message: 'Token WA_TOKEN belum dikonfigurasi di Script Properties Apps Script.'
    };
  }

  try {
    let response;
    if (provider === 'wablas') {
      const baseUrl = (domain || 'https://pati.wablas.com').replace(/\/+$/, '');
      response = UrlFetchApp.fetch(baseUrl + '/api/send-image', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: token },
        payload: JSON.stringify({
          phone: phone,
          image: qrUrl,
          caption: caption
        }),
        muteHttpExceptions: true
      });
    } else if (provider === 'meta') {
      if (!domain) {
        return {
          sent: false,
          status: 'missing_phone_id',
          phone: phone,
          qrUrl: qrUrl,
          driveUrl: driveUrl,
          message: 'WA_DOMAIN (Phone Number ID Meta) belum diisi di Script Properties.'
        };
      }
      response = UrlFetchApp.fetch('https://graph.facebook.com/v20.0/' + encodeURIComponent(domain) + '/messages', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + token },
        payload: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'image',
          image: {
            link: qrUrl,
            caption: caption
          }
        }),
        muteHttpExceptions: true
      });
    } else {
      // Default: Fonnte (https://fonnte.com)
      // Kirim file PNG langsung agar gambar tampil pada paket berbayar tanpa kendala fetch URL;
      // pada paket gratis Fonnte (teks saja), tautan QR Code tetap ada di isi pesan.
      const fonntePayload = {
        target: phone,
        message: caption,
        filename: 'QR_' + bib + '.png',
        countryCode: '62'
      };
      if (qrBlob) {
        fonntePayload.file = qrBlob;
      } else {
        fonntePayload.url = qrUrl;
      }
      response = UrlFetchApp.fetch('https://api.fonnte.com/send', {
        method: 'post',
        headers: { Authorization: token },
        payload: fonntePayload,
        muteHttpExceptions: true
      });
    }

    const code = response.getResponseCode();
    const rawBody = response.getContentText() || '';
    let parsed = null;
    try {
      parsed = JSON.parse(rawBody);
    } catch (parseErr) {}

    const okHttp = code >= 200 && code < 300;
    const providerOk = parsed && typeof parsed.status === 'boolean' ? parsed.status : okHttp;

    if (okHttp && providerOk) {
      return {
        sent: true,
        status: 'sent',
        phone: phone,
        qrUrl: qrUrl,
        driveUrl: driveUrl,
        message: 'Notifikasi WhatsApp otomatis berhasil dikirim ke +' + phone
      };
    }

    return {
      sent: false,
      status: 'gateway_error',
      phone: phone,
      qrUrl: qrUrl,
      driveUrl: driveUrl,
      message: (parsed && (parsed.reason || parsed.message)) || ('Gateway merespons HTTP ' + code)
    };
  } catch (err) {
    return {
      sent: false,
      status: 'error',
      phone: phone,
      qrUrl: qrUrl,
      driveUrl: driveUrl,
      message: 'Gagal menghubungi gateway WhatsApp: ' + err.message
    };
  }
}

/**
 * Mengirim ulang notifikasi WhatsApp (QR + BIB) berdasarkan Nomor BIB peserta.
 */
function resendWhatsAppNotification(bibCode) {
  try {
    const cleanBib = String(bibCode || '').replace(/^['`"]+/, '').trim().toUpperCase();
    if (!cleanBib) {
      return { success: false, message: 'Nomor BIB tidak boleh kosong.' };
    }

    const participants = getParticipants();
    const found = participants.find(function(p) {
      return String(p.bib || '').replace(/^['`"]+/, '').trim().toUpperCase() === cleanBib;
    });

    if (!found) {
      return { success: false, message: 'Nomor BIB "' + cleanBib + '" tidak ditemukan.' };
    }

    const waResult = sendWhatsAppTicketNotification({
      bib: found.bib,
      nip: found.nip,
      nama: found.nama,
      namaBib: found.namaBib,
      wa: found.wa,
      tanggalDaftar: found.tanggalDaftar
    });

    return {
      success: Boolean(waResult && waResult.sent),
      waNotification: waResult,
      message: waResult.message
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengirim ulang WhatsApp: ' + err.message
    };
  }
}

/**
 * Fungsi uji cepat dari editor Apps Script.
 * Contoh: jalankan testWhatsAppSetup('081234567890')
 */
function testWhatsAppSetup(targetWa) {
  const result = sendWhatsAppTicketNotification({
    bib: '10001',
    nip: 'TEST',
    nama: 'PESERTA UJI COBA',
    namaBib: 'UJI COBA',
    wa: targetWa || '081234567890',
    tanggalDaftar: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd')
  });
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

