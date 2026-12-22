// End-to-End-Test aller Abläufe im Browser (Playwright + lokaler Entwicklungsserver).
// Voraussetzung: dev/server.mjs läuft auf BASE_URL mit frisch eingerichteter Datenbank
// (schema.sql + app.set_access_codes(SITE_PASSWORD, TEACHER_CODE), Standard: 'test-seite' / 'Test-Code').
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import pg from 'pg';

// Playwright wird per require geladen, damit auch eine global installierte Version gefunden wird
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:8080';
const SITE_PW = process.env.SITE_PASSWORD || 'test-seite';
// Für den Admin-Test (Admin-Rechte wie im SQL Editor vergeben); ohne Angabe wird er übersprungen
const DB_URL = process.env.DATABASE_URL || '';
const TEACHER_CODE = process.env.TEACHER_CODE || 'Test-Code';
const SHOTS = process.env.SHOTS || path.resolve('screenshots');
await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const run = Date.now().toString(36);
let step = 0;
const log = (msg) => console.log(`  ✓ ${String(++step).padStart(2, '0')} ${msg}`);

async function newPage(viewport = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/status of 400/.test(m.text())) errors.push(`console: ${m.text()}`); });
  page.on('dialog', (d) => d.accept());
  return page;
}
const shot = (page, name, fullPage = true) => page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage });
const rpc = (page, fn, params) => page.evaluate(async ([f, p]) => {
  const r = await fetch(`/rest/v1/rpc/${f}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
  return r.json();
}, [fn, params]);

async function gotoHash(page, hash, waitFor) {
  const same = await page.evaluate((h) => location.hash === h, hash);
  if (same) await page.reload();
  else await page.evaluate((h) => { location.hash = h; }, hash);
  if (!waitFor) return;
  try {
    await page.waitForSelector(waitFor);
  } catch (e) {
    const info = await page.evaluate(() => ({ hash: location.hash, main: document.querySelector('main').innerText.slice(0, 400) }));
    console.error('Navigation hängt:', JSON.stringify(info), '\nBrowser-Fehler:', errors.join(' | '));
    throw e;
  }
}
// CSV-Download für Google My Maps auslösen und Inhalt zurückgeben
async function downloadMapCsv(page, name) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#mymaps-csv')]);
  const file = path.join(SHOTS, name);
  await dl.saveAs(file);
  const buf = await readFile(file);
  // Genau zwei Spalten, keine unsichtbaren Zeichen (kein BOM, kein \r, keine Anführungszeichen in der Kopfzeile)
  assert.ok(buf.subarray(0, 18).equals(Buffer.from('Name,Beschreibung\n')), `Kopfzeile: ${JSON.stringify(buf.subarray(0, 24).toString('latin1'))}`);
  assert.equal(buf.includes(0x0d), false, 'kein \\r in der Datei');
  return { name: dl.suggestedFilename(), text: buf.toString('utf8') };
}
const gotoClasses = (page) => gotoHash(page, '#/lehrkraft', 'h1:has-text("Meine Klassen")');

async function passGate(page) {
  await page.goto(BASE);
  await page.fill('#gate-form input[name=password]', 'falsch');
  await page.click('#gate-form button[type=submit]');
  await page.waitForSelector('#gate-form .form-error:not([hidden])');
  await page.fill('#gate-form input[name=password]', SITE_PW);
  await page.click('#gate-form button[type=submit]');
}

// ---------------------------------------------------------------------
console.log('Lehrkraft: Registrierung & Klassen');
const teacher = await newPage();
await passGate(teacher);
await teacher.waitForSelector('#login-form');
await shot(teacher, '01-schueler-login');
await teacher.click('footer a:has-text("Lehrkräfte-Ansicht")');
await teacher.click('a:has-text("Benutzerkonto registrieren")');
let tEmail = `beispiel-${run}@schule.example`;
await teacher.fill('input[name=first_name]', 'Jana');
await teacher.fill('input[name=last_name]', 'Beispiel');
await teacher.fill('input[name=email]', tEmail);
await teacher.fill('input[name=password]', 'geheim123');
await teacher.fill('input[name=password2]', 'geheim124');
await teacher.fill('input[name=teacher_code]', TEACHER_CODE);
await teacher.click('#treg-form button[type=submit]');
await teacher.waitForSelector('#treg-form .form-error:has-text("stimmen nicht")');
await teacher.fill('input[name=password2]', 'geheim123');
await teacher.fill('input[name=teacher_code]', 'XYZ');
await teacher.click('#treg-form button[type=submit]');
await teacher.waitForSelector('#treg-form .form-error:has-text("Lehrkräfte-Code")');
await teacher.fill('input[name=teacher_code]', TEACHER_CODE.toLowerCase());
await teacher.click('#treg-form button[type=submit]');
await teacher.waitForSelector('h1:has-text("Meine Klassen")');
log('Lehrkraft registriert (Passwortbestätigung + Lehrkräfte-Code geprüft)');

async function createClass(grade, name) {
  await teacher.click('#wizard-open');
  await teacher.click(`[data-grade="${grade}"]`);
  await teacher.fill('#wizard-form input[name=name]', name);
  await teacher.click('#wizard-form button[type=submit]');
  await teacher.waitForSelector('.join-code--big');
  const code = (await teacher.textContent('.join-code--big')).trim();
  await teacher.click('#wizard-close');
  return code;
}
const code9 = await createClass('9', '9b');
const code11 = await createClass('11', 'E-Phase PoWi 1');
assert.match(code9, /^[A-Z2-9]{6}$/);
assert.notEqual(code9, code11);
log(`Klassen angelegt (9b: ${code9}, E-Phase: ${code11})`);

await teacher.click('.subnav a:has-text("Profil")');
await teacher.waitForSelector('#profile-form');
// Ohne eigenen Anzeigenamen gilt "Vorname Nachname": das Feld bleibt leer
assert.equal(await teacher.inputValue('#profile-form input[name=display_name]'), '');
assert.equal(await teacher.inputValue('#profile-form input[name=email]'), tEmail);
assert.equal(await teacher.isHidden('#email-confirm'), true);
await teacher.fill('#profile-form input[name=display_name]', 'Frau Beispiel');
await teacher.fill('#profile-form input[name=contact_phone]', '0561 123456');
await teacher.click('#profile-form button[type=submit]');
await teacher.waitForSelector('.toast:has-text("gespeichert")');
log('Notfallkontakt gespeichert');

// Profil = Benutzerkonto: Nachname und Login-Adresse ändern (neue Adresse nur mit Passwort)
const tEmailNew = `jana-${run}@schule.example`;
await teacher.fill('#profile-form input[name=last_name]', 'Beispiel-Neu');
await teacher.fill('#profile-form input[name=email]', tEmailNew.toUpperCase());
assert.equal(await teacher.isVisible('#email-confirm'), true);
await teacher.click('#profile-form button[type=submit]');
await teacher.waitForSelector('#profile-form .form-error:has-text("aktuellen Passwort")');
await teacher.fill('#profile-form input[name=password]', 'falsch123');
await teacher.click('#profile-form button[type=submit]');
await teacher.waitForSelector('#profile-form .form-error:has-text("nicht korrekt")');
await teacher.fill('#profile-form input[name=password]', 'geheim123');
await teacher.click('#profile-form button[type=submit]');
await teacher.waitForSelector(`.toast:has-text("${tEmailNew}")`);
await teacher.waitForFunction((e) => document.querySelector('#profile-form input[name=email]')?.value === e, tEmailNew);
assert.equal(await teacher.inputValue('#profile-form input[name=last_name]'), 'Beispiel-Neu');
assert.equal(await teacher.inputValue('#profile-form input[name=display_name]'), 'Frau Beispiel');
assert.match(await teacher.textContent('.band'), new RegExp(`Jana Beispiel-Neu · ${tEmailNew}`));
const loginOld = await rpc(teacher, 'teacher_login', { p_email: tEmail, p_password: 'geheim123' });
assert.match(loginOld.error || '', /falsch/, JSON.stringify(loginOld));
const loginNew = await rpc(teacher, 'teacher_login', { p_email: tEmailNew, p_password: 'geheim123' });
assert.ok(loginNew.token, JSON.stringify(loginNew));
tEmail = tEmailNew;
log('Profil ändert das Benutzerkonto: Name und Login-Adresse (nur mit Passwort); alte Adresse gilt nicht mehr');

// ---------------------------------------------------------------------
console.log('Schüler: Registrierung, Klasse, Steckbrief, Klassenteam');
const student = await newPage({ width: 390, height: 844 });
await passGate(student);
await student.click('a:has-text("Jetzt registrieren")');
const sEmail = `max-${run}@schule.example`;
await student.fill('input[name=first_name]', 'Max');
await student.fill('input[name=last_name]', 'Mustermann');
await student.fill('input[name=email]', sEmail);
await student.fill('input[name=password]', 'schueler1');
await student.fill('input[name=password2]', 'schueler1');
await student.click('#register-form button[type=submit]');
await student.waitForSelector('#join-form');
await student.waitForSelector('#join-hint:has-text("nicht das Passwort für die Seite")');
// Seitenpasswort statt Klassencode: eigener Hinweis, ohne Anfrage an den Server
await student.fill('#join-form input[name=code]', SITE_PW.toUpperCase()); // Feld hat maxlength 10
await student.click('#join-form button[type=submit]');
await student.waitForSelector('#join-form .form-error:has-text("Das ist das Passwort für die Seite")');
// falsche Länge und verwechselbare Zeichen
await student.fill('#join-form input[name=code]', 'ABC');
await student.click('#join-form button[type=submit]');
await student.waitForSelector('#join-form .form-error:has-text("genau 6 Zeichen – du hast 3")');
await student.fill('#join-form input[name=code]', 'FALSCH');
await student.click('#join-form button[type=submit]');
await student.waitForSelector('#join-form .form-error:has-text("I, L, O, 0 und 1")');
// gültig aussehender, aber unbekannter Code: Antwort des Servers mit Zusatz
const unbekannt = [code9, code11].includes('ZZZZZZ') ? 'YYYYYY' : 'ZZZZZZ';
await student.fill('#join-form input[name=code]', unbekannt);
await student.click('#join-form button[type=submit]');
await student.waitForSelector('#join-form .form-error:has-text("nicht bekannt")');
await student.waitForSelector('#join-form .form-error:has-text("Frag im Zweifel deine Lehrkraft")');
await student.fill('#join-form input[name=code]', code9.toLowerCase());
await student.click('#join-form button[type=submit]');
await student.waitForSelector('#steckbrief-form');
log('Schüler registriert und Klasse beigetreten (Seitenpasswort, falsche Länge, verwechselbare Zeichen und unbekannter Code abgewiesen)');

await student.fill('input[name=company_name]', 'Autohaus Kassel GmbH');
await student.fill('input[name=company_street]', 'Werkstraße 5');
await student.fill('input[name=company_zip]', '34117');
await student.fill('input[name=company_city]', 'Kassel');
await student.fill('input[name=distance_km]', '12,5');
await student.fill('input[name=job_title]', 'Kfz-Mechatroniker');
assert.equal(await student.isHidden('#lodging-fields'), true);
await student.check('input[name=lodging_away][value=true]');
assert.equal(await student.isVisible('#lodging-fields'), true);
await student.fill('input[name=lodging_name]', 'Erika Mustermann');
await student.fill('input[name=lodging_relation]', 'Oma');
await shot(student, '02-schueler-steckbrief-mobil');
await student.click('#steckbrief-form button[type=submit]');
await student.waitForSelector('#team-form');
await student.fill('textarea[name=class_team]', 'FEI, MÜL; sch KRA');
await student.waitForSelector('#kuerzel-preview .chip >> nth=3');
await student.click('#team-form button[type=submit]');
await student.waitForSelector('h1:has-text("Praktikums-Dashboard")');
const notice = await student.textContent('.notice--danger');
assert.match(notice, /Betreuungsperson/);
assert.match(notice, /Kontaktmöglichkeit im Notfall/);
assert.doesNotMatch(notice, /Klassenteam/);
assert.match(await student.textContent('#praktikumsbesuch'), /spätestens am ersten Tag deines Praktikums/);
assert.match(await student.textContent('.card--sick'), /Im Krankheitsfall meldest du dich bitte frühzeitig ab[\s\S]*per E-Mail bei deiner PoWi-Lehrerin/);
assert.match(await student.textContent('.card--emergency'), /Frau Beispiel[\s\S]*0561 123456/);
await shot(student, '03-schueler-dashboard-mobil');
log('Steckbrief, Unterkunft, Klassenteam gespeichert; roter Hinweis zeigt fehlende Angaben');

await student.click('.notice--danger a:has-text("jetzt eintragen") >> nth=0');
await student.waitForSelector('#steckbrief-form');
await student.fill('input[name=supervisor_name]', 'Herr Schrauber');
await student.fill('input[name=supervisor_email]', 'kein-email');
await student.click('#steckbrief-form button[type=submit]');
await student.waitForSelector('#steckbrief-form .form-error:has-text("ungültig")');
await student.fill('input[name=supervisor_email]', 'schrauber@autohaus.example');
await student.fill('input[name=supervisor_phone]', '0561 998877');
await student.fill('textarea[name=lodging_contact]', '0170 1234567');
await student.click('#steckbrief-form button[type=submit]');
await student.waitForSelector('h1:has-text("Praktikums-Dashboard")');
assert.equal(await student.locator('.notice--danger').count(), 0);
await student.waitForSelector('.sheet.margin-clearing .done-badge');
await student.waitForTimeout(1900);
await shot(student, '03b-schueler-rand-verschwindet-mobil');
log('Fehlende Angaben nachgetragen → roter Hinweis verschwindet (ungültige E-Mail abgewiesen)');

// Weitere Schüler über die Schnittstelle anlegen
async function apiStudent(first, last, code, data) {
  const reg = await rpc(student, 'student_register', { p_site_password: SITE_PW, p_first_name: first, p_last_name: last, p_email: `${first.toLowerCase()}-${run}@schule.example`, p_password: 'passwort1' });
  assert.ok(reg.token, JSON.stringify(reg));
  const j = await rpc(student, 'student_join_class', { p_token: reg.token, p_code: code });
  assert.ok(j.ok, JSON.stringify(j));
  if (data) {
    const s = await rpc(student, 'student_save_profile', { p_token: reg.token, p_data: data });
    assert.ok(s.ok, JSON.stringify(s));
  }
  return reg.token;
}
const tokLea = await apiStudent('Lea', 'Albrecht', code9, { company_name: 'Zahnarztpraxis Dr. Weiß', company_city: 'Baunatal', company_zip: '34225', distance_km: '9', class_team: 'fei mül', lodging_away: 'false' });
const tokSen = await apiStudent('Şenol', 'Yılmaz', code9, { company_name: 'Bäckerei Ölçer', company_street: 'Holländische Str. 1', company_zip: '34127', company_city: 'Kassel', distance_km: '3,2', job_title: 'Bäcker', supervisor_name: 'Frau Öztürk', class_team: 'FEI', lodging_away: 'false' });
const tokTom = await apiStudent('Tom', 'Becker', code9, { company_name: 'Architekturbüro Nord', distance_km: '48', class_team: 'Fei, Kra', lodging_away: 'true', lodging_name: 'Tante Inge' });
log('Drei weitere Schüler angelegt (u. a. mit türkischen Sonderzeichen)');

// ---------------------------------------------------------------------
console.log('Lehrkraft: Klassenansicht, Sortierung, Klassenteam');
await gotoClasses(teacher);
await teacher.click('a.class-card:has-text("9b")');
await teacher.waitForSelector('.student-table');
const rows = async () => teacher.$$eval('.student-table tbody tr td:nth-child(2) a', (as) => as.map((a) => a.textContent.trim()));
const expectRows = async (expected) => {
  await teacher.waitForFunction((exp) => JSON.stringify([...document.querySelectorAll('.student-table tbody tr td:nth-child(2) a')].map((a) => a.textContent.trim())) === exp, JSON.stringify(expected), { timeout: 5000 }).catch(() => {});
  assert.deepEqual(await rows(), expected);
};
await expectRows(['Albrecht, Lea', 'Becker, Tom', 'Mustermann, Max', 'Yılmaz, Şenol']);
const icons = await teacher.$$eval('.student-table tbody tr', (trs) => trs.map((tr) => !!tr.querySelector('td.col-icon svg')));
assert.deepEqual(icons, [false, true, true, false]);
await teacher.selectOption('#sort-select', 'km');
await expectRows(['Yılmaz, Şenol', 'Albrecht, Lea', 'Mustermann, Max', 'Becker, Tom']);
await teacher.selectOption('#sort-select', 'company');
await expectRows(['Becker, Tom', 'Mustermann, Max', 'Yılmaz, Şenol', 'Albrecht, Lea']);
await teacher.selectOption('#sort-select', 'name');
log('Schülerliste mit Koffer-Symbol; Sortierung nach Name, km und Betrieb korrekt');

// Alle vier haben noch kein Format; Tom hat weder PLZ noch Ort und fehlt deshalb in der Datei
assert.match(await teacher.textContent('.map-export'), /Nicht enthalten, weil PLZ und Ort fehlen: Tom Becker/);
const csv1 = await downloadMapCsv(teacher, 'mymaps-1.csv');
assert.equal(csv1.name, 'Praktikumsorte_9b_Format_offen.csv');
assert.equal(csv1.text, [
  'Name,Beschreibung',
  'Lea Albrecht (Zahnarztpraxis Dr. Weiß),"34225 Baunatal, Deutschland"',
  'Max Mustermann (Autohaus Kassel GmbH),"Werkstraße 5, 34117 Kassel, Deutschland"',
  'Şenol Yılmaz (Bäckerei Ölçer),"Holländische Str. 1, 34127 Kassel, Deutschland"',
].join('\n'));
await teacher.click('.map-export__help summary');
await shot(teacher, '03b-lehrkraft-mymaps-export');
log('CSV für Google My Maps: nur Format „noch nicht festgelegt“, Spalten Name (mit Betrieb) und Beschreibung (Adresse), UTF-8');

const sizes = await teacher.$$eval('.cloud__item', (bs) => Object.fromEntries(bs.map((b) => [b.dataset.kuerzel, parseFloat(b.style.fontSize)])));
assert.ok(sizes.FEI > sizes['MÜL'] && sizes['MÜL'] > sizes.SCH, JSON.stringify(sizes));
assert.deepEqual(await teacher.$$eval('.cloud__item', (bs) => bs.map((b) => b.firstChild.textContent)), ['FEI', 'KRA', 'MÜL', 'SCH']);
assert.equal(sizes.KRA, sizes['MÜL']);
await teacher.click('[data-kuerzel="MÜL"]');
await teacher.waitForSelector('.cloud-detail');
assert.match(await teacher.textContent('.cloud-detail'), /Lea Albrecht, Max Mustermann/);
log(`Klassenteam-Wolke: Schriftgröße nach Häufigkeit ${JSON.stringify(sizes)}; Klick zeigt Schüler`);

await teacher.click('.settings summary');
await teacher.check('#cover-form input[name=cover][value="1"]', { force: true });
await teacher.click('#cover-form button[type=submit]');
await teacher.waitForSelector('.toast:has-text("Umschlagfarbe")');
await teacher.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--cover').trim() === '#17804b');
const coverState = await rpc(student, 'student_get_state', { p_token: tokLea });
assert.equal(coverState.class.cover, 1);
log('Umschlagfarbe der Klasse geändert (Lehrkraft- und Schüleransicht)');

// ---------------------------------------------------------------------
console.log('Lehrkraft: Praktikumsbesuche / Videocalls / Nachrichten');
async function openStudent(name) {
  await gotoClasses(teacher);
  await teacher.click('a.class-card:has-text("9b")');
  await teacher.click(`.student-table a:has-text("${name}")`);
  await teacher.waitForSelector('#visit-form');
}
async function setVisit(format, by, teacherName) {
  await teacher.check(`#visit-form input[name=format][value="${format}"]`);
  if (by) await teacher.check(`#visit-form input[name=by][value="${by}"]`);
  if (teacherName !== undefined) await teacher.fill('#visit-form input[name=teacher_name]', teacherName);
  await teacher.click('#visit-form button[type=submit]');
  await teacher.waitForSelector('.toast:has-text("Gespeichert")');
  await teacher.waitForTimeout(150);
}

await openStudent('Mustermann, Max');
assert.equal(await teacher.locator('#pdf-btn').count(), 0);
await setVisit('praesenz', 'me');
await openStudent('Becker, Tom');
await setVisit('praesenz', 'me');
await openStudent('Albrecht, Lea');
await setVisit('video');
await teacher.click('.band__crumbs a:has-text("9b")');
await teacher.waitForSelector('.notice--danger');
const warn = await teacher.textContent('.notice--danger');
assert.match(warn, /Praktikumsbesuche durch mich:.*Tom Becker, Max Mustermann/s);
assert.match(warn, /Videocall:.*Lea Albrecht/s);
log('Roter Hinweis: Schüler ohne Information werden oben aufgeführt');

// Nach dem Festlegen bleibt nur Şenol übrig
assert.match(await teacher.textContent('.map-export'), /noch nicht festgelegt ist \(aktuell: 1\)/);
assert.equal(await teacher.locator('.map-export .text-danger').count(), 0);
const csv2 = await downloadMapCsv(teacher, 'mymaps-2.csv');
assert.equal(csv2.text, 'Name,Beschreibung\nŞenol Yılmaz (Bäckerei Ölçer),"Holländische Str. 1, 34127 Kassel, Deutschland"');
log('CSV für Google My Maps enthält nach dem Festlegen nur noch die offenen Schüler');

await teacher.click('[data-toggle-panel="me"]');
await teacher.waitForSelector('#message-panel');
await teacher.fill('#class-msg-form textarea', 'Ich besuche euch in der 2. Woche. Infos: https://example.org/praktikum');
await teacher.click('#class-msg-form button[type=submit]');
await teacher.waitForSelector('.toast:has-text("Sammelnachricht")');
await teacher.waitForSelector('#message-panel .msg-group--class');
let warn2 = await teacher.textContent('.notice--danger');
assert.doesNotMatch(warn2, /Praktikumsbesuche durch mich/);
await teacher.click('#message-panel details:has-text("Becker, Tom") summary');
await teacher.fill('.indiv-form[data-student] textarea >> nth=0', 'Tom, ich komme am Dienstag um 10 Uhr.');
await teacher.click('.indiv-form button[type=submit] >> nth=0');
await teacher.waitForSelector('.msg-group--individual');
const groups = await teacher.$$eval('.msg-group', (gs) => gs.map((g) => [g.querySelector('.msg-group__label').textContent, g.querySelector('.msg-group__who').textContent]));
assert.equal(groups.length, 2);
assert.match(groups[0][1], /Max Mustermann/);
assert.match(groups[1][1], /Tom Becker/);
await shot(teacher, '04-lehrkraft-panel-besuche');
log('Sammelnachricht + individuelle Nachricht; Fenster zeigen, wer welche Nachricht sieht');

await teacher.click('[data-toggle-panel="video"]');
await teacher.fill('#class-msg-form textarea', 'Der Videocall läuft über BigBlueButton. Link folgt.');
await teacher.click('#class-msg-form button[type=submit]');
await teacher.waitForSelector('.toast:has-text("Sammelnachricht")');
await teacher.waitForTimeout(200);
assert.equal(await teacher.locator('.notice--danger').count(), 0);
log('Videocall-Sammelnachricht gespeichert → kein roter Hinweis mehr');

// Andere Lehrkraft
await openStudent('Yılmaz, Şenol');
await setVisit('praesenz', 'other', '');
const senState1 = await rpc(student, 'student_get_state', { p_token: tokSen });
assert.equal(senState1.visit.kind, 'other');
assert.equal(senState1.visit.teacher_name, null);
await setVisit('praesenz', 'other', 'Frau Müller-Lüdenscheidt');
await rpc(student, 'student_save_profile', { p_token: tokSen, p_data: { mobile_phone: '0151 2345678' } });
await teacher.reload();
await teacher.waitForSelector('#pdf-btn');
await shot(teacher, '05-lehrkraft-schuelerdetail-andere-lk');
const [download] = await Promise.all([teacher.waitForEvent('download'), teacher.click('#pdf-btn')]);
const pdfPath = path.join(SHOTS, download.suggestedFilename());
await download.saveAs(pdfPath);
const pdf = await PDFDocument.load(await readFile(pdfPath));
assert.equal(pdf.getPageCount(), 2);
assert.equal(download.suggestedFilename(), 'Praktikumsbesuch_Yilmaz_Senol.pdf');
log(`PDF für besuchende Lehrkraft erzeugt (${pdf.getPageCount()} Seiten: Infos + Gesprächsleitfaden)`);

// Termine
async function setAppointment(name, date, start, end, location) {
  await openStudent(name);
  await teacher.fill('#appt-form input[name=date]', date);
  await teacher.fill('#appt-form input[name=start]', start);
  if (end) await teacher.fill('#appt-form input[name=end]', end);
  if (location !== undefined) await teacher.fill('#appt-form input[name=location]', location);
  await teacher.click('#appt-form button[type=submit]');
  await teacher.waitForSelector('.toast:has-text("Termin wurde gespeichert")');
}
await setAppointment('Mustermann, Max', '2026-11-17', '10:00', '10:45');
await setAppointment('Becker, Tom', '2026-11-17', '10:30', '11:15');
await setAppointment('Albrecht, Lea', '2026-11-19', '14:00', '', 'https://bbb.example/raum-42');
await shot(teacher, '06-lehrkraft-schuelerdetail-termin');
log('Termine für Präsenz (durch mich) und Videocall festgelegt');

// ---------------------------------------------------------------------
console.log('Schüler: Dashboard mit Besuchsinfos & Kalenderblatt');
await student.reload();
await student.waitForSelector('.cal-sheet');
const visitText = await student.textContent('#praktikumsbesuch');
assert.match(visitText, /Praktikumsbesuch in Präsenz\s*durch\s*Frau Beispiel/);
assert.match(visitText, /Ich besuche euch in der 2\. Woche/);
assert.match(await student.textContent('.cal-sheet__day'), /^17$/);
assert.match(await student.textContent('.cal-sheet__time'), /10:00 – 10:45/);
assert.ok(await student.locator('#mobile-form .text-danger').isVisible());
await student.locator('.cal-sheet').scrollIntoViewIfNeeded();
await shot(student, '07-schueler-dashboard-termin-mobil');
const [icsDl] = await Promise.all([student.waitForEvent('download'), student.click('#appt-ics')]);
const icsPath = path.join(SHOTS, 'schueler.ics');
await icsDl.saveAs(icsPath);
const ics = await readFile(icsPath, 'utf8');
assert.match(ics, /BEGIN:VEVENT/);
assert.match(ics, /DTSTART:20261117T090000Z/);
assert.match(ics, /DTEND:20261117T094500Z/);
log('Kalenderblatt + .ics-Export im Schüler-Dashboard (17.11. 10:00–10:45, UTC korrekt)');

const leaState = await rpc(student, 'student_get_state', { p_token: tokLea });
assert.equal(leaState.visit.kind, 'video');
assert.equal(leaState.visit.teacher_name, 'Frau Beispiel');
assert.match(leaState.visit.message, /BigBlueButton/);
assert.equal(leaState.visit.appointment.location, 'https://bbb.example/raum-42');
const tomState = await rpc(student, 'student_get_state', { p_token: tokTom });
assert.match(tomState.visit.message, /Dienstag um 10 Uhr/);
const senState2 = await rpc(student, 'student_get_state', { p_token: tokSen });
assert.equal(senState2.visit.teacher_name, 'Frau Müller-Lüdenscheidt');
assert.equal(senState2.visit.appointment, null);
log('Videocall / individuelle Nachricht / andere Lehrkraft kommen korrekt beim Schüler an');

// Darstellung für Şenol (andere Lehrkraft) und Lea (Video) prüfen
const sen = await newPage({ width: 1100, height: 900 });
await sen.goto(BASE);
await sen.evaluate(([t, pw]) => { localStorage.setItem('pk_site', pw); localStorage.setItem('pk_student_token', t); }, [tokSen, SITE_PW]);
await sen.reload();
await sen.waitForSelector('.task-box');
assert.match(await sen.textContent('.task-box'), /E-Mail bei Frau Müller-Lüdenscheidt/);
assert.equal(await sen.inputValue('#mobile-form input[name=mobile_phone]'), '0151 2345678');
await shot(sen, '08-schueler-andere-lehrkraft');
await sen.evaluate(([t]) => localStorage.setItem('pk_student_token', t), [tokLea]);
await sen.reload();
await sen.waitForSelector('.cal-sheet');
assert.match(await sen.textContent('#praktikumsbesuch'), /durch einen Videocall betreut/);
assert.equal(await sen.locator('#mobile-form').count(), 0);
await shot(sen, '09-schueler-videocall');
log('Schüleransichten für „andere Lehrkraft“ und „Videocall“ geprüft');

// ---------------------------------------------------------------------
console.log('Lehrkraft: Kalender & ICS');
await gotoHash(teacher, '#/lehrkraft/kalender', '.week');
await teacher.goto(`${BASE}/#/lehrkraft/kalender?woche=2026-11-16`);
await teacher.waitForSelector('.event');
assert.equal(await teacher.locator('.event').count(), 3);
const overlap = await teacher.$$eval('.event', (es) => es.map((e) => e.style.width));
assert.ok(overlap.filter((w) => w.includes('50%')).length === 2, JSON.stringify(overlap));
await shot(teacher, '10-lehrkraft-kalender');
await teacher.click('.cal-toolbar a:has-text("Nächste")');
await teacher.waitForSelector('.cal-empty');
await teacher.click('a:has-text("Zum letzten Termin")');
await teacher.waitForSelector('.event');
const [allIcs] = await Promise.all([teacher.waitForEvent('download'), teacher.click('#ics-all')]);
const allPath = path.join(SHOTS, 'alle.ics');
await allIcs.saveAs(allPath);
const all = await readFile(allPath, 'utf8');
assert.equal((all.match(/BEGIN:VEVENT/g) || []).length, 3);
assert.ok(all.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75), 'ICS-Zeilen > 75 Byte');
assert.match(all, /URL:https:\/\/bbb\.example\/raum-42/);
log('Wochenansicht (Überschneidung nebeneinander), Navigation, ICS-Export aller Termine');

// ---------------------------------------------------------------------
console.log('Passwort vergessen → Einmal-Code');
const forgot = await newPage({ width: 390, height: 844 });
await passGate(forgot);
await forgot.click('a:has-text("Passwort vergessen")');
await forgot.fill('#forgot-form input[name=email]', sEmail);
await forgot.click('#forgot-form button[type=submit]');
await forgot.waitForSelector('text=Anfrage gesendet');
await gotoClasses(teacher);
await teacher.waitForSelector('.request-list');
assert.match(await teacher.textContent('.request-list'), /Mustermann, Max/);
await teacher.click('[data-issue]');
await teacher.waitForSelector('.code-display');
const resetCode = (await teacher.textContent('.code-display')).trim();
assert.match(resetCode, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
await shot(teacher, '11-lehrkraft-passwort-anfrage');
await forgot.click('a:has-text("Mit Einmal-Code anmelden")');
await forgot.fill('#code-form input[name=email]', sEmail);
await forgot.fill('#code-form input[name=code]', 'AAAA-BBBB');
await forgot.click('#code-form button[type=submit]');
await forgot.waitForSelector('#code-form .form-error:not([hidden])');
await forgot.fill('#code-form input[name=code]', resetCode.toLowerCase());
await forgot.click('#code-form button[type=submit]');
await forgot.waitForSelector('#newpw-form');
// Eingeschränkte Sitzung darf keine Daten lesen/ändern
const restricted = await rpc(forgot, 'student_save_profile', { p_token: await forgot.evaluate(() => localStorage.getItem('pk_student_token')), p_data: { job_title: 'Hacker' } });
assert.equal(restricted.hint, 'must_change');
await forgot.fill('input[name=password]', 'neuesPasswort9');
await forgot.fill('input[name=password2]', 'neuesPasswort9');
await forgot.click('#newpw-form button[type=submit]');
await forgot.waitForSelector('h1:has-text("Praktikums-Dashboard")');
const reuse = await rpc(forgot, 'student_login_with_code', { p_email: sEmail, p_code: resetCode });
assert.match(reuse.error || '', /falsch/);
const oldPw = await rpc(forgot, 'student_login', { p_email: sEmail, p_password: 'schueler1' });
assert.match(oldPw.error || '', /falsch/);
const newPw = await rpc(forgot, 'student_login', { p_email: sEmail, p_password: 'neuesPasswort9' });
assert.ok(newPw.token);
await teacher.reload();
await teacher.waitForSelector('h1:has-text("Meine Klassen")');
assert.equal(await teacher.locator('.request-list').count(), 0);
log('Anfrage → Code (einmalig, 2 h) → Pflicht zum neuen Passwort; alter Code/altes Passwort ungültig');

// ---------------------------------------------------------------------
if (DB_URL) {
  console.log('Lehrkräfte: Passwort vergessen über die Administration');
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  await db.query('select app.set_admin($1)', [tEmail]);
  await db.end();
  const t2Email = `kollegin-${run}@schule.example`;
  const reg2 = await rpc(student, 'teacher_register', { p_site_password: SITE_PW, p_teacher_code: TEACHER_CODE, p_first_name: 'Karla', p_last_name: 'Kollegin', p_email: t2Email, p_password: 'altesPasswort1' });
  assert.ok(reg2.token);
  const denied = await rpc(student, 'admin_get_teachers', { p_token: reg2.token });
  assert.match(denied.message || '', /Administration/);
  log('Admin-Rechte nur per SQL; andere Lehrkräfte erreichen die Verwaltung nicht');

  const kol = await newPage({ width: 390, height: 844 });
  await passGate(kol);
  await gotoHash(kol, '#/lehrkraft', '#tlogin-form');
  await kol.click('a:has-text("Passwort vergessen?")');
  await kol.fill('#tforgot-form input[name=email]', t2Email);
  await kol.click('#tforgot-form button[type=submit]');
  await kol.waitForSelector('text=Anfrage gesendet');

  await gotoClasses(teacher);
  await teacher.waitForSelector('a:has-text("Zur Lehrkräfte-Verwaltung")');
  await teacher.click('.subnav a:has-text("Lehrkräfte")');
  await teacher.waitForSelector('.request-list');
  assert.match(await teacher.textContent('.request-list'), /Kollegin, Karla/);
  await teacher.click('.request-list [data-tissue]');
  await teacher.waitForSelector('.code-display');
  const tCode = (await teacher.textContent('.code-display')).trim();
  assert.match(tCode, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  await shot(teacher, '14-admin-lehrkraefte');
  log('Anfrage einer Lehrkraft erscheint bei der Administration; Einmal-Code erzeugt');

  await kol.click('a:has-text("Mit Einmal-Code anmelden")');
  await kol.fill('#tcode-form input[name=email]', t2Email);
  await kol.fill('#tcode-form input[name=code]', tCode.toLowerCase());
  await kol.click('#tcode-form button[type=submit]');
  await kol.waitForSelector('#tnewpw-form');
  const blocked = await rpc(kol, 'teacher_get_class', { p_token: await kol.evaluate(() => localStorage.getItem('pk_teacher_token')), p_class_id: '00000000-0000-0000-0000-000000000000' });
  assert.equal(blocked.hint, 'must_change');
  await kol.fill('#tnewpw-form input[name=password]', 'neuesPasswort7');
  await kol.fill('#tnewpw-form input[name=password2]', 'neuesPasswort7');
  await kol.click('#tnewpw-form button[type=submit]');
  await kol.waitForSelector('h1:has-text("Meine Klassen")');
  assert.equal(await kol.locator('.subnav a:has-text("Lehrkräfte")').count(), 0);
  const oldT = await rpc(kol, 'teacher_login', { p_email: t2Email, p_password: 'altesPasswort1' });
  assert.match(oldT.error || '', /falsch/);
  const newT = await rpc(kol, 'teacher_login', { p_email: t2Email, p_password: 'neuesPasswort7' });
  assert.ok(newT.token);
  const reuseT = await rpc(kol, 'teacher_login_with_code', { p_email: t2Email, p_code: tCode });
  assert.match(reuseT.error || '', /falsch/);
  log('Lehrkraft: Einmal-Code → Pflicht zum neuen Passwort; altes Passwort und Code danach ungültig');
}

console.log('Sicherheit & Aufräumen');
const foreign = await rpc(student, 'teacher_get_class', { p_token: tokLea, p_class_id: '00000000-0000-0000-0000-000000000000' });
assert.equal(foreign.hint, 'session');
const t2 = await rpc(student, 'teacher_register', { p_site_password: SITE_PW, p_teacher_code: TEACHER_CODE, p_first_name: 'Eva', p_last_name: 'Fremd', p_email: `fremd-${run}@schule.example`, p_password: 'passwort1' });
const cls9 = await teacher.evaluate(() => location.hash);
const st = await rpc(student, 'teacher_get_state', { p_token: t2.token });
assert.equal(st.classes.length, 0);
const tState = await rpc(teacher, 'teacher_get_state', { p_token: await teacher.evaluate(() => localStorage.getItem('pk_teacher_token')) });
const classId9 = tState.classes.find((c) => c.name === '9b').id;
const steal = await rpc(student, 'teacher_get_class', { p_token: t2.token, p_class_id: classId9 });
assert.match(steal.message, /nicht gefunden/);
// Eine Login-Adresse kann nicht doppelt vergeben werden, auch nicht über das Profil
const dup = await rpc(student, 'teacher_update_profile', { p_token: t2.token, p_first_name: 'Eva', p_last_name: 'Fremd', p_display_name: '', p_email: tEmail, p_contact_phone: '', p_password: 'passwort1' });
assert.match(dup.message || '', /bereits ein Lehrkräfte-Konto/, JSON.stringify(dup));
log(`Schüler-Token gilt nicht als Lehrkraft; fremde Lehrkraft sieht keine Klassen anderer, übernimmt keine Login-Adresse (${cls9})`);

// Passwort-Anfragen: Eine fremde Lehrkraft übernimmt kein Schülerkonto über eine Anfrage an ihre eigene Klasse
const falle = await rpc(student, 'teacher_create_class', { p_token: t2.token, p_grade: '9', p_name: 'Falle' });
assert.ok(falle.join_code, JSON.stringify(falle));
const noraEmail = `nora-${run}@schule.example`;
const nora = await rpc(student, 'student_register', { p_site_password: SITE_PW, p_first_name: 'Nora', p_last_name: 'Neu', p_email: noraEmail, p_password: 'passwort1' });
assert.ok(nora.token, JSON.stringify(nora));
await rpc(student, 'student_request_reset', { p_site_password: SITE_PW, p_email: noraEmail, p_class_code: falle.join_code });
let evaState = await rpc(student, 'teacher_get_state', { p_token: t2.token });
assert.equal(evaState.reset_requests.length, 1, 'Anfrage vor dem Beitritt erreicht die Lehrkraft des Klassencodes');
const noraId = evaState.reset_requests[0].student_id;
const joined = await rpc(student, 'student_join_class', { p_token: nora.token, p_code: code9 });
assert.ok(joined.ok, JSON.stringify(joined));
const grab = await rpc(student, 'teacher_issue_reset_code', { p_token: t2.token, p_student_id: noraId });
assert.match(grab.message || '', /nicht gefunden/, JSON.stringify(grab));
evaState = await rpc(student, 'teacher_get_state', { p_token: t2.token });
assert.equal(evaState.reset_requests.length, 0, 'Anfrage verfällt mit dem Beitritt zu einer anderen Klasse');
// Konto ohne Klasse, aber mit eigenen Angaben (aus der Klasse entfernt): keine Anfrage über einen fremden Klassencode
const saved = await rpc(student, 'student_save_profile', { p_token: nora.token, p_data: { company_name: 'Testfirma' } });
assert.ok(saved.ok, JSON.stringify(saved));
const removed = await rpc(teacher, 'teacher_remove_student', { p_token: await teacher.evaluate(() => localStorage.getItem('pk_teacher_token')), p_student_id: noraId });
assert.ok(removed.ok, JSON.stringify(removed));
await rpc(student, 'student_request_reset', { p_site_password: SITE_PW, p_email: noraEmail, p_class_code: falle.join_code });
evaState = await rpc(student, 'teacher_get_state', { p_token: t2.token });
assert.equal(evaState.reset_requests.length, 0, 'keine Anfrage für Konten mit Angaben über fremden Klassencode');
const grab2 = await rpc(student, 'teacher_issue_reset_code', { p_token: t2.token, p_student_id: noraId });
assert.match(grab2.message || '', /nicht gefunden/, JSON.stringify(grab2));
log('Passwort-Anfrage an eine fremde Klasse verfällt beim Beitritt; Konten mit Angaben sind über fremde Klassencodes nicht erreichbar');

await gotoClasses(teacher);
await teacher.click('a.class-card:has-text("E-Phase")');
await teacher.click('.danger-zone summary');
await teacher.fill('#delete-class-form input[name=confirm]', 'falsch');
await teacher.click('#delete-class-form button[type=submit]');
await teacher.waitForSelector('#delete-class-form .form-error:not([hidden])');
await teacher.fill('#delete-class-form input[name=confirm]', 'E-Phase PoWi 1');
await teacher.click('#delete-class-form button[type=submit]');
await teacher.waitForSelector('h1:has-text("Meine Klassen")');
assert.equal(await teacher.locator('a.class-card:has-text("E-Phase")').count(), 0);
await teacher.click('a.class-card:has-text("9b")');
await shot(teacher, '12-lehrkraft-klasse-9b');
log('Klasse löschen nur mit exakter Bestätigung');

// Mobile Lehrkraft-Ansicht
const tm = await newPage({ width: 390, height: 844 });
await tm.goto(BASE);
await tm.evaluate(([t, pw]) => { localStorage.setItem('pk_site', pw); localStorage.setItem('pk_teacher_token', t); }, [await teacher.evaluate(() => localStorage.getItem('pk_teacher_token')), SITE_PW]);
await tm.goto(`${BASE}/#/lehrkraft/klasse/${classId9}`);
await tm.waitForSelector('.student-table');
await shot(tm, '13-lehrkraft-klasse-mobil');
const overflow = await tm.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
assert.equal(overflow, false, 'Horizontaler Seitenüberlauf auf dem Handy');
log('Mobile Lehrkräfte-Ansicht ohne horizontalen Seitenüberlauf');

await browser.close();
if (errors.length) {
  console.error('\nBrowser-Fehler:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`\nAlle ${step} Prüfschritte erfolgreich. Screenshots: ${SHOTS}`);
