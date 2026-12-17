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
    const row = [
      Utilities.formatDate(new Date(), 'Asia/Tashkent', 'dd.MM.yyyy HH:mm'),
      clean(p.name, 80), clean(p.phone, 40), clean(p.plan, 80),
      clean(p.device, 120), clean(p.msg, 1000), clean(p.lang, 5)
    ];
    sh.appendRow(row);
    notify(row);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

/** Telegram alert. Token and chat id live in Project Settings -> Script properties: BOT_TOKEN, CHAT_ID. */
function notify(row) {
  try {
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty('BOT_TOKEN'), chat = props.getProperty('CHAT_ID');
    if (!token || !chat) return;
    const text = ['Новая заявка DINAMICA', 'Имя: ' + row[1], 'Телефон: ' + row[2], 'Тариф: ' + row[3],
      row[4] ? 'Техника: ' + row[4] : '', row[5] ? 'Проблема: ' + row[5] : '', row[0]].filter(String).join('\n');
    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post', payload: { chat_id: chat, text: text }, muteHttpExceptions: true
    });
  } catch (err) {}
}

function doGet() { return ContentService.createTextOutput('DINAMICA orders endpoint'); }
