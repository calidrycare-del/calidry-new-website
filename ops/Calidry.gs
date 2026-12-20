// Use a new private, owner-only Google Sheet. See WHATSAPP.md.
// Staff edit a separate workbook. No WhatsApp account access is required.
const ACTION = 'Calidry WhatsApp Pickup';
const ZONE = 'Asia/Kolkata';
const AGE = 30 * 24 * 3600 * 1000;
const REF = /^CD-[A-HJ-NP-Z2-9]{8}$/;
const CLICK = /^[A-Za-z0-9_][A-Za-z0-9_-]{5,511}$/;
const CONFIRMED = ['Google Click ID','Conversion Name','Conversion Time','Order ID'];

function settings_() { return PropertiesService.getScriptProperties(); }
function locked_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(12000);
  try { return fn(); }
  finally { try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); } }
}
function setup() {
  const owner = SpreadsheetApp.getActiveSpreadsheet();
  const props = settings_();
  if (!owner || owner.getSheets().length !== 1 || owner.getSheets()[0].getLastRow() ||
      props.getProperty('OWNER_BOOK_ID') || props.getProperty('STAFF_BOOK_ID')) {
    throw Error('Start once from a new blank private spreadsheet.');
  }
  if ((props.getProperty('CALIDRY_LOG_SECRET') || '').length < 32) throw Error('Set the secret in Script Properties first.');
  owner.setSpreadsheetTimeZone(ZONE);
  const clicks = owner.getSheets()[0].setName('Clicks');
  clicks.appendRow(['Reference','Google Click ID','Captured at IST']);
  clicks.getRange('A:B').setNumberFormat('@');
  clicks.setFrozenRows(1);
  // Data Manager reads the first tab. Isolate only eligible rows in a new file.
  const ads = SpreadsheetApp.create('Calidry Google Ads confirmed pickups');
  ads.setSpreadsheetTimeZone(ZONE);
  const output = ads.getSheets()[0].setName('Confirmed');
  output.getRange('A:D').setNumberFormat('@');
  output.appendRow(CONFIRMED);
  output.setFrozenRows(1);
  const staff = SpreadsheetApp.create('Calidry WhatsApp pickup log');
  staff.setSpreadsheetTimeZone(ZONE);
  props.setProperties({OWNER_BOOK_ID:owner.getId(),STAFF_BOOK_ID:staff.getId(),ADS_BOOK_ID:ads.getId()});
  const sheet = staff.getSheets()[0].setName('Pickups');
  sheet.appendRow(['Reference','Status','Confirmed at IST']);
  sheet.setFrozenRows(1);
  sheet.getRange('A2:A').setNumberFormat('@').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied('=REGEXMATCH(A2,"^CD-[A-HJ-NP-Z2-9]{8}$")').setAllowInvalid(false).build());
  sheet.getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Received','Confirmed','Cancelled'],true).setAllowInvalid(false).build());
  sheet.getRange('C2:C').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.setColumnWidths(1,2,145);
  sheet.setColumnWidth(3,185);
  ['A1:C1','C2:C'].forEach(a1=>{
    const protection = sheet.getRange(a1).protect();
    protection.addEditor(Session.getEffectiveUser());
    protection.removeEditors(protection.getEditors());
    if (protection.canDomainEdit()) protection.setDomainEdit(false);
  });
  ScriptApp.newTrigger('recordConfirmation').forSpreadsheet(staff).onEdit().create();
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(15).create();
  console.log('Connect only this file to Google Ads Data Manager: ' + ads.getUrl());
  console.log('Share only the separate pickup log with trusted staff: ' + staff.getUrl());
}
function doPost(e) {
  const respond = ok => ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
  try {
    const secret = settings_().getProperty('CALIDRY_LOG_SECRET');
    if (!secret || secret.length < 32 || !e || !e.postData || e.postData.contents.length > 2048) return respond(false);
    const x = JSON.parse(e.postData.contents);
    if (!x || x.secret !== secret || x.consent !== true ||
        typeof x.ref !== 'string' || !REF.test(x.ref) ||
        typeof x.gclid !== 'string' || !CLICK.test(x.gclid)) return respond(false);
    const result = locked_(()=>{
      const sh = SpreadsheetApp.openById(settings_().getProperty('OWNER_BOOK_ID')).getSheetByName('Clicks');
      const rows = rows_(sh,3);
      const prior = rows.find(row=>row[0] === x.ref);
      if (prior) return prior[1] === x.gclid;
      const n = sh.getLastRow() + 1;
      ensureRows_(sh,n);
      sh.getRange(n,1,1,2).setNumberFormat('@');
      sh.getRange(n,1,1,3).setValues([[x.ref,x.gclid,new Date()]]);
      return true;
    });
    return respond(result);
  } catch (err) { return respond(false); }
}
function rows_(sh,width) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2,1,n,width).getValues() : [];
}
function ensureRows_(sheet,n) {
  if (n > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), n - sheet.getMaxRows());
}
function recordConfirmation(e) {
  if (!e || e.source.getId() !== settings_().getProperty('STAFF_BOOK_ID')) return;
  const r = e.range, sheet = r.getSheet();
  if (sheet.getName() !== 'Pickups' || r.getRow() < 2 || r.getColumn() > 2) return;
  if (r.getColumn() === 1 && r.getNumRows() === 1 && r.getNumColumns() === 1 && !e.oldValue) return;
  locked_(()=>{
    const values = sheet.getRange(r.getRow(),1,r.getNumRows(),3).getValues();
    const dates = values.map(([ref,status,stamp])=>{
      if (!REF.test(ref) || status !== 'Confirmed') return [''];
      // Require explicit re-confirmation if an existing reference is corrected.
      if (r.getColumn() === 1) return [''];
      return [stamp instanceof Date ? stamp : new Date()];
    });
    sheet.getRange(r.getRow(),3,dates.length,1).setValues(dates);
  });
}
// Fail closed for duplicate staff entries, invalid dates and unconfirmed requests.
function exportRows_(clicks, bookings, now) {
  const matches = new Map(), counts = new Map();
  for (const [ref,id,stamp] of clicks) {
    if (REF.test(ref) && CLICK.test(id) && stamp instanceof Date && stamp <= now && now-stamp < AGE)
      matches.set(ref,id);
  }
  for (const [ref] of bookings) counts.set(ref, (counts.get(ref)||0)+1);
  const out = [];
  for (const [ref,status,stamp] of bookings) {
    if (!matches.has(ref) || counts.get(ref)!==1 || status!=='Confirmed' ||
        !(stamp instanceof Date) || stamp>now || now-stamp>=AGE) continue;
    out.push([matches.get(ref),ACTION,Utilities.formatDate(stamp,ZONE,"yyyy-MM-dd'T'HH:mm:ss")+'+05:30',ref]);
  }
  return out;
}
function sync() {
  locked_(()=>{
    const props = settings_();
    const privateBook = SpreadsheetApp.openById(props.getProperty('OWNER_BOOK_ID'));
    const input = SpreadsheetApp.openById(props.getProperty('STAFF_BOOK_ID')).getSheetByName('Pickups');
    const sh = privateBook.getSheetByName('Clicks');
    const dest = SpreadsheetApp.openById(props.getProperty('ADS_BOOK_ID')).getSheetByName('Confirmed');
    if (dest.getIndex() !== 1) throw Error('The Confirmed tab must be first in the Ads workbook.');
    const now = new Date();
    const clicks = rows_(sh,3);
    const out = exportRows_(clicks,rows_(input,3),now);
    const count = Math.max(out.length,dest.getLastRow()-1);
    if (count) {
      ensureRows_(dest,count+1);
      while (out.length < count) out.push(['','','','']);
      dest.getRange(2,1,count,4).setNumberFormat('@').setValues(out);
    }
    // Incoming records are appended in order. Drop expired rows from the active table.
    let expired = 0;
    while (expired < clicks.length && clicks[expired][2] instanceof Date && now-clicks[expired][2] >= AGE) expired++;
    if (expired) sh.deleteRows(2,expired);
  });
}
