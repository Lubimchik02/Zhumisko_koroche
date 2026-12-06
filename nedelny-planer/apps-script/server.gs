/**
 * @OnlyCurrentDoc
 *
 * НЕДЕЛЬНЫЙ ПЛАНЕР — ваш собственный сайт на Google Apps Script.
 *
 * Как это устроено:
 *  • Сайт открывается по ссылке веб-приложения (заканчивается на /exec).
 *  • Все данные хранятся в ЭТОЙ Google Таблице:
 *      лист «Данные» — служебный, его не трогайте;
 *      листы «Задачи», «Цели», «Навыки», «Записки» и «Алгоритмы» — копия для просмотра, обновляется сама.
 *  • Доступ только у вас (при развёртывании выберите «Только у меня»).
 *
 * Ничего ниже менять не нужно.
 */

var DATA_SHEET = 'Данные';
var DAYS_RU = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
var AREAS_RU = { health: 'Здоровье', money: 'Финансы', career: 'Карьера', study: 'Учёба', family: 'Отношения', self: 'Личное' };

function doGet() {
  return HtmlService.createHtmlOutput(PAGE_HTML)
    .setTitle('Недельный планер')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ---------- чтение и запись ---------- */

function apiGetMany(keys) {
  var out = {};
  var sh = dataSheet_();
  var last = sh.getLastRow();
  if (last < 2) return out;
  var vals = sh.getRange(2, 1, last - 1, 2).getDisplayValues();
  for (var i = 0; i < vals.length; i++) {
    if (keys.indexOf(vals[i][0]) >= 0) out[vals[i][0]] = vals[i][1];
  }
  return out;
}

function apiPut(key, json) {
  if (typeof key !== 'string' || !/^[A-Za-z0-9._-]{1,40}$/.test(key)) throw new Error('Неверный ключ');
  if (typeof json !== 'string') throw new Error('Неверные данные');
  if (json.length > 49000) throw new Error('Слишком много данных в одной записи');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = dataSheet_();
    var row = rowOf_(sh, key);
    if (!row) {
      row = sh.getLastRow() + 1;
      if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
      sh.getRange(row, 1, 1, 2).setNumberFormat('@');
    }
    sh.getRange(row, 1, 1, 3).setValues([[key, json, new Date()]]);
    try { mirror_(); } catch (e) { console.warn('Копия для просмотра не обновилась: ' + e); }
  } finally {
    lock.releaseLock();
  }
  return true;
}

function dataSheet_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(DATA_SHEET);
  if (!sh) {
    sh = ss.insertSheet(DATA_SHEET);
    sh.getRange('A:B').setNumberFormat('@');
    sh.getRange(1, 1, 1, 3).setValues([['ключ', 'данные планера — не редактируйте вручную', 'обновлено']])
      .setFontWeight('bold').setBackground('#E7DEC9');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 120);
    sh.setColumnWidth(2, 520);
    sh.setColumnWidth(3, 150);
  }
  return sh;
}

function rowOf_(sh, key) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var keys = sh.getRange(2, 1, last - 1, 1).getDisplayValues();
  for (var i = 0; i < keys.length; i++) if (keys[i][0] === key) return i + 2;
  return 0;
}

/* ---------- копия для просмотра: листы «Задачи» и «Цели» ---------- */

function mirror_() {
  var ss = SpreadsheetApp.getActive();
  var sh = dataSheet_();
  var last = sh.getLastRow();
  var vals = last >= 2 ? sh.getRange(2, 1, last - 1, 2).getDisplayValues() : [];
  var goals = [], weeks = [], skills = [], notes = [], algos = [];
  vals.forEach(function (v) {
    var data;
    try { data = JSON.parse(v[1]); } catch (e) { return; }
    if (v[0] === 'goals') goals = (data && data.items) || [];
    if (v[0] === 'skills') skills = (data && data.items) || [];
    if (v[0] === 'algos') algos = (data && data.items) || [];
    var n = /^n-(\d{4})-(\d{2})-(\d{2})$/.exec(v[0]);
    if (n) notes.push({ iso: v[0].slice(2), y: +n[1], mo: +n[2], d: +n[3], lines: (data && data.lines) || [] });
    var m = /^w-(\d{4})-(\d{2})-(\d{2})$/.exec(v[0]);
    if (m) weeks.push({ iso: v[0].slice(2), y: +m[1], mo: +m[2], d: +m[3], days: (data && data.days) || [] });
  });
  var titles = {};
  goals.forEach(function (g) { titles[g.id] = g.title; });

  // Задачи
  weeks.sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });
  var taskRows = [];
  weeks.forEach(function (w) {
    for (var i = 0; i < 7; i++) {
      var dt = new Date(w.y, w.mo - 1, w.d + i);
      (w.days[i] || []).forEach(function (t) {
        taskRows.push([ru_(new Date(w.y, w.mo - 1, w.d)), DAYS_RU[i], ru_(dt), t.t || '', t.d ? '✓' : '', (t.g && titles[t.g]) || '']);
      });
    }
  });
  writeTable_(ss, 'Задачи', ['Неделя с', 'День', 'Дата', 'Задача', 'Выполнено', 'Цель'], taskRows, [110, 110, 100, 320, 90, 240]);

  // Цели
  var goalRows = [];
  goals.forEach(function (g) {
    var steps = g.steps || [];
    var frac = function (s) { return s.n > 1 ? Math.min(1, (s.c || 0) / s.n) : (s.done ? 1 : 0); };
    var pct = steps.length ? Math.round(steps.reduce(function (a, s) { return a + frac(s); }, 0) / steps.length * 100) + '%' : '0%';
    var deadline = g.deadline ? g.deadline.split('-').reverse().join('.') : '';
    var base = [g.title || '', AREAS_RU[g.area] || 'Личное', deadline, g.why || '', pct];
    if (!steps.length) goalRows.push(base.concat(['', '']));
    steps.forEach(function (s) { goalRows.push(base.concat([s.t || '', s.n > 1 ? ((s.c || 0) >= s.n ? '✓ ' : '') + (s.c || 0) + ' из ' + s.n : (s.done ? '✓' : '')])); });
  });
  writeTable_(ss, 'Цели', ['Цель', 'Сфера', 'Срок', 'Зачем', 'Прогресс', 'Шаг', 'Шаг сделан'], goalRows, [260, 110, 100, 260, 90, 300, 100]);

  // Навыки
  var SHORT_RU = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
  var skillRows = skills.map(function (k) {
    var log = (k.log || []).slice().sort();
    var days = (k.days || []).map(function (i) { return SHORT_RU[i] || ''; }).join(', ');
    var target = k.target || 66;
    var last = log.length ? log[log.length - 1].split('-').reverse().join('.') : '';
    return [k.title || '', k.act || '', days, log.length + ' из ' + target, Math.min(100, Math.round(log.length / target * 100)) + '%', k.habit || 21, last];
  });
  writeTable_(ss, 'Навыки', ['Навык', 'Что делаю', 'Дни', 'Отметок', 'Уровень', 'Привычка, дней подряд', 'Последняя отметка'], skillRows, [220, 280, 160, 100, 90, 160, 140]);

  // Записки
  notes.sort(function (a, b) { return a.iso < b.iso ? 1 : -1; });
  var noteRows = [];
  notes.forEach(function (n) {
    var dt = new Date(n.y, n.mo - 1, n.d);
    n.lines.forEach(function (l) {
      if (l && l.t) noteRows.push([ru_(dt), DAYS_RU[(dt.getDay() + 6) % 7], l.tm || '', l.t]);
    });
  });
  writeTable_(ss, 'Записки', ['Дата', 'День', 'Время', 'Запись'], noteRows, [100, 110, 70, 520]);

  // Алгоритмы
  var algoRows = [];
  algos.forEach(function (a) {
    var lines = (a.lines || []).filter(function (l) { return l && l.t; });
    if (!a.title && !lines.length) return;
    var title = 'Если ' + (a.title || '…');
    if (!lines.length) algoRows.push([title, '', '']);
    lines.forEach(function (l, i) { algoRows.push([title, String(i + 1), l.t]); });
  });
  writeTable_(ss, 'Алгоритмы', ['Ситуация', '№', 'Шаг'], algoRows, [300, 50, 520]);
}

function writeTable_(ss, name, header, rows, widths) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#E7DEC9');
    sh.setFrozenRows(1);
    widths.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
    sh.getRange(1, header.length + 2).setValue('Копия для просмотра — обновляется сама. Правки здесь в планер не попадают.')
      .setFontStyle('italic').setFontColor('#8A826F');
  }
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, header.length).clearContent();
  if (!rows.length) return;
  if (rows.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 1 - sh.getMaxRows());
  var rng = sh.getRange(2, 1, rows.length, header.length);
  rng.setNumberFormat('@');
  rng.setValues(rows);
}

function ru_(d) {
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear();
}

/* ---------- страница планера (не меняйте) ---------- */
