/**
 * DINAMICA: orders from the website -> Google Sheet.
 * Setup: Google Sheet -> Extensions -> Apps Script -> paste this -> Deploy -> New deployment
 *        -> type "Web app", Execute as: Me, Who has access: Anyone -> copy the /exec URL.
 */
const SHEET_NAME = 'Заявки';
const HEADERS = ['Дата', 'Имя', 'Телефон', 'Тариф', 'Техника и бренд', 'Что случилось', 'Язык'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow(HEADERS);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    }
    const clean = (v, n) => String(v || '').replace(/^[=+\-@]/, "'$&").slice(0, n); // no formula injection
    sh.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Tashkent', 'dd.MM.yyyy HH:mm'),
      clean(p.name, 80), clean(p.phone, 40), clean(p.plan, 80),
      clean(p.device, 120), clean(p.msg, 1000), clean(p.lang, 5)
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return ContentService.createTextOutput('DINAMICA orders endpoint'); }
