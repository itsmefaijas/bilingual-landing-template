/* Bilingual landing page logic. Browser: window.Site. Node: require('./site.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Site = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], DN = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] };
  var T = { en: { services: 'Services and prices', hours: 'Opening hours', contact: 'Contact us', open: 'Open now', closed: 'Closed now', closes: 'closes at', opens: 'opens', whatsapp: 'WhatsApp us', call: 'Call', map: 'Directions', closedDay: 'Closed', today: 'today', tomorrow: 'tomorrow', from: 'from', faq: 'Questions', order: 'Order on WhatsApp', total: 'Total', why: 'Why choose us', gallery: 'Photos', holiday: 'Closed today', orderHello: 'Hello, I would like to order:', search: 'Search services', popular: 'Popular', share: 'Share', all: 'All' }, ar: { services: 'الخدمات والأسعار', hours: 'ساعات العمل', contact: 'تواصل معنا', open: 'مفتوح الآن', closed: 'مغلق الآن', closes: 'يغلق الساعة', opens: 'يفتح', whatsapp: 'راسلنا على واتساب', call: 'اتصال', map: 'الاتجاهات', closedDay: 'مغلق', today: 'اليوم', tomorrow: 'غدًا', from: 'من', faq: 'أسئلة شائعة', order: 'اطلب عبر واتساب', total: 'المجموع', why: 'لماذا نحن', gallery: 'صور', holiday: 'مغلق اليوم', orderHello: 'مرحبًا، أريد أن أطلب:', search: 'ابحث في الخدمات', popular: 'الأكثر طلبًا', share: 'مشاركة', all: 'الكل' } };
  var DEC = { OMR: 3, RO: 3, KWD: 3, BHD: 3 };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function pick(v, l) { return v && typeof v === 'object' ? v[l] || v.en || '' : v || ''; }
  function ranges(s) { if (!s || /closed/i.test(s)) return []; return String(s).split(',').map(function (r) { var m = /^\s*(\d\d):(\d\d)\s*-\s*(\d\d):(\d\d)\s*$/.exec(r); return m ? [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]] : null; }).filter(Boolean); }
  /** local day index and minutes in tz */
  function nowIn(tz, ms) { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; }); return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + +p.minute, date: p.year + '-' + p.month + '-' + p.day }; }
  function addDay(d, k) { var t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); }
  function hm(m) { return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  /** {open, until} or {open:false, next:{day, at}}; handles ranges past midnight (e.g. 18:00-02:00) */
  function status(hours, tz, ms, closures) {
    var n = nowIn(tz, ms), shut = {}, i, r; (closures || []).forEach(function (c) { if (c && /^\d{4}-\d\d-\d\d$/.test(c.date)) shut[c.date] = c; });
    var rangesOn = function (k) { return shut[addDay(n.date, k)] ? [] : ranges(hours[DAYS[(n.day + k + 7) % 7]]); }, today = rangesOn(0), y = rangesOn(-1);
    for (i = 0; i < y.length; i++) { r = y[i]; if (r[1] < r[0] && n.min < r[1]) return { open: true, until: hm(r[1]) }; }
    for (i = 0; i < today.length; i++) { r = today[i]; var end = r[1] <= r[0] ? r[1] + 1440 : r[1]; if (n.min >= r[0] && n.min < end) return { open: true, until: hm(end) }; }
    for (var k = 0; k < 15; k++) { var d = (n.day + k) % 7, rs = rangesOn(k); for (i = 0; i < rs.length; i++) if (k > 0 || rs[i][0] > n.min) { var res = { open: false, next: { day: d, at: hm(rs[i][0]), today: k === 0 } }; if (k === 1) res.next.tomorrow = true; if (shut[n.date]) res.holiday = shut[n.date]; return res; } }
    var none = { open: false, next: null }; if (shut[n.date]) none.holiday = shut[n.date]; return none;
  }
  /** WhatsApp order from chosen quantities {serviceIndex: qty} */
  function order(qty, services, cur, lang) { var lines = [], total = 0, priced = true; Object.keys(qty || {}).forEach(function (k) { var q = Math.max(0, Math.round(+qty[k] || 0)), sv = (services || [])[+k]; if (!q || !sv) return; var line = q + ' × ' + pick(sv.name, lang); if (sv.price != null) { total += q * sv.price; line += ' = ' + money(q * sv.price, cur); } else priced = false; lines.push(line); }); var t = T[lang === 'ar' ? 'ar' : 'en']; return { lines: lines, total: total, text: lines.length ? t.orderHello + '\n' + lines.join('\n') + (priced ? '\n' + t.total + ': ' + money(total, cur) : '') : '' }; }
  /** categories in the order they first appear */
  function categories(services, lang) { var seen = [], out = []; (services || []).forEach(function (s) { var c = pick(s.category, lang); if (c && seen.indexOf(c) < 0) { seen.push(c); out.push(c); } }); return out; }
  function findServices(services, q, cat, lang) { q = String(q || '').trim().toLowerCase(); return (services || []).map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return (!cat || pick(x.s.category, lang) === cat) && (!q || [pick(x.s.name, 'en'), pick(x.s.name, 'ar'), pick(x.s.note, lang)].join(' ').toLowerCase().indexOf(q) >= 0); }); }
  function offerActive(o, today) { return !!(o && (o.text) && (!o.until || o.until >= today) && (!o.from || o.from <= today)); }
  function faqLd(s) { return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (s.faq || []).map(function (f) { return { '@type': 'Question', name: pick(f.q, 'en'), acceptedAnswer: { '@type': 'Answer', text: pick(f.a, 'en') } }; }) }; }
  /** the Omani rial is shown as RO, whether the site sets OMR or RO */
  function money(v, cur) { var d = DEC[cur] != null ? DEC[cur] : 2; return Number(v).toFixed(d) + ' ' + (cur === 'OMR' ? 'RO' : cur); }
  function validate(s) {
    var e = []; if (!s || typeof s !== 'object') return ['site.json is not a JSON object.'];
    if (!pick(s.name, 'en')) e.push('Add "name".'); if (s.whatsapp && !/^\d{8,15}$/.test(s.whatsapp)) e.push('"whatsapp" should be digits with the country code, like 9689XXXXXXX.');
    if (s.map && !/^https:\/\/[^\s"'<>]+$/.test(s.map)) e.push('"map" should be an https link.');
    try { new Intl.DateTimeFormat('en-US', { timeZone: s.timezone || 'UTC' }); } catch (x) { e.push('"timezone" is not a real time zone.'); }
    Object.keys(s.hours || {}).forEach(function (d) { if (DAYS.indexOf(d) < 0) e.push('Unknown day "' + d + '" in hours.'); else if (s.hours[d] && !/closed/i.test(s.hours[d]) && !ranges(s.hours[d]).length) e.push('Hours for ' + d + ' should look like 08:00-22:00.'); });
    (s.services || []).forEach(function (x, i) { if (!pick(x.name, 'en')) e.push('Service ' + (i + 1) + ' needs a name.'); if (x.price != null && !(+x.price >= 0)) e.push('Service ' + (i + 1) + ' price should be a number.'); });
    if (s.accent && !/^#[0-9a-f]{6}$/i.test(s.accent)) e.push('"accent" should be a colour like #1e9fe6.');
    (s.closures || []).forEach(function (c, i) { if (!c || !/^\d{4}-\d\d-\d\d$/.test(c.date)) e.push('Closure ' + (i + 1) + ' needs a "date" like 2027-03-20.'); });
    (s.gallery || []).forEach(function (g, i) { if (!/^https:\/\/[^\s"'<>]+$/.test(g.src || '')) e.push('Photo ' + (i + 1) + ' needs an https "src".'); });
    (s.faq || []).forEach(function (f, i) { if (!pick(f.q, 'en')) e.push('Question ' + (i + 1) + ' needs "q".'); });
    if (s.offer && s.offer.until && !/^\d{4}-\d\d-\d\d$/.test(s.offer.until)) e.push('"offer.until" should be a date like 2027-01-31.');
    return e;
  }
  /** schema.org LocalBusiness for search engines */
  function jsonld(s, url) {
    var map = { sun: 'Su', mon: 'Mo', tue: 'Tu', wed: 'We', thu: 'Th', fri: 'Fr', sat: 'Sa' }, oh = [];
    DAYS.forEach(function (d) { ranges((s.hours || {})[d]).forEach(function (r) { oh.push(map[d] + ' ' + hm(r[0]) + '-' + hm(r[1])); }); });
    var o = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: pick(s.name, 'en'), description: pick(s.tagline, 'en'), openingHours: oh };
    if (s.phone) o.telephone = s.phone; if (s.address) o.address = pick(s.address, 'en'); if (url) o.url = url;
    var pr = (s.services || []).filter(function (x) { return x.price != null; }).map(function (x) { return +x.price; }); if (pr.length) o.priceRange = money(Math.min.apply(null, pr), s.currency || 'OMR') + ' - ' + money(Math.max.apply(null, pr), s.currency || 'OMR');
    return o;
  }
  return { order: order, categories: categories, findServices: findServices, offerActive: offerActive, faqLd: faqLd, addDay: addDay, DAYS: DAYS, DN: DN, T: T, esc: esc, pick: pick, ranges: ranges, nowIn: nowIn, status: status, money: money, validate: validate, jsonld: jsonld };
});
