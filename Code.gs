/**
 * Shared Expenses – Google Apps Script backend
 * Paste this into Extensions > Apps Script of your Google Sheet.
 * Change PASSCODE below, then Deploy > New deployment > Web app.
 */

const PASSCODE = 'change-this-passcode';   // <-- set your own, share only with your friend
const SHEET_NAME = 'Entries';
const HEADERS = ['id', 'date', 'type', 'category', 'amount', 'note', 'by', 'receipt', 'created', 'deleted'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Stop text like "=SUM(...)" being treated as a formula in the sheet
function safeText_(v) {
  const s = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function isDate_(d) { return Object.prototype.toString.call(d) === '[object Date]'; }
function fmtDate_(d) {
  return isDate_(d)
    ? Utilities.formatDate(d, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd')
    : String(d || '');
}

// Read all entries
function doGet(e) {
  if ((e.parameter.key || '') !== PASSCODE) return json_({ ok: false, error: 'Wrong passcode' });
  const values = getSheet_().getDataRange().getValues();
  const head = values.shift();
  const entries = values
    .map(r => Object.fromEntries(head.map((k, i) => [k, r[i]])))
    .filter(r => r.id && !r.deleted)
    .map(r => ({
      id: r.id,
      date: fmtDate_(r.date),
      type: r.type,
      category: r.category,
      amount: Number(r.amount) || 0,
      note: r.note,
      by: r.by,
      receipt: r.receipt,
      created: isDate_(r.created) ? r.created.toISOString() : String(r.created || '')
    }));
  return json_({ ok: true, entries: entries });
}

// Add or delete an entry
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Bad request' }); }
  if (body.key !== PASSCODE) return json_({ ok: false, error: 'Wrong passcode' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = getSheet_();

    if (body.action === 'add') {
      const x = body.entry || {};
      const amount = Number(x.amount);
      if (!x.date || !x.type || !(amount > 0)) return json_({ ok: false, error: 'Date, type and amount are required' });
      if (['given', 'spent', 'returned'].indexOf(x.type) < 0) return json_({ ok: false, error: 'Unknown type' });
      const id = Utilities.getUuid();
      sh.appendRow([id, x.date, x.type, safeText_(x.category), amount, safeText_(x.note),
                    safeText_(x.by), safeText_(x.receipt), new Date(), '']);
      return json_({ ok: true, id: id });
    }

    if (body.action === 'delete') {
      const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (ids[i][0] === body.id) {
          // Soft delete: the row stays in the sheet, marked with the deletion time
          sh.getRange(i + 2, HEADERS.indexOf('deleted') + 1).setValue(new Date());
          return json_({ ok: true });
        }
      }
      return json_({ ok: false, error: 'Entry not found' });
    }

    return json_({ ok: false, error: 'Unknown action' });
  } finally {
    lock.releaseLock();
  }
}
