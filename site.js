/* Bilingual landing page logic. Browser: window.Site. Node: require('./site.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Site = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], DN = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] };
  var T = { en: { services: 'Services and prices', hours: 'Opening hours', contact: 'Contact us', open: 'Open now', closed: 'Closed now', closes: 'closes at', opens: 'opens', whatsapp: 'WhatsApp us', call: 'Call', map: 'Directions', closedDay: 'Closed', today: 'today', from: '' }, ar: { services: 'الخدمات والأسعار', hours: 'ساعات العمل', contact: 'تواصل معنا', open: 'مفتوح الآن', closed: 'مغلق الآن', closes: 'يغلق الساعة', opens: 'يفتح', whatsapp: 'راسلنا على واتساب', call: 'اتصال', map: 'الاتجاهات', closedDay: 'مغلق', today: 'اليوم', from: '' } };
  var DEC = { OMR: 3, KWD: 3, BHD: 3 };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function pick(v, l) { return v && typeof v === 'object' ? v[l] || v.en || '' : v || ''; }
  function ranges(s) { if (!s || /closed/i.test(s)) return []; return String(s).split(',').map(function (r) { var m = /^\s*(\d\d):(\d\d)\s*-\s*(\d\d):(\d\d)\s*$/.exec(r); return m ? [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]] : null; }).filter(Boolean); }
  /** local day index and minutes in tz */
  function nowIn(tz, ms) { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', weekday: 'short', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + +p.minute }; }
  function hm(m) { return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  /** {open, until} or {open:false, next:{day, at}}; handles ranges past midnight (e.g. 18:00-02:00) */
  function status(hours, tz, ms) {
    var n = nowIn(tz, ms), today = ranges(hours[DAYS[n.day]]), y = ranges(hours[DAYS[(n.day + 6) % 7]]), i, r;
    for (i = 0; i < y.length; i++) { r = y[i]; if (r[1] < r[0] && n.min < r[1]) return { open: true, until: hm(r[1]) }; }
    for (i = 0; i < today.length; i++) { r = today[i]; var end = r[1] <= r[0] ? r[1] + 1440 : r[1]; if (n.min >= r[0] && n.min < end) return { open: true, until: hm(end) }; }
    for (var k = 0; k < 8; k++) { var d = (n.day + k) % 7, rs = ranges(hours[DAYS[d]]); for (i = 0; i < rs.length; i++) if (k > 0 || rs[i][0] > n.min) return { open: false, next: { day: d, at: hm(rs[i][0]), today: k === 0 } }; }
    return { open: false, next: null };
  }
  function money(v, cur) { var d = DEC[cur] != null ? DEC[cur] : 2; return Number(v).toFixed(d) + ' ' + cur; }
  function validate(s) {
    var e = []; if (!s || typeof s !== 'object') return ['site.json is not a JSON object.'];
    if (!pick(s.name, 'en')) e.push('Add "name".'); if (s.whatsapp && !/^\d{8,15}$/.test(s.whatsapp)) e.push('"whatsapp" should be digits with the country code, like 9689XXXXXXX.');
    if (s.map && !/^https:\/\/[^\s"'<>]+$/.test(s.map)) e.push('"map" should be an https link.');
    try { new Intl.DateTimeFormat('en-US', { timeZone: s.timezone || 'UTC' }); } catch (x) { e.push('"timezone" is not a real time zone.'); }
    Object.keys(s.hours || {}).forEach(function (d) { if (DAYS.indexOf(d) < 0) e.push('Unknown day "' + d + '" in hours.'); else if (s.hours[d] && !/closed/i.test(s.hours[d]) && !ranges(s.hours[d]).length) e.push('Hours for ' + d + ' should look like 08:00-22:00.'); });
    (s.services || []).forEach(function (x, i) { if (!pick(x.name, 'en')) e.push('Service ' + (i + 1) + ' needs a name.'); if (x.price != null && !(+x.price >= 0)) e.push('Service ' + (i + 1) + ' price should be a number.'); });
    return e;
  }
  /** schema.org LocalBusiness for search engines */
  function jsonld(s, url) {
    var map = { sun: 'Su', mon: 'Mo', tue: 'Tu', wed: 'We', thu: 'Th', fri: 'Fr', sat: 'Sa' }, oh = [];
    DAYS.forEach(function (d) { ranges((s.hours || {})[d]).forEach(function (r) { oh.push(map[d] + ' ' + hm(r[0]) + '-' + hm(r[1])); }); });
    var o = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: pick(s.name, 'en'), description: pick(s.tagline, 'en'), openingHours: oh };
    if (s.phone) o.telephone = s.phone; if (s.address) o.address = pick(s.address, 'en'); if (url) o.url = url; return o;
  }
  return { DAYS: DAYS, DN: DN, T: T, esc: esc, pick: pick, ranges: ranges, nowIn: nowIn, status: status, money: money, validate: validate, jsonld: jsonld };
});
